import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as Z, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Dots, Poly, Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-24-dot-square-area-list';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---- grids (y up): bottom-left dot at (ox, oy), spacing u px
type G = (p: Pt) => Pt;
const mk = (ox: number, oy: number, u: number): G => (p) => [ox + p[0] * u, oy - p[1] * u];
const G5 = mk(220, 760, 130);
const G5S = mk(180, 800, 100); // try1
const G6 = mk(220, 790, 105);
const G6S = mk(170, 790, 80); // try2
const U = 130;

/** Square with first corner (b,0) and side vector (a,b): corners on dots, inside a (a+b)-box. */
const sqOf = (a: number, b: number): Pt[] => [[b, 0], [a + b, b], [a, a + b], [0, a]];
const box = (k: number): Pt[] => [[0, 0], [k, 0], [k, k], [0, k]];
const inBox = (k: number, a: number): Pt[] => [[a, 0], [k, a], [k - a, k], [0, k - a]];
const tris = (k: number, a: number): Pt[][] => [
  [[0, 0], [a, 0], [0, k - a]],
  [[a, 0], [k, 0], [k, a]],
  [[k, a], [k, k], [k - a, k]],
  [[0, k - a], [0, k], [k - a, k]],
];

const win = (f: number, a: number, b = 1e7) => ease(f, a, 8) * (1 - ease(f, b, 8));
const ARM = C.violet;

// ---- small pieces
const Sq: React.FC<{ g: G; pts: Pt[]; a: number; b?: number; color?: string; fill?: string; dashed?: boolean; w?: number; op?: number }> = ({ g, pts, a, b, color = ARM, fill, dashed, w = 8, op = 1 }) => {
  const f = useCurrentFrame();
  return <Poly pts={pts.map(g)} progress={ease(f, a, 16)} opacity={win(f, a, b) * op} color={color} fill={fill ?? color} width={w} dashed={dashed} />;
};

const Lbl: React.FC<{ x: number; y: number; t: string; a: number; b?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; size?: number }> = ({ x, y, t, a, b, color = C.ink, anchor = 'middle', size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor={anchor} dominantBaseline="middle" opacity={win(f, a, b)} stroke={C.bg} strokeWidth={9} paintOrder="stroke">
      {t}
    </text>
  );
};

const Arr: React.FC<{ a: Pt; b: Pt; t: number; end?: number; color: string }> = ({ a, b, t, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, t, end);
  if (o <= 0) return null;
  const p = ease(f, t, 12);
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => `${e[0] - 22 * Math.cos(ang + s)} ${e[1] - 22 * Math.sin(ang + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={9} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />
    </g>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; a: number; b?: number; color?: string }> = ({ x, y, tex, size = 64, a, b, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: win(f, a, b), transform: `translateY(${(1 - ease(f, a, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: win(f, a, b), transform: `translateY(${(1 - ease(f, a, 12)) * 16}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** A number card (pill). */
const Num: React.FC<{ x: number; y: number; v: number | string; a: number; color: string; size?: number }> = ({ x, y, v, a, color, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: size * 1.7, textAlign: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})`, background: color, color: '#fff', borderRadius: 22, padding: '6px 18px', fontSize: size, fontWeight: 900, boxSizing: 'border-box' }}>
      {v}
    </div>
  );
};

const Q5 = 'A grid has 5 rows of 5 dots, 1 unit apart. Squares are drawn with all four corners on these dots. How many different areas can such a square have?';
const Q6 = 'A grid has 6 rows of 6 dots, 1 unit apart. Squares are drawn with all four corners on these dots. How many different areas can such a square have?';

const QCard: React.FC<{ x: number; y: number; w: number; size: number; text: string; a: number }> = ({ x, y, w, size, text, a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, a) }}>
      {text}
    </div>
  );
};

const VALS = [4, 6, 7, 8, 10];
const Chips: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number; glow?: (i: number) => [number, number]; color?: string }> = ({ x, y, size = 44, show, glow, color = C.violet }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size > 40 ? 20 : 12 }}>
      {VALS.map((v, i) => {
        const g = glow ? win(f, ...glow(i)) : 0;
        const o = ease(f, show(i), 10);
        return (
          <div key={v} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: g > 0.5 ? (color === C.green ? 'rgba(33,196,93,0.18)' : C.violetSoft) : C.card, border: `5px solid ${g > 0.5 ? color : C.line}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Grid5: React.FC<{ g?: G; start?: number; r?: number }> = ({ g = G5, start, r = 12 }) => (
  <Stage>
    <Dots cols={5} rows={5} at={g} start={start} r={r} />
  </Stage>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, Z(scene, 0, 0.3), 20);
  const bob = Math.sin(f / 18) * 10;
  return (
    <>
      <Stage>
        <Dots cols={5} rows={5} at={G5} start={0} r={12} />
        <path
          d="M 1050 420 C 1050 300 1250 280 1350 330 C 1500 380 1560 520 1450 600 C 1350 680 1150 640 1080 560 C 1040 520 1050 470 1050 420 Z"
          fill={C.violetSoft}
          stroke={ARM}
          strokeWidth={14}
          strokeLinejoin="round"
          opacity={o}
          transform={`translate(0 ${bob})`}
        />
      </Stage>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Grid5 />
    <QCard x={900} y={120} w={940} size={46} text={Q5} a={Z(scene, 1, 0)} />
    <Chips x={900} y={480} show={(i) => Z(scene, 4, 0.1 + 0.14 * i)} glow={(i) => [Z(scene, 4, 0.1 + 0.14 * i), Z(scene, 4, 0.24 + 0.14 * i)]} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = (x: number, y: number): Pt[] => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
  const mv = ease(f, Z(scene, 1, 0.3), 26);
  const from: Pt = [G5([2.45, 1.6])[0], G5([2.45, 1.6])[1]];
  const to = G5([2, 1]);
  const pos: Pt = [from[0] + (to[0] - from[0]) * mv, from[1] + (to[1] - from[1]) * mv];
  const ring = ease(f, Z(scene, 1, 0.3) + 26, 10);
  return (
    <>
      <Grid5 />
      <Stage>
        <Sq g={G5} pts={sq(0, 0)} a={Z(scene, 0, 0.3)} b={Z(scene, 1, 0)} color={C.green} />
        <Sq g={G5} pts={sq(3, 2)} a={Z(scene, 0, 0.5)} b={Z(scene, 1, 0)} color={C.green} />
        <circle cx={pos[0]} cy={pos[1]} r={22} fill="none" stroke={mv < 1 ? C.red : C.green} strokeWidth={9} opacity={win(f, Z(scene, 1, 0.1))} />
        <circle cx={to[0]} cy={to[1]} r={22 + ring * 16} fill="none" stroke={C.green} strokeWidth={8} opacity={ring * (1 - ring) * 3} />
      </Stage>
      <QCard x={900} y={120} w={940} size={46} text={Q5} a={-30} />
      <Chips x={900} y={480} show={() => -30} />
      <Tag x={900} y={620} a={Z(scene, 0, 0.7)} b={Z(scene, 1, 0)} color={C.green}>same area: counts once</Tag>
      <Tag x={900} y={620} a={Z(scene, 1, 0.1)} color={ARM}>every corner on a dot</Tag>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Dots cols={5} rows={5} at={G5S} r={10} />
    </Stage>
    <QCard x={680} y={100} w={600} size={40} text={Q5} a={-30} />
    <Chips x={680} y={510} size={36} show={() => -30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-flat
export const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tk = [0, 1, 2, 3, 4].map((i) => G5([i, 0]));
  return (
    <>
      <Stage>
        <Dots cols={5} rows={5} at={G5} r={12} />
        {[4, 3, 2, 1].map((k) => (
          <Sq key={k} g={G5} pts={box(k)} a={Z(scene, 1, 0.04 + 0.12 * (k - 1))} color={C.green} />
        ))}
        <Arr a={tk[0]} b={tk[4]} t={Z(scene, 0, 0.3)} end={Z(scene, 1, 0)} color={ARM} />
        {tk.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={ARM} opacity={win(f, Z(scene, 0, 0.3 + 0.1 * i), Z(scene, 1, 0))} />
        ))}
        <Lbl x={480} y={822} t="4 units" a={Z(scene, 0, 0.5)} b={Z(scene, 1, 0)} color={ARM} />
      </Stage>
      {[1, 4, 9, 16].map((v, i) => (
        <Num key={v} x={900 + i * 220} y={300} v={v} a={Z(scene, 1, 0.55 + 0.11 * i)} color={C.green} />
      ))}
      <TexAt x={900} y={430} tex="\text{side }1,2,3,4" size={56} a={Z(scene, 1, 0.1)} />
    </>
  );
};

// ============================================================ sol1-tilt
export const Tilt: SceneComponent = ({ scene }) => {
  const sq = sqOf(2, 1);
  const L1 = Z(scene, 1, 0);
  const L2 = Z(scene, 2, 0);
  return (
    <>
      <Stage>
        <Dots cols={5} rows={5} at={G5} r={12} />
        <Sq g={G5} pts={sq} a={Z(scene, 0, 0.72)} fill={C.violet} />
        <Sq g={G5} pts={box(3)} a={L2} color={C.amber} dashed w={7} fill="none" />
        <Arr a={G5([1, 0])} b={G5([3, 0])} t={Z(scene, 0, 0.2)} end={L1 + 30} color={C.blue} />
        <Arr a={G5([3, 0])} b={G5([3, 1])} t={Z(scene, 0, 0.4)} end={L1 + 30} color={C.green} />
        <Arr a={G5([3, 1])} b={G5([2, 1])} t={Z(scene, 1, 0.15)} end={L2} color={C.blue} />
        <Arr a={G5([2, 1])} b={G5([2, 3])} t={Z(scene, 1, 0.4)} end={L2} color={C.green} />
        <Lbl x={G5([2, 0])[0]} y={822} t="2 across" a={Z(scene, 0, 0.25)} b={L1 + 30} color={C.blue} />
        <Lbl x={G5([3, 0.5])[0] + 20} y={G5([3, 0.5])[1]} t="1 up" a={Z(scene, 0, 0.45)} b={L1 + 30} color={C.green} anchor="start" />
        <Lbl x={G5([2.5, 1])[0]} y={G5([2.5, 1])[1] + 46} t="1 across" a={Z(scene, 1, 0.2)} b={L2} color={C.blue} />
        <Lbl x={G5([2, 2.5])[0] - 18} y={G5([2, 2.5])[1]} t="2 up" a={Z(scene, 1, 0.45)} b={L2} color={C.green} anchor="end" />
        <Lbl x={G5([0.5, 0])[0]} y={822} t="1" a={Z(scene, 2, 0.4)} color={C.blue} />
        <Lbl x={G5([2, 0])[0]} y={822} t="2" a={Z(scene, 2, 0.55)} color={C.green} />
      </Stage>
      <TexAt x={960} y={300} tex="1 + 2 = 3" size={72} a={Z(scene, 2, 0.6)} />
      <TexAt x={960} y={440} tex="\text{across} + \text{up} \le 4" size={64} a={Z(scene, 3, 0.35)} />
    </>
  );
};

// ============================================================ sol1-area
const STEPS: { ab: [number, number]; v: number; line: number }[] = [
  { ab: [1, 1], v: 2, line: 2 },
  { ab: [2, 1], v: 5, line: 3 },
  { ab: [3, 1], v: 10, line: 4 },
  { ab: [2, 2], v: 8, line: 5 },
];
export const Area: SceneComponent = ({ scene }) => {
  const L2 = Z(scene, 2, 0);
  const L6 = Z(scene, 6, 0);
  return (
    <>
      <Stage>
        <Dots cols={5} rows={5} at={G5} r={12} />
        <Sq g={G5} pts={sqOf(2, 1)} a={-30} b={L2} fill={C.violet} op={0.9} />
        <Poly pts={[G5([1, 0]), G5([3, 0]), G5([3, 1])]} progress={ease(useCurrentFrame(), Z(scene, 0, 0.2), 16)} opacity={win(useCurrentFrame(), -30, L2)} color={C.amber} fill={C.amber} fillOpacity={0.4} width={8} />
        <Lbl x={G5([2, 0])[0]} y={822} t="across" a={Z(scene, 0, 0.35)} b={L2} color={C.blue} />
        <Lbl x={G5([3, 0.5])[0] + 20} y={G5([3, 0.5])[1]} t="up" a={Z(scene, 0, 0.5)} b={L2} color={C.green} anchor="start" />
        <Lbl x={G5([1.9, 0.62])[0]} y={G5([1.9, 0.62])[1]} t="side" a={Z(scene, 0, 0.65)} b={L2} color={ARM} anchor="end" />
        {STEPS.map((s, i) => (
          <Sq key={i} g={G5} pts={sqOf(...s.ab)} a={Z(scene, s.line, 0)} b={Z(scene, s.line + 1, 0)} fill={C.violet} />
        ))}
        <Sq g={G5} pts={sqOf(2, 1)} a={L6} dashed color={C.amber} fill="none" w={7} />
        <Sq g={G5} pts={sqOf(1, 2)} a={L6} fill={C.violet} />
      </Stage>
      <TexAt x={900} y={130} tex="\text{area} = \text{across}^2 + \text{up}^2" size={60} a={Z(scene, 1, 0.55)} />
      {STEPS.map((s, i) => (
        <TexAt key={i} x={900} y={260} tex={`${s.ab[0]}^2 + ${s.ab[1]}^2 = ${s.v}`} size={72} a={Z(scene, s.line, 0.25)} b={Z(scene, s.line + 1, 0)} />
      ))}
      <TexAt x={900} y={260} tex="\text{across} \leftrightarrow \text{up}:\ \text{same area}" size={60} a={L6 + 10} />
      <Tag x={900} y={350} a={Z(scene, 6, 0.55)} color={C.green} size={48}>list closed</Tag>
      {STEPS.map((s, i) => (
        <Num key={i} x={900 + i * 200} y={470} v={s.v} a={Z(scene, s.line, 0.7)} color={C.violet} />
      ))}
    </>
  );
};

// ============================================================ sol1-answer
const SORTED: [number, boolean][] = [[1, true], [2, false], [4, true], [5, false], [8, false], [9, true], [10, false], [16, true]];
export const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = Z(scene, 1, 1);
  return (
    <>
      <Grid5 />
      {SORTED.map(([v, st], i) => (
        <Num key={v} x={900 + (i % 4) * 200} y={130 + Math.floor(i / 4) * 110} v={v} a={Z(scene, 0, 0.12 + 0.1 * i)} color={st ? C.green : C.violet} />
      ))}
      <div style={{ position: 'absolute', left: 900, top: 360, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, Z(scene, 0, 0.3), 12) }}>
        <span style={{ color: C.green }}>● straight</span>
        <span style={{ color: C.violet, marginLeft: 36 }}>● tilted</span>
      </div>
      <Chips x={900} y={470} show={() => Z(scene, 2, 0)} glow={(i) => [i === 3 ? Z(scene, 2, 0.2) : 1e7, 1e7]} color={C.green} />
      <Answer x={1560} y={715} value="8" start={a1} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const BOX_ROWS: { tex: string; line: number; t: number; y: number }[] = [
  { tex: '1 \\times 1:\\ \\ 1', line: 2, t: 0.45, y: 130 },
  { tex: '2 \\times 2:\\ \\ 4,\\ \\ 4 - 2 = 2', line: 3, t: 0.3, y: 230 },
  { tex: '3 \\times 3:\\ \\ 9,\\ \\ 9 - 4 = 5', line: 4, t: 0.3, y: 330 },
  { tex: '4 \\times 4:\\ \\ 16,\\ \\ 16 - 6 = 10', line: 5, t: 0.2, y: 430 },
  { tex: '\\phantom{4 \\times 4:\\ \\ }16 - 8 = 8', line: 5, t: 0.65, y: 520 },
];
const COUNTS = [1, 2, 2, 3];
const COUNT_Y = [130, 230, 330, 475];
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = (i: number) => Z(scene, i, 0);
  // box 3 / a = 1 corner triangles slide into two rectangles (L1)
  const p = ease(f, Z(scene, 1, 0.55), 30);
  const k = 3, a = 1;
  const A: Pt = [1000, 460], B: Pt = [1500, 560]; // bottom-left of the two rectangles
  const base = (kk: number, aa: number) => ({ BL: [220, 760], BR: [220 + U * aa, 760], TR: [220 + U * (kk - aa), 760 - U * aa], TL: [220, 760 - U * (kk - aa)] });
  const src = base(k, a);
  const move: Record<string, Pt> = {
    BL: [B[0] - src.BL[0], B[1] - src.BL[1]],
    BR: [A[0] - src.BR[0], A[1] - src.BR[1]],
    TR: [B[0] - src.TR[0], B[1] - src.TR[1]],
    TL: [A[0] - src.TL[0], A[1] - src.TL[1]],
  };
  const names = ['BL', 'BR', 'TR', 'TL'];
  const T3 = tris(k, a);
  const L2 = Ls(2);
  const showDemo1 = win(f, Z(scene, 1, 0), L2);
  const demos: { k: number; a: number; from: number; to: number }[] = [
    { k: 2, a: 1, from: Ls(3), to: Ls(4) },
    { k: 3, a: 1, from: Ls(4), to: Ls(5) },
    { k: 4, a: 1, from: Ls(5), to: Z(scene, 5, 0.55) },
    { k: 4, a: 2, from: Z(scene, 5, 0.55), to: Ls(6) },
  ];
  return (
    <>
      <Stage>
        <Dots cols={5} rows={5} at={G5} r={12} />
        {[4, 3, 2, 1].map((kk) => (
          <Sq key={kk} g={G5} pts={box(kk)} a={Z(scene, 0, 0.5 + 0.1 * (4 - kk))} b={Ls(1)} color={C.amber} dashed w={6} fill="none" />
        ))}
        {/* L1: 3x3 box, tilted square, four triangles that slide into two rectangles */}
        <g opacity={showDemo1}>
          <Poly pts={box(3).map(G5)} color={C.amber} fill="none" dashed width={7} />
          <Poly pts={inBox(3, 1).map(G5)} color={ARM} fill={ARM} width={8} />
          {T3.map((t, i) => (
            <g key={i} transform={`translate(${move[names[i]][0] * p} ${move[names[i]][1] * p})`}>
              <Poly pts={t.map(G5)} color={C.amber} fill={C.amber} fillOpacity={0.45} width={6} />
            </g>
          ))}
        </g>
        <Lbl x={1130} y={620} t="two rectangles" a={Z(scene, 1, 0.9)} b={L2} color={C.amber} />
        {/* L2: 1x1 box */}
        <Sq g={G5} pts={box(1)} a={Ls(2) + 10} b={Ls(3)} color={C.green} />
        {demos.map((d, i) => (
          <g key={i}>
            <Sq g={G5} pts={box(d.k)} a={d.from} b={d.to} color={C.amber} dashed w={7} fill="none" />
            <Sq g={G5} pts={inBox(d.k, d.a)} a={d.from} b={d.to} color={ARM} />
            {tris(d.k, d.a).map((t, j) => (
              <Sq key={j} g={G5} pts={t} a={d.from + 6} b={d.to} color={C.amber} w={5} />
            ))}
          </g>
        ))}
      </Stage>
      {BOX_ROWS.map((r, i) => (
        <TexAt key={i} x={900} y={r.y} tex={r.tex} size={56} a={Z(scene, r.line, r.t)} />
      ))}
      {COUNTS.map((c, i) => (
        <Num key={i} x={1650} y={COUNT_Y[i]} v={c} a={Z(scene, 6, 0.15 + 0.1 * i)} color={C.green} size={56} />
      ))}
      <TexAt x={900} y={640} tex="1 + 2 + 2 + 3 = 8" size={80} a={Z(scene, 6, 0.4)} />
    </>
  );
};

// ============================================================ traps
const TY = (i: number) => 110 + i * 184;
type Pillspec = { v: number; c: string; ghost?: boolean };
const T = C.violet, S = C.green, TW = C.amber;
const CARDS: { letter: string; v: number; line: number; to: number; pills: Pillspec[]; times: number[] }[] = [
  { letter: 'A', v: 4, line: 0, to: 1, pills: [2, 5, 8, 10].map((v) => ({ v, c: T })).concat([1, 4, 9, 16].map((v) => ({ v, c: S }))), times: [0.2, 0.28, 0.36, 0.44, 0.7, 0.76, 0.82, 0.88] },
  { letter: 'B', v: 6, line: 1, to: 2, pills: [{ v: 1, c: S }, { v: 4, c: S }, { v: 9, c: S }, { v: 16, c: S }, { v: 2, c: T }, { v: 8, c: T }, { v: 5, c: C.muted, ghost: true }, { v: 10, c: C.muted, ghost: true }], times: [0.1, 0.17, 0.24, 0.31, 0.38, 0.45, 0.65, 0.8] },
  { letter: 'C', v: 7, line: 2, to: 3, pills: [{ v: 1, c: S }, { v: 2, c: T }, { v: 4, c: S }, { v: 5, c: T }, { v: 8, c: T }, { v: 9, c: S }, { v: 16, c: S }, { v: 10, c: C.muted, ghost: true }], times: [0.1, 0.17, 0.24, 0.31, 0.38, 0.45, 0.52, 0.78] },
  { letter: 'E', v: 10, line: 3, to: 5, pills: [{ v: 1, c: S }, { v: 2, c: T }, { v: 4, c: S }, { v: 5, c: T }, { v: 5, c: TW }, { v: 8, c: T }, { v: 9, c: S }, { v: 10, c: T }, { v: 10, c: TW }, { v: 16, c: S }], times: [0.05, 0.1, 0.15, 0.2, 0.55, 0.3, 0.35, 0.4, 0.85, 0.45] },
];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const twin = (a: number, b: number, from: number, to: number, c: string) => (
    <g>
      <Sq g={G5} pts={sqOf(a, b)} a={from} b={to} fill={ARM} />
      <Sq g={G5} pts={sqOf(b, a)} a={from + 8} b={to} color={c} fill={c} />
    </g>
  );
  return (
    <>
      <Stage>
        <Dots cols={5} rows={5} at={G5} r={12} />
        {twin(2, 1, Z(scene, 4, 0.05), Z(scene, 4, 0.52), C.amber)}
        {twin(3, 1, Z(scene, 4, 0.52), Z(scene, 4, 1.4), C.amber)}
      </Stage>
      <Tag x={220} y={135} a={Z(scene, 4, 0.2)} color={C.amber}>same area</Tag>
      {CARDS.map((c, i) => {
        const o = ease(f, Z(scene, c.line, 0), 10);
        const br = win(f, Z(scene, c.line, 0), Z(scene, c.to, 0));
        return (
          <div key={c.letter} style={{ position: 'absolute', left: 840, top: TY(i), width: 1040, height: 170, boxSizing: 'border-box', background: C.card, border: `5px solid ${br > 0.5 ? C.red : C.line}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o * (0.4 + 0.6 * br) }}>
            <div style={{ position: 'absolute', left: 28, top: 38, fontSize: 64, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>
              <span style={{ color: C.muted, fontSize: 46, marginRight: 10 }}>{c.letter}</span>
              {c.v}
            </div>
            {c.pills.map((p, j) => {
              const po = ease(f, Z(scene, c.line, c.times[j]), 8);
              return (
                <div key={j} style={{ position: 'absolute', left: 170 + j * 84, top: 44, minWidth: 66, boxSizing: 'border-box', textAlign: 'center', padding: '4px 6px', borderRadius: 16, fontSize: 48, fontWeight: 900, color: p.ghost ? C.muted : '#fff', background: p.ghost ? 'transparent' : p.c, border: p.ghost ? `4px dashed ${C.muted}` : '4px solid transparent', opacity: po }}>
                  {p.v}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Dots cols={6} rows={6} at={G6} start={0} r={11} />
    </Stage>
    <QCard x={900} y={150} w={940} size={48} text={Q6} a={Z(scene, 0, 0.1)} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Dots cols={6} rows={6} at={G6S} r={9} />
    </Stage>
    <QCard x={680} y={150} w={600} size={40} text={Q6} a={-30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VAnswer: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Dots cols={6} rows={6} at={G6} r={11} />
      <Sq g={G6} pts={box(5)} a={Z(scene, 1, 0.05)} b={Z(scene, 1, 0.45)} color={C.blue} />
      <Sq g={G6} pts={sqOf(4, 1)} a={Z(scene, 1, 0.5)} b={Z(scene, 2, 0)} color={C.blue} />
      <Sq g={G6} pts={sqOf(3, 2)} a={Z(scene, 2, 0.05)} b={Z(scene, 3, 0.2)} color={C.blue} />
    </Stage>
    <TexAt x={900} y={110} tex="\text{across} + \text{up} \le 5" size={60} a={Z(scene, 0, 0.45)} />
    {SORTED.map(([v, st], i) => (
      <Num key={v} x={900 + (i % 4) * 150} y={220 + Math.floor(i / 4) * 90} v={v} a={Z(scene, 0, 0.05 + 0.04 * i)} color={st ? C.green : C.violet} size={52} />
    ))}
    {[[25, 1, 0.35], [17, 1, 0.9], [13, 2, 0.35]].map(([v, l, t], i) => (
      <Num key={v} x={900 + i * 170} y={410} v={v} a={Z(scene, l, t)} color={C.blue} size={52} />
    ))}
    <TexAt x={900} y={500} tex="5^2 = 25" size={64} a={Z(scene, 1, 0.1)} />
    <TexAt x={900} y={570} tex="4^2 + 1^2 = 17" size={64} a={Z(scene, 1, 0.55)} />
    <TexAt x={900} y={640} tex="3^2 + 2^2 = 13" size={64} a={Z(scene, 2, 0.1)} />
    <TexAt x={900} y={710} tex="8 + 3" size={64} a={Z(scene, 2, 0.85)} />
    <Answer x={1620} y={710} value="11" start={Z(scene, 3, 1)} chime={CHIME} />
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Dots cols={5} rows={5} at={G5} r={12} />
      <Sq g={G5} pts={sqOf(2, 1)} a={Z(scene, 0, 0.1)} />
    </Stage>
    <TexAt x={900} y={320} tex="\text{area} = \text{across}^2 + \text{up}^2" size={64} a={Z(scene, 0, 0.3)} />
    <SignOff start={Z(scene, 1, 0.1)} text="Happy tilting!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flat': Flat,
  'sol1-tilt': Tilt,
  'sol1-area': Area,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: the 5 x 5 dots with one plain 1 x 1 square. No tilted square, no areas, never the answer. */
export const Thumb: React.FC = () => {
  const g = mk(90, 510, 120);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Any Size</span>, <span key="b" style={{ color: C.red }}>Goes?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <Dots cols={5} rows={5} at={g} r={14} />
        <Poly pts={[[0, 0], [1, 0], [1, 1], [0, 1]].map((p) => g(p as Pt))} color={C.violet} fill={C.violet} width={10} />
      </svg>
    </ThumbFrame>
  );
};
