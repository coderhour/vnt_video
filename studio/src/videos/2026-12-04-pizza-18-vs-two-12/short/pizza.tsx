// Fun Math short #5 "One 18-inch pizza or two 12-inch pizzas?" (1080x1920, ~38 s, short-only: no long video), shared by the
// EN short (./Short.tsx) and the zh cut (../../2026-12-04-pizza-18-vs-two-12-zh/short/Short.tsx): text in T, scene timing from at().
// Question math_fun_facts:m-006 (banks/math_fun_facts.json; numbers in ../brief.md).
// Guess-first: the hook shows the three pizzas to scale and three chips in bank order. `aha` (30 px per inch): A = πr²,
// pizza 1 slides into the middle of the 18" one (fits the circle r = 6), pizza 2 is cut into 8 slices that fly over and
// morph, with constant area, into the ring r = 6…√72; the uncovered ring √72…9 (9π ≈ 28 sq in) glows. `reveal`: 254 vs
// 226, chip B. `bonus`: the big crust shrinks to 17" (r 8.5 > √72): still more, 227 vs 226. `end` = the hook grid (loop).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';

export type Lang = 'en' | 'zh';

const T = {
  en: {
    badge: 'Fun Math', guess: 'Comment your guess!', share: 'Send it to a friend!',
    q: <>Which is <span style={{ color: C.violet }}>more pizza</span>?</>,
    cond: 'Round · same price · same thickness · size = diameter',
    choices: ['Two 12-inch pizzas', 'One 18-inch pizza', 'Exactly the same'],
    inch: (n: number) => `${n} in`, sq: (n: number) => `${n} sq in`, unit: ' sq in',
    leftover: 'left over!', more: '12.5% more pizza', trap: '12 + 12 = 24 > 18', trap2: 'but area grows with the square',
    one18: 'One 18 in', two12: 'Two 12 in', one17: 'One 17 in',
  },
  zh: {
    badge: '趣味数学', guess: '评论你的猜测！', share: '转发给朋友试试！',
    q: <>哪边的<span style={{ color: C.violet }}>披萨更多</span>？</>,
    cond: '价钱一样 · 厚度一样 · 圆形披萨 · 尺寸指直径',
    choices: ['两个12英寸披萨', '一个18英寸披萨', '一样多'],
    inch: (n: number) => `${n}英寸`, sq: (n: number) => `${n}平方英寸`, unit: '平方英寸',
    leftover: '空出来了！', more: '多出12.5%', trap: '12 + 12 = 24 > 18', trap2: '可面积按平方增长',
    one18: '一个18英寸', two12: '两个12英寸', one17: '一个17英寸',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const CHIP_COLORS = [C.violet, C.blue, C.amber];
const CRUST = '#e2a24f';
const CRUST_DARK = '#b97a2e';
const CHEESE = '#ffd866';
const PEPPERONI = '#d9483b';
const PEPPER = '#3fae5a';

// ---------- pizza drawing: 8 wedges, each an annular sector (rin = 0 for a whole pizza) ----------
type Pt = [number, number];
const polar = (c: Pt, r: number, a: number): Pt => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const sector = (c: Pt, rin: number, rout: number, a0: number, a1: number) => {
  const [ox0, oy0] = polar(c, rout, a0);
  const [ox1, oy1] = polar(c, rout, a1);
  if (rin < 0.5) return `M${c[0]},${c[1]} L${ox0},${oy0} A${rout},${rout} 0 0 1 ${ox1},${oy1} Z`;
  const [ix0, iy0] = polar(c, rin, a0);
  const [ix1, iy1] = polar(c, rin, a1);
  return `M${ix0},${iy0} L${ox0},${oy0} A${rout},${rout} 0 0 1 ${ox1},${oy1} L${ix1},${iy1} A${rin},${rin} 0 0 0 ${ix0},${iy0} Z`;
};
const N = 8;
const WEDGE = (2 * Math.PI) / N;
// toppings per wedge: (u = radial fraction of the area-preserving map, v = angle fraction)
const TOPS: [number, number][][] = Array.from({ length: N }, (_, k) => (k % 2 === 0 ? [[0.42, 0.62], [0.74, 0.3]] : [[0.5, 0.3], [0.76, 0.72]]));

/** One wedge of a pizza of radius R (px) whose centre is c, morphed to inner radius rin: every point keeps its share of
 * the area (r' = √(rin² + u²R²)), so the piece's area never changes. */
const Wedge: React.FC<{ c: Pt; R: number; rin: number; k: number; topping: string; cut?: boolean }> = ({ c, R, rin, k, topping, cut }) => {
  const a0 = -Math.PI / 2 + k * WEDGE;
  const a1 = a0 + WEDGE;
  const r = (u: number) => Math.sqrt(rin * rin + u * u * R * R);
  const seam = cut ? '#fff4d6' : CHEESE;
  return (
    <g>
      <path d={sector(c, rin, r(1), a0 - 0.002, a1 + 0.002)} fill={CRUST} stroke={cut ? '#fff4d6' : CRUST} strokeWidth={cut ? 3 : 1} />
      <path d={sector(c, rin, r(0.86), a0, a1)} fill={CHEESE} stroke={seam} strokeWidth={cut ? 3 : 1} />
      {TOPS[k].map(([u, v], i) => {
        const [x, y] = polar(c, r(u), a0 + v * WEDGE);
        return <circle key={i} cx={x} cy={y} r={R * 0.1} fill={topping} />;
      })}
    </g>
  );
};

const Pizza: React.FC<{ c: Pt; R: number; topping?: string; outline?: boolean }> = ({ c, R, topping = PEPPERONI, outline }) => (
  <g style={outline ? { filter: 'drop-shadow(0 6px 10px rgba(60,40,10,0.35))' } : undefined}>
    {outline && <circle cx={c[0]} cy={c[1]} r={R + 3} fill="#fff" />}
    {Array.from({ length: N }, (_, k) => <Wedge key={k} c={c} R={R} rin={0} k={k} topping={topping} />)}
    <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={CRUST_DARK} strokeWidth={2} strokeOpacity={0.5} />
  </g>
);

/** Diameter line with a label pill (the size is the distance across). */
const Diameter: React.FC<{ c: Pt; R: number; label: string; o: number; font: number }> = ({ c, R, label, o, font }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={c[0] - R + 8} y1={c[1]} x2={c[0] + R - 8} y2={c[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <circle cx={c[0] - R + 8} cy={c[1]} r={9} fill={C.ink} />
      <circle cx={c[0] + R - 8} cy={c[1]} r={9} fill={C.ink} />
    </svg>
    <div style={{ position: 'absolute', left: c[0] - 200, width: 400, top: c[1] - font * 1.55, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `4px solid ${C.ink}`, borderRadius: 18, padding: '0 16px', fontSize: font, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  </div>
);

/** Radius line from the centre to the right edge, with "r = n". */
const Radius: React.FC<{ c: Pt; R: number; n: number; o: number; font: number }> = ({ c, R, n, o, font }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={c[0]} y1={c[1]} x2={c[0] + R - 6} y2={c[1]} stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
      <circle cx={c[0]} cy={c[1]} r={10} fill={C.violet} />
    </svg>
    <div style={{ position: 'absolute', left: c[0] + R / 2 - 150, width: 300, top: c[1] + 14, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, borderRadius: 18, padding: '0 16px', fontSize: font, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', fontStyle: 'italic' }}>r = {n}</div>
    </div>
  </div>
);

// ---------- hook grid: the pizzas to scale (20 px per inch) and three chips ----------
const HS = 20;
const H_SMALL: Pt[] = [[180, 740], [432, 740]];
const H_BIG: Pt = [800, 740];

const ChoiceChip: React.FC<{ i: number; y: number; scale?: number; mark?: 'check' | 'cross'; strike?: boolean; x?: number; w?: number }> = ({ i, y, scale = 1, mark, strike, x = 60, w = 860 }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 112, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${CHIP_COLORS[i]}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px', scale: String(scale) }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: CHIP_COLORS[i], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{'ABC'[i]}</div>
      <div style={{ fontSize: 58, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', position: 'relative' }}>
        {t.choices[i]}
        {strike && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, marginTop: -5, background: C.red, borderRadius: 5, transform: 'rotate(-4deg)' }} />}
      </div>
      {mark && (
        <div style={{ position: 'absolute', right: -16, top: -18, width: 64, height: 64, borderRadius: 32, background: mark === 'check' ? C.green : C.red, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark === 'check' ? '✓' : '✕'}</div>
      )}
    </div>
  );
};

const CHIP_Y = [955, 1082, 1209];

const HookPizzas: React.FC = () => {
  const t = useT();
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {H_SMALL.map((c, i) => <Pizza key={i} c={c} R={6 * HS} topping={PEPPER} />)}
        <Pizza c={H_BIG} R={9 * HS} />
      </svg>
      {H_SMALL.map((c, i) => <Diameter key={i} c={c} R={6 * HS} label={t.inch(12)} o={1} font={40} />)}
      <Diameter c={H_BIG} R={9 * HS} label={t.inch(18)} o={1} font={46} />
      <div style={{ position: 'absolute', left: 560, width: 60, top: 710, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.muted }}>vs</div>
    </>
  );
};

const Grid: React.FC<{ scale?: (i: number) => number }> = ({ scale = () => 1 }) => (
  <>{[0, 1, 2].map((i) => <ChoiceChip key={i} i={i} y={CHIP_Y[i]} scale={scale(i)} />)}</>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Question: React.FC<{ y?: number; size?: number }> = ({ y = 375, size = 90 }) => (
  <Text x={540} y={y} w={1000} size={size} weight={900} align="center" style={{ lineHeight: 1.1 }}>
    {useT().q}
  </Text>
);

const Cond: React.FC<{ y?: number; size?: number; o?: number }> = ({ y = 488, size = 33, o = 1 }) => (
  <div style={{ position: 'absolute', left: 60, width: 960, top: y, textAlign: 'center', fontSize: size, fontWeight: 700, color: C.muted, opacity: o, lineHeight: 1.2 }}>{useT().cond}</div>
);

const SETTLE = 4;

const HookBody: React.FC<{ scale: (i: number) => number }> = ({ scale }) => (
  <>
    <FunChip />
    <Question />
    <Cond />
    <HookPizzas />
    <Grid scale={scale} />
  </>
);

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <Cond />
      <PushIn frames={30} origin="540px 900px">
        <HookPizzas />
        <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <Cond />
      <PushIn frames={1} origin="540px 900px">
        <HookPizzas />
        <Grid scale={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text={useT().guess} choices={3} y={560} />
    </>
  );
};

// ---------- the overlay (30 px per inch) ----------
const S = 30;
const BIG: Pt = [540, 1015];
const P1: Pt = [300, 575];
const P2: Pt = [780, 575];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

type Overlay = { move1: number; cut: number; fly: number[]; morph: number[]; bigIn: number; ring: number };
const DONE_OVERLAY: Overlay = { move1: 1, cut: 1, fly: Array(N).fill(1), morph: Array(N).fill(1), bigIn: 9, ring: 1 };

const Board: React.FC<{ o: Overlay; f: number }> = ({ o, f }) => {
  const Rbig = o.bigIn * S;
  const rRing = Math.sqrt(72) * S; // the reshaped slices end here
  const pulse = 0.55 + 0.45 * Math.sin((f / 30) * Math.PI * 2);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <Pizza c={BIG} R={Rbig} />
      {o.ring > 0 && Rbig > rRing + 0.5 && (
        <path d={`${sector(BIG, rRing, Rbig, -Math.PI / 2, Math.PI / 2 - 0.0001)} ${sector(BIG, rRing, Rbig, Math.PI / 2, 1.5 * Math.PI - 0.0001)}`} fill={C.red} fillOpacity={0.55 * o.ring * pulse} stroke={C.red} strokeWidth={3} strokeOpacity={o.ring} />
      )}
      <Pizza c={lerpPt(P1, BIG, o.move1)} R={6 * S} topping={PEPPER} outline />
      <g style={{ filter: 'drop-shadow(0 6px 10px rgba(60,40,10,0.35))' }}>
        {Array.from({ length: N }, (_, k) => {
          const mid = -Math.PI / 2 + (k + 0.5) * WEDGE;
          const spread = 18 * o.cut * (1 - o.morph[k]);
          const c0 = lerpPt(P2, BIG, o.fly[k]);
          const c: Pt = [c0[0] + spread * Math.cos(mid), c0[1] + spread * Math.sin(mid)];
          return <Wedge key={k} c={c} R={6 * S} rin={6 * S * o.morph[k]} k={k} topping={PEPPER} cut={o.cut > 0} />;
        })}
      </g>
    </svg>
  );
};

const Formula: React.FC<{ o: number; y?: number }> = ({ o, y = 290 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
    <div style={{ background: '#fff', border: `6px solid ${C.violet}`, borderRadius: 26, padding: '0 36px', fontSize: 72, fontWeight: 900, color: C.violet, fontStyle: 'italic', fontFamily: 'Georgia, serif' }}>A = πr²</div>
  </div>
);

// Aha plan (scene frames): labels on line 0 (diameters, then the formula + radii halfway), pizza 1 slides on line 1,
// pizza 2 cuts and its slices fly + morph on line 2, the left-over ring glows and the camera zooms on it on line 3.
const ahaPlan = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const formula = at(scene, 0, 0.5);
  const move = at(scene, 1, 0.1);
  const cut = at(scene, 2, 0.05);
  const flyStart = cut + 12;
  const flyAt = (k: number) => flyStart + k * 5;
  const morphAt = (k: number) => flyAt(k) + 14;
  const ring = at(scene, 3, 0.05);
  return { formula, move, cut, flyAt, morphAt, ring };
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const p = ahaPlan(scene);
  const o: Overlay = {
    move1: ease(f, p.move, 22),
    cut: ease(f, p.cut, 10),
    fly: Array.from({ length: N }, (_, k) => ease(f, p.flyAt(k), 14)),
    morph: Array.from({ length: N }, (_, k) => ease(f, p.morphAt(k), 14)),
    bigIn: 9,
    ring: ease(f, p.ring, 10),
  };
  const labels = fadeTo(f, p.move - 6, 0, 8);
  const radii = ease(f, p.formula, 10) * labels;
  const zoomIn = ease(f, p.ring + 8, 16);
  const zoomOut = ease(f, scene.frames - 16, 14);
  const z = 1 + 0.35 * zoomIn * (1 - zoomOut);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '812px 1135px' }}>
        <Board o={o} f={f} />
        <Diameter c={P1} R={6 * S} label={t.inch(12)} o={labels * (1 - radii)} font={46} />
        <Diameter c={P2} R={6 * S} label={t.inch(12)} o={labels * (1 - radii)} font={46} />
        <Diameter c={BIG} R={9 * S} label={t.inch(18)} o={labels * (1 - radii)} font={52} />
        <Radius c={P1} R={6 * S} n={6} o={radii} font={48} />
        <Radius c={P2} R={6 * S} n={6} o={radii} font={48} />
        <Radius c={BIG} R={9 * S} n={9} o={radii} font={52} />
      </div>
      <Formula o={ease(f, p.formula, 10)} />
      {/* the uncovered ring: a label pointing at it */}
      <div style={{ position: 'absolute', left: 380, width: 420, top: 575, display: 'flex', justifyContent: 'center', opacity: zoomIn * (1 - zoomOut), transform: `scale(${pop(f, p.ring + 12)})` }}>
        <div style={{ position: 'relative', background: C.red, color: '#fff', borderRadius: 24, padding: '4px 30px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {t.leftover}
          <div style={{ position: 'absolute', left: '62%', bottom: -30, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: `32px solid ${C.red}` }} />
        </div>
      </div>
      <Sfx at={p.formula} src={SFX.click} volume={0.25} />
      <Sfx at={p.move} src={SFX.whoosh} volume={0.25} />
      <Sfx at={p.move + 20} src={SFX.click} volume={0.25} />
      <Sfx at={p.cut} src={SFX.click} volume={0.3} />
      {[0, 2, 4, 6].map((k) => <Sfx key={k} at={p.morphAt(k) + 10} src={SFX.click} volume={0.22} />)}
      <Sfx at={p.ring + 8} src={SFX.whoosh} volume={0.25} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

/** Two area cards side by side (y ≈ 420): the big pizza and the two small ones. */
const AreaCards: React.FC<{ a: number; b: number; big: number; bigLabel: string; hiBig?: boolean; y?: number }> = ({ a, b, big, bigLabel, hiBig, y = 430 }) => {
  const t = useT();
  const card = (o: number, label: string, value: number, color: string, sub?: string): React.ReactNode => (
    <div style={{ width: 440, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '10px 0', textAlign: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{label}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{value}<span style={{ fontSize: 44 }}>{t.unit}</span></div>
      {sub && <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{sub}</div>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 60, width: 960, top: y, display: 'flex', justifyContent: 'space-between' }}>
      {card(b, t.two12, 226, C.violet, `2 × ${t.sq(113)}`)}
      {card(a, bigLabel, big, hiBig ? C.green : C.blue, `π × ${big === 227 ? '8.5' : '9'}²`)}
    </div>
  );
};

const HIT = 3; // chip B pops on "One eighteen-inch pizza!"

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const aBig = ease(f, at(scene, 0, 0.42), 10);
  const aTwo = ease(f, at(scene, 0, 0.8), 10);
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const trap = f >= l1;
  return (
    <>
      <Board o={DONE_OVERLAY} f={f} />
      {!trap && f >= HIT && <ChoiceChip i={1} y={300} x={110} w={860} scale={pop(f, HIT)} mark="check" />}
      {trap && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, l1)})` }}>
          <div style={{ position: 'relative', background: '#fff', border: `6px solid ${C.red}`, borderRadius: 30, padding: '0 34px', fontSize: 66, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
            {t.trap}
            <div style={{ position: 'absolute', right: -16, top: -18, width: 60, height: 60, borderRadius: 30, background: C.red, color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</div>
          </div>
        </div>
      )}
      {trap && <div style={{ position: 'absolute', left: 0, width: 1080, top: 394, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.red, opacity: ease(f, l1 + 6, 10) }}>{t.trap2}</div>}
      <AreaCards a={aBig} b={aTwo} big={254} bigLabel={t.one18} hiBig={f >= chime} y={448} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 670, display: 'flex', justifyContent: 'center', opacity: ease(f, chime, 10) }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 46, fontWeight: 900 }}>{t.more}</div>
      </div>
      <Sfx at={HIT} src={SFX.click} volume={0.3} />
      <Sfx at={at(scene, 0, 0.42)} src={SFX.click} volume={0.22} />
      <Sfx at={at(scene, 0, 0.8)} src={SFX.click} volume={0.22} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={600} start={chime} seed={18} />
      <Sfx at={l1} src={SFX.buzz} volume={0.2} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const shrink = ease(f, at(scene, 0, 0.2), 24);
  const bigIn = 9 - 0.5 * shrink;
  const done = f >= at(scene, 0, 0.2) + 24;
  return (
    <>
      <Board o={{ ...DONE_OVERLAY, bigIn, ring: 1 - shrink }} f={f} />
      <AreaCards a={1} b={1} big={done ? 227 : 254} bigLabel={done ? t.one17 : t.one18} hiBig y={330} />
      <div style={{ opacity: shrink }}>
        <Diameter c={BIG} R={bigIn * S} label={t.inch(17)} o={1} font={52} />
      </div>
      <Sfx at={at(scene, 0, 0.2)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 0, 0.2) + 24} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook's grid so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <HookBody scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text={useT().share} choices={0} y={560} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, Sc]) => [id, ((p) => <LangCtx.Provider value={lang}><Sc {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const PizzaShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the question, the pizzas to scale and the three chips in bank order, no answer. */
export const PizzaCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ background: C.bg, fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}>
      <HookBody scale={() => 1} />
    </AbsoluteFill>
  </LangCtx.Provider>
);
