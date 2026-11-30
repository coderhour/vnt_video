// Fun Science short #1 "Sharks or Trees: which came first?" (1080x1920, ~38 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order Trees, Sharks, Dinosaurs, Flowers), `aha` scrolls a to-scale time ruler
// (0..430 million years ago, 5 px per million years at zoom 1) and lands flower 130, dinosaur 230, forest 390, then a dark fin glides in;
// `reveal` lights the shark (409..418, "400+"), `bonus` shows no flowers for dinosaurs, `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG).
// Sources: see brief.md (Miller et al. 2003 Nature; University of Cambridge, earliest forest).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-11-26-sharks-older-than-trees';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';
const SHARK_BLUE = '#5b7fa6';

// ---------- drawings (flat SVG, ours) ----------
type Kind = 'shark' | 'tree' | 'dino' | 'flower' | 'kid';
const ASPECT: Record<Kind, number> = { shark: 200 / 140, tree: 1, dino: 200 / 140, flower: 200 / 140, kid: 0.7 };

const Drawing: React.FC<{ kind: Kind; h: number; tone?: string }> = ({ kind, h, tone }) => {
  const w = h * ASPECT[kind];
  const vb = kind === 'tree' ? '0 0 140 140' : kind === 'kid' ? '0 0 98 140' : '0 0 200 140';
  return (
    <svg width={w} height={h} viewBox={vb} style={{ display: 'block', overflow: 'visible' }}>
      {kind === 'shark' && (
        <>
          <path d="M80 56 L104 10 L126 62 Z" fill={tone ?? SHARK_BLUE} />
          <path d="M8 88 C30 52 90 40 140 62 L182 28 L168 82 L194 122 L146 104 C96 128 36 124 8 88 Z" fill={tone ?? SHARK_BLUE} />
          {!tone && <path d="M22 96 C60 114 110 118 146 104 L140 94 C100 106 56 102 22 96 Z" fill="#dfe8f2" />}
          {!tone && <circle cx="42" cy="82" r="5.5" fill="#222" />}
          {!tone && <path d="M62 78 l4 12 M71 78 l4 12 M80 79 l4 12" stroke="#3e5a7c" strokeWidth="3" strokeLinecap="round" />}
          <path d="M84 100 L70 128 L106 106 Z" fill={tone ?? '#4a6a90'} />
        </>
      )}
      {kind === 'tree' && (
        <>
          <rect x="62" y="82" width="16" height="52" rx="4" fill="#8b5a2b" />
          <circle cx="70" cy="48" r="38" fill="#2fa84f" />
          <circle cx="38" cy="76" r="26" fill="#27994a" />
          <circle cx="102" cy="76" r="26" fill="#3cb85d" />
        </>
      )}
      {kind === 'dino' && (
        <>
          <path d="M60 86 C34 96 18 108 6 120 L46 108 Z" fill={C.violet} />
          <path d="M122 70 C140 56 150 40 160 24" stroke={C.violet} strokeWidth="22" strokeLinecap="round" fill="none" />
          <ellipse cx="98" cy="84" rx="50" ry="30" fill={C.violet} />
          <ellipse cx="170" cy="22" rx="20" ry="12" fill={C.violet} />
          <circle cx="176" cy="18" r="3.5" fill="#fff" />
          <rect x="66" y="100" width="16" height="34" rx="6" fill="#6149d6" />
          <rect x="116" y="100" width="16" height="34" rx="6" fill="#6149d6" />
        </>
      )}
      {kind === 'flower' && (
        <>
          <path d="M100 66 C98 96 102 116 100 138" stroke="#2fa84f" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M100 112 C80 100 66 104 58 98 C70 120 88 120 100 112 Z" fill="#2fa84f" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="100" cy="30" rx="15" ry="26" fill={PINK} transform={`rotate(${a} 100 56)`} />
          ))}
          <circle cx="100" cy="56" r="16" fill="#ffc933" />
        </>
      )}
      {kind === 'kid' && (
        <>
          <circle cx="49" cy="30" r="22" fill="#f5c9a0" />
          <path d="M26 24 C30 4 68 4 72 24 C60 14 40 14 26 24 Z" fill="#5a3b24" />
          <rect x="22" y="56" width="54" height="52" rx="18" fill={C.blue} />
          <rect x="28" y="104" width="14" height="32" rx="6" fill="#3a4a7a" />
          <rect x="56" y="104" width="14" height="32" rx="6" fill="#3a4a7a" />
        </>
      )}
    </svg>
  );
};

// ---------- the four hook chips ----------
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'tree', label: 'Trees', color: '#27994a' },
  { kind: 'shark', label: 'Sharks', color: SHARK_BLUE },
  { kind: 'dino', label: 'Dinosaurs', color: C.violet },
  { kind: 'flower', label: 'Flowers', color: PINK },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, scale: String(scale) }}>
      <Drawing kind={c.kind} h={drawH} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -14, top: -14, width: 56, height: 56, borderRadius: 28, background: C.green, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [530, 840];
const CW = 400;
const CH = 290;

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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={160} font={58} />}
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

const SETTLE = 4; // frames between the cards settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  // chips in bank order: Trees, Sharks, Dinosaurs, Flowers; visible from frame 0, settling 0.92 → 1 in a stagger
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">Which came first?</Text>
      <PushIn frames={30} origin="540px 840px">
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
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">Which came first?</Text>
      <PushIn frames={1} origin="540px 840px">
        <Grid appear={() => -999} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- the time ruler ----------
const PX = 5; // px per million years at zoom 1
const SC = 790; // screen y of the camera centre
const RX = 215; // ruler x
const sy = (m: number, c: number, z: number) => SC + (m - c) * PX * z;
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

const Label: React.FC<{ y: number; name: string; num?: string; color: string; o: number; compact: boolean; below?: boolean }> = ({ y, name, num, color, o, compact, below }) => {
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 480, width: 440, top: below ? y - 10 : y, transform: `${below ? '' : 'translateY(-100%) '}translateY(${(1 - o) * 14}px)`, opacity: o, lineHeight: 1.12, paddingBottom: below ? 0 : 6 }}>
      {compact ? (
        <div style={{ fontSize: 42, fontWeight: 900, color: C.ink }}>{name}{num && <span style={{ color }}> · {num}</span>}</div>
      ) : (
        <>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.ink }}>{name}</div>
          {num && <div style={{ fontSize: 68, fontWeight: 900, color }}>{num}</div>}
        </>
      )}
    </div>
  );
};

type WorldProps = {
  f: number; c: number; z: number;
  flower: number; dino: number; forest: number; sharkA: number; sharkLit: number;
  sea: number; band?: number; dimFlower?: number; kid?: number;
  lab: { flower: number; dino: number; forest: number; shark: number };
  bracket?: number;
};

const World: React.FC<WorldProps> = ({ f, c, z, flower, dino, forest, sharkA, sharkLit, sea, band = 0, dimFlower = 1, kid = 1, lab, bracket = 0 }) => {
  const iS = Math.sqrt(z);
  const H = 136 * iS;
  const compact = z < 0.8;
  const Y = (m: number) => sy(m, c, z);
  const dot = (m: number, color: string, p: number) => p > 0.01 && (
    <>
      <div style={{ position: 'absolute', left: RX, top: Y(m) - 3, width: 30, height: 6, background: color, opacity: Math.min(1, p) }} />
      <div style={{ position: 'absolute', left: RX - 14, top: Y(m) - 14, width: 28, height: 28, borderRadius: 14, background: color, transform: `scale(${p})` }} />
    </>
  );
  const above = (kind: Kind, m: number, x: number, p: number, h = H, op = 1) => p > 0.01 && (
    <div style={{ position: 'absolute', left: x, top: Y(m) - h, height: h, transform: `scale(${p})`, transformOrigin: '50% 100%', opacity: Math.min(1, p * 2) * op }}>
      <Drawing kind={kind} h={h} />
    </div>
  );
  const pf = pop(f, flower);
  const pd = pop(f, dino);
  const trees = [pop(f, forest), pop(f, forest + 6), pop(f, forest + 12)];
  const sharkLitP = ease(f, sharkLit, 6);
  const glide = (1 - ease(f, sharkA, 55)) * 800;
  const shW = 190 * iS;
  const shH = 133 * iS;
  const kidO = Math.max(0, Math.min(1, (z - 0.6) / 0.2)) * kid;
  return (
    <div style={{ position: 'absolute', left: 0, top: 200, width: 1080, height: 1130, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0px, transparent 56px, #000 100px)', maskImage: 'linear-gradient(to bottom, transparent 0px, transparent 56px, #000 100px)' }}>
      <div style={{ position: 'absolute', left: 0, top: -200, width: 1080, height: 1920 }}>
        {/* sea (from about 400 million years ago down) */}
        <div style={{ position: 'absolute', left: 0, top: Y(398), width: 1080, height: 1500, opacity: sea, background: 'linear-gradient(rgba(60,131,246,0) 0px, rgba(60,131,246,0.18) 70px, rgba(60,131,246,0.34) 100%)' }}>
          <svg width="1080" height="40" viewBox="0 0 1080 40" style={{ position: 'absolute', top: 46 }}>
            <path d="M0 20 Q45 0 90 20 T180 20 T270 20 T360 20 T450 20 T540 20 T630 20 T720 20 T810 20 T900 20 T990 20 T1080 20" stroke="rgba(60,131,246,0.45)" strokeWidth="6" fill="none" />
          </svg>
        </div>
        {/* highlighted gap (bonus) */}
        {band > 0.01 && <div style={{ position: 'absolute', left: 120, width: 920, top: Y(130), height: Y(230) - Y(130), background: C.amber, opacity: 0.13 * band, borderRadius: 30 }} />}
        {/* ruler */}
        <div style={{ position: 'absolute', left: RX - 4, top: Y(0), width: 8, height: Y(430) - Y(0), background: '#c9cfdd', borderRadius: 4 }} />
        {band > 0.01 && <div style={{ position: 'absolute', left: RX - 6, top: Y(130), width: 12, height: Y(230) - Y(130), background: C.amber, opacity: band, borderRadius: 6 }} />}
        {bracket > 0.01 && <div style={{ position: 'absolute', left: RX - 8, top: Y(390), width: 16, height: Y(409) - Y(390), background: C.amber, opacity: Math.min(1, bracket), borderRadius: 8 }} />}
        {[0, 100, 200, 300, 400].map((m) => (
          <div key={m}>
            <div style={{ position: 'absolute', left: RX - 34, top: Y(m) - 2, width: 30, height: 4, background: '#c9cfdd' }} />
            <div style={{ position: 'absolute', left: 0, width: RX - 44, top: Y(m) - 28, textAlign: 'right', fontSize: 44, fontWeight: 800, color: C.muted, lineHeight: '56px' }}>{m === 0 ? 'Now' : m}</div>
          </div>
        ))}
        {/* the kid at Now */}
        {kidO > 0.01 && (
          <div style={{ position: 'absolute', left: 255, top: Y(0) - 112 * iS, opacity: kidO }}>
            <Drawing kind="kid" h={112 * iS} />
          </div>
        )}
        {/* flower 130 */}
        {dot(130, PINK, pf)}
        {above('flower', 130, 255, pf, H, dimFlower)}
        <Label y={Y(130)} name="oldest flower fossils" num="130" color={PINK} o={lab.flower} compact={compact} />
        {/* dinosaur 230 */}
        {dot(230, C.violet, pd)}
        {above('dino', 230, 255, pd, H)}
        <Label y={Y(230)} name="first dinosaurs" num="230" color={C.violet} o={lab.dino} compact={compact} />
        {/* forest 390: three trees */}
        {dot(390, '#27994a', trees[0])}
        {[235, 285, 335].map((x, i) => (
          <div key={x}>{above('tree', 390, x, trees[i], H * [1, 1.06, 0.94][i])}</div>
        ))}
        <Label y={Y(390)} name="oldest known forest" num="390" color="#27994a" o={lab.forest} compact={compact} />
        {/* the first shark (409): dark fin until the reveal */}
        {dot(409, SHARK_BLUE, sharkLitP)}
        {f >= sharkA && (
          <div style={{ position: 'absolute', left: 255 + glide, top: Y(409) - 8 * iS, width: shW, height: shH }}>
            {sharkLitP < 0.99 && (
              <div style={{ position: 'absolute', inset: 0, opacity: (1 - sharkLitP) * 0.92, WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 36%, transparent 72%)', maskImage: 'linear-gradient(to bottom, #000 0%, #000 36%, transparent 72%)' }}>
                <Drawing kind="shark" h={shH} tone="#1b2a4a" />
              </div>
            )}
            {sharkLitP > 0.01 && (
              <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, sharkLitP * 2), transform: `scale(${pop(f, sharkLit)})`, transformOrigin: '30% 50%' }}>
                <Drawing kind="shark" h={shH} />
              </div>
            )}
          </div>
        )}
        <Label y={Y(409)} name="first sharks" num="400+" color={SHARK_BLUE} o={lab.shark} compact={compact} below />
      </div>
    </div>
  );
};

const NEVER = 99999;
const DONE = -999;

// Aha timings (frames in the scene)
const A_FLOWER = 84;
const A_DINO = 200;
const A_FOREST = 318;
const A_SHARK = 412;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = kf(f, [[0, 60], [42, 60], [88, 125], [166, 125], [200, 225], [268, 225], [316, 385], [402, 385], [440, 405]]);
  const z = kf(f, [[0, 1], [330, 1], [362, 1.25], [402, 1.25], [438, 1]]);
  const mya = Math.round(kf(f, [[0, 60], [42, 60], [88, 130], [166, 130], [200, 230], [268, 230], [316, 390], [402, 390], [440, 409]]));
  const readout = fadeTo(f, A_SHARK - 4, 0, 6);
  return (
    <>
      <World
        f={f} c={c} z={z}
        flower={A_FLOWER} dino={A_DINO} forest={A_FOREST} sharkA={A_SHARK} sharkLit={NEVER}
        sea={ease(f, 405, 20)}
        lab={{ flower: ease(f, A_FLOWER + 10, 10), dino: ease(f, A_DINO + 10, 10), forest: ease(f, A_FOREST + 16, 10), shark: 0 }}
      />
      <Header />
      <div style={{ position: 'absolute', left: 0, width: 980, top: 1215, display: 'flex', justifyContent: 'center', opacity: readout * ease(f, 8, 8) }}>
        <div style={{ background: C.ink, color: '#fff', borderRadius: 24, padding: '4px 34px', fontSize: 54, fontWeight: 900 }}>{mya <= 2 ? 'Now' : `${mya} million years ago`}</div>
      </div>
      <Sfx at={42} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_FLOWER} src={SFX.click} volume={0.3} />
      <Sfx at={168} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_DINO} src={SFX.click} volume={0.3} />
      <Sfx at={274} src={SFX.whoosh} volume={0.3} />
      {[0, 6, 12].map((d) => <Sfx key={d} at={A_FOREST + d} src={SFX.click} volume={0.28} />)}
      <Sfx at={A_SHARK - 4} src={SFX.whoosh} volume={0.25} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 560, width: 480, top: 208, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>million years ago ↓</div>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3;
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const twenty = at(scene, 1, 0.62);
  return (
    <>
      <World
        f={f} c={405} z={1}
        flower={DONE} dino={DONE} forest={DONE} sharkA={DONE} sharkLit={hit}
        sea={1}
        lab={{ flower: 1, dino: 1, forest: 1, shark: ease(f, hit + 8, 10) }}
        bracket={ease(f, l1 + 4, 8)}
      />
      <Header />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 640, top: 290, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={1} x={0} y={0} w={380} h={190} drawH={110} font={52} check />
        </div>
      )}
      {f >= twenty && (
        <div style={{ position: 'absolute', left: 480, top: Y409, width: 560, display: 'flex', justifyContent: 'flex-start', transform: `scale(${pop(f, twenty)})`, transformOrigin: '0% 50%' }}>
          <div style={{ background: C.amber, color: '#fff', borderRadius: 24, padding: '2px 26px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(245,159,10,0.35)' }}>≈ 20 million years</div>
        </div>
      )}
      <Sfx at={0} src={SFX.click} volume={0.2} />
      <Sfx at={l1 + 4} src={SFX.click} volume={0.25} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={820} start={chime} seed={11} />
    </>
  );
};
const Y409 = sy(390, 405, 1) + 8; // top of the gap between the forest (390) and the shark (409) on the reveal view

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = kf(f, [[0, 405], [4, 405], [34, 180]]);
  const bub = at(scene, 0, 0.36);
  return (
    <>
      <World
        f={f} c={c} z={1}
        flower={DONE} dino={DONE} forest={DONE} sharkA={DONE} sharkLit={DONE}
        sea={1} band={ease(f, 26, 10)} dimFlower={1 - 0.55 * ease(f, 28, 10)}
        lab={{ flower: 1, dino: 1, forest: fadeTo(f, 4, 0, 10), shark: fadeTo(f, 4, 0, 10) }}
      />
      <Header />
      {f >= bub && (
        <div style={{ position: 'absolute', left: 300, top: 690, width: 560, transform: `scale(${pop(f, bub)})`, transformOrigin: '10% 100%' }}>
          <div style={{ position: 'relative', background: '#fff', borderRadius: 44, border: `6px solid ${C.violet}`, padding: '16px 30px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 12px 30px rgba(30,40,80,0.12)' }}>
            <div style={{ position: 'relative', width: 120, height: 84 }}>
              <div style={{ position: 'absolute', left: 4, top: 0 }}><Drawing kind="flower" h={84} /></div>
              <div style={{ position: 'absolute', left: -6, top: 36, width: 140, height: 10, background: C.red, borderRadius: 5, transform: 'rotate(-28deg)' }} />
            </div>
            <div style={{ fontSize: 54, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>no flowers yet</div>
            <div style={{ position: 'absolute', left: 40, bottom: -38, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: `38px solid ${C.violet}` }} />
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1288, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted }}>Simplified drawings</div>
      <Sfx at={4} src={SFX.whoosh} volume={0.25} />
      <Sfx at={bub} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook's grid so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">Which came first?</Text>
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

/** Cover (1080x1920): the question and the four chips in bank order, no answer, no ruler. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={380} w={1000} size={110} weight={900} align="center" style={{ lineHeight: 1.05 }}>Which came first?</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[620, 1000][Math.floor(i / 2)]} w={460} h={340} drawH={190} font={64} />
    ))}
  </AbsoluteFill>
);
