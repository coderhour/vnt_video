import { Audio, Sequence, useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-eighteen-neighbor-swaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;
const AMB = C.amber;

// ---------- small helpers ----------
const At: React.FC<{ x: number; y: number; s: number; center?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, center, w, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...style }}>
      <div style={fadeUp(f, s)}>{children}</div>
    </div>
  );
};
const Lab: React.FC<{ x: number; y: number; s: number; size?: number; color?: string; center?: boolean; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, s, size = 48, color = C.ink, center, weight = 800, w, children }) => (
  <At x={x} y={y} s={s} center={center} w={w}>
    <span style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.25 }}>{children}</span>
  </At>
);
const TexAt: React.FC<{ x: number; y: number; s: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, s, tex, size = 60, color = C.ink, center }) => (
  <At x={x} y={y} s={s} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </At>
);
const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; s: number; color?: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, s, color = GRN, soft, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${p})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: soft ? `${color}22` : color, color: soft ? color : '#fff', border: soft ? `3px solid ${color}` : undefined, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; color?: string }> = ({ x, y, w, h, s = 0, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `4px solid ${color}` : undefined, ...fadeUp(f, s, 10) }} />;
};
const Dot: React.FC<{ x: number; y: number; d?: number; size?: number; text: React.ReactNode; s: number; color?: string; ghost?: boolean }> = ({ x, y, d = 92, size = 48, text, s, color = VIO, ghost }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: ghost ? `${color}14` : color, border: `4px solid ${color}`, color: ghost ? color : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${ghost ? 0.82 : p})`, opacity: ghost ? 0.5 : 1 }}>
      {text}
    </div>
  );
};
const HL: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number }> = ({ x, y, start, hi, hiAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {[35, 49, 50, 55, 56].map((v, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the line of children ----------
type Swap = [number, number]; // [start frame, left index]
const SWD = 10;
/** Fractional slot of every child at frame f, after applying `swaps` (each swap animates over `dur` frames). */
const posAt = (order: number[], swaps: Swap[], f: number, dur = SWD) => {
  const arr = [...order];
  const pos: Record<number, number> = {};
  const lift: Record<number, number> = {};
  let mv: [number, number, number] | null = null;
  for (const [s, i] of swaps) {
    if (f <= s) break;
    if (f < s + dur) {
      mv = [i, arr[i], arr[i + 1]];
      lift[arr[i]] = Math.sin(Math.PI * ease(f, s, dur)) * 36;
      const p = ease(f, s, dur);
      arr.forEach((h, k) => (pos[h] = k));
      pos[arr[i]] = i + p;
      pos[arr[i + 1]] = i + 1 - p;
      break;
    }
    const t = arr[i];
    arr[i] = arr[i + 1];
    arr[i + 1] = t;
  }
  if (!mv) arr.forEach((h, k) => (pos[h] = k));
  return { pos: (h: number) => pos[h] ?? 0, lift: (h: number) => lift[h] ?? 0, order: arr };
};
const sortSwaps = (order: number[]) => {
  const a = [...order];
  const out: number[] = [];
  for (;;) {
    const i = a.findIndex((v, k) => k < a.length - 1 && v > a[k + 1]);
    if (i < 0) break;
    [a[i], a[i + 1]] = [a[i + 1], a[i]];
    out.push(i);
  }
  return out;
};
const inv = (a: number[]) => a.reduce((s, v, i) => s + a.slice(i + 1).filter((w) => w < v).length, 0);

const L18 = [6, 7, 4, 5, 3, 1, 2];
const L3 = [2, 1, 3, 5, 4, 7, 6];
const SORTED = [1, 2, 3, 4, 5, 6, 7];
const stat = (order: number[]) => (h: number) => order.indexOf(h);

type Geo = { k?: number; x0?: number; dx?: number; base?: number };
const geo = (g: Geo) => ({ k: g.k ?? 1, x0: g.x0 ?? 200, dx: g.dx ?? 130, base: g.base ?? 780 });
const topOf = (h: number, g: Geo) => geo(g).base - (70 + 70 * h) * geo(g).k;

const Bars: React.FC<
  Geo & {
    hs: number[];
    pos: (h: number) => number;
    lift?: (h: number) => number;
    show?: (h: number) => number;
    opa?: (h: number) => number;
    fillOf?: (h: number) => string;
    ring?: (h: number) => string | undefined;
    numSize?: number;
  }
> = ({ hs, pos, lift, show, opa, fillOf, ring, numSize, ...g }) => {
  const f = useCurrentFrame();
  const { k, x0, dx, base } = geo(g);
  return (
    <>
      {hs.map((h) => {
        const p = show ? pop(f, show(h)) : 1;
        if (p <= 0) return null;
        const H = (70 + 70 * h) * k;
        const x = x0 + dx * pos(h);
        const ln = lift ? lift(h) : 0;
        const rg = ring?.(h);
        return (
          <div
            key={h}
            style={{
              position: 'absolute', left: x - 45 * k, top: base - H - ln, width: 90 * k, height: H,
              background: fillOf ? fillOf(h) : VIO, opacity: (opa ? opa(h) : 1) * 0.9 + (rg ? 0.1 : 0),
              borderRadius: 18 * k, transform: `scaleY(${Math.min(p, 1.04)})`, transformOrigin: 'bottom',
              boxShadow: rg ? `0 0 0 ${7 * k}px ${rg}` : undefined,
              color: '#fff', fontWeight: 900, fontSize: numSize ?? 48 * k, display: 'flex', justifyContent: 'center', paddingTop: 10 * k,
            }}
          >
            {h}
          </div>
        );
      })}
    </>
  );
};

/** Curved arc over the tops of two children (follows their slots). */
const Arc: React.FC<
  Geo & {
    a: number; b: number; pos: (h: number) => number; hs: number[]; start: number; color: string;
    color2?: string; switchAt?: number; label?: string; labelSize?: number; to?: number; w?: number;
  }
> = ({ a, b, pos, hs, start, color, color2, switchAt = INF, label, labelSize = 44, to = INF, w = 8, ...g }) => {
  const f = useCurrentFrame();
  const { k, x0, dx } = geo(g);
  const p = ease(f, start, 18);
  if (p <= 0 || f >= to) return null;
  const pa = pos(a), pb = pos(b);
  const lo = Math.min(pa, pb), hi = Math.max(pa, pb);
  const tops = hs.filter((h) => pos(h) >= lo - 0.01 && pos(h) <= hi + 0.01).map((h) => topOf(h, g));
  const yt = Math.min(...tops) - 56 * k - 10;
  const x1 = x0 + dx * pa, x2 = x0 + dx * pb;
  const y1 = topOf(a, g) - 8, y2 = topOf(b, g) - 8;
  const col = f >= switchAt && color2 ? color2 : color;
  const peak = 0.125 * (y1 + y2) + 0.75 * yt;
  return (
    <div style={{ opacity: (1 - ease(f, to - 8, 8)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <path d={`M${x1} ${y1} C${x1} ${yt}, ${x2} ${yt}, ${x2} ${y2}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: peak - labelSize * 1.35 - 6, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: labelSize, fontWeight: 900, color: col, opacity: ease(f, start + 8, 10) }}>{label}</div>
      )}
    </div>
  );
};

const Counter: React.FC<{ x: number; y: number; steps: [number, number][]; label?: string; total?: number; s?: number; size?: number; color?: string; dim?: boolean }> = ({ x, y, steps, label = 'out of order', total = 21, s = 0, size = 52, color = RED, dim }) => {
  const f = useCurrentFrame();
  let v = steps[0][1];
  let at0 = steps[0][0];
  for (const [t, val] of steps) if (f >= t) { v = val; at0 = t; }
  const bump = 1 + 0.18 * Math.max(0, 1 - (f - at0) / 10) * (at0 > s + 5 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, ...fadeUp(f, s, 10), ...(dim ? { opacity: 0.5, color: MUT, textDecoration: 'line-through' } : {}) }}>
      {label}: <span style={{ display: 'inline-block', color: dim ? MUT : color, fontWeight: 900, transform: `scale(${bump})`, minWidth: 64, textAlign: 'center' }}>{v}</span>
      {total > 0 && <span style={{ color: MUT }}> / {total}</span>}
    </div>
  );
};

// ---------- question text (shared) ----------
/** The full question, always all on screen. `s` = when each sentence is read (it is highlighted from s[i] to s[i+1]; s[4] ends the last). */
const CARD_TXT = (size: number, s: number[], on18 = INF) => {
  const Q: React.FC = () => {
    const f = useCurrentFrame();
    const em = (i: number): React.CSSProperties => {
      const on = s.length > i + 1 ? Math.min(ease(f, s[i], 8), 1 - ease(f, s[i + 1], 8)) : 0;
      return { backgroundColor: `rgba(12,194,129,${0.18 * on})`, borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' };
    };
    return (
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.32 }}>
        <span style={em(0)}>Seven children of different heights stand in a line.</span>{' '}
        <span style={em(1)}>A move swaps two children who are next to each other.</span>{' '}
        <span style={em(2)}>We want them lined up from shortest to tallest.</span>{' '}
        <span style={em(3)}>
          For how many of the <Tex tex="7!" size={size} /> orders is the fewest number of moves <HL on={on18}>exactly 18</HL>?
        </span>
      </div>
    );
  };
  return <Q />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const pulse = 1 + 0.1 * Math.sin(f / 5);
  return (
    <>
      <Bars hs={SORTED} pos={stat(L18)} show={() => -50} />
      <Lab x={1100} y={190} s={c(0, 0.25)} size={120} color={VIO} weight={900}>18 swaps</Lab>
      <Lab x={1100} y={350} s={c(0, 0.55)} size={110} color={MUT} weight={900}>=</Lab>
      <At x={1280} y={335} s={c(0, 0.55)}><span style={{ display: 'inline-block', fontSize: 120, fontWeight: 900, color: RED, transform: `scale(${pulse})` }}>?</span></At>
      <Lab x={1100} y={490} s={c(0, 0.75)} size={120} color={GRN} weight={900}>3 swaps</Lab>
      <At x={1100} y={680} s={c(1, 0.15)}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>let's prove it</div>
      </At>
    </>
  );
};

// ---------- question ----------
const SG: Geo = { k: 0.5, x0: 250, dx: 72, base: 850 };
const GG: Geo = { k: 0.5, x0: 960, dx: 72, base: 850 };
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const sw: Swap[] = [[c(1, 0.35), 3], [c(1, 0.75), 3]];
  const { pos, lift } = posAt(L18, sw, f);
  const hl = (h: number) => (h === 5 || h === 3) && f > sw[0][0] - 6 && f < sw[1][0] + SWD + 10 ? AMB : undefined;
  return (
    <>
      <Card x={100} y={125} w={1720} h={320} />
      <div style={{ position: 'absolute', left: 140, top: 140, width: 1640 }}>{CARD_TXT(46, [c(0, 0), c(1, 0), c(2, 0), c(3, 0), c(4, 0)], c(3, 0.8))}</div>
      <ChoiceRow x={100} y={475} start={(i) => -20 + i * 2} />
      <Bars hs={SORTED} pos={pos} lift={lift} ring={hl} numSize={48} {...SG} />
      <Win from={c(2, 0.2)} to={INF}>
        <Lab x={1430} y={775} s={c(2, 0.2)} size={44} color={GRN} weight={900}>shortest → tallest</Lab>
        <Bars hs={SORTED} pos={stat(SORTED)} fillOf={() => OK} opa={() => 0.6} show={() => c(2, 0.35)} numSize={48} {...GG} />
      </Win>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Bars hs={SORTED} pos={stat(SORTED)} fillOf={() => OK} opa={() => 0.65} show={(h) => c(0, 0.1) + h * 4} />
      <Lab x={590} y={790} s={c(0, 0.6)} center size={44} color={GRN} weight={900}>shortest → tallest</Lab>
      <TexAt x={1100} y={260} s={c(1, 0.12)} size={78} tex={T`7! = 5040`} />
      <At x={1100} y={460} s={c(1, 0.62)}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 54, fontWeight: 900 }}>fewest moves = 18 ?</div>
      </At>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={150} w={1240} h={450} />
    <div style={{ position: 'absolute', left: 100, top: 170, width: 1160 }}>{CARD_TXT(46, [0, 0, 0, 0], 0)}</div>
    <ChoiceRow x={100} y={490} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const sw: Swap[] = [[c(2, 0.3), 3], [c(4, 0.02), 3]];
  const { pos, lift } = posAt(L18, sw, f);
  const L3s = c(3, 0), L4s = c(4, 0), L2s = c(2, 0);
  const swapped = f > sw[0][0] + SWD && f < sw[1][0];
  const dimOn = f > c(2, 0.15) && f < L4s;
  const hl = (h: number) => ((h === 5 || h === 3) && dimOn ? AMB : undefined);
  const opa = (h: number) => (dimOn && h !== 5 && h !== 3 ? 0.3 : 1);
  const cnt = f < c(3, 0.15) ? 18 : swapped || f < sw[1][0] ? 17 : 18;
  void cnt;
  return (
    <>
      <Bars hs={SORTED} pos={pos} lift={lift} opa={opa} ring={hl} />
      <Arc a={6} b={3} pos={pos} hs={SORTED} start={c(0, 0.3)} color={RED} label="out of order" to={c(1, 0.1)} />
      <Arc a={1} b={2} pos={pos} hs={SORTED} start={c(0, 0.65)} color={OK} label="in order" to={c(1, 0.1)} />
      <Counter x={1100} y={140} s={c(1, 0.5)} steps={[[0, 18], [sw[0][0] + SWD, 17], [L4s + 4, 18]]} />
      <TexAt x={1100} y={290} s={c(1, 0.15)} size={54} tex={T`\dbinom{7}{2} = \dfrac{7\times 6}{2} = 21`} />
      <Arc a={5} b={3} pos={pos} hs={SORTED} start={c(2, 0.02)} color={RED} color2={OK} switchAt={sw[0][0] + SWD} to={L4s} />
      <Win from={L2s} to={L3s + 20}>
        <Lab x={1100} y={490} s={c(2, 0.25)} size={46} color={AMB} weight={900}>other pairs keep</Lab>
        <Lab x={1100} y={550} s={c(2, 0.4)} size={46} color={AMB} weight={900}>their left-right order</Lab>
      </Win>
      <TexAt x={1100} y={490} s={c(3, 0.55)} size={62} color={VIO} tex={T`+1 \text{ or } -1 \text{ per move}`} />
      <TexAt x={1100} y={620} s={c(4, 0.3)} size={54} color={RED} tex={T`18 \text{ pairs} \Rightarrow`} />
      <TexAt x={1100} y={700} s={c(4, 0.5)} size={54} color={RED} tex={T`\text{at least } 18 \text{ moves}`} />
    </>
  );
};

// ---------- enough ----------
const SS = sortSwaps(L18);
const Enough: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const t0 = c(1, 0.12);
  const gap = 8;
  const sw: Swap[] = SS.map((i, k) => [t0 + k * gap, i]);
  const { pos, lift, order } = posAt(L18, sw, f, 7);
  const done = f >= t0 + (SS.length - 1) * gap + 8;
  const g1 = f > c(0, 0.45) && f < t0 + 4;
  const hl = (h: number) => (g1 && (h === 7 || h === 4) ? AMB : undefined);
  const cnt = inv(order);
  void cnt;
  return (
    <>
      <Bars hs={SORTED} pos={pos} lift={lift} ring={hl} fillOf={() => (done ? OK : VIO)} />
      <Counter x={1100} y={140} s={0} steps={[[0, 18], ...SS.map((_, k) => [t0 + k * gap + 7, 17 - k] as [number, number])]} />
      <Lab x={1100} y={300} s={c(0, 0.5)} size={46} color={AMB} weight={900} w={760}>a taller child stands right before a shorter one</Lab>
      <Lab x={1100} y={440} s={t0 - 4} size={46} color={GRN} weight={900}>swap it: count − 1</Lab>
      <Card x={1100} y={560} w={760} h={190} s={c(2, 0.1)} color={VIO} />
      <Lab x={1480} y={580} s={c(2, 0.25)} center size={50} color={VIO} weight={900}>fewest moves</Lab>
      <TexAt x={1480} y={650} s={c(2, 0.4)} center size={52} tex={T`= \#\text{ out-of-order pairs}`} />
    </>
  );
};

// ---------- flip ----------
const Flip: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const fs = c(1, 0.25);
  const p = ease(f, fs, 44);
  const posF = (h: number) => {
    const i0 = L18.indexOf(h);
    return i0 + (6 - i0 - i0) * p;
  };
  const liftF = (h: number) => Math.sin(Math.PI * p) * (30 + 12 * L18.indexOf(h));
  const opaF = () => 1 - 0.3 * Math.sin(Math.PI * p);
  const after = f > fs + 46;
  const arcPos = after ? stat(L3) : stat(L18);
  const L3s = c(3, 0), L4s = c(4, 0), L5s = c(5, 0);
  const red3: [number, number][] = [[2, 1], [5, 4], [7, 6]];
  return (
    <>
      <Bars hs={SORTED} pos={posF} lift={liftF} opa={opaF} />
      <Counter x={1100} y={140} s={c(0, 0.3)} label={after && f < c(3, 0.45) ? 'before the flip' : 'out of order'} dim={after && f < c(3, 0.45)} steps={[[0, 18], [c(3, 0.45), 3]]} />
      {/* L1: red arc on the 6 and the 3 before the flip */}
      <Arc a={6} b={3} pos={stat(L18)} hs={SORTED} start={c(0, 0.75)} color={RED} to={fs + 6} />
      <Win from={c(2, 0.12)} to={L3s + 10}>
        <Arc a={6} b={3} pos={arcPos} hs={SORTED} start={c(2, 0.12)} color={OK} label="now in order" />
      </Win>
      <TexAt x={1100} y={290} s={c(3, 0.3)} size={64} tex={T`21 - 18 = 3`} />
      {red3.map(([a, b], k) => <Arc key={k} a={a} b={b} pos={stat(L3)} hs={SORTED} start={c(3, 0.55) + k * 8} color={RED} w={7} />)}
      <Win from={L4s} to={L5s + 10}>
        <Chip x={1100} y={470} s={c(4, 0.15)} color={VIO} size={56}>18 pairs</Chip>
        <Lab x={1420} y={460} s={c(4, 0.3)} size={70} color={MUT} weight={900}>⇄</Lab>
        <Chip x={1520} y={470} s={c(4, 0.4)} color={GRN} size={56}>3 pairs</Chip>
        <Lab x={1480} y={560} s={c(4, 0.55)} center size={46} color={MUT} weight={800}>mirror lines</Lab>
      </Win>
      <At x={1100} y={640} s={c(5, 0.2)} w={760}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 36, padding: '10px 36px', fontSize: 46, fontWeight: 900, lineHeight: 1.25 }}>how many orders have exactly 3 out-of-order pairs?</div>
      </At>
    </>
  );
};

// ---------- build ----------
const CVAL: Record<number, number> = { 2: 1, 3: 0, 4: 0, 5: 1, 6: 0, 7: 1 };
const BG: Geo = {};
const Build: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const TT: Record<number, number> = { 1: c(0, 0.45), 2: c(0, 0.78), 3: c(1, 0.08), 4: c(1, 0.2), 5: c(1, 0.33), 6: c(1, 0.62), 7: c(1, 0.8) };
  // order of the first k children
  const ords = range(7).map((k) => L3.filter((h) => h <= k + 1));
  const pos = (h: number) => {
    let kk = 0;
    for (let k = 1; k <= 7; k++) if (f >= TT[k]) kk = k;
    if (kk === 0) return 0;
    const cur = ords[kk - 1].indexOf(h);
    if (kk === 1 || h === kk) return cur;
    const prev = ords[kk - 2].indexOf(h);
    return prev + (cur - prev) * ease(f, TT[kk], 10);
  };
  const shown = (h: number) => f >= TT[h];
  const hsAll = SORTED.filter(shown);
  return (
    <>
      <Bars hs={SORTED} pos={pos} show={(h) => TT[h]} {...BG} />
      {SORTED.slice(1).map((h) => {
        const p = pop(f, h === 4 || h === 5 ? c(1, 0.76) : TT[h] + 8);
        if (p <= 0) return null;
        return (
          <div key={h} style={{ position: 'absolute', left: 200 + 130 * pos(h), top: topOf(h, BG) - 66, transform: `translateX(-50%) scale(${p})`, background: CVAL[h] ? VIO : '#fff', color: CVAL[h] ? '#fff' : MUT, border: `3px solid ${CVAL[h] ? VIO : MUT}`, borderRadius: 999, padding: '0 18px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>
            +{CVAL[h]}
          </div>
        );
      })}
      <Arc a={5} b={4} pos={pos} hs={hsAll} start={c(1, 0.4)} color={RED} label="+1" to={c(1, 0.74)} />
      <Lab x={1100} y={140} s={TT[2]} size={42} color={MUT} weight={800}>pairs added by children 2 to 7</Lab>
      {[1, 0, 0, 1, 0, 1].map((v, k) => (
        <span key={k}>
          <Lab x={1100 + k * 108} y={190} s={TT[k + 2] + 8} size={66} color={v ? VIO : MUT} weight={900}>{v}</Lab>
          {k < 5 && <Lab x={1100 + k * 108 + 56} y={190} s={TT[k + 2] + 8} size={66} color={MUT} weight={900}>+</Lab>}
        </span>
      ))}
      <Lab x={1100 + 5 * 108 + 56} y={190} s={TT[7] + 18} size={66} color={OK} weight={900}>= 3</Lab>
      <TexAt x={1100} y={340} s={c(2, 0.15)} size={58} tex={T`c_2 \le 1,\ c_3 \le 2`} />
      <TexAt x={1100} y={440} s={c(3, 0.15)} size={54} tex={T`c_4,\dots,c_7 \text{ can be } 3 \text{ or more}`} />
      <TexAt x={1100} y={590} s={c(4, 0.25)} size={56} tex={T`(1,0,0,1,0,1) \;\leftrightarrow\; \text{one line}`} />
    </>
  );
};

// ---------- cases ----------
const SX = (k: number) => 200 + k * 230;
const SLOTY = 340;
const Slots: React.FC<{ n: number; first: number; s: number; lim?: boolean }> = ({ n, first, s, lim = true }) => (
  <>
    {range(n).map((k) => {
      const ch = first + k;
      return (
        <div key={k}>
          <Lab x={SX(k)} y={SLOTY - 62} s={s + k * 3} center size={40} color={MUT} weight={800}>child {ch}</Lab>
          <At x={SX(k) - 90} y={SLOTY} s={s + k * 3}>
            <div style={{ width: 180, height: 130, borderRadius: 24, border: `4px dashed ${MUT}`, background: '#fff', textAlign: 'center', fontSize: 34, fontWeight: 800, color: MUT, paddingTop: 4 }}>
              {lim && ch === 2 ? 'max 1' : lim && ch === 3 ? 'max 2' : ''}
            </div>
          </At>
        </div>
      );
    })}
  </>
);
/** A token hopping through slots at the given frames: the latest position is solid, earlier ones leave ghosts. */
const Hop: React.FC<{ pts: [number, number][]; text: string; color?: string; y?: number; dx?: number }> = ({ pts, text, color = VIO, y = SLOTY + 86, dx = 0 }) => {
  const f = useCurrentFrame();
  const last = pts.reduce((a, [t], i) => (f >= t ? i : a), -1);
  return (
    <>
      {pts.map(([t, slot], i) => (i <= last ? <Dot key={i} x={SX(slot) + dx} y={y} d={80} size={44} text={text} s={t} color={color} ghost={i < last} /> : null))}
    </>
  );
};
const Cases: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L1 = c(1, 0), L2 = c(2, 0), L3 = c(3, 0), L4 = c(4, 0), L5 = c(5, 0), L6 = c(6, 0), L7 = c(7, 0);
  const choicesAt = L7 + 4;
  return (
    <>
      <Win from={0} to={L7}>
        {range(3).map((k) => <Dot key={k} x={200 + k * 110} y={210} d={84} text="1" s={c(0, 0.5) + k * 5} />)}
        <Lab x={530} y={185} s={c(0, 0.55)} size={44} color={VIO} weight={900}>3 pairs to share</Lab>
        <Slots n={6} first={2} s={c(0, 0.25)} />

        <Win from={L1} to={L2}>
          <Lab x={100} y={520} s={L1 + 6} size={50} color={VIO} weight={900}>Case 1: one child adds all 3</Lab>
          <Hop pts={[[c(1, 0.4), 2], [c(1, 0.52), 3], [c(1, 0.64), 4], [c(1, 0.76), 5]]} text="3" />
          {[0, 1].map((k) => <At key={k} x={SX(k) - 28} y={SLOTY + 28} s={c(1, 0.22)}><span style={{ fontSize: 76, fontWeight: 900, color: RED }}>✗</span></At>)}
          <Lab x={100} y={600} s={c(1, 0.8)} size={48} color={C.ink}>only children 4 to 7 can</Lab>
        </Win>
        <Chip x={1500} y={SLOTY + 8} s={c(1, 0.9)} color={VIO} soft size={50}>4 ways</Chip>

        <Win from={L2} to={L5}>
          <Lab x={100} y={520} s={L2 + 6} size={50} color={VIO} weight={900}>Case 2: one child adds 2, another adds 1</Lab>
          <Win from={L2} to={L3}>
            <Dot x={200} y={640} text="2" s={c(2, 0.4)} />
            <Dot x={340} y={640} text="1" s={c(2, 0.6)} color={AMB} />
          </Win>
          <Hop pts={[[c(3, 0.06), 1], [c(3, 0.14), 2], [c(3, 0.22), 3], [c(3, 0.3), 4], [c(3, 0.38), 5]]} text="2" dx={-44} />
          <Win from={c(3, 0.55)} to={INF}>
            <Hop pts={[[c(3, 0.58), 0], [c(3, 0.66), 1], [c(3, 0.74), 2], [c(3, 0.82), 3], [c(3, 0.9), 4]]} text="1" color={AMB} dx={44} />
          </Win>
          <Lab x={100} y={600} s={c(3, 0.45)} size={48} color={VIO}>"2": 5 choices</Lab>
          <Lab x={560} y={600} s={c(3, 0.95)} size={48} color={AMB}>"1": 5 choices</Lab>
          <TexAt x={1100} y={595} s={c(4, 0.2)} size={62} tex={T`5 \times 5 = 25`} />
        </Win>
        <Chip x={1500} y={SLOTY + 98} s={c(4, 0.5)} color={VIO} soft size={50}>25 ways</Chip>

        <Win from={L5} to={L6}>
          <Lab x={100} y={520} s={L5 + 6} size={50} color={VIO} weight={900}>Case 3: three children add 1 each</Lab>
          {[0, 2, 5].map((k, j) => <Dot key={k} x={SX(k)} y={SLOTY + 86} d={80} size={44} text="1" s={c(5, 0.25) + j * 8} color={AMB} />)}
          <TexAt x={100} y={595} s={c(5, 0.62)} size={62} tex={T`\dbinom{6}{3} = 20`} />
        </Win>
        <Chip x={1500} y={SLOTY + 188} s={c(5, 0.82)} color={VIO} soft size={50}>20 ways</Chip>

        <TexAt x={100} y={560} s={L6 + 4} size={76} tex={T`4 + 25 + 20 =`} />
        <Win from={c(6, 0.72)} to={INF}>
          <Lab x={760} y={548} s={c(6, 0.72)} size={96} color={OK} weight={900}>49</Lab>
        </Win>
      </Win>
      <Win from={L7} to={INF}>
        <ChoiceRow x={230} y={290} start={() => choicesAt} hi={1} hiAt={c(7, 0.93)} />
        <Answer x={960} y={610} value="B" start={c(7, 0.93)} chime={CHIME} />
        <Lab x={1130} y={560} s={c(7, 0.95)} size={90} color={OK} weight={900}>49</Lab>
      </Win>
      {void f}
    </>
  );
};

// ---------- stars and bars ----------
const SYM = ['*', '|', '|', '*', '*', '|', '|', '|'];
const SYX = (i: number) => 560 + i * 110;
const BINS = [587, 725, 945, 1165, 1275, 1357];
const BIN_VALS = [1, 0, 2, 0, 0, 0];
const Stars: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L2 = c(2, 0), L3 = c(3, 0), L4 = c(4, 0), L5 = c(5, 0), L6 = c(6, 0), L7 = c(7, 0);
  const rowCard = (x: number, s: number, lines: [string, string][]) => (
    <>
      <Card x={x} y={640} w={560} h={208} s={s} color={RED} />
      {lines.map(([tex, col], k) => <TexAt key={k} x={x + 30} y={650 + k * 64} s={s + 6 + k * 10} size={44} color={col} tex={tex} />)}
    </>
  );
  return (
    <>
      <Win from={0} to={c(1, 0.0)}>
        <Lab x={960} y={300} s={c(0, 0.3)} center size={54} color={VIO} weight={900}>the same lists (c₂, c₃, … c₇)</Lab>
      </Win>
      {SYM.map((s, i) => {
        const p = pop(f, c(1, 0.12) + i * 5);
        if (p <= 0) return null;
        return s === '*' ? (
          <div key={i} style={{ position: 'absolute', left: SYX(i) - 40, top: 160, width: 80, textAlign: 'center', fontSize: 100, lineHeight: 1, color: AMB, transform: `scale(${p})` }}>★</div>
        ) : (
          <div key={i} style={{ position: 'absolute', left: SYX(i) - 7, top: 160, width: 14, height: 100, background: C.ink, borderRadius: 7, transform: `scaleY(${p})` }} />
        );
      })}
      {BINS.map((x, k) => (
        <div key={k}>
          <At x={x} y={285} s={c(1, 0.6) + k * 4} center><Tex tex={`c_${k + 2}`} size={46} color={VIO} /></At>
          <Lab x={x} y={355} s={c(1, 0.6) + k * 4 + 6} center size={52} color={BIN_VALS[k] ? AMB : MUT} weight={900}>{BIN_VALS[k]}</Lab>
        </div>
      ))}
      <Lab x={150} y={185} s={c(1, 0.3)} size={40} color={MUT} weight={800}>3 stars</Lab>
      <Lab x={150} y={235} s={c(1, 0.3)} size={40} color={MUT} weight={800}>5 bars</Lab>
      <Win from={0} to={L7}><TexAt x={100} y={430} s={L2 + 20} size={60} tex={T`\dbinom{8}{3} = 56`} /></Win>
      <Win from={L3} to={L7}>
        <Lab x={560} y={460} s={L3 + 6} size={50} color={RED} weight={900}>remove the rule-breakers</Lab>
      </Win>
      {rowCard(60, c(4, 0.05), [[T`c_2 = 2: \; 5 \text{ lists}`, RED], [T`c_2 = 3: \; 1 \text{ list}`, RED], [T`6 \text{ bad lists}`, RED]].map(([a, b], k) => [a, k === 2 ? RED : b] as [string, string]))}
      {rowCard(660, c(5, 0.05), [[T`c_3 = 3:`, RED], [T`1 \text{ bad list}`, RED]])}
      {rowCard(1260, c(6, 0.05), [[T`c_2 \ge 2 \text{ and } c_3 = 3`, RED], [T`2 + 3 = 5 > 3`, RED], [T`\text{no overlap}`, RED]])}
      <Win from={L7} to={INF}>
        <TexAt x={960} y={430} s={L7 + 4} center size={66} color={OK} tex={T`56 - 6 - 1 = 49`} />
      </Win>
      <Win from={c(8, 0.1)} to={INF}>
        <At x={960} y={528} s={c(8, 0.1)} center>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 52, fontWeight: 900 }}>count freely, then subtract</div>
        </At>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; v: number; tex: string; note: string }> = ({ x, y, s, letter, v, tex, note }) => (
  <>
    <Card x={x} y={y} w={800} h={282} s={s} color={RED} />
    <Lab x={x + 36} y={y + 14} s={s + 4} size={60} color={RED} weight={900}>{letter}  {v}</Lab>
    <TexAt x={x + 36} y={y + 82} s={s + 10} size={50} tex={tex} />
    <Lab x={x + 36} y={y + 226} s={s + 16} size={38} color={MUT} weight={700}>{note}</Lab>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <TrapCard x={100} y={130} s={c(0, 0.1)} letter="E" v={56} tex={T`\dbinom{8}{3}`} note="no limits at all" />
      <TrapCard x={1020} y={130} s={c(1, 0.1)} letter="D" v={55} tex={T`56 - 1`} note="only child 3's bad list removed" />
      <TrapCard x={100} y={430} s={c(2, 0.1)} letter="C" v={50} tex={T`56 - 6`} note="only child 2's bad lists removed" />
      <TrapCard x={1020} y={430} s={c(3, 0.1)} letter="A" v={35} tex={T`\dbinom{7}{3}`} note="just picking 3 children" />
      <Chip x={100} y={740} s={c(0, 0.5)} color={OK} size={50}>B  49 ✓</Chip>
      <At x={560} y={735} s={c(4, 0.15)}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 50, fontWeight: 900 }}>choosing kids ≠ an order</div>
      </At>
    </>
  );
};

// ---------- variant ----------
const VG: Geo = { base: 800 };
const V6 = [6, 4, 5, 3, 1, 2];
const VBars: React.FC<{ s: number }> = ({ s }) => <Bars hs={[1, 2, 3, 4, 5, 6]} pos={stat(V6)} show={(h) => s + h * 3} {...VG} />;
const VCard: React.FC<{ s?: number }> = ({ s = 0 }) => (
  <>
    <Card x={100} y={120} w={1720} h={175} s={s} />
    <At x={140} y={138} s={s + 4} w={1640}>
      <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
        <span style={{ color: GRN, fontWeight: 900 }}>Your turn!</span> Six children in a line: for how many orders is the fewest number of moves <span style={{ color: VIO, fontWeight: 900 }}>exactly 13</span>?
      </div>
    </At>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <VBars s={at(scene, 0, 0.2)} />
    <Lab x={1100} y={450} s={at(scene, 0, 0.7)} size={60} color={VIO} weight={900}>6 children</Lab>
    <Lab x={1100} y={540} s={at(scene, 0, 0.8)} size={60} color={VIO} weight={900}>exactly 13 moves</Lab>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s={-30} />
    <VBars s={-40} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const L1 = c(1, 0), L2 = c(2, 0), L3 = c(3, 0);
  return (
    <>
      <TexAt x={100} y={125} s={c(0, 0.2)} size={50} tex={T`\dbinom{6}{2} = 15, \quad 15 - 13 = 2`} />
      <Lab x={100} y={272} s={c(0, 0.7)} size={42} color={MUT} weight={800}>flip: 2 out-of-order pairs to share among children 2 to 6</Lab>
      <Win from={L1} to={INF}>
        {range(5).map((k) => (
          <div key={k}>
            <Lab x={SX(k)} y={SLOTY + 60 - 62} s={L1} center size={40} color={MUT} weight={800}>child {k + 2}</Lab>
            <At x={SX(k) - 90} y={SLOTY + 60} s={L1}>
              <div style={{ width: 180, height: 130, borderRadius: 24, border: `4px dashed ${MUT}`, background: '#fff', textAlign: 'center', fontSize: 34, fontWeight: 800, color: MUT, paddingTop: 4 }}>{k === 0 ? 'max 1' : k === 1 ? 'max 2' : ''}</div>
            </At>
          </div>
        ))}
      </Win>
      <Win from={L1} to={L2}>
        <Hop pts={[[c(1, 0.3), 1], [c(1, 0.45), 2], [c(1, 0.6), 3], [c(1, 0.75), 4]]} text="2" y={SLOTY + 146} />
        <Lab x={100} y={600} s={c(1, 0.85)} size={50} color={VIO} weight={900}>one child adds 2: 4 ways</Lab>
      </Win>
      <Win from={L2} to={INF}>
        {[1, 3].map((k, j) => <Dot key={k} x={SX(k)} y={SLOTY + 146} d={80} size={44} text="1" s={c(2, 0.3) + j * 8} color={AMB} />)}
        <TexAt x={100} y={585} s={c(2, 0.45)} size={50} tex={T`\dbinom{5}{2} = 10 \text{ ways}`} />
      </Win>
      <Win from={L3} to={INF}>
        <TexAt x={100} y={725} s={L3 + 4} size={60} color={OK} tex={T`4 + 10 = 14`} />
        <Answer x={1620} y={640} value="14" start={c(3, 0.9)} chime={CHIME} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={150} w={1600} h={230} s={0} color={VIO} />
      <Lab x={960} y={180} s={c(0, 0.15)} center size={50} color={VIO} weight={900}>fewest neighbor swaps</Lab>
      <TexAt x={960} y={255} s={c(0, 0.45)} center size={62} tex={T`= \#\text{ out-of-order pairs}`} />
      <Card x={160} y={440} w={1600} h={260} s={c(1, 0)} color={GRN} />
      <Lab x={960} y={470} s={c(1, 0.15)} center size={50} color={GRN} weight={900}>flip the line</Lab>
      <TexAt x={960} y={545} s={c(1, 0.4)} center size={66} tex={T`k \;\Longleftrightarrow\; 21 - k`} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  pairs: Pairs,
  enough: Enough,
  flip: Flip,
  build: Build,
  cases: Cases,
  stars: Stars,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 7 children of the 18-pair line with a swap arrow on the 5 and the 3. No answer, no count.
export const Thumb: React.FC = () => {
  const dx = 94, w = 76;
  const hgt = (h: number) => 40 + 56 * h;
  const xs = (i: number) => 40 + i * dx;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Sort', <span key="k" style={{ color: RED }}>7 Kids?</span>]}>
      <div style={{ position: 'relative', width: 700, height: 600 }}>
        {L18.map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: xs(i), top: 560 - hgt(h), width: w, height: hgt(h), background: VIO, opacity: 0.9, borderRadius: 16, color: '#fff', fontWeight: 900, fontSize: 46, display: 'flex', justifyContent: 'center', paddingTop: 8, boxShadow: h === 5 || h === 3 ? `0 0 0 6px ${AMB}` : undefined }}>
            {h}
          </div>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={700} height={600} viewBox="0 0 700 600">
          <path d={`M${xs(3) + w / 2} ${560 - hgt(5) - 14} C${xs(3) + w / 2} ${560 - hgt(5) - 100}, ${xs(4) + w / 2} ${560 - hgt(5) - 100}, ${xs(4) + w / 2} ${560 - hgt(3) - 14}`} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" />
          <polygon points={`${xs(4) + w / 2 - 22},${560 - hgt(3) - 40} ${xs(4) + w / 2 + 22},${560 - hgt(3) - 40} ${xs(4) + w / 2},${560 - hgt(3) - 6}`} fill={RED} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void Audio;
void Sequence;
