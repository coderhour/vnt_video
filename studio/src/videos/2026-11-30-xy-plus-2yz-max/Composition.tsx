import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-xy-plus-2yz-max';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const XC = C.primary; // x
const YC = C.violet; // y
const ZC = C.amber; // z
const RC = '#6b7280'; // r (grey)
const LC = C.blue; // the sliding line
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const x_ = col(XC, 'x');
const y_ = col(YC, 'y');
const z_ = col(ZC, 'z');
const r_ = col(RC, 'r');
const SCORE = `${x_}${y_} + 2${y_}${z_}`;

// ---------- small drawing helpers (pixels, inside <Stage>) ----------

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Point `d` px away from the middle of segment pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number; w?: number }> = ({ a, b, color, o, w = 5 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number) => [b[0] - 20 * Math.cos(ang + s), b[1] - 20 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${head(0.5)} L ${b[0]} ${b[1]} L ${head(-0.5)}`} />
    </g>
  );
};

/** Maths-coordinate plane: circle of radius R at c (screen px), z axis UP. */
const Circ: React.FC<{ c: Pt; R: number; o?: number; draw?: number }> = ({ c, R, o = 1, draw = 1 }) =>
  o * draw <= 0 ? null : (
    <circle cx={c[0]} cy={c[1]} r={R} fill={C.primary} fillOpacity={0.07 * o * draw} stroke={C.primary} strokeWidth={6} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
  );

const Axes: React.FC<{ c: Pt; R: number; o?: number; labels?: boolean }> = ({ c, R, o = 1, labels = true }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <Arrow a={[c[0] - R - 50, c[1]]} b={[c[0] + R + 60, c[1]]} color="#b4bacb" o={1} w={4} />
      <Arrow a={[c[0], c[1] + R + 50]} b={[c[0], c[1] - R - 60]} color="#b4bacb" o={1} w={4} />
      {labels && <Lbl p={[c[0] + R + 95, c[1]]} text="x" color={XC} size={56} />}
      {labels && <Lbl p={[c[0] + 3, c[1] - R - 100]} text="z" color={ZC} size={56} />}
    </g>
  );

/** Screen point at signed distance d along the maths normal u (unit, maths coords). */
const tp = (c: Pt, u: Pt, d: number): Pt => [c[0] + d * u[0], c[1] - d * u[1]];

/** Line n·p = d (n = u, maths) drawn `half` px each way. */
const TLine: React.FC<{ c: Pt; u: Pt; d: number; half: number; color?: string; w?: number; o?: number }> = ({ c, u, d, half, color = LC, w = 8, o = 1 }) => {
  if (o <= 0 || half <= 0) return null;
  const [px, py] = tp(c, u, d);
  const dx = u[1];
  const dy = u[0];
  return <line x1={px - half * dx} y1={py - half * dy} x2={px + half * dx} y2={py + half * dy} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const unit = (a: number, b: number): Pt => {
  const l = Math.hypot(a, b);
  return [a / l, b / l];
};

// ---------- HTML helpers ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; align?: 'l' | 'c' | 'r' }> = ({ y, tex, start, x = 160, size = 56, color = C.ink, out, align = 'l' }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tr = align === 'c' ? 'translateX(-50%)' : align === 'r' ? 'translateX(-100%)' : '';
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${tr} ${s.transform}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths label centred on a screen point (math sits at >= 48 px). */
const TexAt: React.FC<{ p: Pt; tex: string; start: number; size?: number; out?: number; anchor?: 'c' | 'l' | 'r' }> = ({ p, tex, start, size = 52, out, anchor = 'c' }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${tx}, -50%)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; tex: string }> = ({ x, y, start, out, size = 56, tex }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `6px solid ${C.green}`, borderRadius: 20, padding: '8px 26px', opacity: o, whiteSpace: 'nowrap', background: C.card }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, out, size = 44, color = C.muted, w = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

// ---------- the squares budget (intro .. try1) ----------

const BX = 160;
const BW = 720;
const BY = 300;
const BH = 70;
const SEGC = [XC, YC, ZC];
const SEGT = ['x^2', 'y^2', 'z^2'];

const Budget: React.FC<{ fr: [number, number, number]; prog?: [number, number, number]; label?: number }> = ({ fr, prog = [1, 1, 1], label = 1 }) => {
  let acc = 0;
  return (
    <>
      <div style={{ position: 'absolute', left: BX, top: BY - 100, opacity: label }}>
        <Tex tex={`${x_}^2 + ${y_}^2 + ${z_}^2 = 1`} size={64} />
      </div>
      <div style={{ position: 'absolute', left: BX - 6, top: BY - 6, width: BW + 12, height: BH + 12, borderRadius: 22, border: `4px solid ${C.line}`, background: C.card }} />
      {fr.map((w, i) => {
        const left = BX + acc * BW;
        acc += w;
        const wid = w * BW * prog[i];
        return (
          <div key={i} style={{ position: 'absolute', left, top: BY, width: wid, height: BH, background: SEGC[i], borderRadius: i === 0 ? '16px 0 0 16px' : i === 2 ? '0 16px 16px 0' : 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            {prog[i] > 0.7 && <Tex tex={SEGT[i]} size={46} color="#fff" />}
          </div>
        );
      })}
    </>
  );
};

const ScoreCard: React.FC<{ y?: number; start: number; size?: number; extra?: string; extraStart?: number }> = ({ y = 440, start, size = 66, extra, extraStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: BX, top: y, background: C.card, borderRadius: 26, padding: '14px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
        <Tex tex={T`\text{Score} = ${SCORE}`} size={size} />
      </div>
      {extra && <Eq x={BX + 20} y={y + 126} tex={extra} start={extraStart} size={60} />}
    </>
  );
};

const CHOICES = ['1', T`\dfrac{\sqrt5}{2}`, T`\sqrt2`, T`\dfrac32`, T`\sqrt5`];

const ChipRow: React.FC<{ x: number; y: number; start?: number; right?: number; size?: number }> = ({ x, y, start = 0, right, size = 48 }) => {
  const f = useCurrentFrame();
  const r = right === undefined ? 0 : ease(f, right, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, alignItems: 'center', ...fadeUp(f, start, 12) }}>
      {CHOICES.map((c, i) => {
        const hit = i === 1 && r > 0;
        return (
          <div key={i} style={{ background: hit ? C.green : C.card, color: hit ? '#fff' : C.ink, borderRadius: 18, padding: '10px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 32 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const PromptCard: React.FC<{ scene?: Scene; start?: number; marks?: boolean }> = ({ scene, start = 0, marks }) => {
  const f = useCurrentFrame();
  const m1 = scene && marks ? at(scene, 0, 0.55) : 99999;
  const m2 = scene && marks ? at(scene, 1, 0.55) : 99999;
  return (
    <div style={{ position: 'absolute', left: 960, top: 150, width: 920, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Real numbers <Tex tex="x" size={48} />, <Tex tex="y" size={48} /> and <Tex tex="z" size={48} /> satisfy{' '}
      <Mark on={m1}><Tex tex="x^2+y^2+z^2=1" size={48} /></Mark>. What is the largest possible value of{' '}
      <Mark on={m2}><Tex tex="xy+2yz" size={48} /></Mark>?
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  return (
    <>
      <Budget fr={[0.36, 0.44, 0.2]} prog={[ease(f, l1 + 6, 22), ease(f, l1 + 26, 22), ease(f, l1 + 46, 22)]} label={ease(f, l1, 12)} />
      <ScoreCard start={at(scene, 1, 0.05)} size={60} />
      <Text x={BX} y={620} w={760} size={64} weight={900} color={YC} style={fadeUp(f, at(scene, 1, 0.6))}>
        How high can you go?
      </Text>
      <PromptCard start={at(scene, 1, 0.35)} />
      <ChipRow x={960} y={560} start={at(scene, 1, 0.5)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Budget fr={[0.36, 0.44, 0.2]} />
      <ScoreCard start={-30} size={60} />
      <PromptCard scene={scene} marks start={-30} />
      <ChipRow x={960} y={560} start={-30} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 1, 0.05), 30);
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const fr: [number, number, number] = [lerp(0.36, 4 / 9), lerp(0.44, 4 / 9), lerp(0.2, 1 / 9)];
  const tagY = BY + BH + 30;
  return (
    <>
      <Budget fr={fr} label={1} />
      <div style={{ position: 'absolute', left: BX - 10, top: BY - 112, width: BW + 40, height: 100, border: `5px solid ${C.green}`, borderRadius: 22, opacity: ease(f, at(scene, 0, 0.15), 10) * (1 - ease(f, at(scene, 1, 0), 10)) }} />
      <TexAt p={[BX + 130, tagY + 24]} tex={T`${x_} = 2/3`} start={at(scene, 1, 0.3)} size={50} />
      <TexAt p={[BX + 420, tagY + 24]} tex={T`${y_} = 2/3`} start={at(scene, 1, 0.42)} size={50} />
      <TexAt p={[BX + 660, tagY + 24]} tex={T`${z_} = 1/3`} start={at(scene, 1, 0.54)} size={50} />
      <ScoreCard y={498} start={0} size={60} extra={T`= 4/9 + 4/9 = 8/9`} extraStart={at(scene, 1, 0.65)} />
      <Pill x={BX} y={735} color={YC} style={{ ...fadeUp(f, at(scene, 2, 0.1)), fontSize: 46 }}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>Beat 8/9?</span>
      </Pill>
      <PromptCard scene={scene} />
      <ChipRow x={960} y={560} start={0} />
      <Note x={960} y={740} start={at(scene, 0, 0.6)} size={44} w={900}>
        Negative numbers are allowed too.
      </Note>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Budget fr={[0.36, 0.44, 0.2]} />
      <ScoreCard start={0} size={60} />
      <ChipRow x={BX} y={620} start={4} size={48} />
      <Text x={BX} y={775} w={760} size={44} weight={800} color={C.muted} style={fadeUp(f, 8)}>
        Biggest possible score?
      </Text>
      <Countdown scene={scene} seconds={5} x={1400} y={540} tick={TICK} />
    </>
  );
};

// ----- Solution 1: slide a line -----

const O: Pt = [1320, 520];
const RR = 230;
const U = unit(1, 2); // normal of x + 2z = c (maths coords)
const Tpt = tp(O, U, RR); // touch point, screen (1423, 314)

const FactorScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = at(scene, 1, 0);
  const swap = ease(f, s2, 12);
  const plane = ease(f, at(scene, 4, 0), 14);
  const ang = (60 + 360 * ease(f, at(scene, 4, 0.2), 170)) * (Math.PI / 180);
  const P: Pt = [O[0] + RR * Math.cos(ang), O[1] - RR * Math.sin(ang)];
  const ra = (205 * Math.PI) / 180;
  const Rend: Pt = [O[0] + RR * Math.cos(ra), O[1] - RR * Math.sin(ra)];
  const glow = ease(f, at(scene, 0, 0.5), 8) * (1 - ease(f, s2, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: BX, top: 170, whiteSpace: 'nowrap', opacity: (1 - swap) * ease(f, 4, 10), transform: `scale(${1 + 0.05 * glow})`, transformOrigin: 'left center' }}>
        <Tex tex={SCORE} size={92} />
      </div>
      <div style={{ position: 'absolute', left: BX, top: 170, whiteSpace: 'nowrap', opacity: swap }}>
        <Tex tex={T`${y_}\,(${x_} + 2${z_})`} size={92} />
      </div>
      <Note x={BX} y={290} start={at(scene, 0, 0.45)} out={s2 + 6} w={760} color={YC} size={44}>
        y is in both terms
      </Note>
      <div style={{ position: 'absolute', left: BX, top: 330, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 2, 0.15), 10) * (1 - ease(f, at(scene, 3, 0), 10)) }}>
        <Tex tex={T`(-${x_}, -${y_}, -${z_})`} size={56} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>same score, same squares</span>
      </div>
      <Eq y={330} x={BX} start={at(scene, 3, 0.2)} tex={T`${x_}^2 + ${z_}^2 = 1 - ${y_}^2`} size={60} />
      <Eq y={440} x={BX} start={at(scene, 3, 0.6)} tex={T`\phantom{x^2 + z^2} = ${r_}^2`} size={60} />
      <Stage>
        <g opacity={plane}>
          <Axes c={O} R={RR} />
          <Circ c={O} R={RR} draw={ease(f, at(scene, 4, 0), 22)} />
          <Seg a={O} b={Rend} color={RC} w={6} dash="12 9" />
          <Lbl p={[O[0] + 120 * Math.cos(ra) - 14, O[1] - 120 * Math.sin(ra) + 34]} text="r" color={RC} size={56} />
          <Dot p={O} color={C.ink} r={8} />
          <Lbl p={[O[0] + 34, O[1] + 34]} text="O" size={44} color={C.muted} />
          <Dot p={P} color={LC} r={15} o={ease(f, at(scene, 4, 0.15), 8)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1530, top: 230, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 4, 0.5), 10) }}>
        <Tex tex={T`${x_} + 2${z_} = \,?`} size={58} />
      </div>
    </>
  );
};

const LineScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, at(scene, 0, 0.3), 24);
  const slideStart = at(scene, 1, 0.1);
  const slideEnd = at(scene, 2, 0.35);
  const sl = ease(f, slideStart, slideEnd - slideStart);
  const d = RR * sl;
  const half = 290 * grow;
  const ghosts = [0, 0.33, 0.66].map((g) => g * RR);
  const L = tp(O, U, d);
    const tangent = sl >= 0.999;
  const radO = ease(f, at(scene, 2, 0.4), 14);
  const stepLine = ease(f, at(scene, 3, 0.1), 12);
  const stepRad = ease(f, at(scene, 3, 0.5), 12);
  const stepsOut = 1 - ease(f, at(scene, 5, 0.7), 10);
  const tri = ease(f, at(scene, 4, 0.1), 14) * (1 - ease(f, at(scene, 5, 0.95), 10));
  const tLabel = at(scene, 5, 0.15);
  // 1-2-sqrt5 triangle, left column (70 px per unit)
  const A0: Pt = [180, 520];
  const B0: Pt = [250, 520];
  const C0: Pt = [250, 380];
  const S0: Pt = [Tpt[0] + 100, Tpt[1] + 50];
  const sA: Pt = [S0[0] + 130, S0[1]];
  const sB: Pt = [S0[0] + 130, S0[1] + 65];
  const rB: Pt = [O[0] + (Tpt[0] - O[0]), O[1]];
  return (
    <>
      <Eq y={200} x={BX} start={0} tex={T`${x_}^2 + ${z_}^2 = ${r_}^2`} size={56} />
      <Stage>
        <Axes c={O} R={RR} />
        <Circ c={O} R={RR} />
        <Dot p={O} color={C.ink} r={8} />
        {ghosts.map((g, i) => (d > g + 12 ? <TLine key={i} c={O} u={U} d={g} half={290} o={0.28} w={6} /> : null))}
        <TLine c={O} u={U} d={d} half={half} />
        {/* radius OT, right angle, step triangles */}
        <Seg a={O} b={[O[0] + (Tpt[0] - O[0]) * radO, O[1] + (Tpt[1] - O[1]) * radO]} color={C.ink} w={7} />
        <Dot p={Tpt} color={C.ink} r={12} o={tangent ? radO : 0} />
        <RightMark at={Tpt} toward={O} along={[Tpt[0] + 40 * U[1], Tpt[1] + 40 * U[0]]} o={ease(f, at(scene, 2, 0.7), 8)} />
        <Lbl p={[1337, 404]} text="r" color={RC} size={56} o={radO} />
        <g opacity={stepsOut}>
          <Arrow a={S0} b={[sA[0], sA[1]]} color={LC} o={stepLine} />
          <Arrow a={sA} b={sB} color={LC} o={stepLine} />
          <Lbl p={[S0[0] + 65, S0[1] - 30]} text="2 across" color={LC} size={48} o={stepLine} />
          <Lbl p={[sA[0] + 95, (sA[1] + sB[1]) / 2 + 16]} text="1 down" color={LC} size={48} o={stepLine} />
          <Arrow a={O} b={rB} color={C.ink} o={stepRad} />
          <Arrow a={rB} b={Tpt} color={C.ink} o={stepRad} />
          <Lbl p={[(O[0] + rB[0]) / 2, O[1] + 40]} text="1 across" color={C.ink} size={42} o={stepRad} />
          <Lbl p={[rB[0] + 62, (rB[1] + Tpt[1]) / 2 + 20]} text="2 up" color={C.ink} size={42} o={stepRad} />
        </g>
        {/* the little 1-2-root-5 triangle */}
        <g opacity={tri}>
          <path d={`M ${A0.join(' ')} L ${B0.join(' ')} L ${C0.join(' ')} Z`} fill={C.primarySoft} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightMark at={B0} toward={A0} along={C0} o={1} s={18} />
          <Lbl p={[215, 562]} text="1" size={52} />
          <Lbl p={[290, 450]} text="2" size={52} />
        </g>
      </Stage>
      <TexAt p={[L[0] - half * U[1] - 170, L[1] - half * U[0] - 30]} tex={T`${x_} + 2${z_} = c`} start={at(scene, 0, 0.35)} size={50} />
      <TexAt p={[160, 436]} tex={T`\sqrt5`} start={at(scene, 4, 0.1)} out={at(scene, 5, 0.95)} size={56} />
      <TexAt p={[Tpt[0] + 30, 236]} tex={T`\left(\dfrac{r}{\sqrt5},\ \dfrac{2r}{\sqrt5}\right)`} start={tLabel} size={48} anchor="l" />
      <Eq y={300} x={BX} start={at(scene, 6, 0.1)} size={50} tex={T`${x_} + 2${z_} = \dfrac{r}{\sqrt5} + \dfrac{4r}{\sqrt5}`} />
      <Eq y={440} x={BX} start={at(scene, 6, 0.65)} size={50} tex={T`\phantom{x + 2z} = \dfrac{5r}{\sqrt5}`} />
      <Eq y={580} x={BX} start={at(scene, 7, 0.1)} size={50} tex={T`\phantom{x + 2z} = \sqrt5\, r`} />
      <Boxed x={BX} y={705} start={at(scene, 7, 0.6)} tex={T`${x_} + 2${z_} \le \sqrt5\, r`} />
    </>
  );
};

// ----- balance: the right triangle on the semicircle -----

const BLY = 620;
const A1: Pt = [1020, BLY];
const B1: Pt = [1420, BLY];
const M1: Pt = [1220, BLY];
const RS = 200;
const onSemi = (deg: number): Pt => [M1[0] + RS * Math.cos((deg * Math.PI) / 180), M1[1] - RS * Math.sin((deg * Math.PI) / 180)];

const BalanceScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 1, 0.05), 20);
  const planeO = 1 - ease(f, at(scene, 1, 0), 14);
  const slideS = at(scene, 4, 0.25);
  const slideE = at(scene, 4, 0.8);
  const k = ease(f, slideS, slideE - slideS);
  const deg = 50 + 40 * k;
  const Cp = onSemi(deg);
  const top = k >= 0.999;
  const foot: Pt = [Cp[0], BLY];
  const shade = ease(f, at(scene, 2, 0.05), 14);
  const semi = ease(f, at(scene, 3, 0.05), 20);
  const rmark = ease(f, at(scene, 3, 0.6), 10);
  const hgt = ease(f, at(scene, 4, 0.05), 12);
  const half = ease(f, at(scene, 5, 0.5), 20);
  const D: Pt = [1220, BLY + RS];
  const lblY = away(A1, Cp, B1, 46);
  const lblR = away(Cp, B1, A1, 46);
  return (
    <>
      <ChipRow x={920} y={150} start={at(scene, 6, 0.6)} right={at(scene, 8, 1) - 4} size={48} />
      <Sequence from={at(scene, 8, 1) - 4} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {/* left column rows */}
      <Eq y={200} x={BX} start={0} out={at(scene, 0, 0.3)} size={54} tex={T`${x_} + 2${z_} \le \sqrt5\, ${r_}`} />
      <Eq y={200} x={BX} start={at(scene, 0, 0.25)} out={at(scene, 6, 0.0)} size={54} tex={T`\text{score} \le \sqrt5\cdot ${y_} \cdot ${r_}`} />
      <Eq y={170} x={BX} start={at(scene, 6, 0.1)} size={52} tex={T`\text{score} \le \sqrt5\cdot\dfrac12 = \dfrac{\sqrt5}{2}`} />
      <Eq y={300} x={BX} start={at(scene, 0, 0.62)} out={at(scene, 6, 0)} size={54} tex={T`${y_}^2 + ${r_}^2 = 1`} />
      <Eq y={380} x={BX} start={at(scene, 4, 0.55)} out={at(scene, 6, 0)} size={54} tex={T`\text{height} \le \dfrac12`} />
      <Eq y={515} x={BX} start={at(scene, 4, 0.85)} out={at(scene, 6, 0)} size={54} tex={T`\text{area} \le \dfrac14`} />
      <Eq y={650} x={BX} start={at(scene, 5, 0.1)} out={at(scene, 6, 0)} size={54} tex={T`${y_}\,${r_} \le \dfrac12`} />
      <Eq y={650} x={520} start={at(scene, 5, 0.5)} out={at(scene, 6, 0)} size={54} tex={T`${y_} = ${r_}`} />
      <Eq y={305} x={BX} start={at(scene, 6, 0.6)} size={54} tex={T`${y_} = ${r_} = \dfrac{1}{\sqrt2}`} />
      <Eq y={455} x={BX} start={at(scene, 7, 0.55)} size={54} tex={T`${x_} = \dfrac{1}{\sqrt{10}}`} />
      <Eq y={610} x={BX} start={at(scene, 8, 0.1)} size={54} tex={T`${z_} = \dfrac{2}{\sqrt{10}}`} />
      <Eq y={290} x={960} start={at(scene, 8, 0.35)} size={50} tex={T`${x_}${y_} + 2${y_}${z_} = \dfrac{1}{\sqrt{20}} + \dfrac{4}{\sqrt{20}}`} />
      <Eq y={430} x={960} start={at(scene, 8, 0.6)} size={50} tex={T`= \dfrac{5}{\sqrt{20}} = \dfrac{\sqrt5}{2}`} />
      <div style={{ opacity: 1 - ease(f, at(scene, 8, 0.05), 12) }}>
      <Stage>
        {/* the tangent picture fades out as the triangle comes in */}
        <g opacity={planeO}>
          <Axes c={O} R={RR} />
          <Circ c={O} R={RR} />
          <TLine c={O} u={U} d={RR} half={290} />
          <Seg a={O} b={Tpt} color={C.ink} w={7} />
          <Dot p={Tpt} color={C.ink} r={12} />
        </g>
        <g opacity={tri}>
          <path d={`M ${A1.join(' ')} L ${Cp.join(' ')} L ${B1.join(' ')} Z`} fill={C.primary} fillOpacity={0.14 * shade} />
          <Seg a={A1} b={B1} color={C.ink} w={8} />
          <Seg a={A1} b={Cp} color={YC} w={10} />
          <Seg a={Cp} b={B1} color={RC} w={10} />
          <Dot p={A1} color={C.ink} r={9} />
          <Dot p={B1} color={C.ink} r={9} />
          <Dot p={Cp} color={C.ink} r={11} />
        </g>
        {/* half of a square (L6): the mirror image, faint */}
        {half > 0 && (
          <path d={`M ${A1.join(' ')} L ${D.join(' ')} L ${B1.join(' ')} Z`} fill={C.amber} fillOpacity={0.1 * half} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={half * 0.7} />
        )}
        {semi > 0 && <path d={`M ${A1[0]} ${BLY} A ${RS} ${RS} 0 0 1 ${B1[0]} ${BLY}`} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="16 12" opacity={semi * 0.9} />}
        <RightMark at={Cp} toward={A1} along={B1} o={rmark * tri} s={26} />
        {hgt > 0 && <Seg a={Cp} b={[Cp[0], Cp[1] + (foot[1] - Cp[1]) * hgt]} color={C.amber} w={7} dash="14 10" />}
        <Lbl p={[A1[0] - 40, A1[1] + 30]} text="A" size={50} o={tri} />
        <Lbl p={[B1[0] + 40, B1[1] + 30]} text="B" size={50} o={tri} />
        <Lbl p={[Cp[0], Cp[1] - 38]} text="C" size={50} o={tri * ease(f, at(scene, 1, 0.3), 8)} />
        <Lbl p={lblY} text="y" color={YC} size={58} o={ease(f, at(scene, 1, 0.4), 8) * tri} />
        <Lbl p={lblR} text="r" color={RC} size={58} o={ease(f, at(scene, 1, 0.55), 8) * tri} />
        <Lbl p={[1220, BLY + 56]} text="1" size={56} o={ease(f, at(scene, 1, 0.75), 8) * tri} />
      </Stage>
      </div>
      <TexAt p={[1250, 340]} tex={T`\text{area} = \dfrac{${y_}\,${r_}}{2}`} start={at(scene, 2, 0.3)} size={54} out={at(scene, 4, 0)} />
      {hgt > 0 && (
        <div style={{ position: 'absolute', left: Cp[0] - 36, top: (Cp[1] + BLY) / 2 + 10, transform: 'translate(-50%, -50%)', opacity: hgt * (1 - ease(f, at(scene, 8, 0.05), 12)), whiteSpace: 'nowrap' }}>
          <Tex tex="h" size={56} color={C.amber} />
        </div>
      )}
    </>
  );
};

// ----- Solution 2: two perfect squares -----

const Sol2Scene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 260;
  const c2: Pt = [1560, 500];
  const R2 = 130;
  const T2 = tp(c2, U, R2);
  const s8 = at(scene, 7, 0);
  const pic = ease(f, s8, 14);
  const ph1 = at(scene, 4, 0); // L5: phase 1 rows leave
  return (
    <>
      <Eq y={150} x={X0} start={0} out={at(scene, 4, 0)} size={54} tex={T`(\text{anything})^2 \ge 0`} />
      <Eq y={250} x={X0} start={at(scene, 1, 0.15)} out={ph1} size={56} tex={T`(2${x_} - ${z_})^2 \ge 0`} />
      <Eq y={340} x={X0} start={at(scene, 1, 0.6)} out={ph1} size={56} tex={T`4${x_}^2 - 4${x_}${z_} + ${z_}^2 \ge 0`} />
      <Eq y={430} x={X0} start={at(scene, 2, 0.25)} out={at(scene, 3, 0.0)} size={50} tex={T`4x^2 - 4xz + z^2 + \underbrace{(x^2 + 4xz + 4z^2)}_{\displaystyle (x+2z)^2}`} />
      <Eq y={560} x={X0} start={at(scene, 2, 0.6)} out={at(scene, 3, 0.0)} size={50} tex={T`\ge (x+2z)^2`} />
      <Eq y={430} x={X0} start={at(scene, 3, 0.05)} out={ph1} size={50} tex={T`4x^2 \,\cancel{-4xz} + z^2 + x^2 \,\cancel{+4xz} + 4z^2`} />
      <Eq y={520} x={X0} start={at(scene, 3, 0.2)} out={ph1} size={50} tex={T`\ge (x+2z)^2`} />
      <Eq y={610} x={X0} start={at(scene, 3, 0.45)} out={ph1} size={56} tex={T`5${x_}^2 + 5${z_}^2 \ge (x+2z)^2`} />
      <Eq y={710} x={X0} start={at(scene, 3, 0.75)} out={ph1} size={56} tex={T`5${x_}^2 + 5${z_}^2 = 5${r_}^2`} />
      <Eq y={150} x={X0} start={at(scene, 4, 0.1)} size={56} tex={T`(x + 2z)^2 \le 5${r_}^2`} />
      <Boxed x={X0 - 30} y={240} start={at(scene, 4, 0.55)} tex={T`${x_} + 2${z_} \le \sqrt5\, ${r_}`} />
      <Note x={X0 + 580} y={262} start={at(scene, 4, 0.7)} out={at(scene, 5, 0)} size={38} w={520} color={C.green}>
        same as the line picture
      </Note>
      <Eq y={385} x={X0} start={at(scene, 5, 0.2)} size={56} tex={T`(${y_} - ${r_})^2 \ge 0`} />
      <Eq y={470} x={X0} start={at(scene, 5, 0.55)} size={56} tex={T`2${y_}${r_} \le ${y_}^2 + ${r_}^2`} />
      <Eq y={550} x={X0} start={at(scene, 6, 0.1)} size={56} tex={T`\phantom{2yr} = 1 \;\Rightarrow\; ${y_}${r_} \le \dfrac12`} />
      <Eq y={700} x={X0} start={at(scene, 6, 0.55)} size={52} tex={T`\text{score} \le \sqrt5\,${y_}${r_} \le \dfrac{\sqrt5}{2}`} />
      <Stage>
        <g opacity={pic}>
          <Axes c={c2} R={R2} labels={false} />
          <Circ c={c2} R={R2} />
          <TLine c={c2} u={U} d={R2} half={160} />
          <Seg a={c2} b={T2} color={C.ink} w={6} />
          <Dot p={T2} color={C.red} r={13} />
          <Arrow a={[T2[0] + 80, T2[1] - 50]} b={[T2[0] + 16, T2[1] - 12]} color={C.red} o={ease(f, at(scene, 7, 0.55), 10)} w={6} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1500, top: 190, background: C.card, borderRadius: 22, padding: '10px 26px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: ease(f, at(scene, 7, 0.3), 12) * pic, whiteSpace: 'nowrap', textAlign: 'center' }}>
        <div><Tex tex={T`2${x_} - ${z_} = 0`} size={48} /></div>
        <div><Tex tex={T`\Leftrightarrow\ ${z_} = 2${x_}`} size={48} /></div>
      </div>
      <Pill x={1010} y={745} color={C.primary} style={{ ...fadeUp(f, at(scene, 8, 0.45)), fontSize: 38 }}>
        No drawing needed: fast on a timed test
      </Pill>
    </>
  );
};

// ----- traps -----

const TrapCard: React.FC<{ x: number; y: number; tag: string; start: number; children: React.ReactNode }> = ({ x, y, tag, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 320, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(239,67,67,0.14)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 38, fontWeight: 900 }}>{tag}</div>
      {children}
    </div>
  );
};

const InCard: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; label?: string }> = ({ x, y, tex, start, size = 50, color, label }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
      {label && <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{label}</span>}
    </div>
  );
};

/** Red "no" verdict: a cross badge + words. */
const Verdict: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <svg width={48} height={48} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.red} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <span style={{ fontSize: 38, fontWeight: 900, color: C.red }}>{text}</span>
    </div>
  );
};

const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx1 = 40;
  const cx2 = 980;
  const cy1 = 120;
  const cy2 = 470;
  const ceil = ease(f, at(scene, 6, 0.55), 14);
  const sqr = ease(f, at(scene, 7, 0.15), 12);
  const sumStrike = ease(f, at(scene, 3, 0.7), 10);
  return (
    <>
      <TrapCard x={cx1} y={cy1} tag="A:  1" start={0}>
        <InCard x={30} y={84} start={at(scene, 0, 0.45)} size={48} tex={T`x = 0 \Rightarrow 2yz \le y^2 + z^2 = 1`} />
        <div style={{ position: 'absolute', left: 30, top: 160, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.55)) }}>
          <span style={{ fontSize: 38, fontWeight: 900, color: C.green }}>using x does better:</span>
          <Tex tex={T`\dfrac{\sqrt5}{2} > 1`} size={52} color={C.green} />
        </div>
      </TrapCard>
      <TrapCard x={cx2} y={cy1} tag="D:  3/2" start={at(scene, 2, 0)}>
        <InCard x={30} y={74} start={at(scene, 2, 0.45)} size={50} tex={T`xy \le \dfrac12`} label="needs z = 0" />
        <InCard x={30} y={200} start={at(scene, 2, 0.8)} size={50} tex={T`2yz \le 1`} label="needs x = 0" />
        <InCard x={560} y={100} start={at(scene, 2, 0.95)} size={50} tex={T`\dfrac12 + 1 = \dfrac32`} />
        <div style={{ position: 'absolute', left: 540, top: 150, width: 330, height: 6, background: C.red, borderRadius: 3, transform: 'rotate(-8deg)', opacity: sumStrike }} />
        <Verdict x={450} y={245} start={at(scene, 3, 0.7)} text="can't both happen" />
      </TrapCard>
      <TrapCard x={cx1} y={cy2} tag="E:  √5" start={at(scene, 4, 0)}>
        <InCard x={30} y={90} start={at(scene, 4, 0.45)} size={50} tex={T`x + 2z = \sqrt5`} label="needs y = 0" />
        <InCard x={30} y={170} start={at(scene, 4, 0.75)} size={50} tex={T`y = 1`} label="needs x = z = 0" />
        <Verdict x={30} y={245} start={at(scene, 5, 0.6)} text="no room for both" />
      </TrapCard>
      <TrapCard x={cx2} y={cy2} tag="C:  √2" start={at(scene, 6, 0)}>
        <InCard x={30} y={78} start={at(scene, 6, 0.35)} size={50} tex={T`(\sqrt2)^2 = 2`} />
        <InCard x={30} y={170} start={at(scene, 7, 0.1)} size={50} tex={T`(\sqrt5/2)^2 = 5/4`} />
        <svg viewBox="0 0 330 270" style={{ position: 'absolute', left: 540, top: 24, width: 330, height: 270 }}>
          <g opacity={ceil}>
            <line x1={10} y1={170} x2={320} y2={170} stroke={C.green} strokeWidth={7} strokeDasharray="16 10" />
            <text x={165} y={216} fill={C.green} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle">ceiling √5/2</text>
          </g>
          <g opacity={sqr} transform={`translate(0 ${(1 - sqr) * -16})`}>
            <circle cx={165} cy={80} r={42} fill={C.red} />
            <text x={165} y={82} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central">√2</text>
          </g>
        </svg>
      </TrapCard>
    </>
  );
};

// ----- variant -----

const VCard: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 330, top: y, width: 1260, background: C.card, borderRadius: 34, padding: '24px 40px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', textAlign: 'center', ...fadeUp(f, start) }}>
      <div><Tex tex={T`${x_}^2 + ${y_}^2 + ${z_}^2 = 2`} size={66} /></div>
      <div style={{ marginTop: 8 }}><span style={{ fontSize: 52, fontWeight: 800 }}>Largest </span><Tex tex={T`3${x_}${y_} + 4${y_}${z_}`} size={66} /><span style={{ fontSize: 52, fontWeight: 800 }}> ?</span></div>
    </div>
  );
};

const VariantScene: SceneComponent = ({ scene }) => <VCard y={250} start={at(scene, 0, 0.3)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={115} start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={665} tick={TICK} />
  </>
);

const V3 = unit(3, 4);
const VAScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pic = ease(f, at(scene, 1, 0.05), 16);
  const Tv = tp(O, V3, RR);
  const rB: Pt = [Tv[0], O[1]];
  const stepO = ease(f, at(scene, 1, 0.4), 12);
  return (
    <>
      <Eq y={170} x={BX} start={at(scene, 0, 0.3)} size={64} tex={T`${y_}\,(3${x_} + 4${z_})`} />
      <Eq y={280} x={BX} start={at(scene, 2, 0.15)} size={56} tex={T`3${x_} + 4${z_} \le 5${r_}`} />
      <Eq y={375} x={BX} start={at(scene, 2, 0.6)} size={56} tex={T`${y_}^2 + ${r_}^2 = 2`} />
      <Eq y={470} x={BX} start={at(scene, 3, 0.12)} size={56} tex={T`${y_} = ${r_} = 1`} />
      <Eq y={565} x={BX} start={at(scene, 3, 0.5)} size={56} tex={T`${x_} = \dfrac35,\ \ ${z_} = \dfrac45`} />
      <Eq y={715} x={BX} start={at(scene, 4, 0.1)} size={60} color={C.green} tex={T`5 \times 1 \times 1 = 5`} />
      <Check x={620} y={730} start={at(scene, 4, 1) - 4}>{null}</Check>
      <Sequence from={at(scene, 4, 1) - 4} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Stage>
        <g opacity={pic}>
          <Axes c={O} R={RR} />
          <Circ c={O} R={RR} />
          <TLine c={O} u={V3} d={RR} half={290} />
          <Dot p={O} color={C.ink} r={8} />
          <Seg a={O} b={Tv} color={C.ink} w={7} />
          <Dot p={Tv} color={C.ink} r={12} />
          <RightMark at={Tv} toward={O} along={[Tv[0] + 40 * V3[1], Tv[1] + 40 * V3[0]]} o={1} />
          <Arrow a={O} b={rB} color={LC} o={stepO} />
          <Arrow a={rB} b={Tv} color={LC} o={stepO} />
          <Lbl p={[(O[0] + rB[0]) / 2, O[1] + 40]} text="3 across" color={LC} size={42} o={stepO} />
          <Lbl p={[rB[0] + 70, rB[1] - 55]} text="4 up" color={LC} size={42} o={stepO} />
          <Lbl p={[(O[0] + Tv[0]) / 2 - 40, (O[1] + Tv[1]) / 2 - 24]} text="r" color={RC} size={56} o={ease(f, at(scene, 1, 0.4), 10)} />
          <g opacity={ease(f, at(scene, 1, 0.7), 12)}>
            <path d="M 1660 730 L 1810 730 L 1810 530 Z" fill={C.primarySoft} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <RightMark at={[1810, 730]} toward={[1660, 730]} along={[1810, 530]} o={1} s={18} />
            <Lbl p={[1735, 790]} text="3" size={52} />
            <Lbl p={[1848, 640]} text="4" size={52} />
            <Lbl p={[1698, 600]} text="5" size={56} />
          </g>
        </g>
      </Stage>
    </>
  );
};

// ----- recap -----

const RecapScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c3: Pt = [520, 560];
  const R3 = 150;
  const T3 = tp(c3, U, R3);
  const rB: Pt = [T3[0], c3[1]];
  const ph = ease(f, at(scene, 1, 0.1), 14);
  const lvl = ease(f, at(scene, 1, 0.6), 12);
  const tilt = (1 - lvl) * 8;
  const px = 1330;
  const py = 700;
  return (
    <>
      <Text x={960} y={150} w={1800} size={58} weight={900} align="center" style={{ ...fadeUp(f, at(scene, 0, 0.05)), whiteSpace: 'nowrap' }}>
        Factor out the shared letter, then bound what's left.
      </Text>
      <Stage>
        <g opacity={ph}>
          <Axes c={c3} R={R3} labels={false} />
          <Circ c={c3} R={R3} />
          <TLine c={c3} u={U} d={R3} half={190} />
          <Dot p={c3} color={C.ink} r={7} />
          <Seg a={c3} b={T3} color={C.ink} w={6} />
          <Dot p={T3} color={C.ink} r={10} />
          <Arrow a={c3} b={rB} color={LC} o={1} />
          <Arrow a={rB} b={T3} color={LC} o={1} />
          <Lbl p={[(c3[0] + rB[0]) / 2, c3[1] + 38]} text="1 across" color={LC} size={40} />
          <Lbl p={[rB[0] + 70, (rB[1] + T3[1]) / 2 + 10]} text="2 up" color={LC} size={40} />
        </g>
        <g opacity={ph}>
          <path d={`M ${px} ${py - 10} L ${px - 60} ${py + 120} L ${px + 60} ${py + 120} Z`} fill={C.line} stroke={C.muted} strokeWidth={5} strokeLinejoin="round" />
          <g transform={`rotate(${tilt} ${px} ${py - 10})`}>
            <line x1={px - 280} y1={py - 10} x2={px + 280} y2={py - 10} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${px - 280} ${py - 10} L ${px - 330} ${py + 60} L ${px - 230} ${py + 60} Z`} fill={YC} opacity={0.25} stroke={YC} strokeWidth={4} />
            <path d={`M ${px + 280} ${py - 10} L ${px + 230} ${py + 60} L ${px + 330} ${py + 60} Z`} fill={RC} opacity={0.25} stroke={RC} strokeWidth={4} />
          </g>
        </g>
      </Stage>
      <TexAt p={[px - 280, py - 120]} tex={T`${y_}^2`} start={at(scene, 1, 0.3)} size={64} />
      <TexAt p={[px + 280, py - 120]} tex={T`${r_}^2`} start={at(scene, 1, 0.3)} size={64} />
      <TexAt p={[px, py - 180]} tex={T`${y_}^2 = ${r_}^2`} start={at(scene, 1, 0.65)} size={64} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-factor': FactorScene,
  'sol1-line': LineScene,
  'sol1-balance': BalanceScene,
  sol2: Sol2Scene,
  traps: TrapsScene,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAScene,
  recap: RecapScene,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the x–z circle with the tangent line. No numbers, no answer.
export const Thumb: React.FC = () => {
  const c: Pt = [320, 330];
  const R = 235;
  const t = tp(c, U, R);
  const rB: Pt = [t[0], c[1]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span><span style={{ color: C.red }}>3/2</span>?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={c[0]} cy={c[1]} r={R} fill={C.primary} fillOpacity={0.1} stroke={C.primary} strokeWidth={12} />
        <TLine c={c} u={U} d={0.3 * R} half={300} o={0.25} w={8} />
        <TLine c={c} u={U} d={0.62 * R} half={300} o={0.25} w={8} />
        <TLine c={c} u={U} d={R} half={300} w={14} />
        <line x1={c[0]} y1={c[1]} x2={t[0]} y2={t[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={t[0]} cy={t[1]} r={15} fill={C.ink} />
        <Arrow a={c} b={rB} color={C.violet} o={1} w={9} />
        <Arrow a={rB} b={t} color={C.violet} o={1} w={9} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
