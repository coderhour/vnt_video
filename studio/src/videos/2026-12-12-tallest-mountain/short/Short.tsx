// Fun Science short "Which mountain is tallest from base to peak?" (1080x1920, ~36 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order Mount Everest, K2, Mauna Kea, Kilimanjaro), each with the same
// small mountain icon. `aha` is a side cutaway on ONE vertical metre scale (heights to scale, widths not): Everest on land
// with an 8,848 m arrow from sea level; the camera pans under the sea, an island pokes out, and its mountain is revealed
// going all the way down to the ocean floor (a dark "?" silhouette, ≈6,000 m under water), the camera pulls back wide and an
// arrow climbs from the floor ("? m"). `reveal` lights it on "Mauna" (chip ✓), "10,200+ m base to peak" on "10,200", then
// both arrows stand side by side as bars (Everest shorter). `bonus`: a simple (oblate, not to scale) Earth with arrows from
// the centre to Chimborazo and Everest, Chimborazo's longer. `end` cuts back to the hook layout (loop). Drawings are ours.
// Sources: see brief.md (NOAA National Ocean Service; USGS Mauna Kea).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-12-tallest-mountain';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const ROCK = '#8e94a6';
const ROCK_DARK = '#6f7589';
const SNOW = '#ffffff';
const LAND = '#c9b48f';
const LAND_DARK = '#a8916b';
const SEABED = '#7c6a52';
const SEA_TOP = '#8fc8f2';
const SEA_DEEP = '#1f4f8a';
const HIDDEN = '#1b2a48';
const ISLAND = '#7f8f76';
const LAVA = '#9a6a43';
const LAVA_TOP = '#7a8f4a';
const DARK = '#2a2f45';
const ICON = '#7d86a6';

// Frame of word `w` of line `i`, estimated like the word captions (character weights).
const wd = (scene: Scene, i: number, w: number) => {
  const l = scene.lines[i];
  const words = l.caption.split(/\s+/);
  const weight = words.map((x) => x.length + 2);
  const total = weight.reduce((a, b) => a + b, 0);
  const before = weight.slice(0, w).reduce((a, b) => a + b, 0);
  return l.from + Math.round((l.frames * before) / total);
};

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

// ---------- the same small mountain icon on every chip ----------
const MountainIcon: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 1.5} height={h} viewBox="0 0 150 100" style={{ display: 'block' }}>
    <path d="M0 100 L52 22 L74 50 L98 14 L150 100 Z" fill={ICON} />
    <path d="M0 100 L52 22 L64 40 L40 100 Z" fill={ROCK_DARK} opacity={0.35} />
  </svg>
);

// ---------- the four hook chips (bank order) ----------
const CHOICES = ['Mount Everest', 'K2', 'Mauna Kea', 'Kilimanjaro'];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; icon: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, font, icon, check, row }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${C.violet}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 16 : 10, scale: String(scale) }}>
    <MountainIcon h={icon} />
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap' }}>{CHOICES[i]}</div>
    {check && (
      <div style={{ position: 'absolute', right: -14, top: -14, width: 60, height: 60, borderRadius: 30, background: C.green, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [100, 520];
const GY = [660, 960];
const CW = 400;
const CH = 270;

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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} font={52} icon={110} />}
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

const Title: React.FC<{ size?: number; y?: number }> = ({ size = 96, y = 385 }) => (
  <Text x={540} y={y} w={1000} size={size} weight={900} align="center" style={{ lineHeight: 1.08 }}>
    Bottom to top:
    <br />
    which wins?
  </Text>
);

const SETTLE = 4;
const DONE = -999;

const HookLayout: React.FC<{ push: number; pulse: (i: number) => number; appear?: (i: number) => number }> = ({ push, pulse, appear = () => DONE }) => (
  <>
    <FunChip />
    <Title />
    <PushIn frames={push} origin="540px 960px">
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
      <CommentBubble text="Comment your guess!" choices={4} y={430} />
    </>
  );
};

// ---------- the cutaway world (x = screen px at zoom 1, y = -metres * S, sea level y = 0) ----------
const S = 0.072; // px per metre: heights are to scale
const EV_H = 8848 * S; // Everest above sea level
const MK_UP = 4207 * S; // Mauna Kea above sea level (USGS)
const MK_TOTAL = 10210 * S; // base to peak, at least (NOAA)
const FLOOR = MK_TOTAL - MK_UP; // ≈ 6,000 m under water
const EV_X = 290;
const MK_X = 780;
const COAST = 560;

const MK_PATH = `M460 ${FLOOR + 2} L560 ${FLOOR * 0.55} L650 ${FLOOR * 0.08} L740 ${-MK_UP + 46} L768 ${-MK_UP + 4} L792 ${-MK_UP + 4} L820 ${-MK_UP + 46} L910 ${FLOOR * 0.08} L1000 ${FLOOR * 0.55} L1100 ${FLOOR + 2} Z`;
const EV_PATH = `M20 0 L130 ${-EV_H * 0.42} L175 ${-EV_H * 0.38} L235 ${-EV_H * 0.8} L${EV_X} ${-EV_H} L340 ${-EV_H * 0.78} L385 ${-EV_H * 0.62} L430 ${-EV_H * 0.66} L540 0 Z`;
const EV_SNOW = `M222 ${-EV_H * 0.77} L235 ${-EV_H * 0.8} L${EV_X} ${-EV_H} L340 ${-EV_H * 0.78} L325 ${-EV_H * 0.74} L305 ${-EV_H * 0.8} L282 ${-EV_H * 0.72} L258 ${-EV_H * 0.79} Z`;

const STAGE_MASK = 'linear-gradient(to bottom, transparent 190px, #000 290px, #000 1290px, transparent 1330px)';

type Cam = { seaY: number; z: number };
const sx = (cam: Cam, x: number) => 540 + (x - 540) * cam.z;
const sy = (cam: Cam, y: number) => cam.seaY + y * cam.z;

// a vertical double-headed measuring arrow in world units
const VArrow: React.FC<{ x: number; y0: number; y1: number; color: string; w: number; grow: number; heads?: boolean }> = ({ x, y0, y1, color, w, grow, heads = true }) => {
  if (grow <= 0.01) return null;
  const top = lerp(y0, y1, grow);
  const hw = w * 2.2;
  return (
    <g>
      <line x1={x} y1={y0} x2={x} y2={top + hw} stroke={DARK} strokeWidth={w + 8} strokeLinecap="round" />
      <line x1={x} y1={y0} x2={x} y2={top + hw} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {heads && <path d={`M${x - hw} ${top + hw * 1.6} L${x} ${top} L${x + hw} ${top + hw * 1.6} Z`} fill={color} stroke={DARK} strokeWidth={4} strokeLinejoin="round" />}
      <line x1={x - hw * 1.2} y1={y0} x2={x + hw * 1.2} y2={y0} stroke={color} strokeWidth={6} />
    </g>
  );
};

type WorldState = {
  sea?: number; // sea-level line drawn 0..1
  island?: number; // island above water 0..1
  wipe?: number; // underwater part revealed 0..1
  lit?: number; // Mauna Kea lit 0..1
  floorFlash?: number;
  evArrow?: number;
  mkArrow?: number;
  dim?: number; // fade the scenery (bars view)
};

const World: React.FC<{ cam: Cam; s: WorldState }> = ({ cam, s }) => {
  const { sea = 1, island = 1, wipe = 1, lit = 0, floorFlash = 0, evArrow = 0, mkArrow = 0, dim = 0 } = s;
  const scenery = 1 - 0.82 * dim;
  const rise = (1 - Math.min(1, island)) * 60;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, WebkitMaskImage: STAGE_MASK, maskImage: STAGE_MASK }}>
      <defs>
        <linearGradient id="tm-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SEA_TOP} />
          <stop offset="1" stopColor={SEA_DEEP} />
        </linearGradient>
        <clipPath id="tm-up">
          <rect x={-2000} y={-3000} width={5000} height={3000} />
        </clipPath>
        <clipPath id="tm-down">
          <rect x={-2000} y={0} width={5000} height={(FLOOR + 6) * wipe} />
        </clipPath>
      </defs>
      <g transform={`translate(540 ${cam.seaY}) scale(${cam.z}) translate(-540 0)`}>
        <g opacity={scenery}>
          {/* sky-side land, ocean, seabed */}
          <rect x={COAST - 40} y={0} width={2400} height={FLOOR} fill="url(#tm-sea)" />
          <rect x={-2000} y={FLOOR} width={5000} height={2000} fill={SEABED} />
          <path d={`M-2000 0 L${COAST} 0 L${COAST + 120} ${FLOOR} L-2000 ${FLOOR} Z`} fill={LAND} />
          <path d={`M${COAST - 30} 0 L${COAST} 0 L${COAST + 120} ${FLOOR} L${COAST + 60} ${FLOOR} Z`} fill={LAND_DARK} />
          {/* Everest */}
          <path d={EV_PATH} fill={ROCK} />
          <path d={`M${EV_X} ${-EV_H} L340 ${-EV_H * 0.78} L385 ${-EV_H * 0.62} L430 ${-EV_H * 0.66} L540 0 L330 0 Z`} fill={ROCK_DARK} opacity={0.35} />
          <path d={EV_SNOW} fill={SNOW} />
          {/* Mauna Kea: above water (island), below water (revealed by the wipe) */}
          {island > 0.01 && (
            <g clipPath="url(#tm-up)">
              <path d={MK_PATH} transform={`translate(0 ${rise})`} fill={ISLAND} />
              {lit > 0.01 && <path d={MK_PATH} transform={`translate(0 ${rise})`} fill={LAVA_TOP} opacity={lit} />}
            </g>
          )}
          {wipe > 0.001 && (
            <g clipPath="url(#tm-down)">
              <path d={MK_PATH} fill={HIDDEN} />
              {lit > 0.01 && <path d={MK_PATH} fill={LAVA} opacity={lit} />}
            </g>
          )}
          {/* water surface sparkle over the island's foot */}
          <rect x={COAST - 40} y={-3} width={2400} height={6} fill="#ffffff" opacity={0.5 * island} />
          {/* ocean floor flash */}
          {floorFlash > 0.01 && <line x1={COAST + 120} y1={FLOOR} x2={1300} y2={FLOOR} stroke={C.amber} strokeWidth={10} opacity={floorFlash} />}
          {/* sea-level line */}
          <line x1={-2000} y1={0} x2={-2000 + 5000 * sea} y2={0} stroke={C.blue} strokeWidth={6} strokeDasharray="22 14" />
        </g>
        <VArrow x={EV_X} y0={0} y1={-EV_H} color="#ffffff" w={10 / cam.z} grow={evArrow} />
        <VArrow x={MK_X} y0={FLOOR} y1={-MK_UP} color={C.amber} w={10 / cam.z} grow={mkArrow} />
      </g>
    </svg>
  );
};

// readout pill pinned to the screen
const Readout: React.FC<{ x: number; y: number; big: string; small?: string; o: number; scale?: number; color?: string; anchor?: 'center' | 'left' | 'right' }> = ({ x, y, big, small, o, scale = 1, color = C.ink, anchor = 'center' }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x - 400, width: 800, top: y, display: 'flex', justifyContent: anchor === 'center' ? 'center' : anchor === 'left' ? 'flex-start' : 'flex-end', paddingLeft: anchor === 'left' ? 400 : 0, paddingRight: anchor === 'right' ? 400 : 0, boxSizing: 'border-box', opacity: Math.min(1, o), pointerEvents: 'none' }}>
      <div style={{ transform: `translateY(-50%) scale(${scale})`, background: '#fff', border: `5px solid ${color}`, borderRadius: 26, padding: '4px 24px 8px', textAlign: 'center', boxShadow: '0 8px 22px rgba(30,40,80,0.18)', whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 58, fontWeight: 900, color, lineHeight: 1.05 }}>{big}</div>
        {small && <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{small}</div>}
      </div>
    </div>
  );

const Tag: React.FC<{ x: number; y: number; text: string; color: string; o: number; size?: number }> = ({ x, y, text, color, o, size = 56 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x - 400, width: 800, top: y, display: 'flex', justifyContent: 'center', opacity: Math.min(1, o), transform: `translateY(-50%) scale(${o})` }}>
      <div style={{ background: color, color: '#fff', borderRadius: 24, padding: '2px 24px 6px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>{text}</div>
    </div>
  );

const Honesty: React.FC<{ o: number; text?: string }> = ({ o, text = 'heights to scale · widths not to scale' }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 60, width: 860, top: 1282, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ background: 'rgba(255,255,255,0.85)', borderRadius: 16, padding: '2px 16px', fontSize: 30, fontWeight: 700, color: C.muted }}>{text}</div>
    </div>
  );

const CAM_A: Cam = { seaY: 1110, z: 1 };
const CAM_B: Cam = { seaY: 530, z: 1 };
const CAM_W: Cam = { seaY: 1270 - FLOOR * 0.78, z: 0.78 };

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const evName = wd(scene, 0, 3); // "Everest"
  const seaAt = wd(scene, 0, 9) - 4; // "sea level"
  const num = wd(scene, 0, 11); // "8,848"
  const bottom = wd(scene, 1, 5); // "bottom."
  const pan = wd(scene, 1, 6); // "So let's look under the sea"
  const islandAt = wd(scene, 1, 8); // "look"
  const wipeAt = wd(scene, 2, 2); // "one mountain"
  const wide = wd(scene, 2, 5); // "going"
  const qAt = wide + 14;
  const floorAt = wd(scene, 2, 11); // "ocean floor"
  const climb = wide + 18;
  const seaY = kf(f, [[0, CAM_A.seaY], [pan, CAM_A.seaY], [pan + 28, CAM_B.seaY], [wide, CAM_B.seaY], [wide + 40, CAM_W.seaY]]);
  const z = kf(f, [[0, 1], [wide, 1], [wide + 40, CAM_W.z]]);
  const cam = { seaY, z };
  const enter = ease(f, 0, 12);
  const evPill = ease(f, num, 8) * fadeTo(f, pan, 0, 8) + ease(f, wide + 30, 10);
  const mkTop = sy(cam, -MK_UP);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 60}px)` }}>
        <World
          cam={cam}
          s={{
            sea: ease(f, seaAt, 14),
            island: ease(f, islandAt, 14),
            wipe: ease(f, wipeAt, 30),
            floorFlash: f >= floorAt ? 0.5 + 0.5 * Math.cos(((f - floorAt) / 10) * Math.PI) : 0,
            evArrow: ease(f, num - 10, 14),
            mkArrow: ease(f, climb, 34),
          }}
        />
      </div>
      <Tag x={sx(cam, EV_X)} y={sy(cam, -EV_H) - 56} text="Everest" color={ROCK_DARK} o={pop(f, evName) * fadeTo(f, pan, 0, 8) + ease(f, wide + 30, 10)} />
      <Tag x={880} y={sy(cam, 0) - 50} text="sea level" color={C.blue} o={pop(f, seaAt + 4) * fadeTo(f, wide, 0, 10)} size={44} />
      <Readout x={sx(cam, EV_X)} y={sy(cam, -EV_H * 0.45)} big="8,848 m" small="above sea level" o={evPill} scale={0.9 + 0.1 * pop(f, num)} />
      {/* "from the bottom": where does a mountain start? */}
      <Tag x={sx(cam, EV_X)} y={sy(cam, 0) + 70} text="the bottom?" color={C.amber} o={pop(f, bottom) * fadeTo(f, pan, 0, 8)} size={50} />
      <Tag x={sx(cam, MK_X)} y={mkTop - 70} text="?" color={DARK} o={pop(f, qAt)} size={64} />
      <Tag x={560} y={sy(cam, FLOOR) - 40} text="ocean floor" color={C.amber} o={pop(f, floorAt)} size={40} />
      <Readout x={sx(cam, MK_X)} y={sy(cam, FLOOR * 0.45)} big="? m" small="base to peak" o={ease(f, climb + 10, 10)} color={C.amber} />
      <Honesty o={ease(f, 6, 12)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={evName} src={SFX.click} volume={0.28} />
      <Sfx at={seaAt} src={SFX.click} volume={0.25} />
      <Sfx at={num} src={SFX.click} volume={0.3} />
      <Sfx at={bottom} src={SFX.click} volume={0.28} />
      <Sfx at={pan} src={SFX.whoosh} volume={0.3} />
      <Sfx at={islandAt} src={SFX.click} volume={0.25} />
      <Sfx at={wipeAt} src={SFX.whoosh} volume={0.22} />
      <Sfx at={qAt} src={SFX.click} volume={0.28} />
      <Sfx at={floorAt} src={SFX.click} volume={0.3} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal: light it up, then the two arrows side by side ----------
const BarLabel: React.FC<{ x: number; y: number; name: string; value: string; note: string; o: number }> = ({ x, y, name, value, note, o }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x - BAR_W / 2, width: BAR_W, top: y, textAlign: 'center', color: '#fff', opacity: o, lineHeight: 1.08 }}>
      <div style={{ fontSize: 40, fontWeight: 900 }}>{name}</div>
      <div style={{ fontSize: 56, fontWeight: 900 }}>{value}</div>
      <div style={{ fontSize: 32, fontWeight: 800, opacity: 0.9 }}>{note}</div>
    </div>
  );

const EV_BAR_X = 240;
const MK_BAR_X = 620;
const BAR_W = 300;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 2; // "Mauna"
  const num = wd(scene, 0, 11); // "10,200"
  const chime = at(scene, 0, 0.93);
  const cmp = at(scene, 1, 0); // "Even measured from sea level"
  const ev = wd(scene, 1, 5); // "Everest"
  const shorter = wd(scene, 1, 7); // "shorter!"
  const cam = CAM_W;
  const m = ease(f, cmp, 22); // arrows -> bars
  const base = sy(cam, FLOOR);
  const evTop = lerp(sy(cam, -EV_H), base - EV_H * cam.z, m);
  const evBottom = lerp(sy(cam, 0), base, m);
  const evX = lerp(sx(cam, EV_X), EV_BAR_X, m);
  const mkX = lerp(sx(cam, MK_X), MK_BAR_X, m);
  const mkTop = sy(cam, -MK_UP);
  const barW = lerp(10, BAR_W, m);
  const evCol = '#5f6780';
  const mkCol = C.amber;
  const gapO = pop(f, shorter);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0 }}>
        <World cam={cam} s={{ lit: ease(f, hit, 8), dim: m }} />
      </div>
      {/* the two measurements (arrows, then bars on the same scale) */}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={evX - barW / 2} y={evTop} width={barW} height={evBottom - evTop} rx={Math.min(barW / 2, 14)} fill={m > 0.02 ? evCol : '#fff'} stroke={DARK} strokeWidth={4} />
        <rect x={mkX - barW / 2} y={mkTop} width={barW} height={base - mkTop} rx={Math.min(barW / 2, 14)} fill={mkCol} stroke={DARK} strokeWidth={4} />
        {m > 0.02 && <line x1={140} y1={base} x2={900} y2={base} stroke={DARK} strokeWidth={6} opacity={m} />}
        {gapO > 0.01 && (
          <g opacity={Math.min(1, gapO)}>
            <line x1={EV_BAR_X - BAR_W / 2} y1={mkTop} x2={MK_BAR_X - BAR_W / 2} y2={mkTop} stroke={C.red} strokeWidth={6} strokeDasharray="16 12" />
            <rect x={EV_BAR_X - BAR_W / 2 + 4} y={mkTop + 4} width={BAR_W - 8} height={evTop - mkTop - 6} fill={C.red} opacity={0.18} />
          </g>
        )}
      </svg>
      {/* labels: on the mountains first, beside the bars after */}
      <Tag x={sx(cam, MK_X) + 34} y={mkTop - 70} text="Mauna Kea · Hawaii" color={LAVA} o={pop(f, hit) * fadeTo(f, cmp, 0, 8)} size={50} />
      <Tag x={sx(cam, EV_X)} y={sy(cam, -EV_H) - 56} text="Everest" color={ROCK_DARK} o={fadeTo(f, cmp, 0, 8)} />
      <Readout x={sx(cam, EV_X)} y={sy(cam, -EV_H * 0.45)} big="8,848 m" small="above sea level" o={fadeTo(f, cmp, 0, 8)} />
      <Readout x={sx(cam, MK_X)} y={sy(cam, FLOOR * 0.45)} big={f >= num ? '10,200+ m' : '? m'} small="base to peak" o={fadeTo(f, cmp, 0, 8)} color={C.amber} scale={f >= num ? 0.9 + 0.1 * pop(f, num) : 1} />
      <BarLabel x={EV_BAR_X} y={evTop + 18} name="Everest" value="8,848 m" note="from sea level" o={ease(f, cmp + 16, 8)} />
      <BarLabel x={MK_BAR_X} y={mkTop + 18} name="Mauna Kea" value="10,200+ m" note="base to peak" o={ease(f, cmp + 16, 8)} />
      <Tag x={EV_BAR_X} y={mkTop - 50} text="shorter!" color={C.red} o={gapO} size={52} />
      {/* the answer chip, top left */}
      {f >= hit && (
        <div style={{ position: 'absolute', left: 600, top: 270, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={440} h={110} font={52} icon={56} check row />
        </div>
      )}
      <Honesty o={fadeTo(f, cmp, 0, 8)} />
      <Honesty o={ease(f, cmp + 8, 8)} text="same scale" />
      <Sfx at={hit} src={SFX.click} volume={0.25} />
      <Sfx at={num} src={SFX.click} volume={0.3} />
      <Sfx at={cmp} src={SFX.whoosh} volume={0.25} />
      <Sfx at={ev} src={SFX.click} volume={0.25} />
      <Sfx at={shorter} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={700} start={chime} seed={11} />
    </>
  );
};

// ---------- bonus: distance from Earth's centre ----------
const EC = { x: 410, y: 960 };
const EA = 330; // half-width (Earth drawn squashed on purpose, not to scale)
const EB = 225;
const PEAK = 46;
const ellR = (th: number) => 1 / Math.sqrt((Math.cos(th) / EA) ** 2 + (Math.sin(th) / EB) ** 2);
const CHIMB_TH = (3 * Math.PI) / 180; // a little south of the equator (screen: down)
const EVER_TH = (-36 * Math.PI) / 180; // farther north (screen: up)
const tip = (th: number) => {
  const r = ellR(th) + PEAK;
  return { x: EC.x + r * Math.cos(th), y: EC.y + r * Math.sin(th), r };
};

const Peak: React.FC<{ th: number; color: string; s: number }> = ({ th, color, s }) => {
  if (s <= 0.01) return null;
  const r0 = ellR(th) - 22;
  const H = PEAK + 22;
  const deg = (th * 180) / Math.PI;
  return (
    <g transform={`translate(${EC.x} ${EC.y}) rotate(${deg}) translate(${r0} 0) scale(${s})`}>
      <path d={`M0 -76 L${H * 0.55} -32 L${H * 0.68} -44 L${H} 0 L${H * 0.7} 38 L0 76 Z`} fill={color} stroke={DARK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${H - 12} -12 L${H} 0 L${H - 12} 10 L${H - 7} 0 Z`} fill="#fff" />
    </g>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chAt = wd(scene, 0, 5); // "Chimborazo"
  const far = wd(scene, 0, 10) - 4; // "farther"
  const center = wd(scene, 0, 12); // "Earth's center"
  const than = wd(scene, 0, 14); // "than Everest's"
  const earth = pop(f, -6); // already mostly in on the cut
  const ch = tip(CHIMB_TH);
  const ev = tip(EVER_TH);
  const grow = ease(f, far, 16);
  const ring = ease(f, than, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, -4)})`, transformOrigin: '0% 50%', background: C.amber, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {/* peaks first: the Earth covers their bases, so only the bumps show */}
        <Peak th={EVER_TH} color={ROCK} s={earth} />
        <Peak th={CHIMB_TH} color={C.amber} s={pop(f, chAt)} />
        <g transform={`translate(${EC.x} ${EC.y}) scale(${earth}) translate(${-EC.x} ${-EC.y})`}>
          <ellipse cx={EC.x} cy={EC.y} rx={EA} ry={EB} fill={C.blue} />
          <path d={`M${EC.x - 220} ${EC.y - 150} q 90 -60 170 -10 q 40 60 -40 110 q -90 30 -130 -100 Z`} fill="#3fae6a" opacity={0.9} />
          <path d={`M${EC.x - 60} ${EC.y + 60} q 120 -40 190 30 q -10 90 -120 110 q -90 -40 -70 -140 Z`} fill="#3fae6a" opacity={0.9} />
          <line x1={EC.x - EA} y1={EC.y} x2={EC.x + EA} y2={EC.y} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />
        </g>
        {/* dashed circle at Everest's distance */}
        {ring > 0.01 && <circle cx={EC.x} cy={EC.y} r={ev.r} fill="none" stroke={ROCK_DARK} strokeWidth={5} strokeDasharray="14 12" opacity={ring} />}
        {grow > 0.01 && (
          <>
            <line x1={EC.x} y1={EC.y} x2={lerp(EC.x, ev.x, grow)} y2={lerp(EC.y, ev.y, grow)} stroke={DARK} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 0" />
            <line x1={EC.x} y1={EC.y} x2={lerp(EC.x, ev.x, grow)} y2={lerp(EC.y, ev.y, grow)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            <line x1={EC.x} y1={EC.y} x2={lerp(EC.x, ch.x, grow)} y2={lerp(EC.y, ch.y, grow)} stroke={DARK} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 0" />
            <line x1={EC.x} y1={EC.y} x2={lerp(EC.x, ch.x, grow)} y2={lerp(EC.y, ch.y, grow)} stroke={C.amber} strokeWidth={6} strokeLinecap="round" />
          </>
        )}
        <circle cx={EC.x} cy={EC.y} r={14 * earth} fill={C.red} stroke="#fff" strokeWidth={4} />
        {ring > 0.01 && <circle cx={ch.x} cy={ch.y} r={34 + 10 * Math.sin(((f - than) / 8) * Math.PI)} fill="none" stroke={C.amber} strokeWidth={7} opacity={ring} />}
      </svg>
      <Tag x={ev.x + 70} y={ev.y - 90} text="Everest" color={ROCK_DARK} o={pop(f, 6)} size={50} />
      <Tag x={640} y={ch.y + 120} text="Chimborazo (Ecuador)" color={C.amber} o={pop(f, chAt)} size={50} />
      <Tag x={EC.x} y={EC.y + 56} text="Earth's center" color={C.red} o={pop(f, center)} size={40} />
      {f >= than && (
        <div style={{ position: 'absolute', left: 60, top: 390, transform: `scale(${pop(f, than)})`, transformOrigin: '0% 0%', background: '#fff', border: `5px solid ${C.amber}`, borderRadius: 26, padding: '6px 26px 10px', boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.amber, lineHeight: 1.1 }}>2,000+ m farther</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.1 }}>from Earth's center</div>
        </div>
      )}
      <Honesty o={ease(f, 6, 10)} text="not to scale" />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={chAt} src={SFX.click} volume={0.3} />
      <Sfx at={far} src={SFX.whoosh} volume={0.2} />
      <Sfx at={center} src={SFX.click} volume={0.25} />
      <Sfx at={than} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Title />
      <Grid appear={() => DONE} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={430} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, a mountains-over-the-sea drawing (no underwater part) and the four chips, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Title size={110} y={375} />
    <svg width={1080} height={300} viewBox="0 0 1080 300" style={{ position: 'absolute', left: 0, top: 640 }}>
      <rect x={0} y={220} width={1080} height={80} fill={SEA_TOP} />
      <path d="M140 222 L300 60 L360 120 L440 20 L620 222 Z" fill={ROCK} />
      <path d="M404 64 L440 20 L478 64 L458 58 L440 72 L420 58 Z" fill={SNOW} />
      <path d="M600 222 L720 110 L800 160 L900 222 Z" fill={ICON} />
      <line x1={0} y1={222} x2={1080} y2={222} stroke={C.blue} strokeWidth={5} strokeDasharray="22 14" />
    </svg>
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[980, 1200][Math.floor(i / 2)]} w={460} h={200} font={58} icon={80} row={false} />
    ))}
  </AbsoluteFill>
);
