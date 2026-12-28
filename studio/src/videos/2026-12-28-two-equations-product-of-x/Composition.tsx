import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-two-equations-product-of-x';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const PUR = '#7b61ff'; // curve y = ...
const GRN = '#0cc281'; // curve x = ...
const BLUE = '#3c83f6'; // line y = x
const ORG = '#f59f0a'; // line x + y = -1
const PINK = '#e0529c';
const TEAL = '#0891b2';
const DARK = '#333333';
const tc = (col: string, s: string) => `{\\color{${col}}${s}}`;

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of it, `off` = frames later. Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const L0 = (s: Scene, i: number) => s.lines[i].from; // start of line i

// ---------------------------------------------------------------- generic bits
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 56, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 20px' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row whose maths changes over time: the last item with `at <= frame` is shown. */
const TexSeq: React.FC<{ x: number; y: number; items: { at: number; tex: string }[]; end?: number; size?: number; color?: string; box?: string }> = ({ items, ...p }) => {
  const f = useCurrentFrame();
  const cur = [...items].reverse().find((it) => it.at <= f) ?? items[0];
  return <TexRow {...p} tex={cur.tex} start={items[0].at} />;
};

const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 52, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>{children}</div>;
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>{children}</span>;
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------------------------------------------------------------- figure (both curves from formulas, equal scale, y up)
type Win = { lo: number; hi: number; s: number; x0: number; y0: number };
const WM: Win = { lo: -13, hi: 6, s: 38, x0: 70, y0: 120 }; // 722 px square
const WV: Win = { lo: -4, hi: 3, s: 103, x0: 70, y0: 120 }; // 721 px square
type XY = [number, number];
const px = (w: Win, x: number) => w.x0 + (x - w.lo) * w.s;
const py = (w: Win, y: number) => w.y0 + (w.hi - y) * w.s;
const P2 = (w: Win, p: XY): XY => [px(w, p[0]), py(w, p[1])];

const s5 = Math.sqrt(5), s3 = Math.sqrt(3), s2 = Math.sqrt(2);
const RA = (-1 + 3 * s5) / 2, RB = (-1 - 3 * s5) / 2;
const PTS: XY[] = [[4, 4], [-3, -3], [RA, RB], [RB, RA]]; // P, Q (on y = x), R, T (on x + y = -1)
const VPTS: XY[] = [[-1 - s2, -1 + s2], [-s3, -s3], [-1 + s2, -1 - s2], [s3, s3]];
const MAIN_COLS = [BLUE, BLUE, ORG, ORG];

const curveD = (w: Win, kind: 'main' | 'var', which: 'U' | 'C') => {
  const pts: string[] = [];
  for (let t = w.lo - 0.2; t <= w.hi + 0.2; t += 0.03) {
    const v = kind === 'main' ? t * t - 12 : t * t + t - 3;
    const [a, b]: XY = which === 'U' ? [t, v] : [v, t];
    pts.push(`${px(w, a).toFixed(1)},${py(w, b).toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
};

const Fig: React.FC<{ w?: Win; kind?: 'main' | 'var'; axes?: number; sw?: number; pu?: number; pc?: number; children?: React.ReactNode }> = ({ w = WM, kind = 'main', axes = 1, sw = 8, pu = 0, pc = 0, children }) => {
  const size = (w.hi - w.lo) * w.s;
  const [ox, oy] = P2(w, [0, 0]);
  const id = `clip-${kind}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <defs><clipPath id={id}><rect x={w.x0} y={w.y0} width={size} height={size} rx={20} /></clipPath></defs>
      <rect x={w.x0} y={w.y0} width={size} height={size} rx={20} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g opacity={axes}>
        <line x1={w.x0} y1={oy} x2={w.x0 + size} y2={oy} stroke="#b9bfcc" strokeWidth={3} />
        <line x1={ox} y1={w.y0} x2={ox} y2={w.y0 + size} stroke="#b9bfcc" strokeWidth={3} />
        <text x={w.x0 + size - 40} y={oy - 14} fontSize={48} fontWeight={800} fill={C.muted}>x</text>
        <text x={ox + 16} y={w.y0 + 50} fontSize={48} fontWeight={800} fill={C.muted}>y</text>
      </g>
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
        <path d={curveD(w, kind, 'U')} stroke={PUR} strokeWidth={sw + 7 * pu} />
        <path d={curveD(w, kind, 'C')} stroke={GRN} strokeWidth={sw + 7 * pc} />
      </g>
      {children}
    </svg>
  );
};

const Dot: React.FC<{ w?: Win; p: XY; start?: number; color?: string; o?: number; r?: number }> = ({ w = WM, p, start = -999, color = DARK, o = 1, r = 15 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  const [x, y] = P2(w, p);
  return <circle cx={x} cy={y} r={r * s} fill={color} stroke="#fff" strokeWidth={5} opacity={o} />;
};

/** The four meeting points. `cols` colours each, `lit[i]` (default 1) is its opacity. */
const Dots: React.FC<{ w?: Win; pts?: XY[]; starts?: number[]; cols?: string[]; lit?: number[]; r?: number }> = ({ w = WM, pts = PTS, starts = [-999, -999, -999, -999], cols = [], lit = [], r }) => (
  <>{pts.map((p, i) => <Dot key={i} w={w} p={p} start={starts[i]} color={cols[i] ?? DARK} o={lit[i] ?? 1} r={r} />)}</>
);

const Ln: React.FC<{ w?: Win; a: XY; b: XY; start: number; color: string; o?: number; dash?: boolean; sw?: number }> = ({ w = WM, a, b, start, color, o = 1, dash, sw = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  if (p <= 0) return null;
  const [x1, y1] = P2(w, a);
  const [x2, y2] = P2(w, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={sw} strokeLinecap="round" opacity={o} strokeDasharray={dash ? '14 12' : undefined} />;
};
const LM: React.FC<{ start: number; o?: number }> = (p) => <Ln a={[WM.lo, WM.lo]} b={[WM.hi, WM.hi]} color={BLUE} {...p} />;
const LN: React.FC<{ start: number; o?: number }> = (p) => <Ln a={[-7, 6]} b={[6, -7]} color={ORG} {...p} />;

/** Dashed drop line from a point to the x-axis, with a tick on the axis. */
const Drop: React.FC<{ w?: Win; p: XY; start: number; color?: string }> = ({ w = WM, p, start, color = DARK }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 16);
  if (g <= 0) return null;
  const [x, y] = P2(w, p);
  const oy = py(w, 0);
  return (
    <g opacity={g}>
      <line x1={x} y1={y} x2={x} y2={y + (oy - y) * g} stroke={color} strokeWidth={5} strokeDasharray="10 9" strokeLinecap="round" />
      <line x1={x} y1={oy - 12} x2={x} y2={oy + 12} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** HTML label centred on a figure position (plus offset). */
const At: React.FC<{ w?: Win; p: XY; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ w = WM, p, dx = 0, dy = 0, start, end, color = C.ink, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(w, p);
  return <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%,-50%)', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 6px #fff' }}>{children}</div>;
};

/** Curved arrow in figure coordinates. */
const CArrow: React.FC<{ w?: Win; a: XY; c: XY; b: XY; start: number; color?: string }> = ({ w = WM, a, c, b, start, color = DARK }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 20);
  if (g <= 0) return null;
  const [ax, ay] = P2(w, a), [cx, cy] = P2(w, c), [bx, by] = P2(w, b);
  const ang = Math.atan2(by - cy, bx - cx);
  const h = (da: number) => `${bx - 26 * Math.cos(ang + da)},${by - 26 * Math.sin(ang + da)}`;
  return (
    <g opacity={g}>
      <path d={`M${ax},${ay}Q${cx},${cy} ${bx},${by}`} stroke={color} strokeWidth={6} fill="none" strokeDasharray="12 10" strokeLinecap="round" />
      <polygon points={`${bx},${by} ${h(0.45)} ${h(-0.45)}`} fill={color} />
    </g>
  );
};

// ---------------------------------------------------------------- question card + choices
const QCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; hl: number[] }> = ({ x, y, w, size, variant, hl }) => {
  const f = useCurrentFrame();
  const [t1, t2] = variant ? ['y=x^2+x-3', 'x=y^2+y-3'] : ['x=y^2-12', 'y=x^2-12'];
  const [c1, c2] = variant ? [PUR, GRN] : [GRN, PUR];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {variant ? 'Now use ' : 'The system '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex={t1} size={size + 4} color={f >= hl[0] ? c1 : C.ink} /></span> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex={t2} size={size + 4} color={f >= hl[1] ? c2 : C.ink} /></span>
      {variant ? '. There are four real solutions again. ' : ' has four real solutions '}
      {!variant && <Tex tex={'(x,y)'} size={size} />}
      {!variant && '. '}
      What is <Hl on={hl[2]}>the product</Hl> of {variant ? 'the' : 'their'} four <span style={{ whiteSpace: 'nowrap' }}><Hl on={hl[3]}>x-values</Hl>?</span>
    </div>
  );
};

const CH = ['−132', '−12', '−11', '12', '132'];
const Choices: React.FC<{ x: number; y: number; show?: number; pulse?: number[]; bad?: (number | undefined)[]; ok?: [number, number] }> = ({ x, y, show = -999, pulse = [], bad = [], ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, ...fadeUp(f, show, 10) }}>
      {CH.map((c, i) => {
        const isBad = bad[i] !== undefined && f >= (bad[i] as number);
        const isOk = ok && ok[0] === i && f >= ok[1];
        const hot = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 40;
        const col = isOk ? C.green : isBad ? C.red : hot ? C.violet : C.line;
        return (
          <div key={i} style={{ background: isOk ? `${C.green}22` : isBad ? `${C.red}1a` : hot ? `${C.violet}18` : C.card, border: `4px solid ${col}`, borderRadius: 18, padding: '6px 14px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <span style={{ color: isOk ? C.green : isBad ? C.red : C.ink }}>{c}</span>
            {isOk && <span style={{ color: C.green, marginLeft: 8 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const RX = 880; // right panel left edge
const DC = [BLUE, PINK, ORG, TEAL]; // one colour per dot in "asked"

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [4, 12, 20, 28];
  const dr = [0, 8, 16, 24].map((d) => wf(scene, 1, 'four x values') + d);
  const messy = wf(scene, 0, 'messy');
  const sq = Math.sin(Math.min(1, Math.max(0, (f - L0(scene, 0)) / 40)) * Math.PI);
  return (
    <>
      <Fig sw={11} pu={sq} pc={sq}>
        <Dots starts={st} r={18} />
        {[0, 1, 2, 3].map((i) => <Drop key={i} p={PTS[i]} start={dr[i]} />)}
      </Fig>
      <At p={PTS[2]} dy={56} dx={-10} start={messy} color={C.red} size={52}>messy</At>
      <At p={PTS[3]} dy={-52} dx={-104} start={messy + 10} color={C.red} size={52}>messy</At>
      <TexRow x={RX} y={300} tex={'\\square\\times\\square\\times\\square\\times\\square'} size={80} start={wf(scene, 1, 'multiply')} />
      <Chip x={RX} y={450} start={wf(scene, 1, 'whole number')} color={C.violet} solid size={60}>= a whole number</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const hl = [wf(scene, 0, 'x equals y squared'), wf(scene, 0, 'y equals x squared'), wf(scene, 1, 'product'), wf(scene, 1, 'x values')];
  const pulse = [wf(scene, 2, 'choice a'), wf(scene, 2, 'b'), wf(scene, 2, 'c'), wf(scene, 3, 'd'), wf(scene, 3, 'e')];
  return (
    <>
      <Fig><Dots /></Fig>
      <QCard x={RX} y={110} w={1000} size={48} hl={hl} />
      <Choices x={RX} y={485} pulse={pulse} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colAt = wf(scene, 2, 'four x values');
  const col = f >= colAt ? DC : [];
  const pr = wf(scene, 1, 'a point');
  const both = wf(scene, 1, 'both equations');
  const ring = ease(f, pr, 26);
  const [px0, py0] = P2(WM, PTS[0]);
  const slots = [0, 10, 20, 30].map((d) => colAt + d);
  return (
    <>
      <Fig>
        <Dots cols={col} />
        {ring > 0 && ring < 1 && <circle cx={px0} cy={py0} r={15 + 40 * ring} fill="none" stroke={ORG} strokeWidth={6} opacity={1 - ring} />}
      </Fig>
      <TexRow x={RX} y={110} tex={'x=y^2-12'} size={60} color={f >= both ? GRN : C.ink} start={-999} />
      <TexRow x={RX} y={200} tex={'y=x^2-12'} size={60} color={f >= both ? PUR : C.ink} start={-999} />
      <TexSeq x={RX} y={310} size={72} box={C.violet} items={[{ at: wf(scene, 1, 'pair'), tex: '(x,\\ y)' }, { at: colAt, tex: '(x)' }]} />
      <div style={{ position: 'absolute', left: RX, top: 500, display: 'flex', alignItems: 'center', gap: 20, fontSize: 80, fontWeight: 900 }}>
        {DC.map((c, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, slots[i], 10) }}>
            <div style={{ width: 120, height: 120, borderRadius: 22, border: `7px solid ${c}`, background: `${c}18` }} />
            {i < 3 && <span>×</span>}
          </div>
        ))}
        <span style={{ ...fadeUp(f, wf(scene, 2, 'multiplied')) }}>= ?</span>
      </div>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig><Dots /></Fig>
    <QCard x={RX} y={110} w={1000} size={48} hl={[-999, -999, -999, -999]} />
    <Choices x={RX} y={485} />
    <Lbl x={RX + 60} y={670} start={-999} size={64}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></Lbl>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '1620px 710px' }}>
      <Countdown scene={scene} seconds={5} x={1620} y={740} tick={TICK} label={<></>} />
    </div>
  </>
);

// ============================================================ sol1-subtract
const Sub: SceneComponent = ({ scene }) => {
  const sw = wf(scene, 0, 'swap x and y');
  return (
    <>
      <Fig><Dots /><CArrow a={[0, -12]} c={[-9, -9]} b={[-12, 0]} start={sw + 10} /></Fig>
      <Chip x={RX + 560} y={165} start={sw + 4} end={L0(scene, 2)} color={C.violet} size={48}>swap x ↔ y</Chip>
      <TexSeq x={RX} y={110} size={60} color={PUR} items={[{ at: wf(scene, 0, 'look'), tex: 'y=x^2-12' }, { at: wf(scene, 1, 'both minus'), tex: 'y=x^2\\,{\\color{#ef4343}\\cancel{-12}}' }]} />
      <TexSeq x={RX} y={200} size={60} color={GRN} items={[{ at: wf(scene, 0, 'the other'), tex: 'x=y^2-12' }, { at: wf(scene, 1, 'twelves'), tex: 'x=y^2\\,{\\color{#ef4343}\\cancel{-12}}' }]} />
      <Lbl x={RX + 560} y={290} start={wf(scene, 1, 'subtracted')} color={C.muted}>subtract</Lbl>
      <TexSeq x={RX} y={350} size={64} items={[{ at: wf(scene, 2, 'y minus x'), tex: 'y-x=x^2-y^2' }, { at: wf(scene, 3, 'x minus y'), tex: 'y-x=(x-y)(x+y)' }]} end={L0(scene, 4) + 20} />
      <TexSeq x={RX} y={350} size={64} items={[{ at: L0(scene, 4) + 24, tex: '0=(x-y)(x+y)+(x-y)' }, { at: wf(scene, 4, 'x minus y'), tex: `0=${tc(PINK, '(x-y)')}(x+y)+${tc(PINK, '(x-y)')}` }]} />
      <TexRow x={RX} y={470} tex={'\\text{because }-(y-x)=+(x-y)'} size={56} color={C.muted} start={wf(scene, 4, 'move everything')} end={L0(scene, 5) + 10} />
      <TexRow x={RX} y={580} tex={'(x-y)(x+y+1)=0'} size={72} start={wf(scene, 5, 'x plus y plus one')} box={C.green} />
    </>
  );
};

// ============================================================ sol1-split
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = f >= wf(scene, 2, 'two points');
  return (
    <>
      <Fig>
        <LM start={wf(scene, 1, 'y equals x')} />
        <LN start={wf(scene, 1, 'x plus y equals')} />
        <Dots cols={c2 ? MAIN_COLS : []} />
      </Fig>
      <TexRow x={RX} y={110} tex={'(x-y)(x+y+1)=0'} size={64} start={-999} box={C.green} />
      <TexRow x={RX} y={260} tex={'x-y=0'} size={64} start={wf(scene, 0, 'one of')} box={BLUE} />
      <TexRow x={RX + 480} y={260} tex={'x+y+1=0'} size={64} start={wf(scene, 0, 'its parts')} box={ORG} />
      <TexRow x={RX} y={410} tex={tc(BLUE, 'y=x')} size={72} start={wf(scene, 1, 'y equals x') + 8} />
      <TexRow x={RX + 480} y={410} tex={tc(ORG, 'x+y=-1')} size={72} start={wf(scene, 1, 'x plus y equals') + 8} />
      <Chip x={RX} y={580} start={wf(scene, 2, 'two points')} color={BLUE} size={52}>2 points</Chip>
      <Chip x={RX + 480} y={580} start={wf(scene, 2, 'two points') + 12} color={ORG} size={52}>2 points</Chip>
    </>
  );
};

// ============================================================ sol1-online
const Online: SceneComponent = ({ scene }) => {
  const x4 = wf(scene, 3, 'four or minus three');
  const x3 = wf(scene, 3, 'four or minus three', 2);
  const prod = wf(scene, 3, 'their product');
  const m12 = wf(scene, 3, 'minus twelve');
  const l4 = wf(scene, 4, 'minus twelve');
  return (
    <>
      <Fig>
        <LM start={-999} />
        <LN start={-999} o={0.2} />
        <Dots cols={MAIN_COLS} lit={[1, 1, 0.2, 0.2]} />
        <Drop p={PTS[0]} start={x4} color={BLUE} />
        <Drop p={PTS[1]} start={x3} color={BLUE} />
      </Fig>
      <TexRow x={RX} y={110} tex={tc(BLUE, 'y=x')} size={60} start={wf(scene, 0, 'y equals x')} />
      <TexRow x={RX + 520} y={110} tex={'y=x^2-12'} size={60} color={PUR} start={wf(scene, 0, 'second equation')} />
      <TexRow x={RX} y={195} tex={'x=x^2-12'} size={60} start={wf(scene, 0, 'x equals x squared')} />
      <TexRow x={RX} y={280} tex={'x^2-x-12=0'} size={60} start={wf(scene, 1, 'x squared')} end={l4} />
      <TexRow x={RX} y={280} tex={`x^2-x\\,${tc(C.red, '\\boxed{-12}')}=0`} size={60} start={l4} />
      <Lbl x={RX + 340} y={700} start={l4} color={C.red}>the same −12 again!</Lbl>
      <TexRow x={RX} y={385} tex={'(x-4)(x+3)=0'} size={60} start={wf(scene, 2, 'x minus four')} />
      <TexRow x={RX + 590} y={284} tex={'-4+3=-1'} size={56} color={C.muted} start={wf(scene, 2, 'x plus three')} />
      <TexRow x={RX} y={480} tex={'x=4\\text{ or }{-3}'} size={64} start={x4} />
      <TexSeq x={RX} y={575} size={64} items={[{ at: prod, tex: '4\\times(-3)=\\ ?' }, { at: m12, tex: '4\\times(-3)=-12' }]} />
      <Chip x={RX} y={690} start={m12 + 8} color={BLUE} size={52} solid>y = x: −12</Chip>
    </>
  );
};

// ============================================================ sol1-why
const Why: SceneComponent = ({ scene }) => (
  <>
    <Fig>
      <LM start={-999} />
      <Dots cols={MAIN_COLS} lit={[1, 1, 0.2, 0.2]} />
    </Fig>
    <TexRow x={RX} y={110} tex={'x^2-x-12=0'} size={64} start={L0(scene, 0)} />
    <TexRow x={RX} y={210} tex={`r=4,\\quad s=-3`} size={64} color={BLUE} start={wf(scene, 0, 'r and s')} />
    <Chip x={RX} y={320} start={wf(scene, 0, 'the roots')} color={C.violet} size={52}>r and s are the roots</Chip>
    <TexRow x={RX} y={440} tex={'(x-r)(x-s)=0'} size={64} start={wf(scene, 1, 'x minus r')} />
    <TexRow x={RX} y={540} tex={'x^2-(r+s)x+rs=0'} size={64} start={wf(scene, 2, 'its last number')} />
    <TexRow x={RX} y={640} tex={'(-r)(-s)=rs'} size={72} color={C.green} start={wf(scene, 2, 'minus r times minus s')} box={C.green} />
    <Lbl x={RX} y={780} start={wf(scene, 2, 'the product')} color={C.muted}>works when x² has no number in front</Lbl>
  </>
);

// ============================================================ sol1-offline
const Offline: SceneComponent = ({ scene }) => {
  const m11 = wf(scene, 3, 'minus eleven');
  const done = lineEnd(scene, 5);
  const e132 = wf(scene, 5, 'one hundred thirty two');
  return (
    <>
      <Fig>
        <LM start={-999} o={0.2} />
        <LN start={-999} />
        <Dots cols={MAIN_COLS} lit={[0.2, 0.2, 1, 1]} />
      </Fig>
      <TexRow x={RX} y={110} tex={tc(ORG, 'y=-1-x')} size={60} start={wf(scene, 0, 'y equals minus one minus x')} />
      <TexRow x={RX + 520} y={110} tex={'y=x^2-12'} size={60} color={PUR} start={wf(scene, 1, 'second equation')} />
      <TexRow x={RX} y={195} tex={'-1-x=x^2-12'} size={60} start={wf(scene, 1, 'minus one minus x')} />
      <TexRow x={RX} y={280} tex={'x^2+x-11=0'} size={60} start={wf(scene, 2, 'x squared plus x minus eleven')} end={m11} />
      <TexRow x={RX} y={280} tex={`x^2+x\\,${tc(C.red, '\\boxed{-11}')}=0`} size={60} start={m11} />
      <TexRow x={RX} y={395} tex={tc('#8d9ab3', 'x=\\dfrac{-1\\pm3\\sqrt5}{2}')} size={60} start={wf(scene, 3, 'these roots')} />
      <Chip x={RX + 540} y={385} start={wf(scene, 4, 'minus twelve')} color={BLUE} size={52} solid>y = x: −12</Chip>
      <Chip x={RX + 540} y={485} start={m11 + 8} color={ORG} size={52} solid>x + y = −1: −11</Chip>
      <TexSeq x={RX} y={605} size={72} items={[{ at: wf(scene, 4, 'minus twelve times minus eleven'), tex: '(-12)\\times(-11)=\\ ?' }, { at: e132, tex: `(-12)\\times(-11)=${tc(C.green, '132')}` }]} />
      <Choices x={RX} y={730} ok={[4, wf(scene, 5, 'choice e', 1)]} />
      <Chime at={done} />
    </>
  );
};

// ============================================================ sol2-substitute
const Sub2: SceneComponent = ({ scene }) => {
  const e132 = wf(scene, 3, 'one hundred thirty two');
  return (
    <>
      <Fig><Dots /></Fig>
      <TexRow x={RX} y={195} tex={'y=x^2-12'} size={60} color={PUR} start={wf(scene, 0, 'y equals x squared minus twelve')} />
      <TexRow x={RX} y={110} tex={`x=${tc(PUR, 'y')}^2-12`} size={60} color={GRN} start={L0(scene, 0)} />
      <TexRow x={RX + 520} y={197} tex={`y\\to x^2-12`} size={56} color={PUR} start={wf(scene, 0, 'put that in place of y')} />
      <TexRow x={RX} y={290} tex={'x=(x^2-12)^2-12'} size={60} start={wf(scene, 1, 'all squared')} />
      <TexSeq x={RX} y={385} size={60} items={[
        { at: wf(scene, 2, 'x to the fourth'), tex: '(x^2-12)^2=x^4' },
        { at: wf(scene, 2, 'twenty four'), tex: '(x^2-12)^2=x^4-24x^2' },
        { at: wf(scene, 2, 'one hundred forty four'), tex: '(x^2-12)^2=x^4-24x^2+144' },
      ]} />
      <TexRow x={RX} y={470} tex={'2\\times12=24,\\quad12\\times12=144'} size={56} color={C.muted} start={wf(scene, 2, 'one hundred forty four')} />
      <TexRow x={RX} y={575} tex={'x=x^4-24x^2+144-12'} size={60} start={wf(scene, 3, 'take away twelve')} />
      <TexSeq x={RX} y={670} size={56} box={C.green} items={[
        { at: wf(scene, 3, 'move x over'), tex: 'x^4-24x^2-x+144-12=0' },
        { at: e132, tex: `x^4-24x^2-x+${tc(C.red, '132')}=0` },
      ]} />
    </>
  );
};

// ============================================================ sol2-constant
const Sub2c: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'four x values');
  const tags = wf(scene, 0, 'four roots');
  const order = [PTS[3], PTS[1], PTS[2], PTS[0]]; // sorted by x: r < s < t < u
  const names = ['r', 's', 't', 'u'];
  const e132 = wf(scene, 3, 'one hundred thirty two');
  return (
    <>
      <Fig>
        <Dots />
        {order.map((p, i) => <Drop key={i} p={p} start={t0 + i * 10} />)}
      </Fig>
      {order.map((p, i) => (
        <At key={i} p={[p[0], 0]} dx={[-34, 34, -34, 34][i]} dy={[52, -52, -52, 52][i]} start={tags + i * 8} color={C.violet} size={52}>{names[i]}</At>
      ))}
      <TexRow x={RX} y={110} tex={'x^4-24x^2-x+132=0'} size={60} color={C.muted} start={L0(scene, 0)} />
      <TexSeq x={RX} y={230} size={56} items={[
        { at: wf(scene, 1, 'x minus the first'), tex: '(x-r)' },
        { at: wf(scene, 1, 'x minus the second'), tex: '(x-r)(x-s)' },
        { at: wf(scene, 1, 'and so on'), tex: '(x-r)(x-s)(x-t)(x-u)=0' },
      ]} />
      <TexSeq x={RX} y={380} size={56} items={[
        { at: wf(scene, 2, 'four minus signs'), tex: '(-r)(-s)(-t)(-u)' },
        { at: wf(scene, 2, 'plus'), tex: '(-r)(-s)(-t)(-u)=rstu' },
      ]} />
      <TexRow x={RX} y={520} tex={`rstu=${tc(C.green, '132')}`} size={84} start={e132} box={C.green} />
      <Chip x={RX} y={680} start={wf(scene, 3, 'only the product')} color={C.violet} size={52} solid>Only the product? Last number!</Chip>
      <Chime at={wf(scene, 3, 'again', 0, 14)} />
    </>
  );
};

// ============================================================ traps-half
const TrapsHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'choice b'), b = wf(scene, 1, 'choice c');
  const lit = f >= b ? [0.25, 0.25, 1, 1] : [1, 1, 0.25, 0.25];
  return (
    <>
      <Fig><Dots cols={MAIN_COLS} lit={lit} /></Fig>
      <Card x={RX} y={130} w={980} start={a} color={C.red}>
        <span style={{ color: C.red }}>B</span>{' '}<Tex tex={'4\\times(-3)=-12'} size={60} />
      </Card>
      <Card x={RX} y={300} w={980} start={b} color={C.red}>
        <span style={{ color: C.red }}>C</span>{' '}<Tex tex={'x^2+x-11=0\\ \\to\\ -11'} size={60} />
      </Card>
      <Lbl x={RX} y={480} start={wf(scene, 1, 'each one is half')} size={52} color={C.muted}>each one is half the story</Lbl>
      <Choices x={RX} y={680} bad={[undefined, a, b, undefined, undefined]} />
    </>
  );
};

// ============================================================ traps-sign
const TrapsSign: SceneComponent = ({ scene }) => {
  const d = wf(scene, 0, 'choice d'), a = wf(scene, 1, 'choice a');
  const pos = wf(scene, 2, 'one positive x'), neg = wf(scene, 2, 'one negative x');
  const both = wf(scene, 2, 'both products');
  return (
    <>
      <Fig>
        <Dots cols={MAIN_COLS} />
        <Drop p={PTS[0]} start={pos} color={BLUE} />
        <Drop p={PTS[2]} start={pos + 6} color={ORG} />
        <Drop p={PTS[1]} start={neg} color={BLUE} />
        <Drop p={PTS[3]} start={neg + 6} color={ORG} />
      </Fig>
      <At p={[PTS[0][0], 0]} dx={12} dy={50} start={pos} color={C.green} size={56}>+</At>
      <At p={[PTS[2][0], 0]} dx={-14} dy={-50} start={pos + 6} color={C.green} size={56}>+</At>
      <At p={[PTS[1][0], 0]} dx={14} dy={-50} start={neg} color={C.red} size={56}>−</At>
      <At p={[PTS[3][0], 0]} dx={-14} dy={50} start={neg + 6} color={C.red} size={56}>−</At>
      <Card x={RX} y={110} w={980} start={d} color={C.red}>
        <span style={{ color: C.red }}>D</span>{' '}<Tex tex={tc(C.red, '4\\times3=12')} size={60} /> <span style={{ color: C.red }}>minus lost</span>
      </Card>
      <Card x={RX} y={260} w={980} start={a} color={C.red}>
        <span style={{ color: C.red }}>A</span>{' '}<Tex tex={tc(C.red, '(-12)\\times11=-132')} size={60} />
      </Card>
      <TexRow x={RX} y={410} tex={`${tc(BLUE, 'y=x')}\\text{ pair: }(+)(-)=(-)`} size={60} start={both} />
      <TexRow x={RX} y={500} tex={`${tc(ORG, 'x+y=-1')}\\text{ pair: }(+)(-)=(-)`} size={60} start={both + 14} />
      <Choices x={RX} y={680} bad={[a, undefined, undefined, d, undefined]} />
    </>
  );
};

// ============================================================ variant
const VarFig: React.FC<{ dots?: number[]; lines?: [number, number]; cols?: string[] }> = ({ dots, lines, cols }) => (
  <Fig w={WV} kind="var" sw={9}>
    {lines && <Ln w={WV} a={[-4, -4]} b={[3, 3]} start={lines[0]} color={BLUE} />}
    {lines && <Ln w={WV} a={[-4, 2]} b={[2, -4]} start={lines[1]} color={ORG} />}
    {dots && <Dots w={WV} pts={VPTS} starts={dots} cols={cols} r={17} />}
  </Fig>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = wf(scene, 1, 'four real');
  return (
    <>
      <VarFig dots={[0, 10, 20, 30].map((d) => t + d)} />
      <QCard x={RX} y={150} w={1000} size={48} variant hl={[wf(scene, 0, 'y equals x squared'), wf(scene, 0, 'x equals y squared'), wf(scene, 1, 'product'), wf(scene, 1, 'x values')]} />
    </>
  );
};

// ============================================================ try2
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig dots={[-999, -999, -999, -999]} />
    <QCard x={RX} y={110} w={1000} size={48} variant hl={[-999, -999, -999, -999]} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '1370px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1370} y={700} tick={TICK} />
    </div>
  </>
);

// ============================================================ variant-answer
const VAns: SceneComponent = ({ scene }) => {
  const done = lineEnd(scene, 4);
  const pm3 = wf(scene, 1, 'that product is minus three', 4);
  const pm1 = wf(scene, 3, 'that product is minus one', 4);
  return (
    <>
      <VarFig dots={[-999, -999, -999, -999]} lines={[wf(scene, 1, 'y equals x'), wf(scene, 2, 'y is minus two')]} cols={[ORG, BLUE, ORG, BLUE]} />
      <TexRow x={RX} y={250} tex={'y-x=x^2-y^2+x-y'} size={60} start={wf(scene, 0, 'subtract')} end={L0(scene, 1) - 4} />
      <TexRow x={RX} y={350} tex={'0=(x-y)(x+y)+2(x-y)'} size={60} start={wf(scene, 0, 'factor')} end={L0(scene, 1) - 4} />
      <TexRow x={RX} y={110} tex={'(x-y)(x+y+2)=0'} size={64} start={wf(scene, 0, 'x minus y')} box={C.green} />
      <TexSeq x={RX} y={240} size={60} items={[
        { at: wf(scene, 1, 'y equals x'), tex: `${tc(BLUE, 'y=x')}:\\ x=x^2+x-3` },
        { at: wf(scene, 1, 'we get'), tex: `${tc(BLUE, 'y=x')}:\\ ${tc(C.red, '\\cancel{x}')}=x^2+${tc(C.red, '\\cancel{x}')}-3` },
      ]} />
      <TexRow x={RX} y={330} tex={'x^2-3=0'} size={60} start={wf(scene, 1, 'x squared minus three')} />
      <Chip x={RX + 440} y={335} start={pm3} color={BLUE} size={52} solid>product −3</Chip>
      <TexRow x={RX} y={450} tex={`${tc(ORG, 'y=-2-x')}`} size={60} start={wf(scene, 2, 'y is minus two')} />
      <TexRow x={RX} y={540} tex={'-2-x=x^2+x-3'} size={60} start={L0(scene, 3)} />
      <TexRow x={RX} y={630} tex={'x^2+2x-1=0'} size={60} start={wf(scene, 3, 'x squared plus two x minus one')} />
      <Chip x={RX + 600} y={635} start={pm1} color={ORG} size={52} solid>product −1</Chip>
      <TexRow x={RX} y={745} tex={`(-3)\\times(-1)=${tc(C.green, '3')}`} size={80} start={wf(scene, 4, 'minus three times minus one')} />
      <Chime at={done} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, wf(scene, 0, 'swapping x and y'), 20);
  const l1 = L0(scene, 1);
  return (
    <>
      <Fig>
        {f >= l1 && <><LM start={l1 + 4} /><LN start={l1 + 20} /></>}
        <Dots cols={f >= l1 + 40 ? MAIN_COLS : []} />
      </Fig>
      <TexRow x={RX} y={120} tex={tc(PUR, 'y=x^2-12')} size={68} start={L0(scene, 0)} />
      <TexRow x={RX} y={260} tex={tc(GRN, 'x=y^2-12')} size={68} start={L0(scene, 0)} />
      {sw > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: sw }} width={1920} height={1080}>
          <path d="M1340 180 C1410 205 1410 240 1340 265" stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M1340 265 L1368 250 M1340 265 L1372 277 M1340 180 L1368 168 M1340 180 L1372 190" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
      <Chip x={1430} y={185} start={wf(scene, 0, 'swapping x and y')} color={C.violet} size={48}>swap x ↔ y</Chip>
      <Chip x={RX} y={420} start={wf(scene, 0, 'subtract them')} color={C.violet} solid size={56}>subtract → factor</Chip>
      <Chip x={RX} y={590} start={wf(scene, 1, 'what the question wants')} color={C.green} size={52}>last number = product of roots</Chip>
      <SignOff start={L0(scene, 2) + 6} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-subtract': Sub,
  'sol1-split': Split,
  'sol1-online': Online,
  'sol1-why': Why,
  'sol1-offline': Offline,
  'sol2-substitute': Sub2,
  'sol2-constant': Sub2c,
  'traps-half': TrapsHalf,
  'traps-sign': TrapsSign,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: both curves thick, four big dots, light axes. No lines, coordinates, numbers or choices. */
export const Thumb: React.FC = () => {
  const W: Win = { lo: -13, hi: 6, s: 33, x0: 0, y0: 0 };
  const size = (W.hi - W.lo) * W.s;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Multiply</span>, <span key="b" style={{ color: C.red, whiteSpace: 'nowrap' }}>Every x</span>]}>
      <svg width={size} height={size}>
        <defs><clipPath id="tc"><rect width={size} height={size} rx={24} /></clipPath></defs>
        <rect width={size} height={size} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
        <line x1={0} y1={py(W, 0)} x2={size} y2={py(W, 0)} stroke="#d6dae4" strokeWidth={4} />
        <line x1={px(W, 0)} y1={0} x2={px(W, 0)} y2={size} stroke="#d6dae4" strokeWidth={4} />
        <g clipPath="url(#tc)" fill="none" strokeLinecap="round">
          <path d={curveD(W, 'main', 'U')} stroke={PUR} strokeWidth={13} />
          <path d={curveD(W, 'main', 'C')} stroke={GRN} strokeWidth={13} />
        </g>
        {PTS.map((p, i) => <circle key={i} cx={px(W, p[0])} cy={py(W, p[1])} r={21} fill={DARK} stroke="#fff" strokeWidth={6} />)}
      </svg>
    </ThumbFrame>
  );
};
