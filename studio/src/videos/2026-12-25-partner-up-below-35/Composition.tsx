import { Audio, interpolate, interpolateColors, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { AbsoluteFill } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-partner-up-below-35';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------------------------------------------------------------- numbers (computed, never typed twice)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const U = range(34).map((i) => i + 1).filter((n) => gcd(n, 35) === 1);
const TOP = [1, 2, 3, 4, 6, 8, 9, 11, 12, 13, 16, 17];
const BOT = [34, 33, 32, 31, 29, 27, 26, 24, 23, 22, 19, 18];
if (U.length !== 24 || TOP.some((t, c) => t + BOT[c] !== 35)) throw new Error('board data');

const TEAL = C.primary, PUR = C.violet, GREYC = '#9aa1b2', RED = C.red, GRN = C.green, INK = C.ink;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const col = (c: string) => `\\color{${c}}`;

// ---------------------------------------------------------------- small pieces
/** Maths, centred on (x, y) (or left-aligned at x), fades in at a and out at b. */
const Tx: React.FC<{ x: number; y: number; a: number; b?: number; s?: number; c?: string; tex: string; left?: boolean }> = ({ x, y, a, b, s = 56, c = INK, tex, left }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? 0 : '-50%'}, calc(-50% + ${(1 - o) * 10}px))`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={s} color={c} />
    </div>
  );
};
const Lb: React.FC<{ x: number; y: number; a: number; b?: number; s?: number; c?: string; w?: number; left?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, a, b, s = 48, c = INK, w, left, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${left ? 0 : '-50%'}, calc(-50% + ${(1 - o) * 10}px))`, opacity: o, whiteSpace: w ? 'normal' : 'nowrap', textAlign: left ? 'left' : 'center', fontSize: s, fontWeight: weight, color: c, lineHeight: 1.2 }}>
      {children}
    </div>
  );
};
const Pl: React.FC<{ x: number; y: number; a: number; b?: number; c: string; s?: number; children: React.ReactNode }> = ({ x, y, a, b, c, s = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.min(1.1, pop(f, a))})`, opacity: o, whiteSpace: 'nowrap', background: c, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: s, fontWeight: 900 }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; a: number; b?: number; c?: string; s?: number; w?: number; children: React.ReactNode }> = ({ x, y, a, b, c = INK, s = 52, w, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%,-50%) translateY(${(1 - o) * 14}px)`, opacity: o, whiteSpace: w ? 'normal' : 'nowrap', textAlign: 'center', background: '#fff', border: `5px solid ${c}`, color: c, borderRadius: 26, padding: '14px 36px', fontSize: s, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Mk: React.FC<{ kind: 'ok' | 'bad'; x: number; y: number; a: number; b?: number; s?: number }> = ({ kind, x, y, a, b, s = 64 }) => {
  const f = useCurrentFrame();
  const p = pop(f, a);
  if (f < a || (b !== undefined && f > b)) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, transform: `scale(${p})` }}>
      <circle cx={32} cy={32} r={32} fill={kind === 'ok' ? GRN : RED} />
      {kind === 'ok' ? <path d="M17 33 L28 44 L47 21" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------------------------------------------------------------- tiles
type TS = { g?: number; teal?: number; pur?: number; lift?: number; op?: number };
const Tile: React.FC<{ x: number; y: number; n: number | string; w?: number; h?: number; fs?: number; st?: TS }> = ({ x, y, n, w = 112, h = 96, fs = 56, st = {} }) => {
  const { g = 0, teal = 0, pur = 0, lift = 0, op = 1 } = st;
  let bg = '#ffffff', bd = '#d4d9e6', tc = INK;
  const mix = (k: number, b2: string, d2: string, t2: string) => { bg = interpolateColors(k, [0, 1], [bg, b2]); bd = interpolateColors(k, [0, 1], [bd, d2]); tc = interpolateColors(k, [0, 1], [tc, t2]); };
  mix(teal, '#d9f6ea', TEAL, '#08865a');
  mix(pur, '#e7e2ff', PUR, '#5b3fe0');
  mix(g, '#eceef4', '#dde1ea', '#b3b9c8');
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 - lift, width: w, height: h, opacity: op, boxSizing: 'border-box', background: bg, border: `4px solid ${bd}`, borderRadius: 20, color: tc, fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: lift ? '0 10px 20px rgba(30,40,80,0.14)' : '0 3px 8px rgba(30,40,80,0.06)' }}>
      {n}
      {g > 0.05 && <div style={{ position: 'absolute', left: 8, right: 8, top: h / 2 - 2, height: 4, borderRadius: 2, background: '#aab0bf', opacity: g, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

// ---------------------------------------------------------------- Fig A: the mirror board
const bpos = (n: number) => {
  const c = TOP.indexOf(n);
  return c >= 0 ? { x: 245 + 130 * c, y: 270, c, row: 0 } : { x: 245 + 130 * BOT.indexOf(n), y: 400, c: BOT.indexOf(n), row: 1 };
};
type Mv = { t0: number; t1: number; x: number; y: number };
const Board: React.FC<{
  pre?: number[]; pairs?: [number, number, number][]; hl?: Record<number, [number, number]>; pur?: Record<number, number>;
  gaps?: number; gapsEnd?: number; keepEnd?: number; op?: number; dim?: number; mv?: Record<number, Mv>; show?: number;
}> = ({ pre = [], pairs = [], hl = {}, pur = {}, gaps, gapsEnd = 1e9, keepEnd, op = 1, dim, mv = {}, show = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op * ease(f, show, 10) }}>
      {[...TOP, ...BOT].map((n) => {
        const p = bpos(n);
        const st: TS = {};
        if (pre.includes(n)) st.g = 1;
        for (const [a, b, t] of pairs) if (n === a || n === b) { st.teal = Math.max(st.teal ?? 0, ease(f, t, 8) * (1 - ease(f, t + 30, 10))); st.g = ease(f, t + 30, 12); st.lift = 14 * ease(f, t, 8) * (1 - ease(f, t + 30, 10)); }
        if (hl[n]) st.teal = Math.max(st.teal ?? 0, win(f, hl[n][0], hl[n][1]));
        if (pur[n] !== undefined) st.pur = ease(f, pur[n], 12);
        if (dim !== undefined && pur[n] === undefined) st.op = 1 - 0.7 * ease(f, dim, 14);
        let { x, y } = p;
        const m = mv[n];
        if (m) { const k = ease(f, m.t0, m.t1 - m.t0); x = p.x + (m.x - p.x) * k; y = p.y + (m.y - p.y) * k; }
        return <Tile key={n} x={x} y={y} n={n} st={st} />;
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {gaps !== undefined && TOP.map((_, c) => {
          const x = 245 + 130 * c;
          const kept = keepEnd !== undefined && (c === 1 || c === 11); // the 2/33 and 17/18 columns
          const o = win(f, gaps + c * 2, kept ? keepEnd : gapsEnd);
          const big = kept ? 1 + 0.5 * ease(f, gapsEnd, 10) : 1;
          return o > 0 ? (
            <g key={c} opacity={o} transform={`translate(${x} 335) scale(${big}) translate(${-x} -335)`} stroke={PUR} strokeWidth={5} strokeLinecap="round" fill="none">
              <path d={`M${x} 324 L${x} 346 M${x - 7} 331 L${x} 323 L${x + 7} 331 M${x - 7} 339 L${x} 347 L${x + 7} 339`} />
            </g>
          ) : null;
        })}
      </svg>
    </div>
  );
};

/** The pair list under the board: originals at y=720, mirrors at y=800. */
const PairList: React.FC<{ orig: [number, number, number][]; mir?: [number, number, number][]; op?: number }> = ({ orig, mir = [], op = 1 }) => {
  const f = useCurrentFrame();
  const one = (a: number, b: number, t: number, i: number, y: number, c: string, k: string) => {
    const o = ease(f, t, 10);
    return o > 0 ? (
      <div key={k} style={{ position: 'absolute', left: 280 + 340 * i, top: y, transform: `translate(-50%, calc(-50% - ${(1 - o) * 30}px))`, opacity: o * op }}>
        <Tex tex={`${a} \\cdot ${b}`} size={56} color={c} />
      </div>
    ) : null;
  };
  return <>{orig.map(([a, b, t], i) => one(a, b, t, i, 720, TEAL, `o${i}`))}{mir.map(([a, b, t], i) => one(a, b, t, i, 800, TEAL, `m${i}`))}</>;
};
const ORIG: [number, number][] = [[2, 18], [3, 12], [4, 9], [8, 22], [11, 16]];
const MIRR: [number, number][] = [[33, 17], [32, 23], [31, 26], [27, 13], [24, 19]];
const FOUND = ORIG.flat();

// ---------------------------------------------------------------- question card + choices
const CHOICES = [1, 6, 24, 29, 34];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; fs?: number; ok?: number; okT?: number; bad?: number; badT?: number; dim?: number[] }> = ({ x, y, start, fs = 48, ok, okT = 1e9, bad, badT = 1e9, dim = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((v, i) => {
        const o = ease(f, start(i), 10);
        const isOk = ok === i && f >= okT, isBad = bad === i && f >= badT;
        const bc = isOk ? GRN : isBad ? RED : '#d4d9e6';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (fs * 3.9), top: y, width: fs * 3.5, textAlign: 'center', boxSizing: 'border-box', opacity: o * (dim.includes(i) ? 0.35 : 1), transform: `translateY(${(1 - o) * 20}px)`, background: isOk ? '#dcf7e6' : isBad ? '#fde4e4' : '#fff', border: `5px solid ${bc}`, borderRadius: 20, padding: '8px 0', fontSize: fs, fontWeight: 900, color: INK }}>
            <span style={{ color: C.muted, fontSize: fs * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
            {isOk && <Mk kind="ok" x={fs * 3.5} y={0} a={okT} s={fs * 1.1} />}
            {isBad && <Mk kind="bad" x={fs * 3.5} y={0} a={badT} s={fs * 1.1} />}
          </div>
        );
      })}
    </>
  );
};
const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; s?: number; variant?: boolean; ask?: boolean }> = ({ scene, hl = true, x = 120, y = 120, w = 1680, s = 48, variant, ask = true }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const n = variant ? '18' : '35';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 36px', fontSize: s, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Multiply together all the positive integers <Hl on={h(0, 0.45)}>less than {n}</Hl> that <Hl on={h(0, 0.8)}>share no common factor with {n} other than 1</Hl>.
      {ask && <>{' '}What is the <Hl on={h(1, 0.5)}>remainder</Hl> when this <Hl on={h(1, 0.3)}>product</Hl> is divided by <Hl on={h(1, 0.8)}>{n}</Hl>?</>}
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const GIANT = '455416414518031284569112576';
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = (i: number) => 130 + 146 * i;
  const pa = L(scene, 0, 0.4), p1 = L(scene, 1, 0);
  return (
    <>
      {U.map((n, k) => {
        const i = k % 12, y = k < 12 ? 170 : 300;
        return (
          <div key={n}>
            <Tile x={xs(i)} y={y} n={n} w={100} h={88} fs={52} />
            {(k !== 23) && <Lb x={xs(i) + 73} y={y} a={-99} s={52} c={C.muted}>×</Lb>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', fontSize: 64, fontWeight: 900, letterSpacing: 2, color: PUR, opacity: ease(f, pa, 12), transform: `translateY(${(1 - ease(f, pa, 12)) * -50}px)` }}>{GIANT}</div>
      <Lb x={960} y={620} a={p1} s={84} c={INK}><span style={{ color: PUR }}>÷ 35</span> → remainder <span style={{ color: RED }}>?</span></Lb>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={150} y={470} start={(i) => L(scene, 2, 0.45 + i * 0.1)} />
  </>
);

const Strip: React.FC<{ nums: number[]; per: number; y0: number; g: (n: number) => number; keep?: (n: number) => number; w?: number }> = ({ nums, per, y0, g, keep, w = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, k) => (
        <Tile key={n} x={150 + w * (k % per)} y={y0 + 110 * Math.floor(k / per)} n={n} w={w - 12} h={84} fs={48} st={{ g: ease(f, g(n), 10), pur: keep ? ease(f, keep(n), 12) : 0 }} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = range(34).map((i) => i + 1);
  const g = (n: number) => (n % 5 === 0 ? L(scene, 0, 0.32 + (n / 5) * 0.025) : n % 7 === 0 ? L(scene, 0, 0.62 + (n / 7) * 0.04) : 1e9);
  return (
    <>
      <Strip nums={all} per={17} y0={190} g={g} />
      <Tx x={960} y={430} a={L(scene, 0, 0)} s={72} tex="35 = 5 \times 7" />
      <Tx x={960} y={540} a={L(scene, 1, 0.05)} s={72} tex="34 - 6 - 4 = 24" />
      <Pl x={960} y={660} a={L(scene, 2, 0.05)} c={TEAL} s={54}>just the remainder</Pl>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#b3b9c8', opacity: ease(f, L(scene, 2, 0.3), 12) }}>{GIANT}</div>
    </>
  );
};

const Try: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={150} w={1150} s={44} variant={variant} />
    {!variant && <ChoiceRow x={90} y={470} start={() => -99} fs={44} />}
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <Try scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Try scene={scene} variant />;

const S1Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.05), t3 = L(scene, 3, 0.3);
  const slide = ease(f, t2 + 20, 24);
  const g = ease(f, t3, 14);
  return (
    <>
      <Tile x={760} y={190} n={2} st={{ teal: win(f, L(scene, 0, 0.2)), g }} />
      <Tile x={1160} y={190} n={18} st={{ teal: win(f, L(scene, 0, 0.45)), g }} />
      <Tx x={960} y={190} a={L(scene, 0, 0.1)} s={64} tex="\times" c={C.muted} />
      <Tx x={960} y={310} a={L(scene, 0, 0.3)} s={72} tex={`2 \\times 18 = 36 = 35 + ${col(TEAL)}1`} />
      <Tx x={960} y={430} a={t1} s={60} tex="36m = 35m + m" />
      <div style={{ position: 'absolute', left: 260, top: 500, width: 1100, height: 100, background: C.blue, borderRadius: 18, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t1 + 10, 10) * (1 - slide), transform: `translateX(${slide * 700}px)` }}>35 × m</div>
      <div style={{ position: 'absolute', left: 1380, top: 500, width: 200, height: 100, background: TEAL, borderRadius: 18, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t1 + 20, 10), transform: `translateX(${-slide * 560}px)` }}>m</div>
      <Lb x={810} y={650} a={t2} b={t2 + 50} s={48} c={C.blue}>divides evenly</Lb>
      <Lb x={1050} y={650} a={t2 + 40} s={48} c="#08865a">same remainder</Lb>
      <Card x={960} y={760} a={t3} s={54} c={TEAL}>partners: product leaves 1</Card>
    </>
  );
};

const S1Hunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lad = [36, 71, 106, 141, 176];
  const lt = [0.02, 0.3, 0.5, 0.68, 0.86].map((t) => L(scene, 1, t));
  const pairs: [number, number, number][] = [[3, 12, L(scene, 0, 0.5)], [4, 9, L(scene, 0, 0.82)], [8, 22, L(scene, 3, 0.12)], [11, 16, L(scene, 3, 0.45)]];
  const out = L(scene, 3, 0);
  return (
    <>
      <Board pre={[2, 18]} pairs={pairs} />
      <PairList orig={[[2, 18, -99], [3, 12, pairs[0][2]], [4, 9, pairs[1][2]], [8, 22, pairs[2][2]], [11, 16, pairs[3][2]]]} />
      <Tx x={960} y={545} a={L(scene, 0, 0.05)} b={L(scene, 1, 0)} s={64} tex={`36 = 3 \\times 12 = 4 \\times 9`} />
      {lad.map((n, i) => {
        const x = 330 + 300 * i;
        const dead = i > 0 && i < 4 ? ease(f, L(scene, 2, 0.15 + i * 0.12), 10) : 0;
        const lit = i === 4 ? win(f, L(scene, 2, 0.6)) : 0;
        return (
          <div key={n}>
            <Tx x={x} y={545} a={lt[i]} b={out} s={64} c={dead > 0.5 ? GREYC : lit > 0.3 ? '#08865a' : INK} tex={`${n}`} />
            {i > 0 && <Lb x={x - 150} y={500} a={lt[i] - 6} b={out} s={48} c={PUR}>+35</Lb>}
          </div>
        );
      })}
      <Tx x={560} y={620} a={L(scene, 2, 0.3)} b={out} s={48} c={C.muted} tex="71 \text{ is prime}" />
      <Tx x={910} y={620} a={L(scene, 2, 0.45)} b={out} s={48} c={C.muted} tex="106 = 2 \times 53" />
      <Tx x={1290} y={620} a={L(scene, 2, 0.6)} b={out} s={48} c={C.muted} tex="141 = 3 \times 47" />
      <Tx x={900} y={515} a={L(scene, 3, 0.05)} s={64} tex={`176 = 8 \\times 22 = 11 \\times 16`} />
      <Tx x={900} y={590} a={L(scene, 3, 0.3)} s={64} tex={`176 = 5 \\times 35 + 1`} />
      <Pl x={1640} y={550} a={L(scene, 3, 0.7)} c={TEAL} s={52}>5 pairs</Pl>
    </>
  );
};

const S1Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0);
  const mp: [number, number, number][] = [[33, 17, L(scene, 4, 0.2)], [32, 23, L(scene, 4, 0.38)], [31, 26, L(scene, 4, 0.5)], [27, 13, L(scene, 4, 0.62)], [24, 19, L(scene, 4, 0.74)]];
  const hl: Record<number, [number, number]> = { 33: [L(scene, 1, 0.3), t4 + 4], 17: [L(scene, 1, 0.55), t4 + 4] };
  const expansion = `${col(GREYC)}35 \\cdot 35 - 35 \\cdot 18 - 2 \\cdot 35 ${col(TEAL)}+ 2 \\cdot 18`;
  return (
    <>
      <Board pre={FOUND} pairs={mp} hl={hl} gaps={L(scene, 0, 0.2)} gapsEnd={L(scene, 1, 0)} keepEnd={t4} />
      <Pl x={960} y={500} a={L(scene, 0, 0.3)} b={L(scene, 1, 0.1)} c={PUR} s={52}>top + bottom = 35</Pl>
      <Tx x={960} y={490} a={L(scene, 2, 0.1)} b={t4} s={60} tex="(35 - 2)(35 - 18)" />
      <Tx x={960} y={565} a={L(scene, 3, 0.1)} b={t4} s={60} tex={expansion} />
      <div style={{ position: 'absolute', left: 470, width: 728, top: 598, height: 14, border: `4px solid ${GREYC}`, borderTop: 0, borderRadius: '0 0 10px 10px', opacity: win(f, L(scene, 3, 0.3), t4) }} />
      <Lb x={834} y={645} a={L(scene, 3, 0.3)} b={t4} s={48} c={GREYC}>multiples of 35</Lb>
      <Tx x={960} y={520} a={L(scene, 4, 0.05)} s={60} tex={`561 = 16 \\times 35 + 1`} />
      <PairList orig={ORIG.map(([a, b]) => [a, b, -99] as [number, number, number])} mir={MIRR.map(([a, b], i) => [a, b, mp[i][2]] as [number, number, number])} />
      <Pl x={1640} y={520} a={L(scene, 4, 0.5)} c={TEAL} s={52}>5 → 10</Pl>
    </>
  );
};

const KEEP = [1, 6, 29, 34];
const S1Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = L(scene, 0, 0.5);
  const pre = U.filter((n) => !KEEP.includes(n));
  const tx = [660, 860, 1060, 1260];
  const mv: Record<number, Mv> = {};
  KEEP.forEach((n, i) => { mv[n] = { t0: tp + 16, t1: tp + 50, x: tx[i], y: 790 }; });
  const pur: Record<number, number> = { 1: tp, 6: tp + 4, 29: tp + 8, 34: tp + 12 };
  return (
    <>
      <Board pre={pre} pur={pur} mv={mv} dim={tp + 50} />
      <Tx x={960} y={500} a={L(scene, 0, 0.05)} b={L(scene, 1, 0)} s={64} tex="10 \times 2 = 20" />
      <Tx x={960} y={590} a={L(scene, 0, 0.3)} b={L(scene, 1, 0)} s={64} tex="24 - 20 = 4" />
      <Tx x={960} y={500} a={L(scene, 1, 0.1)} b={L(scene, 2, 0)} s={64} tex="6 \times 6 = 36 = 35 + 1" />
      <Pl x={960} y={610} a={L(scene, 1, 0.55)} b={L(scene, 2, 0)} c={PUR} s={52}>only one 6!</Pl>
      <Tx x={960} y={485} a={L(scene, 2, 0.05)} s={56} tex="1 \times 1 = 1" />
      <Tx x={600} y={550} a={L(scene, 2, 0.28)} s={56} tex="29 = 35 - 6" />
      <Tx x={1300} y={550} a={L(scene, 2, 0.4)} s={56} tex="34 = 35 - 1" />
      <Tx x={960} y={620} a={L(scene, 2, 0.55)} s={52} tex="29 \times 29 = 841 = 24 \times 35 + 1" />
      <Tx x={960} y={690} a={L(scene, 2, 0.75)} s={52} tex="34 \times 34 = 1156 = 33 \times 35 + 1" />
    </>
  );
};

const S1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0);
  const a = L(scene, 3, 0.45);
  return (
    <>
      <Tx x={960} y={210} a={-99} b={L(scene, 0, 0.6)} s={84} tex={`${col(GREYC)}1 \\times ${col(INK)}6 \\times 29 \\times 34`} />
      <Tx x={960} y={210} a={L(scene, 0, 0.6)} b={L(scene, 2, 0.35)} s={84} tex="6 \times 29 \times 34" />
      <Tx x={960} y={210} a={L(scene, 2, 0.35)} s={84} tex={`${col(PUR)}34 \\times 34`} />
      <Tx x={960} y={360} a={L(scene, 1, 0.05)} b={L(scene, 2, 0.3)} s={64} tex="6 \times 29 = 174 = 140 + 34" />
      <Tx x={960} y={450} a={L(scene, 1, 0.55)} b={L(scene, 2, 0.3)} s={64} tex="140 = 4 \times 35" />
      <Pl x={960} y={350} a={L(scene, 2, 0.6)} c={PUR} s={52}>own partner</Pl>
      <Lb x={960} y={520} a={a} s={130} c="#13a050" weight={900}>leaves 1</Lb>
      <ChoiceRow x={150} y={680} start={() => t3 - 50} ok={0} okT={a} />
      <Chime at={endOf(scene, 3)} />
    </>
  );
};

// ---------------------------------------------------------------- Fig B: the remainder table
const CX = (c: number) => 420 + 160 * c, RY = (r: number) => 270 + 115 * r;
const cellOf = (n: number) => ({ r: (n % 5) - 1, c: (n % 7) - 1 });
type Band = { r?: number; c?: number; a: number; b: number; color: string };
const Table: React.FC<{ hdr: number; cells?: (n: number) => number; bands?: Band[]; hlRows?: [number, number]; hlCols?: [number, number]; op?: number; ex?: [number, number] }> = ({ hdr, cells = () => 1e9, bands = [], hlRows, hlCols, op = 1, ex }) => {
  const f = useCurrentFrame();
  const h = ease(f, hdr, 12) * op;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <div style={{ opacity: h }}>
        <Lb x={700} y={140} a={-99} s={40} c={C.blue} left>÷ 7 leaves →</Lb>
        <Lb x={40} y={225} a={-99} s={40} c={C.amber} left>÷ 5 leaves ↓</Lb>
        {range(6).map((c) => {
          const lit = hlCols ? win(f, hlCols[0] + c * 3, hlCols[1]) : 0;
          return <div key={c} style={{ position: 'absolute', left: CX(c), top: 195, width: 150, height: 60, borderRadius: 14, background: interpolateColors(lit, [0, 1], ['#e6efff', C.blue]), color: interpolateColors(lit, [0, 1], [C.blue, '#fff']), fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: '60px' }}>{c + 1}</div>;
        })}
        {range(4).map((r) => {
          const lit = hlRows ? win(f, hlRows[0] + r * 3, hlRows[1]) : 0;
          return <div key={r} style={{ position: 'absolute', left: 300, top: RY(r) + 22, width: 90, height: 60, borderRadius: 14, background: interpolateColors(lit, [0, 1], ['#fff1d6', C.amber]), color: interpolateColors(lit, [0, 1], ['#b87300', '#fff']), fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: '60px' }}>{r + 1}</div>;
        })}
        {range(4).map((r) => range(6).map((c) => <div key={`${r}${c}`} style={{ position: 'absolute', left: CX(c), top: RY(r), width: 150, height: 105, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '4px solid #dfe3ee' }} />))}
      </div>
      {bands.map((b, i) => {
        const o = win(f, b.a, b.b) * 0.9;
        return o > 0 ? <div key={i} style={{ position: 'absolute', left: b.c !== undefined ? CX(b.c) - 6 : CX(0) - 6, top: b.r !== undefined ? RY(b.r) - 6 : RY(0) - 6, width: b.c !== undefined ? 162 : 962, height: b.r !== undefined ? 117 : 467, borderRadius: 22, background: b.color, opacity: o * 0.35, border: `4px solid ${b.color}` }} /> : null;
      })}
      {U.map((n) => {
        const { r, c } = cellOf(n);
        const t = ex && ex[0] === n ? ex[1] : cells(n);
        const o = ease(f, t, 10);
        return o > 0 ? <div key={n} style={{ position: 'absolute', left: CX(c), top: RY(r), width: 150, height: 105, textAlign: 'center', lineHeight: '105px', fontSize: 60, fontWeight: 900, color: INK, opacity: o, transform: `translateY(${(1 - o) * -40}px)` }}>{n}</div> : null;
      })}
    </div>
  );
};

const S2Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const PX = 1500;
  const fill = (n: number) => L(scene, 3, 0.1) + (U.indexOf(n) / 23) * (scene.lines[3].frames * 0.65);
  return (
    <>
      <Pl x={560} y={420} a={L(scene, 0, 0.25)} b={t1 + 4} c={C.amber} s={110}>÷ 5</Pl>
      <Pl x={1360} y={420} a={L(scene, 0, 0.55)} b={t1 + 4} c={C.blue} s={110}>÷ 7</Pl>
      {f >= t1 && <Table hdr={t1 + 4} cells={fill} ex={[17, L(scene, 1, 0.7)]} />}
      <Tx x={1420} y={290} a={L(scene, 1, 0.3)} b={t2} s={48} left tex="17 = 3 \times 5 + 2" />
      <Tx x={1420} y={375} a={L(scene, 1, 0.5)} b={t2} s={48} left tex="17 = 2 \times 7 + 3" />
      <Card x={1620} y={260} a={t2 + 4} b={t3} c={PUR} s={52}><span style={{ color: C.muted }}>?</span> &nbsp; <span style={{ color: C.muted }}>?</span></Card>
      <Lb x={1440} y={410} a={t2 + 30} b={t3} s={40} c={INK} w={440} left>gap = multiple of 5 and of 7</Lb>
      <Lb x={1440} y={500} a={t2 + 70} b={t3} s={44} c={PUR} w={440} left>= multiple of 35</Lb>
      <Tx x={1430} y={610} a={t2 + 105} b={t3} s={48} tex="34 - 1 = 33" left />
      <Mk kind="bad" x={1860} y={612} a={t2 + 125} b={t3} s={48} />
      <Lb x={1440} y={680} a={t2 + 125} b={t3} s={38} c={C.muted} left>biggest gap</Lb>
      <Pl x={1645} y={300} a={L(scene, 3, 0.6)} c={TEAL} s={40}>24 numbers, 24 boxes</Pl>
    </>
  );
};

const S2Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bands: Band[] = range(6).map((c) => ({ c, a: L(scene, 0, 0.42 + c * 0.09), b: L(scene, 0, 0.42 + c * 0.09 + 0.1), color: TEAL }));
  const t2 = L(scene, 2, 0);
  const brk = [0, 1, 2].map((k) => ({ x1: CX(2 * k) + 20, x2: CX(2 * k + 1) + 130, a: L(scene, 2, 0.5 + 0.1 * k) }));
  return (
    <>
      <Table hdr={-99} cells={() => -99} bands={bands} hlRows={[L(scene, 0, 0.0), L(scene, 0, 0.4)]} />
      <Tx x={1700} y={225} a={L(scene, 1, 0.05)} s={48} tex="1 \times 2 \times 3 \times 4" />
      <Tx x={1700} y={295} a={L(scene, 1, 0.3)} s={48} tex="= 24 = 20 + 4" />
      <Pl x={1700} y={365} a={L(scene, 1, 0.6)} c={C.amber} s={44}>leaves 4</Pl>
      {range(6).map((c) => <Lb key={c} x={CX(c) + 75} y={750} a={t2 + c * 8} s={60} c="#b87300" weight={900}>4</Lb>)}
      {brk.map((b, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: b.x1, width: b.x2 - b.x1, top: 780, height: 54, borderLeft: `5px solid ${PUR}`, borderRight: `5px solid ${PUR}`, borderBottom: `5px solid ${PUR}`, borderRadius: '0 0 14px 14px', opacity: win(f, b.a) }} />
          <Lb x={(b.x1 + b.x2) / 2} y={806} a={b.a + 14} s={52} c={PUR} weight={900}>1</Lb>
        </div>
      ))}
      <Tx x={1700} y={470} a={L(scene, 2, 0.25)} s={48} tex="4 \times 4 = 16" />
      <Tx x={1700} y={540} a={L(scene, 2, 0.4)} s={48} tex="= 15 + 1" />
      <Pl x={1700} y={650} a={L(scene, 3, 0.35)} c={TEAL} s={46}>÷ 5 leaves 1</Pl>
    </>
  );
};

const S2Seven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bands: Band[] = range(4).map((r) => ({ r, a: L(scene, 0, 0.42 + r * 0.14), b: L(scene, 0, 0.42 + r * 0.14 + 0.15), color: TEAL }));
  const t2 = L(scene, 2, 0);
  return (
    <>
      <Table hdr={-99} cells={() => -99} bands={bands} hlCols={[L(scene, 0, 0.0), L(scene, 0, 0.4)]} />
      <Tx x={1480} y={205} a={L(scene, 1, 0.05)} s={48} left tex="1 \cdot 2 \cdot 3 \cdot 4 \cdot 5 \cdot 6" />
      <Tx x={1480} y={270} a={L(scene, 1, 0.25)} s={48} left tex="= 720" />
      <Tx x={1480} y={335} a={L(scene, 1, 0.55)} s={48} left tex="720 = 714 + 6" />
      <Tx x={1480} y={400} a={L(scene, 1, 0.65)} s={48} left tex="714 = 7 \times 102" />
      <Pl x={1620} y={475} a={L(scene, 1, 0.85)} c={C.blue} s={44}>leaves 6</Pl>
      {range(4).map((r) => <Lb key={r} x={1408} y={RY(r) + 52} a={t2 + r * 8} s={60} c={C.blue} weight={900}>6</Lb>)}
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 1436, top: RY(2 * k) + 22, width: 22, height: RY(2 * k + 1) + 83 - RY(2 * k) - 22, borderTop: `5px solid ${PUR}`, borderRight: `5px solid ${PUR}`, borderBottom: `5px solid ${PUR}`, borderRadius: '0 14px 14px 0', opacity: win(f, L(scene, 2, 0.35 + 0.1 * k)) }} />
      ))}
      <Tx x={1480} y={570} a={L(scene, 2, 0.5)} s={48} left tex="6 \times 6 = 36" />
      <Tx x={1480} y={635} a={L(scene, 2, 0.65)} s={48} left tex="= 35 + 1" />
      <Pl x={1650} y={715} a={L(scene, 2, 0.85)} c={TEAL} s={44}>÷ 7 leaves 1</Pl>
    </>
  );
};

const S2Join: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0);
  const l = (a: number, b: number, c: number, d: number, t: number) => {
    const o = ease(f, t, 10) * (1 - ease(f, t2, 8));
    return <line x1={a} y1={b} x2={c} y2={d} stroke="#aab0bf" strokeWidth={6} strokeLinecap="round" opacity={o} />;
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {l(900, 235, 640, 330, L(scene, 0, 0.3))}
        {l(1020, 235, 1280, 330, L(scene, 0, 0.45))}
        {l(640, 400, 880, 470, L(scene, 0, 0.8))}
        {l(1280, 400, 1040, 470, L(scene, 0, 0.8))}
      </svg>
      <Card x={960} y={190} a={L(scene, 0, 0.1)} b={t2} c={INK} s={56}>giant − 1</Card>
      <Card x={600} y={365} a={L(scene, 0, 0.35)} b={t2} c={C.amber} s={52}>multiple of 5</Card>
      <Card x={1320} y={365} a={L(scene, 0, 0.5)} b={t2} c={C.blue} s={52}>multiple of 7</Card>
      <Card x={960} y={520} a={L(scene, 0, 0.82)} b={t2} c={PUR} s={56}>multiple of 35</Card>
      <Lb x={960} y={640} a={L(scene, 1, 0.1)} b={t2} s={96} c="#13a050" weight={900}>leaves 1</Lb>
      <ChoiceRow x={150} y={730} start={() => -99} ok={0} okT={L(scene, 1, 0.3)} dim={[]} />
      <Card x={960} y={420} a={t2 + 10} c={TEAL} s={60}>35 = 5 × 7<br />two different small primes</Card>
      <Chime at={endOf(scene, 1)} />
    </>
  );
};

const Dropped: React.FC<{ drop: number[]; x0?: number; y?: number; op?: (n: number) => number }> = ({ drop, y = 200, op }) => (
  <>
    {KEEP.map((n, i) => <Tile key={n} x={660 + 200 * i} y={y} n={n} st={{ pur: 1, op: op ? op(n) : drop.includes(n) ? 0.22 : 1 }} />)}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number) => [L(scene, i, 0), i < 4 ? L(scene, i + 1, 0) - 2 : undefined] as const;
  const cs = [0, 1, 2, 3, 4].map((i) => w(i));
  const drop = f < L(scene, 1, 0) ? [6] : f < L(scene, 2, 0) ? [29] : f < L(scene, 3, 0) ? [] : f < L(scene, 4, 0) ? [6, 29] : [];
  const back = ease(f, L(scene, 4, 0.62), 12);
  const op = (n: number) => (f >= L(scene, 4, 0) && (n === 6 || n === 29) ? 0.22 + 0.78 * back : drop.includes(n) ? 0.22 : 1);
  return (
    <>
      <Dropped drop={drop} op={op} />
      <Tx x={960} y={400} a={cs[0][0]} b={cs[0][1]} s={64} tex="1 \times 29 \times 34 = 986 = 28 \times 35 + 6" />
      <Tx x={960} y={400} a={cs[1][0]} b={cs[1][1]} s={64} tex="1 \times 6 \times 34 = 204 = 5 \times 35 + 29" />
      <Lb x={960} y={400} a={cs[2][0]} b={cs[2][1]} s={64}><span style={{ color: PUR }}>24 numbers</span> ≠ <span style={{ color: C.blue }}>their product</span></Lb>
      <Tx x={960} y={400} a={cs[3][0]} b={cs[3][1]} s={72} tex="1 \times 34 = 34" />
      <Tx x={960} y={380} a={cs[4][0]} s={60} tex="7:\; 2 \times 4 = 8,\; 3 \times 5 = 15" />
      <Lb x={960} y={465} a={L(scene, 4, 0.3)} s={48} c={PUR}>leftovers: 1 and 6</Lb>
      <Tx x={960} y={560} a={L(scene, 4, 0.62)} s={72} tex="35 = 5 \times 7" />
      <TrapPill i={0} c={cs[0]} />
      <TrapPill i={1} c={cs[1]} />
      <TrapPill i={2} c={cs[2]} />
      <TrapPill i={3} c={cs[3]} />
    </>
  );
};
const TrapPill: React.FC<{ i: number; c: readonly [number, number | undefined] }> = ({ i, c }) => {
  const f = useCurrentFrame();
  const letter = ['B', 'D', 'C', 'E'][i], val = [6, 29, 24, 34][i];
  const o = win(f, c[0] + 12, c[1]);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translate(-50%,-50%)', opacity: o, background: '#fde4e4', border: `5px solid ${RED}`, borderRadius: 20, padding: '8px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.muted, fontSize: 44, marginRight: 14 }}>{letter}</span>{val}
      <Mk kind="bad" x={230} y={0} a={c[0] + 20} s={64} />
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tx x={960} y={330} a={L(scene, 0, 0.25)} b={L(scene, 1, 0)} s={150} tex={`35 \\to ${col(PUR)}18`} />
      <div style={{ opacity: ease(f, L(scene, 1, 0), 10) }}>
        <QCard scene={scene} variant ask={false} hl={false} x={120} y={200} />
      </div>
      <Pl x={960} y={470} a={L(scene, 2, 0)} c={PUR} s={64}>remainder when divided by 18?</Pl>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = range(17).map((i) => i + 1);
  const keep = [1, 5, 7, 11, 13, 17];
  const g = (n: number) => {
    if (n % 2 === 0) return L(scene, 0, 0.12 + (n / 34) * 0.1);
    if (n % 3 === 0) return L(scene, 0, 0.34 + (n / 51) * 0.1);
    const d = n === 5 || n === 11 ? L(scene, 1, 0.85) : n === 7 || n === 13 ? L(scene, 2, 0.85) : 1e9;
    return d;
  };
  const kp = (n: number) => (keep.includes(n) ? L(scene, 0, 0.5 + (keep.indexOf(n)) * 0.07) : 1e9);
  const st = (n: number) => ({ g: ease(f, g(n), 10), pur: ease(f, kp(n), 12) * (1 - ease(f, g(n), 10)) });
  return (
    <>
      {nums.map((n) => <Tile key={n} x={130 + 100 * (n - 1)} y={200} n={n} w={88} h={84} fs={48} st={st(n)} />)}
      <Tx x={560} y={380} a={L(scene, 1, 0.1)} s={52} tex="5 \times 11 = 55 = 54 + 1" />
      <Tx x={560} y={455} a={L(scene, 1, 0.45)} s={52} tex="54 = 3 \times 18" />
      <Tx x={1360} y={380} a={L(scene, 2, 0.1)} s={52} tex="7 \times 13 = 91 = 90 + 1" />
      <Tx x={1360} y={455} a={L(scene, 2, 0.45)} s={52} tex="90 = 5 \times 18" />
      <Tx x={960} y={600} a={L(scene, 3, 0.05)} s={96} tex="1 \times 17" />
      <Lb x={960} y={730} a={L(scene, 3, 0.55)} s={110} c="#13a050" weight={900}>leaves 17</Lb>
      <Mk kind="ok" x={1500} y={730} a={L(scene, 3, 0.6)} s={90} />
      <Chime at={endOf(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = ease(f, L(scene, 0, 0.5), 14);
  const solid = (a: number, n: number | string, x: number, y: number, st: TS = { pur: 1 }) => <div style={{ opacity: ease(f, a, 10) }}><Tile x={x} y={y} n={n} w={100} h={88} fs={52} st={st} /></div>;
  return (
    <>
      <Card x={640} y={220} a={L(scene, 0, 0.05)} c={TEAL} s={56}>1. cross out partners</Card>
      <div style={{ opacity: ease(f, L(scene, 0, 0.45), 10) }}>
        <Tile x={1260} y={220} n={2} w={100} h={88} fs={52} st={{ g: done }} />
        <Tile x={1400} y={220} n={18} w={100} h={88} fs={52} st={{ g: done }} />
        <Lb x={1330} y={220} a={-99} s={50} c={C.muted}>·</Lb>
      </div>
      <Card x={640} y={430} a={L(scene, 1, 0.05)} c={PUR} s={56}>2. multiply the leftovers</Card>
      <Lb x={420} y={560} a={L(scene, 1, 0.4)} s={56} c={C.muted}>35:</Lb>
      {[1, 6, 29, 34].map((n, i) => solid(L(scene, 1, 0.45 + i * 0.07), n, 640 + 140 * i, 560))}
      <Lb x={420} y={680} a={L(scene, 1, 0.7)} s={56} c={C.muted}>18:</Lb>
      {[1, 17].map((n, i) => solid(L(scene, 1, 0.75 + i * 0.07), n, 640 + 140 * i, 680))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  's1-idea': S1Idea, 's1-hunt': S1Hunt, 's1-mirror': S1Mirror, 's1-left': S1Left, 's1-finish': S1Finish,
  's2-table': S2Table, 's2-five': S2Five, 's2-seven': S2Seven, 's2-join': S2Join,
  traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the pile of numbers and "÷ 35". No pairs, no mirror, no highlighted 1, no choices. */
export const Thumb: React.FC = () => {
  const row: React.CSSProperties = { whiteSpace: 'nowrap', fontSize: 90, fontWeight: 900, lineHeight: 1.12, color: INK };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What's</span>, <span key="b" style={{ color: RED }}>Left?</span>]}>
      <div style={{ textAlign: 'center' }}>
        <div style={row}>1 × 2 × 3 × 4 × 6</div>
        <div style={row}>× 8 × 9 × 11 × 12</div>
        <div style={row}>× … × 33 × 34</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: PUR, lineHeight: 1.1 }}>÷ 35</div>
      </div>
    </ThumbFrame>
  );
};
