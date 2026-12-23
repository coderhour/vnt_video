// Fun Science short "How heavy is a cloud?" (1080x1920, ~42 s, short-only: no long video).
// Guess-first: the hook shows a puffy cloud over four equal weight chips (bank order 1 / 100 / 5,000 / 500,000 kg, pounds
// under each); `aha` zooms into the cloud (a sky of tiny droplets, simplified), outlines one 1 m cube (≈ 0.5 g of water,
// one estimate, USGS: "feather light"), zooms out to a 1 km cube around the whole cloud (counter 1,000,000,000 m³) and
// builds "1,000,000,000 × 0.5 g = ?"; `reveal` finishes it on the spoken answer (= 500,000,000 g = 500,000 kg ≈ 1.1 million
// lb) while droplets multiply in the cube; `bonus` = a few droplets (a few µm) held up by rising air; `end` = hook layout.
// Drawings are ours (flat SVG). Sources: see brief.md (USGS Water Science School, Wikipedia "Cloud physics").
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, mulberry32, pop } from '../../../lib/anim';
import { type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-cloud-weight';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const DROP = '#3c9be0';
const DROP_INK = '#1f6fb0';
const CLOUD_LINE = '#b9c6dc';
const CLOUD_SHADE = '#e4eaf5';
const CUBE = C.violet;
const NAVY = '#1f3a7a';
const AMBER_INK = '#b86a00';
const HEADLINE = 'How heavy is a cloud?';

// ---------- the cloud (flat SVG, ours) ----------
const PUFFS: [number, number, number][] = [
  [110, 150, 68], [190, 108, 88], [282, 126, 74], [336, 168, 54], [66, 180, 44], [230, 170, 70],
];
const Cloud: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={(w * 240) / 400} viewBox="0 0 400 240" style={{ display: 'block', overflow: 'visible' }}>
    {PUFFS.map(([x, y, r], k) => <circle key={`o${k}`} cx={x} cy={y} r={r} fill={CLOUD_LINE} stroke={CLOUD_LINE} strokeWidth="10" />)}
    <rect x="60" y="150" width="290" height="74" rx="37" fill={CLOUD_LINE} stroke={CLOUD_LINE} strokeWidth="10" />
    {PUFFS.map(([x, y, r], k) => <circle key={`i${k}`} cx={x} cy={y} r={r} fill="#ffffff" />)}
    <rect x="60" y="150" width="290" height="74" rx="37" fill="#ffffff" />
    <path d="M70 200 Q200 236 344 196 L344 214 Q330 224 300 224 H100 Q72 224 66 206 Z" fill={CLOUD_SHADE} />
  </svg>
);

// ---------- the four hook chips (bank order, equal) ----------
const CHIPS: { kg: string; lb: string }[] = [
  { kg: '1 kg', lb: '2 lb' },
  { kg: '100 kg', lb: '220 lb' },
  { kg: '5,000 kg', lb: '11,000 lb' },
  { kg: '500,000 kg', lb: '1.1 million lb' },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; sub: number; check?: boolean; noLb?: boolean }> = ({ i, x, y, w, h, scale = 1, font, sub, check, noLb }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${NAVY}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, scale: String(scale) }}>
      <div style={{ fontSize: font, fontWeight: 900, color: NAVY, lineHeight: 1, whiteSpace: 'nowrap' }}>{c.kg}</div>
      {!noLb && <div style={{ fontSize: sub, fontWeight: 800, color: C.muted, lineHeight: 1, whiteSpace: 'nowrap' }}>{c.lb}</div>}
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [720, 1000];
const CW = 400;
const CH = 250;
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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} font={64} sub={50} />}
          </div>
        );
      })}
    </>
  );
};

const HookCloud: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 540 - 150, top: 515 + 4 * Math.sin(f / 14) }}>
      <Cloud w={300} />
    </div>
  );
};

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={92} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 980px">
        <HookCloud />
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
      <PushIn frames={1} origin="540px 980px">
        <HookCloud />
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- helpers ----------
const Note: React.FC<{ o: number; text: string; x?: number; y?: number }> = ({ o, text, x = 60, y = 1286 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o }}>{text}</div> : null;

const Tag: React.FC<{ at: number; f: number; x: number; y: number; bg: string; color?: string; size?: number; o?: number; origin?: string; children: React.ReactNode; border?: string }> = ({ at, f, x, y, bg, color = '#fff', size = 60, o = 1, origin = '0% 50%', children, border }) =>
  f >= at && o > 0.01 ? (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${pop(f, at)})`, transformOrigin: origin, background: bg, color, border, borderRadius: 24, padding: '0 26px', fontSize: size, fontWeight: 900, lineHeight: `${Math.round(size * 1.38)}px`, whiteSpace: 'nowrap' }}>{children}</div>
  ) : null;

/** Droplet field (inside the cloud): seeded dots, drifting a little. */
const FIELD = (() => {
  const r = mulberry32(2120);
  return Array.from({ length: 110 }, () => ({ x: 50 + r() * 980, y: 280 + r() * 1040, r: 6 + r() * 6, ph: r() * 6.28 }));
})();
const Field: React.FC<{ f: number; o: number; n?: number }> = ({ f, o, n = FIELD.length }) =>
  o > 0.01 ? (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: o }}>
      <rect x="20" y="268" width="1040" height="1070" rx="60" fill="#eef2f9" />
      {FIELD.slice(0, n).map((d, k) => (
        <circle key={k} cx={d.x + 5 * Math.sin(f / 20 + d.ph)} cy={d.y + 4 * Math.cos(f / 24 + d.ph)} r={d.r} fill={DROP} opacity={0.85} />
      ))}
    </svg>
  ) : null;

/** Isometric cube: front square (x, y, s), back face offset (d, -d); `p` draws the edges in. */
const Cube: React.FC<{ x: number; y: number; s: number; d: number; p: number; color: string; width?: number; fill?: string }> = ({ x, y, s, d, p, color, width = 8, fill }) => {
  if (p <= 0.001) return null;
  const F = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
  const B = F.map(([a, b]) => [a + d, b - d]);
  const seg = (a: number[], b: number[], k: number, dashed = false) => (
    <line key={k} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} opacity={dashed ? 0.55 : 1} />
  );
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {fill && <path d={`M${F[0]} L${B[0]} L${B[1]} L${B[2]} L${F[2]} L${F[3]} Z`} fill={fill} opacity={p} />}
      {seg(B[3], B[0], 0, true)}{seg(B[3], B[2], 1, true)}{seg(F[3], B[3], 2, true)}
      {seg(F[0], F[1], 3)}{seg(F[1], F[2], 4)}{seg(F[2], F[3], 5)}{seg(F[3], F[0], 6)}
      {seg(F[0], B[0], 7)}{seg(F[1], B[1], 8)}{seg(F[2], B[2], 9)}
      {seg(B[0], B[1], 10)}{seg(B[1], B[2], 11)}
    </svg>
  );
};

const Feather: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h} height={h} viewBox="0 0 100 100" style={{ display: 'block' }}>
    <path d="M78 10 C40 18 20 48 22 84 C52 80 82 54 78 10 Z" fill="#f3f0ff" stroke={C.violet} strokeWidth="5" strokeLinejoin="round" />
    <path d="M78 12 L16 94" stroke={C.violet} strokeWidth="5" strokeLinecap="round" />
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M${62 - k * 11} ${32 + k * 13} l14 -4`} stroke={C.violet} strokeWidth="4" strokeLinecap="round" />)}
  </svg>
);

// ---------- aha ----------
// Aha timings (frames in the scene; lines at 0 / 98 / 256 / 396, scene 490)
const ZIN = 18; // zoom into the cloud
const TINY = 30; // ~"tiny water droplets"
const EST = 100; // "One estimate:"
const M_CUBE = 126; // ~"each cubic meter"
const HALF = 203; // ~"half a gram"
const FEATHER = 235; // "Feather light!"
const ZOUT = 258; // "But this cloud…"
const KM = [302, 315, 329]; // ~"wide", "long", "tall"
const ZEROS = [341, 347, 353, 359]; // the counter's digit groups, ~"a billion"
const M3 = 372; // ~"cubic meters"
const EQ = 398; // "So, a billion"
const TIMES = 440; // ~"times half a gram"
const Q = 462;

// Cloud + big cube geometry (unzoomed)
const KX = 120;
const KY = 720;
const KS = 540;
const KD = 200;
const CLOUD_W = 640;
const CLOUD_X = KX + KS / 2 + KD / 2 - CLOUD_W / 2;
const CLOUD_Y = KY + KS / 2 - KD / 2 - (CLOUD_W * 0.6) / 2 + 20;
const ORIGIN = [KX + KS / 2 + KD / 2, KY + KS / 2 - KD / 2] as const; // cloud centre

const BigScene: React.FC<{ f: number; zoom: number; cloudO: number; cubeP: number; km: number[]; dropsN?: number }> = ({ f, zoom, cloudO, cubeP, km, dropsN = 0 }) => {
  const rnd = mulberry32(77);
  const pts = Array.from({ length: 160 }, () => [KX + 30 + rnd() * (KS + KD - 60), KY - KD + 30 + rnd() * (KS + KD - 60)]);
  return (
    <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(200px 0 590px 0)' }}>
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${ORIGIN[0]}px ${ORIGIN[1]}px` }}>
      <div style={{ position: 'absolute', left: CLOUD_X, top: CLOUD_Y + 6 * Math.sin(f / 16), opacity: cloudO }}>
        <Cloud w={CLOUD_W} />
      </div>
      {dropsN > 0 && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {pts.slice(0, dropsN).map(([x, y], k) => <circle key={k} cx={x} cy={y} r={7} fill={DROP} opacity={0.8} />)}
        </svg>
      )}
      <Cube x={KX} y={KY} s={KS} d={KD} p={cubeP} color={CUBE} />
      {km.map((t, k) => {
        if (t <= 0.01) return null;
        const pos = [
          { left: KX + KS / 2 - 90, top: KY + KS + 10 }, // bottom front edge: wide
          { left: KX + KS + KD / 2 + 14, top: KY - KD / 2 - 62 }, // top right depth edge: long
          { left: KX + KS + 18, top: KY + KS / 2 - 36 }, // right front edge: tall
        ][k];
        return (
          <div key={k} style={{ position: 'absolute', ...pos, transform: `scale(${t})`, background: '#ffffff', border: `5px solid ${CUBE}`, color: CUBE, borderRadius: 20, padding: '0 18px', fontSize: 56, fontWeight: 900, lineHeight: '68px', whiteSpace: 'nowrap' }}>1 km</div>
        );
      })}
    </div>
    </div>
  );
};

const Counter: React.FC<{ f: number; o?: number }> = ({ f, o = 1 }) => {
  if (f < ZEROS[0] || o <= 0.01) return null;
  const groups = ZEROS.filter((z) => f >= z).length;
  const txt = ['1', '1,000', '1,000,000', '1,000,000,000'][groups - 1];
  const last = ZEROS[groups - 1];
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 288, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ transform: `scale(${1 + 0.08 * (1 - ease(f, last, 8))})`, background: CUBE, color: '#fff', borderRadius: 24, padding: '0 30px', fontSize: 68, fontWeight: 900, lineHeight: '94px', whiteSpace: 'nowrap' }}>
        {txt}
        {f >= M3 && <span style={{ opacity: ease(f, M3, 8) }}> m³</span>}
      </div>
    </div>
  );
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // zoom in: cloud grows and fades, the droplet field fades in; zoom out at ZOUT.
  const zin = ease(f, ZIN, 26);
  const zout = ease(f, ZOUT, 22);
  const inside = ease(f, ZIN + 6, 12) * (1 - zout);
  const bigZoom = f < ZOUT ? 1 + 3 * zin : 3 - 2 * zout;
  const cloudO = f < ZOUT ? 1 - ease(f, ZIN + 6, 12) : zout;
  const cubeP = ease(f, ZOUT + 14, 22);
  const km = KM.map((t) => (f >= t ? pop(f, t) : 0));
  const topO = fadeTo(f, ZOUT - 4, 0, 8);
  const mScale = 1 - 0.7 * zout;
  return (
    <>
      <BigScene f={f} zoom={bigZoom} cloudO={cloudO} cubeP={cubeP} km={km} />
      {/* inside the cloud: droplets, the 1 m cube */}
      {inside > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: inside, transform: `scale(${mScale})`, transformOrigin: '540px 800px' }}>
          <Field f={f} o={1} />
          <Cube x={330} y={700} s={320} d={130} p={ease(f, M_CUBE, 18)} color={NAVY} fill="rgba(31,58,122,0.07)" />
          {f >= M_CUBE + 10 && (
            <div style={{ position: 'absolute', left: 330 + 160 - 70, top: 1032, transform: `scale(${pop(f, M_CUBE + 10)})`, background: '#ffffff', border: `5px solid ${NAVY}`, color: NAVY, borderRadius: 20, padding: '0 18px', fontSize: 56, fontWeight: 900, lineHeight: '68px' }}>1 m</div>
          )}
          <Note o={1} text="simplified drawing: real droplets are far smaller" x={60} y={1286} />
        </div>
      )}
      <div style={{ opacity: topO }}>
        <Tag at={TINY} f={f} x={60} y={290} bg={DROP_INK} o={fadeTo(f, EST - 6, 0, 6)}>tiny water droplets</Tag>
        <Tag at={HALF} f={f} x={60} y={290} bg={NAVY} size={64}>≈ 0.5 g of water</Tag>
        {f >= EST && (
          <div style={{ position: 'absolute', left: 64, top: HALF <= f ? 386 : 300, transform: `scale(${pop(f, EST)})`, transformOrigin: '0% 50%', fontSize: 44, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>one estimate (USGS), per 1 m³</div>
        )}
        {f >= FEATHER && (
          <div style={{ position: 'absolute', left: 600, top: 1110, transform: `scale(${pop(f, FEATHER)}) rotate(-4deg)`, transformOrigin: '50% 50%', display: 'flex', alignItems: 'center', gap: 10, background: '#f3f0ff', border: `5px solid ${C.violet}`, borderRadius: 24, padding: '4px 22px 4px 10px' }}>
            <Feather h={80} />
            <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, lineHeight: '64px' }}>feather<br />light</div>
          </div>
        )}
      </div>
      <Counter f={f} />
      {f >= EQ && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', gap: 18, fontSize: 64, fontWeight: 900, lineHeight: '88px', whiteSpace: 'nowrap' }}>
          <span style={{ color: CUBE, transform: `scale(${pop(f, EQ)})` }}>1,000,000,000</span>
          {f >= TIMES && <span style={{ color: NAVY, transform: `scale(${pop(f, TIMES)})` }}>× 0.5 g</span>}
          {f >= Q && <span style={{ color: C.muted, transform: `scale(${pop(f, Q)})` }}>= ?</span>}
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={ZIN} src={SFX.whoosh} volume={0.28} />
      <Sfx at={TINY} src={SFX.click} volume={0.25} />
      <Sfx at={EST} src={SFX.click} volume={0.22} />
      <Sfx at={M_CUBE} src={SFX.click} volume={0.28} />
      <Sfx at={HALF} src={SFX.click} volume={0.3} />
      <Sfx at={FEATHER} src={SFX.click} volume={0.25} />
      <Sfx at={ZOUT} src={SFX.whoosh} volume={0.3} />
      {KM.map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.25} />)}
      {ZEROS.map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={EQ} src={SFX.click} volume={0.25} />
      <Sfx at={TIMES} src={SFX.click} volume={0.28} />
      <Sfx at={Q} src={SFX.click} volume={0.25} />
      <Sfx at={scene.frames - 29} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 2; // "Five hundred thousand" is word 0
  const grams = 6;
  const kg = 31; // "kilograms!"
  const lb = 106; // ~"pounds"
  const chime = 154;
  const l1 = scene.lines[1].from; // "Tiny drops add up…"
  const shrink = ease(f, 0, 16);
  const z = 1 - 0.38 * shrink;
  const dropsN = f < l1 ? 0 : Math.min(160, Math.round(2 ** ((f - l1) / 9)));
  const hiRow = ease(f, l1, 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${ORIGIN[0]}px 1290px` }}>
        <BigScene f={f + 490} zoom={1} cloudO={1} cubeP={1} km={[1, 1, 1].map(() => fadeTo(f, 0, 0, 10))} dropsN={dropsN} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 288, display: 'flex', justifyContent: 'center', opacity: fadeTo(f, 0, 0, 6) }}>
        <div style={{ background: CUBE, color: '#fff', borderRadius: 24, padding: '0 30px', fontSize: 68, fontWeight: 900, lineHeight: '94px' }}>1,000,000,000 m³</div>
      </div>
      {f >= hit && (
        <div style={{ position: 'absolute', left: 60, top: 280, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={3} x={0} y={0} w={420} h={110} font={64} sub={0} check noLb />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 410, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 60, lineHeight: '84px', display: 'flex', gap: 18, padding: '0 20px', borderRadius: 22, border: `5px solid rgba(245,159,10,${hiRow})`, background: `rgba(245,159,10,${0.12 * hiRow})` }}>
          <span style={{ color: CUBE }}>1,000,000,000</span>
          <span style={{ color: NAVY }}>× 0.5 g</span>
          <span style={{ color: C.muted, opacity: 1 - ease(f, grams - 2, 4) }}>= ?</span>
        </div>
        {f >= grams && <div style={{ fontSize: 60, lineHeight: '80px', color: NAVY, transform: `scale(${pop(f, grams)})` }}>= 500,000,000 g</div>}
        {f >= kg && <div style={{ fontSize: 76, lineHeight: '96px', color: '#fff', background: C.green, borderRadius: 26, padding: '0 30px', transform: `scale(${pop(f, kg)})`, boxShadow: '0 10px 26px rgba(33,196,93,0.35)' }}>= 500,000 kg</div>}
        {f >= lb && <div style={{ fontSize: 62, lineHeight: '84px', color: AMBER_INK, transform: `scale(${pop(f, lb)})` }}>≈ 1.1 million lb</div>}
      </div>
      {f >= l1 + 6 && (
        <div style={{ position: 'absolute', left: 716, top: 776, transform: `scale(${pop(f, l1 + 6)}) rotate(-4deg)`, background: DROP_INK, color: '#fff', borderRadius: 22, padding: '4px 22px', fontSize: 56, fontWeight: 900, lineHeight: '62px', textAlign: 'center', whiteSpace: 'nowrap' }}>tiny drops<br />add up</div>
      )}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      <Sfx at={grams} src={SFX.click} volume={0.28} />
      <Sfx at={kg} src={SFX.click} volume={0.32} />
      <Sfx at={lb} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={270} y={335} start={chime} seed={21} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.22} />
      {[0, 1, 2, 3, 4, 5].map((k) => <Sfx key={k} at={l1 + 9 * (k + 2)} src={SFX.click} volume={0.2} />)}
    </>
  );
};

// ---------- bonus: tiny droplets, rising air ----------
const BDROPS: [number, number, number][] = [
  [200, 600, 52], [420, 520, 40], [640, 610, 58], [830, 520, 36], [320, 760, 34], [560, 790, 44], [760, 770, 30],
];

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const inP = ease(f, 2, 14);
  const hover = 30; // ~"it doesn't fall"
  const air = 66; // ~"because"
  const tiny = 92; // ~"so tiny"
  const rising = 108; // ~"rising air holds them up"
  const airP = ease(f, air, 16);
  const boost = ease(f, rising, 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, 0, 0, 10), transform: 'scale(0.62)', transformOrigin: `${ORIGIN[0]}px 1290px` }}>
        <BigScene f={f + 770} zoom={1} cloudO={1} cubeP={1} km={[0, 0, 0]} dropsN={160} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `scale(${1.3 - 0.3 * inP})`, transformOrigin: '540px 700px' }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <marker id="cw-up" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={C.primary} /></marker>
          </defs>
          <rect x="20" y="380" width="1040" height="958" rx="60" fill="#eef2f9" />
          {BDROPS.map(([x, y, r], k) => {
            const dip = f < hover ? 0 : 10 * Math.sin((f - hover) / 6 + k) * Math.exp(-(f - hover) / 40);
            const yy = y + dip + 6 * Math.sin(f / 15 + k);
            return (
              <g key={k}>
                <circle cx={x} cy={yy} r={r} fill={DROP} />
                <ellipse cx={x - r * 0.35} cy={yy - r * 0.35} rx={r * 0.25} ry={r * 0.16} fill="#ffffff" opacity={0.7} transform={`rotate(-35 ${x - r * 0.35} ${yy - r * 0.35})`} />
              </g>
            );
          })}
          {airP > 0.01 && [150, 330, 510, 690, 860].map((x, k) => {
            const y0 = 1250;
            const len = 300 + 60 * boost;
            const shift = ((f * (2 + 3 * boost) + k * 37) % 60);
            return (
              <g key={x} opacity={airP}>
                <line x1={x} y1={y0 - shift} x2={x} y2={y0 - len * airP - shift} stroke={C.primary} strokeWidth={10 + 4 * boost} strokeLinecap="round" markerEnd="url(#cw-up)" />
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 280, opacity: inP, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      <Tag at={tiny} f={f} x={500} y={282} bg={DROP_INK} size={56}>each: a few µm</Tag>
      {f >= rising && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1130, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(f, rising)})`, background: C.primary, color: '#fff', borderRadius: 24, padding: '0 26px', fontSize: 58, fontWeight: 900, lineHeight: '80px', whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(12,194,129,0.35)' }}>rising air holds them up</div>
        </div>
      )}
      <Note o={inP} text="simplified drawing, not to scale" x={60} y={1286} />
      <Sfx at={0} src={SFX.whoosh} volume={0.28} />
      <Sfx at={air} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tiny} src={SFX.click} volume={0.28} />
      <Sfx at={rising} src={SFX.click} volume={0.3} />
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
      <HookCloud />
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

/** Cover (1080x1920): the question, the cloud and the four weight chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1060} size={94} weight={900} align="center" style={{ lineHeight: 1.05, whiteSpace: 'nowrap' }}>{HEADLINE}</Text>
    <div style={{ position: 'absolute', left: 540 - 170, top: 530 }}><Cloud w={340} /></div>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[780, 1080][Math.floor(i / 2)]} w={450} h={270} font={72} sub={52} />
    ))}
  </AbsoluteFill>
);
