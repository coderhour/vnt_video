// Fun Science short #7 "Lava, the Sun or Lightning: which is hottest?" (1080x1920, ~36 s, short-only: no long video).
// Guess-first: the hook shows three equal chips (bank order Lava, The Sun's surface, Lightning); `aha` fills a to-scale
// thermometer (0..50,000 °F, anchored at its bulb, zoom z): lava 2,100 (a sliver, zoom x3), the Sun's surface 10,000 (one fifth),
// then the lightning surge leaves the top of the view ("???"); `reveal` pulls out to 50,000, then stacks five Sun blocks (x5);
// `bonus` counts 1..5 seconds from a flash to a listener (≈ 1 mile); `end` cuts back to the hook layout (loop). Drawings are ours (flat SVG).
// Sources: see brief.md (NOAA NWS lightning, NASA Sun facts, USGS Hawaiian lava).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-02-lightning-vs-sun';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const LAVA = '#e8552b';
const SUN = C.amber;
const BOLT = C.blue;
const MERCURY = C.red;
const HEADLINE = 'Hot, hotter, hottest?';

// ---------- drawings (flat SVG, ours) ----------
type Kind = 'lava' | 'sun' | 'bolt' | 'person';
const ASPECT: Record<Kind, number> = { lava: 200 / 140, sun: 1, bolt: 1, person: 0.7 };

const Drawing: React.FC<{ kind: Kind; h: number }> = ({ kind, h }) => {
  const w = h * ASPECT[kind];
  const vb = kind === 'lava' ? '0 0 200 140' : kind === 'person' ? '0 0 98 140' : '0 0 140 140';
  return (
    <svg width={w} height={h} viewBox={vb} style={{ display: 'block', overflow: 'visible' }}>
      {kind === 'lava' && (
        <>
          <circle cx="90" cy="24" r="8" fill="#ff7a2e" />
          <circle cx="110" cy="12" r="6" fill="#ffb020" />
          <circle cx="102" cy="30" r="5" fill="#ff7a2e" />
          <path d="M8 136 L78 46 L122 46 L192 136 Z" fill="#7a5546" />
          <path d="M60 136 L84 104 L70 136 Z" fill="#664538" />
          <path d="M78 46 L122 46 L116 55 L84 55 Z" fill="#ff5a1f" />
          <path d="M90 50 C96 70 82 84 88 104 C92 118 84 128 86 136 L106 136 C104 124 112 112 108 96 C104 80 114 66 110 50 Z" fill="#ff6a1f" />
          <path d="M97 54 C100 72 92 86 96 104 C98 116 94 126 95 136 L99 136 C100 124 104 112 102 98 C100 82 106 70 103 54 Z" fill="#ffc933" />
        </>
      )}
      {kind === 'sun' && (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <line key={i} x1={70 + Math.cos(a) * 52} y1={70 + Math.sin(a) * 52} x2={70 + Math.cos(a) * 67} y2={70 + Math.sin(a) * 67} stroke="#ffb020" strokeWidth="9" strokeLinecap="round" />;
          })}
          <circle cx="70" cy="70" r="43" fill="#ffc933" stroke="#f59f0a" strokeWidth="5" />
        </>
      )}
      {kind === 'bolt' && (
        <>
          <path d="M70 58 L48 100 L68 100 L54 138 L98 84 L77 84 L90 58 Z" fill="#ffc933" stroke="#f59f0a" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="42" cy="42" r="24" fill="#8f9bb3" />
          <circle cx="72" cy="32" r="30" fill="#8f9bb3" />
          <circle cx="102" cy="44" r="22" fill="#8f9bb3" />
          <rect x="22" y="42" width="100" height="24" rx="12" fill="#8f9bb3" />
        </>
      )}
      {kind === 'person' && (
        <>
          <circle cx="49" cy="28" r="20" fill="#f5c9a0" />
          <path d="M28 22 C32 4 66 4 70 22 C58 13 40 13 28 22 Z" fill="#5a3b24" />
          <rect x="24" y="52" width="50" height="54" rx="16" fill={C.violet} />
          <rect x="29" y="102" width="14" height="36" rx="6" fill="#3a4a7a" />
          <rect x="55" y="102" width="14" height="36" rx="6" fill="#3a4a7a" />
        </>
      )}
    </svg>
  );
};

// ---------- the three hook chips (bank order, equal) ----------
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'lava', label: 'Lava', color: LAVA },
  { kind: 'sun', label: "The Sun's surface", color: SUN },
  { kind: 'bolt', label: 'Lightning', color: BOLT },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', scale: String(scale) }}>
      <div style={{ width: drawH * 1.45, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
        <Drawing kind={c.kind} h={drawH} />
      </div>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.05 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = 100;
const GW = 800;
const GY = [520, 725, 930];
const GH = 185;

const Stack: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: GX, top: GY[i], width: GW, height: GH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={GX} y={GY[i]} w={GW} h={GH} scale={p * pulse(i)} drawH={130} font={64} />}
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

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={92} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in
const DONE = -999;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="500px 820px">
        <Stack appear={() => DONE} pulse={settle} />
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
      <PushIn frames={1} origin="500px 820px">
        <Stack appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={3} y={1150} />
    </>
  );
};

// ---------- the thermometer (to scale, anchored at its bulb) ----------
const PX = 0.016; // px per °F at zoom 1 (50,000 °F = 800 px)
const Y0 = 1210; // screen y of 0 °F
const TX = 290; // tube centre x
const WT = 300; // world clip top
const Yz = (t: number, z: number) => Y0 - t * PX * z;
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
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

type Lab = { lavaIcon: number; lava: number; lavaC: number; sunIcon: number; sun: number; hotter: number; bolt: number };

const LevelLabel: React.FC<{ y: number; lv: number; kind?: Kind; color: string; name: string; value: string; small: string[]; icon: number; o: number }> = ({ y, lv, kind, color, name, value, small, icon, o }) => (
  <>
    {o > 0.01 && <div style={{ position: 'absolute', left: TX + 34, top: lv - 3, width: 100, height: 6, borderRadius: 3, background: color, opacity: o }} />}
    {kind && icon > 0.001 && (
      <div style={{ position: 'absolute', left: 440 + (1 - icon) * 640, top: y - 50, width: 120, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Drawing kind={kind} h={kind === 'lava' ? 80 : 96} />
      </div>
    )}
    {o > 0.01 && (
      <div style={{ position: 'absolute', left: kind ? 572 : 450, top: y - 52, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, lineHeight: 1.08 }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.ink }}>{name}</div>
        <div style={{ fontSize: 58, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{value}</div>
        {small.map((s, i) => s && <div key={i} style={{ fontSize: 34, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{s}</div>)}
      </div>
    )}
  </>
);

const Thermo: React.FC<{ z: number; lvl: number; lab: Lab; blocks?: (i: number) => number }> = ({ z, lvl, lab, blocks }) => {
  const Y = (t: number) => Yz(t, z);
  const ticks = Array.from({ length: 26 }, (_, i) => i * 2000);
  return (
    <div style={{ position: 'absolute', left: 0, top: WT, width: 1080, height: 1330 - WT, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0px, #000 50px)', maskImage: 'linear-gradient(to bottom, transparent 0px, #000 50px)' }}>
      <div style={{ position: 'absolute', left: 0, top: -WT, width: 1080, height: 1920 }}>
        {/* ticks */}
        {ticks.map((t) => {
          const y = Y(t);
          if (y < WT - 60 || y > 1400) return null;
          const major = t % 10000 === 0;
          return (
            <div key={t}>
              <div style={{ position: 'absolute', left: major ? TX - 58 : TX - 46, top: y - (major ? 2.5 : 1.5), width: major ? 28 : 16, height: major ? 5 : 3, background: '#c9cfdd' }} />
              {major && <div style={{ position: 'absolute', left: 0, width: TX - 70, top: y - 26, textAlign: 'right', fontSize: 42, fontWeight: 800, color: C.muted, lineHeight: '52px' }}>{fmt(t)}</div>}
            </div>
          );
        })}
        {/* tube + mercury + bulb */}
        <div style={{ position: 'absolute', left: TX - 30, top: Y(50000) - 34, width: 60, height: Y(0) - Y(50000) + 60, boxSizing: 'border-box', background: '#fff', border: '6px solid #c9cfdd', borderRadius: 30 }} />
        <div style={{ position: 'absolute', left: TX - 15, top: Y(lvl) - 6, width: 30, height: Y(0) - Y(lvl) + 40, background: MERCURY, borderRadius: '15px 15px 0 0' }} />
        <div style={{ position: 'absolute', left: TX - 54, top: Y0 + 46 - 54, width: 108, height: 108, boxSizing: 'border-box', borderRadius: 54, background: MERCURY, border: '6px solid #c9cfdd' }} />
        <div style={{ position: 'absolute', left: TX - 12, top: Y0 - 8, width: 24, height: 60, background: MERCURY }} />
        {/* five Sun-surface blocks (reveal) */}
        {blocks && [0, 1, 2, 3, 4].map((i) => {
          const p = blocks(i);
          if (p <= 0.01) return null;
          const top = Y((i + 1) * 10000) + 3;
          const h = Y(i * 10000) - Y((i + 1) * 10000) - 6;
          return (
            <div key={i} style={{ position: 'absolute', left: 344, top, width: 74, height: h, borderRadius: 14, background: '#ffd56b', border: `4px solid ${SUN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, transformOrigin: '50% 100%' }}>
              <Drawing kind="sun" h={52} />
            </div>
          );
        })}
        {/* labels */}
        <LevelLabel y={Y(2100) + 34} lv={Y(2100)} kind="lava" color={LAVA} name="Hawaiian lava" value="≈ 2,100 °F" small={[lab.lavaC > 0.5 ? '1,170 °C' : '']} icon={lab.lavaIcon} o={lab.lava} />
        <LevelLabel y={Y(10000) - 20} lv={Y(10000)} kind="sun" color="#e08a00" name="The Sun's surface" value="≈ 10,000 °F" small={['5,500 °C']} icon={lab.sunIcon} o={lab.sun} />
        {lab.hotter > 0.01 && (
          <div style={{ position: 'absolute', left: 440, top: Y(10000) - 190, opacity: lab.hotter, transform: `scale(${0.85 + 0.15 * lab.hotter})`, transformOrigin: '0% 50%', background: SUN, color: '#fff', borderRadius: 24, padding: '4px 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>Way hotter than lava!</div>
        )}
        <LevelLabel y={Y(50000) + 40} lv={Y(50000)} color={BOLT} name="Lightning (air in the bolt)" value="up to ≈ 50,000 °F" small={['≈ 28,000 °C', 'for a split second']} icon={0} o={lab.bolt} />
      </div>
    </div>
  );
};

/** Readout chip (top right, outside the world): the current item and its °F. */
const Readout: React.FC<{ kind: Kind; text: string; scale: number; o?: number }> = ({ kind, text, scale, o = 1 }) => (
  <div style={{ position: 'absolute', right: 40, top: 205, opacity: o, transform: `scale(${scale})`, transformOrigin: '100% 50%' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: C.ink, color: '#fff', borderRadius: 28, padding: '8px 30px 8px 18px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <div style={{ background: '#fff', borderRadius: 18, padding: 4, display: 'flex' }}><Drawing kind={kind} h={kind === 'lava' ? 52 : 62} /></div>
      {text}
    </div>
  </div>
);

const ToScale: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 50, top: 262, fontSize: 30, fontWeight: 800, color: C.muted, opacity: o }}>Thermometer to scale · °F</div>
);

// Aha timings (frames in the scene; lines at 0 / 161 / 304, scene 408)
const A_LAVA_IN = 6;
const A_LAVA = 100; // column reaches 2,100 (~"two thousand one hundred")
const A_SUN_IN = 166;
const A_SUN = 216; // ~"ten thousand"
const A_HOTTER = 262; // ~"Way hotter than lava!"
const A_BOLT = 308;
const A_FLASH = 380;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = kf(f, [[0, 1], [22, 1], [58, 3], [163, 3], [192, 1], [306, 1], [336, 2.2]]);
  const lvl = kf(f, [[0, 0], [70, 0], [A_LAVA, 2100], [188, 2100], [A_SUN, 10000], [340, 10000], [400, 40000]]);
  const phase = f < 188 ? 0 : f < A_BOLT ? 1 : 2;
  const ps = [66, 188, A_BOLT][phase];
  const stopped = Math.abs(lvl - 2100) < 1 || Math.abs(lvl - 10000) < 1;
  const text = phase === 2 ? '???' : stopped ? `≈ ${fmt(lvl)} °F` : `${fmt(Math.round(lvl / 100) * 100)} °F`;
  const flash = kf(f, [[A_FLASH, 0], [A_FLASH + 3, 0.85], [A_FLASH + 6, 0.25], [A_FLASH + 9, 0.9], [A_FLASH + 20, 0]]);
  return (
    <>
      <Thermo
        z={z} lvl={lvl}
        lab={{
          lavaIcon: ease(f, A_LAVA_IN, 18), lava: ease(f, A_LAVA, 10), lavaC: ease(f, A_LAVA + 26, 6),
          sunIcon: ease(f, A_SUN_IN, 18), sun: ease(f, A_SUN, 10),
          hotter: ease(f, A_HOTTER, 8) * fadeTo(f, A_BOLT, 0, 10), bolt: 0,
        }}
      />
      <ToScale o={ease(f, 0, 10)} />
      {f >= 66 && <Readout kind={(['lava', 'sun', 'bolt'] as Kind[])[phase]} text={text} scale={pop(f, ps)} />}
      {flash > 0.01 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: `rgba(27,35,64,${flash})` }}>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: Math.min(1, flash * 1.2) }}>
            <path d="M600 260 L470 640 L560 640 L430 1100 L700 560 L600 560 L700 260 Z" fill="#fff6c2" stroke="#ffc933" strokeWidth="10" strokeLinejoin="round" />
          </svg>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={22} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_LAVA} src={SFX.click} volume={0.3} />
      <Sfx at={163} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_SUN} src={SFX.click} volume={0.3} />
      <Sfx at={A_HOTTER} src={SFX.click} volume={0.25} />
      <Sfx at={A_BOLT} src={SFX.click} volume={0.25} />
      <Sfx at={306} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_FLASH} src={SFX.whoosh} volume={0.3} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3; // "Lightning!" is word 0
  const z = kf(f, [[0, 2.2], [hit, 2.2], [hit + 20, 1]]);
  const lvl = kf(f, [[0, 40000], [hit, 40000], [hit + 16, 50000]]);
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const five = at(scene, 1, 0.2);
  const b0 = l1 - 2;
  return (
    <>
      <Thermo
        z={z} lvl={lvl}
        lab={{ lavaIcon: 1, lava: 1, lavaC: 1, sunIcon: 1, sun: 1, hotter: 0, bolt: ease(f, hit + 14, 10) }}
        blocks={(i) => (f >= b0 + 4 * i ? pop(f, b0 + 4 * i) : 0)}
      />
      <ToScale />
      <Readout kind="bolt" text="≈ 50,000 °F" scale={pop(f, hit)} />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 560, top: 640, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={460} h={160} drawH={72} font={58} check />
        </div>
      )}
      {f >= five && (
        <div style={{ position: 'absolute', left: 440, top: 838, transform: `scale(${pop(f, five)})`, transformOrigin: '0% 50%' }}>
          <div style={{ background: SUN, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(245,159,10,0.35)' }}>×5</div>
        </div>
      )}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={b0 + 4 * i} src={SFX.click} volume={0.25} />)}
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={770} y={720} start={chime} seed={7} />
    </>
  );
};

// ---------- bonus: flash, count to five, ≈ 1 mile ----------
const B_TICK = (k: number) => 30 + 18 * k; // 1..5 seconds (sped up)
const BX0 = 250; // bolt foot x
const BX1 = 800; // listener x
const GROUND = 1000;

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 12);
  const flash = kf(f, [[4, 0], [7, 1], [11, 0.3], [14, 0.9], [26, 0]]);
  const front = kf(f, [[B_TICK(0), BX0 + 40], [B_TICK(4), BX1 - 60]]);
  const wave = f >= B_TICK(0) && f < B_TICK(4) + 8 ? 1 : 0;
  const mile = at(scene, 0, 0.3);
  const boom = B_TICK(4);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 240}px)` }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {/* glow on the flash */}
        <circle cx={BX0} cy={720} r={260} fill="#ffe27a" opacity={flash * 0.55} />
        {/* cloud */}
        <circle cx={BX0 - 70} cy={500} r={56} fill="#8f9bb3" />
        <circle cx={BX0} cy={470} r={72} fill="#8f9bb3" />
        <circle cx={BX0 + 76} cy={508} r={50} fill="#8f9bb3" />
        <rect x={BX0 - 120} y={500} width={250} height={58} rx={29} fill="#8f9bb3" />
        {/* bolt */}
        <path d={`M${BX0 + 10} 556 L${BX0 - 50} 760 L${BX0 + 6} 760 L${BX0 - 34} ${GROUND} L${BX0 + 70} 720 L${BX0 + 14} 720 L${BX0 + 54} 556 Z`} fill="#ffc933" stroke="#f59f0a" strokeWidth="6" strokeLinejoin="round" opacity={0.35 + 0.65 * Math.max(flash, f < 4 ? 0 : 0.4)} />
        {/* ground */}
        <rect x={70} y={GROUND} width={860} height={14} rx={7} fill="#8fcf9f" />
        {/* sound wave front */}
        {wave > 0 && [0, 34, 68].map((d) => {
          const x = front - d;
          if (x < BX0 + 30) return null;
          return <path key={d} d={`M${x} ${GROUND - 130} Q${x + 40} ${GROUND - 65} ${x} ${GROUND - 4}`} stroke={C.violet} strokeWidth="9" fill="none" strokeLinecap="round" opacity={1 - d / 110} />;
        })}
        {/* ≈ 1 mile bracket */}
        <g opacity={ease(f, mile, 8)}>
          <rect x={BX0 - 30} y={1062} width={BX1 - BX0 + 30} height={7} rx={3} fill={C.ink} />
          <rect x={BX0 - 30} y={1036} width={7} height={58} rx={3} fill={C.ink} />
          <rect x={BX1 - 7} y={1036} width={7} height={58} rx={3} fill={C.ink} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: BX1 - 60, top: GROUND - 170 }}><Drawing kind="person" h={170} /></div>
      {f >= boom && (
        <div style={{ position: 'absolute', left: BX1 - 150, top: 700, transform: `scale(${pop(f, boom)}) rotate(-6deg)`, fontSize: 64, fontWeight: 900, color: C.violet }}>BOOM!</div>
      )}
      <div style={{ position: 'absolute', left: BX0 - 30, width: BX1 - BX0 + 30, top: 1080, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.ink, opacity: ease(f, mile, 8) }}>≈ 1 mile</div>
      <div style={{ position: 'absolute', left: 60, width: 860, top: 1170, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14, fontSize: 60, fontWeight: 900 }}>
        {[1, 2, 3, 4, 5].map((n, k) => (
          <span key={n} style={{ color: n === 5 ? C.violet : C.ink, opacity: f >= B_TICK(k) ? 1 : 0.18, display: 'inline-block', transform: `scale(${f >= B_TICK(k) ? pop(f, B_TICK(k)) : 1})` }}>{n}{n < 5 ? ' ·' : ''}</span>
        ))}
        <span style={{ color: C.violet, opacity: ease(f, B_TICK(4), 8) }}>seconds</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1280, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted }}>Simplified drawing, not to scale</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      {[0, 1, 2, 3, 4].map((k) => <Sfx key={k} at={B_TICK(k)} src={SFX.click} volume={0.28} />)}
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
      <Stack appear={(i) => SETTLE * i} />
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

/** Cover (1080x1920): the question and the three chips in bank order, no answer, no thermometer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={104} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={80} y={[620, 880, 1140][i]} w={920} h={230} drawH={160} font={74} />
    ))}
  </AbsoluteFill>
);
