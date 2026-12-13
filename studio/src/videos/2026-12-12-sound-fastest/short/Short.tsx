// Fun Science short "Sound race!" (1080x1920, ~35 s, short-only: no long video).
// Guess-first: the hook shows three equal chips (bank order Air, Water, Steel); `aha` gives sound one second in three
// lanes over ONE shared to-scale track (0..6,000 m): air 343 m (a sliver, zoom x4), water 1,480 m (4 air lengths fit),
// then the steel pulse keeps going (slow motion); `reveal` lands it at 5,960 m (≈ 6,000), tiles 17 air lengths (x17) and
// shows a stiff spring chain passing a push; `bonus` compares 0 °C (331 m/s) and 20 °C (343 m/s) air; `end` = hook layout (loop).
// Drawings are ours (flat SVG). Sources: see brief.md (OpenStax University Physics 17.2 Table 17.1, HyperPhysics).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-12-sound-fastest';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const AIR = '#2a9fd8';
const AIR_SOFT = '#d8eefb';
const WATER = C.blue;
const WATER_SOFT = '#dbe7fd';
const STEEL = '#6b7686';
const STEEL_SOFT = '#e6e9ee';
const HEADLINE = 'Sound race!';

// ---------- drawings (flat SVG, ours) ----------
type Kind = 'air' | 'water' | 'steel';

const Drawing: React.FC<{ kind: Kind; h: number }> = ({ kind, h }) => (
  <svg width={h} height={h} viewBox="0 0 140 140" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'air' && (
      <g fill="none" stroke={AIR} strokeWidth="11" strokeLinecap="round">
        <path d="M14 46 H86 C108 46 112 18 92 16 C80 15 74 26 80 34" />
        <path d="M14 74 H112 C134 74 136 104 116 106 C104 107 98 96 104 88" />
        <path d="M30 102 H70" />
      </g>
    )}
    {kind === 'water' && (
      <>
        <path d="M70 10 C70 10 26 64 26 92 C26 116 46 132 70 132 C94 132 114 116 114 92 C114 64 70 10 70 10 Z" fill={WATER} />
        <path d="M48 92 C48 106 56 114 66 116" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.8" />
      </>
    )}
    {kind === 'steel' && (
      <>
        <rect x="14" y="22" width="112" height="22" rx="4" fill={STEEL} />
        <rect x="14" y="96" width="112" height="22" rx="4" fill={STEEL} />
        <rect x="58" y="40" width="24" height="60" fill="#8a94a3" />
        <rect x="14" y="22" width="112" height="7" rx="3" fill="#aab3bf" />
      </>
    )}
  </svg>
);

const Speaker: React.FC<{ color: string; h: number }> = ({ color, h }) => (
  <svg width={h * 0.8} height={h} viewBox="0 0 64 80" style={{ display: 'block' }}>
    <rect x="4" y="26" width="18" height="28" rx="4" fill={color} />
    <path d="M20 28 L50 8 L50 72 L20 52 Z" fill={color} />
  </svg>
);

const Stopwatch: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <rect x="40" y="2" width="20" height="12" rx="4" fill="#fff" />
    <circle cx="50" cy="58" r="38" fill="none" stroke="#fff" strokeWidth="9" />
    <path d="M50 58 L50 34" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
  </svg>
);

// ---------- the three hook chips (bank order, equal) ----------
const CHIPS: { kind: Kind; label: string; color: string; soft: string }[] = [
  { kind: 'air', label: 'Air', color: AIR, soft: AIR_SOFT },
  { kind: 'water', label: 'Water', color: WATER, soft: WATER_SOFT },
  { kind: 'steel', label: 'Steel', color: STEEL, soft: STEEL_SOFT },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', scale: String(scale) }}>
      <div style={{ width: drawH * 1.2, display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
        <Drawing kind={c.kind} h={drawH} />
      </div>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.05 }}>{c.label}</div>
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

const Stack: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: GX, top: GY[i], width: GW, height: GH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={GX} y={GY[i]} w={GW} h={GH} scale={p * pulse(i)} drawH={120} font={72} />}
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

// ---------- the race track (one shared scale, to scale, anchored at the start line) ----------
const TX0 = 160; // start line x (the whole track stays in x 60..920)
const PX = 700 / 6000; // px per metre at zoom 1 (6,000 m = 700 px, ends at x 860)
const X = (m: number, z: number) => TX0 + m * PX * z;
const LANE_Y = [380, 634, 888]; // lane tops
const LANE_H = 230;
const BAND_CY = (i: number) => LANE_Y[i] + 150;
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
const lin = (f: number, a: number, b: number, va: number, vb: number) => (f <= a ? va : f >= b ? vb : va + ((vb - va) * (f - a)) / (b - a));
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

type RaceState = {
  z: number;
  lanes: (i: number) => number; // appear 0..1
  front: [number, number, number]; // metres reached per lane
  running: [boolean, boolean, boolean];
  read: [number, number, number]; // readout opacity
  block4?: (k: number) => number;
  block17?: (k: number) => number;
  tickHi?: (m: number) => number; // highlight of a 1,000 m tick label
  slow?: number; // 'slow motion' tag in the steel lane
};

const READ_TEXT = ['343 m', '1,480 m', '≈ 6,000 m'];

const Pulse: React.FC<{ i: number; m: number; z: number; running: boolean; f: number }> = ({ i, m, z, running, f }) => {
  if (m <= 0) return null;
  const c = CHIPS[i];
  const x1 = X(m, z);
  const cy = BAND_CY(i);
  return (
    <>
      <div style={{ position: 'absolute', left: TX0, top: cy - 30, width: Math.max(0, x1 - TX0), height: 60, borderRadius: '0 30px 30px 0', background: `linear-gradient(to right, ${c.soft}, ${c.color})` }} />
      {running ? (
        <svg width="70" height="105" viewBox="0 0 80 120" style={{ position: 'absolute', left: x1 - 12, top: cy - 52, overflow: 'visible' }}>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${10 + k * 20 + ((f * 2) % 8)} 14 Q${44 + k * 20 + ((f * 2) % 8)} 60 ${10 + k * 20 + ((f * 2) % 8)} 106`} stroke={c.color} strokeWidth="9" fill="none" strokeLinecap="round" opacity={1 - k * 0.3} />
          ))}
        </svg>
      ) : (
        <div style={{ position: 'absolute', left: x1 - 5, top: cy - 46, width: 10, height: 92, borderRadius: 5, background: c.color }} />
      )}
    </>
  );
};

const Race: React.FC<{ s: RaceState }> = ({ s }) => {
  const f = useCurrentFrame();
  const { z } = s;
  const majors = [0, 1000, 2000, 3000, 4000, 5000, 6000];
  const minorO = Math.max(0, Math.min(1, (z - 1.6) / 1.2));
  const minors = Array.from({ length: 60 }, (_, k) => k * 100).filter((m) => m % 1000 !== 0);
  return (
    <div style={{ position: 'absolute', left: 60, top: 280, width: 860, height: 845, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -60, top: -280, width: 1080, height: 1920 }}>
        {/* lanes */}
        {CHIPS.map((c, i) => {
          const p = s.lanes(i);
          if (p <= 0.01) return null;
          return (
            <div key={i} style={{ position: 'absolute', left: 60, top: LANE_Y[i], width: 860, height: LANE_H, borderRadius: 30, background: c.soft, opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
              <div style={{ position: 'absolute', left: 96, top: 8, display: 'flex', alignItems: 'center', gap: 14 }}>
                <Drawing kind={c.kind} h={62} />
                <div style={{ fontSize: 60, fontWeight: 900, color: c.color }}>{c.label}</div>
              </div>
              <div style={{ position: 'absolute', left: 10, top: 150 - 46 }}><Speaker color={c.color} h={92} /></div>
            </div>
          );
        })}
        {/* grid lines + tick labels */}
        {minors.map((m) => {
          const x = X(m, z);
          if (x > 930 || minorO <= 0.01) return null;
          return <div key={m} style={{ position: 'absolute', left: x - 1, top: 360, width: 2, height: 758, background: '#c9cfdd', opacity: 0.55 * minorO }} />;
        })}
        {majors.map((m) => {
          const x = X(m, z);
          if (x > 1100) return null;
          const hi = s.tickHi ? s.tickHi(m) : 0;
          return (
            <div key={m}>
              <div style={{ position: 'absolute', left: x - 2, top: 354, width: 4, height: 764, background: m === 0 ? C.ink : '#b8bfcf', opacity: m === 0 ? 0.8 : 0.7 }} />
              <div style={{ position: 'absolute', left: x - 110, width: 220, top: 302 - hi * 6, textAlign: 'center', fontSize: 40 + hi * 10, fontWeight: 900, color: hi > 0.05 ? STEEL : C.muted, lineHeight: '52px' }}>
                {m % 2000 === 0 || z > 1.5 || hi > 0.05 ? fmt(m) : ''}
              </div>
            </div>
          );
        })}
        {minorO > 0.01 && X(500, z) < 860 && (
          <div style={{ position: 'absolute', left: X(500, z) - 80, width: 160, top: 306, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, opacity: minorO }}>500</div>
        )}
        {/* x4: four air lengths in the water lane */}
        {s.block4 && [0, 1, 2, 3].map((k) => {
          const p = s.block4!(k);
          if (p <= 0.01) return null;
          return <div key={k} style={{ position: 'absolute', left: X(343 * k, z) + 2, top: BAND_CY(1) + 36, width: 343 * PX * z - 4, height: 24, borderRadius: 8, background: AIR, opacity: 0.9, transform: `scaleY(${p})` }} />;
        })}
        {/* x17: seventeen air lengths in the steel lane */}
        {s.block17 && Array.from({ length: 17 }, (_, k) => {
          const p = s.block17!(k);
          if (p <= 0.01) return null;
          return <div key={k} style={{ position: 'absolute', left: X(343 * k, z) + 1.5, top: BAND_CY(2) + 36, width: 343 * PX * z - 3, height: 24, borderRadius: 7, background: AIR, opacity: 0.9, transform: `scaleY(${p})` }} />;
        })}
        {/* pulses */}
        {[0, 1, 2].map((i) => <Pulse key={i} i={i} m={s.front[i]} z={z} running={s.running[i]} f={f} />)}
        {/* readouts */}
        {[0, 1].map((i) => s.read[i] > 0.01 && (
          <div key={i} style={{ position: 'absolute', left: X(s.front[i], z) + 24, top: BAND_CY(i) - 46, opacity: s.read[i], transform: `scale(${0.8 + 0.2 * s.read[i]})`, transformOrigin: '0% 50%', fontSize: 68, fontWeight: 900, color: CHIPS[i].color, lineHeight: '92px', whiteSpace: 'nowrap' }}>{READ_TEXT[i]}</div>
        ))}
        {(s.slow ?? 0) > 0.01 && (
          <div style={{ position: 'absolute', left: 420, top: LANE_Y[2] + 20, opacity: s.slow, background: C.violet, color: '#fff', borderRadius: 20, padding: '0 22px', fontSize: 42, fontWeight: 900, lineHeight: '58px', whiteSpace: 'nowrap' }}>slow motion</div>
        )}
        {s.read[2] > 0.01 && (
          <div style={{ position: 'absolute', right: 1080 - X(s.front[2], z), top: LANE_Y[2] + 8, opacity: s.read[2], transform: `scale(${0.8 + 0.2 * s.read[2]})`, transformOrigin: '100% 50%', background: STEEL, color: '#fff', borderRadius: 22, padding: '0 22px', fontSize: 64, fontWeight: 900, lineHeight: '76px', whiteSpace: 'nowrap' }}>{READ_TEXT[2]}</div>
        )}
      </div>
    </div>
  );
};

const Timer: React.FC<{ t: number; o: number; scale?: number; slow?: number }> = ({ t, o, scale = 1, slow = 0 }) => (
  <div style={{ position: 'absolute', right: 40, top: 205, opacity: o, transform: `scale(${scale})`, transformOrigin: '100% 0%', display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: C.ink, color: '#fff', borderRadius: 28, padding: '6px 30px 6px 20px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <Stopwatch h={56} />
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{t.toFixed(1)} s</span>
      <span style={{ fontSize: 34, color: '#c9cfdd' }}>of 1 s</span>
    </div>
    {slow > 0.01 && <div style={{ opacity: slow, background: C.violet, color: '#fff', borderRadius: 18, padding: '2px 18px', fontSize: 32, fontWeight: 800 }}>slow motion</div>}
  </div>
);

const ToScale: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 60, top: 1128, fontSize: 34, fontWeight: 800, color: C.muted, opacity: o }}>
    Track to scale, in meters · air and water at 20 °C
  </div>
);

// Aha timings (frames in the scene; lines at 0 / 82 / 170 / 313, scene 424)
const AIR0 = 104; // air run (1 s = 30 frames)
const WAT0 = 190;
const ST0 = 318; // steel run, slow motion: 1 s = 131 frames, lands on reveal frame 25
const ST_FR = 131;
const B4 = (k: number) => 252 + 6 * k; // four air lengths (~"More than four times")

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = kf(f, [[0, 1], [84, 1], [100, 4], [142, 4], [166, 1]]);
  const air = lin(f, AIR0, AIR0 + 30, 0, 343);
  const water = lin(f, WAT0, WAT0 + 30, 0, 1480);
  const steel = lin(f, ST0, ST0 + ST_FR, 0, 5960);
  const t = f >= ST0 ? (f - ST0) / ST_FR : f >= WAT0 ? Math.min(1, (f - WAT0) / 30) : f >= AIR0 ? Math.min(1, (f - AIR0) / 30) : 0;
  const tickHi = (m: number) => (m >= 2000 && m <= 5000 && steel >= m ? Math.max(0, 1 - (f - (ST0 + (m / 5960) * ST_FR)) / 30) : 0);
  return (
    <>
      <Race
        s={{
          z,
          lanes: (i) => ease(f, 4 + 8 * i, 14),
          front: [air, water, steel],
          running: [f >= AIR0 && f < AIR0 + 30, f >= WAT0 && f < WAT0 + 30, f >= ST0],
          read: [ease(f, AIR0 + 32, 8), ease(f, WAT0 + 32, 8), 0],
          block4: (k) => (f >= B4(k) ? pop(f, B4(k)) : 0),
          tickHi,
          slow: ease(f, ST0, 8),
        }}
      />
      <ToScale o={ease(f, 0, 10)} />
      {f >= 40 && <Timer t={t} o={1} scale={pop(f, 40)} />}
      {f >= B4(3) + 4 && (
        <div style={{ position: 'absolute', left: X(1480, 1) + 300, top: BAND_CY(1) - 44, transform: `scale(${pop(f, B4(3) + 4)})`, transformOrigin: '0% 50%', background: WATER, color: '#fff', borderRadius: 22, padding: '0 22px', fontSize: 68, fontWeight: 900, lineHeight: '88px', whiteSpace: 'nowrap' }}>×4+</div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={4 + 8 * i} src={SFX.click} volume={0.25} />)}
      <Sfx at={40} src={SFX.click} volume={0.25} />
      <Sfx at={84} src={SFX.whoosh} volume={0.25} />
      <Sfx at={AIR0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={AIR0 + 32} src={SFX.click} volume={0.3} />
      <Sfx at={142} src={SFX.whoosh} volume={0.25} />
      <Sfx at={WAT0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={WAT0 + 32} src={SFX.click} volume={0.3} />
      {[0, 1, 2, 3].map((k) => <Sfx key={k} at={B4(k)} src={SFX.click} volume={0.22} />)}
      <Sfx at={ST0} src={SFX.whoosh} volume={0.25} />
      {[2000, 3000, 4000].map((m) => <Sfx key={m} at={Math.ceil(ST0 + (m / 5960) * ST_FR)} src={SFX.click} volume={0.25} />)}
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal: lands at 5,960 m, x17, stiff springs ----------
const SPRING_Y = 520;
const BALLS = 5;
const BX = (k: number) => 530 + k * 88;

const Springs: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const bump = (k: number) => {
    const t = ((f % 30) - k * 2.5) / 6;
    return t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
  };
  const dx = (k: number) => 20 * bump(k);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <div style={{ position: 'absolute', left: 440, top: 392, width: 470, height: 210, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `4px solid ${C.line}` }} />
      <div style={{ position: 'absolute', left: 462, top: 400, fontSize: 46, fontWeight: 900, color: STEEL }}>stiff = fast pass</div>
      <div style={{ position: 'absolute', right: 1080 - 896, top: 562, fontSize: 26, fontWeight: 800, color: C.muted }}>simplified drawing</div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {/* push arrow */}
        <path d={`M${462 + dx(0) * 0.6} ${SPRING_Y} L${490 + dx(0)} ${SPRING_Y}`} stroke={C.violet} strokeWidth="10" strokeLinecap="round" />
        <path d={`M${480 + dx(0)} ${SPRING_Y - 13} L${496 + dx(0)} ${SPRING_Y} L${480 + dx(0)} ${SPRING_Y + 13}`} stroke={C.violet} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {Array.from({ length: BALLS - 1 }, (_, k) => {
          const a = BX(k) + dx(k) + 22;
          const b = BX(k + 1) + dx(k + 1) - 22;
          const n = 6;
          const pts = Array.from({ length: n + 1 }, (_, j) => `${a + ((b - a) * j) / n},${SPRING_Y + (j === 0 || j === n ? 0 : j % 2 ? -16 : 16)}`).join(' ');
          return <polyline key={k} points={pts} stroke={STEEL} strokeWidth="6" fill="none" strokeLinejoin="round" />;
        })}
        {Array.from({ length: BALLS }, (_, k) => (
          <circle key={k} cx={BX(k) + dx(k)} cy={SPRING_Y} r={22} fill={bump(k) > 0.2 ? C.violet : STEEL} />
        ))}
      </svg>
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3; // "Steel!" is word 0
  const land = 25; // pulse reaches 5,960 m (~"six thousand")
  const steel = lin(f, -(ST_FR - land), land, 0, 5960);
  const t = Math.min(1, (f + ST_FR - land) / ST_FR);
  const chime = at(scene, 0, 0.93);
  const b17 = at(scene, 1, 0.06);
  const x17 = b17 + 2 * 17;
  const spr = at(scene, 1, 0.5);
  return (
    <>
      <Race
        s={{
          z: 1,
          lanes: () => 1,
          front: [343, 1480, steel],
          running: [false, false, f < land],
          read: [1, 1, ease(f, land + 2, 8)],
          block4: () => 1,
          block17: (k) => (f >= b17 + 2 * k ? pop(f, b17 + 2 * k) : 0),
          slow: fadeTo(f, land, 0, 8),
        }}
      />
      <ToScale />
      <Timer t={t} o={1} />
      <div style={{ position: 'absolute', left: X(1480, 1) + 300, top: BAND_CY(1) - 44, background: WATER, color: '#fff', borderRadius: 22, padding: '0 22px', fontSize: 68, fontWeight: 900, lineHeight: '88px', whiteSpace: 'nowrap' }}>×4+</div>
      {f >= hit && (
        <div style={{ position: 'absolute', left: 60, top: 1190, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={400} h={124} drawH={80} font={68} check />
        </div>
      )}
      {f >= x17 && (
        <div style={{ position: 'absolute', left: 500, top: 1194, transform: `scale(${pop(f, x17)})`, transformOrigin: '0% 50%', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ background: STEEL, color: '#fff', borderRadius: 24, padding: '0 26px', fontSize: 84, fontWeight: 900, lineHeight: '112px', boxShadow: '0 10px 26px rgba(80,90,110,0.3)' }}>×17</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: AIR, lineHeight: 1.05 }}>air<br />lengths</div>
        </div>
      )}
      {f >= spr && <Springs f={f - spr} o={ease(f, spr, 10)} />}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      <Sfx at={land + 2} src={SFX.click} volume={0.3} />
      {Array.from({ length: 17 }, (_, k) => k % 2 === 0 && <Sfx key={k} at={b17 + 2 * k} src={SFX.click} volume={0.18} />)}
      <Sfx at={x17} src={SFX.click} volume={0.3} />
      <Sfx at={spr} src={SFX.whoosh} volume={0.22} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={260} y={1250} start={chime} seed={12} />
    </>
  );
};

// ---------- bonus: cold vs warm air ----------
const Thermo: React.FC<{ level: number; color: string }> = ({ level, color }) => (
  <svg width="90" height="340" viewBox="0 0 90 340" style={{ display: 'block' }}>
    <rect x="27" y="6" width="36" height="270" rx="18" fill="#fff" stroke="#c9cfdd" strokeWidth="6" />
    <rect x="37" y={250 - level * 220} width="16" height={level * 220 + 40} fill={color} />
    <circle cx="45" cy="290" r="40" fill={color} stroke="#c9cfdd" strokeWidth="6" />
  </svg>
);

const Snowflake: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a} 50 50)`} stroke={AIR} strokeWidth="8" strokeLinecap="round">
        <line x1="50" y1="6" x2="50" y2="94" />
        <line x1="50" y1="20" x2="38" y2="10" /><line x1="50" y1="20" x2="62" y2="10" />
        <line x1="50" y1="80" x2="38" y2="90" /><line x1="50" y1="80" x2="62" y2="90" />
      </g>
    ))}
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

const TempCard: React.FC<{ x: number; p: number; warm: boolean; fill: number; badge?: number }> = ({ x, p, warm, fill, badge = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: 470, width: 390, height: 800, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${warm ? C.amber : AIR}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', opacity: Math.min(1, p), transform: `scale(${0.85 + 0.15 * p})`, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 30, gap: 14 }}>
    {warm ? <Sun h={130} /> : <Snowflake h={120} />}
    <div style={{ fontSize: 46, fontWeight: 900, color: C.ink }}>{warm ? 'Warm day' : 'Freezing day'}</div>
    <Thermo level={fill} color={warm ? C.red : AIR} />
    <div style={{ fontSize: 76, fontWeight: 900, color: warm ? '#e08a00' : AIR, lineHeight: 1 }}>{warm ? '20 °C' : '0 °C'}</div>
    <div style={{ fontSize: 62, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{warm ? '343 m/s' : '331 m/s'}</div>
    {badge > 0.01 && (
      <div style={{ position: 'absolute', top: -34, right: -20, transform: `scale(${badge}) rotate(6deg)`, background: C.green, color: '#fff', borderRadius: 22, padding: '4px 24px', fontSize: 48, fontWeight: 900 }}>faster!</div>
    )}
  </div>
);

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 12);
  const warm = at(scene, 0, 0.42); // ~"a little faster on a warm day"
  const cold = at(scene, 0, 0.72); // ~"than on a freezing one"
  const badge = at(scene, 0, 0.88);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 240}px)` }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, textAlign: 'center', fontSize: 54, fontWeight: 900, color: C.ink }}>Sound in air</div>
      <TempCard x={530} p={pop(f, 6)} warm fill={ease(f, warm, 20) * 0.75 + 0.1} badge={f >= badge ? pop(f, badge) : 0} />
      <TempCard x={80} p={f >= cold ? pop(f, cold) : 0} warm={false} fill={0.25} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={6} src={SFX.click} volume={0.25} />
      <Sfx at={cold} src={SFX.click} volume={0.28} />
      <Sfx at={badge} src={SFX.click} volume={0.28} />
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
      <Stack appear={() => DONE} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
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

/** Cover (1080x1920): the question and the three chips in bank order, no answer, no track. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={80} y={[620, 870, 1120][i]} w={920} h={220} drawH={150} font={84} />
    ))}
  </AbsoluteFill>
);
