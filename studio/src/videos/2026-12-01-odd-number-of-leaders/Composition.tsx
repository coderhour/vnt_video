import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-odd-number-of-leaders';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GOLD = '#f5b50a';
const BAR = '#c9cedb';

const H = [5, 8, 2, 7, 10, 3, 1, 9, 4, 6]; // hook order: leaders 5, 8, 10
const S1 = [4, 7, 2, 9, 1, 10, 3, 8, 5, 6]; // swap example: 4 leaders
const S2 = [7, 4, 2, 9, 1, 10, 3, 8, 5, 6]; // after the swap: 3 leaders
const CNT = [362880, 1026576, 1172700, 723680, 269325, 63273, 9450, 870, 45, 1]; // orders of 10 runners with k leaders

const isLeader = (o: number[], i: number) => o.slice(0, i).every((h) => h < o[i]);
const nLeaders = (o: number[]) => o.filter((_, i) => isLeader(o, i)).length;
const sweepP = (f: number, f0: number, f1: number, n: number) => Math.max(0, Math.min(1, (f - f0) / (f1 - f0))) * n;
const countAt = (o: number[], p: number) => o.filter((_, i) => isLeader(o, i) && i + 0.5 <= p).length;

// ---------- small helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Letter: React.FC<{ x: number; y: number; start: number; end?: number; ch: string; color?: string }> = ({ x, y, start, end, ch, color = RED }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: o }}>
      {ch}
    </div>
  );
};

const starPts = (cx: number, cy: number, r: number) =>
  range(10).map((k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5; const rr = k % 2 ? r * 0.45 : r; return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`; }).join(' ');

// ---------- the runner row ----------

type StarSpec = [number, number?] | null;
type RunnersProps = {
  order: number[]; x0: number; base: number; bw: number; gap: number; unit: number; hmin: number;
  label?: number; // label font size (0 = none)
  sweep?: [number, number]; // left-to-right star sweep between these frames
  stars?: StarSpec[]; // explicit [on, off?] frames per bar (used when no sweep)
  slot?: (i: number) => number; lift?: (i: number) => number; front?: number[];
  rings?: { i: number; color: string; start: number }[];
  o?: number; start?: number; dash?: boolean; starR?: number;
};

const Runners: React.FC<RunnersProps> = ({ order, x0, base, bw, gap, unit, hmin, label = 48, sweep, stars, slot, lift, front = [], rings = [], o = 1, start = 0, dash = true, starR }) => {
  const f = useCurrentFrame();
  const n = order.length;
  const hh = (i: number) => hmin + unit * order[i];
  const sl = (i: number) => (slot ? slot(i) : i);
  const spec: StarSpec[] = order.map((_, i) => {
    if (sweep) return isLeader(order, i) ? [sweep[0] + ((sweep[1] - sweep[0]) * (i + 0.5)) / n] : null;
    return stars ? stars[i] ?? null : null;
  });
  const idx = range(n).sort((a, b) => Number(front.includes(a)) - Number(front.includes(b)));
  const r = starR ?? Math.max(13, bw * 0.28);
  let dashEl: React.ReactNode = null;
  if (sweep && dash) {
    const p = sweepP(f, sweep[0], sweep[1], n);
    if (p > 0.05 && p < n - 0.02) {
      const mx = Math.max(...order.filter((_, i) => i + 0.5 <= p), 0);
      const xe = x0 + p * (bw + gap) - gap / 2;
      if (mx > 0) dashEl = <line x1={x0 - 14} x2={xe} y1={base - hmin - unit * mx} y2={base - hmin - unit * mx} stroke={VIO} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />;
      dashEl = <g>{dashEl}<polygon points={`${xe},${base + 8} ${xe - 14},${base + 36} ${xe + 14},${base + 36}`} fill={VIO} /></g>;
    }
  }
  return (
    <g opacity={o * ease(f, start, 10)}>
      <line x1={x0 - 30} x2={x0 + n * (bw + gap)} y1={base + 2} y2={base + 2} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
      {idx.map((i) => {
        const x = x0 + sl(i) * (bw + gap) - (lift ? 0 : 0);
        const h = hh(i);
        const lf = lift ? lift(i) : 0;
        const y = base - h - lf;
        const sp = spec[i];
        const on = sp ? ease(f, sp[0], 8) * (sp[1] !== undefined ? 1 - ease(f, sp[1], 8) : 1) : 0;
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw} height={h} rx={Math.min(16, bw / 3)} fill={BAR} stroke="#fff" strokeWidth={3} />
            <rect x={x} y={y} width={bw} height={h} rx={Math.min(16, bw / 3)} fill={GREEN} opacity={on} />
            {label > 0 && (
              <text x={x + bw / 2} y={y + h - label * 0.55} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={label} fill={on > 0.5 ? '#fff' : '#5b6272'}>
                {order[i]}
              </text>
            )}
          </g>
        );
      })}
      {rings.map((rg, k) => {
        const i = rg.i;
        const e = ease(f, rg.start, 10);
        if (e <= 0) return null;
        const x = x0 + sl(i) * (bw + gap);
        const lf = lift ? lift(i) : 0;
        return <rect key={k} x={x - 9} y={base - hh(i) - lf - 9} width={bw + 18} height={hh(i) + 18} rx={Math.min(20, bw / 3 + 4)} fill="none" stroke={rg.color} strokeWidth={7} opacity={e} />;
      })}
      {dashEl}
      {idx.map((i) => {
        const sp = spec[i];
        if (!sp) return null;
        const x = x0 + sl(i) * (bw + gap) + bw / 2;
        const lf = lift ? lift(i) : 0;
        const top = base - hh(i) - lf;
        const pOn = pop(f, sp[0]);
        if (f < sp[0]) return null;
        const off = sp[1] !== undefined && f >= sp[1];
        if (off) {
          const e = ease(f, sp[1] as number, 16);
          if (e >= 1) return null;
          return <polygon key={i} points={starPts(x, top - r - 8 - e * 40, r)} fill={RED} stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={1 - e} />;
        }
        return (
          <g key={i} transform={`translate(${x} ${top - r - 8}) scale(${pOn}) translate(${-x} ${-(top - r - 8)})`}>
            <polygon points={starPts(x, top - r - 8, r)} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

const FULL = { x0: 260, base: 780, bw: 110, gap: 30, unit: 42, hmin: 40, label: 52 };

const Counter: React.FC<{ n: number; start: number; end?: number; x?: number; y?: number; word?: string }> = ({ n, start, end, x = 1400, y = 112, word = 'Leaders' }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const odd = n % 2 === 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 18, background: C.card, borderRadius: 999, padding: '10px 18px 10px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 48, fontWeight: 900 }}>{word}: {n}</span>
      <span style={{ fontSize: 40, fontWeight: 900, color: '#fff', background: odd ? VIO : C.muted, borderRadius: 999, padding: '4px 22px' }}>{odd ? 'ODD' : 'EVEN'}</span>
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; odd: boolean; children: React.ReactNode; size?: number }> = ({ x, y, start, end, odd, children, size = 48 }) => (
  <Words x={x} y={y} start={start} end={end} size={size} w={640} color={odd ? VIO : C.muted} weight={900}>{children}</Words>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f0 = at(scene, 0, 0.08);
  const f1 = at(scene, 0, 0.9);
  const p = sweepP(f, f0, f1, 10);
  const pulse = 1 + 0.06 * Math.sin(Math.max(0, f - at(scene, 1, 0.1)) / 5);
  return (
    <>
      <Stage><Runners order={H} {...FULL} sweep={[f0, f1]} /></Stage>
      <Counter n={countAt(H, p)} start={f0} />
      <Words x={100} y={125} start={at(scene, 0, 0.5)} end={at(scene, 1, 0)} size={46} w={640} color={C.muted}>Most likely count: 3</Words>
      <div style={{ position: 'absolute', left: 560, top: 130, opacity: ease(f, at(scene, 1, 0.1), 12), transform: `scale(${pulse})`, transformOrigin: 'left center', display: 'flex', gap: 22, alignItems: 'center', background: C.card, borderRadius: 999, padding: '10px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: VIO }}>Odd</span> or <span style={{ color: C.muted }}>even</span>?
      </div>
    </>
  );
};

const QCH = ['\\dfrac{2}{5}', '\\dfrac{9}{20}', '\\dfrac{1}{2}', '\\dfrac{11}{20}', '\\dfrac{3}{5}'];

const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {QCH.map((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: x + col * 300, top: y + row * 150, width: 280, height: 130, background: C.card, borderRadius: 20, padding: '0 24px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </>
  );
};

const SMALL = { x0: 110, base: 735, bw: 64, gap: 14, unit: 19, hmin: 50, label: 48 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = ease(f, at(scene, 1, 0.55), 12);
  const bx0 = SMALL.x0 - 6;
  const bx1 = SMALL.x0 + 4 * (SMALL.bw + SMALL.gap) - SMALL.gap + 6;
  return (
    <>
      <Card x={80} y={135} w={1760} h={300} start={2} />
      <Words x={120} y={152} start={at(scene, 0, 0.1)} size={46} w={1680} weight={700}>Ten runners of different heights, in a row, random order.</Words>
      <div style={{ position: 'absolute', left: 120, top: 218, fontSize: 46, fontWeight: 700, width: 1680, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        A <Mark on={at(scene, 1, 0.35)}>leader</Mark> is taller than every runner to their left.
      </div>
      <Words x={120} y={284} start={at(scene, 2, 0.1)} size={46} w={1680} weight={700}>The leftmost runner is always a leader.</Words>
      <Words x={120} y={350} start={at(scene, 3, 0.1)} size={50} w={1680} weight={900} color={VIO}>P(number of leaders is odd) = ?</Words>
      <Stage>
        <Runners order={H} {...SMALL} start={at(scene, 0, 0.3)} stars={[[at(scene, 2, 0.45)], null, null, null, [at(scene, 1, 0.7)], null, null, null, null, null]} rings={[{ i: 4, color: AMB, start: at(scene, 1, 0.6) }]} />
        {br > 0 && (
          <g opacity={br} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${bx0} 520 L ${bx0} 505 L ${bx1} 505 L ${bx1} 520`} />
            <path d={`M ${SMALL.x0 + 4 * (SMALL.bw + SMALL.gap) - SMALL.gap / 2} 505 L ${SMALL.x0 + 4 * (SMALL.bw + SMALL.gap) + SMALL.bw / 2} 470`} opacity={0} />
          </g>
        )}
      </Stage>
      <Words x={bx0} y={462} start={at(scene, 1, 0.6)} end={at(scene, 2, 0)} size={34} w={330} color={VIO}>not taller than 10</Words>
      <ChoiceGrid x={920} y={455} start={(i) => [at(scene, 4, 0.05), at(scene, 4, 0.37), at(scene, 4, 0.68), at(scene, 5, 0.05), at(scene, 5, 0.5)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f0 = at(scene, 0, 0.2);
  const f1 = at(scene, 0, 0.92);
  const p = sweepP(f, f0, f1, 10);
  return (
    <>
      <Stage><Runners order={H} {...FULL} sweep={[f0, f1]} /></Stage>
      <Counter n={countAt(H, p)} start={f0 - 10} word="Stars" />
      <Words x={120} y={238} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={42} w={520} color={VIO}>tallest so far</Words>
      <Card x={100} y={120} w={1180} h={110} start={at(scene, 1, 0.05)} border={VIO} />
      <Tx x={140} y={140} start={at(scene, 1, 0.1)} tex={'P(\\text{number of stars is odd}) = {?}'} size={54} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const makePause = (text: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      {withChoices && <ChoiceGrid x={120} y={520} start={() => 10} />}
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = { bw: 150, gap: 60, unit: 150, hmin: 60, base: 700, label: 60 };
  const bs = at(scene, 3, 0.5);
  const b = at(scene, 3, 0.05);
  return (
    <>
      <Words x={100} y={300} start={at(scene, 0, 0.35)} end={at(scene, 1, 0.1)} size={70} w={900} color={VIO} weight={900}>Shrink it, find the pattern</Words>
      <Stage>
        <Runners order={[1, 2]} x0={170} {...P} start={at(scene, 1, 0.3)} stars={[[at(scene, 2, 0.4)], [at(scene, 2, 0.6)]]} />
        <Runners order={[2, 1]} x0={740} {...P} start={b} stars={[[bs], null]} />
      </Stage>
      <Words x={150} y={725} start={at(scene, 1, 0.45)} end={at(scene, 2, 0)} size={44} w={200} color={C.muted}>short</Words>
      <Words x={360} y={725} start={at(scene, 1, 0.45)} end={at(scene, 2, 0)} size={44} w={200} color={C.muted}>tall</Words>
      <Tag x={150} y={150} start={at(scene, 2, 0.7)} odd={false}>2 leaders: even</Tag>
      <Tag x={720} y={150} start={at(scene, 3, 0.75)} odd>1 leader: odd</Tag>
      <Words x={1330} y={260} start={at(scene, 4, 0.2)} size={50} w={520} color={VIO} weight={900}>odd: 1 out of 2</Words>
      <Tx x={1420} y={360} start={at(scene, 4, 0.45)} tex={'\\dfrac{1}{2}'} size={170} color={VIO} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const PERMS3: { o: number[]; col: number; row: number; line: number; a: number; b: number }[] = [
  { o: [1, 2, 3], col: 0, row: 0, line: 1, a: 0.25, b: 0.85 },
  { o: [3, 1, 2], col: 0, row: 1, line: 2, a: 0.1, b: 0.45 },
  { o: [3, 2, 1], col: 0, row: 2, line: 2, a: 0.5, b: 0.85 },
  { o: [1, 3, 2], col: 1, row: 0, line: 3, a: 0.0, b: 0.3 },
  { o: [2, 1, 3], col: 1, row: 1, line: 3, a: 0.33, b: 0.63 },
  { o: [2, 3, 1], col: 1, row: 2, line: 3, a: 0.66, b: 0.95 },
];

const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = ease(f, at(scene, 4, 0.05), 12);
  return (
    <>
      <Stage>
        {PERMS3.map((r, k) => (
          <Runners key={k} order={r.o} x0={130 + r.col * 670} base={330 + r.row * 215} bw={84} gap={18} unit={46} hmin={20} label={48}
            start={at(scene, 0, 0.35 + k * 0.08)} sweep={[at(scene, r.line, r.a), at(scene, r.line, r.b)]} dash={false} />
        ))}
        {out > 0 && <rect x={95} y={118} width={660} height={700} rx={30} fill="none" stroke={VIO} strokeWidth={8} opacity={out} />}
      </Stage>
      {PERMS3.map((r, k) => (
        <Tag key={k} x={440 + r.col * 670} y={258 + r.row * 215} start={at(scene, r.line, r.b)} odd={nLeaders(r.o) % 2 === 1} size={44}>
          {nLeaders(r.o)} {nLeaders(r.o) === 1 ? 'leader' : 'leaders'}
        </Tag>
      ))}
      <Words x={1450} y={250} start={at(scene, 4, 0.1)} size={48} w={420} color={VIO} weight={900}>odd: 3 of 6</Words>
      <Tx x={1440} y={350} start={at(scene, 4, 0.4)} tex={'\\dfrac{3}{6} = \\dfrac{1}{2}'} size={84} color={VIO} />
    </>
  );
};

const PERM4 = (() => {
  const out: number[][] = [];
  const rec = (cur: number[], rest: number[]) => { if (!rest.length) { out.push(cur); return; } rest.forEach((r, i) => rec([...cur, r], rest.filter((_, j) => j !== i))); };
  rec([], [1, 2, 3, 4]);
  return out.sort((a, b) => nLeaders(a) - nLeaders(b) || a.join('').localeCompare(b.join('')));
})();
const GCOL = ['', C.blue, AMB, GREEN, '#14b8c4'];

const Sol1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gStart = [0, at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 1, 0.55)];
  const out = ease(f, at(scene, 4, 0), 10);
  const hi = ease(f, at(scene, 3, 0.1), 10);
  const cnt = [0, 6, 11, 6, 1];
  const cards = [['2 runners', 0.1], ['3 runners', 0.3], ['4 runners', 0.5]] as const;
  return (
    <>
      <div style={{ opacity: 1 - out, position: 'absolute', inset: 0 }}>
        {PERM4.map((o, i) => {
          const g = nLeaders(o);
          const col = i % 6;
          const row = Math.floor(i / 6);
          const lit = f >= gStart[g];
          const odd = g % 2 === 1;
          return (
            <div key={i} style={{ ...fadeUp(f, at(scene, 0, 0.1) + i * 2, 10), position: 'absolute', left: 90 + col * 164, top: 170 + row * 98, width: 150, height: 84, borderRadius: 18, background: lit ? GCOL[g] : C.card, color: lit ? '#fff' : C.ink, border: `6px solid ${odd && hi > 0.5 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, letterSpacing: 5, boxSizing: 'border-box' }}>
              {o.join('')}
            </div>
          );
        })}
        {[1, 4, 2, 3].map((g, k) => (
          <Words key={g} x={1180} y={180 + k * 100} start={gStart[g]} size={50} w={680} color={GCOL[g]} weight={900}>
            {g} {g === 1 ? 'leader' : 'leaders'}: {cnt[g]}
          </Words>
        ))}
        <Tx x={140} y={600} start={at(scene, 3, 0.15)} tex={'6 + 6 = 12 = \\dfrac{1}{2}\\times 24'} size={72} color={VIO} />
      </div>
      {cards.map(([t, a], i) => (
        <div key={t}>
          <Card x={120 + i * 600} y={200} w={540} h={340} start={at(scene, 4, a)} />
          <Words x={160 + i * 600} y={225} start={at(scene, 4, a + 0.02)} size={52} w={460} color={C.muted}>{t}</Words>
          <Tx x={265 + i * 600} y={300} start={at(scene, 4, a + 0.05)} tex={'\\dfrac{1}{2}'} size={88} color={VIO} />
        </div>
      ))}
      <Words x={120} y={640} start={at(scene, 4, 0.78)} size={80} w={1700} color={VIO} weight={900}>Pattern ... but is it a proof?</Words>
    </>
  );
};

const Sol2Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f0 = at(scene, 1, 0.2);
  const f1 = at(scene, 1, 0.85);
  const sw = at(scene, 2, 0.02);
  const t = ease(f, sw, 26);
  const p = sweepP(f, f0, f1, 10);
  const n = f >= sw + 14 ? 3 : countAt(S1, p);
  const st = (i: number): StarSpec => [f0 + ((f1 - f0) * (i + 0.5)) / 10];
  const stars: StarSpec[] = S1.map((_, i) => (isLeader(S1, i) ? st(i) : null));
  stars[0] = [st(0)![0], sw + 14];
  const ar = ease(f, at(scene, 0, 0.45), 12) * (1 - ease(f, sw - 4, 8));
  return (
    <>
      <Stage>
        <Runners order={S1} {...FULL} stars={stars} slot={(i) => (i === 0 ? t : i === 1 ? 1 - t : i)} lift={(i) => (i === 0 ? Math.sin(Math.PI * t) * 60 : 0)} front={[0]} start={at(scene, 0, 0.05)} />
        {ar > 0 && (
          <g opacity={ar} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round">
            <path d="M 320 345 Q 400 250 480 345" />
            <polygon points="320,365 300,332 340,332" fill={VIO} />
            <polygon points="480,365 460,332 500,332" fill={VIO} />
          </g>
        )}
      </Stage>
      <Words x={100} y={130} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={54} w={900} color={VIO} weight={900}>swap the first two</Words>
      <Counter n={n} start={f0 - 10} />
      <div style={{ display: 'none' }}>{p}</div>
    </>
  );
};

const PW = { bw: 72, gap: 12, unit: 24, hmin: 30, base: 640, label: 48 };
const PSL = PW.bw + PW.gap;
const PR = Math.max(13, PW.bw * 0.28);
const pTop = (h: number) => PW.base - PW.hmin - PW.unit * h;
const allOn = (o: number[]): StarSpec[] => o.map((_, i) => (isLeader(o, i) ? [-100] : null));

const Sol2Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n3 = at(scene, 3, 0);
  const n4 = at(scene, 4, 0);
  const n5 = at(scene, 5, 0);
  const brk = ease(f, at(scene, 3, 0.1), 12) * (1 - ease(f, n5, 10));
  const chk = ease(f, at(scene, 4, 0.4), 12);
  const pan = (L: boolean) => {
    const x0 = L ? 120 : 1020;
    const o = L ? S1 : S2;
    return (
      <Runners order={o} x0={x0} {...PW} stars={allOn(o)} start={2}
        rings={[
          { i: L ? 1 : 0, color: GREEN, start: at(scene, 0, 0.5) },
          ...(L ? [{ i: 0, color: AMB, start: at(scene, 2, 0.3) }] : []),
        ]} />
    );
  };
  const bx = (L: boolean) => (L ? 120 : 1020);
  return (
    <>
      <Stage>
        {pan(true)}
        {pan(false)}
        {[true, false].map((L) => (
          <g key={String(L)}>
            <g opacity={brk} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M ${bx(L) - 4} 384 L ${bx(L) - 4} 364 L ${bx(L) + 2 * PSL - PW.gap + 4} 364 L ${bx(L) + 2 * PSL - PW.gap + 4} 384`} />
            </g>
            {[3, 5].map((i) => (
              <g key={i} opacity={chk} transform={`translate(${bx(L) + i * PSL + PW.bw / 2} ${pTop(S1[i]) - 2 * PR - 36})`}>
                <circle r={22} fill={GREEN} />
                <path d="M -11 1 L -3 10 L 12 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </g>
        ))}
      </Stage>
      <Words x={120} y={150} start={at(scene, 0, 0.2)} size={52} w={600} color={C.muted} weight={900}>before: 4 stars</Words>
      <Words x={1020} y={150} start={at(scene, 0, 0.25)} size={52} w={600} color={C.muted} weight={900}>after: 3 stars</Words>
      <Words x={120} y={680} start={at(scene, 1, 0.1)} end={n3} size={44} w={780} color={GREEN}>7 beats the 4 before it</Words>
      <Words x={1020} y={680} start={at(scene, 1, 0.45)} end={n3} size={44} w={780} color={GREEN}>7 is first: a leader</Words>
      <Words x={120} y={745} start={at(scene, 2, 0.1)} end={n3} size={44} w={780} color={AMB}>4 leads, standing first</Words>
      <Words x={1020} y={745} start={at(scene, 2, 0.35)} end={n3} size={44} w={780} color={RED}>4 is second: no star</Words>
      <Words x={bx(true) - 20} y={300} start={at(scene, 3, 0.15)} end={n4} size={40} w={420} color={VIO}>same two runners</Words>
      <Words x={bx(false) - 20} y={300} start={at(scene, 3, 0.15)} end={n4} size={40} w={420} color={VIO}>same two runners</Words>
      <Words x={120} y={680} start={at(scene, 3, 0.45)} end={n4} size={44} w={780} color={VIO}>same group to the left</Words>
      <Words x={1020} y={680} start={at(scene, 3, 0.45)} end={n4} size={44} w={780} color={VIO}>same group to the left</Words>
      <Words x={120} y={680} start={at(scene, 4, 0.3)} end={n5} size={44} w={780} color={GREEN}>tallest so far: same</Words>
      <Words x={1020} y={680} start={at(scene, 4, 0.3)} end={n5} size={44} w={780} color={GREEN}>tallest so far: same</Words>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', opacity: ease(f, at(scene, 5, 0.25), 10), transform: `scale(${0.8 + 0.2 * pop(f, at(scene, 5, 0.25))})` }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '12px 56px', fontSize: 78, fontWeight: 900 }}>+1 or −1</div>
      </div>
    </>
  );
};

const MiniPair: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const m = { bw: 30, gap: 8, unit: 12, hmin: 12, label: 0 };
  return (
    <Stage>
      <g opacity={o}>
        <rect x={x} y={y} width={420} height={250} rx={24} fill={C.card} stroke={VIO} strokeWidth={5} />
        <rect x={x + 1000 - 1000} y={y} width={0} height={0} />
        <Runners order={S1} x0={x + 30} base={y + 195} {...m} stars={allOn(S1)} dash={false} />
        <text x={x + 210} y={y + 235} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={34} fill={VIO} />
      </g>
    </Stage>
  );
};

const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o01 = 1 - ease(f, at(scene, 2, 0), 10);
  const gridOut = 1 - ease(f, at(scene, 5, 0), 10);
  const wob = Math.sin(f / 9) * 6;
  const CW = 300;
  const pairs = range(12);
  return (
    <>
      <div style={{ opacity: o01 }}>
        <Pill x={470} y={170} color={VIO} style={{ fontSize: 62, padding: '10px 50px', opacity: ease(f, at(scene, 0, 0.1), 10) }}>ODD</Pill>
        <Pill x={1040} y={170} color={C.muted} style={{ fontSize: 62, padding: '10px 50px', opacity: ease(f, at(scene, 0, 0.1), 10) }}>EVEN</Pill>
        <Stage>
          <g opacity={ease(f, at(scene, 0, 0.3), 12)} stroke={C.ink} strokeWidth={9} strokeLinecap="round" fill="none">
            <path d={`M 770 ${215 + wob * 0} L 1020 215`} />
            <polygon points="800,215 830,190 830,240" fill={C.ink} stroke="none" />
            <polygon points="1000,215 970,190 970,240" fill={C.ink} stroke="none" />
          </g>
        </Stage>
        <Words x={380} y={330} start={at(scene, 1, 0.3)} size={50} w={460} color={VIO}>one order</Words>
        <Words x={1090} y={330} start={at(scene, 1, 0.3)} size={50} w={460} color={C.muted}>its partner</Words>
        <MiniPair x={350} y={400} start={at(scene, 1, 0.2)} />
        <MiniPair x={1010} y={400} start={at(scene, 1, 0.35)} />
        <Words x={890} y={470} start={at(scene, 1, 0.5)} size={44} w={260} color={C.ink} align="center">swap</Words>
        <Words x={890} y={560} start={at(scene, 1, 0.65)} size={44} w={260} color={C.ink} align="center">swap back</Words>
        <Stage>
          <g opacity={ease(f, at(scene, 1, 0.45), 12)} fill={C.ink} stroke={C.ink} strokeWidth={8} strokeLinecap="round">
            <line x1={790} y1={540} x2={980} y2={540} />
            <polygon points="1000,540 970,520 970,560" stroke="none" />
            <polygon points="770,540 800,520 800,560" stroke="none" />
          </g>
        </Stage>
      </div>
      <div style={{ opacity: gridOut, position: 'absolute', inset: 0 }}>
        {pairs.map((k) => {
          const col = k % 4;
          const row = Math.floor(k / 4);
          const s = at(scene, 2, 0.1) + k * 4;
          return (
            <div key={k} style={{ ...fadeUp(f, s, 10), position: 'absolute', left: 100 + col * (CW + 14), top: 190 + row * 150, width: CW, height: 120, borderRadius: 22, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
              <div style={{ width: 110, height: 76, borderRadius: 16, background: VIO, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>odd</div>
              <div style={{ fontSize: 46, fontWeight: 900 }}>⇄</div>
              <div style={{ width: 110, height: 76, borderRadius: 16, background: C.muted, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>even</div>
            </div>
          );
        })}
        <Words x={100} y={660} start={at(scene, 2, 0.5)} size={52} w={1500} color={VIO} weight={900}>every pair: one odd, one even</Words>
        <Tx x={1530} y={250} start={at(scene, 3, 0.35)} tex={'\\dfrac{1}{2}'} size={110} color={VIO} />
        <Words x={1460} y={170} start={at(scene, 3, 0.3)} size={44} w={400} color={VIO} weight={900}>half are odd</Words>
        <Answer x={1640} y={690} value="C" start={at(scene, 4, 1) - 4} chime={CHIME} />
      </div>
      <Card x={160} y={190} w={1500} h={150} start={at(scene, 5, 0.1)} border={GREEN} />
      <Words x={200} y={210} start={at(scene, 5, 0.15)} size={56} w={1420} color={GREEN} weight={900}>Shrink: find the pattern</Words>
      <Words x={200} y={272} start={at(scene, 5, 0.2)} size={44} w={1420} color={C.muted}>shrinking shows what to prove</Words>
      <Card x={160} y={400} w={1500} h={150} start={at(scene, 5, 0.5)} border={VIO} />
      <Words x={200} y={420} start={at(scene, 5, 0.55)} size={56} w={1420} color={VIO} weight={900}>Swap: prove it for any number</Words>
      <Words x={200} y={482} start={at(scene, 5, 0.6)} size={44} w={1420} color={C.muted}>of runners</Words>
    </>
  );
};

// ---------- traps ----------

const Chips: React.FC<{ start: number; end?: number; mode: 'odd' | 'even'; circ: number }> = ({ start, end, mode, circ }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      {range(5).map((i) => {
        const hit = (i + 1) % 2 === (mode === 'odd' ? 1 : 0);
        const e = hit ? ease(f, circ + i * 4, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 270 + i * 122, top: 175, width: 100, height: 100, borderRadius: 22, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, border: `6px solid ${e > 0 ? (mode === 'odd' ? VIO : C.muted) : 'transparent'}`, color: e > 0 ? (mode === 'odd' ? VIO : C.muted) : C.ink, boxSizing: 'border-box' }}>{i + 1}</div>
        );
      })}
    </div>
  );
};

const BarChart: React.FC<{ start: number; end?: number; color: (k: number) => string; grow?: number }> = ({ start, end, color, grow = 18 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  const x0 = 150;
  const base = 720;
  const bw = 100;
  const gap = 20;
  const mh = 300;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={x0 - 20} x2={x0 + 10 * (bw + gap)} y1={base + 3} y2={base + 3} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
          {CNT.map((c, k) => {
            const h = Math.max(4, (c / 1172700) * mh) * ease(f, start + k * 3, grow);
            return (
              <g key={k}>
                <rect x={x0 + k * (bw + gap)} y={base - h} width={bw} height={h} rx={12} fill={color(k + 1)} />
                <text x={x0 + k * (bw + gap) + bw / 2} y={base + 48} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>{k + 1}</text>
              </g>
            );
          })}
        </g>
      </Stage>
    </>
  );
};

const Scale: React.FC<{ cx: number; cy: number; tilt: number; o: number; good?: boolean }> = ({ cx, cy, tilt, o, good }) => {
  if (o <= 0) return null;
  const a = (tilt * Math.PI) / 180;
  const L: [number, number] = [cx - 330 * Math.cos(a), cy - 330 * Math.sin(a)];
  const R: [number, number] = [cx + 330 * Math.cos(a), cy + 330 * Math.sin(a)];
  const pan = (p: [number, number], label: string, col: string) => (
    <g>
      <line x1={p[0]} y1={p[1]} x2={p[0] - 120} y2={p[1] + 130} stroke={C.ink} strokeWidth={5} />
      <line x1={p[0]} y1={p[1]} x2={p[0] + 120} y2={p[1] + 130} stroke={C.ink} strokeWidth={5} />
      <rect x={p[0] - 150} y={p[1] + 126} width={300} height={96} rx={24} fill={col} />
      <text x={p[0]} y={p[1] + 176} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={58} fill="#fff">{label}</text>
    </g>
  );
  return (
    <Stage>
      <g opacity={o}>
        <polygon points={`${cx},${cy} ${cx - 90},${cy + 330} ${cx + 90},${cy + 330}`} fill={C.line} />
        <rect x={cx - 150} y={cy + 322} width={300} height={22} rx={11} fill={C.line} />
        <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke={good ? GREEN : C.ink} strokeWidth={14} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={24} fill={good ? GREEN : C.ink} />
        {pan(L, 'ODD', VIO)}
        {pan(R, 'EVEN', C.muted)}
      </g>
    </Stage>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o2 = at(scene, 2, 0);
  const o3 = at(scene, 3, 0);
  const o5 = at(scene, 5, 0);
  const o6 = at(scene, 6, 0);
  const tilt = (a: number, b: number, v: number) => v * ease(f, a, 24) * (1 - ease(f, b, 12));
  const dTilt = -13 * ease(f, at(scene, 3, 0.2), 26);
  void tilt;
  return (
    <>
      {/* E */}
      <Letter x={150} y={225} start={at(scene, 0, 0.05)} end={o2} ch="E" />
      <Chips start={at(scene, 0, 0.1)} end={o2} mode="odd" circ={at(scene, 0, 0.4)} />
      <Tx x={950} y={170} start={at(scene, 0, 0.6)} end={o2} tex={'\\dfrac{3}{5}'} size={92} color={RED} />
      <Words x={1130} y={195} start={at(scene, 0, 0.65)} end={o2} size={44} w={720} color={RED}>3 of 5 are odd</Words>
      <BarChart start={at(scene, 1, 0.2)} end={o2} color={() => '#a9b0c2'} />
      <Words x={1400} y={400} start={at(scene, 1, 0.55)} end={o2} size={46} w={470} color={RED} weight={900}>not equally likely!</Words>
      <Words x={300} y={365} start={at(scene, 1, 0.7)} end={o2} size={40} w={400} color={C.muted}>3: most likely</Words>
      <Stage><XMark at={[1630, 340]} size={56} opacity={ease(f, at(scene, 1, 0.55), 10) * (1 - ease(f, o2, 10))} /></Stage>
      {/* A */}
      <Letter x={150} y={225} start={at(scene, 2, 0.05)} end={o3} ch="A" />
      <Chips start={at(scene, 2, 0.1)} end={o3} mode="even" circ={at(scene, 2, 0.3)} />
      <Tx x={950} y={170} start={at(scene, 2, 0.5)} end={o3} tex={'\\dfrac{2}{5}'} size={92} color={RED} />
      <Words x={1130} y={195} start={at(scene, 2, 0.55)} end={o3} size={44} w={720} color={RED}>2 of 5 are even</Words>
      {/* D, B */}
      <Letter x={150} y={200} start={at(scene, 3, 0.05)} end={at(scene, 4, 0)} ch="D" />
      <Tx x={250} y={165} start={at(scene, 3, 0.1)} end={at(scene, 4, 0)} tex={'\\dfrac{11}{20} > \\dfrac{1}{2}'} size={72} color={RED} />
      <Letter x={150} y={200} start={at(scene, 4, 0.05)} end={o5} ch="B" />
      <Tx x={250} y={165} start={at(scene, 4, 0.1)} end={o5} tex={'\\dfrac{9}{20} < \\dfrac{1}{2}'} size={72} color={RED} />
      <Scale cx={960} cy={360} tilt={f < at(scene, 4, 0) ? dTilt : -13 + 26 * ease(f, at(scene, 4, 0.15), 26)} o={ease(f, o3, 10) * (1 - ease(f, o5, 10))} />
      <Stage>
        <XMark at={[1630, 250]} size={56} opacity={ease(f, at(scene, 3, 0.7), 10) * (1 - ease(f, at(scene, 4, 0), 8))} />
        <XMark at={[1630, 250]} size={56} opacity={ease(f, at(scene, 4, 0.7), 10) * (1 - ease(f, o5, 10))} />
      </Stage>
      <Words x={1060} y={140} start={at(scene, 3, 0.3)} end={at(scene, 4, 0)} size={44} w={500} color={C.muted}>leans toward odd</Words>
      <Words x={1060} y={140} start={at(scene, 4, 0.3)} end={o5} size={44} w={500} color={C.muted}>leans toward even</Words>
      {/* totals */}
      <BarChart start={at(scene, 5, 0.05)} end={o6} color={(k) => (k % 2 ? VIO : '#a9b0c2')} grow={10} />
      <Card x={1300} y={280} w={560} h={110} start={at(scene, 5, 0.55)} end={o6} border={VIO} />
      <Words x={1580} y={305} start={at(scene, 5, 0.6)} end={o6} size={48} w={560} align="center" color={VIO} weight={900}>odd: 1,814,400</Words>
      <Card x={1300} y={500} w={560} h={110} start={at(scene, 5, 0.7)} end={o6} border={C.muted} />
      <Words x={1580} y={525} start={at(scene, 5, 0.75)} end={o6} size={48} w={560} align="center" color={C.muted} weight={900}>even: 1,814,400</Words>
      <Words x={1580} y={400} start={at(scene, 5, 0.8)} end={o6} size={64} w={200} color={GREEN} weight={900} align="center">=</Words>
      {/* balanced */}
      <Scale cx={960} cy={330} tilt={0} o={ease(f, at(scene, 6, 0.1), 12)} good />
      <Check x={560} y={720} start={at(scene, 6, 0.5)}>no lean at all: exactly half</Check>
    </>
  );
};

// ---------- variant ----------

const V8 = [3, 6, 1, 8, 2, 5, 7, 4];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f0 = at(scene, 0, 0.3);
  const f1 = at(scene, 0, 0.95);
  const o = ease(f, at(scene, 1, 0.05), 12);
  return (
    <>
      <Stage><Runners order={V8} x0={375} base={800} bw={120} gap={30} unit={46} hmin={40} label={52} sweep={[f0, f1]} dash={false} start={2} /></Stage>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, background: C.card, borderRadius: 28, padding: '22px 44px', fontSize: 54, fontWeight: 800, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        8 runners. P(odd number of leaders <span style={{ color: VIO }}>AND</span> more than one) = ?
      </div>
    </>
  );
};

const Sol8 = { x0: 0, base: 520, bw: 76, gap: 16, unit: 26, hmin: 30, label: 48 };
const VA = [8, 3, 6, 1, 2, 5, 7, 4];
const VB = [3, 1, 8, 2, 5, 7, 4, 6];

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = at(scene, 4, 0.1);
  return (
    <>
      <Tx x={100} y={118} start={at(scene, 0, 0.25)} tex={'P(\\text{odd}) = \\dfrac{1}{2}'} size={64} color={VIO} />
      <Stage>
        <Runners order={VA} {...Sol8} x0={100} start={at(scene, 1, 0.15)} sweep={[at(scene, 1, 0.4), at(scene, 1, 0.9)]} dash={false} />
        <Runners order={VB} {...Sol8} x0={900} start={at(scene, 2, 0.1)} sweep={[at(scene, 2, 0.3), at(scene, 2, 0.8)]} dash={false}
          rings={[{ i: 0, color: AMB, start: at(scene, 2, 0.85) }, { i: 2, color: AMB, start: at(scene, 2, 0.9) }]} />
      </Stage>
      <Words x={100} y={545} start={at(scene, 1, 0.6)} size={44} w={700} color={GREEN} weight={900}>tallest first: 1 leader</Words>
      <Words x={900} y={545} start={at(scene, 2, 0.85)} size={44} w={800} color={AMB} weight={900}>tallest not first: 2 leaders</Words>
      <Tx x={100} y={640} start={at(scene, 3, 0.2)} end={eq} tex={'P(\\text{tallest first}) = \\dfrac{1}{8}'} size={68} color={GREEN} />
      <Tx x={100} y={640} start={eq} tex={'\\dfrac{1}{2} - \\dfrac{1}{8} = \\dfrac{3}{8}'} size={80} />
      <AnsChip x={1560} y={720} value="3/8" start={at(scene, 4, 1) - 4} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const AnsChip: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 170, top: y - 85, width: 340, height: 170, borderRadius: 85, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = at(scene, 2, 0.1);
  const wob = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Card x={160} y={180} w={1600} h={260} start={4} border={VIO} />
      <Words x={210} y={205} start={at(scene, 0, 0.1)} size={58} w={1500} weight={900}>Two kinds equally common?</Words>
      <Words x={210} y={295} start={at(scene, 0, 0.45)} size={58} w={1500} color={VIO} weight={900}>Find a swap that turns one into the other.</Words>
      <Pill x={560} y={520} color={VIO} style={{ fontSize: 66, padding: '12px 56px', opacity: ease(f, at(scene, 0, 0.7), 12) }}>ODD</Pill>
      <Pill x={1130} y={520} color={C.muted} style={{ fontSize: 66, padding: '12px 56px', opacity: ease(f, at(scene, 0, 0.7), 12) }}>EVEN</Pill>
      <Stage>
        <g stroke={C.ink} fill={C.ink} strokeWidth={9} strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.75), 12)}>
          <line x1={830} y1={560} x2={1090} y2={560} />
          <polygon points="1110,560 1078,536 1078,584" stroke="none" />
          <polygon points="810,560 842,536 842,584" stroke="none" />
        </g>
      </Stage>
      <Words x={460} y={650} start={at(scene, 1, 0.1)} size={54} w={1000} color={GREEN} weight={900}>swap back = undo: they pair up</Words>
      <div style={{ display: 'none' }}>{wob}</div>
      <SignOff start={so} text="Keep that pencil moving!" />
    </>
  );
};

const PQ = <>Ten runners, random order. What is the chance the number of leaders is <span style={{ color: VIO }}>odd</span>?</>;
const PQ2 = <>8 runners, random order. What is the chance the number of leaders is <span style={{ color: VIO }}>odd and more than one</span>?</>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PQ, true),
  'sol1-two': Sol1Two,
  'sol1-three': Sol1Three,
  'sol1-four': Sol1Four,
  'sol2-swap': Sol2Swap,
  'sol2-why': Sol2Why,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: makePause(PQ2, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the hook row, leaders starred. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Bet on', <span style={{ color: VIO }}>Three?</span>]}>
    <svg viewBox="0 0 680 560" style={{ width: '100%', height: 520 }}>
      <Runners order={H} x0={20} base={500} bw={52} gap={14} unit={34} hmin={26} label={34} stars={allOn(H)} dash={false} start={-10} starR={26} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void Check;
void Mark;
