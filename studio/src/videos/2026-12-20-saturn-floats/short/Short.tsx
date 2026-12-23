// Fun Science short "Which one floats?" (1080x1920, ~44 s, short-only: no long video).
// Guess-first: the hook shows four equal planet chips (bank order Earth, Mars, Jupiter, Saturn); `aha` = a quick
// "same size, different weight" balance (dense = heavy for its size), then a huge bathtub (not to scale): the waterline
// = water's 1,000 kg/m³, Earth / Mars / Jupiter drop in and sink (readouts 5,514 / 3,934 / 1,326), a blurred mystery
// planet (H, He puffs, no number) hovers; `reveal` turns it into Saturn, which floats (≈ 687 kg/m³ < 1,000), then the
// NASA bathtub quote; `bonus` = Saturn next to 95 Earth-mass dots; `end` = hook layout (loop).
// Drawings are ours (flat SVG). Sources: see brief.md (NASA Saturn facts, NSSDC fact sheets).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-saturn-floats';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const EARTH = C.blue;
const MARS = '#d65a3a';
const JUP = '#d9a66b';
const JUP_INK = '#a8692a';
const SAT = '#ecd697';
const SAT_INK = '#b08a1e';
const RING = '#c9a54e';
const WATER = '#7cc4f0';
const WATER_TOP = '#a9dbf7';
const WATER_INK = '#1f7fc0';
const NAVY = '#1f3a7a';
const HEADLINE = 'Which one floats?';

// ---------- planets (flat SVG, ours; every disc the same size, Saturn's rings stick out) ----------
type Kind = 'earth' | 'mars' | 'jupiter' | 'saturn' | 'mystery';

const Planet: React.FC<{ kind: Kind; d: number; uid?: string }> = ({ kind, d, uid = '' }) => {
  const id = `sf-${kind}${uid}`;
  return (
    <svg width={d} height={d} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <clipPath id={`${id}-c`}><circle r="48" /></clipPath>
        <clipPath id={`${id}-front`}><rect x="-120" y="0" width="240" height="60" /></clipPath>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      {kind === 'earth' && (
        <g clipPath={`url(#${id}-c)`}>
          <circle r="48" fill={EARTH} />
          <path d="M-30 -36 C-12 -40 -2 -26 -10 -14 C-18 -2 -34 -6 -40 -18 Z" fill={C.green} />
          <path d="M6 -8 C22 -14 36 -2 30 14 C24 30 10 36 2 24 C-4 14 -4 0 6 -8 Z" fill={C.green} />
          <path d="M-36 22 C-26 18 -18 28 -24 36 C-30 40 -40 32 -36 22 Z" fill={C.green} />
        </g>
      )}
      {kind === 'mars' && (
        <g clipPath={`url(#${id}-c)`}>
          <circle r="48" fill={MARS} />
          <path d="M-40 -6 C-20 -16 0 0 20 -8 C30 -12 40 -4 46 0 L46 14 C26 8 6 22 -16 12 C-30 8 -40 12 -46 14 Z" fill="#b8452a" />
          <circle cx="16" cy="-26" r="7" fill="#b8452a" />
          <ellipse cx="0" cy="-44" rx="16" ry="6" fill="#fbe9e2" />
        </g>
      )}
      {kind === 'jupiter' && (
        <g clipPath={`url(#${id}-c)`}>
          <circle r="48" fill={JUP} />
          <rect x="-50" y="-34" width="100" height="9" fill="#f1d3ab" />
          <rect x="-50" y="-16" width="100" height="11" fill="#b9773d" />
          <rect x="-50" y="4" width="100" height="9" fill="#f1d3ab" />
          <rect x="-50" y="20" width="100" height="10" fill="#b9773d" />
          <ellipse cx="16" cy="25" rx="11" ry="6" fill="#c2452a" />
        </g>
      )}
      {kind === 'saturn' && (
        <g transform="rotate(-16)">
          <ellipse rx="92" ry="22" fill="none" stroke={RING} strokeWidth="9" />
          <ellipse rx="76" ry="16" fill="none" stroke="#e6c97a" strokeWidth="5" />
          <g clipPath={`url(#${id}-c)`}>
            <circle r="48" fill={SAT} />
            <rect x="-50" y="-30" width="100" height="8" fill="#f6e7b8" />
            <rect x="-50" y="-12" width="100" height="9" fill="#dcc07a" />
            <rect x="-50" y="10" width="100" height="8" fill="#f6e7b8" />
            <rect x="-50" y="26" width="100" height="9" fill="#dcc07a" />
          </g>
          <g clipPath={`url(#${id}-front)`}>
            <ellipse rx="92" ry="22" fill="none" stroke={RING} strokeWidth="9" />
            <ellipse rx="76" ry="16" fill="none" stroke="#e6c97a" strokeWidth="5" />
          </g>
        </g>
      )}
      {kind === 'mystery' && (
        <g>
          <circle r="46" fill="#d9dbe6" filter={`url(#${id}-blur)`} />
          <circle r="48" fill="none" stroke="#9aa0b4" strokeWidth="4" strokeDasharray="9 8" />
          <text x="0" y="17" textAnchor="middle" fontSize="50" fontWeight="900" fill="#7d8399" fontFamily={NUNITO}>?</text>
        </g>
      )}
    </svg>
  );
};

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'earth', label: 'Earth', color: EARTH },
  { kind: 'mars', label: 'Mars', color: MARS },
  { kind: 'jupiter', label: 'Jupiter', color: JUP_INK },
  { kind: 'saturn', label: 'Saturn', color: SAT_INK },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean; row?: boolean; uid?: string }> = ({ i, x, y, w, h, scale = 1, drawH, font, check, row, uid = '' }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 24 : 14, scale: String(scale) }}>
      <Planet kind={c.kind} d={drawH} uid={`chip${i}${uid}`} />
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
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

const Note: React.FC<{ o: number; text: string; x?: number; y?: number }> = ({ o, text, x = 64, y = 594 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: '#5d7590', opacity: o }}>{text}</div> : null;

// ---------- the bathtub (not to scale) ----------
const TUB_L = 60;
const TUB_R = 920;
const RIM_Y = 660;
const WL = 880; // waterline
const TUB_B = 1312;
const PD = 170; // planet disc size in the tub
const REST = TUB_B - 16 - PD / 2; // resting centre on the bottom

const Tub: React.FC<{ glow: number; f: number }> = ({ glow, f }) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <clipPath id="sf-tub-in"><path d={`M${TUB_L + 14} ${RIM_Y} H${TUB_R - 14} V${TUB_B - 90} Q${TUB_R - 14} ${TUB_B - 14} ${TUB_R - 90} ${TUB_B - 14} H${TUB_L + 90} Q${TUB_L + 14} ${TUB_B - 14} ${TUB_L + 14} ${TUB_B - 90} Z`} /></clipPath>
    </defs>
    <path d={`M${TUB_L} ${RIM_Y} H${TUB_R} V${TUB_B - 96} Q${TUB_R} ${TUB_B} ${TUB_R - 96} ${TUB_B} H${TUB_L + 96} Q${TUB_L} ${TUB_B} ${TUB_L} ${TUB_B - 96} Z`} fill="#ffffff" stroke="#c9cfdd" strokeWidth="6" />
    <g clipPath="url(#sf-tub-in)">
      <rect x={TUB_L} y={RIM_Y} width={TUB_R - TUB_L} height={WL - RIM_Y} fill="#eef3fa" />
      <rect x={TUB_L} y={WL} width={TUB_R - TUB_L} height={TUB_B - WL} fill={WATER} />
      <path d={Array.from({ length: 18 }, (_, k) => { const x = TUB_L + k * 52; return `${k === 0 ? 'M' : 'L'}${x} ${WL + 5 * Math.sin(k * 1.3 + f / 9)}`; }).join(' ') + ` L${TUB_R} ${WL + 30} L${TUB_L} ${WL + 30} Z`} fill={WATER_TOP} />
    </g>
    {glow > 0.01 && (
      <>
        <line x1={TUB_L + 14} x2={TUB_R - 14} y1={WL} y2={WL} stroke="#ffffff" strokeWidth={18} opacity={glow * 0.8} />
        <line x1={TUB_L + 14} x2={TUB_R - 14} y1={WL} y2={WL} stroke={WATER_INK} strokeWidth={7} strokeDasharray="22 12" opacity={glow} />
      </>
    )}
    <rect x={TUB_L - 22} y={RIM_Y - 26} width={TUB_R - TUB_L + 44} height={30} rx={15} fill="#ffffff" stroke="#c9cfdd" strokeWidth="6" />
  </svg>
);

const Splash: React.FC<{ f: number; hit: number; x: number }> = ({ f, hit, x }) => {
  const t = f - hit;
  if (t < 0 || t > 22) return null;
  const p = t / 22;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <ellipse cx={x} cy={WL} rx={70 + 120 * p} ry={10 + 12 * p} fill="none" stroke="#ffffff" strokeWidth={8} opacity={1 - p} />
      {[-1, -0.55, -0.2, 0.2, 0.55, 1].map((dx, k) => {
        const vx = dx * 140;
        const vy = 150 + (k % 2) * 60;
        return <circle key={k} cx={x + vx * p} cy={WL - 10 - vy * p + 260 * p * p} r={11 - 4 * p} fill={WATER_INK} opacity={1 - p} />;
      })}
    </svg>
  );
};

/** A planet that hovers in the tub's air, drops at `drop`, splashes, and settles on the bottom at `land`. */
const SINK_Y = (f: number, drop: number, land: number) => {
  const hover = RIM_Y + 105;
  if (f < drop) return hover + 6 * Math.sin(f / 7);
  const t = clamp01((f - drop) / (land - drop));
  return hover + (REST - hover) * (1 - (1 - t) * (1 - t));
};

type Sinker = { kind: Kind; x: number; appear: number; ratio: number; drop: number; land: number; name: string; num: string; ratioText: string; color: string };

const SINKERS: Sinker[] = [
  { kind: 'earth', x: 210, appear: 161, ratio: 191, drop: 222, land: 246, name: 'Earth', num: '5,514', ratioText: '5.5× water', color: EARTH },
  { kind: 'mars', x: 410, appear: 264, ratio: 292, drop: 300, land: 318, name: 'Mars', num: '3,934', ratioText: '≈ 4× water', color: MARS },
  { kind: 'jupiter', x: 610, appear: 344, ratio: 371, drop: 368, land: 398, name: 'Jupiter', num: '1,326', ratioText: 'a bit denser than water', color: JUP_INK },
];

const SunkPlanets: React.FC<{ f: number; until?: number }> = ({ f }) => (
  <>
    {SINKERS.map((s) => {
      if (f < s.appear) return null;
      const y = SINK_Y(f, s.drop, s.land);
      const o = ease(f, s.appear, 8);
      return (
        <div key={s.kind}>
          <div style={{ position: 'absolute', left: s.x - PD / 2, top: y - PD / 2, opacity: o, transform: `scale(${f < s.drop ? pop(f, s.appear) : 1})` }}>
            <Planet kind={s.kind} d={PD} uid="tub" />
          </div>
          {f >= s.land && (
            <div style={{ position: 'absolute', left: s.x - 110, width: 220, top: REST - PD / 2 - 82, display: 'flex', justifyContent: 'center' }}>
              <div style={{ transform: `scale(${pop(f, s.land)})`, background: '#ffffff', color: s.color, borderRadius: 18, padding: '0 16px', fontSize: 56, fontWeight: 900, lineHeight: '70px' }}>{s.num}</div>
            </div>
          )}
        </div>
      );
    })}
  </>
);

/** "water: 1,000 kg/m³" chip, top right. */
const WaterChip: React.FC<{ p: number; o?: number }> = ({ p, o = 1 }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', right: 40, top: 292, opacity: o, transform: `scale(${p})`, transformOrigin: '100% 50%', background: WATER_INK, color: '#fff', borderRadius: 24, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>water: 1,000 kg/m³</div>
  ) : null;

/** The current planet's readout, top left (row 2). */
const Readout: React.FC<{ f: number; s: Sinker; o: number }> = ({ f, s, o }) =>
  f >= s.appear && o > 0.01 ? (
    <div style={{ position: 'absolute', left: 60, top: 410, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      <div style={{ transform: `scale(${pop(f, s.appear)})`, transformOrigin: '0% 50%', background: '#ffffff', border: `6px solid ${s.color}`, color: s.color, borderRadius: 24, padding: '0 24px', fontSize: 62, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>{s.name} ≈ {s.num} kg/m³</div>
      {f >= s.ratio && (
        <div style={{ transform: `scale(${pop(f, s.ratio)})`, transformOrigin: '0% 50%', background: s.color, color: '#fff', borderRadius: 22, padding: '0 22px', fontSize: 56, fontWeight: 900, lineHeight: '76px', whiteSpace: 'nowrap' }}>{s.ratioText}</div>
      )}
    </div>
  ) : null;

// ---------- L0: same size, different weight ----------
const Balance: React.FC<{ f: number }> = ({ f }) => {
  const a = -11 * ease(f, 10, 22); // degrees, left side down
  const cx = 540;
  const cy = 820;
  const L = 330;
  const rad = (a * Math.PI) / 180;
  const end = (s: number) => [cx + s * L * Math.cos(rad), cy + s * L * Math.sin(rad)] as const;
  const [lx, ly] = end(-1);
  const [rx, ry] = end(1);
  const B = 210;
  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <path d={`M${cx} ${cy} L${cx - 110} 1150 H${cx + 110} Z`} fill="#c9cfdd" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#8a91a0" strokeWidth="22" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={20} fill="#6c7385" />
      </svg>
      {/* rock: heavy */}
      <div style={{ position: 'absolute', left: lx - B / 2, top: ly - B - 8, width: B, height: B, borderRadius: 18, background: '#7c8594', border: '6px solid #5b6472', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900 }}>rock</div>
      {/* foam: light */}
      <div style={{ position: 'absolute', left: rx - B / 2, top: ry - B - 8, width: B, height: B, borderRadius: 18, background: '#fff6cf', border: '6px solid #e3c65a', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a8861c', fontSize: 56, fontWeight: 900 }}>foam</div>
      {f >= 44 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1180, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, 44)})`, fontSize: 60, fontWeight: 900, color: C.muted }}>same size</div>
        </div>
      )}
    </>
  );
};

// Aha timings (frames in the scene; lines at 0 / 122 / 264 / 454, scene 569)
const DENSE = 66; // ~"heavy it is for its size"
const TUB_IN = 114;
const WATER_AT = 124; // "Water is the line."
const MYST = 456; // "One planet is left"
const GAS = 520; // ~"hydrogen and helium"
const MX = 770; // mystery / Saturn x
const MY = 530; // mystery hover y

const Puffs: React.FC<{ f: number; p: number; x: number; y: number }> = ({ f, p, x, y }) =>
  p > 0.01 ? (
    <>
      {[
        [-100, -50, 'H'],
        [130, -74, 'He'],
        [-92, 96, 'He'],
        [136, 70, 'H'],
      ].map(([dx, dy, t], k) => {
        const q = clamp01(p * 1.6 - k * 0.15);
        return (
          <div key={k} style={{ position: 'absolute', left: x + (dx as number) * (0.7 + 0.3 * q) - 46, top: y + (dy as number) + 4 * Math.sin(f / 8 + k) - 46, width: 92, height: 92, borderRadius: 46, background: 'rgba(123,97,255,0.12)', border: '4px solid rgba(123,97,255,0.45)', opacity: q, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: C.violet }}>{t}</div>
        );
      })}
    </>
  ) : null;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const balO = ease(f, 0, 8) * fadeTo(f, TUB_IN - 6, 0, 8);
  const tubP = ease(f, TUB_IN, 14);
  const glow = ease(f, WATER_AT, 10) * (0.55 + 0.45 * Math.max(0, 1 - (f - WATER_AT) / 40));
  const readO = (i: number) => (i < 2 ? fadeTo(f, SINKERS[i + 1].appear - 4, 0, 6) : fadeTo(f, MYST - 2, 0, 8));
  return (
    <>
      {balO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: balO }}>
          <Balance f={f} />
          {f >= DENSE && (
            <div style={{ position: 'absolute', left: 0, width: 1080, top: 340, display: 'flex', justifyContent: 'center' }}>
              <div style={{ transform: `scale(${pop(f, DENSE)})`, background: C.violet, color: '#fff', borderRadius: 26, padding: '6px 34px', fontSize: 64, fontWeight: 900, lineHeight: '84px', textAlign: 'center', boxShadow: '0 12px 30px rgba(123,97,255,0.3)' }}>dense =<br />heavy for its size</div>
            </div>
          )}
        </div>
      )}
      {f >= TUB_IN && (
        <div style={{ position: 'absolute', inset: 0, opacity: tubP, transform: `translateY(${(1 - tubP) * 120}px)` }}>
          <Tub glow={glow} f={f} />
          <SunkPlanets f={f} />
          {SINKERS.map((s) => <Splash key={s.kind} f={f} hit={s.drop + 2} x={s.x} />)}
          {f >= MYST && (
            <div style={{ position: 'absolute', left: MX - 95, top: MY - 95 + 8 * Math.sin(f / 7), transform: `scale(${pop(f, MYST) * (1 + 0.06 * ease(f, GAS - 6, 18))})` }}>
              <Planet kind="mystery" d={190} uid="aha" />
            </div>
          )}
          <Puffs f={f} p={ease(f, GAS - 6, 18)} x={MX} y={MY} />
          <Note o={ease(f, TUB_IN + 6, 10)} text="not to scale" />
        </div>
      )}
      <WaterChip p={f >= WATER_AT ? pop(f, WATER_AT) : 0} />
      {SINKERS.map((s, i) => <Readout key={s.kind} f={f} s={s} o={readO(i)} />)}
      {f >= GAS && (
        <div style={{ position: 'absolute', left: 60, top: 420, transform: `scale(${pop(f, GAS)})`, transformOrigin: '0% 50%', background: 'rgba(123,97,255,0.12)', border: `5px solid ${C.violet}`, color: C.violet, borderRadius: 24, padding: '4px 26px', fontSize: 58, fontWeight: 900, lineHeight: '72px' }}>light gases:<br />hydrogen, helium</div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={12} src={SFX.click} volume={0.25} />
      <Sfx at={44} src={SFX.click} volume={0.22} />
      <Sfx at={DENSE} src={SFX.click} volume={0.3} />
      <Sfx at={TUB_IN} src={SFX.whoosh} volume={0.28} />
      <Sfx at={WATER_AT} src={SFX.click} volume={0.28} />
      {SINKERS.map((s) => (
        <span key={s.kind}>
          <Sfx at={s.appear} src={SFX.click} volume={0.25} />
          <Sfx at={s.ratio} src={SFX.click} volume={0.25} />
          <Sfx at={s.drop} src={SFX.whoosh} volume={0.28} />
          <Sfx at={s.land} src={SFX.click} volume={0.3} />
        </span>
      ))}
      <Sfx at={MYST} src={SFX.whoosh} volume={0.25} />
      <Sfx at={GAS} src={SFX.click} volume={0.28} />
      <Sfx at={scene.frames - 29} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const HIT = 2; // "Saturn!" is word 0
const FALL = 6;
const SPLASH = 16;
const FLOATY = (f: number) => {
  if (f < FALL) return MY + 8 * Math.sin((f + 569) / 7);
  if (f < SPLASH) {
    const t = (f - FALL) / (SPLASH - FALL);
    return MY + (WL - MY) * t * t;
  }
  const t = f - SPLASH;
  return WL + 34 * Math.sin(t / 4.5) * Math.exp(-t / 16) + 5 * Math.sin(f / 13);
};

const SaturnFloating: React.FC<{ f: number }> = ({ f }) => (
  <>
    {f < HIT + 6 && (
      <div style={{ position: 'absolute', left: MX - 95, top: MY - 95 + 8 * Math.sin((f + 569) / 7), opacity: 1 - ease(f, HIT, 6) }}>
        <Planet kind="mystery" d={190} uid="rev" />
      </div>
    )}
    {f >= HIT && (
      <div style={{ position: 'absolute', left: MX - 95, top: FLOATY(f) - 95, transform: `scale(${pop(f, HIT)})` }}>
        <Planet kind="saturn" d={190} uid="float" />
      </div>
    )}
  </>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = 56; // ~"less dense than water"
  const floats = 98; // ~"so it would float"
  const chime = 110;
  const l1 = scene.lines[1].from; // NASA line
  const topO = fadeTo(f, l1 - 2, 0, 8);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Tub glow={0.55} f={f + 569} />
        <SunkPlanets f={f + 569} />
        <Splash f={f} hit={SPLASH} x={MX} />
        <SaturnFloating f={f} />
        {f >= floats && (
          <div style={{ position: 'absolute', left: MX - 160, width: 320, top: 684, display: 'flex', justifyContent: 'center' }}>
            <div style={{ transform: `scale(${pop(f, floats)}) rotate(-4deg)`, background: C.green, color: '#fff', borderRadius: 22, padding: '0 24px', fontSize: 58, fontWeight: 900, lineHeight: '78px' }}>floats!</div>
          </div>
        )}
        <Note o={1} text="not to scale" />
      </div>
      <div style={{ opacity: topO }}>
        <WaterChip p={1} />
        {f >= HIT && (
          <div style={{ position: 'absolute', left: 60, top: 276, transform: `scale(${pop(f, HIT)})`, transformOrigin: '50% 50%' }}>
            <Chip i={3} x={0} y={0} w={350} h={130} drawH={62} font={64} check row uid="rev" />
          </div>
        )}
        {f >= num && (
          <div style={{ position: 'absolute', left: 60, top: 440, transform: `scale(${pop(f, num)})`, transformOrigin: '0% 50%', background: SAT_INK, color: '#fff', borderRadius: 24, padding: '0 28px', fontSize: 64, fontWeight: 900, lineHeight: '90px', whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(176,138,30,0.35)' }}>≈ 687 kg/m³ &lt; 1,000</div>
        )}
      </div>
      {f >= l1 + 2 && (
        <div style={{ position: 'absolute', left: 50, width: 980, top: 282, transform: `scale(${pop(f, l1 + 2)})`, transformOrigin: '50% 30%', background: '#ffffff', border: `6px solid ${SAT_INK}`, borderRadius: 30, padding: '20px 34px', boxSizing: 'border-box', boxShadow: '0 12px 30px rgba(30,40,80,0.12)' }}>
          <div style={{ fontSize: 58, fontWeight: 900, lineHeight: '70px', color: C.ink }}>“…could float in a bathtub if such a colossal thing existed.”</div>
          <div style={{ fontSize: 52, fontWeight: 900, color: SAT_INK, textAlign: 'right', marginTop: 6 }}>— NASA</div>
        </div>
      )}
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={SPLASH} src={SFX.click} volume={0.32} />
      <Sfx at={num} src={SFX.click} volume={0.3} />
      <Sfx at={floats} src={SFX.click} volume={0.28} />
      <Sfx at={l1 + 2} src={SFX.whoosh} volume={0.25} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={250} y={345} start={chime} seed={20} />
    </>
  );
};

// ---------- bonus: about 95 Earth masses ----------
const DOT = 50;
const CELL = 61;
const COLS = 14;
const GRID_Y = 880;
const DOTS0 = 26;
const DOTS1 = 62;
const dotAt = (k: number) => DOTS0 + ((DOTS1 - DOTS0) * k) / 94;

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const inP = ease(f, 2, 14);
  const big = 66; // ~"ninety-five times the mass of Earth"
  const puffy = 128; // "It's just enormous and puffy!"
  const n = Math.max(0, Math.min(95, Math.floor(((f - DOTS0) / (DOTS1 - DOTS0)) * 94) + 1));
  const satScale = 1 + 0.1 * ease(f, puffy, 14) + 0.02 * Math.sin(f / 9) * ease(f, puffy, 14);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * -160}px)` }}>
        <div style={{ position: 'absolute', left: 60, top: 280, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
        <div style={{ position: 'absolute', left: 290 - 120, top: 560 - 120, transform: `scale(${satScale})` }}>
          <Planet kind="saturn" d={240} uid="bonus" />
        </div>
        <div style={{ position: 'absolute', left: 160, width: 260, top: 700, textAlign: 'center', fontSize: 56, fontWeight: 900, color: SAT_INK }}>Saturn</div>
      </div>
      {f >= DOTS0 - 6 && (
        <div style={{ position: 'absolute', left: 560, top: 420, opacity: ease(f, DOTS0 - 6, 8), display: 'flex', alignItems: 'center', gap: 16 }}>
          <Planet kind="earth" d={DOT} uid="legend" />
          <div style={{ fontSize: 56, fontWeight: 900, color: EARTH, lineHeight: '64px' }}>= 1 Earth's<br />mass</div>
        </div>
      )}
      {Array.from({ length: 95 }, (_, k) => {
        const s = dotAt(k);
        if (f < s) return null;
        const x = 60 + (k % COLS) * CELL + (CELL - DOT) / 2;
        const y = GRID_Y + Math.floor(k / COLS) * CELL + (CELL - DOT) / 2;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, s)})` }}>
            <Planet kind="earth" d={DOT} uid={`d${k}`} />
          </div>
        );
      })}
      {f >= DOTS0 && f < big && (
        <div style={{ position: 'absolute', left: 580, top: 590, fontSize: 72, fontWeight: 900, color: C.muted }}>{n}</div>
      )}
      {f >= big && (
        <div style={{ position: 'absolute', left: 560, top: 574, transform: `scale(${pop(f, big)})`, transformOrigin: '0% 50%', background: SAT_INK, color: '#fff', borderRadius: 24, padding: '6px 28px', fontSize: 60, fontWeight: 900, lineHeight: '76px', whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(176,138,30,0.35)' }}>≈ 95 ×<br />Earth's mass</div>
      )}
      {f >= puffy && (
        <div style={{ position: 'absolute', left: 470, top: 280, transform: `scale(${pop(f, puffy)}) rotate(-4deg)`, transformOrigin: '0% 50%', background: C.green, color: '#fff', borderRadius: 22, padding: '0 24px', fontSize: 58, fontWeight: 900, lineHeight: '78px' }}>huge + puffy</div>
      )}
      <Note o={inP} text="sizes not to scale" x={560} y={790} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      {Array.from({ length: 10 }, (_, k) => <Sfx key={k} at={Math.round(dotAt(k * 10))} src={SFX.click} volume={0.2} />)}
      <Sfx at={big} src={SFX.click} volume={0.32} />
      <Sfx at={puffy} src={SFX.whoosh} volume={0.25} />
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
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[600, 1000][Math.floor(i / 2)]} w={450} h={370} drawH={200} font={76} uid="cover" />
    ))}
  </AbsoluteFill>
);
