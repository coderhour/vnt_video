import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-swap-pairs-functions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const LON = '#5b6475'; // loner arrows
const LONF = '#9aa1b0'; // loner dot fill
const GHOST = '#b8bfcc';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ringPts = (n: number, cx: number, cy: number, R: number): Pt[] =>
  range(n).map((k) => { const a = ((-90 + (360 / n) * k) * Math.PI) / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as Pt; });

// ---------- the ring diagram ----------

type Arr = { a: number; b: number; bow?: number; color?: string; p?: number; o?: number; w?: number; glow?: number; head?: boolean };
type Tok = { arr: Arr; t: number; color?: string };
type DotSt = { ring?: number; fill?: string; halo?: number; o?: number };

const geom = (P: Pt[], ar: Arr, nr: number, hs: number) => {
  const A = P[ar.a - 1];
  const B = P[ar.b - 1];
  const bow = ar.bow ?? 0.12;
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const ctrl: Pt = [(A[0] + B[0]) / 2 - dy * bow, (A[1] + B[1]) / 2 + dx * bow];
  const un = (v: Pt): Pt => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const u1 = un([ctrl[0] - A[0], ctrl[1] - A[1]]);
  const u2 = un([B[0] - ctrl[0], B[1] - ctrl[1]]);
  const S: Pt = [A[0] + u1[0] * (nr + 3), A[1] + u1[1] * (nr + 3)];
  const head = ar.head !== false;
  const tip: Pt = [B[0] - u2[0] * (nr + 3), B[1] - u2[1] * (nr + 3)];
  const base: Pt = head ? [tip[0] - u2[0] * hs, tip[1] - u2[1] * hs] : tip;
  const at = (t: number): Pt => [(1 - t) * (1 - t) * S[0] + 2 * (1 - t) * t * ctrl[0] + t * t * base[0], (1 - t) * (1 - t) * S[1] + 2 * (1 - t) * t * ctrl[1] + t * t * base[1]];
  return { path: `M ${S[0]} ${S[1]} Q ${ctrl[0]} ${ctrl[1]} ${base[0]} ${base[1]}`, base, u2, at, head };
};

type RingProps = { n?: number; cx?: number; cy?: number; R?: number; s?: number; arrows?: Arr[]; dots?: Record<number, DotSt>; tokens?: Tok[]; o?: number; names?: boolean };
const Ring: React.FC<RingProps> = ({ n = 6, cx = 520, cy = 440, R = 250, s = 1, arrows = [], dots = {}, tokens = [], o = 1, names = true }) => {
  const P = ringPts(n, cx, cy, R);
  const nr = 44 * s;
  const hs = 26 * Math.max(s, 0.45);
  const sw = 7 * Math.max(s, 0.45);
  const heads = (ar: Arr, g: ReturnType<typeof geom>, col: string, p: number) => {
    if (!g.head) return null;
    const { base: b, u2: d } = g;
    const pts = `${b[0] + d[0] * hs},${b[1] + d[1] * hs} ${b[0] - d[1] * hs * 0.55},${b[1] + d[0] * hs * 0.55} ${b[0] + d[1] * hs * 0.55},${b[1] - d[0] * hs * 0.55}`;
    return <polygon points={pts} fill={col} stroke={col} strokeWidth={2} strokeLinejoin="round" opacity={clamp01((p - 0.8) / 0.2)} />;
  };
  const gs = arrows.map((ar) => ({ ar, g: geom(P, ar, nr, hs) }));
  return (
    <g opacity={o}>
      {gs.map(({ ar, g }, i) => {
        const p = ar.p ?? 1;
        if (p <= 0) return null;
        const col = ar.color ?? LON;
        return (
          <g key={i} opacity={ar.o ?? 1}>
            {(ar.glow ?? 0) > 0 && <path d={g.path} fill="none" stroke={AMB} strokeWidth={sw * 2.8} strokeLinecap="round" opacity={0.5 * (ar.glow ?? 0)} />}
            <path d={g.path} fill="none" stroke={col} strokeWidth={sw * (ar.w ?? 1)} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {heads(ar, g, col, p)}
          </g>
        );
      })}
      {P.map((p, i) => {
        const d = dots[i + 1] ?? {};
        const filled = !!d.fill;
        return (
          <g key={i} opacity={d.o ?? 1}>
            {(d.halo ?? 0) > 0 && <circle cx={p[0]} cy={p[1]} r={nr + 20 * s} fill={C.violetSoft} stroke={VIO} strokeWidth={sw * 0.7} opacity={d.halo} />}
            <circle cx={p[0]} cy={p[1]} r={nr} fill={d.fill ?? C.card} stroke={C.muted} strokeWidth={sw * 0.7} />
            {(d.ring ?? 0) > 0 && <circle cx={p[0]} cy={p[1]} r={nr + 8 * s} fill="none" stroke={GREEN} strokeWidth={sw} opacity={d.ring} />}
            {names && (
              <text x={p[0]} y={p[1] + 2 * s} fill={filled ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56 * s} textAnchor="middle" dominantBaseline="central">
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      {tokens.map((tk, i) => {
        const g = geom(P, tk.arr, nr, hs);
        const pt = g.at(clamp01(tk.t));
        return <circle key={i} cx={pt[0]} cy={pt[1]} r={16 * Math.max(s, 0.6)} fill={tk.color ?? AMB} stroke="#fff" strokeWidth={4} />;
      })}
    </g>
  );
};

/** Example function: 1<->4, 2<->5 swap pairs, loners 3->1, 6->5. */
const EA = (over: (i: number) => Partial<Arr> = () => ({})): Arr[] =>
  [
    { a: 1, b: 4, bow: 0.16, color: VIO },
    { a: 4, b: 1, bow: 0.16, color: VIO },
    { a: 2, b: 5, bow: 0.34, color: VIO },
    { a: 5, b: 2, bow: 0.34, color: VIO },
    { a: 3, b: 1, bow: 0.08, color: LON },
    { a: 6, b: 5, bow: 0.08, color: LON },
  ].map((x, i) => ({ ...x, ...over(i) }));
/** Trap example: 1<->2 swap, 3,4,5,6 all go to 1. */
const TA = (over: (i: number) => Partial<Arr> = () => ({})): Arr[] =>
  [
    { a: 1, b: 2, bow: 0.18, color: VIO },
    { a: 2, b: 1, bow: 0.18, color: VIO },
    { a: 3, b: 1, bow: 0.08, color: LON },
    { a: 4, b: 1, bow: 0.08, color: LON },
    { a: 5, b: 1, bow: 0.08, color: LON },
    { a: 6, b: 1, bow: 0.08, color: LON },
  ].map((x, i) => ({ ...x, ...over(i) }));

/** A token walking along a chain of arrows, `per` frames per arrow. Returns the token and how many steps are done. */
const walk = (f: number, start: number, arrs: Arr[], per = 20): { tok: Tok | null; step: number } => {
  const k = Math.floor((f - start) / per);
  if (f < start || k >= arrs.length) return { tok: null, step: f < start ? 0 : arrs.length };
  return { tok: { arr: arrs[k], t: ((f - start) % per) / (per - 4) }, step: k + 1 };
};

// ---------- small helpers ----------

const vis = (f: number, start: number, end?: number) => (end === undefined ? 1 : 1 - ease(f, end, 10)) * ease(f, start, 12);

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: vis(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: vis(f, start, end) }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  if (f < start || vis(f, start, end) <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)), boxSizing: 'border-box' }} />;
};

const Letter: React.FC<{ x: number; y: number; start: number; end?: number; ch: string; color?: string }> = ({ x, y, start, end, ch, color = RED }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: o }}>
      {ch}
    </div>
  );
};

/** Slashes through a spot (a red strike for "wrong"). */
const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end, color = RED, w = 10 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (p <= 0 || o <= 0) return null;
  return (
    <Stage>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
    </Stage>
  );
};

/** Green rounded badge with a chime at its start. */
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: GREEN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

const HAND = '\\rightleftarrows';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = at(scene, 0, 0.3);
  const wrong = at(scene, 0, 0.62);
  const l2 = at(scene, 1, 0.12);
  const struck = f >= l2;
  const shake = f >= l2 + 12 && f < l2 + 30 ? Math.sin((f - l2) * 1.6) * 6 : 0;
  return (
    <>
      <Stage><Ring arrows={EA()} /></Stage>
      <div style={{ position: 'absolute', left: 1000, top: 190, whiteSpace: 'nowrap', transform: `translateX(${shake}px)` }}>
        <Tex tex={struck ? '{\\color{#ef4343}\\cancel{f}}(f(f(x))) = {\\color{#ef4343}\\cancel{f}}(x)' : 'f(f(f(x))) = f(x)'} size={84} />
      </div>
      <Tx x={1000} y={330} start={0} tex={'f(x) \\ne x'} size={84} />
      {f >= chip && (
        <div style={{ position: 'absolute', left: 1000, top: 500, background: RED, color: '#fff', borderRadius: 40, padding: '6px 54px', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, chip)})`, transformOrigin: 'left center' }}>15?</div>
      )}
      <Strike x1={985} y1={520} x2={1330} y2={640} start={wrong} color="#7a1010" w={14} />
      <Tx x={1000} y={700} start={at(scene, 1, 0.6)} tex={'\\to f(f(x)) = x\\ ?'} size={72} color={RED} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [at(scene, 4, 0.05), at(scene, 4, 0.55), at(scene, 5, 0.05), at(scene, 5, 0.55), at(scene, 6, 0.1)];
  const CH = ['15', '495', '735', '960', '975'];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1720, background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 58, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div>How many <Mark on={at(scene, 1, 0.1)}>functions <Tex tex="f" size={60} /></Mark> from <Tex tex="\{1,\dots,6\}" size={60} /> to itself satisfy</div>
        <div style={{ marginTop: 14 }}>
          <span style={{ color: VIO, fontWeight: 900 }}>Rule one: </span>
          <Mark on={at(scene, 2, 0.1)}><Tex tex="f(f(f(x))) = f(x)" size={62} /></Mark> for every <Tex tex="x" size={60} />
        </div>
        <div style={{ marginTop: 6 }}>
          <span style={{ color: VIO, fontWeight: 900 }}>Rule two: </span>
          <Mark on={at(scene, 3, 0.1)}><Tex tex="f(x) \ne x" size={62} /></Mark> for every <Tex tex="x" size={60} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 640, display: 'flex', gap: 24 }}>
        {CH.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, cs[i], 10), background: C.card, borderRadius: 20, padding: '14px 32px', fontSize: 62, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arrows = EA((i) => ({ p: ease(f, at(scene, 0, 0.08 + 0.13 * i), 16) }));
  const s2 = at(scene, 1, 0);
  const chain = [arrows[4], arrows[0], arrows[1]];
  const A1 = f >= s2 + 8 && f < s2 + 34 ? { arr: arrows[4], t: (f - s2 - 8) / 22 } : null;
  const w = walk(f, s2 + 52, chain, 22);
  const tokens: Tok[] = [A1, w.tok].filter(Boolean) as Tok[];
  const l3 = at(scene, 2, 0);
  // red self-loop on dot 6, then crossed out
  const P = ringPts(6, 520, 440, 250);
  const d6 = P[5];
  const dir: Pt = [(d6[0] - 520) / 250, (d6[1] - 440) / 250];
  const lc: Pt = [d6[0] + dir[0] * 92, d6[1] + dir[1] * 92];
  const lp = ease(f, l3 + 10, 22);
  return (
    <>
      <Stage>
        <Ring arrows={arrows} tokens={tokens} dots={{ 1: { ring: f >= s2 + 30 ? 1 : 0 } }} />
        {lp > 0 && <circle cx={lc[0]} cy={lc[1]} r={36} fill="none" stroke={RED} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lp} strokeLinecap="round" />}
      </Stage>
      <Strike x1={lc[0] - 38} y1={lc[1] - 38} x2={lc[0] + 38} y2={lc[1] + 38} start={l3 + 52} />
      <Strike x1={lc[0] + 38} y1={lc[1] - 38} x2={lc[0] - 38} y2={lc[1] + 38} start={l3 + 60} />
      <Words x={1000} y={170} start={at(scene, 0, 0.3)} size={50} w={860} color={C.muted}>every number sends one arrow</Words>
      <Tx x={1000} y={260} start={at(scene, 1, 0)} tex={'f(f(f(x))) = f(x)'} size={72} />
      <Words x={1000} y={380} start={s2 + 14} size={52} w={860} color={VIO}>1 step: 3 → 1</Words>
      <Words x={1000} y={460} start={s2 + 52} size={52} w={860} color={AMB}>{w.step >= 3 || f >= s2 + 118 ? '3 steps: 3 → 1 → 4 → 1' : `step ${Math.max(1, w.step)}`}</Words>
      <Check x={1000} y={550} start={s2 + 118}>3 steps land where 1 step lands</Check>
      <Tx x={1000} y={680} start={l3 + 4} tex={'f(x) \\ne x'} size={84} />
    </>
  );
};

const makePause = (text: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 260, width: 820, background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      <Countdown scene={scene} seconds={5} x={1380} y={480} tick={TICK} />
    </>
  );
};

const Sol1Arrows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arrows = EA((i) => ({ p: ease(f, at(scene, 0, 0.3 + 0.1 * i), 18) }));
  const tgt = [1, 4, 2, 5];
  const dots: Record<number, DotSt> = {};
  tgt.forEach((k, i) => { dots[k] = { ring: ease(f, at(scene, 1, 0.2 + 0.14 * i), 10) }; });
  return (
    <>
      <Stage><Ring arrows={arrows} dots={dots} /></Stage>
      <Words x={1000} y={200} start={at(scene, 0, 0.1)} size={52} w={860}>one arrow from each number</Words>
      <Words x={1000} y={430} start={at(scene, 1, 0.1)} size={56} w={860} color={GREEN} weight={900}>target</Words>
      <Words x={1000} y={510} start={at(scene, 1, 0.15)} size={46} w={860} color={C.muted}>an arrow lands on it</Words>
      <Words x={1000} y={600} start={at(scene, 1, 0.75)} size={46} w={860} color={C.muted}>3 and 6: no arrow lands</Words>
    </>
  );
};

const Sol1Key: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const base = EA();
  const pairGlow = (i: number) => (i < 2 ? ease(f, L(3, 0.2), 10) * (1 - ease(f, L(3, 0.5), 10) * 0.6) : i < 4 ? ease(f, L(3, 0.55), 10) * 0.8 : 0);
  const arrows = EA((i) => ({
    glow: f < L(1) ? (i === 4 ? 1 : 0) : f >= L(3) && f < L(4) ? pairGlow(i) : 0,
    o: f >= L(5) && f < L(6) ? (i >= 4 ? 1 : 0.3) : 1,
  }));
  const w2 = walk(f, L(1, 0.55), [base[0], base[1]], 26);
  const w7a = walk(f, L(6, 0.15), [base[4], base[0], base[1]], 28);
  const tokens = [w2.tok, w7a.tok].filter(Boolean) as Tok[];
  const loners = f >= L(5, 0.1) ? ease(f, L(5, 0.1), 10) : 0;
  const dots: Record<number, DotSt> = {
    1: { ring: 1, halo: f >= L(3) ? ease(f, L(3, 0.2), 10) : 0 },
    4: { ring: 1, halo: f >= L(3) ? ease(f, L(3, 0.2), 10) : 0 },
    2: { ring: 1, halo: f >= L(3) ? ease(f, L(3, 0.55), 10) : 0 },
    5: { ring: 1, halo: f >= L(3) ? ease(f, L(3, 0.55), 10) : 0 },
    3: loners > 0 ? { fill: LONF } : {},
    6: loners > 0 ? { fill: LONF } : {},
  };
  // the ghost arrow into a loner (3 -> 6), crossed out
  const ghost: Arr = { a: 3, b: 6, bow: 0, color: RED, o: 0.85 * ease(f, L(5, 0.45), 10), p: 1 };
  const endA = L(4); // rows of part one fade out when line 5 starts
  return (
    <>
      <Stage>
        <Ring arrows={[...arrows, ...(f >= L(5, 0.45) && f < L(6) ? [ghost] : [])]} dots={dots} tokens={tokens} />
      </Stage>
      <Strike x1={470} y1={400} x2={570} y2={500} start={L(5, 0.6)} end={L(6)} />
      <Strike x1={570} y1={400} x2={470} y2={500} start={L(5, 0.64)} end={L(6)} />
      {/* line 1 */}
      <Tx x={1000} y={170} start={L(0, 0.3)} end={endA} tex={'f(x) = y'} size={68} />
      <Tx x={790} y={595} start={L(0, 0.2)} end={endA} tex={'x'} size={64} color={AMB} />
      <Tx x={590} y={118} start={L(0, 0.3)} end={endA} tex={'y'} size={64} color={AMB} />
      {/* line 2 */}
      <Tx x={1000} y={275} start={L(1, 0.15)} end={endA} tex={'f(f(y)) = f(f(f(x))) = f(x) = y'} size={48} />
      <Words x={1180} y={345} start={L(1, 0.4)} end={endA} size={40} w={500} color={VIO}>↑ rule one</Words>
      {/* line 3 */}
      <Tx x={1000} y={420} start={L(2, 0.2)} end={endA} tex={'y \\to f(y) \\to y'} size={56} />
      <Tx x={1000} y={510} start={L(2, 0.6)} end={endA} tex={'f(y) \\ne y'} size={60} color={RED} />
      {/* line 4 */}
      <Tx x={1000} y={610} start={L(3, 0.25)} end={endA} tex={`y ${HAND} f(y)`} size={64} color={VIO} />
      <Words x={1330} y={618} start={L(3, 0.3)} end={endA} size={52} w={500} color={VIO} weight={900}>partners</Words>
      {/* line 5 */}
      <Words x={1000} y={190} start={L(4, 0.15)} size={60} w={880} color={VIO} weight={900}>targets come in pairs</Words>
      <Tx x={1000} y={290} start={L(4, 0.55)} tex={'2,\\ 4\\ \\text{or}\\ 6'} size={84} />
      {/* line 6 */}
      <Words x={1000} y={450} start={L(5, 0.15)} size={56} w={880} color={LON} weight={900}>loners: 3 and 6</Words>
      <Words x={1000} y={540} start={L(5, 0.5)} size={46} w={880} color={RED}>no arrow lands on a loner</Words>
      {/* line 7 */}
      <Words x={1000} y={620} start={L(6, 0.1)} size={44} w={880}>1 step → a partner</Words>
      <Words x={1000} y={676} start={L(6, 0.5)} size={44} w={880} color={VIO}>2 more steps → swap back</Words>
      <Check x={1000} y={742} start={L(6, 0.8)}>lands on 1 again</Check>
    </>
  );
};

// ---- sol1-list: three case columns ----
const COLX = [40, 660, 1280];
const CW = 600;
const CY0 = 112;
const CH0 = 740;

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ringY = 335;
  const rr = 105;
  const sc = 0.85;
  const cx = [COLX[0] + 380, COLX[1] + 380, COLX[2] + CW / 2];
  const IX = COLX.map((x) => x + 30); // text left edge per column
  const ROW = [490, 620, 695, 775];
  // the sum banner covers the rings at the end
  const ringO = 1 - ease(f, L(10, 0.25), 10);
  // column 1: pair 1<->2, loners 3-6; loner 6's two choices as ghost arrows
  const c1Pair: Arr[] = [
    { a: 1, b: 2, bow: 0.25, color: VIO, p: ease(f, L(1, 0.5), 14) },
    { a: 2, b: 1, bow: 0.25, color: VIO, p: ease(f, L(1, 0.5), 14) },
  ];
  const ghostO = ease(f, L(2, 0.15), 12);
  const c1Ghost: Arr[] = f >= L(2, 0.15) ? [1, 2].map((t) => ({ a: 4, b: t, bow: 0, color: LON, w: 0.7, o: ghostO })) : [];
  const c1Dots: Record<number, DotSt> = {};
  [1, 2].forEach((k) => { c1Dots[k] = { ring: ease(f, L(1, 0.3), 10) }; });
  [3, 4, 5, 6].forEach((k) => { c1Dots[k] = { fill: LONF, o: ease(f, L(1, 0.3), 10) * 0.75 + 0.25 }; });
  // column 2: targets 1-4, loners 5, 6
  const c2On = ease(f, L(4, 0.1), 12);
  const c2Dots: Record<number, DotSt> = {};
  [1, 2, 3, 4].forEach((k) => { c2Dots[k] = { ring: c2On }; });
  [5, 6].forEach((k) => { c2Dots[k] = { fill: LONF, o: c2On * 0.75 + 0.25 }; });
  // column 3: all paired. 1 picks (5 ways), 3 picks (3 ways), 5-6 (1 way)
  const s9 = L(8, 0);
  const fr8 = scene.lines[8].frames;
  const stage = f < s9 + 0.32 * fr8 ? 0 : f < s9 + 0.62 * fr8 ? 1 : 2;
  const gh1: Arr[] = f >= s9 + 8 && stage === 0 ? [2, 3, 4, 5, 6].map((t) => ({ a: 1, b: t, bow: 0, color: GHOST, w: 0.7, head: false })) : [];
  const gh2: Arr[] = stage === 1 ? [4, 5, 6].map((t) => ({ a: 3, b: t, bow: 0, color: GHOST, w: 0.7, head: false })) : [];
  const keep: Arr[] = [];
  if (stage >= 1 || f >= L(9)) keep.push({ a: 1, b: 2, bow: 0, color: VIO, head: false, w: 1.1 });
  if (stage >= 2 || f >= L(9)) keep.push({ a: 3, b: 4, bow: 0, color: VIO, head: false, w: 1.1 }, { a: 5, b: 6, bow: 0, color: VIO, head: false, w: 1.1 });
  const c3Dots: Record<number, DotSt> = {};
  range(6).forEach((k) => { c3Dots[k + 1] = { ring: ease(f, L(8, 0.05), 10) }; });
  const hdr = (i: number, t: string) => <Words x={IX[i]} y={CY0 + 6} start={L(0, 0.1 + 0.3 * i)} size={50} w={CW - 60} color={VIO} weight={900}>{t}</Words>;
  const sumOn = L(10, 0.25);
  return (
    <>
      {[0, 1, 2].map((i) => <Card key={i} x={COLX[i]} y={CY0} w={CW} h={CH0} start={L(0, 0.05 + 0.3 * i)} />)}
      {hdr(0, '2 targets')}
      {hdr(1, '4 targets')}
      {hdr(2, '6 targets')}
      <Stage>
        {f >= L(1, 0.1) && <Ring cx={cx[0]} cy={ringY} R={rr} s={sc} o={ringO} arrows={[...c1Pair, ...c1Ghost]} dots={c1Dots} />}
        {f >= L(4, 0.05) && <Ring cx={cx[1]} cy={ringY} R={rr} s={sc} o={ringO} dots={c2Dots} />}
        {f >= L(8, 0) && <Ring cx={cx[2]} cy={ringY} R={rr} s={sc} o={ringO} arrows={[...keep, ...gh1, ...gh2]} dots={c3Dots} />}
      </Stage>
      {/* column 1 */}
      <Words x={IX[0]} y={360} start={L(2, 0.15)} end={sumOn} size={48} w={220} color={LON} weight={900}>×2 each</Words>
      <Tx x={IX[0]} y={ROW[0]} start={L(1, 0.45)} tex={'\\dbinom{6}{2} = 6\\cdot5/2 = 15'} size={48} />
      <Words x={IX[0]} y={ROW[1]} start={L(1, 0.8)} size={48} w={540} color={VIO}>swap: 1 way</Words>
      <Tx x={IX[0]} y={ROW[2]} start={L(2, 0.6)} tex={'2^4 = 16'} size={52} />
      <Tx x={IX[0]} y={ROW[3]} start={L(3, 0.3)} tex={'15 \\times 16 = 240'} size={54} color={GREEN} />
      {/* column 2 */}
      <Tx x={IX[1]} y={ROW[0]} start={L(4, 0.2)} tex={'\\dbinom{6}{4} = \\dbinom{6}{2} = 15'} size={48} />
      {['\\{12,34\\}', '\\{13,24\\}', '\\{14,23\\}'].map((t, i) => <Tx key={t} x={IX[1]} y={205 + 85 * i} start={L(5, 0.35 + 0.15 * i)} end={sumOn} tex={t} size={48} color={VIO} />)}
      <Words x={IX[1]} y={ROW[1]} start={L(5, 0.75)} size={48} w={540} color={VIO}>3 pairings: ×3</Words>
      <Tx x={IX[1]} y={ROW[2]} start={L(6, 0.25)} tex={'4 \\times 4 = 16'} size={52} />
      <Tx x={IX[1]} y={ROW[3]} start={L(7, 0.4)} tex={'15 \\times 3 \\times 16 = 720'} size={50} color={GREEN} />
      {/* column 3 */}
      <Words x={IX[2]} y={ROW[0]} start={L(8, 0.1)} size={48} w={540}>1 picks: 5 ways</Words>
      <Words x={IX[2]} y={ROW[0] + 75} start={s9 + 0.32 * fr8} size={48} w={540}>3 picks: 3 ways</Words>
      <Words x={IX[2]} y={ROW[0] + 150} start={s9 + 0.62 * fr8} size={48} w={540}>5 and 6: 1 way</Words>
      <Tx x={IX[2]} y={ROW[3]} start={L(9, 0.3)} tex={'5 \\times 3 \\times 1 = 15'} size={54} color={GREEN} />
      {/* the sum, on a banner over the rings */}
      <Card x={200} y={170} w={1520} h={310} start={sumOn} border={GREEN} />
      {f >= sumOn && (
        <div style={{ position: 'absolute', left: 280, top: 270, whiteSpace: 'nowrap', ...fadeUp(f, sumOn, 12) }}>
          <Tex tex={f >= L(11, 0.15) ? '240 + 720 + 15 = 975' : '240 + 720 + 15'} size={72} color={f >= L(11, 0.15) ? GREEN : C.ink} />
        </div>
      )}
      <Badge x={1260} y={270} start={L(11, 1.0)}>E: 975</Badge>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chord = (a: number, b: number, start: number): Arr => ({ a, b, bow: 0, color: VIO, head: false, w: 1.3, p: ease(f, start, 14) });
  const chords: Arr[] = [chord(1, 2, L(0, 0.55))];
  if (f >= L(2, 0.1)) chords.push(chord(3, 4, L(2, 0.55)));
  if (f >= L(5, 0.05)) chords.push(chord(5, 6, L(5, 0.1)));
  const X = 880;
  const rowY = [250, 330, 410];
  const colx = [X + 20, X + 270, X + 470, X + 750];
  const hdrs = ['handshakes', 'ways', 'loners', 'total'];
  const rowO = [L(1, 0.15), L(4, 0.55), L(5, 0.25)];
  const cells = [
    ['1', '15', '2^4 = 16', '240'],
    ['2', '45', '4^2 = 16', '720'],
    ['3', '15', '1', '15'],
  ];
  const cellT = [[0, 0.15, 0.4, 0.75], [0, 0.1, 0.4, 0.8], [0, 0.1, 0.5, 0.8]];
  return (
    <>
      <Stage><Ring cx={420} cy={440} R={215} s={0.9} arrows={chords} /></Stage>
      <Card x={X - 20} y={150} w={1000} h={350} start={L(0, 0.3)} />
      {hdrs.map((h, i) => <Words key={h} x={colx[i]} y={170} start={L(0, 0.35)} size={38} w={300} color={C.muted}>{h}</Words>)}
      {cells.map((r, ri) => r.map((c, ci) => (
        ci === 1 && ri === 1 ? null : <Tx key={`${ri}${ci}`} x={colx[ci]} y={rowY[ri] - 10} start={rowO[ri] + Math.round(cellT[ri][ci] * 40)} tex={c} size={52} color={ci === 3 ? GREEN : C.ink} />
      )))}
      <Tx x={colx[1]} y={rowY[1] - 10} start={L(4, 0.55)} tex={'45'} size={52} />
      {/* working under the table */}
      <Words x={X} y={555} start={L(2, 0.35)} end={L(4, 0.5)} size={40} w={300} color={C.muted}>1st: 15 · 2nd: 6</Words>
      <Tx x={X + 330} y={548} start={L(2, 0.6)} end={L(4, 0.5)} tex={'15 \\times 6 = 90'} size={56} />
      <Words x={X} y={625} start={L(3, 0.1)} end={L(4, 0.5)} size={42} w={420} color={RED}>12 then 34</Words>
      <Words x={X} y={675} start={L(3, 0.25)} end={L(4, 0.5)} size={42} w={420} color={RED}>34 then 12</Words>
      <Words x={X + 330} y={650} start={L(3, 0.3)} end={L(4, 0.5)} size={40} w={500} color={RED}>same set, counted twice</Words>
      <Tx x={X} y={735} start={L(3, 0.55)} end={L(4, 0.5)} tex={'90 \\div 2 = 45'} size={60} color={VIO} />
      <Tx x={X} y={550} start={L(4, 0.2)} tex={'45 = 15 \\times 3'} size={60} color={VIO} />
      <Tx x={X} y={660} start={L(5, 0.55)} tex={'240 + 720 + 15 = 975'} size={64} color={GREEN} />
      <Pill x={X} y={770} color={VIO} style={{ ...fadeUp(f, L(6, 0.2)), fontSize: 38 }}>double-check the pairing step</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pairedAll: Arr[] = [[1, 2, 0.2], [3, 4, 0.2], [5, 6, 0.2]].flatMap(([a, b, bow]) => [{ a, b, bow, color: VIO } as Arr, { a: b, b: a, bow, color: VIO } as Arr]);
  const trap = TA((i) => ({ p: ease(f, L(3, 0.1 + 0.1 * i), 16) }));
  const chain = [trap[4 - 2], trap[0], trap[1]]; // 3->1, 1->2, 2->1 (indices 2, 0, 1)
  const t0 = L(4, 0.04);
  const w = walk(f, t0, [trap[2], trap[0], trap[1]], 30);
  void chain;
  const ringIn = f >= L(2, 0.0) && f < L(3, 0);
  const ringTrap = f >= L(3, 0) && f < L(5, 0);
  return (
    <>
      {/* left ring: all paired, then the trap example */}
      <Stage>
        {ringIn && <Ring arrows={pairedAll.map((a) => ({ ...a, p: ease(f, L(2, 0.3), 16) }))} o={ease(f, L(2, 0.0), 10)} />}
        {ringTrap && <Ring arrows={trap} tokens={w.tok ? [w.tok] : []} dots={{ 1: { ring: f >= L(3, 0.5) ? 1 : 0 }, 2: { ring: f >= L(3, 0.5) ? 1 : 0 } }} />}
      </Stage>
      {/* card A */}
      <Card x={960} y={150} w={920} h={600} start={L(0, 0.3)} end={L(5, 0)} border={RED} />
      <Letter x={1020} y={210} start={L(0, 0.35)} end={L(5, 0)} ch="A" />
      <Words x={1090} y={185} start={L(0, 0.4)} end={L(5, 0)} size={56} w={300} color={RED} weight={900}>15</Words>
      <Tx x={1000} y={280} start={L(1, 0.3)} end={L(3, 0)} tex={'{\\color{#ef4343}\\cancel{f}}(f(f(x))) = {\\color{#ef4343}\\cancel{f}}(x)'} size={52} />
      <Tx x={1000} y={380} start={L(1, 0.65)} end={L(3, 0)} tex={'f(f(x)) = x'} size={72} />
      <Words x={1000} y={500} start={L(2, 0.15)} end={L(3, 0)} size={50} w={860} color={VIO}>everyone in pairs</Words>
      <Words x={1000} y={580} start={L(2, 0.45)} end={L(3, 0)} size={48} w={860} color={RED}>only the 6-target case: 15</Words>
      {/* line 4 (trap example) */}
      <Words x={1000} y={290} start={L(3, 0.2)} end={L(5, 0)} size={50} w={860} color={VIO}>1 ⇄ 2</Words>
      <Words x={1000} y={370} start={L(3, 0.45)} end={L(5, 0)} size={50} w={860} color={LON}>3, 4, 5, 6 → 1</Words>
      <Tx x={1000} y={470} start={L(4, 0.38)} end={L(5, 0)} tex={'f(f(3)) = 2 \\ne 3'} size={64} color={RED} />
      <Tx x={1000} y={570} start={L(4, 0.72)} end={L(5, 0)} tex={'f(f(f(3))) = 1 = f(3)'} size={60} color={GREEN} />
      <div style={{ opacity: 1 - ease(f, L(5, 0), 10) }}><Check x={1000} y={665} start={L(4, 0.85)}>rule one still holds</Check></div>
      {/* B, C, D */}
      <Card x={100} y={150} w={1720} h={290} start={L(5, 0.05)} border={RED} />
      <Letter x={170} y={215} start={L(5, 0.1)} ch="B" />
      <Tx x={260} y={170} start={L(5, 0.15)} tex={'240 + 15 \\cdot {\\color{#ef4343}1} \\cdot 16 + 15'} size={56} />
      <Tx x={260} y={265} start={L(5, 0.55)} tex={'= 240 + 240 + 15 = 495'} size={62} />
      <Words x={1180} y={185} start={L(5, 0.35)} size={44} w={620} color={RED}>the 1 should be 3</Words>
      <Card x={100} y={470} w={1720} h={150} start={L(6, 0.05)} border={RED} />
      <Letter x={170} y={545} start={L(6, 0.1)} ch="C" />
      <Tx x={260} y={505} start={L(6, 0.2)} tex={'720 + 15 = 735'} size={62} />
      <div style={{ position: 'absolute', left: 1130, top: 510, border: `5px dashed ${RED}`, borderRadius: 20, padding: '4px 26px', fontSize: 46, fontWeight: 800, color: RED, opacity: 0.6 * ease(f, L(6, 0.5), 12) }}>missing: 240</div>
      <Card x={100} y={650} w={1720} h={150} start={L(7, 0.05)} border={RED} />
      <Letter x={170} y={725} start={L(7, 0.1)} ch="D" />
      <Tx x={260} y={685} start={L(7, 0.2)} tex={'240 + 720 = 960'} size={62} />
      <div style={{ position: 'absolute', left: 1130, top: 690, border: `5px dashed ${RED}`, borderRadius: 20, padding: '4px 26px', fontSize: 46, fontWeight: 800, color: RED, opacity: 0.6 * ease(f, L(7, 0.5), 12) }}>missing: 15</div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Ring n={5} cx={430} cy={470} R={235} o={ease(f, 4, 12)} /></Stage>
      <Tx x={850} y={250} start={at(scene, 0, 0.25)} tex={'f:\\{1,2,3,4,5\\}\\to\\{1,2,3,4,5\\}'} size={58} />
      <Tx x={850} y={370} start={at(scene, 0, 0.5)} tex={'f(f(f(x))) = f(x)'} size={64} />
      <Tx x={850} y={470} start={at(scene, 0, 0.6)} tex={'f(x) \\ne x'} size={64} />
      <Words x={850} y={600} start={at(scene, 0, 0.8)} size={58} w={900} color={GREEN} weight={900}>How many functions?</Words>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const one = f < L(1, 0);
  // picture: 2 targets (1<->2), loners 3, 4, 5 ; then 4 targets, loner 5
  const a1: Arr[] = [
    { a: 1, b: 2, bow: 0.25, color: VIO }, { a: 2, b: 1, bow: 0.25, color: VIO },
    { a: 3, b: 1, bow: 0.05, color: LON }, { a: 4, b: 2, bow: 0.05, color: LON }, { a: 5, b: 1, bow: 0.05, color: LON },
  ].map((a, i) => ({ ...a, p: ease(f, L(0, 0.3 + 0.08 * i), 14) }));
  const a2: Arr[] = [
    { a: 1, b: 2, bow: 0.25, color: VIO }, { a: 2, b: 1, bow: 0.25, color: VIO },
    { a: 3, b: 4, bow: 0.25, color: VIO }, { a: 4, b: 3, bow: 0.25, color: VIO },
    { a: 5, b: 1, bow: 0.05, color: LON },
  ].map((a, i) => ({ ...a, p: ease(f, L(1, 0.3 + 0.08 * i), 14) }));
  const d1: Record<number, DotSt> = { 1: { ring: 1 }, 2: { ring: 1 }, 3: { fill: LONF }, 4: { fill: LONF }, 5: { fill: LONF } };
  const d2: Record<number, DotSt> = { 1: { ring: 1 }, 2: { ring: 1 }, 3: { ring: 1 }, 4: { ring: 1 }, 5: { fill: LONF } };
  return (
    <>
      <Stage><Ring n={5} cx={430} cy={470} R={235} arrows={one ? a1 : a2} dots={one ? d1 : d2} /></Stage>
      <Words x={850} y={170} start={L(0, 0.05)} size={50} w={1000} color={C.muted}>5 is odd: always a loner</Words>
      <Tx x={850} y={260} start={L(0, 0.45)} tex={'\\binom{5}{2} \\cdot 1 \\cdot 2^3 = 10 \\times 8 = 80'} size={54} />
      <Tx x={850} y={400} start={L(1, 0.35)} tex={'\\binom{5}{4} \\cdot 3 \\cdot 4 = 5 \\times 3 \\times 4 = 60'} size={54} />
      <Tx x={850} y={560} start={L(2, 0.15)} tex={'80 + 60 = 140'} size={78} color={GREEN} />
      <Badge x={850} y={690} start={L(2, 1.0)}>140</Badge>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 7);
  const g = ease(f, 6, 14);
  const arrows = EA();
  const halo = (k: number) => ({ ring: 1, halo: g * (0.55 + 0.45 * pulse) } as DotSt);
  return (
    <>
      <Stage><Ring arrows={arrows} dots={{ 1: halo(1), 4: halo(4), 2: halo(2), 5: halo(5), 3: { fill: LONF }, 6: { fill: LONF } }} /></Stage>
      <Card x={960} y={130} w={920} h={330} start={4} border={VIO} />
      <Tx x={1000} y={150} start={at(scene, 0, 0.1)} tex={'3 \\text{ steps} = 1 \\text{ step}'} size={68} />
      <Tx x={1000} y={255} start={at(scene, 0, 0.6)} tex={'\\text{no self-arrows: } f(x) \\ne x'} size={60} color={RED} />
      <Tx x={1000} y={370} start={at(scene, 1, 0.1)} tex={`\\Rightarrow\\ \\text{targets swap } ${HAND}`} size={60} color={VIO} />
      <Card x={960} y={540} w={920} h={230} start={at(scene, 2, 0.1)} border={GREEN} />
      <Words x={1000} y={565} start={at(scene, 2, 0.2)} size={52} w={860}>pair the targets,</Words>
      <Words x={1000} y={645} start={at(scene, 2, 0.5)} size={52} w={860} color={LON}>loners point at any target</Words>
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<>How many functions <Tex tex="f" size={56} /> on <Tex tex="\{1,\dots,6\}" size={56} /> have <Tex tex="f(f(f(x))) = f(x)" size={56} /> and <Tex tex="f(x) \ne x" size={56} />?</>),
  'sol1-arrows': Sol1Arrows,
  'sol1-key': Sol1Key,
  'sol1-list': Sol1List,
  'sol2-handshakes': Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(<>Same two rules on <Tex tex="\{1,\dots,5\}" size={56} />: how many functions?</>),
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the 6-dot ring with the example arrows and the rule. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <>It&apos;s <span style={{ color: RED }}>15</span>?</>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <svg viewBox="0 0 680 560" style={{ width: '100%', height: 440 }}>
        <Ring cx={340} cy={280} R={205} s={0.88} arrows={EA()} />
      </svg>
      <div style={{ whiteSpace: "nowrap" }}><Tex tex="f(f(f(x)))=f(x)" size={66} /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
