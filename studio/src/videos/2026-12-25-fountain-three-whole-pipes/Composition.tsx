import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-12-25-fountain-three-whole-pipes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const CX = '#7b61ff';
const CY = '#0cc281';
const CD = '#f59e0b';
const OK = '#21c45d';
const BAD = '#ef4343';
const PARK = '#8fd9ad';
const GREY = '#8a91a0';
const PCOL = [CX, CY, CD];

// ---------------------------------------------------------------- geometry
type Geo = { W: number; H: number; hyp: number; ox: number; oy: number; u: number };
const GM: Geo = { W: 8, H: 6, hyp: 10, ox: 110, oy: 750, u: 95 };
const GMINI: Geo = { ...GM, oy: 520, u: 46 };
const GV: Geo = { W: 12, H: 5, hyp: 13, ox: 90, oy: 560, u: 66 };
type P2 = [number, number];
const px = (g: Geo, x: number, y: number): P2 => [g.ox + g.u * x, g.oy - g.u * y];
const dist = (g: Geo, x: number, y: number) => (g.W * g.H - g.H * x - g.W * y) / g.hyp;
const footOf = (g: Geo, x: number, y: number): P2 => {
  const d = dist(g, x, y);
  return [x + (d * g.H) / g.hyp, y + (d * g.W) / g.hyp];
};
const bump = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
const pulseK = (f: number, s: number) => 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 18)));

const G1: P2 = [3.2, 1.4];
const G2: P2 = [1.5, 2.6];
const G3: P2 = [4.4, 0.9];

// ---------------------------------------------------------------- svg pieces
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Lab: React.FC<{ x: number; y: number; t: string; s: number; color?: string; size?: number; anchor?: 'middle' | 'start' | 'end'; pulses?: number[]; e?: number }> = ({ x, y, t, s, color = C.ink, size = 48, anchor = 'middle', pulses = [], e }) => {
  const f = useCurrentFrame();
  const k = [s, ...pulses].reduce((m, p) => Math.max(m, pulseK(f, p) - 1), 0) + 1;
  const o = ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o <= 0) return null;
  return (
    <text transform={`translate(${x} ${y}) scale(${k})`} textAnchor={anchor} dominantBaseline="middle" fontSize={size} fontWeight={900} fill={color} opacity={o} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
      {t}
    </text>
  );
};

const Tri: React.FC<{
  g: Geo; fillOp?: number; fillAt?: number; stroke?: string; flash?: [number, number]; vl?: (number | undefined)[]; vp?: (number[] | undefined)[];
  sw?: number; sh?: number; sy?: number; swp?: number[]; shp?: number[]; fs?: number;
}> = ({ g, fillOp = 0.35, fillAt = -100, stroke = C.ink, flash, vl = [], vp = [], sw, sh, sy, swp, shp, fs = 48 }) => {
  const f = useCurrentFrame();
  const a = px(g, 0, 0), b = px(g, g.W, 0), c = px(g, 0, g.H);
  const fl = flash ? bump(f, flash[0], flash[1]) : 0;
  const poly = `${a.join(',')} ${b.join(',')} ${c.join(',')}`;
  const mx = (b[0] + a[0]) / 2, my = (c[1] + a[1]) / 2;
  const kx = g.H / g.hyp, ky = g.W / g.hyp;
  const sm = [(b[0] + c[0]) / 2 + kx * 52, (b[1] + c[1]) / 2 - ky * 52];
  return (
    <g>
      <polygon points={poly} fill={PARK} opacity={fillOp * ease(f, fillAt, 14)} />
      <polygon points={poly} fill="none" stroke={stroke} strokeWidth={8} strokeLinejoin="round" />
      {fl > 0 && <polygon points={poly} fill="none" stroke={BAD} strokeWidth={14} strokeLinejoin="round" opacity={fl} />}
      {vl[0] !== undefined && <Lab x={a[0]} y={a[1] + 52} t="(0, 0)" s={vl[0]} size={fs} pulses={vp[0]} />}
      {vl[1] !== undefined && <Lab x={b[0]} y={b[1] + 52} t={`(${g.W}, 0)`} s={vl[1]} size={fs} pulses={vp[1]} />}
      {vl[2] !== undefined && <Lab x={c[0] + 90} y={c[1] - 18} t={`(0, ${g.H})`} s={vl[2]} size={fs} pulses={vp[2]} />}
      {sw !== undefined && <Lab x={mx} y={a[1] + 52} t={String(g.W)} s={sw} color={C.muted} pulses={swp} />}
      {sh !== undefined && <Lab x={a[0] - 36} y={my} t={String(g.H)} s={sh} color={C.muted} pulses={shp} />}
      {sy !== undefined && <Lab x={sm[0]} y={sm[1]} t={String(g.hyp)} s={sy} color={C.muted} />}
    </g>
  );
};

const Dot: React.FC<{ g: Geo; x: number; y: number; s: number; color?: string; r?: number; op?: number }> = ({ g, x, y, s, color = OK, r = 17, op = 1 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  if (k <= 0) return null;
  const [cx, cy] = px(g, x, y);
  return <circle cx={cx} cy={cy} r={r * k} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
};

const Pipes: React.FC<{ g: Geo; x: number; y: number; s: number | number[]; labels?: string[]; lt?: number[]; ls?: number; w?: number; op?: number; dur?: number; fs?: number; idx?: number[] }> = ({ g, x, y, s, labels, lt = [0.5, 0.5, 0.5], ls, w = 7, op = 1, dur = 14, fs = 48, idx = [0, 1, 2] }) => {
  const f = useCurrentFrame();
  const ss = Array.isArray(s) ? s : [s, s + 12, s + 24];
  const ft = footOf(g, x, y);
  const A = px(g, x, y);
  const E = [px(g, 0, y), px(g, x, 0), px(g, ft[0], ft[1])];
  const k = g.H / g.hyp, m = g.W / g.hyp;
  const dirs = [[[1, 0], [0, 1]], [[0, -1], [1, 0]], [[-k, m], [-m, -k]]];
  const offs = [[0, -30], [34, 0], [29, 22]];
  return (
    <g opacity={op}>
      {idx.map((i) => {
        const p = ease(f, ss[i], dur);
        const e = E[i];
        const len = Math.hypot(e[0] - A[0], e[1] - A[1]);
        if (p <= 0) return null;
        const [u1, u2] = dirs[i];
        const a = 20;
        const mk = `M ${e[0] + a * u1[0]} ${e[1] + a * u1[1]} L ${e[0] + a * (u1[0] + u2[0])} ${e[1] + a * (u1[1] + u2[1])} L ${e[0] + a * u2[0]} ${e[1] + a * u2[1]}`;
        return (
          <g key={i}>
            <line x1={A[0]} y1={A[1]} x2={A[0] + (e[0] - A[0]) * p} y2={A[1] + (e[1] - A[1]) * p} stroke={PCOL[i]} strokeWidth={w} strokeLinecap="round" />
            {len > 6 && <path d={mk} fill="none" stroke={PCOL[i]} strokeWidth={Math.max(4, w * 0.6)} opacity={ease(f, ss[i] + dur, 6)} />}
            {labels && labels[i] && (
              <Lab x={A[0] + (e[0] - A[0]) * lt[i] + offs[i][0] * (fs / 48)} y={A[1] + (e[1] - A[1]) * lt[i] + offs[i][1] * (fs / 48)} t={labels[i]} s={ls ?? ss[i] + dur} color={PCOL[i]} size={fs} />
            )}
          </g>
        );
      })}
    </g>
  );
};

const Spray: React.FC<{ g: Geo; x: number; y: number; s: number }> = ({ g, x, y, s }) => {
  const f = useCurrentFrame();
  const [cx, cy] = px(g, x, y);
  const k = pop(f, s);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      {[-1, 0, 1].map((i) => <line key={i} x1={i * 9} y1={-24} x2={i * 22} y2={-52} stroke="#3c83f6" strokeWidth={6} strokeLinecap="round" />)}
      <circle r={22} fill="#3c83f6" stroke="#fff" strokeWidth={5} />
    </g>
  );
};

const Corners: React.FC<{ g: Geo; x: number; y: number; s: number; op?: number }> = ({ g, x, y, s, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 18);
  const A = px(g, x, y);
  return (
    <g opacity={op}>
      {[px(g, 0, 0), px(g, g.W, 0), px(g, 0, g.H)].map((e, i) => (
        <line key={i} x1={A[0]} y1={A[1]} x2={A[0] + (e[0] - A[0]) * p} y2={A[1] + (e[1] - A[1]) * p} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
      ))}
    </g>
  );
};

const Tint: React.FC<{ g: Geo; x: number; y: number; k: 0 | 1 | 2; o: number }> = ({ g, x, y, k, o }) => {
  const A = px(g, x, y), O = px(g, 0, 0), B = px(g, g.W, 0), Cc = px(g, 0, g.H);
  const tri = [[O, Cc, A], [O, B, A], [B, Cc, A]][k];
  return <polygon points={tri.map((p) => p.join(',')).join(' ')} fill={PCOL[k]} opacity={o} />;
};

// ---------------------------------------------------------------- panel pieces
const Ln: React.FC<{ x?: number; y: number; s: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x = 960, y, s, e, style, children }) => {
  const f = useCurrentFrame();
  const u = fadeUp(f, s);
  const o = (u.opacity as number) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', ...u, opacity: o, ...style }}>{children}</div>;
};

const Mk: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width={54} height={54} viewBox="0 0 54 54" style={{ marginLeft: 26 }}>
    {ok ? (
      <>
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : (
      <>
        <circle cx={27} cy={27} r={25} fill="none" stroke={GREY} strokeWidth={4} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
  </svg>
);

type RowSpec = { y: number; s: number; e?: number; tex: string; ok?: boolean; size?: number };
const Rows: React.FC<{ rows: RowSpec[]; size?: number }> = ({ rows, size = 48 }) => (
  <>
    {rows.map((r, i) => (
      <Ln key={i} y={r.y} s={r.s} e={r.e}>
        <Tex tex={r.tex} size={r.size ?? size} />
        {r.ok !== undefined && <Mk ok={r.ok} />}
      </Ln>
    ))}
  </>
);

const EQ = T`\textcolor{#7b61ff}{3x}+\textcolor{#0cc281}{4y}+\textcolor{#f59e0b}{5d}=24`;
const EQV = T`\textcolor{#7b61ff}{5x}+\textcolor{#0cc281}{12y}+\textcolor{#f59e0b}{13d}=60`;
const Boxed: React.FC<{ x?: number; y: number; s: number; tex: string; size?: number; e?: number }> = ({ x = 960, y, s, tex, size = 58, e }) => (
  <Ln x={x} y={y} s={s} e={e} style={{ border: `6px solid ${CD}`, borderRadius: 20, padding: '6px 26px', background: '#fff' }}>
    <Tex tex={tex} size={size} />
  </Ln>
);

const QCard: React.FC<{ y?: number; w?: number; s?: number; size?: number; x?: number; children: React.ReactNode }> = ({ x = 940, y = 110, w = 940, s = 2, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '24px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s) }}>{children}</div>
  );
};

const ChoiceRow: React.FC<{ x?: number; y: number }> = ({ x = 940, y }) => (
  <Choices x={x} y={y} start={(i) => 6 + i * 3} items={['1', '2', '3', '4', '5']} />
);

const QText: React.FC<{ marks?: number[]; size?: number }> = ({ marks, size }) => {
  const m = (i: number) => (marks ? marks[i] : 99999);
  return (
    <QCard size={size}>
      A triangle has its corners at (0, 0), (8, 0) and (0, 6). How many points <Mark on={m(0)}>strictly inside</Mark> it have <Mark on={m(1)}>whole-number distances</Mark> to <Mark on={m(2)}>all three sides</Mark>?
    </QCard>
  );
};

const L = at;
const Hf: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 54, children }) => <span style={{ fontSize: size, fontWeight: 700, color: C.ink }}>{children}</span>;

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = L(scene, 1, 0.05), a1 = L(scene, 1, 0.3), a2 = L(scene, 1, 0.45), a3 = L(scene, 1, 0.72);
  const ip = (vs: number[]) => {
    const t = [a0, a1, a2, a3];
    if (f <= t[0]) return vs[0];
    for (let i = 0; i < 3; i++) if (f <= t[i + 1]) return vs[i] + (vs[i + 1] - vs[i]) * ease(f, t[i], t[i + 1] - t[i]);
    return vs[3];
  };
  const x = ip([G1[0], G2[0], G2[0], G3[0]]);
  const y = ip([G1[1], G2[1], G2[1], G3[1]]);
  return (
    <>
      <Svg>
        <Tri g={GM} fillOp={0.6} />
        <Pipes g={GM} x={x} y={y} s={[L(scene, 0, 0.1), L(scene, 0, 0.35), L(scene, 0, 0.6)]} labels={['? m', '? m', '? m']} ls={L(scene, 0, 0.85)} fs={44} />
        <Spray g={GM} x={x} y={y} s={2} />
      </Svg>
      <Ln x={960} y={150} s={L(scene, 0, 0.2)} style={{ fontSize: 64, fontWeight: 900, whiteSpace: 'normal', width: 900 }}>A park shaped like a triangle</Ln>
      <Ln x={960} y={290} s={L(scene, 1, 0.1)} style={{ fontSize: 58, fontWeight: 900, color: CD, whiteSpace: 'normal', width: 900 }}>Every pipe: a whole number of meters</Ln>
      <Ln x={960} y={500} s={L(scene, 1, 0.55)} style={{ fontSize: 70, fontWeight: 900, color: CX, whiteSpace: 'normal', width: 900 }}>How many spots work?</Ln>
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Tri g={GM} vl={[L(scene, 1, 0.15), L(scene, 1, 0.45), L(scene, 1, 0.75)]} />
    </Svg>
    <QText marks={[L(scene, 2, 0.12), L(scene, 2, 0.4), L(scene, 2, 0.75)]} />
    <ChoiceRow y={560} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Tri g={GM} fillOp={0.5} fillAt={L(scene, 0, 0.7)} flash={[L(scene, 0, 0.15), L(scene, 0, 0.6)]} vl={[0, 0, 0]} />
        <Pipes g={GM} x={G1[0]} y={G1[1]} s={[L(scene, 1, 0.25), L(scene, 1, 0.4), L(scene, 1, 0.55)]} w={8} />
        <Dot g={GM} x={G1[0]} y={G1[1]} s={L(scene, 1, 0.1)} color={C.ink} />
      </Svg>
      <Ln x={960} y={200} s={L(scene, 0, 0.1)} style={{ fontSize: 64, fontWeight: 900 }}>Strictly inside</Ln>
      <Ln x={960} y={300} s={L(scene, 0, 0.3)} style={{ fontSize: 56, fontWeight: 800, color: BAD }}>on a side: not allowed</Ln>
      <Ln x={960} y={480} s={L(scene, 1, 0.1)} style={{ fontSize: 64, fontWeight: 900 }}>Distance = shortest way</Ln>
      <Ln x={960} y={580} s={L(scene, 1, 0.5)} style={{ fontSize: 56, fontWeight: 800, color: CX }}>pipe meets side at a right angle</Ln>
      {f < 0 && null}
    </>
  );
};

// ================================================================ pause cards
const Short: React.FC<{ v?: boolean }> = ({ v }) => (
  <div style={{ fontSize: 36, lineHeight: 1.3 }}>
    Corners (0, 0), ({v ? 12 : 8}, 0), (0, {v ? 5 : 6}). How many inside points have whole-number distances to all 3 sides?
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Tri g={GM} vl={[0, 0, 0]} /></Svg>
    <QCard x={940} y={100} w={940} size={34}><Short /></QCard>
    <ChoiceRow x={980} y={756} />
    <Countdown scene={scene} seconds={5} x={1410} y={510} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Tri g={GV} vl={[0, 0, 0]} /></Svg>
    <QCard x={940} y={100} w={940} size={34}><Short v /></QCard>
    <Countdown scene={scene} seconds={5} x={1410} y={510} tick={TICK} />
  </>
);

// ================================================================ sol1-area
const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => L(scene, i, t);
  const tintO = (k: 0 | 1 | 2) => {
    const w: [number, number][] = [[s(4, 0), s(5, 0)], [s(5, 0), s(5, 0.55)], [s(5, 0.55), s(6, 0)]];
    return ease(f, s(3, 0.3), 14) * 0.2 + bump(f, w[k][0], w[k][1]) * 0.25;
  };
  const Term: React.FC<{ i: number; tex: string; fy: number; fx: number }> = ({ i, tex, fy, fx }) => {
    const p = ease(f, s(7, 0.08 + 0.12 * i), 26);
    return (
      <span style={{ display: 'inline-block', transform: `translate(${(1 - p) * fx}px, ${(1 - p) * fy}px)` }}>
        <Tex tex={tex} size={58} />
      </span>
    );
  };
  return (
    <>
      <Svg>
        <Tri g={GM} vl={[0, 0, 0]} sw={s(2, 0.05)} sh={s(2, 0.05)} swp={[s(2, 0.05)]} shp={[s(2, 0.05)]} sy={s(2, 0.8)} />
        {[0, 1, 2].map((k) => <Tint key={k} g={GM} x={G1[0]} y={G1[1]} k={k as 0 | 1 | 2} o={tintO(k as 0 | 1 | 2)} />)}
        <Corners g={GM} x={G1[0]} y={G1[1]} s={s(3, 0.15)} />
        <Pipes g={GM} x={G1[0]} y={G1[1]} s={[s(1, 0.2), s(1, 0.5), s(1, 0.78)]} labels={['x', 'y', 'd']} w={9} />
        <Dot g={GM} x={G1[0]} y={G1[1]} s={s(0, 0.3)} color={C.ink} />
      </Svg>
      <Ln y={105} s={s(2, 0.15)}><Tex tex={T`6^2+8^2=36+64=100`} size={54} /></Ln>
      <Ln y={180} s={s(2, 0.8)}><Tex tex={T`\text{slanted side}=10`} size={54} /></Ln>
      <Ln y={250} s={s(3, 0.45)} style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>distance = height</Ln>
      <Ln y={330} s={s(4, 0.3)}><Hf>½ · 6 · <b style={{ color: CX }}>x = 3x</b></Hf></Ln>
      <Ln y={415} s={s(5, 0.15)}><Hf>½ · 8 · <b style={{ color: CY }}>y = 4y</b></Hf></Ln>
      <Ln y={500} s={s(5, 0.6)}><Hf>½ · 10 · <b style={{ color: CD }}>d = 5d</b></Hf></Ln>
      <Ln y={585} s={s(6, 0.5)}><Hf>½ · 8 · 6 = ½ · 48 = 24</Hf></Ln>
      <Ln y={700} s={s(7, 0.05)} style={{ border: `6px solid ${CD}`, borderRadius: 20, padding: '4px 26px', background: '#fff', opacity: ease(f, s(7, 0.05), 6) }}>
        <Term i={0} tex={T`\textcolor{#7b61ff}{3x}`} fx={440} fy={-370} />
        <span style={{ opacity: ease(f, s(7, 0.55), 10) }}><Tex tex="+" size={58} /></span>
        <Term i={1} tex={T`\textcolor{#0cc281}{4y}`} fx={420} fy={-285} />
        <span style={{ opacity: ease(f, s(7, 0.55), 10) }}><Tex tex="+" size={58} /></span>
        <Term i={2} tex={T`\textcolor{#f59e0b}{5d}`} fx={400} fy={-200} />
        <span style={{ opacity: ease(f, s(7, 0.7), 10) }}><Tex tex="=24" size={58} /></span>
      </Ln>
    </>
  );
};

// ================================================================ sol1-list1 / list2
const MiniTri: React.FC<{ chips?: { t: string; s: number }[] }> = () => (
  <Svg><Tri g={GMINI} /></Svg>
);
const Chips: React.FC<{ chips: { t: string; s: number }[] }> = ({ chips }) => (
  <>
    {chips.map((c, i) => (
      <Ln key={i} x={110} y={590 + i * 80} s={c.s} style={{ background: OK, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900 }}>{c.t}</Ln>
    ))}
  </>
);
const Pinned: React.FC = () => <Boxed y={80} s={-20} tex={EQ} size={56} />;
const List1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => L(scene, i, t);
  const y = (i: number) => 270 + 60 * i;
  return (
    <>
      <MiniTri />
      <Pinned />
      <Ln y={185} s={s(0, 0.15)} style={{ fontSize: 46, fontWeight: 900, color: C.muted }}>x, y, d are whole numbers, at least 1</Ln>
      <Rows rows={[
        { y: y(0), s: s(1, 0.15), tex: T`\textcolor{#f59e0b}{d=1}:\;3x+4y=24-5=19` },
        { y: y(1), s: s(2, 0.3), tex: T`y=1:\;19-4=15,\;x=5`, ok: true },
        { y: y(2), s: s(3, 0.15), tex: T`y=2:\;19-8=11`, ok: false },
        { y: y(3), s: s(3, 0.55), tex: T`y=3:\;19-12=7`, ok: false },
        { y: y(4), s: s(4, 0.3), tex: T`y=4:\;19-16=3,\;x=1`, ok: true },
        { y: y(5), s: s(5, 0.35), tex: T`y=5:\;4\cdot 5=20>19`, ok: false },
      ]} />
    </>
  );
};
const List2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => L(scene, i, t);
  const y = (i: number) => 270 + 60 * i;
  return (
    <>
      <MiniTri />
      <Pinned />
      <Chips chips={[{ t: '(5, 1), d = 1', s: s(0, 0.05) }, { t: '(1, 4), d = 1', s: s(0, 0.2) }, { t: '(2, 2), d = 2', s: s(2, 0.5) }]} />
      <Rows rows={[
        { y: y(0), s: s(0, 0.15), tex: T`\textcolor{#f59e0b}{d=2}:\;3x+4y=24-10=14` },
        { y: y(1), s: s(1, 0.2), tex: T`y=1:\;14-4=10`, ok: false },
        { y: y(2), s: s(2, 0.25), tex: T`y=2:\;14-8=6,\;x=2`, ok: true },
        { y: y(3), s: s(1, 0.6), tex: T`y=3:\;14-12=2`, ok: false },
        { y: y(4), s: s(3, 0.1), tex: T`\textcolor{#f59e0b}{d=3}:\;3x+4y=24-15=9` },
        { y: y(5), s: s(3, 0.45), tex: T`y=1:\;9-4=5`, ok: false },
        { y: y(6), s: s(3, 0.72), tex: T`y=2:\;9-8=1`, ok: false },
        { y: y(7), s: s(4, 0.1), tex: T`\textcolor{#f59e0b}{d=4}:\;3x+4y=24-20=4` },
        { y: y(8), s: s(4, 0.5), tex: T`3x+4y\ge 3+4=7>4`, ok: false },
      ]} />
      <Ln x={1680} y={y(8) + 4} s={s(4, 0.7)} style={{ background: BAD, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900 }}>STOP</Ln>
    </>
  );
};

// ================================================================ sol1-answer
const SPOTS: { p: P2; d: number; lab: string[]; t: string }[] = [
  { p: [5, 1], d: 1, lab: ['5', '1', '1'], t: '5 right, 1 up' },
  { p: [1, 4], d: 1, lab: ['1', '4', '1'], t: '1 right, 4 up' },
  { p: [2, 2], d: 2, lab: ['2', '2', '2'], t: '2 right, 2 up' },
];
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = (i: number) => L(scene, 0, [0.28, 0.54, 0.79][i]);
  return (
    <>
      <Svg>
        <Tri g={GM} vl={[0, 0, 0]} />
        {SPOTS.map((sp, i) => {
          const a = px(GM, 0.2, 0.25), mid = px(GM, sp.p[0], 0.25), b = px(GM, sp.p[0], sp.p[1]);
          const p1 = ease(f, st(i), 12), p2 = ease(f, st(i) + 12, 12);
          const o = 1 - ease(f, st(i) + 40, 14) * 0.85;
          const c = [CX, CY, CD][i];
          return (
            <g key={i}>
              {i < 2 && (
                <g opacity={o} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round">
                  <line x1={a[0]} y1={a[1]} x2={a[0] + (mid[0] - a[0]) * p1} y2={a[1]} />
                  <line x1={mid[0]} y1={mid[1]} x2={mid[0]} y2={mid[1] + (b[1] - mid[1]) * p2} />
                </g>
              )}
              {i === 2 && (
                <g opacity={o} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round">
                  <line x1={a[0]} y1={a[1]} x2={a[0] + (mid[0] - a[0]) * p1} y2={a[1]} />
                  <line x1={mid[0]} y1={mid[1]} x2={mid[0]} y2={mid[1] + (b[1] - mid[1]) * p2} />
                </g>
              )}
              <Pipes g={GM} x={sp.p[0]} y={sp.p[1]} s={st(i) + 14} labels={sp.lab} lt={i === 0 ? [0.3, 0.5, 0.5] : i === 1 ? [0.5, 0.25, 0.5] : [0.25, 0.75, 0.5]} w={6} fs={44} />
              <Dot g={GM} x={sp.p[0]} y={sp.p[1]} s={st(i) + 12} />
            </g>
          );
        })}
      </Svg>
      {SPOTS.map((sp, i) => (
        <Ln key={i} y={150 + i * 90} s={st(i) + 12} style={{ fontSize: 48, fontWeight: 800 }}>
          <span style={{ color: C.muted, width: 300 }}>{sp.t}</span>
          <Tex tex={T`(${sp.p[0]},\,${sp.p[1]}),\ d=${sp.d}`} size={50} />
          <span style={{ opacity: ease(f, L(scene, 1, 0.1 + 0.15 * i), 8) }}><Mk ok /></span>
        </Ln>
      ))}
      <Ln x={960} y={470} s={L(scene, 1, 0.88)}><Pill x={0} y={0} color={C.violet} style={{ position: 'relative' }}>Choice C</Pill></Ln>
      <Answer x={1650} y={700} value="3" start={L(scene, 1, 0.98)} chime={CHIME} />
    </>
  );
};

// ================================================================ sol2
const inside = (): P2[] => {
  const o: P2[] = [];
  for (let y = 1; y <= 5; y++) for (let x = 1; 3 * x + 4 * y < 24; x++) o.push([x, y]);
  return o;
};
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => L(scene, i, t);
  const dots = inside();
  const rowS = (y: number) => s(1, 0.1 + 0.17 * (y - 1));
  return (
    <>
      <Svg>
        <Tri g={GM} vl={[0, 0, 0]} />
        <Pipes g={GM} x={3} y={2} s={[s(0, 0.12), s(0, 0.3), 9999]} idx={[0, 1]} labels={['x', 'y']} w={8} op={1 - ease(f, s(0, 0.9), 10)} />
        {dots.map(([x, y], i) => {
          const [cx, cy] = px(GM, x, y);
          return <circle key={i} cx={cx} cy={cy} r={11} fill="#555a66" opacity={ease(f, s(0, 0.5) + i, 8)} />;
        })}
        {dots.map(([x, y], i) => {
          const [cx, cy] = px(GM, x, y);
          return <circle key={`r${i}`} cx={cx} cy={cy} r={20} fill="none" stroke={CX} strokeWidth={5} opacity={ease(f, rowS(y), 8) * 0.8} />;
        })}
      </Svg>
      <Ln y={130} s={s(0, 0.2)} style={{ fontSize: 50, fontWeight: 800 }}>
        <Tex tex={T`x,\ y\ \text{whole}\ \Rightarrow\ \text{a grid dot}`} size={52} />
      </Ln>
      <Ln y={250} s={rowS(1)} style={{ gap: 4 }}>
        {[['6', 1], ['+5', 2], ['+3', 3], ['+2', 4], ['+1', 5]].map(([t, y]) => (
          <span key={String(t)} style={{ opacity: ease(f, rowS(y as number), 8) }}><Tex tex={String(t)} size={58} /></span>
        ))}
        <span style={{ opacity: ease(f, rowS(5) + 10, 8) }}><Tex tex="=17" size={58} /></span>
      </Ln>
      <Ln y={340} s={s(1, 0.8)} style={{ fontSize: 44, fontWeight: 700, color: C.muted }}>17 dots strictly inside</Ln>
      <Ln y={450} s={s(2, 0.05)}><Tex tex={EQ} size={54} /></Ln>
      <Ln y={550} s={s(2, 0.45)}><Tex tex={T`24-\textcolor{#7b61ff}{3x}-\textcolor{#0cc281}{4y}=\textcolor{#f59e0b}{5d}`} size={54} /></Ln>
      <Ln y={670} s={s(3, 0.15)} style={{ fontSize: 48, fontWeight: 900, color: CD }}>leftover = a multiple of 5</Ln>
      <Ln y={750} s={s(3, 0.5)} style={{ fontSize: 48, fontWeight: 900 }}>
        <Tex tex={T`\Rightarrow\ d\ \text{is a whole number}`} size={52} />
      </Ln>
    </>
  );
};

const Disc: React.FC<{ g: Geo; x: number; y: number; s: number; color?: string; op?: number; dim?: number }> = ({ g, x, y, s, color = '#fff', op = 1, dim = 0 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  if (k <= 0) return null;
  const [cx, cy] = px(g, x, y);
  const n = 24 - 3 * x - 4 * y;
  const good = color !== '#fff';
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`} opacity={op}>
      <circle r={34} fill={good ? color : dim > 0.5 ? '#dfe5e0' : '#fff'} stroke={good ? '#fff' : C.line} strokeWidth={4} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={good ? '#fff' : dim > 0.5 ? '#a3aab5' : C.ink}>{n}</text>
    </g>
  );
};
const Grid: SceneComponent = ({ scene, }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => L(scene, i, t);
  const dots = inside();
  const startOf = (x: number, y: number): number => {
    if (x === 1 && y === 1) return s(0, 0.45);
    if (y === 1) return s(1, 0.36 + 0.12 * (x - 2));
    if (x === 1 && y === 2) return s(2, 0.22);
    return s(2, 0.32 + 0.015 * ((y - 2) * 6 + x));
  };
  const win: Record<string, [number, string]> = { '5,1': [s(3, 0.28), 'd = 1'], '2,2': [s(3, 0.45), 'd = 2'], '1,4': [s(3, 0.6), 'd = 1'] };
  return (
    <>
      <Svg>
        <Tri g={GM} vl={[0, 0, 0]} />
        {dots.map(([x, y], i) => {
          const [cx, cy] = px(GM, x, y);
          return <circle key={i} cx={cx} cy={cy} r={11} fill="#555a66" />;
        })}
        {[2, 3, 4, 5, 6].map((x) => {
          const a = px(GM, x - 1, 1), b = px(GM, x, 1);
          const t = s(1, 0.3 + 0.12 * (x - 2));
          const o = ease(f, t, 8) * (1 - ease(f, s(2, 0), 10));
          return (
            <g key={x} opacity={o} stroke={CX} strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M ${a[0] + 26} ${a[1] + 42} L ${b[0] - 26} ${b[1] + 42} M ${b[0] - 40} ${b[1] + 32} L ${b[0] - 26} ${b[1] + 42} L ${b[0] - 40} ${b[1] + 52}`} />
              {x === 2 && <text x={(a[0] + b[0]) / 2} y={a[1] + 84} fontSize={48} fontWeight={900} fill={CX} stroke="#fff" strokeWidth={8} paintOrder="stroke" textAnchor="middle">−3</text>}
            </g>
          );
        })}
        {(() => {
          const a = px(GM, 1, 1), b = px(GM, 1, 2);
          const o = ease(f, s(2, 0.05), 8) * (1 - ease(f, s(2, 0.45), 10));
          return (
            <g opacity={o} stroke={CY} strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M ${a[0] - 50} ${a[1] - 28} L ${b[0] - 50} ${b[1] + 28} M ${b[0] - 62} ${b[1] + 42} L ${b[0] - 50} ${b[1] + 28} L ${b[0] - 38} ${b[1] + 42}`} />
              <text x={a[0] - 76} y={(a[1] + b[1]) / 2} fontSize={48} fontWeight={900} fill={CY} stroke="#fff" strokeWidth={8} paintOrder="stroke" textAnchor="middle">−4</text>
            </g>
          );
        })()}
        {dots.map(([x, y]) => {
          const key = `${x},${y}`;
          const w = win[key];
          const dim = ease(f, s(3, 0.15), 10) * (w ? 0 : 1);
          return <Disc key={key} g={GM} x={x} y={y} s={startOf(x, y)} color={w && f >= w[0] ? OK : '#fff'} dim={dim} />;
        })}
      </Svg>
      <Sequence from={s(3, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>
      <Ln y={130} s={s(0, 0.3)}><Tex tex={T`24-3-4=17`} size={58} /></Ln>
      <Ln y={230} s={s(1, 0.25)}><Tex tex={T`\to\ \text{step right:}\ \textcolor{#7b61ff}{-3}`} size={54} /></Ln>
      <Ln y={320} s={s(2, 0.1)}><Tex tex={T`\uparrow\ \text{step up:}\ \textcolor{#0cc281}{-4}`} size={54} /></Ln>
      <Ln y={450} s={s(3, 0.05)} style={{ fontSize: 50, fontWeight: 900 }}>multiples of 5 make d whole</Ln>
      <Ln y={540} s={s(3, 0.5)}><Tex tex={T`5,\ 10,\ 5\ \Rightarrow\ d=1,\ 2,\ 1`} size={54} /></Ln>
      <Ln y={650} s={s(4, 0.2)} style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 42, fontWeight: 900 }}>small numbers → list</Ln>
      <Ln y={740} s={s(4, 0.55)} style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 42, fontWeight: 900 }}>want to see it → grid</Ln>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => L(scene, i, t);
  const aOff = s(2, 0);
  const card = (i: number, label: string, color: string) => (
    <Ln y={110} s={s(i, 0.02)} e={i < 4 ? s(i === 0 ? 2 : i + 1, 0) - 4 : undefined} style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 60, fontWeight: 900 }}>{label}</Ln>
  );
  const w = (i: number) => (i < 4 ? s(i + 1, 0) - 4 : undefined);
  const aO = 1 - ease(f, aOff, 10);
  return (
    <>
      <Svg>
        <Tri g={GM} vl={[0, 0, 0]} flash={undefined} />
        {/* A */}
        <g opacity={aO}>
          <Pipes g={GM} x={2} y={2} s={s(1, 0.05)} labels={['2', '2', '2']} lt={[0.5, 0.75, 0.5]} w={7} fs={44} />
          <Dot g={GM} x={2} y={2} s={s(0, 0.5)} color={BAD} />
          <Lab x={px(GM, 2, 2)[0] + 60} y={px(GM, 2, 2)[1] - 52} t="1" s={s(0, 0.55)} color={BAD} size={96} e={s(1, 0.05)} />
          <Pipes g={GM} x={5} y={1} s={s(1, 0.6)} labels={['5', '1', '1']} lt={[0.3, 0.5, 0.5]} w={7} fs={44} />
          <Dot g={GM} x={5} y={1} s={s(1, 0.55)} />
        </g>
        {/* B */}
        <Dot g={GM} x={5} y={1} s={s(2, 0.3)} />
        <Dot g={GM} x={1} y={4} s={s(2, 0.4)} />
        <Dot g={GM} x={2} y={2} s={s(2, 0.65)} color={GREY} r={14} op={1 - ease(f, s(3, 0), 10)} />
        <Lab x={px(GM, 2, 2)[0] + 40} y={px(GM, 2, 2)[1] + 56} t="missed!" s={s(2, 0.75)} color={BAD} size={44} e={s(3, 0)} />
        {f >= s(2, 0) && f < s(3, 0) && <></>}
        <Dot g={GM} x={2} y={2} s={s(3, 0)} />
        {/* D */}
        <g opacity={ease(f, s(3, 0), 6) }>
          <Pipes g={GM} x={3} y={0} s={s(3, 0.5)} labels={['3', '', '3']} w={7} fs={44} op={1 - ease(f, s(4, 0), 10)} />
          <Dot g={GM} x={3} y={0} s={s(3, 0.45)} color={BAD} />
        </g>
        {/* E */}
        <Pipes g={GM} x={0} y={1} s={s(4, 0.35)} labels={['', '1', '4']} w={7} fs={44} />
        <Dot g={GM} x={0} y={1} s={s(4, 0.3)} color={BAD} />
      </Svg>
      {f < s(2, 0) && card(0, 'Choice A: 1', BAD)}
      {f >= s(1, 0) && f < s(2, 0) && null}
      <Ln y={210} s={s(0, 0.35)} e={w(0)} style={{ fontSize: 52, fontWeight: 800 }}>stopped at (2, 2)</Ln>
      <Ln y={300} s={s(1, 0.1)} e={w(1)} style={{ fontSize: 52, fontWeight: 800 }}><Tex tex={T`(2,2):\ \text{pipes}\ 2,\ 2,\ 2`} size={54} /></Ln>
      <Ln y={390} s={s(1, 0.55)} e={w(1)} style={{ fontSize: 52, fontWeight: 800, color: OK }}><Tex tex={T`(5,1):\ \text{pipes}\ 5,\ 1,\ 1`} size={54} /></Ln>
      <Ln y={480} s={s(1, 0.75)} e={w(1)} style={{ fontSize: 50, fontWeight: 900, color: CX }}>not equal, still whole</Ln>
      {f >= s(2, 0) && f < w(2)! && card(2, 'Choice B: 2', BAD)}
      <Ln y={210} s={s(2, 0.3)} e={w(2)}><Tex tex={T`d=1:\ (5,1),\ (1,4)`} size={54} /></Ln>
      <Ln y={300} s={s(2, 0.65)} e={w(2)} style={{ fontSize: 52, fontWeight: 800, color: GREY }}><Tex tex={T`d=2:\ (2,2)`} size={54} /><span style={{ marginLeft: 24, color: BAD }}>missed!</span></Ln>
      {f >= s(3, 0) && f < w(3)! && card(3, 'Choice D: 4', BAD)}
      <Ln y={210} s={s(3, 0.45)} e={w(3)}><Tex tex={T`(3,0):\ \text{distances}\ 3,\ 0,\ 3`} size={54} /></Ln>
      <Ln y={300} s={s(3, 0.6)} e={w(3)} style={{ fontSize: 50, fontWeight: 900, color: BAD }}>ON the bottom side</Ln>
      <Ln y={390} s={s(3, 0.82)} e={w(3)}><Tex tex={T`3+1=4`} size={58} /></Ln>
      {f >= s(4, 0) && card(4, 'Choice E: 5', BAD)}
      <Ln y={210} s={s(4, 0.35)}><Tex tex={T`(0,1):\ \text{distances}\ 0,\ 1,\ 4`} size={54} /></Ln>
      <Ln y={300} s={s(4, 0.55)} style={{ fontSize: 50, fontWeight: 900, color: BAD }}>ON the left side</Ln>
      <Ln y={390} s={s(4, 0.8)}><Tex tex={T`3+2=5`} size={58} /></Ln>
    </>
  );
};

// ================================================================ variant
const VQ: React.FC<{ s: number }> = ({ s }) => (
  <QCard y={110} s={s} size={46}>
    How many points strictly inside the triangle with vertices (0, 0), (12, 0) and (0, 5) have distances to all three sides that are whole numbers?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Tri g={GV} vl={[L(scene, 0, 0.5), L(scene, 0, 0.62), L(scene, 0, 0.74)]} /></Svg>
    <VQ s={L(scene, 0, 0.1)} />
  </>
);

// ================================================================ variant-sol
const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => L(scene, i, t);
  const W = [4.3, 1.6] as const;
  const y = (i: number) => 220 + 60 * i;
  const aE = s(2, 0.15);
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Tri g={GV} vl={[0, 0, 0]} sy={s(0, 0.8)} />
        <Corners g={GV} x={W[0]} y={W[1]} s={s(1, 0.35)} op={1 - ease(f, aE, 10)} />
        <Dot g={GV} x={W[0]} y={W[1]} s={s(1, 0.3)} color={C.ink} r={14} op={1 - ease(f, aE, 10)} />
        <Pipes g={GV} x={7} y={1} s={s(3, 0.75)} w={6} labels={['7', '1', '1']} lt={[0.3, 0.5, 0.5]} ls={s(9, 0.1)} fs={36} />
        <Dot g={GV} x={7} y={1} s={s(3, 0.7)} />
        <Pipes g={GV} x={2} y={2} s={s(6, 0.75)} w={6} labels={['2', '2', '2']} lt={[0.5, 0.75, 0.5]} ls={s(9, 0.1)} fs={44} />
        <Dot g={GV} x={2} y={2} s={s(6, 0.7)} />
      </Svg>
      <Ln y={105} s={s(0, 0.15)} e={aE}><Tex tex={T`12^2+5^2=144+25=169=13^2`} size={52} /></Ln>
      <Ln y={205} s={s(1, 0.1)} e={aE}><Hf>area = ½ · 12 · 5 = 30</Hf></Ln>
      <Ln y={320} s={s(1, 0.45)} e={aE}><Hf size={50}>½ · 5x + ½ · 12y + ½ · 13d = 30</Hf></Ln>
      <Ln y={440} s={s(1, 0.8)} e={aE} style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900 }}>× 2</Ln>
      <Boxed y={100} s={s(2, 0.3)} tex={EQV} size={56} />
      <Rows size={46} rows={[
        { y: y(0), s: s(3, 0.1), e: s(5, 0), tex: T`\textcolor{#f59e0b}{d=1}:\;60-13=47` },
        { y: y(1), s: s(3, 0.45), e: s(5, 0), tex: T`y=1:\;47-12=35,\;x=7`, ok: true },
        { y: y(2), s: s(4, 0.2), e: s(5, 0), tex: T`y=2:\;47-24=23`, ok: false },
        { y: y(3), s: s(4, 0.6), e: s(5, 0), tex: T`y=3:\;47-36=11`, ok: false },
        { y: y(0), s: s(5, 0.1), e: s(7, 0), tex: T`\textcolor{#f59e0b}{d=2}:\;60-26=34` },
        { y: y(1), s: s(5, 0.5), e: s(7, 0), tex: T`y=1:\;34-12=22`, ok: false },
        { y: y(2), s: s(6, 0.3), e: s(7, 0), tex: T`y=2:\;34-24=10,\;x=2`, ok: true },
        { y: y(0), s: s(7, 0.1), tex: T`\textcolor{#f59e0b}{d=3}:\;60-39=21` },
        { y: y(1), s: s(7, 0.45), tex: T`y=1:\;21-12=9`, ok: false },
        { y: y(2), s: s(7, 0.75), tex: T`y=2:\;24>21`, ok: false },
        { y: y(3), s: s(8, 0.1), tex: T`\textcolor{#f59e0b}{d=4}:\;60-52=8` },
        { y: y(4), s: s(8, 0.5), tex: T`5+12=17>8`, ok: false },
      ]} />
      <Ln y={y(5) + 10} s={s(9, 0.3)} style={{ fontSize: 56, fontWeight: 900, color: OK }}>(7, 1) and (2, 2)</Ln>
      <Answer x={1660} y={720} value="2" start={s(9, 0.98)} chime={CHIME} />
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Tri g={GM} vl={[0, 0, 0]} />
        {[0, 1, 2].map((k) => <Tint key={k} g={GM} x={G1[0]} y={G1[1]} k={k as 0 | 1 | 2} o={ease(f, s(0, 0.1 + 0.12 * k), 14) * 0.25} />)}
        <Corners g={GM} x={G1[0]} y={G1[1]} s={s(0, 0.05)} />
        <Pipes g={GM} x={G1[0]} y={G1[1]} s={[s(0, 0.1), s(0, 0.2), s(0, 0.3)]} w={8} />
        <Dot g={GM} x={G1[0]} y={G1[1]} s={2} color={C.ink} />
      </Svg>
      <Boxed y={250} s={s(0, 0.5)} tex={EQ} size={62} />
      <Ln y={420} s={s(1, 0.2)}><Tex tex={T`x,\ y,\ d\ \ge\ 1`} size={64} /></Ln>
      <SignOff start={s(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

// ================================================================ registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-area': Area,
  'sol1-list1': List1,
  'sol1-list2': List2,
  'sol1-answer': Answer1,
  'sol2-idea': Idea,
  'sol2-grid': Grid,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the park triangle, one fat dot at a generic spot, its three pipes ending in "?". No numbers, no choices, no answer. */
const TG: Geo = { W: 8, H: 6, hyp: 10, ox: 50, oy: 520, u: 70 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Which</span>, <span key="c" style={{ whiteSpace: 'nowrap' }}>Spots</span>, <span key="b" style={{ color: BAD, whiteSpace: 'nowrap' }}>Fit?</span>]}>
    <svg width={660} height={640} viewBox="0 0 660 640">
      <Tri g={TG} fillOp={0.7} />
      <Pipes g={TG} x={G1[0]} y={G1[1]} s={-100} w={13} labels={['?', '?', '?']} fs={84} />
      <circle cx={px(TG, G1[0], G1[1])[0]} cy={px(TG, G1[0], G1[1])[1]} r={24} fill={C.ink} stroke="#fff" strokeWidth={6} />
    </svg>
  </ThumbFrame>
);
