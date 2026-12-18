// Fun Science short "Fill the Sun!" (1080x1920, ~41 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order About 100 / 1,000 / 100,000 / 1.3 million) under a Sun and a
// tiny Earth (not to scale); `aha` is a counting model of little Earth cells: a row of 100 across the Sun's width (counter
// 100?), the row sweeps down into a flat 100 x 100 square (10,000), the square tilts into an isometric view and 100 layers
// stack into a cube while "100 x 100 x 100" appears term by term (1,000,000); `reveal` pops chip D on "one" (point three
// million), the counter jumps to "≈ 1.3 million", the 100s become 109s, then width / height / depth arrows each "×109";
// `bonus` levels a balance: one Sun vs 333,000 Earths (mass); `end` cuts back to the hook layout (loop).
// Drawings are ours (flat SVG). Sources: see brief.md (NASA Sun facts, NSSDC Sun fact sheet).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-17-earths-in-sun';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const OCEAN = '#2f7de1';
const OCEAN_RIM = '#1f5fb8';
const LAND = '#2fb36b';
const GAP = '#d6e4f8';
const SUN = '#ffc933';
const SUN_RIM = '#f59f0a';
const SUN_INK = '#c56a00';
const HEADLINE = 'Fill the Sun!';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ---------- drawings (flat SVG, ours) ----------
const EarthIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', flexShrink: 0 }}>
    <circle cx="50" cy="50" r="45" fill={OCEAN} stroke={OCEAN_RIM} strokeWidth="6" />
    <path d="M28 20 C44 14 54 28 47 39 C40 50 25 46 21 35 C18 28 22 23 28 20 Z" fill={LAND} />
    <path d="M60 52 C74 47 85 60 77 73 C69 84 54 79 55 67 C55 60 56 55 60 52 Z" fill={LAND} />
    <path d="M18 58 C25 55 31 62 27 69 C23 74 15 68 18 58 Z" fill={LAND} />
  </svg>
);

/** One "Earth cell" of the counting model, drawn big (the legend). */
const CellIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 1 1" style={{ display: 'block', flexShrink: 0 }}>
    <rect x="0.04" y="0.04" width="0.92" height="0.92" rx="0.16" fill={OCEAN} />
    <circle cx="0.38" cy="0.4" r="0.2" fill={LAND} />
  </svg>
);

const SunDisc: React.FC<{ cx: number; cy: number; r: number; label?: number }> = ({ cx, cy, r, label }) => (
  <>
    <div style={{ position: 'absolute', left: cx - r * 1.18, top: cy - r * 1.18, width: r * 2.36, height: r * 2.36, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,201,51,0.45) 55%, rgba(255,201,51,0) 72%)' }} />
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: '50%', background: `radial-gradient(circle at 38% 35%, #ffe07a, ${SUN} 60%, #ffb21e)`, border: `${Math.max(4, r * 0.03)}px solid ${SUN_RIM}` }} />
    {label ? <div style={{ position: 'absolute', left: cx - r, width: r * 2, top: cy - label * 0.65, textAlign: 'center', fontSize: label, fontWeight: 900, color: SUN_INK, lineHeight: 1.3 }}>Sun</div> : null}
  </>
);

// ---------- the four hook chips (bank order, equal) ----------
const CHOICES = ['100', '1,000', '100,000', '1.3 million'];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font = 62, check }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 34, border: `6px solid ${C.blue}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, scale: String(scale) }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: font * 0.68, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>
      <EarthIcon size={font * 0.7} />
      About
    </div>
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{CHOICES[i]}</div>
    {check && (
      <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [104, 516];
const GY = [905, 1105];
const CW = 396;
const CH = 180;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

/** The hook picture: the Sun and a (much too big) Earth, not to scale. */
const HookPic: React.FC = () => (
  <>
    <SunDisc cx={390} cy={712} r={160} label={70} />
    <div style={{ position: 'absolute', left: 776, top: 676 }}><EarthIcon size={34} /></div>
    <div style={{ position: 'absolute', left: 643, width: 300, top: 724, textAlign: 'center', fontSize: 46, fontWeight: 900, color: OCEAN }}>Earth</div>
    <div style={{ position: 'absolute', left: 643, width: 300, top: 792, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted }}>not to scale</div>
  </>
);

const SETTLE = 4; // frames between the cards settling in
const PUSH_ORIGIN = '900px 1000px'; // keeps the grid's right edge inside x 920 while pushing in

const HookLayout: React.FC<{ push: number | null; pulse: (i: number) => number }> = ({ push, pulse }) => {
  const body = (
    <>
      <HookPic />
      <Grid pulse={pulse} />
    </>
  );
  return (
    <>
      <FunChip />
      <Headline />
      {push === null ? body : <PushIn frames={push} origin={PUSH_ORIGIN}>{body}</PushIn>}
    </>
  );
};

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={30} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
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
      <CommentBubble text="Comment your guess!" choices={4} y={600} />
    </>
  );
};

// ---------- the counting model (Earth cells; flat top view -> isometric cube) ----------
type V = [number, number];
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (...vs: V[]): V => vs.reduce<V>((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
const mul = (v: V, k: number): V => [v[0] * k, v[1] * k];
const FLAT_X = 220; // flat square: x 220..860, 6.4 px per Earth
const FLAT_CELL = 6.4;
const ISO = { o: [540, 800] as V, u: [2.944, 1.7] as V, v: [-2.944, 1.7] as V, w: [0, -3.4] as V }; // cube y 460..1140
const isoPt = (a: number, b: number, c: number): V => add(ISO.o, mul(ISO.u, a), mul(ISO.v, b), mul(ISO.w, c));
const mtx = (a: V, b: V, e: V) => `matrix(${a[0]} ${a[1]} ${b[0]} ${b[1]} ${e[0]} ${e[1]})`;

const Face: React.FC<{ w: number; h: number; shade: number }> = ({ w, h, shade }) => (
  <>
    <rect width={w} height={h} fill={GAP} />
    <rect width={w} height={h} fill="url(#eis-cell)" />
    <rect width={w} height={h} fill="url(#eis-ten)" />
    {shade > 0 && <rect width={w} height={h} fill="#0b1a3a" opacity={shade} />}
    <rect width={w} height={h} fill="none" stroke="#1b2a4a" strokeOpacity={0.55} strokeWidth={3} vectorEffect="non-scaling-stroke" />
  </>
);

const Model: React.FC<{ t: number; oy: number; cols: number; rows: number; layers: number; o?: number }> = ({ t, oy, cols, rows, layers, o = 1 }) => {
  const O = mix([FLAT_X, oy], ISO.o, t);
  const u = mix([FLAT_CELL, 0], ISO.u, t);
  const v = mix([0, FLAT_CELL], ISO.v, t);
  const w = mix([0, 0], ISO.w, t);
  const up = mul(w, -1);
  const H = layers;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: o }}>
      <defs>
        <pattern id="eis-cell" patternUnits="userSpaceOnUse" width="1" height="1">
          <rect x="0.08" y="0.08" width="0.84" height="0.84" rx="0.14" fill={OCEAN} />
          <circle cx="0.38" cy="0.4" r="0.2" fill={LAND} />
        </pattern>
        <pattern id="eis-ten" patternUnits="userSpaceOnUse" width="10" height="10">
          <path d="M0 0 H10 M0 0 V10" stroke={OCEAN_RIM} strokeWidth="0.32" fill="none" />
        </pattern>
      </defs>
      {t > 0.02 && H > 0 && (
        <>
          <g transform={mtx(v, up, add(O, mul(u, cols), mul(w, H)))}><Face w={rows} h={H} shade={0.18} /></g>
          <g transform={mtx(u, up, add(O, mul(v, rows), mul(w, H)))}><Face w={cols} h={H} shade={0.34} /></g>
        </>
      )}
      <g transform={mtx(u, v, add(O, mul(w, H)))}><Face w={cols} h={rows} shade={0} /></g>
    </svg>
  );
};

const Counter: React.FC<{ text: string; o: number; scale?: number }> = ({ text, o, scale = 1 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 60, top: 280, opacity: o, transform: `scale(${scale})`, transformOrigin: '0% 50%', background: C.ink, color: '#fff', borderRadius: 28, padding: '6px 32px 6px 18px', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
      <EarthIcon size={58} />
      {text}
    </div>
  );

const Legend: React.FC<{ o: number }> = ({ o }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', right: 40, top: 286, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, transformOrigin: '100% 50%', display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `4px solid ${C.line}`, borderRadius: 24, padding: '8px 24px 8px 16px', fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      <CellIcon size={54} />= 1 Earth
    </div>
  );

const ModelNote: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: 'absolute', left: 60, top: 1288, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o }}>counting model · not to scale</div>
);

/** Big "n × n × n", term by term (each term 0..1). */
const Formula: React.FC<{ n: string; terms: [number, number, number]; color?: string }> = ({ n, terms, color = C.ink }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1170, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: 86, fontWeight: 900, color, lineHeight: '104px', whiteSpace: 'nowrap' }}>
    {terms.map((p, k) => (
      <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, p * 2), transform: `scale(${p})` }}>
        {k > 0 && <span style={{ color: C.muted }}>×</span>}
        <span>{n}</span>
      </div>
    ))}
  </div>
);

/** A pill on a cube edge: optional word (width / height / depth) over the value. */
const EdgePill: React.FC<{ c: V; p: number; value: string; color: string; word?: string; wo?: number }> = ({ c, p, value, color, word, wo = 0 }) =>
  p <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: c[0], top: c[1], transform: `translate(-50%, -50%) scale(${p})`, background: C.card, border: `5px solid ${color}`, borderRadius: 24, padding: '2px 22px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.18)' }}>
      {word && wo > 0.01 && <div style={{ fontSize: 36, fontWeight: 900, color, lineHeight: 1.15, opacity: wo }}>{word}</div>}
      <div style={{ fontSize: 58, fontWeight: 900, color: C.ink, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{value}</div>
    </div>
  );

// edges of the full cube: width = front-left ground edge, depth = front-right ground edge, height = left vertical edge
const WIDTH_C = '#7b61ff';
const DEPTH_C = '#0cc281';
const HEIGHT_C = '#ef4343';
const PILL_W: V = isoPt(50, 100, 30); // on the front-left face
const PILL_D: V = isoPt(100, 50, 30); // on the front-right face
const PILL_H: V = isoPt(0, 100, 55); // on the left vertical edge

const EdgeArrows: React.FC<{ p: [number, number, number] }> = ({ p }) => {
  const arrow = (a: V, b: V, off: V, color: string, q: number) => {
    if (q <= 0.01) return null;
    const m = mul(add(a, b), 0.5);
    const A = add(m, mul(add(a, mul(m, -1)), q), off);
    const B = add(m, mul(add(b, mul(m, -1)), q), off);
    const d = add(B, mul(A, -1));
    const len = Math.hypot(d[0], d[1]);
    const ux: V = [d[0] / len, d[1] / len];
    const nx: V = [-ux[1], ux[0]];
    const head = (tip: V, dir: V) => {
      const back = add(tip, mul(dir, -26));
      const l = add(back, mul(nx, 16));
      const r = add(back, mul(nx, -16));
      return <path d={`M${l[0]} ${l[1]} L${tip[0]} ${tip[1]} L${r[0]} ${r[1]} Z`} fill={color} />;
    };
    return (
      <g>
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#fff" strokeWidth={18} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={10} strokeLinecap="round" />
        {head(B, ux)}
        {head(A, mul(ux, -1))}
      </g>
    );
  };
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      {arrow(isoPt(0, 100, 0), isoPt(100, 100, 0), [-14, 24], WIDTH_C, p[0])}
      {arrow(isoPt(0, 100, 0), isoPt(0, 100, 100), [-22, 0], HEIGHT_C, p[1])}
      {arrow(isoPt(100, 100, 0), isoPt(100, 0, 0), [14, 24], DEPTH_C, p[2])}
    </svg>
  );
};

// ---------- aha ----------
// lines: L0 0 (125) · L1 129 (154) · L2 287 (124) · L3 414 (69); scene 495
const SUN_C: V = [540, 790];
const SUN_R = 320; // the row of 100 Earths spans the Sun's width (x 220..860)
const CHUNK = (k: number) => 30 + 5 * k; // 10 chunks of 10 Earths (~"a hundred times wider")
const ROW_UP = 138; // row slides up to the square's top edge
const SWEEP0 = 175; // "A hundred rows"
const SWEEP_N = 62;
const TILT0 = 296; // "the Sun is a ball"
const TILT_N = 38;
const STACK0 = 340; // "stack a hundred of those squares"
const STACK_N = 136; // reaches 100 layers at L3 end (~476)
const TERMS = [416, 438, 460]; // "A hundred, / times a hundred, / times a hundred!"
const HIT = 7; // reveal: "About ONE point three million"

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sunP = pop(f, 0);
  const sunO = f < ROW_UP ? 1 : 1 - ease(f, ROW_UP, 60);
  const chunks = CHUNK(0) > f ? 0 : Math.min(10, Math.floor((f - CHUNK(0)) / 5) + 1);
  const oy = SUN_C[1] - FLAT_CELL / 2 + (470 - (SUN_C[1] - FLAT_CELL / 2)) * ease(f, ROW_UP, 18);
  const rows = Math.round(1 + 99 * ease(f, SWEEP0, SWEEP_N));
  const t = ease(f, TILT0, TILT_N);
  const layers = Math.round(1 + 99 * ease(f, STACK0, STACK_N));
  let text = '';
  if (f < SWEEP0) text = fmt(chunks * 10) + (f >= 94 ? '?' : '');
  else if (f < STACK0) text = fmt(rows * 100);
  else text = fmt(layers * 10000);
  const qPop = f >= 94 && f < SWEEP0 ? pop(f, 94) : 1;
  const rowTag = ease(f, 142, 8) * fadeTo(f, SWEEP0, 0, 8);
  const sq = ease(f, SWEEP0 + SWEEP_N + 2, 10) * fadeTo(f, TILT0, 0, 10);
  const term = (k: number) => (f >= TERMS[k] ? pop(f, TERMS[k]) : 0);
  return (
    <>
      {sunO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: sunO, transform: `scale(${0.7 + 0.3 * sunP})`, transformOrigin: `${SUN_C[0]}px ${SUN_C[1]}px` }}>
          <SunDisc cx={SUN_C[0]} cy={SUN_C[1]} r={SUN_R} />
          <div style={{ position: 'absolute', left: SUN_C[0] - 200, width: 400, top: SUN_C[1] - 150, textAlign: 'center', fontSize: 72, fontWeight: 900, color: SUN_INK, opacity: fadeTo(f, CHUNK(0), 0.35, 10) }}>Sun</div>
        </div>
      )}
      {chunks > 0 && (
        <Model t={t} oy={oy} cols={f < SWEEP0 ? chunks * 10 : 100} rows={f < SWEEP0 ? 1 : rows} layers={f < STACK0 ? 1 : layers} />
      )}
      {f >= 60 && f < ROW_UP + 10 && (
        <div style={{ position: 'absolute', left: SUN_C[0] - 300, width: 600, top: SUN_C[1] + 30, textAlign: 'center', fontSize: 58, fontWeight: 900, color: SUN_INK, opacity: ease(f, 60, 8) * fadeTo(f, ROW_UP, 0, 8) }}>
          100 Earths wide
        </div>
      )}
      {rowTag > 0.01 && (
        <div style={{ position: 'absolute', left: FLAT_X, top: 380, opacity: rowTag, background: C.violet, color: '#fff', borderRadius: 22, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>just 1 row</div>
      )}
      {sq > 0.01 && (
        <div style={{ position: 'absolute', left: 60, width: 960, top: 1128, textAlign: 'center', fontSize: 76, fontWeight: 900, color: C.ink, opacity: sq, transform: `scale(${0.8 + 0.2 * sq})` }}>100 × 100</div>
      )}
      <Counter text={text} o={ease(f, CHUNK(0), 8)} scale={qPop} />
      <Legend o={ease(f, 20, 10)} />
      <ModelNote o={ease(f, 10, 10)} />
      <EdgePill c={PILL_W} p={term(0)} value="100" color={WIDTH_C} />
      <EdgePill c={PILL_D} p={term(1)} value="100" color={DEPTH_C} />
      <EdgePill c={PILL_H} p={term(2)} value="100" color={HEIGHT_C} />
      <Formula n="100" terms={[term(0), term(1), term(2)]} />
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={20} src={SFX.click} volume={0.22} />
      {Array.from({ length: 10 }, (_, k) => <Sfx key={k} at={CHUNK(k)} src={SFX.click} volume={0.2} />)}
      <Sfx at={94} src={SFX.click} volume={0.3} />
      <Sfx at={ROW_UP} src={SFX.whoosh} volume={0.22} />
      <Sfx at={SWEEP0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={SWEEP0 + SWEEP_N + 2} src={SFX.click} volume={0.3} />
      <Sfx at={TILT0} src={SFX.whoosh} volume={0.25} />
      {Array.from({ length: 9 }, (_, k) => <Sfx key={k} at={Math.round(STACK0 + ((k + 1) * STACK_N) / 10)} src={SFX.click} volume={0.2} />)}
      {TERMS.map((tt, k) => <Sfx key={k} at={tt} src={SFX.click} volume={0.3} />)}
      <Sfx at={scene.frames - 31 + HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal: about 1.3 million (109 x 109 x 109), width / height / depth ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 0.3); // after "Earths!"
  const swap = at(scene, 0, 0.5); // "a hundred nine times wider"
  const wA = at(scene, 1, 0.02); // "Width,"
  const hA = at(scene, 1, 0.12); // "height"
  const dA = at(scene, 1, 0.24); // "depth"
  const n = f >= swap ? '109' : '100';
  const swapP = f >= swap ? pop(f, swap) : 1;
  const val = (start: number) => (f >= start ? '×109' : n);
  return (
    <>
      <Model t={1} oy={470} cols={100} rows={100} layers={100} />
      <Counter text={f >= HIT ? '≈ 1.3 million' : '1,000,000'} o={1} scale={f >= HIT ? 0.6 + 0.4 * pop(f, HIT) : 1} />
      <Legend o={fadeTo(f, 0, 0, 6)} />
      <ModelNote o={1} />
      <EdgeArrows p={[ease(f, wA, 10), ease(f, hA, 10), ease(f, dA, 10)]} />
      <EdgePill c={PILL_W} p={f >= wA ? pop(f, wA) : swapP} value={val(wA)} word="width" wo={ease(f, wA, 6)} color={WIDTH_C} />
      <EdgePill c={PILL_D} p={f >= dA ? pop(f, dA) : swapP} value={val(dA)} word="depth" wo={ease(f, dA, 6)} color={DEPTH_C} />
      <EdgePill c={PILL_H} p={f >= hA ? pop(f, hA) : swapP} value={val(hA)} word="height" wo={ease(f, hA, 6)} color={HEIGHT_C} />
      <Formula n={n} terms={[swapP, swapP, swapP]} color={f >= swap ? SUN_INK : C.ink} />
      {f >= HIT && (
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${pop(f, HIT)})`, transformOrigin: '840px 355px' }}>
          <Chip i={3} x={640} y={272} w={400} h={166} font={58} check />
        </div>
      )}
      <Sfx at={HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={swap} src={SFX.click} volume={0.3} />
      {[wA, hA, dA].map((s, k) => <Sfx key={k} at={s} src={SFX.click} volume={0.28} />)}
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={840} y={360} start={chime} seed={17} />
    </>
  );
};

// ---------- bonus: a balance, one Sun vs 333,000 Earths (mass) ----------
const PIV: V = [490, 640];
const ARM_L = 300;
const HANG = 230;
const PILE = [5, 4, 3, 2, 1];
const PILE_N = 15;

const Balance: React.FC<{ ang: number; pile: number; sunP: number }> = ({ ang, pile, sunP }) => {
  const a = (ang * Math.PI) / 180;
  const L: V = [PIV[0] - ARM_L * Math.cos(a), PIV[1] + ARM_L * Math.sin(a)];
  const R: V = [PIV[0] + ARM_L * Math.cos(a), PIV[1] - ARM_L * Math.sin(a)];
  const pan = (e: V) => {
    const y = e[1] + HANG;
    return (
      <g>
        <line x1={e[0]} y1={e[1]} x2={e[0] - 108} y2={y} stroke="#9aa3b5" strokeWidth={5} />
        <line x1={e[0]} y1={e[1]} x2={e[0] + 108} y2={y} stroke="#9aa3b5" strokeWidth={5} />
        <path d={`M${e[0] - 120} ${y} L${e[0] + 120} ${y} Q${e[0] + 100} ${y + 38} ${e[0]} ${y + 40} Q${e[0] - 100} ${y + 38} ${e[0] - 120} ${y} Z`} fill="#6b7686" />
      </g>
    );
  };
  const shown = Math.round(pile * PILE_N);
  const balls: React.ReactNode[] = [];
  let k = 0;
  PILE.forEach((cnt, row) => {
    for (let j = 0; j < cnt; j++) {
      if (k < shown) {
        const cx = R[0] + (j - (cnt - 1) / 2) * 42;
        const cy = R[1] + HANG - 22 - row * 37;
        balls.push(<g key={k} transform={`translate(${cx - 22} ${cy - 22})`}><svg width="44" height="44" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill={OCEAN} stroke={OCEAN_RIM} strokeWidth="6" /><path d="M28 20 C44 14 54 28 47 39 C40 50 25 46 21 35 C18 28 22 23 28 20 Z" fill={LAND} /><path d="M60 52 C74 47 85 60 77 73 C69 84 54 79 55 67 C55 60 56 55 60 52 Z" fill={LAND} /></svg></g>);
      }
      k++;
    }
  });
  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <path d={`M${PIV[0] - 26} ${PIV[1]} L${PIV[0] + 26} ${PIV[1]} L${PIV[0] + 16} 1160 L${PIV[0] - 16} 1160 Z`} fill="#8a94a3" />
        <rect x={PIV[0] - 130} y={1150} width={260} height={40} rx={14} fill="#6b7686" />
        {pan(L)}
        {pan(R)}
        <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke="#4b5566" strokeWidth={22} strokeLinecap="round" />
        <circle cx={PIV[0]} cy={PIV[1]} r={20} fill={C.amber} stroke="#fff" strokeWidth={6} />
        {balls}
      </svg>
      {sunP > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${sunP})`, transformOrigin: `${L[0]}px ${L[1] + HANG}px` }}>
          <SunDisc cx={L[0]} cy={L[1] + HANG - 112} r={106} label={54} />
        </div>
      )}
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inP = ease(f, 0, 12);
  const sunAt = at(scene, 0, 0.14); // "the Sun"
  const p0 = at(scene, 0, 0.3);
  const p1 = at(scene, 0, 0.74); // after "...thirty-three thousand"
  const pile = ease(f, p0, p1 - p0);
  const ang = 14 * (1 - pile);
  const lvl = at(scene, 0, 0.84);
  const num = Math.round((333000 * pile) / 1000) * 1000;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateX(${(1 - inP) * 240}px)` }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>Mass</div>
      <Balance ang={ang} pile={pile} sunP={f >= sunAt ? pop(f, sunAt) : 0} />
      {f >= p0 && (
        <div style={{ position: 'absolute', right: 40, top: 478, transform: `scale(${pop(f, p0)})`, transformOrigin: '100% 50%', display: 'flex', alignItems: 'center', gap: 12, background: OCEAN, color: '#fff', borderRadius: 26, padding: '4px 26px 4px 14px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          <EarthIcon size={52} />
          {fmt(num)} Earths
        </div>
      )}
      {f >= lvl && (
        <div style={{ position: 'absolute', left: PIV[0] - 200, width: 400, top: 1010, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, lvl)})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 22, padding: '2px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>balanced!</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 60, top: 1240, fontSize: 32, fontWeight: 800, color: C.muted }}>simplified drawing · not to scale</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={sunAt} src={SFX.click} volume={0.28} />
      {Array.from({ length: 5 }, (_, k) => <Sfx key={k} at={Math.round(p0 + ((p1 - p0) * k) / 5)} src={SFX.click} volume={0.2} />)}
      <Sfx at={lvl} src={SFX.click} volume={0.3} />
    </div>
  );
};

// End: back to the hook's layout (fully there from frame 0, no push) so the replay lands on frame 0 (loop);
// the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout push={null} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={600} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, the Sun picture and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={385} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    <HookPic />
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[920, 1140][Math.floor(i / 2)]} w={460} h={196} font={70} />
    ))}
  </AbsoluteFill>
);
