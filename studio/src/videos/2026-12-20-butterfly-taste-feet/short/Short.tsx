// Fun Science short "Butterfly taste test" (1080x1920, ~39 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order antennae, feet, wings, eyes), each a mini butterfly with that
// part coloured; `aha` = a mother butterfly flies over a few plants (a caterpillar "eats only a few kinds of plants"),
// lands on a leaf (zoom), drums with her front legs (tap ripples), leaf chemicals light up, her antennae smell the air
// (antennae chip greys out), then a zoom on the legs touching the leaf (not labelled yet); `reveal` = "With her feet" ✓ on
// "feet", taste-sensor dots light up on her feet, then eggs on the leaf ("✓ right plant"); `bonus` = front legs =
// drumming + tasting (Ozaki et al., 2011) and "tasting your lunch by stepping on it"; `end` = hook layout (loop).
// Drawings are ours (flat SVG, simplified). Sources: see brief.md (Wikipedia Butterfly, Ozaki et al. 2011).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-butterfly-taste-feet';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const WING = '#f39a2b';
const WING2 = '#e07a1a';
const DARK = '#3b2a20';
const GREY = '#c3c9d6';
const GREY_DK = '#9aa2b2';
const LEAF = '#5cb85c';
const LEAF_DK = '#3f9a45';
const LEAF_LT = '#8fd68a';
const SENSOR = '#ffd23f';
const PINK = '#e0559a';
const HEADLINE = 'Butterfly taste test';

type Part = 'antennae' | 'legs' | 'wings' | 'eyes';

// ---------- the butterfly (side view, head right; origin = where the feet touch the leaf) ----------
type Pt = [number, number];
const legPts = (lift: number): Pt[][] => [
  // front, mid, hind: hip, knee, ankle, toe (ankle→toe = the foot segment)
  [[30, -52], [60, -38 - lift * 0.5], [70, -4 - lift], [84, -lift]],
  [[18, -50], [14, -30], [4, -4], [-8, 0]],
  [[6, -50], [-28, -36], [-48, -4], [-62, 0]],
];
/** Toe positions (local units, feet on the leaf). */
const TOES: Pt[] = [[84, 0], [-8, 0], [-62, 0]];

type FlyProps = {
  x: number; y: number; s: number;
  flap?: number; // wing scaleY: 1 = folded up, smaller = mid-flap
  tap?: number; // 0..1 front-foot lift
  sensors?: number; // 0..1 taste-sensor dots on the feet light up
  antGlow?: number;
  frontHi?: number; // front-leg highlight
  hi?: Part; hiColor?: string; // icon mode: grey butterfly, one part coloured
  id: string;
};

const Fly: React.FC<FlyProps> = ({ x, y, s, flap = 1, tap = 0, sensors = 0, antGlow = 0, frontHi = 0, hi, hiColor = C.violet, id }) => {
  const icon = !!hi;
  const col = (p: Part, base: string) => (icon ? (hi === p ? hiColor : base === DARK ? GREY_DK : GREY) : base);
  const legW = icon ? 9 : 4.5;
  const antW = icon ? 8 : 4;
  const legs = legPts(16 * tap);
  const legPath = (p: Pt[]) => `M${p[0][0]} ${p[0][1]} L${p[1][0]} ${p[1][1]} L${p[2][0]} ${p[2][1]} L${p[3][0]} ${p[3][1]}`;
  const ant1 = 'M50 -80 Q66 -136 100 -166';
  const ant2 = 'M45 -80 Q52 -138 78 -176';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* legs (under the body) */}
      {legs.map((p, k) => (
        <g key={k}>
          {k === 0 && frontHi > 0.01 && <path d={legPath(p)} stroke={SENSOR} strokeWidth={legW + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75 * frontHi} />}
          <path d={legPath(p)} stroke={col('legs', DARK)} strokeWidth={legW} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {sensors > 0.01 &&
            [0.3, 0.65, 0.98].map((t) => {
              const sx = p[2][0] + (p[3][0] - p[2][0]) * t;
              const sy = p[2][1] + (p[3][1] - p[2][1]) * t;
              return (
                <g key={t} opacity={sensors}>
                  <circle cx={sx} cy={sy} r={2.6 + 3.5 * sensors} fill={SENSOR} opacity={0.35} />
                  <circle cx={sx} cy={sy} r={2.4} fill={SENSOR} stroke="#b88a00" strokeWidth={0.8} />
                </g>
              );
            })}
        </g>
      ))}
      {/* wings, folded up over the back; flap squashes them toward the body */}
      <g transform={`translate(8 -76) scale(1 ${flap}) translate(-8 76)`}>
        <path d="M2 -76 C -40 -84 -96 -110 -92 -150 C -88 -186 -40 -190 -14 -160 C 0 -140 4 -100 2 -76 Z" fill={col('wings', WING2)} stroke={col('wings', DARK)} strokeWidth={icon ? 6 : 4} strokeLinejoin="round" />
        <path d="M14 -78 C 20 -150 40 -220 60 -250 C 20 -258 -40 -232 -52 -190 C -60 -150 -20 -110 14 -78 Z" fill={col('wings', WING)} stroke={col('wings', DARK)} strokeWidth={icon ? 6 : 5} strokeLinejoin="round" />
        {!icon && (
          <>
            <path d="M60 -250 C 20 -258 -10 -246 -22 -232 C 0 -222 30 -224 52 -238 Z" fill={DARK} />
            {[[36, -242], [18, -243], [2, -238]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={4.5} fill="#fff" />)}
            <path d="M14 -80 L 30 -200 M10 -82 L -20 -200 M8 -82 L -44 -170" stroke={DARK} strokeWidth={2.5} opacity={0.55} fill="none" />
            <path d="M0 -80 L -70 -150 M0 -80 L -40 -176" stroke={DARK} strokeWidth={2.5} opacity={0.45} fill="none" />
          </>
        )}
      </g>
      {/* body */}
      <ellipse cx={-45} cy={-62} rx={58} ry={13} fill={col('wings', DARK) === GREY ? GREY_DK : icon ? GREY_DK : DARK} />
      {!icon && [-80, -64, -48, -32, -16].map((sx) => <line key={sx} x1={sx} x2={sx} y1={-72} y2={-52} stroke="#6b5040" strokeWidth={2} />)}
      <ellipse cx={18} cy={-64} rx={22} ry={17} fill={icon ? GREY_DK : DARK} />
      <circle cx={48} cy={-70} r={14} fill={icon ? GREY_DK : DARK} />
      <circle cx={53} cy={-72} r={hi === 'eyes' ? 15 : 7} fill={icon ? (hi === 'eyes' ? hiColor : '#7d8596') : '#111'} />
      {!icon && <circle cx={55.5} cy={-75} r={2.2} fill="#fff" />}
      {!icon && <path d="M57 -60 a 6 6 0 1 1 -3 9" stroke={DARK} strokeWidth={2.5} fill="none" />}
      {/* antennae */}
      {antGlow > 0.01 && (
        <g opacity={antGlow}>
          <path d={ant1} stroke={SENSOR} strokeWidth={antW + 8} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d={ant2} stroke={SENSOR} strokeWidth={antW + 8} fill="none" strokeLinecap="round" opacity={0.7} />
          <circle cx={102} cy={-168} r={12} fill={SENSOR} opacity={0.7} />
          <circle cx={79} cy={-178} r={12} fill={SENSOR} opacity={0.7} />
        </g>
      )}
      <path d={ant1} stroke={col('antennae', DARK)} strokeWidth={antW} fill="none" strokeLinecap="round" />
      <path d={ant2} stroke={col('antennae', DARK)} strokeWidth={antW} fill="none" strokeLinecap="round" />
      <ellipse cx={102} cy={-168} rx={icon ? 10 : 7} ry={icon ? 8 : 5} fill={col('antennae', DARK)} transform="rotate(-40 102 -168)" />
      <ellipse cx={79} cy={-178} rx={icon ? 10 : 7} ry={icon ? 8 : 5} fill={col('antennae', DARK)} transform="rotate(-60 79 -178)" />
      <title>{id}</title>
    </g>
  );
};

/** A small icon svg (for the chips). */
const FlyIcon: React.FC<{ part: Part; color: string; h: number }> = ({ part, color, h }) => (
  <svg width={h * 0.95} height={h} viewBox="-115 -262 230 272" style={{ display: 'block', overflow: 'visible' }}>
    <line x1={-100} x2={110} y1={4} y2={4} stroke={LEAF} strokeWidth={10} strokeLinecap="round" />
    <Fly x={0} y={0} s={1} hi={part} hiColor={color} id={`icon-${part}`} />
  </svg>
);

// ---------- chips (bank order, equal) ----------
const CHIPS: { part: Part; top: string; word: string; color: string }[] = [
  { part: 'antennae', top: 'With her', word: 'antennae', color: C.blue },
  { part: 'legs', top: 'With her', word: 'feet', color: C.amber },
  { part: 'wings', top: 'With her', word: 'wings', color: C.violet },
  { part: 'eyes', top: 'With her', word: 'eyes', color: PINK },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean; row?: boolean; dim?: number }> = ({ i, x, y, w, h, scale = 1, drawH, font, check, row, dim = 0 }) => {
  const c = CHIPS[i];
  const color = dim > 0.5 ? GREY_DK : c.color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 20 : 10, scale: String(scale), opacity: 1 - 0.45 * dim }}>
      <FlyIcon part={c.part} color={color} h={drawH} />
      {row ? (
        <div style={{ fontSize: font, fontWeight: 900, color, lineHeight: 1, whiteSpace: 'nowrap' }}>{`${c.top} ${c.word}`}</div>
      ) : (
        <div style={{ fontSize: font, fontWeight: 900, color, lineHeight: 1.04, textAlign: 'center' }}>{c.top}<br />{c.word}</div>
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
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return p > 0.01 ? <Chip key={i} i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={118} font={58} /> : null;
      })}
    </>
  );
};

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={375} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

/** Frame-0 art under the chips: the butterfly standing on a leaf. */
const HookArt: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
    <path d="M300 1276 Q490 1248 690 1274 Q500 1326 300 1276 Z" fill={LEAF} stroke={LEAF_DK} strokeWidth={4} />
    <path d="M300 1276 Q490 1290 690 1274" stroke={LEAF_DK} strokeWidth={3} fill="none" />
    <Fly x={490} y={1265} s={0.66} id="hook-fly" />
  </svg>
);

const SETTLE = 4; // frames between the cards settling in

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
/** Front-foot lift for drumming: each contact frame c lifts over c-6…c-3 and lands at c. */
const tapLift = (f: number, contacts: number[]) => {
  let v = 0;
  for (const c of contacts) {
    const d = f - (c - 6);
    if (d >= 0 && d <= 6) v = Math.max(v, d <= 3 ? d / 3 : (6 - d) / 3);
  }
  return v;
};

// ---------- the world (wide-shot coordinates = screen at zoom 1) ----------
const LX = 470;
const LY = 921; // leaf top where she stands
const BS = 0.8; // butterfly scale in the world
const LEAF_PATH = `M${LX - 190} ${LY + 12} Q ${LX} ${LY - 11} ${LX + 200} ${LY + 10} Q ${LX + 20} ${LY + 80} ${LX - 190} ${LY + 12} Z`;

type Cam = { z: number; wx: number; wy: number; sx: number; sy: number };
const WIDE: Cam = { z: 1.2, wx: 470, wy: 1000, sx: 490, sy: 1000 };
const CLOSE: Cam = { z: 3, wx: 490, wy: 920, sx: 490, sy: 1060 };
const LEGS: Cam = { z: 5.5, wx: 488, wy: 905, sx: 500, sy: 930 };
const mix = (a: Cam, b: Cam, t: number): Cam => ({
  z: a.z + (b.z - a.z) * t, wx: a.wx + (b.wx - a.wx) * t, wy: a.wy + (b.wy - a.wy) * t, sx: a.sx + (b.sx - a.sx) * t, sy: a.sy + (b.sy - a.sy) * t,
});
const toScreen = (c: Cam, p: Pt): Pt => [c.sx + (p[0] - c.wx) * c.z, c.sy + (p[1] - c.wy) * c.z];

// chemical dots inside the leaf (world)
const DOTS: { x: number; y: number; c: string }[] = Array.from({ length: 22 }, (_, i) => {
  const x = LX - 150 + i * 15 + ((i * 37) % 9) - 4;
  const y = LY + 12 + ((i * 7) % 5) * 5 + (Math.abs(x - LX) < 90 ? 6 : 0);
  return { x, y, c: ['#7b61ff', '#ef4343', '#3c83f6', '#f59f0a'][i % 4] };
});
const toeWorld = (k: number): Pt => [LX + TOES[k][0] * BS, LY + TOES[k][1] * BS];
const EGGS: Pt[] = [[396, 917], [409, 916], [422, 916]];

type WorldState = {
  cam: Cam; bx: number; by: number; flap: number; tap: number; sensors?: number; antGlow?: number; frontHi?: number;
  dots?: number; dotGlow?: number; dotRise?: number; eggs?: number[]; plants?: number;
};

const World: React.FC<{ s: WorldState }> = ({ s }) => {
  const { cam, dots = 0, dotGlow = 0, dotRise = 0, eggs = [0, 0, 0], plants = 1 } = s;
  const near = (d: { x: number }) => Math.min(...TOES.map((_, k) => Math.abs(d.x - toeWorld(k)[0])));
  return (
    <div style={{ position: 'absolute', left: 0, top: 268, width: 1080, height: 1330 - 268, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: -268, width: 1080, height: 1920, transform: `translate(${cam.sx - cam.wx * cam.z}px, ${cam.sy - cam.wy * cam.z}px) scale(${cam.z})`, transformOrigin: '0 0' }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {/* ground */}
          <rect x={-400} y={1300} width={1900} height={200} fill="#dff0d6" />
          {/* left plant: grass blades (a different kind) */}
          <g opacity={plants}>
            {[-60, -30, 0, 30, 60].map((dx, k) => (
              <path key={dx} d={`M${200 + dx * 0.3} 1300 Q ${200 + dx} ${1150 - k * 8} ${200 + dx * 2.2} ${1010 + (k % 2) * 40}`} stroke="#7cbf5a" strokeWidth={14} fill="none" strokeLinecap="round" />
            ))}
            {/* right plant: round leaves */}
            <path d="M760 1300 L760 1040" stroke="#4f9a4a" strokeWidth={10} />
            {[[720, 1180], [800, 1120], [722, 1060], [790, 1010]].map(([cx, cy]) => <circle key={cx * cy} cx={cx} cy={cy} r={44} fill="#9cd27a" stroke="#4f9a4a" strokeWidth={4} />)}
          </g>
          {/* the host plant */}
          <path d={`M${LX - 150} 1300 C ${LX - 160} 1150 ${LX - 200} 1000 ${LX - 188} ${LY + 14}`} stroke={LEAF_DK} strokeWidth={10} fill="none" />
          <path d={`M${LX - 158} 1180 Q ${LX - 60} 1120 ${LX + 20} 1160 Q ${LX - 70} 1210 ${LX - 158} 1180 Z`} fill={LEAF} stroke={LEAF_DK} strokeWidth={4} />
          <path d={`M${LX - 156} 1080 Q ${LX - 240} 1020 ${LX - 300} 1060 Q ${LX - 230} 1110 ${LX - 156} 1080 Z`} fill={LEAF} stroke={LEAF_DK} strokeWidth={4} />
          <path d={LEAF_PATH} fill={LEAF} stroke={LEAF_DK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M${LX - 190} ${LY + 12} Q ${LX} ${LY + 32} ${LX + 200} ${LY + 10}`} stroke={LEAF_DK} strokeWidth={2.5} fill="none" />
          {[-120, -60, 0, 60, 120].map((dx) => (
            <path key={dx} d={`M${LX + dx} ${LY + 22} L${LX + dx + 30} ${LY + 4}`} stroke={LEAF_LT} strokeWidth={2} />
          ))}
          {/* chemicals in the leaf */}
          {dots > 0.01 &&
            DOTS.map((d, k) => {
              const n = near(d) < 14 ? 1 : 0;
              const g = Math.max(0, dotGlow) * (near(d) < 26 ? 1 : 0.25);
              const rise = n * dotRise * 7;
              return (
                <g key={k} opacity={dots}>
                  {g > 0.02 && <circle cx={d.x} cy={d.y - rise} r={3 + 4 * g} fill={d.c} opacity={0.3} />}
                  <circle cx={d.x} cy={d.y - rise} r={2.6} fill={d.c} />
                </g>
              );
            })}
          {/* eggs */}
          {EGGS.map(([ex, ey], k) =>
            eggs[k] > 0.01 ? (
              <ellipse key={k} cx={ex} cy={ey - 6 * eggs[k]} rx={4.6 * eggs[k]} ry={6.6 * eggs[k]} fill="#fff4c2" stroke="#c9a640" strokeWidth={1.2} />
            ) : null,
          )}
          <Fly x={s.bx} y={s.by} s={BS} flap={s.flap} tap={s.tap} sensors={s.sensors} antGlow={s.antGlow} frontHi={s.frontHi} id="fly" />
        </svg>
      </div>
    </div>
  );
};

/** Tap ripples at the front toe (screen coords), one per contact. */
const Ripples: React.FC<{ f: number; cam: Cam; contacts: number[]; scale?: number }> = ({ f, cam, contacts, scale = 1 }) => {
  const [tx, ty] = toScreen(cam, toeWorld(0));
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {contacts.map((c) => {
        const d = f - c;
        if (d < 0 || d > 14) return null;
        const p = d / 14;
        return (
          <g key={c} opacity={1 - p}>
            <ellipse cx={tx} cy={ty + 4} rx={(18 + 60 * p) * scale} ry={(6 + 18 * p) * scale} fill="none" stroke="#fff" strokeWidth={6} />
            <path d={`M${tx + 20 * scale} ${ty - 30 * scale} l ${16 * scale} ${-20 * scale} M${tx + 34 * scale} ${ty - 10 * scale} l ${24 * scale} ${-8 * scale}`} stroke={C.amber} strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

const Pill: React.FC<{ x: number; y: number; p: number; bg: string; fg?: string; border?: string; size?: number; origin?: string; children: React.ReactNode; o?: number }> = ({ x, y, p, bg, fg = '#fff', border, size = 58, origin = '0% 50%', children, o = 1 }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: origin, opacity: o, background: bg, color: fg, border: border ? `5px solid ${border}` : undefined, borderRadius: 24, padding: '4px 26px', fontSize: size, fontWeight: 900, lineHeight: 1.15, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(30,40,80,0.16)' }}>
      {children}
    </div>
  ) : null;

const Note: React.FC<{ o: number; text: string; x?: number; y?: number }> = ({ o, text, x = 60, y = 1272 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o, background: 'rgba(246,247,251,0.85)', borderRadius: 12, padding: '0 10px' }}>{text}</div> : null;

const Caterpillar: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 2} height={h} viewBox="0 0 200 100" style={{ display: 'block' }}>
    {[30, 58, 86, 114, 142].map((cx, k) => <circle key={cx} cx={cx} cy={60 - (k === 2 ? 14 : k === 1 || k === 3 ? 8 : 0)} r={22} fill={k % 2 ? '#8bc34a' : '#7cb342'} stroke="#4e7d24" strokeWidth={4} />)}
    <circle cx={170} cy={52} r={24} fill="#4e7d24" />
    <circle cx={178} cy={46} r={5} fill="#fff" />
    <path d="M166 30 l-6 -18 M178 30 l6 -18" stroke="#4e7d24" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// ---------- aha (lines at 0 / 135 / 227 / 302 / 436, scene 489) ----------
const LAND = 150; // ~"lands"
const ZOOM1 = 154;
const TAPS1 = [182, 192, 207, 214, 221]; // drumming, then the spoken "Tap, tap, tap"
const TAPS2 = [240, 258, 276, 292];
const TAPS4 = [452, 468];
const ZOOM2 = 436;

const flightPos = (f: number): Pt => {
  const x = kf(f, [[0, -160], [36, 260], [70, 720], [100, 640], [130, 400], [LAND - 12, LX - 6], [LAND, LX]]);
  const y = kf(f, [[0, 520], [36, 620], [70, 1000], [100, 760], [130, 700], [LAND - 12, LY - 40], [LAND, LY]]);
  const bob = f < LAND - 12 ? 14 * Math.sin(f / 4) : 0;
  return [x, y + bob];
};
const flapAt = (f: number) => (f < LAND ? 0.6 + 0.4 * Math.cos(f * 1.1) : 1 - 0.12 * ease(f, LAND, 4) * fadeTo(f, LAND + 10, 0, 8));

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const qIn = 16; // ~"the right plant"
  const cat = 64; // ~"Many caterpillars"
  const chem = 257; // ~"chemicals"
  const ant = at(scene, 3, 0); // "Her antennae?"
  const smell = ant + 48; // ~"smell the air"
  const what = ant + 80; // ~"So what is doing the tasting?"
  const cam = f < ZOOM2 ? mix(WIDE, CLOSE, ease(f, ZOOM1, 24)) : mix(CLOSE, LEGS, ease(f, ZOOM2, 22));
  const [bx, by] = flightPos(f);
  const taps = [...TAPS1, ...TAPS2, ...TAPS4];
  const contactGlow = Math.max(0, ...TAPS2.map((c) => (f >= c && f < c + 14 ? 1 - (f - c) / 14 : 0)));
  const antGlow = ease(f, ant, 8) * fadeTo(f, ZOOM2, 0, 10);
  const [ax, ay] = toScreen(cam, [LX + 92 * BS, LY - 160 * BS]);
  const qmarks = ease(f, qIn, 8) * fadeTo(f, 128, 0, 8);
  return (
    <>
      <World
        s={{
          cam, bx, by, flap: flapAt(f), tap: tapLift(f, taps), antGlow,
          dots: ease(f, chem, 10), dotGlow: Math.max(contactGlow, f >= ZOOM2 + 14 ? 0.6 + 0.4 * Math.sin(f / 4) : 0), dotRise: ease(f, ZOOM2 + 18, 20),
          plants: 1,
        }}
      />
      {/* "?" over the plants: which one? */}
      {qmarks > 0.01 &&
        ([[200, 900], [LX - 40, 760], [760, 880]] as Pt[]).map((q) => toScreen(WIDE, q)).map(([qx, qy], k) => (
          <div key={k} style={{ position: 'absolute', left: qx - 50, top: qy - 60, width: 100, height: 100, borderRadius: 50, background: C.violet, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: qmarks, transform: `scale(${pop(f, qIn + 4 * k)})` }}>?</div>
        ))}
      {/* caterpillar card */}
      {f >= cat && (
        <div style={{ position: 'absolute', left: 60, top: 300, width: 960, opacity: fadeTo(f, ZOOM1 - 6, 0, 8), transform: `scale(${pop(f, cat)})`, transformOrigin: '50% 50%' }}>
          <div style={{ background: C.card, border: '5px solid #7cb342', borderRadius: 30, padding: '16px 28px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 10px 26px rgba(30,40,80,0.12)' }}>
            <Caterpillar h={110} />
            <div style={{ fontSize: 58, fontWeight: 900, color: '#4e7d24', lineHeight: 1.1 }}>eats only a few<br />kinds of plants</div>
          </div>
        </div>
      )}
      <Ripples f={f} cam={cam} contacts={[...TAPS1, ...TAPS2]} scale={cam.z / 3} />
      {/* "tap tap tap" on the spoken taps */}
      {TAPS1.slice(2).map((c, k) => (
        <Pill key={c} x={700 + k * 70} y={930 - k * 80} p={f >= c ? pop(f, c) : 0} bg={C.amber} o={fadeTo(f, 226, 0, 8)}>tap</Pill>
      ))}
      <Pill x={60} y={1150} p={f >= chem ? pop(f, chem) : 0} bg={C.card} fg="#5b3fd6" border={C.violet} o={fadeTo(f, ant - 6, 0, 8)}>leaf chemicals</Pill>
      {/* antennae: scent wisps from the air */}
      {antGlow > 0.01 && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: antGlow }}>
          {[0, 1, 2].map((k) => {
            const t = ((f - ant) / 40 + k / 3) % 1;
            const x0 = 1040 - t * 300;
            const y0 = ay - 50 + k * 50;
            return <path key={k} d={`M${x0} ${y0} q 30 -24 60 0 t 60 0 t 60 0`} stroke="#9aa6c8" strokeWidth={8} fill="none" strokeLinecap="round" opacity={Math.sin(t * Math.PI)} />;
          })}
        </svg>
      )}
      <Pill x={ax - 40} y={ay - 210} p={f >= smell ? pop(f, smell) : 0} bg="#6b7a99" o={fadeTo(f, ZOOM2, 0, 8)}>smells the air</Pill>
      {f >= ant + 2 && (
        <div style={{ position: 'absolute', left: 60, top: 280, opacity: fadeTo(f, ZOOM2 - 4, 0, 8), transform: `scale(${pop(f, ant + 2)})`, transformOrigin: '0% 50%' }}>
          <Chip i={0} x={0} y={0} w={640} h={120} drawH={88} font={56} row dim={ease(f, smell, 14)} />
        </div>
      )}
      {f >= what && (
        <div style={{ position: 'absolute', left: 90, top: 640, width: 150, height: 150, borderRadius: 75, background: C.violet, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fadeTo(f, ZOOM2, 0, 8), transform: `scale(${pop(f, what) * (1 + 0.05 * Math.sin(f / 4))})` }}>?</div>
      )}
      <Note o={ease(f, ZOOM1, 10)} text="simplified drawing" />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((k) => <Sfx key={`q${k}`} at={qIn + 4 * k} src={SFX.click} volume={0.22} />)}
      <Sfx at={cat} src={SFX.click} volume={0.28} />
      <Sfx at={LAND} src={SFX.click} volume={0.25} />
      <Sfx at={ZOOM1} src={SFX.whoosh} volume={0.28} />
      {[...TAPS1, ...TAPS2, ...TAPS4].map((c) => <Sfx key={`t${c}`} at={c} src={SFX.click} volume={0.24} />)}
      <Sfx at={chem} src={SFX.click} volume={0.28} />
      <Sfx at={ant + 2} src={SFX.click} volume={0.28} />
      <Sfx at={smell} src={SFX.whoosh} volume={0.18} />
      <Sfx at={what} src={SFX.click} volume={0.3} />
      <Sfx at={ZOOM2} src={SFX.whoosh} volume={0.3} />
      <Sfx at={scene.frames + HIT - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const HIT = 15; // "Her feet!": "feet" starts ~0.49 s into the line
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sensorsL = 60; // ~"taste sensors"
  const chime = at(scene, 0, 0.95);
  const l1 = at(scene, 1, 0);
  const right = l1 + 27; // ~"tastes right"
  const lay = l1 + 50; // ~"lays her eggs"
  const cam = mix(LEGS, CLOSE, ease(f, l1, 20));
  const sensors = ease(f, HIT + 2, 10);
  const [tx, ty] = toScreen(cam, toeWorld(0));
  const eggs = [0, 1, 2].map((k) => (f >= lay + 5 * k ? Math.min(1.1, pop(f, lay + 5 * k)) : 0));
  return (
    <>
      <World s={{ cam, bx: LX, by: LY, flap: 1, tap: 0, sensors: sensors * (1 + 0.15 * Math.sin(f / 4)), dots: 1, dotGlow: 0.6 * fadeTo(f, l1, 0, 10), dotRise: 1, eggs }} />
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={1} x={0} y={0} w={560} h={130} drawH={94} font={60} check row />
        </div>
      )}
      {f >= sensorsL && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, l1, 0, 8) }}>
          <line x1={tx} y1={ty + 10} x2={640} y2={1120} stroke="#b88a00" strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, sensorsL, 8)} />
        </svg>
      )}
      <Pill x={400} y={1110} p={f >= sensorsL ? pop(f, sensorsL) : 0} bg={SENSOR} fg="#6b4e00" o={fadeTo(f, l1, 0, 8)}>taste sensors</Pill>
      <Pill x={60} y={1130} p={f >= right ? pop(f, right) : 0} bg={C.green}>✓ right plant</Pill>
      {f >= lay && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {(() => {
            const [ex, ey] = toScreen(cam, [409, 912]);
            return <ellipse cx={ex} cy={ey} rx={70} ry={44} fill="none" stroke={C.green} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, lay, 8)} />;
          })()}
        </svg>
      )}
      <Pill x={250} y={940} p={f >= lay ? pop(f, lay + 4) : 0} bg={C.card} fg="#8a6a10" border="#c9a640">eggs</Pill>
      <Note o={1} text="simplified drawing" />
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={sensorsL} src={SFX.click} volume={0.28} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={right} src={SFX.click} volume={0.28} />
      {[0, 1, 2].map((k) => <Sfx key={k} at={lay + 5 * k} src={SFX.click} volume={0.24} />)}
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={340} y={345} start={chime} seed={26} />
    </>
  );
};

// ---------- bonus: front legs = drumming + tasting ----------
const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const label = 88; // ~"front legs"
  const taps = [140, 150, 160]; // ~"drums with"
  const lunch = 166; // ~"Imagine tasting your lunch"
  const step = 196; // ~"stepping"
  const cam = mix(CLOSE, LEGS, ease(f, 2, 22));
  const footY = kf(f, [[lunch, -120], [step, 0]]);
  return (
    <>
      <World s={{ cam, bx: LX, by: LY, flap: 1, tap: tapLift(f, taps), sensors: 1, frontHi: ease(f, label, 10), dots: 1, dotGlow: 0, dotRise: 1, eggs: [1, 1, 1] }} />
      <Ripples f={f} cam={cam} contacts={taps} scale={cam.z / 3} />
      <div style={{ position: 'absolute', left: 60, top: 280, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, 0)})`, transformOrigin: '0% 50%' }}>Bonus fact</div>
      {f >= label && (
        <div style={{ position: 'absolute', left: 60, top: 400, transform: `scale(${pop(f, label)})`, transformOrigin: '0% 50%', background: SENSOR, color: '#5a4200', borderRadius: 26, padding: '8px 30px', fontSize: 60, fontWeight: 900, lineHeight: 1.12, boxShadow: '0 10px 24px rgba(30,40,80,0.16)' }}>
          front legs =<br />drumming + tasting
        </div>
      )}
      <Note o={ease(f, label + 6, 10)} text="Ozaki et al., 2011 (swallowtail butterflies)" x={60} y={592} />
      {f >= lunch && (
        <div style={{ position: 'absolute', left: 140, top: 1070, width: 640, height: 240, transform: `scale(${pop(f, lunch)})`, transformOrigin: '50% 100%', background: C.card, borderRadius: 30, border: `5px solid ${C.line}`, boxShadow: '0 10px 26px rgba(30,40,80,0.14)', overflow: 'hidden' }}>
          <svg width="640" height="240" viewBox="0 0 640 240" style={{ position: 'absolute', inset: 0 }}>
            {/* sandwich */}
            <g transform={`translate(0 ${f >= step ? 6 * ease(f, step, 4) : 0})`}>
              <rect x={70} y={170} width={260} height={34} rx={14} fill="#e8b46a" stroke="#b77d32" strokeWidth={4} />
              <rect x={64} y={156} width={272} height={16} rx={8} fill={C.red} />
              <path d="M58 152 q 17 -16 34 0 t 34 0 t 34 0 t 34 0 t 34 0 t 34 0 t 34 0 t 34 0" stroke="#5cb85c" strokeWidth={12} fill="none" strokeLinecap="round" />
              <rect x={70} y={116} width={260} height={30} rx={14} fill="#f0c27e" stroke="#b77d32" strokeWidth={4} />
            </g>
            {/* a socked foot stepping down */}
            <g transform={`translate(0 ${footY})`}>
              <path d="M150 -40 L150 60 Q150 112 210 112 L290 112 Q330 112 330 88 Q330 66 290 62 L230 58 L230 -40 Z" fill="#7b61ff" stroke="#5b43d6" strokeWidth={5} />
              <path d="M150 20 L230 20" stroke="#fff" strokeWidth={8} opacity={0.6} />
            </g>
          </svg>
          <div style={{ position: 'absolute', left: 380, top: 60, fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, step + 2, 8), transform: `scale(${f >= step ? pop(f, step + 2) : 0})` }}>yum?</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={label} src={SFX.click} volume={0.3} />
      {taps.map((c) => <Sfx key={c} at={c} src={SFX.click} volume={0.24} />)}
      <Sfx at={lunch} src={SFX.whoosh} volume={0.22} />
      <Sfx at={step} src={SFX.click} volume={0.3} />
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
    <Text x={540} y={390} w={1040} size={104} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[580, 960][Math.floor(i / 2)]} w={450} h={350} drawH={160} font={66} />
    ))}
  </AbsoluteFill>
);
