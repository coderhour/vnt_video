// Fun Science short "Hottest surface?" (1080x1920, ~40 s, short-only: no long video).
// Guess-first: the hook shows four equal planet chips (bank order Mercury, Venus, Earth, Mars); `aha` puts the Sun at the
// left edge with Mercury and Venus on an orbit line (distances to scale, sizes not), one big °C thermometer on the right:
// Mercury's day side climbs to 430 °C, distance bars 58 vs 108 million km, zoom on Venus and its thick CO2 blanket
// (sunlight in, heat bouncing inside), then a second (Venus) column climbs past Mercury's mark; `reveal` stops it at
// ≈ 467 °C on the spoken number and melts a lead block (327 °C); `bonus` = Mercury's night side plunging to −180 °C;
// `end` = hook layout (loop). Drawings are ours (flat SVG). Sources: see brief.md (NASA Venus / Mercury facts, NSSDC).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-17-venus-hottest';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const MERC = '#9aa0a8';
const MERC_INK = '#6f7682';
const VENUS = '#f2d27a';
const VENUS_INK = '#c98a00';
const EARTH = C.blue;
const MARS = '#d65a3a';
const NIGHT = '#1f3a7a';
const HEADLINE = 'Hottest surface?';

// ---------- planets (flat SVG, ours) ----------
type Kind = 'mercury' | 'venus' | 'earth' | 'mars';

const Planet: React.FC<{ kind: Kind; d: number; night?: number }> = ({ kind, d, night = 0 }) => (
  <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible' }}>
    <defs>
      <clipPath id={`pl-${kind}`}><circle r="48" /></clipPath>
    </defs>
    {kind === 'mercury' && (
      <g clipPath={`url(#pl-${kind})`}>
        <circle r="48" fill={MERC} />
        <circle cx="-16" cy="-14" r="10" fill="#80868f" />
        <circle cx="18" cy="8" r="13" fill="#80868f" />
        <circle cx="-8" cy="24" r="7" fill="#80868f" />
        <circle cx="22" cy="-24" r="5" fill="#80868f" />
        {night > 0.01 && <rect x="0" y="-50" width="50" height="100" fill={NIGHT} opacity={night * 0.92} />}
      </g>
    )}
    {kind === 'venus' && (
      <g clipPath={`url(#pl-${kind})`}>
        <circle r="48" fill={VENUS} />
        <path d="M-50 -18 C-20 -30 10 -6 50 -20" stroke="#fbe7ae" strokeWidth="9" fill="none" />
        <path d="M-50 10 C-14 -2 14 24 50 8" stroke="#e8bd55" strokeWidth="8" fill="none" />
        <path d="M-50 32 C-20 24 16 42 50 30" stroke="#fbe7ae" strokeWidth="7" fill="none" />
      </g>
    )}
    {kind === 'earth' && (
      <g clipPath={`url(#pl-${kind})`}>
        <circle r="48" fill={EARTH} />
        <path d="M-30 -36 C-12 -40 -2 -26 -10 -14 C-18 -2 -34 -6 -40 -18 Z" fill={C.green} />
        <path d="M6 -8 C22 -14 36 -2 30 14 C24 30 10 36 2 24 C-4 14 -4 0 6 -8 Z" fill={C.green} />
        <path d="M-36 22 C-26 18 -18 28 -24 36 C-30 40 -40 32 -36 22 Z" fill={C.green} />
      </g>
    )}
    {kind === 'mars' && (
      <g clipPath={`url(#pl-${kind})`}>
        <circle r="48" fill={MARS} />
        <path d="M-40 -6 C-20 -16 0 0 20 -8 C30 -12 40 -4 46 0 L46 14 C26 8 6 22 -16 12 C-30 8 -40 12 -46 14 Z" fill="#b8452a" />
        <circle cx="16" cy="-26" r="7" fill="#b8452a" />
        <ellipse cx="0" cy="-44" rx="16" ry="6" fill="#fbe9e2" />
      </g>
    )}
  </svg>
);

const Sun: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block' }}>
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={70 + Math.cos(a) * 52} y1={70 + Math.sin(a) * 52} x2={70 + Math.cos(a) * 67} y2={70 + Math.sin(a) * 67} stroke="#ffb020" strokeWidth="9" strokeLinecap="round" />;
    })}
    <circle cx="70" cy="70" r="43" fill="#ffc933" stroke="#f59f0a" strokeWidth="5" />
  </svg>
);

const Snowflake: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a} 50 50)`} stroke="#2a9fd8" strokeWidth="8" strokeLinecap="round">
        <line x1="50" y1="6" x2="50" y2="94" />
        <line x1="50" y1="20" x2="38" y2="10" /><line x1="50" y1="20" x2="62" y2="10" />
        <line x1="50" y1="80" x2="38" y2="90" /><line x1="50" y1="80" x2="62" y2="90" />
      </g>
    ))}
  </svg>
);

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'mercury', label: 'Mercury', color: MERC_INK },
  { kind: 'venus', label: 'Venus', color: VENUS_INK },
  { kind: 'earth', label: 'Earth', color: EARTH },
  { kind: 'mars', label: 'Mars', color: MARS },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check, row }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 24 : 14, scale: String(scale) }}>
      <Planet kind={c.kind} d={drawH} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [530, 840];
const CW = 400;
const CH = 290;
const DONE = -999;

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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={150} font={64} />}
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

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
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
      <Headline />
      <PushIn frames={1} origin="540px 840px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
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
/** First frame in [a, b) where fn crosses v going the given way. */
const crossing = (fn: (g: number) => number, v: number, a: number, b: number, up = true) => {
  for (let g = a; g < b; g++) if (up ? fn(g) < v && fn(g + 1) >= v : fn(g) > v && fn(g + 1) <= v) return g + 1;
  return -1;
};

// ---------- thermometer (°C, one tube, two lanes: Mercury left, Venus right) ----------
const TCX = 840;
const TUBE_L = 798;
const TUBE_W = 84;
const TUBE_TOP = 360;
const BULB_Y = 1255;
const BULB_R = 58;
const TY = (v: number) => 1200 - (v + 200) * (820 / 720); // -200 °C at y 1200, 520 °C at y 380
const EMPTY = -200;

type ThermoState = { merc: number; venus: number; vO?: number; negO?: number; unitO?: number; markHi?: number; markO?: number; leadO?: number };

const Thermo: React.FC<{ s: ThermoState }> = ({ s }) => {
  const { merc, venus, vO = 1, negO = 0, unitO = 1, markHi = 0, markO = 0, leadO = 0 } = s;
  const lane = (x: number, v: number, color: string, o: number) => (v > EMPTY + 0.5 && o > 0.01 ? <rect x={x} y={TY(v)} width={28} height={1212 - TY(v)} fill={color} opacity={o} /> : null);
  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <rect x={TUBE_L} y={TUBE_TOP} width={TUBE_W} height={BULB_Y - TUBE_TOP} rx={TUBE_W / 2} fill="#fff" stroke="#c9cfdd" strokeWidth="6" />
        {lane(TUBE_L + 10, merc, MERC_INK, 1)}
        {lane(TUBE_L + 46, venus, '#f0a020', vO)}
        <circle cx={TCX} cy={BULB_Y} r={BULB_R} fill="#fff" stroke="#c9cfdd" strokeWidth="6" />
        <rect x={TUBE_L + 10} y={1196} width={28} height={30} fill={MERC_INK} />
        <rect x={TUBE_L + 46} y={1196} width={28} height={30} fill="#f0a020" opacity={vO} />
        <circle cx={TCX - 20} cy={BULB_Y + 8} r={19} fill={MERC} stroke={MERC_INK} strokeWidth="4" />
        <circle cx={TCX + 20} cy={BULB_Y + 8} r={19} fill={VENUS} stroke={VENUS_INK} strokeWidth="4" opacity={vO} />
        {[-200, -100, 0, 100, 200, 300, 400, 500].map((v) => (
          <line key={v} x1={TUBE_L - 14} x2={TUBE_L} y1={TY(v)} y2={TY(v)} stroke="#b8bfcf" strokeWidth="5" opacity={v < 0 ? negO : 1} />
        ))}
        {markO > 0.01 && (
          <line x1={640} x2={TUBE_L + TUBE_W + 8} y1={TY(430)} y2={TY(430)} stroke={markHi > 0.05 ? C.red : MERC_INK} strokeWidth={5 + 4 * markHi} strokeDasharray="14 10" opacity={markO} />
        )}
        {leadO > 0.01 && <line x1={TUBE_L + 40} x2={TUBE_L + TUBE_W + 22} y1={TY(327)} y2={TY(327)} stroke="#5b6472" strokeWidth="6" opacity={leadO} />}
      </svg>
      {[-200, -100, 0, 100, 200, 300, 400, 500].map((v) => (
        <div key={v} style={{ position: 'absolute', left: TUBE_L - 160, width: 140, top: TY(v) - 28, textAlign: 'right', fontSize: 44, fontWeight: 900, color: C.muted, lineHeight: '56px', opacity: v < 0 ? negO : 1 }}>
          {v < 0 ? `−${-v}` : v}
        </div>
      ))}
      <div style={{ position: 'absolute', left: TCX - 80, width: 160, top: TUBE_TOP - 66, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.muted, opacity: unitO }}>°C</div>
      {leadO > 0.01 && <div style={{ position: 'absolute', left: TUBE_L + TUBE_W + 26, top: TY(327) - 26, fontSize: 40, fontWeight: 900, color: '#5b6472', opacity: leadO }}>lead</div>}
    </>
  );
};

/** "Mercury: 430 °C" readout, right edge at x 640 on the 430 line. */
const MercReadout: React.FC<{ p: number; o?: number; hi?: number }> = ({ p, o = 1, hi = 0 }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', right: 1080 - 640, top: TY(430) - 40, opacity: o, transform: `scale(${p * (1 + 0.06 * hi)})`, transformOrigin: '100% 50%', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      <div style={{ background: MERC_INK, color: '#fff', borderRadius: 22, padding: '0 24px', fontSize: 58, fontWeight: 900, lineHeight: '80px', whiteSpace: 'nowrap' }}>Mercury: 430 °C</div>
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 2, marginRight: 8 }}>day side</div>
    </div>
  ) : null;

// ---------- the Sun + orbit diagram (unzoomed coords; distances to scale, sizes not) ----------
const KM = 5.2; // px per million km
const SUN_X = -40;
const ORBIT_Y = 760;
const MX = SUN_X + 58 * KM; // Mercury
const VX = SUN_X + 108 * KM; // Venus
const MR = 30;
const VR = 60;
const ZOOM = 2.2;
const VC = [360, 800] as const; // Venus centre when zoomed
const VRZ = VR * ZOOM; // 132
const BLANKET = 222;

type DiagramState = { zoom: number; mercHi: number; venusHi: number; labelsO: number; night?: number };

const Diagram: React.FC<{ s: DiagramState; f: number }> = ({ s, f }) => {
  const u = s.zoom;
  const z = 1 + (ZOOM - 1) * u;
  const tx = VX + (VC[0] - VX) * u - VX * z;
  const ty = ORBIT_Y + (VC[1] - ORBIT_Y) * u - ORBIT_Y * z;
  const ring = (cx: number, r: number, hi: number) =>
    hi > 0.01 ? <circle cx={cx} cy={ORBIT_Y} r={r + 14 + 3 * Math.sin(f / 5)} fill="none" stroke={C.amber} strokeWidth="7" opacity={hi} /> : null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 270, width: 660, height: 1060, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: -270, width: 1080, height: 1920, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0' }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <line x1={120} x2={680} y1={ORBIT_Y} y2={ORBIT_Y} stroke="#c9cfdd" strokeWidth="5" strokeDasharray="16 12" />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8;
            return <line key={i} x1={SUN_X + Math.cos(a) * 172} y1={ORBIT_Y + Math.sin(a) * 172} x2={SUN_X + Math.cos(a) * 200} y2={ORBIT_Y + Math.sin(a) * 200} stroke="#ffb020" strokeWidth="12" strokeLinecap="round" />;
          })}
          <circle cx={SUN_X} cy={ORBIT_Y} r={160} fill="#ffc933" stroke="#f59f0a" strokeWidth="6" />
          {ring(MX, MR, s.mercHi)}
          {ring(VX, VR, s.venusHi)}
        </svg>
        <div style={{ position: 'absolute', left: MX - MR, top: ORBIT_Y - MR }}><Planet kind="mercury" d={MR * 2} night={s.night} /></div>
        <div style={{ position: 'absolute', left: VX - VR, top: ORBIT_Y - VR }}><Planet kind="venus" d={VR * 2} /></div>
        <div style={{ position: 'absolute', left: MX - 140, width: 280, top: ORBIT_Y + 36, textAlign: 'center', fontSize: 56, fontWeight: 900, color: MERC_INK, opacity: s.labelsO }}>Mercury</div>
        <div style={{ position: 'absolute', left: VX - 140, width: 280, top: ORBIT_Y + 74, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VENUS_INK, opacity: s.labelsO }}>Venus</div>
        <div style={{ position: 'absolute', left: 12, top: ORBIT_Y - 34, fontSize: 50, fontWeight: 900, color: '#b86a00', opacity: s.labelsO }}>Sun</div>
      </div>
    </div>
  );
};

/** Zoomed Venus overlay: the CO2 blanket, sunlight arrows in, heat arrows bouncing inside. Screen coords. */
const Blanket: React.FC<{ f: number; grow: number; sun: number; heat: number; heatBoost?: number }> = ({ f, grow, sun, heat, heatBoost = 0 }) => {
  const [cx, cy] = VC;
  const rOut = VRZ + (BLANKET - VRZ) * grow;
  const rad = (d: number) => (d * Math.PI) / 180;
  const zig = (start: number) =>
    Array.from({ length: 7 }, (_, k) => {
      const r = k % 2 === 0 ? VRZ + 4 : BLANKET - 14;
      const a = rad(start + k * 13);
      return `${k === 0 ? 'M' : 'L'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  const zigs = [-100, -12, 76];
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs>
        <radialGradient id="vh-blanket" cx={cx} cy={cy} r={BLANKET} gradientUnits="userSpaceOnUse">
          <stop offset={VRZ / BLANKET} stopColor="#f7c35a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#f7d98f" stopOpacity="0.35" />
        </radialGradient>
        <marker id="vh-head-sun" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#f59f0a" /></marker>
      </defs>
      {grow > 0.01 && (
        <>
          <circle cx={cx} cy={cy} r={(rOut + VRZ) / 2} fill="none" stroke="url(#vh-blanket)" strokeWidth={rOut - VRZ} />
          <circle cx={cx} cy={cy} r={rOut} fill="none" stroke="#e8b440" strokeWidth="4" strokeDasharray="10 10" opacity={0.8} />
        </>
      )}
      {sun > 0.01 && [-70, 0, 70].map((dy, k) => {
        const x1 = cx - Math.sqrt(VRZ * VRZ - dy * dy) - 6;
        const x0 = 66;
        const p = Math.max(0, Math.min(1, sun * 1.4 - k * 0.2));
        return p > 0.01 && <line key={dy} x1={x0} y1={cy + dy} x2={x0 + (x1 - x0) * p} y2={cy + dy} stroke="#f59f0a" strokeWidth="11" strokeLinecap="round" markerEnd="url(#vh-head-sun)" />;
      })}
      {heat > 0.01 && zigs.map((s0, k) => (
        <g key={s0} opacity={heat}>
          <path d={zig(s0)} stroke={C.red} strokeWidth="6" fill="none" opacity={0.3} strokeLinejoin="round" />
          <path d={zig(s0)} pathLength={1} stroke={C.red} strokeWidth={10 + 3 * heatBoost} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.22 1" strokeDashoffset={-(((f / 40 + k * 0.37) % 1.2) - 0.2)} />
        </g>
      ))}
    </svg>
  );
};

const ScaleNote: React.FC<{ o: number; text: string; x?: number; y?: number }> = ({ o, text, x = 60, y = 1200 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o }}>{text}</div> : null;

// Venus column level, g = frames since the start of `aha` (continues into `reveal`): stops at 467 on reveal frame 34.
const VEN_STOP = 516 + 34;
const venusLevel = (g: number) => {
  if (g < 372) return kf(g, [[330, EMPTY], [366, 100]]);
  if (g < 418) return kf(g, [[372, 100], [410, 280]]);
  if (g < 480) return 280 + (140 * (g - 418)) / 62;
  if (g < VEN_STOP) {
    const t = (g - 480) / (VEN_STOP - 480);
    return 420 + 47 * (1 - (1 - t) * (1 - t));
  }
  return 467;
};
const mercLevel = (f: number) => kf(f, [[59, EMPTY], [99, 430]]);

// Aha timings (frames in the scene; lines at 0 / 137 / 248 / 370, scene 516)
const BAR_M = 146;
const BAR_V = 172;
const ZOOM0 = 252;
const PASS = crossing(venusLevel, 430, 400, 516);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const merc = mercLevel(f);
  const venus = venusLevel(f);
  const inP = ease(f, 0, 12);
  const zoom = ease(f, ZOOM0, 26);
  const cool = at(scene, 1, 0.6);
  const blanket0 = at(scene, 2, 0.3);
  const coLabel = at(scene, 2, 0.52);
  const sunIn = at(scene, 2, 0.62);
  const heatIn = at(scene, 2, 0.8);
  const passHi = PASS > 0 && f >= PASS ? Math.max(0, 1 - (f - PASS) / 24) : 0;
  const mercCross = [0, 100, 200, 300, 400].map((v) => crossing(mercLevel, v, 50, 110));
  const venCross = [0, 100, 200, 300, 400].map((v) => crossing(venusLevel, v, 320, 516));
  const barsO = fadeTo(f, 246, 0, 8);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP }}>
      <Diagram
        f={f}
        s={{
          zoom,
          mercHi: ease(f, 6, 8) * fadeTo(f, 130, 0, 8),
          venusHi: ease(f, 140, 8) * fadeTo(f, ZOOM0, 0, 8),
          labelsO: fadeTo(f, ZOOM0, 0, 8),
        }}
      />
      {f >= ZOOM0 && <Blanket f={f} grow={ease(f, blanket0, 20)} sun={ease(f, sunIn, 22)} heat={ease(f, heatIn, 10)} />}
      <Thermo s={{ merc, venus, vO: 1, markO: ease(f, 99, 8), markHi: passHi }} />
      <MercReadout p={f >= 99 ? pop(f, 99) : 0} hi={passHi} />
      {/* distance bars (to scale): 58 vs 108 million km */}
      {f >= BAR_M && (
        <div style={{ opacity: barsO }}>
          <div style={{ position: 'absolute', left: 60, top: 967, width: 54, height: 54 }}><Sun h={54} /></div>
          <div style={{ position: 'absolute', left: 124, top: 985, width: 58 * KM * ease(f, BAR_M, 14), height: 22, borderRadius: 11, background: MERC_INK }} />
          <div style={{ position: 'absolute', left: 124, top: 905, fontSize: 56, fontWeight: 900, color: MERC_INK, opacity: ease(f, BAR_M + 8, 8), whiteSpace: 'nowrap' }}>58 million km</div>
          {f >= BAR_V && (
            <>
              <div style={{ position: 'absolute', left: 60, top: 1107, width: 54, height: 54 }}><Sun h={54} /></div>
              <div style={{ position: 'absolute', left: 124, top: 1125, width: 108 * KM * ease(f, BAR_V, 18), height: 22, borderRadius: 11, background: VENUS_INK }} />
              <div style={{ position: 'absolute', left: 124, top: 1045, fontSize: 56, fontWeight: 900, color: VENUS_INK, opacity: ease(f, BAR_V + 10, 8), whiteSpace: 'nowrap' }}>108 million km</div>
            </>
          )}
        </div>
      )}
      {f >= cool && (
        <div style={{ position: 'absolute', left: VX - 130, width: 260, top: 590, display: 'flex', justifyContent: 'center', opacity: fadeTo(f, ZOOM0 - 4, 0, 8) }}>
          <div style={{ transform: `scale(${pop(f, cool)}) rotate(-4deg)`, background: '#2a9fd8', color: '#fff', borderRadius: 22, padding: '0 24px', fontSize: 58, fontWeight: 900, lineHeight: '80px' }}>cooler?</div>
        </div>
      )}
      {f >= coLabel && (
        <div style={{ position: 'absolute', left: VC[0] - 300, width: 600, top: 1042, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, coLabel)})`, background: '#fff3d6', border: `5px solid ${VENUS_INK}`, color: '#9a6400', borderRadius: 22, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '80px', whiteSpace: 'nowrap' }}>thick CO₂ air</div>
        </div>
      )}
      <ScaleNote o={ease(f, 4, 10) * fadeTo(f, ZOOM0, 0, 8)} text="Distances to scale · planet sizes not to scale" />
      <ScaleNote o={ease(f, blanket0, 10)} text="simplified drawing" y={540} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={6} src={SFX.click} volume={0.25} />
      {mercCross.map((g, k) => g > 0 && <Sfx key={`m${k}`} at={g} src={SFX.click} volume={0.2} />)}
      <Sfx at={99} src={SFX.click} volume={0.3} />
      <Sfx at={BAR_M - 4} src={SFX.whoosh} volume={0.25} />
      <Sfx at={BAR_V} src={SFX.click} volume={0.25} />
      <Sfx at={cool} src={SFX.click} volume={0.3} />
      <Sfx at={ZOOM0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={blanket0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={coLabel} src={SFX.click} volume={0.28} />
      <Sfx at={sunIn} src={SFX.click} volume={0.22} />
      {venCross.map((g, k) => g > 0 && <Sfx key={`v${k}`} at={g} src={SFX.click} volume={0.25} />)}
      {PASS > 0 && <Sfx at={PASS} src={SFX.click} volume={0.32} />}
      <Sfx at={scene.frames - 29} src={SFX.riser} volume={0.3} />
    </div>
  );
};

// ---------- reveal ----------
const LeadBlock: React.FC<{ melt: number; o: number }> = ({ melt, o }) => {
  const h = 90 * (1 - melt);
  const pw = 120 + 120 * melt;
  return (
    <svg width="280" height="140" viewBox="0 0 280 140" style={{ position: 'absolute', left: 60, top: 1170, opacity: o, overflow: 'visible' }}>
      <ellipse cx={130} cy={118} rx={pw / 2} ry={8 + 10 * melt} fill="#7c8594" />
      {h > 2 && <path d={`M${70 + 10 * melt} ${118 - h} H${190 - 10 * melt} V118 H${70 + 10 * melt} Z`} fill="#8d96a5" />}
      {h > 2 && <rect x={70 + 10 * melt} y={118 - h} width={120 - 20 * melt} height={Math.min(12, h)} fill="#aab3bf" />}
      {melt > 0.15 && [0, 1, 2].map((k) => (
        <path key={k} d={`M${100 + k * 30} ${108 - h - 6} q -8 -16 0 -30 q 8 -14 0 -28`} stroke={C.red} strokeWidth="6" fill="none" strokeLinecap="round" opacity={0.6 * Math.min(1, (melt - 0.15) * 3)} />
      ))}
    </svg>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 2; // "Venus!" is word 0
  const stop = VEN_STOP - 516; // 34: column stops at 467 (~"sixty-seven")
  const lead0 = at(scene, 0, 0.62); // ~"hot enough to melt lead"
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1, 0);
  const gh = at(scene, 1, 0.48); // ~"a runaway greenhouse effect"
  const leadO = ease(f, lead0, 8) * fadeTo(f, l1, 0, 10);
  return (
    <>
      <Diagram f={f} s={{ zoom: 1, mercHi: 0, venusHi: 0, labelsO: 0 }} />
      <Blanket f={f + 516} grow={1} sun={1} heat={1} heatBoost={ease(f, l1 + 10, 12)} />
      <Thermo s={{ merc: 430, venus: venusLevel(516 + f), markO: 1, unitO: fadeTo(f, stop - 4, 0, 6), leadO: ease(f, lead0 + 6, 10) }} />
      <MercReadout p={1} />
      <ScaleNote o={1} text="simplified drawing" y={540} />
      {f >= stop && (
        <>
          <div style={{ position: 'absolute', left: TCX + 18, top: 364, width: 6, height: TY(467) - 364, background: '#f0a020', opacity: ease(f, stop, 6) }} />
          <div style={{ position: 'absolute', left: TCX - 170, width: 340, top: 280, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${pop(f, stop)})`, background: '#f0a020', color: '#fff', borderRadius: 24, padding: '0 26px', fontSize: 64, fontWeight: 900, lineHeight: '86px', whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(240,160,32,0.35)' }}>≈ 467 °C</div>
          </div>
        </>
      )}
      {f >= hit && (
        <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={1} x={0} y={0} w={380} h={130} drawH={86} font={68} check row />
        </div>
      )}
      {/* thick CO2 air label -> runaway greenhouse effect */}
      <div style={{ position: 'absolute', left: VC[0] - 300, width: 600, top: 1042, display: 'flex', justifyContent: 'center', opacity: fadeTo(f, gh - 6, 0, 6) }}>
        <div style={{ background: '#fff3d6', border: `5px solid ${VENUS_INK}`, color: '#9a6400', borderRadius: 22, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '80px', whiteSpace: 'nowrap' }}>thick CO₂ air</div>
      </div>
      {f >= gh && (
        <div style={{ position: 'absolute', left: VC[0] - 300, width: 600, top: 1036, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, gh)})`, background: C.red, color: '#fff', borderRadius: 26, padding: '8px 30px', fontSize: 58, fontWeight: 900, lineHeight: '70px', textAlign: 'center', boxShadow: '0 10px 26px rgba(239,67,67,0.3)' }}>runaway<br />greenhouse effect</div>
        </div>
      )}
      {leadO > 0.01 && (
        <>
          <LeadBlock melt={ease(f, lead0 + 4, 34)} o={leadO} />
          <div style={{ position: 'absolute', left: 350, top: 1172, opacity: leadO, transform: `scale(${f >= lead0 + 6 ? pop(f, lead0 + 6) : 0})`, transformOrigin: '0% 50%', background: '#5b6472', color: '#fff', borderRadius: 22, padding: '4px 24px', fontSize: 56, fontWeight: 900, lineHeight: '64px' }}>lead melts<br />at 327 °C</div>
        </>
      )}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      <Sfx at={stop} src={SFX.click} volume={0.32} />
      <Sfx at={lead0 + 6} src={SFX.click} volume={0.28} />
      <Sfx at={gh} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={250} y={345} start={chime} seed={17} />
    </>
  );
};

// ---------- bonus: Mercury's night side, −180 °C ----------
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, 0, 0, 10);
  const inP = ease(f, 4, 14);
  const night = at(scene, 0, 0.2); // ~"at night"
  const drop0 = at(scene, 0, 0.38); // ~"drops"
  const land = at(scene, 0, 0.62); // ~"minus one hundred eighty"
  const merc = kf(f, [[drop0, 430], [land, -180]]);
  const crosses = [300, 200, 100, 0, -100].map((v) => crossing((g) => kf(g, [[drop0, 430], [land, -180]]), v, drop0 - 1, land + 1, false));
  const nightP = ease(f, night, 14);
  const MC = [330, 770] as const;
  const MD = 360;
  return (
    <>
      {out > 0.01 && (
        <div style={{ opacity: out }}>
          <Diagram f={f} s={{ zoom: 1, mercHi: 0, venusHi: 0, labelsO: 0 }} />
          <Blanket f={f + 777} grow={1} sun={1} heat={1} />
        </div>
      )}
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * -160}px)` }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8;
            return <line key={i} x1={-60 + Math.cos(a) * 132} y1={MC[1] + Math.sin(a) * 132} x2={-60 + Math.cos(a) * 156} y2={MC[1] + Math.sin(a) * 156} stroke="#ffb020" strokeWidth="11" strokeLinecap="round" />;
          })}
          <circle cx={-60} cy={MC[1]} r={122} fill="#ffc933" stroke="#f59f0a" strokeWidth="6" />
        </svg>
        <div style={{ position: 'absolute', left: MC[0] - MD / 2, top: MC[1] - MD / 2 }}><Planet kind="mercury" d={MD} night={nightP} /></div>
        <div style={{ position: 'absolute', left: MC[0] - 250, width: 230, top: MC[1] + MD / 2 + 14, textAlign: 'center', fontSize: 50, fontWeight: 900, color: MERC_INK }}>day</div>
        <div style={{ position: 'absolute', left: MC[0] + 20, width: 230, top: MC[1] + MD / 2 + 14, textAlign: 'center', fontSize: 50, fontWeight: 900, color: NIGHT, opacity: nightP }}>night</div>
        <div style={{ position: 'absolute', left: 60, top: 280, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <Thermo s={{ merc, venus: 467, vO: out, markO: 1, unitO: ease(f, 6, 10), negO: ease(f, drop0 - 20, 12) }} />
      <MercReadout p={1} />
      {f >= land && (
        <div style={{ position: 'absolute', right: 1080 - (TUBE_L - 170), top: TY(-180) - 46, transform: `scale(${pop(f, land)})`, transformOrigin: '100% 50%', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Snowflake h={84} />
          <div style={{ background: NIGHT, color: '#fff', borderRadius: 22, padding: '0 24px', fontSize: 62, fontWeight: 900, lineHeight: '86px', whiteSpace: 'nowrap' }}>−180 °C</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={night} src={SFX.whoosh} volume={0.2} />
      {crosses.map((g, k) => g > 0 && <Sfx key={k} at={g} src={SFX.click} volume={0.22} />)}
      <Sfx at={land} src={SFX.click} volume={0.32} />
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

/** Cover (1080x1920): the question and the four planet chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[600, 1000][Math.floor(i / 2)]} w={450} h={370} drawH={200} font={76} />
    ))}
  </AbsoluteFill>
);
