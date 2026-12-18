// Fun Science short "Moon drop!" (1080x1920, ~38 s, short-only: no long video).
// Guess-first: the hook shows three equal chips (bank order Hammer, Feather, Same time); `aha` drops both on Earth
// (hammer thuds, feather zigzags), zooms on the feather (air pushes back), cuts to the Moon (Apollo 15 · 1971, almost no
// air) and lets go of both side by side (slow motion, ruler); `reveal` lands both in the same frame on "same" (✓ chip,
// dust, "="), then a Galileo scroll; `bonus` compares Earth and Moon gravity bars (≈ 1/6); `end` = hook layout (loop).
// Drawings are ours (flat SVG, generic astronaut: no face, no patch). Sources: see brief.md (NASA NSSDC).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-17-hammer-feather';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const STEEL = '#6b7686';
const STEEL_SOFT = '#e6e9ee';
const WOOD = '#b07a43';
const FEATHER = '#a596ff';
const VIOLET_SOFT = '#ece8ff';
const BLUE_SOFT = '#dbe7fd';
const HEADLINE = 'Moon drop!';

// ---------- drawings (flat SVG, ours) ----------
const Hammer: React.FC<{ w: number; rot?: number }> = ({ w, rot = 0 }) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 100 140" style={{ display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)` }}>
    <rect x="44" y="0" width="12" height="112" rx="5" fill={WOOD} />
    <rect x="44" y="0" width="5" height="112" rx="2" fill="#c9935c" />
    <rect x="12" y="104" width="64" height="30" rx="6" fill={STEEL} />
    <path d="M74 108 L99 121 L74 132 Z" fill={STEEL} />
    <rect x="12" y="104" width="64" height="8" rx="4" fill="#9aa3b2" />
  </svg>
);

const Feather: React.FC<{ w: number; rot?: number }> = ({ w, rot = 0 }) => (
  <svg width={w} height={w * (140 / 60)} viewBox="0 0 60 140" style={{ display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)` }}>
    <path d="M30 4 C52 20 58 70 42 118 L30 130 C18 112 4 72 8 42 C12 22 20 10 30 4 Z" fill={FEATHER} stroke={C.violet} strokeWidth="3" />
    <path d="M30 6 L30 138" stroke={C.violet} strokeWidth="4" strokeLinecap="round" />
    {[30, 50, 70, 90].map((y) => (
      <g key={y} stroke="#fff" strokeWidth="2.5" opacity="0.7" strokeLinecap="round">
        <path d={`M30 ${y} L${46} ${y - 12}`} />
        <path d={`M30 ${y + 8} L${15} ${y - 4}`} />
      </g>
    ))}
  </svg>
);

const SameIcon: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block' }}>
    {[28, 112].map((x) => (
      <g key={x} stroke={C.blue} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${x} 14 L${x} 118`} />
        <path d={`M${x - 20} 98 L${x} 120 L${x + 20} 98`} />
      </g>
    ))}
    <rect x="54" y="54" width="32" height="10" rx="5" fill={C.blue} />
    <rect x="54" y="76" width="32" height="10" rx="5" fill={C.blue} />
  </svg>
);

// ---------- the three hook chips (bank order, equal) ----------
type Kind = 'hammer' | 'feather' | 'same';
const CHIPS: { kind: Kind; label: string; color: string; soft: string }[] = [
  { kind: 'hammer', label: 'Hammer', color: STEEL, soft: STEEL_SOFT },
  { kind: 'feather', label: 'Feather', color: C.violet, soft: VIOLET_SOFT },
  { kind: 'same', label: 'Same time', color: C.blue, soft: BLUE_SOFT },
];

const ChipIcon: React.FC<{ kind: Kind; h: number }> = ({ kind, h }) =>
  kind === 'hammer' ? (
    <div style={{ width: h, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Hammer w={h * 0.62} rot={150} /></div>
  ) : kind === 'feather' ? (
    <div style={{ width: h, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Feather w={h * 0.42} rot={30} /></div>
  ) : (
    <SameIcon h={h} />
  );

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', scale: String(scale) }}>
      <div style={{ width: drawH * 1.2, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
        <ChipIcon kind={c.kind} h={drawH} />
      </div>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.05, whiteSpace: 'nowrap' }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 66, height: 66, borderRadius: 33, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = 100;
const GW = 800;
const GY = [520, 725, 930];
const GH = 185;

const Stack: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => <Chip key={i} i={i} x={GX} y={GY[i]} w={GW} h={GH} scale={pulse(i)} drawH={120} font={72} />)}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="500px 820px">
        <Stack pulse={settle} />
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
        <Stack pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={3} y={1150} />
    </>
  );
};

// ---------- helpers ----------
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
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// The stage panel: x 60..920, y 290..1310 (page coordinates inside).
const PX0 = 60;
const PY0 = 290;
const PW = 860;
const PH = 1020;
const GROUND = 1110;

const Panel: React.FC<{ children: React.ReactNode; dx?: number; o?: number }> = ({ children, dx = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: PX0, top: PY0, width: PW, height: PH, borderRadius: 40, overflow: 'hidden', opacity: o, boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
    <div style={{ position: 'absolute', left: -PX0 + dx, top: -PY0, width: 1080, height: 1920 }}>{children}</div>
  </div>
);

const Pill: React.FC<{ x: number; y: number; p: number; bg: string; size?: number; origin?: string; children: React.ReactNode }> = ({ x, y, p, bg, size = 52, origin = '0% 50%', children }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${origin.startsWith('100%') ? 'translateX(-100%) ' : ''}scale(${p})`, transformOrigin: origin, background: bg, color: '#fff', borderRadius: 24, padding: '4px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(0,0,0,0.18)' }}>{children}</div>
  ) : null;

// ---------- Earth scene ----------
const E_HAM_X = 330; // hammer centre x
const E_FEA_X = 590; // feather centre x (start)
const E_TOP = 470; // both hang from y 470
const E_REL = 15; // let go (~"the hammer")
const E_HAM_LAND = 28; // ~"wins"
const HAM_W = 110;
const HAM_H = HAM_W * 1.4;
const FEA_W = 80;
const FEA_H = FEA_W * (140 / 60);

const featherAt = (f: number) => {
  const t = Math.max(0, f - E_REL);
  return { x: E_FEA_X + 70 * Math.sin(t / 11), y: E_TOP + 1.9 * t, rot: 22 * Math.cos(t / 11) };
};

const Sun: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width="160" height="160" viewBox="0 0 140 140" style={{ position: 'absolute', left: x - 80, top: y - 80 }}>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={70 + Math.cos(a) * 52} y1={70 + Math.sin(a) * 52} x2={70 + Math.cos(a) * 67} y2={70 + Math.sin(a) * 67} stroke="#ffb020" strokeWidth="9" strokeLinecap="round" />;
    })}
    <circle cx="70" cy="70" r="43" fill="#ffc933" stroke="#f59f0a" strokeWidth="5" />
  </svg>
);

const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg width={200 * s} height={90 * s} viewBox="0 0 200 90" style={{ position: 'absolute', left: x, top: y }}>
    <g fill="#fff">
      <circle cx="60" cy="55" r="32" /><circle cx="100" cy="40" r="38" /><circle cx="142" cy="55" r="30" />
      <rect x="40" y="55" width="125" height="32" rx="16" />
    </g>
  </svg>
);

const Arm: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <>
    <div style={{ position: 'absolute', left: x - 32, top: PY0 - 20, width: 64, height: y - PY0 + 10, background: C.amber, borderRadius: '0 0 20px 20px' }} />
    <div style={{ position: 'absolute', left: x - 36, top: y - 30, width: 72, height: 64, borderRadius: 30, background: '#f2c79b', border: '4px solid #d9a57a', boxSizing: 'border-box' }} />
  </>
);

const EarthWorld: React.FC<{ f: number }> = ({ f }) => {
  const hamT = clamp01((f - E_REL) / (E_HAM_LAND - E_REL));
  const hamY = f < E_REL ? E_TOP : E_TOP + (GROUND - HAM_H - E_TOP) * hamT * hamT;
  const fe = featherAt(f);
  const dust = f >= E_HAM_LAND ? clamp01((f - E_HAM_LAND) / 14) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: GROUND, background: 'linear-gradient(#9fd3fb, #e4f4ff)' }} />
      <Sun x={810} y={410} />
      <Cloud x={420} y={380} s={1} />
      <Cloud x={120} y={560} s={0.8} />
      <div style={{ position: 'absolute', left: 0, top: GROUND, width: 1080, height: 400, background: '#7cc86a' }} />
      <div style={{ position: 'absolute', left: 0, top: GROUND, width: 1080, height: 16, background: '#5fae4f' }} />
      <Arm x={E_HAM_X} y={E_TOP - 4} />
      <Arm x={E_FEA_X} y={E_TOP - 4} />
      {dust > 0 && dust < 1 && [-1, 1].map((s) => (
        <div key={s} style={{ position: 'absolute', left: E_HAM_X + s * (50 + 60 * dust) - 30, top: GROUND - 34 - 20 * dust, width: 60, height: 40, borderRadius: 20, background: '#a5d98f', opacity: 1 - dust }} />
      ))}
      <div style={{ position: 'absolute', left: E_HAM_X - HAM_W / 2, top: hamY }}><Hammer w={HAM_W} /></div>
      <div style={{ position: 'absolute', left: fe.x - FEA_W / 2, top: fe.y }}><Feather w={FEA_W} rot={f < E_REL ? 0 : fe.rot} /></div>
    </>
  );
};

// ---------- Moon scene ----------
const M_HAM_X = 480;
const M_FEA_X = 610;
const M_TOP = 712; // both hang from the gloves at y ~712
const M_HAM_W = 104;
const M_HAM_H = M_HAM_W * 1.4;
const M_FEA_W = 74;
const M_FEA_H = M_FEA_W * (140 / 60);
const RULER_X = 740;

const STARS = Array.from({ length: 40 }, (_, i) => ({ x: (i * 197) % 880 + 70, y: ((i * 131) % 800) + 300, r: 2 + (i % 3) }));

const Astronaut: React.FC = () => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
    {/* far arm (behind) holds the hammer */}
    <path d={`M240 735 L${M_HAM_X} 712`} stroke="#cfd4dd" strokeWidth="38" strokeLinecap="round" />
    <circle cx={M_HAM_X} cy={712} r={24} fill="#aeb5c2" />
    {/* backpack */}
    <rect x="118" y="700" width="58" height="200" rx="14" fill="#d7dbe3" stroke="#9aa3b2" strokeWidth="5" />
    {/* legs + boots */}
    <rect x="182" y="890" width="50" height="200" rx="20" fill="#eef0f4" stroke="#9aa3b2" strokeWidth="5" />
    <rect x="242" y="890" width="50" height="200" rx="20" fill="#eef0f4" stroke="#9aa3b2" strokeWidth="5" />
    <rect x="176" y="1072" width="66" height="40" rx="12" fill="#9aa3b2" />
    <rect x="236" y="1072" width="74" height="40" rx="12" fill="#9aa3b2" />
    {/* torso */}
    <rect x="168" y="690" width="136" height="232" rx="42" fill="#f4f5f8" stroke="#9aa3b2" strokeWidth="5" />
    <rect x="212" y="770" width="54" height="40" rx="8" fill="#c9cfdd" />
    <circle cx="226" cy="790" r="7" fill={C.red} />
    <circle cx="250" cy="790" r="7" fill={C.blue} />
    {/* helmet with a gold visor (no face) */}
    <circle cx="236" cy="628" r="72" fill="#f4f5f8" stroke="#9aa3b2" strokeWidth="5" />
    <ellipse cx="262" cy="630" rx="42" ry="50" fill="#e8b13a" />
    <ellipse cx="250" cy="612" rx="12" ry="20" fill="#f7d98a" />
    {/* near arm (in front, bent) holds the feather */}
    <path d={`M262 740 L420 762 L${M_FEA_X} 712`} stroke="#eef0f4" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={`M262 740 L420 762 L${M_FEA_X} 712`} stroke="#9aa3b2" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.35" />
    <circle cx={M_FEA_X} cy={712} r={25} fill="#aeb5c2" />
  </svg>
);

const MoonEarth: React.FC = () => (
  <svg width="100" height="100" viewBox="0 0 100 100" style={{ position: 'absolute', left: 800, top: 320 }}>
    <circle cx="50" cy="50" r="42" fill={C.blue} />
    <path d="M28 30 C40 22 52 34 44 46 C38 56 24 50 28 30 Z" fill="#5cc26a" />
    <path d="M60 58 C72 52 82 62 74 74 C66 82 56 72 60 58 Z" fill="#5cc26a" />
    <path d="M50 8 A42 42 0 0 1 50 92 A30 42 0 0 0 50 8 Z" fill="#0e1330" opacity="0.45" />
  </svg>
);

type MoonState = {
  fall: number; // 0..1 progress of the fall (quadratic in height)
  ruler: number;
  landed: boolean;
  dust: number; // frames since landing (-1: none)
};

const MoonWorld: React.FC<{ s: MoonState }> = ({ s }) => {
  const y2 = s.fall * s.fall;
  const hamTop = M_TOP + (GROUND - M_HAM_H - M_TOP) * y2;
  const feaTop = M_TOP + (GROUND - M_FEA_H - M_TOP) * y2;
  const d = s.dust >= 0 ? clamp01(s.dust / 18) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: GROUND, background: '#0e1330' }} />
      {STARS.map((st, i) => <div key={i} style={{ position: 'absolute', left: st.x, top: st.y, width: st.r * 2, height: st.r * 2, borderRadius: st.r, background: '#fff', opacity: 0.6 }} />)}
      <MoonEarth />
      <div style={{ position: 'absolute', left: 0, top: GROUND, width: 1080, height: 400, background: '#a3a8b2' }} />
      <div style={{ position: 'absolute', left: 0, top: GROUND, width: 1080, height: 14, background: '#8b919c' }} />
      {[[140, 1180, 110], [520, 1230, 150], [800, 1170, 80]].map(([x, y, w], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: w * 0.3, borderRadius: '50%', background: '#8b919c' }} />
      ))}
      <Astronaut />
      {/* ruler (no numbers: just to compare heights) */}
      {s.ruler > 0.01 && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: s.ruler }}>
          <div style={{ position: 'absolute', left: RULER_X, top: M_TOP - 10, width: 14, height: GROUND - M_TOP + 10, background: '#f1d36b', borderRadius: 4 }} />
          {Array.from({ length: 11 }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: RULER_X, top: M_TOP - 10 + k * ((GROUND - M_TOP + 10) / 10), width: k % 5 === 0 ? 40 : 26, height: 4, background: '#f1d36b' }} />
          ))}
          {/* markers: the bottoms of the hammer and the feather */}
          <div style={{ position: 'absolute', left: RULER_X + 22, top: hamTop + M_HAM_H - 14, width: 0, height: 0, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderRight: `24px solid #c9cfdd` }} />
          <div style={{ position: 'absolute', left: RULER_X + 48, top: feaTop + M_FEA_H - 14, width: 0, height: 0, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderRight: `24px solid ${FEATHER}` }} />
        </div>
      )}
      {d > 0 && d < 1 && [M_HAM_X, M_FEA_X].map((x) => [-1, 1].map((sd) => (
        <div key={`${x}${sd}`} style={{ position: 'absolute', left: x + sd * (36 + 50 * d) - 26, top: GROUND - 30 - 16 * d, width: 52, height: 34, borderRadius: 17, background: '#c9cdd5', opacity: 1 - d }} />
      )))}
      <div style={{ position: 'absolute', left: M_HAM_X - M_HAM_W / 2, top: hamTop }}><Hammer w={M_HAM_W} /></div>
      <div style={{ position: 'absolute', left: M_FEA_X - M_FEA_W / 2, top: feaTop }}><Feather w={M_FEA_W} /></div>
    </>
  );
};

// Aha timings (frames in the scene; lines at 0 / 128 / 196 / 358, scene 442; reveal "same" = reveal frame 27)
const AHA_FRAMES = 442;
const HIT = 27; // reveal: "same" (word 4 of "They landed at the same time!")
const CUT = 192; // Earth -> Moon
const APOLLO = 207; // ~"Apollo fifteen"
const SCOTT = 262; // ~"David Scott"
const NOAIR = 312; // ~"almost no air"
const RULER = 358;
const M_REL = 366; // ~"let go"
const FALL = AHA_FRAMES - M_REL + HIT; // lands on the reveal word
const fallAt = (g: number) => clamp01((g - M_REL) / FALL); // g = frame in aha coordinates

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 10);
  const cut = ease(f, CUT, 12);
  // Earth camera: zoom on the feather (L1)
  const z = kf(f, [[124, 1], [140, 2.2]]);
  const u = (z - 1) / 1.2;
  const fe = featherAt(f);
  const cx = PX0 + PW / 2;
  const cy = PY0 + PH / 2 - 40;
  const fx = cx + (fe.x - cx) * u;
  const fy = cy + (fe.y + FEA_H / 2 - cy) * u;
  const arrowsO = ease(f, 134, 8) * (1 - cut);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateY(${(1 - inP) * 60}px)` }}>
        {cut < 1 && (
          <Panel dx={-cut * PW}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${cx - fx * z}px, ${cy - fy * z}px) scale(${z})` }}>
              <EarthWorld f={f} />
            </div>
          </Panel>
        )}
        {cut > 0 && (
          <Panel dx={(1 - cut) * PW}>
            <MoonWorld s={{ fall: fallAt(f), ruler: ease(f, RULER, 10), landed: false, dust: -1 }} />
          </Panel>
        )}
      </div>
      {/* Earth labels */}
      <Pill x={90} y={320} p={pop(f, 4) * (1 - cut)} bg={C.primary}>On Earth</Pill>
      <Pill x={E_HAM_X + 70} y={GROUND - 120} p={(f >= E_HAM_LAND ? pop(f, E_HAM_LAND) : 0) * (1 - ease(f, 118, 6))} bg={STEEL} size={56}>thud!</Pill>
      <Pill x={fe.x - 60} y={fe.y + 40} origin="100% 50%" p={(f >= 66 ? pop(f, 66) : 0) * (1 - ease(f, 118, 6))} bg={C.violet} size={56}>drifts slowly…</Pill>
      {arrowsO > 0.01 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: arrowsO }}>
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
            {[-120, 0, 120].map((dx, k) => {
              const t = ((f + k * 7) % 24) / 24;
              const y = cy + 330 - 50 * t;
              return (
                <g key={k} stroke={C.blue} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.4 + 0.6 * Math.sin(t * Math.PI)}>
                  <path d={`M${cx + dx} ${y + 90} L${cx + dx} ${y}`} />
                  <path d={`M${cx + dx - 22} ${y + 22} L${cx + dx} ${y} L${cx + dx + 22} ${y + 22}`} />
                </g>
              );
            })}
          </svg>
          <div style={{ position: 'absolute', left: cx - 300, width: 600, top: 1180, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${pop(f, 138)})`, background: C.blue, color: '#fff', borderRadius: 24, padding: '4px 30px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>air pushes back</div>
          </div>
        </div>
      )}
      {/* Moon labels */}
      <Pill x={90} y={320} p={f >= APOLLO ? pop(f, APOLLO) : 0} bg={C.amber} size={56}>Apollo 15 · 1971</Pill>
      {f >= SCOTT && <div style={{ position: 'absolute', left: 96, top: 410, fontSize: 46, fontWeight: 800, color: '#fff', opacity: ease(f, SCOTT, 8) }}>astronaut David Scott</div>}
      <Pill x={430} y={520} p={f >= NOAIR ? pop(f, NOAIR) : 0} bg={C.violet} size={60}>almost no air</Pill>
      <Pill x={96} y={480} p={f >= M_REL ? ease(f, M_REL, 8) : 0} bg="#3a4466" size={40}>slow motion</Pill>
      <div style={{ position: 'absolute', left: 96, top: 1250, fontSize: 30, fontWeight: 800, color: '#fff', opacity: 0.85 * ease(f, CUT + 8, 10) }}>simplified drawing</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={4} src={SFX.click} volume={0.25} />
      <Sfx at={E_REL} src={SFX.click} volume={0.22} />
      <Sfx at={E_HAM_LAND} src={SFX.click} volume={0.35} />
      <Sfx at={66} src={SFX.click} volume={0.25} />
      <Sfx at={124} src={SFX.whoosh} volume={0.25} />
      <Sfx at={138} src={SFX.click} volume={0.28} />
      <Sfx at={CUT} src={SFX.whoosh} volume={0.28} />
      <Sfx at={APOLLO} src={SFX.click} volume={0.28} />
      <Sfx at={SCOTT} src={SFX.click} volume={0.22} />
      <Sfx at={NOAIR} src={SFX.click} volume={0.28} />
      <Sfx at={RULER} src={SFX.click} volume={0.22} />
      <Sfx at={M_REL} src={SFX.whoosh} volume={0.2} />
      <Sfx at={scene.frames - 31 + HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal: both land on "same", then Galileo ----------
const Scroll: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ position: 'absolute', left: 140, top: 560, width: 760, height: 430, opacity: Math.min(1, p), transform: `scale(${0.85 + 0.15 * p})` }}>
    <svg width="760" height="430" viewBox="0 0 760 430" style={{ position: 'absolute', inset: 0 }}>
      <rect x="40" y="30" width="680" height="370" rx="18" fill="#fbf0d4" stroke="#d9b779" strokeWidth="6" />
      <rect x="10" y="14" width="740" height="40" rx="20" fill="#e9cf96" stroke="#d9b779" strokeWidth="6" />
      <rect x="10" y="376" width="740" height="40" rx="20" fill="#e9cf96" stroke="#d9b779" strokeWidth="6" />
      {/* quill */}
      <path d="M690 80 C640 120 600 190 590 250 C620 200 660 140 700 96 Z" fill="#fff" stroke={C.violet} strokeWidth="4" />
      <path d="M700 84 L582 262" stroke={C.violet} strokeWidth="5" strokeLinecap="round" />
    </svg>
    <div style={{ position: 'absolute', left: 70, top: 92, fontSize: 92, fontWeight: 900, color: '#7a5320' }}>Galileo</div>
    <div style={{ position: 'absolute', left: 70, top: 222, fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.12 }}>hundreds of years<br />earlier</div>
  </div>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = f + AHA_FRAMES; // aha coordinates for the fall
  const chime = at(scene, 0, 0.3); // end of "They landed at the same time!" (1.72 s of 5.7 s)
  const why = at(scene, 0, 0.53); // ~"gravity speeds up"
  const gal = at(scene, 1, 0);
  const galP = f >= gal ? pop(f, gal) : 0;
  const dim = ease(f, gal, 10);
  return (
    <>
      <Panel>
        <MoonWorld s={{ fall: fallAt(g), ruler: 1, landed: f >= HIT, dust: f >= HIT ? f - HIT : -1 }} />
      </Panel>
      <Pill x={90} y={320} p={1} bg={C.amber} size={56}>Apollo 15 · 1971</Pill>
      <div style={{ position: 'absolute', left: 96, top: 410, fontSize: 46, fontWeight: 800, color: '#fff', opacity: fadeTo(f, HIT - 8, 0, 8) }}>astronaut David Scott</div>
      <Pill x={430} y={520} p={fadeTo(f, HIT - 10, 0, 8)} bg={C.violet} size={60}>almost no air</Pill>
      <Pill x={96} y={480} p={fadeTo(f, HIT, 0, 8)} bg="#3a4466" size={40}>slow motion</Pill>
      <div style={{ position: 'absolute', left: 96, top: 1250, fontSize: 30, fontWeight: 800, color: '#fff', opacity: 0.85 }}>simplified drawing</div>
      {dim > 0.01 && <div style={{ position: 'absolute', left: PX0, top: PY0, width: PW, height: PH, borderRadius: 40, background: 'rgba(14,19,48,0.55)', opacity: dim }} />}
      {f >= HIT + 3 && (
        <div style={{ position: 'absolute', left: (M_HAM_X + M_FEA_X) / 2 - 46, top: 880, width: 92, height: 92, borderRadius: 46, background: C.green, color: '#fff', fontSize: 78, fontWeight: 900, lineHeight: '86px', textAlign: 'center', transform: `scale(${pop(f, HIT + 3)})`, boxShadow: '0 8px 22px rgba(0,0,0,0.25)' }}>=</div>
      )}
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 340, top: 420, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={580} h={130} drawH={84} font={64} check />
        </div>
      )}
      {f >= why && (
        <div style={{ position: 'absolute', left: 360, top: 580, transform: `scale(${pop(f, why)})`, transformOrigin: '0% 0%', opacity: 1 - dim, background: '#fff', color: C.ink, borderRadius: 26, padding: '8px 28px', fontSize: 56, fontWeight: 900, lineHeight: 1.12, boxShadow: '0 8px 22px rgba(0,0,0,0.25)' }}>
          gravity speeds them<br />up <span style={{ color: C.blue }}>the same</span>
        </div>
      )}
      {galP > 0.01 && <Scroll p={galP} />}
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={HIT + 3} src={SFX.click} volume={0.3} />
      <Sfx at={why} src={SFX.click} volume={0.28} />
      <Sfx at={gal} src={SFX.whoosh} volume={0.25} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={650} y={500} start={chime} seed={16} />
    </>
  );
};

// ---------- bonus: Earth vs Moon gravity ----------
const BAR_H = 440;

const Globe: React.FC<{ moon: boolean; h: number }> = ({ moon, h }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    {moon ? (
      <>
        <circle cx="50" cy="50" r="44" fill="#b9bec7" />
        <circle cx="34" cy="38" r="10" fill="#9aa0ab" /><circle cx="62" cy="62" r="13" fill="#9aa0ab" /><circle cx="66" cy="30" r="6" fill="#9aa0ab" />
      </>
    ) : (
      <>
        <circle cx="50" cy="50" r="44" fill={C.blue} />
        <path d="M24 30 C40 18 56 32 46 46 C38 58 20 50 24 30 Z" fill="#5cc26a" />
        <path d="M58 58 C74 50 86 62 76 78 C66 88 52 74 58 58 Z" fill="#5cc26a" />
      </>
    )}
  </svg>
);

const GravCard: React.FC<{ x: number; p: number; moon: boolean; level: number; seg?: number; tag?: number; label?: number }> = ({ x, p, moon, level, seg = 0, tag = 0, label = 0 }) => {
  const col = moon ? STEEL : C.blue;
  return (
    <div style={{ position: 'absolute', left: x, top: 470, width: 390, height: 820, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${col}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', opacity: Math.min(1, p), transform: `scale(${0.85 + 0.15 * p})` }}>
      <div style={{ position: 'absolute', left: 30, top: 26, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Globe moon={moon} h={110} />
        <div style={{ fontSize: 64, fontWeight: 900, color: col }}>{moon ? 'Moon' : 'Earth'}</div>
      </div>
      {/* bar track */}
      <div style={{ position: 'absolute', left: 125, top: 340, width: 140, height: BAR_H, borderRadius: 20, background: '#eef0f5' }} />
      <div style={{ position: 'absolute', left: 125, top: 340 + BAR_H * (1 - level), width: 140, height: BAR_H * level, borderRadius: 20, background: col }} />
      {seg > 0.01 && Array.from({ length: 5 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: 125, top: 340 + BAR_H * ((k + 1) / 6) - 3, width: 140, height: 6, background: '#fff', opacity: seg }} />
      ))}
      {label > 0.01 && (
        <div style={{ position: 'absolute', left: 0, width: 378, top: 340 + BAR_H * (1 - level) - 120, textAlign: 'center', fontSize: 84, fontWeight: 900, color: STEEL, transform: `scale(${label})` }}>≈ 1/6</div>
      )}
      {tag > 0.01 && (
        <div style={{ position: 'absolute', left: 0, width: 378, top: 160, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${tag})`, background: C.violet, color: '#fff', borderRadius: 20, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>slow fall</div>
        </div>
      )}
    </div>
  );
};

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 12);
  const moonIn = 8;
  const slow = 24; // ~"both fell slowly"
  const earthIn = 55; // ~"because gravity"
  const sixth = 112; // ~"one sixth"
  const segs = 132; // ~"of Earth's"
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 240}px)` }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, textAlign: 'center', fontSize: 58, fontWeight: 900, color: C.ink }}>Pull of gravity</div>
      <GravCard x={530} p={pop(f, moonIn)} moon level={ease(f, sixth, 14) / 6} tag={f >= slow ? pop(f, slow) : 0} label={f >= sixth + 6 ? pop(f, sixth + 6) : 0} />
      <GravCard x={80} p={f >= earthIn ? pop(f, earthIn) : 0} moon={false} level={ease(f, earthIn + 4, 18)} seg={ease(f, segs, 8)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={moonIn} src={SFX.click} volume={0.25} />
      <Sfx at={slow} src={SFX.click} volume={0.25} />
      <Sfx at={earthIn} src={SFX.click} volume={0.28} />
      <Sfx at={sixth + 6} src={SFX.click} volume={0.3} />
      <Sfx at={segs} src={SFX.click} volume={0.25} />
    </div>
  );
};

// End: back to the hook's layout so the replay lands on frame 0 (loop): chips fully there from the first frame,
// easing back to the hook's frame-0 size (0.92) as the share bubble fades out over the last frames.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = ease(f, scene.frames - 12, 10);
  return (
    <>
      <FunChip />
      <Headline />
      <Stack pulse={() => 1 - 0.08 * back} />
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

/** Cover (1080x1920): the question and the three chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={80} y={[620, 870, 1120][i]} w={920} h={220} drawH={150} font={84} />
    ))}
  </AbsoluteFill>
);
