import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-two-parabolas-four-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const NEVER = 1e9;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const PUR = '#7b61ff'; // parabola y = ...
const GRN = '#0cc281'; // parabola x = ...
const BLUE = '#3c83f6'; // line M
const ORG = '#f59f0a'; // line N
const PINK = '#e0529c';
const TEAL = '#0891b2';
const DARK = '#333333';
const tc = (col: string, s: string) => `{\\color{${col}}${s}}`;

// ---------------------------------------------------------------- generic bits
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; w?: number }> = ({ x, y, tex, start, end, size = 56, color, box, w }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 20px' } : {}) }}>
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

const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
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

// ---------------------------------------------------------------- figure
type Win = { lo: number; hi: number; s: number; x0: number; y0: number };
const WM: Win = { lo: -4.6, hi: 4.0, s: 84, x0: 70, y0: 120 };
const WV: Win = { lo: -1.8, hi: 3.8, s: 129, x0: 70, y0: 120 };
type XY = [number, number];
const px = (w: Win, x: number) => w.x0 + (x - w.lo) * w.s;
const py = (w: Win, y: number) => w.y0 + (w.hi - y) * w.s;
const P2 = (w: Win, p: XY): XY => [px(w, p[0]), py(w, p[1])];

const s17 = Math.sqrt(17), s13 = Math.sqrt(13), s5 = Math.sqrt(5);
const PA = (1 + s17) / 2, PB = (1 - s17) / 2, RA = (-1 + s13) / 2, RB = (-1 - s13) / 2;
const PTS: XY[] = [[PA, PA], [PB, PB], [RA, RB], [RB, RA]]; // P, Q, R, T
const VA = (1 + s5) / 2, VB = (1 - s5) / 2;
const VPTS: XY[] = [[0, 0], [3, 3], [VA, VB], [VB, VA]];

const curveD = (w: Win, kind: 'main' | 'var', which: 'U' | 'C') => {
  const k = kind === 'main' ? 4 : 0;
  const m = kind === 'main' ? 0 : 2;
  const pts: string[] = [];
  for (let t = w.lo - 0.2; t <= w.hi + 0.2; t += 0.04) {
    const v = t * t - m * t - (kind === 'main' ? k : 0);
    const [a, b]: XY = which === 'U' ? [t, v] : [v, t];
    pts.push(`${px(w, a).toFixed(1)},${py(w, b).toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
};

const Fig: React.FC<{ w?: Win; kind?: 'main' | 'var'; axes?: number; uo?: number; co?: number; sw?: number; pu?: number; pc?: number; dish?: number; children?: React.ReactNode }> = ({ w = WM, kind = 'main', axes = 1, uo = 1, co = 1, sw = 8, pu = 0, pc = 0, dish = 0, children }) => {
  const size = (w.hi - w.lo) * w.s;
  const [ox, oy] = P2(w, [0, 0]);
  const id = `clip-${kind}`;
  const feed: Record<'U' | 'C', XY> = { U: [0, -3.75], C: [-3.75, 0] };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <defs><clipPath id={id}><rect x={w.x0} y={w.y0} width={size} height={size} rx={20} /></clipPath></defs>
      <rect x={w.x0} y={w.y0} width={size} height={size} rx={20} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g opacity={axes}>
        <line x1={w.x0} y1={oy} x2={w.x0 + size} y2={oy} stroke="#b9bfcc" strokeWidth={3} />
        <line x1={ox} y1={w.y0} x2={ox} y2={w.y0 + size} stroke="#b9bfcc" strokeWidth={3} />
        <text x={w.x0 + size - 36} y={oy - 14} fontSize={44} fontWeight={800} fill={C.muted}>x</text>
        <text x={ox + 16} y={w.y0 + 46} fontSize={44} fontWeight={800} fill={C.muted}>y</text>
      </g>
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
        <path d={curveD(w, kind, 'U')} stroke={PUR} strokeWidth={sw + 7 * pu + dish * 4} opacity={uo} />
        <path d={curveD(w, kind, 'C')} stroke={GRN} strokeWidth={sw + 7 * pc + dish * 4} opacity={co} />
      </g>
      {dish > 0 && (['U', 'C'] as const).map((k) => {
        const [fx, fy] = P2(w, feed[k]);
        const [vx, vy] = k === 'U' ? P2(w, [0, -4]) : P2(w, [-4, 0]);
        return (
          <g key={k} opacity={dish}>
            <line x1={vx} y1={vy} x2={fx} y2={fy} stroke="#666" strokeWidth={5} strokeDasharray="2 9" strokeLinecap="round" />
            <circle cx={fx} cy={fy} r={13} fill={ORG} stroke={DARK} strokeWidth={4} />
          </g>
        );
      })}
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
const LM: React.FC<{ start: number; o?: number; dash?: boolean }> = (p) => <Ln a={[WM.lo, WM.lo]} b={[WM.hi, WM.hi]} color={BLUE} {...p} />;
const LN: React.FC<{ start: number; o?: number }> = (p) => <Ln a={[WM.lo, -1 - WM.lo]} b={[-1 - WM.lo, WM.lo]} color={ORG} {...p} />;

/** Signed rectangle from the origin to point p. */
const SR: React.FC<{ w?: Win; p: XY; start: number; color: string; o?: number }> = ({ w = WM, p, start, color, o = 1 }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 18);
  if (g <= 0) return null;
  const [ox, oy] = P2(w, [0, 0]);
  const [qx, qy] = P2(w, p);
  const x = Math.min(ox, qx), y = Math.min(oy, qy);
  return <rect x={x} y={y} width={Math.abs(qx - ox)} height={Math.abs(qy - oy)} fill={`${color}33`} stroke={color} strokeWidth={4} opacity={g * o} />;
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
const CArrow: React.FC<{ w?: Win; a: XY; c: XY; b: XY; start: number; color?: string; o?: number }> = ({ w = WM, a, c, b, start, color = DARK, o = 1 }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 20);
  if (g <= 0) return null;
  const [ax, ay] = P2(w, a), [cx, cy] = P2(w, c), [bx, by] = P2(w, b);
  const ang = Math.atan2(by - cy, bx - cx);
  const h = (da: number) => `${bx - 26 * Math.cos(ang + da)},${by - 26 * Math.sin(ang + da)}`;
  return (
    <g opacity={g * o}>
      <path d={`M${ax},${ay}Q${cx},${cy} ${bx},${by}`} stroke={color} strokeWidth={6} fill="none" strokeDasharray="12 10" strokeLinecap="round" />
      <polygon points={`${bx},${by} ${h(0.45)} ${h(-0.45)}`} fill={color} />
    </g>
  );
};

// ---------------------------------------------------------------- question card + choices
const QCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean; hl: number[]; w2?: number }> = ({ x, y, w, size, variant, hl }) => {
  const f = useCurrentFrame();
  const e1 = variant ? 'y=x^2-2x' : 'y=x^2-4';
  const e2 = variant ? 'x=y^2-2y' : 'x=y^2-4';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '20px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {variant ? 'Now use ' : 'The graphs of '}
      <Tex tex={e1} size={size + 4} color={f >= hl[0] ? PUR : C.ink} /> and <Tex tex={e2} size={size + 4} color={f >= hl[1] ? GRN : C.ink} />
      {variant ? '. They meet at four points again. ' : ' meet at four points. '}
      {!variant && 'At each point, multiply x times y. '}
      What is <Hl on={hl[2]}>the sum of the four products</Hl>{variant ? <>, <Tex tex={'x\\cdot y'} size={size} />?</> : '?'}
    </div>
  );
};

const CH = ['−6', '0', '3', '9', '15'];
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; bad?: (number | undefined)[]; ok?: [number, number]; size?: number }> = ({ x, y, start, bad = [], ok, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const isBad = bad[i] !== undefined && f >= (bad[i] as number);
        const isOk = ok && ok[0] === i && f >= ok[1];
        const col = isOk ? C.green : isBad ? C.red : '#fff';
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk ? `${C.green}22` : isBad ? `${C.red}1a` : C.card, border: `4px solid ${isOk || isBad ? col : C.line}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <span style={{ color: isOk ? C.green : isBad ? C.red : C.ink }}>{c}</span>
            {isOk && <span style={{ color: C.green, marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const RX = 880; // right panel left edge

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pu = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.3)) / 26)) * Math.PI);
  const pc = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.75)) / 26)) * Math.PI);
  const st = [0.2, 0.4, 0.6, 0.8].map((t) => L(scene, 1, t));
  return (
    <>
      <Fig axes={0} dish={1} sw={11} pu={pu} pc={pc}>
        <Dots starts={st} r={18} />
      </Fig>
      <Chip x={RX} y={250} start={L(scene, 0, 0.3)} color={PUR} size={56}>faces up</Chip>
      <Chip x={RX} y={380} start={L(scene, 0, 0.75)} color={GRN} size={56}>faces right</Chip>
      <Chip x={RX} y={560} start={L(scene, 1, 0.1)} color={C.violet} solid size={60}>4 crossing points!</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, 4, 24);
  const ch = [0.12, 0.3, 0.5, 0.68, 0.86].map((t) => L(scene, 2, t));
  return (
    <>
      <Fig axes={a} dish={1 - a}><Dots /></Fig>
      <QCard x={RX} y={120} w={1000} size={44} hl={[L(scene, 0, 0.25), L(scene, 0, 0.7), L(scene, 1, 0.4)]} />
      <Choices x={RX} y={560} start={(i) => ch[i]} />
    </>
  );
};

// ============================================================ asked
const DC = [BLUE, PINK, ORG, TEAL]; // one colour per dot in this scene
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = f >= L(scene, 2, 0.35) ? DC : [];
  const ring = ease(f, L(scene, 1, 0.45), 26);
  const [px0, py0] = P2(WM, PTS[0]);
  return (
    <>
      <Fig>
        <Dots cols={col} />
        {ring > 0 && ring < 1 && <circle cx={px0} cy={py0} r={15 + 40 * ring} fill="none" stroke={ORG} strokeWidth={6} opacity={1 - ring} />}
      </Fig>
      <TexRow x={RX} y={170} tex={'\\text{product}=x\\cdot y'} size={72} start={L(scene, 1, 0.45)} box={C.violet} />
      <Lbl x={RX} y={330} start={L(scene, 2, 0.1)} size={48}>four points, four products:</Lbl>
      <div style={{ position: 'absolute', left: RX, top: 430, display: 'flex', alignItems: 'center', gap: 22, fontSize: 80, fontWeight: 900 }}>
        {DC.map((c, i) => {
          const s = L(scene, 2, 0.35 + i * 0.1);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, s, 10) }}>
              <div style={{ width: 120, height: 120, borderRadius: 22, border: `7px solid ${c}`, background: `${c}18` }} />
              {i < 3 && <span>+</span>}
            </div>
          );
        })}
        <span style={{ ...fadeUp(f, L(scene, 2, 0.85)) }}>= ?</span>
      </div>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig><Dots /></Fig>
    <QCard x={RX} y={110} w={1000} size={44} hl={[-999, -999, -999]} />
    <Choices x={RX} y={440} start={() => 0} size={48} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1370px 690px' }}>
      <Countdown scene={scene} seconds={5} x={1370} y={690} tick={TICK} />
    </div>
  </>
);

// ============================================================ sol1-subtract
const Sub: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.05);
  return (
    <>
      <Fig><Dots /><CArrow a={[0, -4]} c={[-3, -3]} b={[-4, 0]} start={L(scene, 0, 0.55)} /></Fig>
      <Chip x={RX + 520} y={330} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)} color={C.violet} size={44}>swap x ↔ y</Chip>
      <TexSeq x={RX} y={120} end={L(scene, 2, 0.8)} size={56} color={PUR} items={[{ at: a, tex: 'y=x^2-4' }, { at: L(scene, 1, 0.35), tex: 'y=x^2\\,{\\color{#ef4343}\\cancel{-4}}' }]} />
      <TexSeq x={RX} y={220} end={L(scene, 2, 0.8)} size={56} color={GRN} items={[{ at: L(scene, 0, 0.3), tex: 'x=y^2-4' }, { at: L(scene, 1, 0.5), tex: 'x=y^2\\,{\\color{#ef4343}\\cancel{-4}}' }]} />
      <Lbl x={RX + 640} y={170} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.8)} color={C.muted} size={44}>subtract</Lbl>
      <TexSeq x={RX} y={350} size={64} items={[{ at: L(scene, 2, 0.1), tex: 'y-x=x^2-y^2' }, { at: L(scene, 3, 0.35), tex: 'y-x=(x-y)(x+y)' }]} end={L(scene, 4, 0.1)} />
      <TexSeq x={RX} y={350} size={64} items={[{ at: L(scene, 4, 0.12), tex: '0=(x-y)(x+y)+(x-y)' }, { at: L(scene, 4, 0.5), tex: `0=${tc(PINK, '(x-y)')}(x+y)+${tc(PINK, '(x-y)')}` }]} />
      <TexRow x={RX} y={470} tex={'\\text{because }-(y-x)=+(x-y)'} size={48} color={C.muted} start={L(scene, 4, 0.15)} end={L(scene, 5, 0.05)} />
      <TexRow x={RX} y={560} tex={'(x-y)(x+y+1)=0'} size={72} start={L(scene, 5, 0.15)} box={C.green} />
    </>
  );
};

// ============================================================ sol1-split
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = f >= L(scene, 2, 0.05);
  return (
    <>
      <Fig>
        <LM start={L(scene, 1, 0.15)} />
        <LN start={L(scene, 1, 0.55)} />
        <Dots cols={c2 ? [BLUE, BLUE, ORG, ORG] : []} />
      </Fig>
      <TexRow x={RX} y={120} tex={'(x-y)(x+y+1)=0'} size={64} start={-999} box={C.green} />
      <TexRow x={RX} y={270} tex={'x-y=0'} size={64} start={L(scene, 0, 0.4)} box={BLUE} />
      <TexRow x={RX + 500} y={270} tex={'x+y+1=0'} size={64} start={L(scene, 0, 0.55)} box={ORG} />
      <TexRow x={RX} y={420} tex={tc(BLUE, 'y=x')} size={72} start={L(scene, 1, 0.2)} />
      <TexRow x={RX + 500} y={420} tex={tc(ORG, 'x+y=-1')} size={72} start={L(scene, 1, 0.6)} />
      <Chip x={RX} y={600} start={L(scene, 2, 0.4)} color={BLUE} size={52}>2 points</Chip>
      <Chip x={RX + 500} y={600} start={L(scene, 2, 0.55)} color={ORG} size={52}>2 points</Chip>
    </>
  );
};

// ============================================================ sol1-online
const Online: SceneComponent = ({ scene }) => {
  const end1 = L(scene, 3, 0);
  return (
    <>
      <Fig>
        <LM start={-999} />
        <LN start={-999} o={0.2} />
        <Dots cols={[BLUE, BLUE, ORG, ORG]} lit={[1, 1, 0.2, 0.2]} />
      </Fig>
      <TexRow x={RX} y={120} tex={'xy=x\\cdot x=x^2'} size={60} start={L(scene, 0, 0.35)} end={end1} />
      <TexRow x={RX} y={225} tex={'x=x^2-4'} size={60} start={L(scene, 1, 0.55)} end={end1} />
      <TexRow x={RX} y={330} tex={'x^2=x+4'} size={60} start={L(scene, 2, 0.15)} end={end1} />
      <TexRow x={RX} y={450} tex={'xy=x+4'} size={64} start={L(scene, 2, 0.55)} box={BLUE} />
      <TexRow x={RX} y={120} tex={'x^2-x-4=0'} size={60} start={L(scene, 3, 0.1)} end={L(scene, 5, 0)} />
      <TexRow x={RX} y={225} tex={'x=\\dfrac{1\\pm\\sqrt{17}}{2}'} size={60} start={L(scene, 3, 0.45)} end={L(scene, 5, 0)} />
      <Lbl x={RX + 460} y={265} size={48} color={C.muted} start={L(scene, 3, 0.45)} end={L(scene, 5, 0)}>quadratic formula</Lbl>
      <TexSeq x={RX} y={600} size={50} items={[
        { at: L(scene, 4, 0.1), tex: '\\dfrac{1+\\sqrt{17}}{2}+\\dfrac{1-\\sqrt{17}}{2}' },
        { at: L(scene, 4, 0.4), tex: `\\dfrac{1${tc(C.red, '+\\cancel{\\sqrt{17}}')}}{2}+\\dfrac{1${tc(C.red, '-\\cancel{\\sqrt{17}}')}}{2}` },
        { at: L(scene, 4, 0.65), tex: `\\dfrac{1${tc(C.red, '+\\cancel{\\sqrt{17}}')}}{2}+\\dfrac{1${tc(C.red, '-\\cancel{\\sqrt{17}}')}}{2}=\\dfrac{2}{2}=1` },
      ]} end={L(scene, 5, 0)} />
      <TexRow x={RX} y={130} tex={'(x_1+4)+(x_2+4)=1+4+4=9'} size={52} start={L(scene, 5, 0.1)} />
      <Chip x={RX} y={260} start={L(scene, 5, 0.6)} color={BLUE} size={52} solid>y = x: 9</Chip>
    </>
  );
};

// ============================================================ sol1-offline
const Offline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stamp = L(scene, 4, 0.55);
  const done = L(scene, 5, 0.93);
  return (
    <>
      <Fig>
        <LM start={-999} o={0.2} />
        <LN start={-999} />
        <Dots cols={[BLUE, BLUE, ORG, ORG]} lit={[0.2, 0.2, 1, 1]} />
      </Fig>
      <At p={PTS[2]} dx={62} dy={-45} start={stamp} color={C.red} size={60}>−3</At>
      <At p={PTS[3]} dx={-62} dy={-45} start={stamp + 8} color={C.red} size={60}>−3</At>
      <TexRow x={RX} y={110} tex={'y=-1-x'} size={60} start={L(scene, 0, 0.45)} />
      <TexRow x={RX} y={190} tex={'-1-x=x^2-4'} size={60} start={L(scene, 1, 0.5)} />
      <TexRow x={RX} y={270} tex={'x^2+x=3'} size={60} start={L(scene, 2, 0.4)} />
      <TexRow x={RX} y={350} tex={'xy=x(-1-x)=-(x^2+x)'} size={60} start={L(scene, 3, 0.45)} />
      <TexRow x={RX} y={440} tex={'xy=-3'} size={64} start={L(scene, 4, 0.2)} box={ORG} />
      <TexRow x={RX} y={560} tex={'9-3-3=3'} size={80} start={L(scene, 5, 0.3)} color={C.green} />
      <Choices x={RX} y={710} start={() => 0} ok={[2, done]} size={48} />
      <Chime at={done} />
    </>
  );
};

// ============================================================ sol2-line
const Sol2Line: SceneComponent = ({ scene }) => (
  <>
    <Fig>
      <LM start={-999} />
      <LN start={-999} o={0.2} />
      <Dots cols={[BLUE, BLUE, ORG, ORG]} lit={[1, 1, 0.2, 0.2]} />
    </Fig>
    <Chip x={RX} y={115} start={L(scene, 0, 0.1)} color={C.violet} size={46} solid>sum and product of roots</Chip>
    <TexRow x={RX} y={205} tex={'x^2+bx+c=0'} size={52} start={L(scene, 0, 0.4)} />
    <TexRow x={RX} y={290} tex={'\\text{sum}=-b,\\quad\\text{product}=c'} size={52} start={L(scene, 0, 0.65)} />
    <TexRow x={RX} y={410} tex={'x^2-x-4=0'} size={60} start={L(scene, 1, 0.45)} />
    <TexRow x={RX} y={510} tex={'r+s=1,\\quad rs=-4'} size={60} start={L(scene, 2, 0.4)} />
    <TexRow x={RX} y={610} tex={'r^2+s^2=(r+s)^2-2rs'} size={60} start={L(scene, 3, 0.4)} />
    <TexRow x={RX} y={710} tex={'=1^2-2(-4)=1+8=9'} size={60} start={L(scene, 4, 0.2)} />
  </>
);

// ============================================================ sol2-mirror
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, L(scene, 0, 0.45), 30);
  const [rx, ry] = P2(WM, PTS[2]);
  const [tx, ty] = P2(WM, PTS[3]);
  const r4 = L(scene, 2, 0.5);
  const lit = f >= L(scene, 2, 0.1) ? [1, 1, 1, 1] : [0.2, 0.2, 1, 1];
  return (
    <>
      <Fig>
        <LM start={-999} dash />
        <SR p={PTS[0]} start={r4} color={C.green} />
        <SR p={PTS[1]} start={r4 + 10} color={C.green} />
        <SR p={PTS[2]} start={r4 + 20} color={C.red} />
        <SR p={PTS[3]} start={r4 + 30} color={C.red} />
        <Dots cols={[BLUE, BLUE, ORG, ORG]} lit={lit} />
        {g > 0 && g < 1 && <circle cx={rx + (tx - rx) * g} cy={ry + (ty - ry) * g - Math.sin(g * Math.PI) * 60} r={15} fill={ORG} opacity={0.55} stroke="#fff" strokeWidth={4} />}
      </Fig>
      <At p={PTS[2]} dx={78} dy={-45} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)} size={48}>(p, q)</At>
      <At p={PTS[3]} dx={-78} dy={-45} start={L(scene, 0, 0.6)} end={L(scene, 2, 0)} size={48}>(q, p)</At>
      <Chip x={RX} y={130} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.2)} color={BLUE} size={48}>fold over y = x</Chip>
      <TexRow x={RX} y={130} tex={'x^2+x-3=0'} size={64} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
      <Lbl x={RX} y={250} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} size={48}>p and q are its two roots</Lbl>
      <TexRow x={RX} y={350} tex={'\\text{Solution 1: }x^2+x=3\\text{ at both points}'} size={52} color={C.muted} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
      <TexRow x={RX} y={130} tex={'x^2+x-3=0'} size={56} start={L(scene, 2, 0.1)} color={C.muted} />
      <TexRow x={RX} y={240} tex={'pq=-3'} size={64} start={L(scene, 2, 0.15)} />
      <TexRow x={RX} y={350} tex={'-3-3=-6'} size={64} start={L(scene, 2, 0.4)} />
      <TexRow x={RX} y={460} tex={'9-6=3'} size={80} color={C.green} start={L(scene, 2, 0.7)} />
      <At p={[PA / 2, PA / 2]} start={r4 + 18} size={48}>≈6.56</At>
      <At p={[PB / 2, PB / 2]} start={r4 + 28} size={48}>≈2.44</At>
      <At p={[RA / 2, RB / 2]} start={r4 + 38} size={56} color={C.red}>−3</At>
      <At p={[RB / 2, RA / 2]} start={r4 + 48} size={56} color={C.red}>−3</At>
      <Chip x={RX} y={640} start={L(scene, 3, 0.45)} color={C.violet} size={44}>wants a sum or product? use this</Chip>
    </>
  );
};

// ============================================================ sol2-bonus
const Bonus: SceneComponent = ({ scene }) => (
  <>
    <TexSeq x={300} y={140} size={72} items={[{ at: L(scene, 0, 0.05), tex: 'y=x^2-4' }, { at: L(scene, 0, 0.55), tex: `y=x^2-${tc(C.red, '6')}` }]} />
    <TexSeq x={1000} y={140} size={72} items={[{ at: L(scene, 0, 0.1), tex: 'x=y^2-4' }, { at: L(scene, 0, 0.7), tex: `x=y^2-${tc(C.red, '6')}` }]} />
    <TexRow x={300} y={330} tex={'9\\to13\\ \\ (=1+6+6)'} size={72} start={L(scene, 1, 0.2)} />
    <TexRow x={300} y={470} tex={'-3\\to-5\\ \\ (x^2+x=5,\\ \\text{twice})'} size={72} start={L(scene, 1, 0.55)} />
    <TexRow x={300} y={650} tex={'13-5-5=3'} size={96} color={C.green} start={L(scene, 2, 0.15)} />
    <Chip x={1050} y={670} start={L(scene, 2, 0.6)} color={C.green} size={64} solid>still 3!</Chip>
  </>
);

// ============================================================ traps-half
const TrapsHalf: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.3), b = L(scene, 1, 0.3);
  const f = useCurrentFrame();
  const lit = f >= L(scene, 1, 0.05) ? [0.25, 0.25, 1, 1] : [1, 1, 0.25, 0.25];
  return (
    <>
      <Fig>
        <SR p={PTS[0]} start={a} color={C.green} o={f >= L(scene, 1, 0.05) ? 0.2 : 1} />
        <SR p={PTS[1]} start={a + 8} color={C.green} o={f >= L(scene, 1, 0.05) ? 0.2 : 1} />
        <SR p={PTS[2]} start={b} color={C.red} />
        <SR p={PTS[3]} start={b + 8} color={C.red} />
        <Dots cols={[BLUE, BLUE, ORG, ORG]} lit={lit} />
      </Fig>
      <Card x={RX} y={140} w={980} start={L(scene, 0, 0.2)} color={C.red} size={52}>
        <span style={{ color: C.red }}>D</span>{' '}<Tex tex={'6.56+2.44\\approx9'} size={56} />
      </Card>
      <Card x={RX} y={320} w={980} start={L(scene, 1, 0.2)} color={C.red} size={52}>
        <span style={{ color: C.red }}>A</span>{' '}<Tex tex={'-3-3=-6'} size={56} />
      </Card>
      <Lbl x={RX} y={500} start={L(scene, 1, 0.7)} size={46} color={C.muted}>each one is half the story</Lbl>
      <Choices x={RX} y={700} start={() => 0} bad={[L(scene, 1, 0.2), undefined, undefined, L(scene, 0, 0.2), undefined]} size={48} />
    </>
  );
};

// ============================================================ traps-sign
const TrapsSign: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = (p: XY, s: number) => {
    const [x, y] = P2(WM, p);
    const g = ease(f, s, 14);
    return g > 0 ? <circle cx={x} cy={y} r={20 + 22 * g} fill="none" stroke={C.red} strokeWidth={6} opacity={g} /> : null;
  };
  return (
    <>
      <Fig>
        <Dots cols={[BLUE, BLUE, ORG, ORG]} />
        {ring(PTS[2], L(scene, 1, 0.1))}
        {ring(PTS[3], L(scene, 1, 0.3))}
      </Fig>
      <At p={PTS[2]} dx={120} dy={-45} start={L(scene, 1, 0.15)} size={52} color={C.red}>(+, −)</At>
      <At p={PTS[3]} dx={-120} dy={-45} start={L(scene, 1, 0.35)} size={52} color={C.red}>(−, +)</At>
      <Card x={RX} y={130} w={980} start={L(scene, 0, 0.25)} color={C.red} size={52}>
        <span style={{ color: C.red }}>E</span>{' '}<Tex tex={tc(C.red, '9+3+3=15')} size={56} />
      </Card>
      <TexRow x={RX} y={270} tex={'9-3-3=3'} size={64} color={C.green} start={L(scene, 0, 0.6)} />
      <TexRow x={RX} y={400} tex={'(+)(-)=(-)'} size={72} start={L(scene, 1, 0.45)} />
      <Card x={RX} y={560} w={980} start={L(scene, 2, 0.25)} color={C.red} size={52}>
        <span style={{ color: C.red }}>B</span>{' '}<Tex tex={'x\\text{ values: }1+(-1)=0'} size={56} />
      </Card>
      <Choices x={RX} y={700} start={() => 0} bad={[undefined, L(scene, 2, 0.25), undefined, undefined, L(scene, 0, 0.25)]} size={48} />
    </>
  );
};

// ============================================================ variant
const VarFig: React.FC<{ dots?: number[]; lines?: [number, number]; lit?: number[]; cols?: string[] }> = ({ dots, lines, lit, cols }) => (
  <Fig w={WV} kind="var" sw={9}>
    {lines && <Ln w={WV} a={[WV.lo, WV.lo]} b={[WV.hi, WV.hi]} start={lines[0]} color={BLUE} />}
    {lines && lines[1] < NEVER && <Ln w={WV} a={[WV.lo, 1 - WV.lo]} b={[1 - WV.lo, WV.lo]} start={lines[1]} color={ORG} />}
    {dots && <Dots w={WV} pts={VPTS} starts={dots} lit={lit} cols={cols} r={17} />}
  </Fig>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig dots={[0.2, 0.4, 0.6, 0.8].map((t) => L(scene, 1, t))} />
    <QCard x={RX} y={150} w={1000} size={46} variant hl={[L(scene, 0, 0.35), L(scene, 0, 0.65), L(scene, 1, 0.6)]} />
  </>
);

// ============================================================ try2
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig dots={[-999, -999, -999, -999]} />
    <QCard x={RX} y={110} w={1000} size={46} variant hl={[-999, -999, -999]} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.75)', transformOrigin: '1370px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1370} y={700} tick={TICK} />
    </div>
  </>
);

// ============================================================ variant-answer
const VAns: SceneComponent = ({ scene }) => {
  const done = L(scene, 4, 0.95);
  return (
    <>
      <VarFig dots={[-999, -999, -999, -999]} lines={[L(scene, 1, 0.1), L(scene, 3, 0.1)]} cols={[BLUE, BLUE, ORG, ORG]} />
      <TexRow x={RX} y={115} tex={'(x-y)(x+y-1)=0'} size={60} start={L(scene, 0, 0.45)} box={C.green} />
      <TexRow x={RX} y={215} tex={`${tc(BLUE, 'y=x')}:\\ x=x^2-2x`} size={56} start={L(scene, 1, 0.1)} />
      <TexRow x={RX} y={300} tex={'x^2=3x,\\quad x=0\\text{ or }3'} size={56} start={L(scene, 1, 0.55)} />
      <TexRow x={RX} y={395} tex={'0\\cdot0=0,\\quad 3\\cdot3=9'} size={56} start={L(scene, 2, 0.4)} />
      <TexRow x={RX} y={500} tex={`${tc(ORG, 'y=1-x')}:\\ 1-x=x^2-2x`} size={56} start={L(scene, 3, 0.1)} />
      <TexRow x={RX} y={585} tex={'x^2-x=1'} size={56} start={L(scene, 3, 0.6)} />
      <TexRow x={RX} y={670} tex={'xy=x(1-x)=-(x^2-x)=-1'} size={56} start={L(scene, 4, 0.2)} />
      <TexRow x={RX} y={770} tex={'0+9-1-1=7'} size={72} color={C.green} start={L(scene, 4, 0.6)} />
      <Chime at={done} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, L(scene, 0, 0.25), 20);
  return (
    <>
      <Fig>
        {f >= L(scene, 1, 0.1) && <><LM start={L(scene, 1, 0.1)} /><LN start={L(scene, 1, 0.3)} /></>}
        <Dots cols={f >= L(scene, 1, 0.5) ? [BLUE, BLUE, ORG, ORG] : []} />
      </Fig>
      <TexRow x={RX} y={150} tex={tc(PUR, 'y=x^2-4')} size={68} start={L(scene, 0, 0.1)} />
      <TexRow x={RX} y={290} tex={tc(GRN, 'x=y^2-4')} size={68} start={L(scene, 0, 0.1)} />
      {sw > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: sw }} width={1920} height={1080}>
          <path d="M1290 190 C1360 215 1360 250 1290 285" stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M1290 285 L1318 270 M1290 285 L1322 297 M1290 190 L1318 178 M1290 190 L1322 200" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
      <Chip x={1360} y={218} start={L(scene, 0, 0.3)} color={C.violet} size={44}>swap x ↔ y</Chip>
      <Chip x={RX} y={430} start={L(scene, 0, 0.55)} color={C.violet} solid size={56}>subtract → factor</Chip>
      <Chip x={RX} y={600} start={L(scene, 1, 0.55)} color={C.green} size={56}>xy, not x</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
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
  'sol1-offline': Offline,
  'sol2-line': Sol2Line,
  'sol2-mirror': Mirror,
  'sol2-bonus': Bonus,
  'traps-half': TrapsHalf,
  'traps-sign': TrapsSign,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: both parabolas thick, four big dots, light axes. No lines, no 3, no choices. */
export const Thumb: React.FC = () => {
  const W: Win = { lo: -4.6, hi: 4.0, s: 74, x0: 0, y0: 0 };
  const size = (W.hi - W.lo) * W.s;
  const d = (which: 'U' | 'C') => curveD(W, 'main', which);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think it&apos;s</span>, <span key="b" style={{ color: C.red }}>9?</span>]}>
      <svg width={size} height={size}>
        <defs><clipPath id="tc"><rect width={size} height={size} rx={24} /></clipPath></defs>
        <rect width={size} height={size} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
        <line x1={0} y1={py(W, 0)} x2={size} y2={py(W, 0)} stroke="#d6dae4" strokeWidth={4} />
        <line x1={px(W, 0)} y1={0} x2={px(W, 0)} y2={size} stroke="#d6dae4" strokeWidth={4} />
        <g clipPath="url(#tc)" fill="none" strokeLinecap="round">
          <path d={d('U')} stroke={PUR} strokeWidth={13} />
          <path d={d('C')} stroke={GRN} strokeWidth={13} />
        </g>
        {PTS.map((p, i) => <circle key={i} cx={px(W, p[0])} cy={py(W, p[1])} r={21} fill={DARK} stroke="#fff" strokeWidth={6} />)}
      </svg>
    </ThumbFrame>
  );
};
