import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU, Card, Chime, Chip, GRN, Hl, INK, Lbl, M, OK, RED, SLUG, Show, Strike, Svg, T, TICK, Tile, VIO, cg, cr, cv, win } from './parts';

export { SLUG };

// ---- colours / macros: p = 2^x green, q = 3^x purple, t = q/p orange; red only for traps
const OR = AMB;
const co = (s: string) => T`{\color{#f59f0a}${s}}`;
const p = cg('p'), q = cv('q'), t = co('t');
const GC = T`\colorbox{#dde1ea}{$p+q$}`; // the shared factor, same grey chip on both sides
const GCX = T`\colorbox{#dde1ea}{$${cr('\\cancel{p+q}')}$}`;
const EQ = T`36\cdot8^x+36\cdot27^x=61(12^x+18^x)`;
const MINUS = '\u2212';

// ---- small shared pieces
/** Equation as segments; a segment with `hl` is highlighted from that frame. */
const EqRow: React.FC<{ segs: { t: string; hl?: number }[]; size: number; color?: string }> = ({ segs, size, color = 'rgba(245,159,10,0.28)' }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      {segs.map((s, i) => {
        const g = s.hl === undefined ? 0 : ease(f, s.hl, 14);
        return (
          <span key={i} style={{ background: g > 0 ? color.replace('0.28', String(0.28 * g)) : 'transparent', borderRadius: 14, padding: '2px 8px' }}>
            <Tex tex={s.t} size={size} />
          </span>
        );
      })}
    </span>
  );
};
const QSEGS = (hl: { l?: number; r?: number } = {}) => [
  { t: T`36\cdot8^x+36\cdot27^x`, hl: hl.l },
  { t: '=' },
  { t: T`61(12^x+18^x)`, hl: hl.r },
];

const QCard: React.FC<{ x: number; y: number; w: number; size: number; eq: number; a?: number; hlAll?: number; hlSq?: number; hl?: { l?: number; r?: number } }> = ({ x, y, w, size, eq, a = -99, hlAll = 1e9, hlSq = 1e9, hl }) => (
  <Card x={x} y={y} w={w} a={a} size={size}>
    What is the <Hl on={hlSq}>sum of the squares</Hl> of <Hl on={hlAll}>all real numbers</Hl> <i>x</i> with
    <div style={{ marginTop: 12, textAlign: 'center' }}>
      <EqRow segs={QSEGS(hl)} size={eq} />
    </div>
  </Card>
);

const Ch: React.FC<{ x: number; y: number; start: (i: number) => number; marks?: { i: number; t: number; c: string }[] }> = ({ x, y, start, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {['1', '2', '4', '8', '12'].map((v, i) => {
        const mk = marks.filter((m) => m.i === i && f >= m.t).pop();
        const g = mk ? ease(f, mk.t, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? mk!.c : '#fff', color: g > 0 ? '#fff' : INK, borderRadius: 18, padding: '10px 26px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${g > 0 ? mk!.c : C.line}` }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const XCard: React.FC<{ x: number; y: number; w?: number; tex: string; a?: number; b?: number; color: string; dash?: boolean; size?: number }> = ({ x, y, w = 420, tex, a = -99, b, color, dash, size = 60 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.94 + 0.06 * o})`, border: `6px ${dash ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, background: dash ? 'transparent' : '#fff', boxShadow: dash ? 'none' : '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Legend: React.FC<{ a?: number; six?: boolean }> = ({ a = -20, six }) => (
  <>
    <Chip x={1230} y={120} a={a} color={GRN} size={40}><Tex tex={T`p=2^x`} size={48} /></Chip>
    <Chip x={1560} y={120} a={a} color={VIO} size={40}><Tex tex={six ? T`q=5^x` : T`q=3^x`} size={48} /></Chip>
  </>
);

const Underline: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ textDecoration: 'underline', textDecorationThickness: 6, textUnderlineOffset: 10 }}>{children}</span>;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <Show a={-20}><M center x={960} y={290} tex={EQ} size={80} /></Show>
      <Show a={l(0, 0.28)} b={l(0, 0.42)}><Tile x={650} y={650} s={150} n="4" c={RED} fs={86} /></Show>
      <Show a={l(0, 0.42)}><Tile x={650} y={650} s={150} n={<Strike>4</Strike>} c={RED} fs={86} /></Show>
      <XCard x={950} y={595} w={500} tex={T`x=\,?`} dash color={VIO} a={l(0, 0.72)} />
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <QCard x={110} y={130} w={1700} size={54} eq={66} a={-20} hlAll={l(3, 0.15)} hlSq={l(3, 0.55)} hl={{ l: l(1, 0.1), r: l(2, 0.1) }} />
      <Ch x={110} y={560} start={(i) => l(5, 0.1 + 0.17 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <Lbl center x={960} y={160} a={l(0, 0.02)} size={72} weight={900}><Underline>all real <i>x</i></Underline></Lbl>
      <Chip x={250} y={330} a={l(0, 0.38)} color={GRN} size={56}>positive</Chip>
      <Chip x={700} y={330} a={l(0, 0.56)} color={C.blue} size={56}>zero</Chip>
      <Chip x={1050} y={330} a={l(0, 0.7)} color={VIO} size={56}>negative</Chip>
      <M center x={960} y={520} a={l(1, 0.1)} tex={T`x\;\to\;x^2`} size={84} />
      <Lbl center x={960} y={680} a={l(1, 0.55)} size={56} color={C.muted}>add them all</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1230} size={38} eq={52} a={-20} />
    <Ch x={80} y={440} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-names
const NAMES: { n: string; fs: number[]; eq: string; at: [number, number] }[] = [
  { n: '8', fs: [2, 2, 2], eq: T`8^x=(2^3)^x=(2^x)^3=${p}^3`, at: [2, 0.2] },
  { n: '27', fs: [3, 3, 3], eq: T`27^x=(3^3)^x=(3^x)^3=${q}^3`, at: [2, 0.65] },
  { n: '12', fs: [2, 2, 3], eq: T`12^x=${cg('2^x')}\cdot${cg('2^x')}\cdot${cv('3^x')}=${p}^2${q}`, at: [3, 0.45] },
  { n: '18', fs: [2, 3, 3], eq: T`18^x=${cg('2^x')}\cdot${cv('3^x')}\cdot${cv('3^x')}=${p}${q}^2`, at: [4, 0.5] },
];
const Names: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <M x={90} y={115} tex={EQ} size={46} a={-20} />
      <Legend a={l(1, 0.45)} />
      {NAMES.map((r, k) => {
        const cy = 285 + k * 108;
        const a0 = l(0, 0.25 + 0.15 * k);
        return (
          <Show key={k} a={a0}>
            <M x={90} y={cy - 48} tex={`${r.n}=`} size={60} />
            {r.fs.map((v, j) => <Tile key={j} x={330 + j * 90} y={cy} s={76} n={v} c={v === 2 ? GRN : VIO} fs={44} />)}
          </Show>
        );
      })}
      {NAMES.map((r, k) => <M key={k} x={640} y={285 + k * 108 - 46} tex={r.eq} size={52} a={l(r.at[0], r.at[1])} />)}
      <M center x={960} y={725} a={l(5, 0.15)} tex={T`36(${p}^3+${q}^3)=61(${p}^2${q}+${p}${q}^2)`} size={62} box={C.line} glow={l(5, 0.15)} />
    </>
  );
};

// ============================================================ sol1-cancel
const EXP = (s: boolean) => {
  const k = (x: string) => (s ? cr(`\\cancel{${x}}`) : x);
  return T`\begin{array}{rrrr}${p}^3 & ${k(T`-${p}^2${q}`)} & ${k(T`+${p}${q}^2`)} & \\[0.5em] & ${k(T`+${p}^2${q}`)} & ${k(T`-${p}${q}^2`)} & +${q}^3\end{array}`;
};
const Cancel: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const E4 = l(4);
  return (
    <>
      <Legend />
      <Show a={-20} b={E4}>
        <M center x={780} y={225} tex={T`36(${p}^3+${q}^3)=61(${p}^2${q}+${p}${q}^2)`} size={56} />
        <M center x={780} y={335} a={l(0, 0.1)} tex={T`61(${p}^2${q}+${p}${q}^2)=61\,${p}${q}\,${GC}`} size={56} />
        <M center x={780} y={445} a={l(1, 0.25)} b={l(2, 0.15)} tex={T`${p}^3+${q}^3=${GC}(\;?\;)`} size={56} />
        <M center x={780} y={445} a={l(2, 0.15)} tex={T`${p}^3+${q}^3=${GC}(${p}^2-${p}${q}+${q}^2)`} size={56} />
      </Show>
      <Show a={l(3, 0.05)} b={E4}>
        <M center x={780} y={560} b={l(3, 0.55)} tex={EXP(false)} size={56} />
        <M center x={780} y={560} a={l(3, 0.55)} tex={EXP(true)} size={56} />
        <M x={1230} y={590} a={l(3, 0.75)} tex={T`\Rightarrow\;${p}^3+${q}^3`} size={56} />
      </Show>
      <M center x={780} y={225} a={E4} b={l(4, 0.55)} tex={T`36${GC}(${p}^2-${p}${q}+${q}^2)=61\,${p}${q}\,${GC}`} size={54} />
      <M center x={780} y={225} a={l(4, 0.55)} tex={T`36${GCX}(${p}^2-${p}${q}+${q}^2)=61\,${p}${q}\,${GCX}`} size={54} />
      <Chip x={200} y={360} a={l(4, 0.15)} color={GRN} size={40}><Tex tex={T`2^x>0`} size={48} /></Chip>
      <Chip x={540} y={360} a={l(4, 0.25)} color={VIO} size={40}><Tex tex={T`3^x>0`} size={48} /></Chip>
      <Chip x={880} y={360} a={l(4, 0.4)} color={OK} size={40}><Tex tex={T`p+q>0`} size={48} /></Chip>
      <M center x={780} y={500} a={l(4, 0.75)} tex={T`36(${p}^2-${p}${q}+${q}^2)=61\,${p}${q}`} size={62} box={OK} />
    </>
  );
};

// ============================================================ sol1-ratio
const Ratio: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const B = (s: string) => T`{\color{#3c83f6}${s}}`;
  return (
    <>
      <Legend />
      <Show a={-20} b={l(2)}>
        <M center x={780} y={225} a={l(0, 0.05)} tex={T`36${p}^2-36${p}${q}+36${q}^2=61${p}${q}`} size={56} />
        <M center x={780} y={335} a={l(0, 0.55)} tex={T`36${p}^2-97${p}${q}+36${q}^2=0`} size={56} />
        <M x={1230} y={340} a={l(0, 0.75)} tex={T`36+61=97`} size={52} color={C.muted} />
        <M center x={780} y={450} a={l(1, 0.1)} tex={T`36-97\dfrac{${q}}{${p}}+36\left(\dfrac{${q}}{${p}}\right)^2=0`} size={54} />
        <M x={1330} y={450} a={l(1, 0.5)} tex={T`${t}=\dfrac{${q}}{${p}}`} size={56} box={OR} />
        <M center x={780} y={640} a={l(1, 0.7)} tex={T`36${t}^2-97${t}+36=0`} size={64} />
      </Show>
      <M center x={780} y={215} a={l(2)} b={l(2, 0.25)} tex={T`36${t}^2-97${t}+36=0`} size={64} />
      <M center x={780} y={215} a={l(2, 0.25)} tex={T`${B('36')}${t}^2-97${t}+${B('36')}=0`} size={64} />
      <Show a={l(2, 0.4)} b={l(4)}>
        <M center x={780} y={350} tex={T`${B('36')}\times${B('36')}=1296`} size={60} />
      </Show>
      <Show a={l(3, 0.3)} b={l(4)}>
        <M center x={780} y={460} tex={T`81\times16=1296`} size={60} />
        <M center x={780} y={565} a={l(3, 0.5)} tex={T`81+16=97`} size={60} />
        <M center x={780} y={670} a={l(3, 0.8)} tex={T`36${t}^2-81${t}-16${t}+36=0`} size={58} />
      </Show>
      <M center x={780} y={350} a={l(4, 0.1)} tex={T`9${t}(4${t}-9)-4(4${t}-9)=0`} size={60} />
      <M center x={780} y={490} a={l(4, 0.55)} tex={T`(4${t}-9)(9${t}-4)=0`} size={70} box={OK} />
      <M center x={560} y={640} a={l(5, 0.1)} tex={T`${t}=\dfrac94`} size={66} box={OR} />
      <M center x={1160} y={640} a={l(5, 0.4)} tex={T`${t}=\dfrac49`} size={66} box={OR} />
    </>
  );
};

// ============================================================ sol1-answer
const Answer: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const end = l(3, 0.93);
  return (
    <>
      <Legend />
      <M center x={780} y={122} a={l(0, 0.1)} tex={T`${t}=\dfrac{${q}}{${p}}=\dfrac{3^x}{2^x}=\left(\dfrac32\right)^x`} size={52} />
      <M center x={700} y={290} a={l(1, 0.15)} tex={T`\dfrac94=\left(\dfrac32\right)^2`} size={52} />
      <XCard x={1330} y={320} tex={T`x=2`} color={OK} a={l(1, 0.7)} />
      <M center x={700} y={452} a={l(2, 0.1)} tex={T`\dfrac49=\left(\dfrac23\right)^2=\left(\dfrac32\right)^{-2}`} size={52} />
      <XCard x={1330} y={480} tex={T`x=\,?`} color={VIO} dash a={l(0, 0.5)} b={l(2, 0.8)} />
      <XCard x={1330} y={480} tex={T`x=-2`} color={OK} a={l(2, 0.8)} />
      <M center x={700} y={622} a={l(3, 0.1)} b={l(3, 0.7)} tex={T`2^2+(-2)^2=4+4\mathrel{\phantom{=}}\phantom{8}`} size={60} />
      <M center x={700} y={622} a={l(3, 0.7)} tex={T`2^2+(-2)^2=4+4=8`} size={60} />
      <Ch x={300} y={735} start={() => -20} marks={[{ i: 3, t: end, c: OK }]} />
      <Chime start={end} />
    </>
  );
};

// ============================================================ sol2-mirror
const Mirror: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const arrows = (y: number, a: number, n1: string, n2: string, c1: string, c2: string) => (
    <Show a={a} b={l(3)}>
      <Tile x={1480} y={y} s={96} n={n1} c={c1} fs={48} />
      <Tile x={1740} y={y} s={96} n={n2} c={c2} fs={48} />
      <Svg>
        <path d={`M1546 ${y} L1674 ${y}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <polygon points={`1676,${y} 1654,${y - 13} 1654,${y + 13}`} fill={INK} />
        <polygon points={`1544,${y} 1566,${y - 13} 1566,${y + 13}`} fill={INK} />
      </Svg>
    </Show>
  );
  return (
    <>
      <Show a={-20} b={l(1)}>
        <M center x={560} y={290} a={l(0, 0.35)} tex={T`8\times27=216`} size={74} />
        <M center x={1360} y={290} a={l(0, 0.72)} tex={T`12\times18=216`} size={74} />
      </Show>
      <Show a={l(1, 0.02)} b={l(2)}>
        <M center x={960} y={200} tex={EQ} size={52} />
        <M center x={960} y={320} a={l(1, 0.3)} tex={T`36\cdot8^{-x}+36\cdot27^{-x}=61(12^{-x}+18^{-x})`} size={52} />
        <Chip x={560} y={470} a={l(1, 0.65)} color={OR} size={40}><Tex tex={T`\times\,216^x\ \text{on both sides}`} size={50} /></Chip>
      </Show>
      <Show a={l(2, 0.02)} b={l(3)}>
        <M x={90} y={130} a={l(2, 0.1)} tex={T`8^{-x}\cdot216^x=\left(\dfrac{216}{8}\right)^x=27^x`} size={50} />
        <M x={90} y={335} a={l(2, 0.35)} tex={T`27^{-x}\cdot216^x=8^x`} size={54} />
        <M x={90} y={455} a={l(2, 0.6)} tex={T`12^{-x}\cdot216^x=18^x`} size={54} />
        <M x={90} y={575} a={l(2, 0.8)} tex={T`18^{-x}\cdot216^x=12^x`} size={54} />
      </Show>
      {arrows(260, l(2, 0.1), '8', '27', GRN, VIO)}
      {arrows(520, l(2, 0.6), '12', '18', GRN, VIO)}
      <M center x={960} y={190} a={l(3, 0.05)} tex={EQ} size={52} />
      <M center x={960} y={320} a={l(3, 0.05)} tex={T`36\cdot27^x+36\cdot8^x=61(18^x+12^x)`} size={52} />
      <Chip x={620} y={470} a={l(3, 0.4)} color={OK} solid size={52}>same equation ✓</Chip>
      <Chip x={440} y={600} a={l(3, 0.7)} color={VIO} size={40}><Tex tex={T`x\text{ works}\iff -x\text{ works}`} size={56} /></Chip>
    </>
  );
};

// ============================================================ sol2-hunt
const Hunt: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const f = useCurrentFrame();
  const L6 = l(6);
  const bar = (cx: number, tv: number, k: number, a: number, dim: number) => {
    const u = 70, base = 760, w = 140;
    const o = ease(f, a, 12);
    const th = tv * u * o, fh = (1 / tv) * u * o;
    return (
      <g opacity={dim}>
        <rect x={cx - w / 2} y={base - th} width={w} height={th} fill={OR} rx={8} />
        <rect x={cx - w / 2} y={base - th - fh} width={w} height={fh} fill={C.blue} rx={8} />
        <text x={cx} y={base + 50} textAnchor="middle" fontSize={44} fontWeight={800} fill={INK}>{['t = 1', 't = 3/2', 't = 9/4'][k]}</text>
      </g>
    );
  };
  const dim = (k: number) => (k < 2 ? 1 - 0.55 * ease(f, l(5, 0.05), 12) : 1);
  const nl = (v: number) => 540 + v * 130;
  return (
    <>
      <Show a={-20} b={L6}>
        <Lbl x={60} y={128} size={38} color={C.muted}>x</Lbl>
        <Lbl x={130} y={128} size={38} color={C.muted}>left side</Lbl>
        <Lbl x={620} y={128} size={38} color={C.muted}>right side</Lbl>
        <Lbl x={60} y={215} a={l(0, 0.05)} size={52} weight={900}>0</Lbl>
        <M x={130} y={205} a={l(0, 0.05)} tex={T`36+36=72`} size={50} />
        <M x={620} y={205} a={l(0, 0.3)} tex={T`61\times2=122`} size={50} />
        <Lbl x={130} y={285} a={l(0, 0.7)} size={38} color={RED}>no match</Lbl>
        <Lbl x={60} y={345} a={l(1, 0.05)} size={52} weight={900}>1</Lbl>
        <M x={130} y={335} a={l(1, 0.05)} tex={T`36\times35=1{,}260`} size={50} />
        <M x={620} y={335} a={l(1, 0.3)} tex={T`61\times30=1{,}830`} size={50} />
        <Lbl x={130} y={415} a={l(1, 0.75)} size={38} color={RED}>no match</Lbl>
        <Lbl x={60} y={475} a={l(2, 0.05)} size={52} weight={900}>2</Lbl>
        <M x={130} y={465} a={l(2, 0.35)} tex={T`36\times793=28{,}548`} size={48} />
        <M x={620} y={465} a={l(2, 0.45)} tex={T`61\times468=28{,}548`} size={48} />
        <M x={130} y={540} a={l(2, 0.1)} tex={T`8^2+27^2=793`} size={48} color={C.muted} />
        <M x={620} y={540} a={l(2, 0.2)} tex={T`12^2+18^2=468`} size={48} color={C.muted} />
        <Lbl x={130} y={610} a={l(2, 0.75)} b={l(5, 0.05)} size={50} color={OK}>✓ match!</Lbl>
      </Show>
      <Show a={l(3, 0.4)} b={L6}>
        <M center x={1500} y={125} tex={T`36${t}^2-97${t}+36=0`} size={56} />
        <Lbl x={1720} y={262} a={l(3, 0.6)} size={44} color={C.muted}>÷ 36t</Lbl>
        <M center x={1500} y={245} a={l(3, 0.7)} tex={T`${t}+\dfrac1{${t}}=\dfrac{97}{36}`} size={50} />
      </Show>
      <Show a={l(4, 0.05)} b={L6}>
        <Svg>
          <g fontSize={44} fontWeight={800} textAnchor="end" opacity={ease(f, l(4, 0.1), 12)}>
            <text x={1164} y={740} fill={OR}>t</text>
            <text x={1164} y={670} fill={C.blue}>1/t</text>
          </g>
          {bar(1250, 1, 0, l(4, 0.1), dim(0))}
          {bar(1500, 1.5, 1, l(4, 0.4), dim(1))}
          {bar(1750, 2.25, 2, l(4, 0.7), dim(2))}
        </Svg>
      </Show>
      <Show a={l(4, 0.45)} b={L6}>
        <M center x={1470} y={385} tex={T`${t}:\;1\to 3/2\;\text{ (up }1/2\text{)}`} size={48} />
        <M center x={1470} y={455} a={l(4, 0.6)} tex={T`{\color{${C.blue}}\text{flip}}:\;1\to 2/3\;\text{ (down }1/3\text{)}`} size={48} />
      </Show>
      <Show a={l(5, 0.05)} b={L6}>
        <Svg><line x1={1170} x2={1810} y1={571} y2={571} stroke={OK} strokeWidth={6} strokeDasharray="14 10" /></Svg>
        <M center x={1862} y={515} tex={T`\dfrac{97}{36}`} size={44} color={OK} />
        <Svg>
          <line x1={nl(-3) - 30} x2={nl(3) + 30} y1={715} y2={715} stroke={INK} strokeWidth={6} />
          {[-3, -2, -1, 0, 1, 2, 3].map((v) => <line key={v} x1={nl(v)} x2={nl(v)} y1={702} y2={728} stroke={INK} strokeWidth={5} />)}
          <line x1={nl(0)} x2={nl(0)} y1={665} y2={728} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" />
        </Svg>
        {[-3, -2, -1, 0, 1, 2, 3].map((v) => <M key={v} center x={nl(v)} y={735} tex={v < 0 ? `-${-v}` : `${v}`} size={48} color={C.muted} />)}
        <Lbl center x={nl(0)} y={795} size={36} color={VIO}>mirror</Lbl>
      </Show>
      <Show a={l(5, 0.45)} b={L6}><Tile x={nl(2)} y={715} s={50} n="" c={OK} solid /></Show>
      <Show a={l(5, 0.7)} b={L6}>
        <Tile x={nl(-2)} y={715} s={50} n="" c={OK} solid />
        <Svg><path d={`M${nl(2)} 690 Q${nl(0)} 640 ${nl(-2) + 14} 688`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" /><polygon points={`${nl(-2) + 4},694 ${nl(-2) + 30},690 ${nl(-2) + 18},670`} fill={VIO} /></Svg>
        <M center x={nl(0)} y={595} tex={T`4+4=8`} size={52} color={OK} />
      </Show>
      <Chip x={420} y={280} a={L6 + 6} color={VIO} size={56}>Mirror: small whole numbers work</Chip>
      <Chip x={420} y={470} a={l(6, 0.55)} color={GRN} size={56}>Letters: testing finds no match</Chip>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <Ch x={290} y={120} start={() => -20} marks={[
        { i: 2, t: l(0, 0.05), c: RED }, { i: 1, t: l(1, 0.05), c: RED }, { i: 0, t: l(2, 0.05), c: RED }, { i: 4, t: l(3, 0.05), c: RED },
      ]} />
      <Show a={l(0, 0.1)} b={l(1)}>
        <M center x={640} y={320} tex={T`2^2=4`} size={100} />
        <XCard x={1050} y={320} w={400} tex={T`-2\ ?`} color={RED} dash a={l(0, 0.5)} />
      </Show>
      <Show a={l(1, 0.1)} b={l(2)}>
        <M center x={640} y={320} tex={T`x=2`} size={100} />
        <Lbl x={1000} y={345} a={l(1, 0.5)} size={56} weight={900} color={RED}>{`not squared, ${MINUS}2 missing`}</Lbl>
      </Show>
      <Show a={l(2, 0.1)} b={l(3)}>
        <M center x={680} y={310} tex={T`\dfrac94\times\dfrac49=1`} size={92} />
        <Chip x={1180} y={340} a={l(2, 0.6)} color={RED} size={56}>t, not x</Chip>
      </Show>
      <Show a={l(3, 0.1)} b={l(4)}>
        <M center x={640} y={320} tex={T`4+4+4=12`} size={100} />
        <Lbl x={1090} y={345} a={l(3, 0.55)} size={56} weight={900} color={RED}>3 solutions?</Lbl>
      </Show>
      <Show a={l(4, 0.03)}>
        <M center x={640} y={260} tex={T`4+4+${cr('\\cancel{4}')}=8`} size={84} />
        <M center x={640} y={410} a={l(4, 0.2)} tex={T`${p}+${q}=0\;\Rightarrow\;${t}=-1`} size={64} />
        <M center x={640} y={540} a={l(4, 0.55)} tex={T`${t}=\left(\dfrac32\right)^x>0`} size={64} />
        <Lbl x={1130} y={430} a={l(4, 0.75)} size={52} weight={900} color={RED}>{`t = ${MINUS}1 is impossible`}</Lbl>
      </Show>
    </>
  );
};

// ============================================================ variant
const VSEGS = (b?: number[]) => [
  { t: T`10\cdot` }, { t: T`8^x`, hl: b?.[0] }, { t: T`+10\cdot` }, { t: T`125^x`, hl: b?.[1] }, { t: T`=19(` }, { t: T`20^x`, hl: b?.[2] }, { t: '+' }, { t: T`50^x`, hl: b?.[3] }, { t: ')' },
];
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  return (
    <>
      <Show a={-20}><div style={{ position: 'absolute', left: 0, top: 290, width: 1920, textAlign: 'center' }}><EqRow segs={VSEGS([0.4, 0.55, 0.7, 0.85].map((k) => l(0, k)))} size={78} /></div></Show>
      <M center x={960} y={520} a={l(1, 0.1)} tex={T`\text{Find every real }x`} size={72} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Show a={-20}><div style={{ position: 'absolute', left: 60, top: 260, width: 1100, textAlign: 'center' }}><EqRow segs={VSEGS()} size={56} /></div></Show>
    <M x={60} y={430} a={-20} tex={T`\text{Find every real }x`} size={60} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VA: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const rows: [string, number[], string][] = [['8', [2, 2, 2], 'a'], ['125', [5, 5, 5], 'b'], ['20', [2, 2, 5], 'c'], ['50', [2, 5, 5], 'd']];
  const L3 = l(3);
  return (
    <>
      <Legend six />
      <Show a={l(0, 0.1)} b={l(1)}>
        {rows.map(([n, fs], k) => (
          <Show key={k} a={l(0, 0.2 + 0.1 * k)}>
            <M x={90} y={240 + k * 105 - 48} tex={`${n}=`} size={60} />
            {fs.map((v, j) => <Tile key={j} x={380 + j * 90} y={240 + k * 105} s={74} n={v} c={v === 5 ? VIO : v === 2 ? GRN : INK} fs={42} />)}
          </Show>
        ))}
        <M center x={1160} y={400} a={l(0, 0.6)} tex={T`10(${p}^3+${q}^3)=19(${p}^2${q}+${p}${q}^2)`} size={52} />
      </Show>
      <Show a={l(1, 0.02)} b={L3}>
        <M center x={780} y={230} a={l(1, 0.1)} tex={T`10(${p}^2-${p}${q}+${q}^2)=19${p}${q}`} size={58} />
        <M center x={780} y={350} a={l(1, 0.7)} tex={T`10${t}^2-29${t}+10=0`} size={66} />
        <M x={1230} y={360} a={l(1, 0.8)} tex={T`10+19=29`} size={52} color={C.muted} />
        <M center x={600} y={490} a={l(2, 0.1)} tex={T`25\times4=100`} size={58} />
        <M center x={1160} y={490} a={l(2, 0.45)} tex={T`25+4=29`} size={58} />
        <M center x={780} y={620} a={l(2, 0.85)} tex={T`(2${t}-5)(5${t}-2)=0`} size={70} box={OK} />
      </Show>
      <M center x={780} y={150} a={L3} tex={T`${t}=\dfrac52\ \text{ or }\ \dfrac25`} size={60} />
      <M center x={780} y={335} a={l(3, 0.45)} tex={T`${t}=\left(\dfrac52\right)^x`} size={60} />
      <M center x={780} y={525} a={l(4, 0.1)} tex={T`x=1\ \text{ or }\ x=-1`} size={72} box={OK} />
      <M center x={780} y={668} a={l(4, 0.5)} tex={T`10\times133=1330=19\times70`} size={60} />
      <Chime start={l(4, 0.93)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, tt = 0) => at(scene, i, tt);
  const xs = [330, 640, 950, 1260], ns = ['8', '27', '12', '18'];
  const nl = (v: number) => 960 + v * 220;
  const f = useCurrentFrame();
  return (
    <>
      <Show a={-20} b={l(1)}>
        {ns.map((n, k) => <Tile key={k} x={xs[k]} y={250} s={120} n={n} c={k % 2 ? VIO : GRN} fs={56} />)}
        <Svg>
          {xs.map((x, k) => <path key={k} d={`M${x} 320 L${795} 470`} stroke={C.muted} strokeWidth={5} fill="none" opacity={ease(f, l(0, 0.35 + 0.05 * k), 14)} />)}
        </Svg>
        <M center x={795} y={480} a={l(0, 0.55)} tex={T`\left(\dfrac32\right)^x`} size={90} box={OR} />
      </Show>
      <Chip x={90} y={140} a={l(1, 0.1)} color={OR} size={50}>solve for t</Chip>
      <Chip x={560} y={140} a={l(1, 0.3)} color={GRN} size={50}>back to x</Chip>
      <Chip x={1010} y={140} a={l(1, 0.5)} color={VIO} size={50}>check below zero</Chip>
      <Show a={l(1, 0.55)}>
        <Svg>
          <line x1={nl(-3) - 40} x2={nl(3) + 40} y1={500} y2={500} stroke={INK} strokeWidth={6} />
          <line x1={nl(0)} x2={nl(0)} y1={430} y2={525} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" />
          {[-3, -2, -1, 0, 1, 2, 3].map((v) => <line key={v} x1={nl(v)} x2={nl(v)} y1={488} y2={512} stroke={INK} strokeWidth={5} />)}
        </Svg>
        {[-3, -2, -1, 0, 1, 2, 3].map((v) => <M key={v} center x={nl(v)} y={530} tex={v < 0 ? `-${-v}` : `${v}`} size={52} color={C.muted} />)}
        <Tile x={nl(2)} y={500} s={56} n="" c={OK} solid />
      </Show>
      <Show a={l(1, 0.8)}><Tile x={nl(-2)} y={500} s={56} n="" c={OK} solid /></Show>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-names': Names,
  'sol1-cancel': Cancel,
  'sol1-ratio': Ratio,
  'sol1-answer': Answer,
  'sol2-mirror': Mirror,
  'sol2-hunt': Hunt,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: four power tiles (2-heavy green, 3-heavy purple), a solid "x = ?" card and a dashed one peeking out. No answer. */
export const Thumb: React.FC = () => {
  const tile = (tex: string, bg: string, x: number, y: number, ink = '#fff') => (
    <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 170, borderRadius: 30, background: bg, color: ink, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }}>
      <Tex tex={tex} size={104} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Find</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Every x</span>]}>
      <div style={{ position: 'relative', width: 650, height: 640 }}>
        <div style={{ position: 'absolute', left: 330, top: 345, width: 320, height: 190, borderRadius: 30, border: `9px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(6deg)' }}>
          <Tex tex={T`x=?`} size={86} color={VIO} />
        </div>
        {tile('8^x', GRN, 10, 0)}
        {tile('27^x', VIO, 340, 0)}
        {tile('12^x', '#79d9b6', 10, 195, INK)}
        {tile('18^x', '#b6a6ff', 340, 195, INK)}
        <div style={{ position: 'absolute', left: 30, top: 440, width: 340, height: 170, borderRadius: 30, background: '#fff', border: `9px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }}>
          <Tex tex={T`x=?`} size={96} />
        </div>
      </div>
    </ThumbFrame>
  );
};

void [AbsoluteFill, BLU, Strike];
