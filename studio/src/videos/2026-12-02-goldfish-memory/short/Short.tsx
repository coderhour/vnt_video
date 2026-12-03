// Fun Science short #5 "Goldfish memory: how long?" (1080x1920, ~42 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order 3 seconds, 1 minute, A month or more, Can't learn); `aha` draws the
// shuttle-box test (light on -> shock unless the fish swims over a low barrier), the fish learns, then a calendar flips
// 1 hour / 1 day / 1 week / 1 month; `reveal` re-runs the test (fish still swims over), "A month or more" pops on "month",
// "3 seconds" gets a MYTH stamp; `bonus` = lever for food + a clock "every day"; `end` cuts back to the hook grid (loop).
// Drawings are ours (flat SVG). Sources: see brief.md (Agranoff, Davis & Brink 1966; Gee, Stephenson & Wright 1994).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-02-goldfish-memory';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';
const ORANGE = '#ff9a3c';
const ORANGE_D = '#f2731c';

// ---------- drawings (flat SVG, ours) ----------
/** Goldfish centred on (0,0), facing right, about 190 x 120 at s = 1. */
const Fish: React.FC<{ x?: number; y?: number; s?: number; flip?: boolean; wag?: number }> = ({ x = 0, y = 0, s = 1, flip = false, wag = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d={`M-58 0 L-96 ${-38 + wag} L-84 0 L-96 ${38 - wag} Z`} fill={ORANGE_D} />
    <path d="M-24 -40 C-10 -72 26 -68 36 -38 Z" fill={ORANGE_D} />
    <ellipse cx="0" cy="0" rx="72" ry="48" fill={ORANGE} />
    <ellipse cx="8" cy="20" rx="50" ry="20" fill="#ffc685" />
    <path d="M22 -26 Q10 0 22 26" stroke={ORANGE_D} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M-8 12 C-24 32 -12 46 8 36 Z" fill={ORANGE_D} />
    <circle cx="42" cy="-10" r="12" fill="#fff" />
    <circle cx="46" cy="-10" r="6.5" fill="#222" />
    <path d="M54 16 Q61 22 68 13" stroke="#8a3a0c" strokeWidth="4" fill="none" strokeLinecap="round" />
  </g>
);

type Icon = 'stopwatch' | 'clock' | 'calendar' | 'bulb';
const IconSvg: React.FC<{ kind: Icon; color: string; h: number }> = ({ kind, color: c, h }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'stopwatch' && (
      <>
        <rect x="56" y="6" width="28" height="12" rx="5" fill={c} />
        <rect x="64" y="16" width="12" height="16" fill={c} />
        <circle cx="70" cy="82" r="50" fill="#fff" stroke={c} strokeWidth="10" />
        <path d="M70 82 L70 42 A40 40 0 0 1 104 62 Z" fill={c} opacity="0.3" />
        <path d="M70 82 L70 44" stroke={c} strokeWidth="8" strokeLinecap="round" />
        <circle cx="70" cy="82" r="7" fill={c} />
      </>
    )}
    {kind === 'clock' && (
      <>
        <circle cx="70" cy="70" r="56" fill="#fff" stroke={c} strokeWidth="10" />
        {[0, 90, 180, 270].map((a) => <rect key={a} x="66" y="22" width="8" height="14" rx="3" fill={c} transform={`rotate(${a} 70 70)`} />)}
        <path d="M70 70 L70 36 M70 70 L96 70" stroke={c} strokeWidth="8" strokeLinecap="round" />
        <circle cx="70" cy="70" r="7" fill={c} />
      </>
    )}
    {kind === 'calendar' && (
      <>
        <rect x="14" y="28" width="112" height="100" rx="14" fill="#fff" stroke={c} strokeWidth="10" />
        <rect x="14" y="28" width="112" height="30" rx="10" fill={c} />
        <rect x="38" y="12" width="12" height="30" rx="6" fill="#5b6478" />
        <rect x="90" y="12" width="12" height="30" rx="6" fill="#5b6478" />
        {[0, 1, 2].flatMap((r) => [0, 1, 2].map((k) => <rect key={`${r}${k}`} x={34 + k * 28} y={70 + r * 18} width="16" height="10" rx="3" fill={c} opacity="0.45" />))}
      </>
    )}
    {kind === 'bulb' && (
      <>
        <circle cx="70" cy="58" r="38" fill="#fff" stroke={c} strokeWidth="9" />
        <rect x="52" y="94" width="36" height="28" rx="6" fill="#b8bfcc" />
        <path d="M56 104 H84 M56 113 H84" stroke="#8a91a0" strokeWidth="4" />
        <path d="M18 124 L122 16" stroke={c} strokeWidth="12" strokeLinecap="round" />
      </>
    )}
  </svg>
);

// ---------- the four hook chips (bank order) ----------
const CHIPS: { icon: Icon; label: string; color: string }[] = [
  { icon: 'stopwatch', label: '3 seconds', color: C.blue },
  { icon: 'clock', label: '1 minute', color: C.violet },
  { icon: 'calendar', label: 'A month or more', color: C.amber },
  { icon: 'bulb', label: "Can't learn", color: PINK },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, scale: String(scale) }}>
      <IconSvg kind={c.icon} color={c.color} h={drawH} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.02, textAlign: 'center', maxWidth: w - 40, textWrap: 'balance' }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [610, 880];
const CW = 400;
const CH = 250;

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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={100} font={56} />}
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

const Headline: React.FC<{ y?: number; size?: number }> = ({ y = 385, size = 96 }) => (
  <div style={{ position: 'absolute', left: 40, width: 1000, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.04, color: C.ink }}>
    Goldfish memory:
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
      how long?
      <svg width={size * 1.3} height={size * 0.82} viewBox="-100 -62 200 124" style={{ display: 'block' }}>
        <Fish />
      </svg>
    </div>
  </div>
);

const SETTLE = 4; // frames between the cards settling in
const DONE = -999;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 870px">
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
      <PushIn frames={1} origin="540px 870px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- the tank (svg at stage x 60, y 360, 860 x 640) ----------
const TX = 60;
const TY = 360;
const FL = 200; // fish x, left side
const FR = 660; // fish x, right side
const FY = 430; // fish y
const BAR_X = 430; // barrier centre

type Move = [start: number, dur: number, from: number, to: number];
/** Fish position from a list of moves (in order); an arc over the barrier when it crosses the middle. */
const fishAt = (f: number, moves: Move[], x0 = FL) => {
  let x = x0;
  let flip = false;
  let y = FY;
  for (const [s, d, a, b] of moves) {
    if (f < s) break;
    const t = ease(f, s, d);
    x = a + (b - a) * t;
    flip = b < a;
    const crosses = (a - BAR_X) * (b - BAR_X) < 0;
    y = FY - (crosses ? 150 * Math.sin(Math.PI * t) : 0);
  }
  return { x, y: y + 6 * Math.sin(f / 11), flip, wag: 8 * Math.sin(f / 4) };
};

const Tank: React.FC<{
  fish: { x: number; y: number; flip: boolean; wag: number };
  light: number; barrier: number; zap?: number; barLabel?: number; tag?: React.ReactNode;
  lever?: number; nudge?: number; pellets?: number[];
}> = ({ fish, light, barrier, zap = 0, barLabel = 0, tag, lever = 0, nudge = 0, pellets = [] }) => {
  const g = Array.from({ length: 34 }, (_, i) => i);
  return (
    <svg width={860} height={640} viewBox="0 0 860 640" style={{ position: 'absolute', left: TX, top: TY, overflow: 'visible' }}>
      <defs>
        <linearGradient id="gf-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dbeeff" />
          <stop offset="1" stopColor="#a9d2fb" />
        </linearGradient>
        <clipPath id="gf-tank"><rect x="4" y="70" width="852" height="566" rx="26" /></clipPath>
      </defs>
      {/* lamp (left end) */}
      <path d="M125 0 V16" stroke="#5b6478" strokeWidth="5" />
      {light > 0.01 && <circle cx="125" cy="62" r={34 + 10 * light} fill="#ffd84a" opacity={0.45 * light} />}
      <path d="M86 62 L164 62 L148 14 L102 14 Z" fill="#5b6478" />
      <circle cx="125" cy="64" r="13" fill={light > 0.5 ? '#ffd84a' : '#e6e9ef'} stroke="#5b6478" strokeWidth="3" />
      {/* feeder (bonus) */}
      {lever > 0.01 && (
        <g opacity={Math.min(1, lever)}>
          <rect x="650" y="8" width="110" height="56" rx="12" fill={C.violet} />
          <text x="705" y="47" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fff">food</text>
        </g>
      )}
      <rect x="4" y="70" width="852" height="566" rx="26" fill="url(#gf-water)" />
      <g clipPath="url(#gf-tank)">
        {light > 0.01 && <path d="M98 70 L152 70 L410 580 L0 580 Z" fill="#ffe27a" opacity={0.4 * light} />}
        <path d="M4 110 Q60 100 116 110 T228 110 T340 110 T452 110 T564 110 T676 110 T788 110 T900 110" stroke="#ffffff" strokeWidth="6" fill="none" opacity="0.8" />
        <rect x="0" y="580" width="860" height="60" fill="#dcc9a2" />
        {g.map((i) => (
          <circle key={i} cx={14 + i * 25.5} cy={596 + ((i * 37) % 3) * 12} r={9 + (i % 3) * 2} fill={['#c4ab7e', '#a9b2c2', '#e3d2ae', '#b98e5e'][i % 4]} />
        ))}
        {/* barrier */}
        {barrier > 0.01 && <rect x={BAR_X - 13} y={580 - 200 * barrier} width="26" height={200 * barrier} rx="7" fill="#6f7d97" />}
        {/* lever + pellets (bonus) */}
        {lever > 0.01 && (
          <g opacity={Math.min(1, lever)} transform={`rotate(${-14 * nudge} 760 64)`}>
            <path d="M760 64 V300" stroke="#6f7d97" strokeWidth="10" strokeLinecap="round" />
            <rect x="738" y="290" width="44" height="74" rx="14" fill={C.violet} />
          </g>
        )}
        {pellets.map((p, i) => p > 0 && p < 1 && (
          <circle key={i} cx={680 + 8 * Math.sin(p * 9)} cy={70 + 300 * p} r="12" fill="#9b5a2b" />
        ))}
        {/* zap: the shock (gentle icon), on the left half */}
        {zap > 0.01 && (
          <g transform={`translate(${FL} ${FY + 10}) scale(${zap})`} opacity={Math.min(1, zap)}>
            <circle r="62" fill={C.amber} opacity="0.22" />
            <path d="M8 -52 L-26 6 L-2 6 L-12 52 L28 -10 L4 -10 L16 -52 Z" fill={C.amber} stroke="#c97a00" strokeWidth="4" strokeLinejoin="round" />
            <rect x="-80" y="74" width="160" height="58" rx="29" fill="#fff" stroke={C.amber} strokeWidth="5" />
            <text x="0" y="114" textAnchor="middle" fontSize="40" fontWeight="900" fill="#b86a00">shock</text>
          </g>
        )}
        <Fish x={fish.x} y={fish.y} flip={fish.flip} wag={fish.wag} s={0.95} />
        {barLabel > 0.01 && (
          <g opacity={barLabel} transform={`translate(${BAR_X} ${(1 - barLabel) * 14})`}>
            <rect x="-104" y="296" width="208" height="62" rx="31" fill="#6f7d97" />
            <text x="0" y="339" textAnchor="middle" fontSize="42" fontWeight="900" fill="#fff">barrier</text>
          </g>
        )}
        <text x="840" y="626" textAnchor="end" fontSize="30" fontWeight="800" fill="#7b6a4a">simplified drawing</text>
      </g>
      <rect x="4" y="70" width="852" height="566" rx="26" fill="none" stroke="#8fa6c2" strokeWidth="8" />
      {tag}
    </svg>
  );
};

const Header: React.FC<{ text: string; bonus?: boolean }> = ({ text, bonus }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
    <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.1, color: bonus ? '#fff' : C.ink, background: bonus ? C.violet : 'transparent', borderRadius: 999, padding: bonus ? '6px 36px' : 0 }}>{text}</div>
  </div>
);

/** A pill placed in the tank's top-right corner (svg coords). */
const TankTag: React.FC<{ o: number; text: string; color: string }> = ({ o, text, color }) => (
  o > 0.01 ? (
    <g opacity={Math.min(1, o)} transform={`translate(0 ${(1 - Math.min(1, o)) * -10})`}>
      <rect x={830 - text.length * 25 - 40} y="128" width={text.length * 25 + 40} height="62" rx="31" fill={color} />
      <text x={830 - 20} y="171" textAnchor="end" fontSize="42" fontWeight="900" fill="#fff">{text}</text>
    </g>
  ) : null
);

const lightOn = (f: number, spans: [number, number][]) => spans.reduce((m, [a, b]) => Math.max(m, ease(f, a, 3) * fadeTo(f, b, 0, 4)), 0);

// Aha timings (frames in the scene; line starts 0 / 122 / 264 / 366, word times from the voice)
const A_FISH = 34;
const A_BARRIER = 84;
const A_LIGHT = 140;
const A_SWIM = 150;
const A_ZAP = 177; // "shock" (after "an electric")
const A_OFF = 232;
const A_UNLESS = 195; // "unless the fish swam over"
const REPS = [270, 293, 316]; // last one on "light on" (L2 +53)
const A_LEARNED = 296; // "better and better"
const A_CAL = 369;
const FLIPS = [429, 454, 478, 518]; // "hour", "day", "week", "month"
const WAITS = ['1 hour', '1 day', '1 week', '1 month'];

const Calendar: React.FC<{ f: number; y: number; flips: number[]; o: number }> = ({ f, y, flips, o }) => {
  let k = -1;
  flips.forEach((s, i) => { if (f >= s) k = i; });
  const p = k >= 0 ? pop(f, flips[k]) : 1;
  return (
    <div style={{ position: 'absolute', left: 170, width: 640, top: y, height: 290, opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', borderRadius: 34, border: `6px solid ${C.amber}`, boxShadow: '0 12px 30px rgba(30,40,80,0.12)', overflow: 'hidden' }}>
        <div style={{ height: 80, background: C.amber, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>wait…</div>
        <div style={{ height: 198, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 800 }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: C.ink, transform: `rotateX(${(1 - Math.min(1, p)) * 80}deg)`, transformOrigin: '50% 0%' }}>
            {k >= 0 ? WAITS[k] : <span style={{ color: C.muted }}>…</span>}
          </div>
        </div>
      </div>
      {[160, 480].map((x) => <div key={x} style={{ position: 'absolute', left: x - 10, top: -22, width: 20, height: 50, borderRadius: 10, background: '#5b6478' }} />)}
    </div>
  );
};

const Aha: SceneComponent = () => {
  const f = useCurrentFrame();
  const moves: Move[] = [[A_SWIM, 36, FL, FR], [A_OFF, 26, FR, FL]];
  REPS.forEach((r) => { moves.push([r + 2, 12, FL, FR], [r + 15, 10, FR, FL]); });
  const fish = fishAt(f, moves);
  const light = lightOn(f, [[A_LIGHT, A_OFF], ...REPS.map((r) => [r, r + 16] as [number, number])]);
  const zap = f < A_ZAP ? 0 : pop(f, A_ZAP) * fadeTo(f, 222, 0, 10);
  const fishIn = pop(f, A_FISH);
  const tankIn = ease(f, 0, 14);
  const sped = ease(f, REPS[0] - 4, 6) * fadeTo(f, 356, 0, 8);
  const learned = f >= A_LEARNED ? pop(f, A_LEARNED) * fadeTo(f, A_CAL - 4, 0, 8) : 0;
  return (
    <>
      <Header text="The lab test" />
      <div style={{ position: 'absolute', inset: 0, opacity: tankIn, transform: `translateY(${(1 - tankIn) * 60}px)` }}>
        <Tank
          fish={{ ...fish, y: fish.y + (1 - fishIn) * 40 }}
          light={light}
          barrier={ease(f, A_BARRIER, 12)}
          barLabel={ease(f, A_BARRIER + 8, 8) * fadeTo(f, 124, 0, 10)}
          zap={zap}
          tag={<TankTag o={sped} text="sped up" color={C.amber} />}
        />
      </div>
      {f >= A_LIGHT && f < A_LEARNED && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 900, opacity: fadeTo(f, A_LEARNED - 10, 0, 8) }}>
          <div style={{ background: '#fff4c2', color: '#9a6a00', borderRadius: 999, padding: '8px 32px', transform: `scale(${pop(f, A_LIGHT)})` }}>light on</div>
          {f >= A_ZAP && <div style={{ color: C.muted, transform: `scale(${pop(f, A_ZAP)})` }}>→</div>}
          {f >= A_ZAP && <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '8px 32px', transform: `scale(${pop(f, A_ZAP)})` }}>shock</div>}
        </div>
      )}
      {f >= A_UNLESS && f < A_LEARNED && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1190, display: 'flex', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.blue, opacity: fadeTo(f, A_LEARNED - 10, 0, 8), transform: `scale(${pop(f, A_UNLESS)})` }}>unless it swims over!</div>
      )}
      {learned > 0.01 && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1090, display: 'flex', justifyContent: 'center', transform: `scale(${learned})` }}>
          <div style={{ background: C.blue, color: '#fff', borderRadius: 999, padding: '14px 52px', fontSize: 80, fontWeight: 900, boxShadow: '0 14px 34px rgba(60,131,246,0.35)' }}>Learned ✓</div>
        </div>
      )}
      {f >= A_CAL && <Calendar f={f} y={1030} flips={FLIPS} o={ease(f, A_CAL, 10)} />}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_FISH} src={SFX.click} volume={0.28} />
      <Sfx at={A_BARRIER} src={SFX.click} volume={0.28} />
      <Sfx at={A_LIGHT} src={SFX.click} volume={0.3} />
      <Sfx at={A_SWIM} src={SFX.whoosh} volume={0.22} />
      <Sfx at={A_ZAP} src={SFX.click} volume={0.25} />
      {REPS.map((r) => <Sfx key={r} at={r} src={SFX.click} volume={0.24} />)}
      <Sfx at={A_UNLESS} src={SFX.click} volume={0.22} />
      <Sfx at={A_LEARNED} src={SFX.click} volume={0.3} />
      <Sfx at={A_CAL} src={SFX.whoosh} volume={0.25} />
      {FLIPS.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.28} />)}
    </>
  );
};

// Reveal: line 0 = "And the goldfish still remembered! A month or more, not three seconds." ("month" at 62, "not" at 104)
const R_LIGHT = 6;
const R_HIT = 62;
const R_THREE = 104;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fish = fishAt(f, [[R_LIGHT + 8, 24, FL, FR]]);
  const chime = at(scene, 0, 0.93);
  const myth = at(scene, 1, 0.66);
  const three = f >= R_THREE ? pop(f, R_THREE) : 0;
  const stamp = f >= myth ? Math.max(1, 1.5 - 0.5 * ease(f, myth, 5)) : 0;
  return (
    <>
      <Header text="The lab test" />
      <Tank
        fish={fish}
        light={ease(f, R_LIGHT, 3)}
        barrier={1}
        tag={<TankTag o={ease(f, 0, 8)} text="1 month later" color={C.amber} />}
      />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: fadeTo(f, 0, 0, 8) }}>
        <Calendar f={9999} y={1030} flips={[0, 0, 0, 0]} o={1} />
      </div>
      {f >= R_HIT && (
        <div style={{ position: 'absolute', left: 80, top: 1040, transform: `scale(${pop(f, R_HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={390} h={250} drawH={100} font={56} check />
        </div>
      )}
      {three > 0.01 && (
        <div style={{ position: 'absolute', left: 520, top: 1040, transform: `scale(${three})`, transformOrigin: '50% 50%' }}>
          <Chip i={0} x={0} y={0} w={390} h={250} drawH={100} font={56} />
          {stamp > 0 && (
            <div style={{ position: 'absolute', left: 0, width: 390, top: 80, display: 'flex', justifyContent: 'center', transform: `rotate(-14deg) scale(${stamp})`, opacity: Math.min(1, ease(f, myth, 4)) }}>
              <div style={{ border: `9px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.88)', borderRadius: 18, padding: '0 26px', fontSize: 84, fontWeight: 900, letterSpacing: 6 }}>MYTH</div>
            </div>
          )}
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={R_LIGHT} src={SFX.click} volume={0.28} />
      <Sfx at={R_HIT - 31} src={SFX.riser} volume={0.3} />
      <Sfx at={R_THREE} src={SFX.click} volume={0.25} />
      <Sfx at={myth} src={SFX.buzz} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={275} y={1120} start={chime} seed={5} />
    </>
  );
};

// Bonus: "Bonus fact: goldfish can learn to press a lever for food, and seem to know what time it comes each day!"
const B_LEVER = 10;
const B_NUDGE = [62, 128];
const B_CLOCK = 108;
const B_DAY = 136;

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const fish = fishAt(f, [[20, 30, FR, 640]], FR);
  const nudge = B_NUDGE.reduce((m, s) => Math.max(m, ease(f, s, 4) * fadeTo(f, s + 8, 0, 8)), 0);
  const pellets = B_NUDGE.map((s) => (f < s + 4 ? 0 : Math.min(1, (f - s - 4) / 34)));
  const clock = f >= B_CLOCK ? pop(f, B_CLOCK) : 0;
  return (
    <>
      <Header text="Bonus fact" bonus />
      <Tank
        fish={{ ...fish, x: fish.x + 22 * nudge }}
        light={0}
        barrier={fadeTo(f, 0, 0, 12)}
        lever={pop(f, B_LEVER)}
        nudge={nudge}
        pellets={pellets}
      />
      {clock > 0.01 && (
        <div style={{ position: 'absolute', left: 120, width: 740, top: 1050, height: 250, transform: `scale(${clock})`, background: '#fff', borderRadius: 34, border: `6px solid ${C.violet}`, boxShadow: '0 12px 30px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
          <svg width={190} height={190} viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="60" fill="#fff" stroke={C.violet} strokeWidth="9" />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x="67" y="16" width="6" height={i % 3 ? 8 : 14} rx="2" fill={C.violet} transform={`rotate(${i * 30} 70 70)`} />)}
            <path d="M70 70 L44 56 M70 70 L70 26" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
            <circle cx="70" cy="70" r="7" fill={C.ink} />
          </svg>
          <div style={{ fontSize: 76, fontWeight: 900, color: C.violet, lineHeight: 1.05, opacity: ease(f, B_DAY, 8), transform: `translateY(${(1 - ease(f, B_DAY, 8)) * 16}px)` }}>same time,<br />every day</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={B_LEVER} src={SFX.click} volume={0.28} />
      {B_NUDGE.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.3} />)}
      <Sfx at={B_CLOCK} src={SFX.click} volume={0.28} />
      <Sfx at={B_DAY} src={SFX.click} volume={0.22} />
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

/** Cover (1080x1920): the question and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Headline y={390} size={110} />
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[680, 1050][Math.floor(i / 2)]} w={460} h={340} drawH={150} font={66} />
    ))}
  </AbsoluteFill>
);
