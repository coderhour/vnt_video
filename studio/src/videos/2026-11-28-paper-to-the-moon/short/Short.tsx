// Fun Science short #3 "Fold paper to the Moon?" (1080x1920, ~42 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order 42, 420, 42,000, about 4 trillion). `aha` grows a paper stack
// (0.1 mm x 2^n, computed here, same arithmetic as banks/science_fun_facts_verify.py) while a log camera zooms out past a
// 100 m building, the 100 km edge of space and the Moon's distance (384,400 km; Moon drawn bigger, labelled). `reveal`:
// fold 42 passes the Moon even at its farthest (~406,000 km); 2^42 layers. `bonus`: the real record, 12 folds (Guinness).
// `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG). Sources: brief.md.
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-11-28-paper-to-the-moon';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const SHEET_MM = 0.1;
const MOON_KM = 384_400; // average distance (NASA)
const MOON_FAR_KM = 406_000; // about the farthest
const SPACE_KM = 100;
const PAPER = '#fffaf0';
const SPACE = '#141a33';

// ---------- hook chips ----------
const CHIPS: { top?: string; num: string; color: string }[] = [
  { num: '42', color: C.violet },
  { num: '420', color: C.blue },
  { num: '42,000', color: '#d08a1e' },
  { top: 'about', num: '4 trillion', color: C.red },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, scale: String(scale) }}>
      <div style={{ fontSize: font * 0.42, fontWeight: 800, color: C.muted, lineHeight: 1, height: font * 0.42 }}>{c.top ?? ''}</div>
      <div style={{ fontSize: c.num.length > 6 ? font * 0.62 : font, fontWeight: 900, color: c.color, lineHeight: 1.1 }}>{c.num}</div>
      <div style={{ fontSize: font * 0.42, fontWeight: 800, color: C.muted, lineHeight: 1 }}>folds</div>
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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} font={120} />}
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
const HEADLINE = 'Paper to the Moon?';
const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{HEADLINE}</Text>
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
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{HEADLINE}</Text>
      <PushIn frames={1} origin="540px 840px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- the growing stack ----------
const G = 1150; // ground (screen y)
const VIEW_PX = 700; // the camera shows V mm in this many px above the ground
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
const thick = (n: number) => SHEET_MM * 2 ** n; // mm
const KM = 1e6; // mm per km
const fmtLen = (mm: number) =>
  mm < 10 ? `${mm.toFixed(1)} mm` : mm < 1000 ? `${(mm / 10).toFixed(1)} cm` : mm < KM ? `${Math.round(mm / 1000).toLocaleString('en-US')} m` : `${Math.round(mm / KM).toLocaleString('en-US')} km`;
const fmtInt = (n: number) => BigInt(2) ** BigInt(n) + '';
const commas = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// fold count during aha: n steps up evenly between frames a and b of each line
const steps = (f: number, a: number, b: number, n0: number, n1: number) =>
  f <= a ? n0 : f >= b ? n1 : Math.min(n1, n0 + Math.floor(((f - a) / (b - a)) * (n1 - n0 + 1)));
const ahaN = (f: number) =>
  f < 116 ? steps(f, 40, 95, 0, 3) : f < 224 ? steps(f, 122, 196, 3, 10) : f < 312 ? steps(f, 230, 292, 10, 20) : f < 427 ? steps(f, 318, 384, 20, 30) : steps(f, 433, 515, 30, 41);

type WorldProps = { f: number; n: number; logV: number; moon: number; far: number; stackPulse?: number };

const World: React.FC<WorldProps> = ({ f, n, logV, moon, far, stackPulse = 1 }) => {
  const V = 10 ** logV; // mm shown by VIEW_PX
  const px = (mm: number) => (mm / V) * VIEW_PX;
  const h = px(thick(n));
  const layerPx = px(SHEET_MM);
  const spaceY = G - px(SPACE_KM * KM);
  const dark = Math.max(0, Math.min(1, (G - spaceY) < 1200 ? (1 - (G - spaceY) / 1200) * 1.4 : 0));
  const bH = px(100_000); // 100 m building
  const bO = bH > 30 && bH < 1100 ? Math.min(1, (bH - 30) / 60, (1100 - bH) / 300) : 0;
  const moonY = G - px(MOON_KM * KM);
  const farY = G - px(MOON_FAR_KM * KM);
  const top = Math.max(150, G - h);
  return (
    <div style={{ position: 'absolute', left: 0, top: 200, width: 1080, height: 1130, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: -200, width: 1080, height: 1920 }}>
        {/* sky below the edge of space, space above it */}
        <div style={{ position: 'absolute', inset: 0, background: SPACE, opacity: dark }} />
        {dark > 0.01 && [[120, 380], [700, 300], [980, 520], [560, 760], [860, 980], [300, 620], [430, 290], [1010, 840]].map(([x, y], i) => (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 6, height: 6, borderRadius: 3, background: '#fff', opacity: dark * 0.8 }} />
        ))}
        {spaceY < G && spaceY > 150 && (
          <div style={{ position: 'absolute', left: 0, width: 1080, top: spaceY, height: G - spaceY, background: 'linear-gradient(#cfe6ff, #eaf5ff)' }} />
        )}
        {spaceY < G - 4 && spaceY > 200 && (
          <>
            <div style={{ position: 'absolute', left: 340, width: 600, top: spaceY - 2, borderTop: '5px dashed #7fb6ff' }} />
            <div style={{ position: 'absolute', left: 360, top: spaceY - 70, fontSize: 46, fontWeight: 900, color: '#9fd0ff' }}>edge of space · 100 km</div>
          </>
        )}
        {/* 100 m building */}
        {bO > 0.01 && (
          <div style={{ position: 'absolute', left: 420, top: G - bH, width: Math.max(40, bH * 0.28), height: bH, background: '#9aa6bf', borderRadius: '6px 6px 0 0', opacity: bO }}>
            <div style={{ position: 'absolute', left: '110%', top: -8, fontSize: 46, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>100 m building</div>
          </div>
        )}
        {/* the Moon (distance to scale; the Moon itself drawn bigger) */}
        {moon > 0.01 && (
          <>
            <div style={{ position: 'absolute', left: 140, width: 800, top: moonY - 2, borderTop: '5px dashed #c9cfdd', opacity: moon }} />
            <div style={{ position: 'absolute', left: 770, top: moonY - 70, width: 140, height: 140, borderRadius: 70, background: '#d9dbe3', boxShadow: 'inset -18px -12px 0 #b9bdc9', opacity: moon, transform: `scale(${0.6 + 0.4 * moon})` }}>
              <div style={{ position: 'absolute', left: 30, top: 34, width: 26, height: 26, borderRadius: 13, background: '#c3c7d2' }} />
              <div style={{ position: 'absolute', left: 74, top: 80, width: 18, height: 18, borderRadius: 9, background: '#c3c7d2' }} />
            </div>
            <div style={{ position: 'absolute', left: 350, top: moonY + 12, fontSize: 44, fontWeight: 900, color: '#fff', opacity: moon }}>Moon · 384,000 km</div>
          </>
        )}
        {far > 0.01 && (
          <>
            <div style={{ position: 'absolute', left: 340, width: 600, top: farY - 2, borderTop: '4px dotted #ffc933', opacity: far }} />
            <div style={{ position: 'absolute', left: 350, top: farY - 60, fontSize: 38, fontWeight: 900, color: '#ffc933', opacity: far }}>farthest ≈ 406,000 km</div>
          </>
        )}
        {/* ground */}
        <div style={{ position: 'absolute', left: 0, width: 1080, top: G, height: 200, background: dark > 0.5 ? '#2f6b3f' : '#7cc48d' }} />
        {/* the stack */}
        <div style={{ position: 'absolute', left: 170, width: 150, top, height: G - top, background: PAPER, border: '4px solid #c9b48a', borderBottom: 'none', boxSizing: 'border-box', transform: `scaleX(${stackPulse})`, transformOrigin: '50% 100%',
          backgroundImage: layerPx > 5 ? `repeating-linear-gradient(to top, #d9c9a4 0px, #d9c9a4 2px, transparent 2px, transparent ${layerPx}px)` : 'none' }} />
        {G - h < 150 && <div style={{ position: 'absolute', left: 170, width: 150, top: 150, height: 60, background: `linear-gradient(${dark > 0.5 ? SPACE : C.bg}, transparent)` }} />}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1088 - 200 + 62, textAlign: 'center', fontSize: 30, fontWeight: 700, color: dark > 0.5 ? '#aab3cc' : C.muted }}>{moon > 0.01 ? 'Moon drawn bigger, not to scale' : ' '}</div>
    </div>
  );
};

const Readout: React.FC<{ n: number; o?: number }> = ({ n, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: C.ink, color: '#fff', borderRadius: 28, padding: '10px 36px', textAlign: 'center', boxShadow: '0 10px 26px rgba(0,0,0,0.25)' }}>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.1 }}>Fold {n} · <span style={{ color: '#ffc933' }}>{fmtLen(thick(n))}</span></div>
      <div style={{ fontSize: 38, fontWeight: 800, color: '#c9cfdd', lineHeight: 1.2 }}>{commas(fmtInt(n))} layer{n ? 's' : ''}</div>
    </div>
  </div>
);

// Aha timings (lines start 0, 116, 224, 312, 427)
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = ahaN(f);
  const logV = kf(f, [[0, Math.log10(1.2)], [118, Math.log10(1.2)], [200, Math.log10(140)], [226, Math.log10(140)], [296, Math.log10(140_000)], [314, Math.log10(140_000)], [388, Math.log10(140 * KM)], [429, Math.log10(140 * KM)], [520, Math.log10(560_000 * KM)]]);
  const moon = ease(f, 470, 18);
  // a click on each fold change (every 2nd fold while counting fast)
  const foldFrames = Array.from({ length: scene.frames }, (_, g) => g).filter((g) => g > 0 && ahaN(g) !== ahaN(g - 1) && (ahaN(g) <= 3 || ahaN(g) % 2 === 0));
  return (
    <>
      <World f={f} n={n} logV={logV} moon={moon} far={0} stackPulse={1} />
      <Readout n={n} />
      {foldFrames.map((g) => <Sfx key={g} at={g} src={SFX.click} volume={0.2} />)}
      {[118, 228, 316, 431].map((g) => <Sfx key={g} at={g} src={SFX.whoosh} volume={0.22} />)}
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3;
  const n = f >= hit ? 42 : 41;
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const big = at(scene, 1, 0.25);
  const logV = Math.log10(560_000 * KM);
  return (
    <>
      <World f={f} n={n} logV={logV} moon={1} far={ease(f, at(scene, 0, 0.72), 10)} stackPulse={1 + 0.08 * (1 - ease(f, hit, 10)) * (f >= hit ? 1 : 0)} />
      <Readout n={n} o={fadeTo(f, l1, 0, 8)} />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 600, top: 800, transform: `scale(${pop(f, hit)})`, opacity: fadeTo(f, l1, 0, 8) }}>
          <Chip i={0} x={0} y={0} w={300} h={210} font={100} check />
        </div>
      )}
      {f >= big && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, big)})` }}>
          <div style={{ background: '#ffc933', color: C.ink, borderRadius: 30, padding: '12px 34px', textAlign: 'center', boxShadow: '0 12px 30px rgba(0,0,0,0.3)' }}>
            <div style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.1 }}>{commas(fmtInt(42))}</div>
            <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1.1 }}>layers of paper</div>
          </div>
        </div>
      )}
      <Sfx at={hit} src={SFX.click} volume={0.3} />
      <Sfx at={at(scene, 0, 0.72)} src={SFX.click} volume={0.22} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={560} start={chime} seed={13} />
      <Sfx at={big} src={SFX.whoosh} volume={0.25} />
    </>
  );
};

// ---------- bonus: the real record ----------
const Zigzag: React.FC<{ p: number }> = ({ p }) => (
  <svg width={700} height={200} viewBox="0 0 700 200" style={{ display: 'block' }}>
    {Array.from({ length: 12 }, (_, i) => {
      const x = 20 + i * 55;
      const q = Math.max(0, Math.min(1, p * 12 - i));
      if (q <= 0) return null;
      return <path key={i} d={`M${x} ${i % 2 ? 180 : 20} L${x + 55 * q} ${i % 2 ? 20 : 180}`} stroke="#c9b48a" strokeWidth="14" strokeLinecap="round" fill="none" />;
    })}
  </svg>
);

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const twelve = at(scene, 0, 0.42);
  const km = at(scene, 0, 0.78);
  return (
    <>
      <Text x={540} y={280} w={1000} size={64} weight={900} align="center" color={C.muted}>In real life…</Text>
      {f >= twelve && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 360, textAlign: 'center', transform: `scale(${pop(f, twelve)})` }}>
          <div style={{ fontSize: 220, fontWeight: 900, color: C.violet, lineHeight: 1 }}>12</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>folds: the record</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 190, top: 730 }}><Zigzag p={ease(f, 8, twelve - 8)} /></div>
      {f >= km && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 970, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, km)})` }}>
          <div style={{ background: '#d08a1e', color: '#fff', borderRadius: 24, padding: '6px 30px', fontSize: 56, fontWeight: 900 }}>one sheet, over 1 km long</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1200, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, opacity: ease(f, km + 10, 10) }}>42 folds: only as a thought experiment</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={twelve} src={SFX.click} volume={0.3} />
      <Sfx at={km} src={SFX.click} volume={0.25} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{HEADLINE}</Text>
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
    <Text x={540} y={380} w={1040} size={96} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[620, 1000][Math.floor(i / 2)]} w={460} h={340} font={130} />
    ))}
  </AbsoluteFill>
);
