import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-three-see-each-end';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const GOLD = '#f5b301';
const SLATE = '#94a3b8';
const VIO = '#7b61ff';
const RED = '#ef4343';
const OK = '#21c45d';
const INK = '#1e293b';

const ORDER = [3, 1, 5, 7, 2, 6, 4]; // exactly 3 viewers at each end
const isL = (o: number[], i: number) => o.slice(0, i).every((h) => h < o[i]);
const isR = (o: number[], i: number) => o.slice(i + 1).every((h) => h < o[i]);

// ---------- geometry ----------

type G = { cx0: number; pitch: number; base: number; bw: number; unit: number; hmin: number };
const MAIN: G = { cx0: 300, pitch: 180, base: 720, bw: 110, unit: 60, hmin: 90 };
const cxo = (g: G, i: number) => g.cx0 + i * g.pitch;
const hh = (g: G, r: number) => g.hmin + g.unit * r;
const topy = (g: G, r: number) => g.base - hh(g, r);

// ---------- small HTML helpers ----------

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
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o, whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Chip: React.FC<{ x: number; y: number; w: number; h?: number; start: number; fill?: string; color?: string; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h = 90, start, fill = C.card, color = INK, border, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, color, borderRadius: 999, border: `6px solid ${border ?? 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 10), transform: `scale(${0.85 + 0.15 * pop(f, start)})` }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- bars, badges, sight lines (SVG) ----------

type BarFx = { fill?: string; op?: number; dx?: number; txt?: string; stroke?: string; hide?: boolean };

const Bars: React.FC<{ g: G; order: number[]; label?: number; fx?: (i: number, r: number) => BarFx; floor?: boolean; labels?: boolean }> = ({ g, order, label = 48, fx, floor = true, labels = true }) => {
  const n = order.length;
  return (
    <g>
      {floor && <line x1={cxo(g, 0) - g.bw / 2 - 30} x2={cxo(g, n - 1) + g.bw / 2 + 30} y1={g.base + 3} y2={g.base + 3} stroke={C.line} strokeWidth={6} strokeLinecap="round" />}
      {order.map((r, i) => {
        const e = fx ? fx(i, r) : {};
        if (e.hide) return null;
        const x = cxo(g, i) - g.bw / 2 + (e.dx ?? 0);
        const y = topy(g, r);
        return (
          <g key={i} opacity={e.op ?? 1}>
            <rect x={x} y={y} width={g.bw} height={hh(g, r)} rx={Math.min(18, g.bw / 3)} fill={e.fill ?? SLATE} stroke={e.stroke} strokeWidth={e.stroke ? 8 : 0} />
            {labels && <text x={x + g.bw / 2} y={y + hh(g, r) - label * 0.75} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={label} fill={e.fill && e.fill !== SLATE ? '#fff' : INK}>{e.txt ?? r}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** Badge centred at (cx, cy). kind L = green "◀ sees", R = purple "sees ▶". compact = glyph only. */
const Badge: React.FC<{ cx: number; cy: number; kind: 'L' | 'R'; start: number; compact?: boolean; s?: number }> = ({ cx, cy, kind, start, compact, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = (compact ? 70 : 176) * s;
  const h = 64 * s;
  const p = pop(f, start);
  const txt = compact ? (kind === 'L' ? '◀' : '▶') : kind === 'L' ? '◀ sees' : 'sees ▶';
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={kind === 'L' ? GREEN : VIO} stroke="#fff" strokeWidth={3} />
      <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={40 * s} fill="#fff">{txt}</text>
    </g>
  );
};

/** Badges for the viewers of `order` ("L", "R" or "LR"); the bar's badges stack upward. */
const Badges: React.FC<{ g: G; order: number[]; kinds?: 'L' | 'R' | 'LR'; start: (i: number) => number; compact?: boolean; only?: number[] }> = ({ g, order, kinds = 'LR', start, compact, only }) => (
  <g>
    {order.map((r, i) => {
      if (only && !only.includes(i)) return null;
      const both = kinds === 'LR' && isL(order, i) && isR(order, i);
      const dy = compact ? 50 : 56;
      const y0 = topy(g, r) - dy;
      return (
        <g key={i}>
          {kinds.includes('L') && isL(order, i) && <Badge cx={cxo(g, i)} cy={y0} kind="L" start={start(i)} compact={compact} />}
          {kinds.includes('R') && isR(order, i) && <Badge cx={cxo(g, i)} cy={both ? y0 - dy - 12 : y0} kind="R" start={start(i)} compact={compact} />}
        </g>
      );
    })}
  </g>
);

/** Sight line from person i toward the left (-1) or right (+1) end; blocked by the first taller bar. */
const Sight: React.FC<{ g: G; order: number[]; i: number; dir: -1 | 1; start: number; o?: number; dur?: number }> = ({ g, order, i, dir, start, o = 1, dur = 20 }) => {
  const f = useCurrentFrame();
  const n = order.length;
  let k = -1;
  for (let j = i + dir; j >= 0 && j < n; j += dir) if (order[j] > order[i]) { k = j; break; }
  const blocked = k >= 0;
  const y = topy(g, order[i]) - 6;
  const x1 = cxo(g, i);
  const x2 = blocked ? cxo(g, k) - (dir * g.bw) / 2 : dir < 0 ? cxo(g, 0) - g.bw / 2 - 36 : cxo(g, n - 1) + g.bw / 2 + 36;
  const p = ease(f, start, dur);
  if (f < start) return null;
  const xe = x1 + (x2 - x1) * p;
  const col = blocked ? RED : dir < 0 ? GREEN : VIO;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y} x2={xe} y2={y} stroke={col} strokeWidth={7} strokeLinecap="round" strokeDasharray={blocked ? '16 12' : undefined} />
      {blocked && p >= 1 && <line x1={x2} y1={y - 22} x2={x2} y2={y + 22} stroke={RED} strokeWidth={10} strokeLinecap="round" />}
      {!blocked && p >= 1 && <polygon points={`${x2},${y} ${x2 - dir * 22},${y - 14} ${x2 - dir * 22},${y + 14}`} fill={col} />}
    </g>
  );
};

const QCH = ['\\dfrac{1}{252}', '\\dfrac{31}{5040}', '\\dfrac{17}{168}', '\\dfrac{841}{8100}', '\\dfrac{29}{90}'];

const ChoiceGrid: React.FC<{ x: number; y: number; cols?: number; cw?: number; ch?: number; ts?: number; start: (i: number) => number; green?: number }> = ({ x, y, cols = 2, cw = 430, ch = 122, ts = 52, start, green }) => {
  const f = useCurrentFrame();
  return (
    <>
      {QCH.map((c, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const s = start(i);
        const hl = f >= s && f < s + 40;
        const isC = green !== undefined && i === 2 && f >= green;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), position: 'absolute', left: x + col * (cw + 16), top: y + row * (ch + 16), width: cw, height: ch, background: isC ? OK : C.card, borderRadius: 20, padding: '0 24px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, border: `5px solid ${hl ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: isC ? '#fff' : C.ink }}>
            <span style={{ color: isC ? '#fff' : C.muted, fontSize: 44, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={ts} />
          </div>
        );
      })}
    </>
  );
};

const MoreLess: React.FC<{ x: number; y: number; start: number; pulseAt?: number; lit?: number }> = ({ x, y, start, pulseAt, lit }) => {
  const f = useCurrentFrame();
  const pulse = pulseAt !== undefined && f >= pulseAt ? 1 + 0.05 * Math.sin((f - pulseAt) / 5) : 1;
  const on = lit !== undefined && f >= lit;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 110, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${on ? OK : VIO}`, background: on ? OK : C.card, color: on ? '#fff' : VIO, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10), transform: `scale(${pulse})` }}>MORE</div>
      <div style={{ position: 'absolute', left: x, top: y + 140, width: 380, height: 110, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${VIO}`, background: C.card, color: VIO, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10) * (on ? 0.35 : 1), transform: `scale(${pulse})` }}>LESS</div>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Stage>
        <Bars g={MAIN} order={ORDER} />
        <Badges g={MAIN} order={ORDER} start={() => -30} />
      </Stage>
      <Words x={1500} y={150} start={at(scene, 0, 0.5)} size={46} w={380} color={C.muted}>Is the chance</Words>
      <Tx x={1500} y={205} start={at(scene, 0, 0.55)} tex={'\\text{over } \\dfrac{1}{10}\\,?'} size={64} />
      <MoreLess x={1500} y={430} start={at(scene, 0, 0.7)} pulseAt={at(scene, 1, 0.1)} />
    </>
  );
};

const SMALLG: G = { cx0: 150, pitch: 120, base: 830, bw: 84, unit: 34, hmin: 32 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SMALLG;
  const o = ORDER;
  const lOf = [0, 1, 2, 3];
  const rOf = [3, 4, 5, 6];
  const hi = (i: number) => (i === 0 || i === 6) && f >= at(scene, 3, 0.3);
  return (
    <>
      <Card x={60} y={100} w={1800} h={320} start={2} />
      <Words x={100} y={112} start={at(scene, 0, 0.1)} size={42} w={1720}>Seven people of different heights stand in a row, in random order.</Words>
      <Words x={100} y={166} start={at(scene, 1, 0.1)} size={42} w={1720}>A person sees the <span style={{ color: GREEN }}>left</span> end if taller than everyone to their left.</Words>
      <Words x={100} y={220} start={at(scene, 2, 0.1)} size={42} w={1720}>They see the <span style={{ color: VIO }}>right</span> end if taller than everyone to their right.</Words>
      <Words x={100} y={274} start={at(scene, 3, 0.1)} size={42} w={1720}>The person at each end always sees that end.</Words>
      <Words x={100} y={336} start={at(scene, 4, 0.1)} size={48} w={1720} weight={900}>P(exactly <span style={{ color: GREEN }}>3 ◀</span> and exactly <span style={{ color: VIO }}>3 ▶</span>) = ?</Words>
      <Stage>
        <Bars g={g} order={o} label={44} fx={(i) => (hi(i) ? { fill: GOLD } : {})} />
        {lOf.map((i) => <Sight key={`l${i}`} g={g} order={o} i={i} dir={-1} start={at(scene, 1, 0.25) + i * 6} o={f >= at(scene, 2, 0.05) ? 0.4 : 1} />)}
        {rOf.map((i) => <Sight key={`r${i}`} g={g} order={o} i={i} dir={1} start={at(scene, 2, 0.25) + (i - 3) * 6} />)}
        <Badges g={g} order={o} start={() => at(scene, 4, 0.5)} compact />
      </Stage>
      <Words x={300} y={g.base + 14} start={at(scene, 3, 0.3)} end={at(scene, 4, 0)} size={46} w={800} color={GOLD} weight={900}>gold = always sees its end</Words>
      <ChoiceGrid x={960} y={470} cols={3} cw={290} ch={150} start={(i) => [at(scene, 5, 0.1), at(scene, 5, 0.55), at(scene, 6, 0.1), at(scene, 7, 0.1), at(scene, 8, 0.1)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const o = ORDER;
  return (
    <>
      <Stage>
        <Bars g={MAIN} order={o} fx={(i) => (i === 2 ? { stroke: GOLD } : {})} />
        <Sight g={MAIN} order={o} i={2} dir={1} start={at(scene, 0, 0.4)} dur={30} />
      </Stage>
      <Words x={1500} y={290} start={at(scene, 0, 0.6)} size={44} w={400} color={RED}>5 is blocked by 7</Words>
      <Tx x={300} y={90} start={at(scene, 1, 0.1)} tex={'7! = 7\\times6\\times5\\times4\\times3\\times2\\times1 = 5040'} size={60} />
      <Chip x={1500} y={440} w={380} start={at(scene, 1, 0.55)} fill={GREEN}>3 ◀</Chip>
      <Chip x={1500} y={550} w={380} start={at(scene, 1, 0.65)} fill={VIO}>3 ▶</Chip>
      <Words x={1500} y={660} start={at(scene, 1, 0.7)} size={44} w={380} color={C.muted}>of 5040 orders</Words>
    </>
  );
};

const makePause = (text: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      {withChoices && <ChoiceGrid x={120} y={430} cols={3} cw={300} ch={160} ts={56} start={() => 10} />}
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

// --- Solution 1 ---

const WALL = '#475569';

const Sol1Tallest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ORDER;
  const g = MAIN;
  const t = 3; // index of the 7
  const sh = at(scene, 2, 0.15);
  const wall = at(scene, 4, 0.2);
  const sep = ease(f, wall, 20) * 28;
  const dxOf = (i: number) => (i < t ? -sep : i > t ? sep : 0);
  return (
    <>
      <Stage>
        {f >= sh && (
          <g>
            <rect x={cxo(g, 0) - 80 - sep} y={130} width={cxo(g, t) - 80 - cxo(g, 0) + 80 + 0} height={600} rx={24} fill={GREEN} opacity={0.14 * ease(f, sh, 12)} />
            <rect x={cxo(g, t) + 80 + sep} y={130} width={cxo(g, 6) + 80 - cxo(g, t) - 80} height={600} rx={24} fill={VIO} opacity={0.14 * ease(f, sh, 12)} />
          </g>
        )}
        <Bars g={g} order={o} fx={(i) => (i === t ? { fill: f >= wall ? WALL : GOLD, dx: 0, stroke: f >= wall ? '#1e293b' : undefined } : { dx: dxOf(i) })} />
        {/* the tallest sees both ends */}
        <Sight g={g} order={o} i={t} dir={-1} start={at(scene, 0, 0.35)} />
        <Sight g={g} order={o} i={t} dir={1} start={at(scene, 0, 0.45)} />
        <Badge cx={cxo(g, t)} cy={topy(g, 7) - 56} kind="L" start={at(scene, 0, 0.75)} />
        <Badge cx={cxo(g, t)} cy={topy(g, 7) - 128} kind="R" start={at(scene, 0, 0.85)} />
        {/* 5 looks right: blocked by 7 */}
        <Sight g={g} order={o} i={2} dir={1} start={at(scene, 1, 0.3)} dur={26} o={f >= sh ? 0.5 : 1} />
      </Stage>
      <Words x={cxo(g, 0) - 70} y={140} start={sh + 8} size={44} w={600} color={GREEN} weight={900}>◀ viewers live here</Words>
      <Words x={cxo(g, 4) - 90 + 40} y={140} start={sh + 8} size={44} w={600} color={VIO} weight={900}>▶ viewers live here</Words>
      <Words x={cxo(g, 2) - 100} y={g.base + 25} start={at(scene, 1, 0.55)} end={at(scene, 2, 0)} size={46} w={400} color={RED}>5 can't see right</Words>
      <Chip x={330} y={g.base + 20} w={420} start={at(scene, 3, 0.15)} fill={GREEN} size={46}>3 ◀ = 7 + 2 more</Chip>
      <Chip x={970} y={g.base + 20} w={420} start={at(scene, 3, 0.55)} fill={VIO} size={46}>3 ▶ = 7 + 2 more</Chip>
      <Words x={cxo(g, t) + 90 + 28} y={222} start={wall + 12} size={46} w={200} color={WALL} weight={900}>a wall</Words>
    </>
  );
};

// small-group demos
const MG: G = { cx0: 0, pitch: 64, base: 0, bw: 52, unit: 40, hmin: 30 };
const G2: G = { cx0: 0, pitch: 120, base: 0, bw: 90, unit: 80, hmin: 50 };
const MiniGroup: React.FC<{ x: number; y: number; ranks: number[]; start: number; op?: number; cross?: number; tick?: number; g?: G }> = ({ x, y, ranks, start, op = 1, cross, tick, g = MG }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = ranks.length;
  const H = hh(g, Math.max(...ranks));
  const rr = g.bw * 0.22;
  return (
    <g transform={`translate(${x} ${y})`} opacity={op * ease(f, start, 10)}>
      <Bars g={g} order={ranks} label={g === MG ? 40 : 52} floor={false} />
      {ranks.map((r, i) => (isL(ranks, i) ? <circle key={i} cx={cxo(g, i)} cy={topy(g, r) - rr - 8} r={rr} fill={GREEN} /> : null))}
      {cross !== undefined && f >= cross && (
        <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={ease(f, cross, 8)}>
          <line x1={cxo(g, 0) - 10} y1={-H} x2={cxo(g, n - 1) + 10} y2={0} />
          <line x1={cxo(g, n - 1) + 10} y1={-H} x2={cxo(g, 0) - 10} y2={0} />
        </g>
      )}
      {tick !== undefined && f >= tick && (
        <polyline points={`${cxo(g, 0) - 4},${-H - 56} ${cxo(g, 0) + 20},${-H - 32} ${cxo(g, n - 1) + 20},${-H - 80}`} fill="none" stroke={OK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, tick, 8)} />
      )}
    </g>
  );
};

const PERMS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const GOOD = [1, 2, 3]; // indices of 132, 213, 231
const G4: G = { cx0: 0, pitch: 130, base: 0, bw: 90, unit: 60, hmin: 40 };

const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const slot = (k: number, s: number) => (
    <div key={k} style={{ position: 'absolute', left: 130 + k * 150, top: 250, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 20, background: s === k ? GOLD : C.card, color: s === k ? '#fff' : C.muted, border: `5px solid ${s === k ? GOLD : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>{s === k ? '4' : '?'}</div>
  );
  const spotNow = f >= l(9, 0) ? -1 : f >= l(8, 0) ? 3 : f >= l(7, 0) ? 2 : f >= l(6, 0) ? 1 : -1;
  const slotsOn = f >= l(6, 0) && f < l(9, 0.55);
  const rows: { y: number; label: string; tex: string; s: number }[] = [
    { y: 420, label: 'spot 2', tex: '3\\times1\\times2=6', s: l(6, 0.5) },
    { y: 515, label: 'spot 3', tex: '3\\times1\\times1=3', s: l(7, 0.55) },
    { y: 610, label: 'spot 4', tex: '1\\times2=2', s: l(8, 0.55) },
  ];
  const tbl = [
    { y: 200, tex: '2 \\to 1', s: l(1, 0.8) },
    { y: 300, tex: '3 \\to 3', s: l(3, 0.9) },
    { y: 400, tex: '4 \\to 11', s: l(9, 0.8) },
  ];
  return (
    <>
      <Words x={100} y={112} start={l(0, 0.1)} size={50} w={1250} color={VIO} weight={900}>exactly 2 <span style={{ color: GREEN }}>◀</span> viewers in a small group</Words>
      <Stage>
        {/* size 2 */}
        <MiniGroup x={200} y={500} ranks={[1, 2]} start={l(1, 0.15)} op={f >= l(2, 0) ? 0 : 1} g={G2} />
        <MiniGroup x={600} y={500} ranks={[2, 1]} start={l(1, 0.5)} cross={l(1, 0.6)} op={f >= l(2, 0) ? 0 : 1} g={G2} />
        {/* size 3: all six orders */}
        {PERMS.map((p, k) => {
          const good = GOOD.includes(k);
          const dim = f >= l(3, 0.95) && !good ? 0.3 : 1;
          return <MiniGroup key={k} x={120 + k * 210} y={500} ranks={p} start={l(2, 0.15 + 0.12 * k)} op={(f >= l(4, 0) ? 0 : 1) * dim} tick={good ? l(3, 0.18 + 0.3 * GOOD.indexOf(k)) : undefined} />;
        })}
        {/* size 4 */}
        <MiniGroup x={170} y={560} ranks={[3, 1, 2, 4]} start={l(4, 0.2)} op={f >= l(6, 0) ? 0 : 1} g={G4} />
        {f >= l(4, 0.2) && f < l(6, 0) && <rect x={170 - 60} y={560 - 3 * 60 - 40 - 40} width={3 * 130 + 20 - 60 + 60} height={3 * 60 + 40 + 90} rx={22} fill="none" stroke={GREEN} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, l(5, 0.25), 10)} />}
      </Stage>
      <Words x={150} y={560} start={l(1, 0.2)} end={l(2, 0)} size={48} w={400} color={OK}>1 order</Words>
      <Words x={560} y={560} start={l(1, 0.65)} end={l(2, 0)} size={48} w={500} color={RED}>only 1 viewer</Words>
      {PERMS.map((p, k) => (
        <Words key={k} x={120 + k * 210 - 20} y={525} start={l(2, 0.15 + 0.12 * k)} end={l(4, 0)} size={48} w={200} color={GOOD.includes(k) && f >= l(3, 0.95) ? OK : C.ink} weight={900}>{p.join('')}</Words>
      ))}
      <Words x={500} y={700} start={l(3, 0.92)} end={l(4, 0)} size={56} w={500} color={OK}>3 orders</Words>
      <Words x={640} y={330} start={l(4, 0.15)} end={l(5, 0)} size={40} w={900} color={GOLD}>the tallest of four is the one called 4</Words>
      <Words x={150} y={660} start={l(5, 0.2)} end={l(6, 0)} size={46} w={1100} color={GREEN} weight={900}>in front: their tallest stands first</Words>
      {slotsOn && range(4).map((k) => slot(k, spotNow))}
      <Words x={130} y={190} start={l(6, 0.1)} end={l(9, 0.55)} size={44} w={900} color={C.muted}>spot of the 4</Words>
      {rows.map((r, i) => (
        <div key={i}>
          <Words x={100} y={r.y + 8} start={r.s} size={48} w={200} color={C.muted}>{r.label}</Words>
          <Tx x={330} y={r.y} start={r.s} tex={r.tex} size={62} />
        </div>
      ))}
      <Tx x={330} y={705} start={l(9, 0.25)} tex={'6+3+2=11'} size={72} color={OK} />
      <Words x={1380} y={130} start={l(1, 0.7)} size={44} w={500} color={C.muted}>size → orders</Words>
      {tbl.map((r, i) => <Tx key={i} x={1400} y={r.y + 20} start={r.s} tex={r.tex} size={72} color={i === 2 ? OK : undefined} />)}
    </>
  );
};

// --- sum by spot ---

const SpotBoxes: React.FC<{ y: number; n: number; cx0?: number; pitch?: number; texts?: (k: number) => React.ReactNode; xs?: number[]; ring?: number; marker?: number; start: number }> = ({ y, n, cx0 = 300, pitch = 180, xs = [], ring, marker, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      {range(n).map((k) => (
        <div key={k} style={{ position: 'absolute', left: cx0 + k * pitch - 65, top: y, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 22, background: marker === k ? GOLD : C.card, border: `6px solid ${ring === k ? GOLD : C.line}`, color: marker === k ? '#fff' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
          {marker === k ? '7' : k + 1}
        </div>
      ))}
      {xs.map((k) => (
        <svg key={`x${k}`} width={130} height={130} style={{ position: 'absolute', left: cx0 + k * pitch - 65, top: y }}>
          <g stroke={RED} strokeWidth={14} strokeLinecap="round"><line x1={30} y1={30} x2={100} y2={100} /><line x1={100} y1={30} x2={30} y2={100} /></g>
        </svg>
      ))}
    </div>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const xStart = l(0, 0.5);
  const marker = f >= l(3, 0) ? 4 : f >= l(2, 0) ? 3 : f >= l(1, 0) ? 2 : undefined;
  const end = l(5, 0.92);
  return (
    <>
      <Words x={40} y={118} start={4} size={40} w={190} color={C.muted}>spot of 7</Words>
      <SpotBoxes y={100} n={7} start={4} marker={marker} ring={marker} xs={f >= xStart ? [0, 1, 5, 6] : []} />
      <Words x={300} y={238} start={xStart + 6} size={44} w={1300} color={RED}>a side with 0 or 1 people can't have 2 viewers</Words>
      <Words x={60} y={315} start={l(1, 0.2)} size={48} w={200} color={C.muted}>spot 3</Words>
      <Tx x={260} y={305} start={l(1, 0.45)} tex={'\\text{C}(6,2)\\times1\\times11=15\\times1\\times11=165'} size={60} />
      <Words x={60} y={395} start={l(2, 0.2)} size={48} w={200} color={C.muted}>spot 4</Words>
      <Tx x={260} y={385} start={l(2, 0.5)} tex={'\\text{C}(6,3)\\times3\\times3=20\\times9=180'} size={60} />
      <Words x={60} y={475} start={l(3, 0.2)} size={48} w={200} color={C.muted}>spot 5</Words>
      <Tx x={260} y={465} start={l(3, 0.35)} tex={'15\\times11\\times1=165'} size={60} />
      <Words x={900} y={475} start={l(3, 0.45)} size={44} w={500} color={GREEN}>↔ mirror of spot 3</Words>
      <Tx x={260} y={555} start={l(4, 0.2)} tex={'165+180+165=510'} size={66} />
      <Tx x={260} y={640} start={l(5, 0.25)} tex={'\\dfrac{510}{5040}=\\dfrac{17}{168}'} size={64} color={OK} />
      <Words x={900} y={690} start={l(5, 0.3)} size={50} w={300} color={C.muted}>÷ 30</Words>
      <Words x={1500} y={130} start={l(1, 0)} size={44} w={400} color={C.muted}>size → orders</Words>
      <Tx x={1520} y={190} start={l(1, 0)} tex={'2\\to1'} size={60} />
      <Tx x={1520} y={270} start={l(1, 0)} tex={'3\\to3'} size={60} />
      <Tx x={1520} y={350} start={l(1, 0)} tex={'4\\to11'} size={60} />
      <Chime start={end} />
      <Chip x={1500} y={600} w={380} h={170} start={end - 4} fill={OK} color="#fff" size={60}>C  <span style={{ marginLeft: 14 }}><Tex tex={'\\dfrac{17}{168}'} size={48} color="#fff" /></span></Chip>
    </>
  );
};

// --- Solution 2 ---

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { y: 380, a: '2 on the left', tex: '\\dfrac{1}{2}', s: l(2, 0.4) },
    { y: 525, a: '3 on the left', tex: '\\dfrac{3}{6}=\\dfrac{1}{2}', s: l(3, 0.4) },
    { y: 670, a: '4 on the left', tex: '\\dfrac{11}{24}', s: l(4, 0.4) },
  ];
  const cols = [GREEN, VIO, '#f59f0a'];
  const grp = [1, 3, 2];
  return (
    <>
      <SpotBoxes y={95} n={7} start={4} />
      {range(7).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 300 + k * 180 - 65, top: 232, width: 130, textAlign: 'center', opacity: ease(f, l(0, 0.15 + 0.07 * k), 10) }}>
          <Tex tex={'\\dfrac{1}{7}'} size={52} />
        </div>
      ))}
      <Words x={40} y={118} start={4} size={40} w={190} color={C.muted}>spot of 7</Words>
      <Words x={960} y={400} start={l(1, 0.2)} end={l(2, 0)} size={60} w={1200} color={VIO} weight={900} align="center">only the order matters</Words>
      <Stage>
        {range(3).map((c) => (
          <g key={c} opacity={ease(f, l(1, 0.3 + 0.15 * c), 12) * (1 - ease(f, l(2, 0), 8))}>
            <Bars g={{ cx0: 620 + c * 340, pitch: 100, base: 760, bw: 76, unit: 50, hmin: 30 }} order={grp} label={44} floor={false} fx={() => ({ fill: cols[c] })} />
          </g>
        ))}
      </Stage>
      <Words x={960} y={780} start={l(1, 0.5)} end={l(2, 0)} size={44} w={1400} color={C.muted} align="center">different people, same order pattern</Words>
      {rows.map((r, i) => (
        <div key={i}>
          <Words x={160} y={r.y + 40} start={r.s} size={52} w={500} color={C.muted}>{r.a}</Words>
          <Tx x={600} y={r.y} start={r.s} tex={r.tex} size={48} />
        </div>
      ))}
    </>
  );
};

const Sol2Sum: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const end = l(3, 0.92);
  return (
    <>
      <Words x={60} y={180} start={l(0, 0.05)} size={46} w={200} color={C.muted}>spot 3</Words>
      <Tx x={260} y={150} start={l(0, 0.25)} tex={'\\dfrac{1}{2}\\times\\dfrac{11}{24}=\\dfrac{11}{48}'} size={56} />
      <Words x={60} y={340} start={l(1, 0.05)} size={46} w={200} color={C.muted}>spot 4</Words>
      <Tx x={260} y={310} start={l(1, 0.25)} tex={'\\dfrac{1}{2}\\times\\dfrac{1}{2}=\\dfrac{1}{4}=\\dfrac{12}{48}'} size={56} />
      <Words x={60} y={500} start={l(2, 0.05)} size={46} w={200} color={C.muted}>spot 5</Words>
      <Tx x={260} y={470} start={l(2, 0.25)} tex={'\\dfrac{11}{24}\\times\\dfrac{1}{2}=\\dfrac{11}{48}'} size={56} />
      <Tx x={1000} y={150} start={l(3, 0.15)} tex={'\\dfrac{11}{48}+\\dfrac{12}{48}+\\dfrac{11}{48}=\\dfrac{34}{48}'} size={50} />
      <Tx x={1000} y={300} start={l(3, 0.55)} tex={'\\times\\dfrac{1}{7}=\\dfrac{17}{168}'} size={64} color={OK} />
      <Chime start={end} />
      <Chip x={1560} y={390} w={300} h={110} start={end - 4} fill={OK} color="#fff" size={56}>C</Chip>
      <Tx x={260} y={640} start={l(4, 0.15)} tex={'\\dfrac{1}{10}=\\dfrac{17}{170}\\ \\ \\text{vs}\\ \\ \\dfrac{17}{168}'} size={56} />
      <Words x={260} y={790} start={l(4, 0.5)} size={44} w={1300} color={C.muted}>same top, smaller bottom → bigger</Words>
      <MoreLess x={1500} y={540} start={l(4, 0.1)} lit={l(4, 0.75)} />
      <Words x={1000} y={460} start={l(5, 0.1)} size={46} w={520} color={GREEN} weight={900}>big groups →</Words>
      <Words x={1000} y={520} start={l(5, 0.2)} size={46} w={520} color={GREEN} weight={900}>small fractions</Words>
    </>
  );
};

// --- traps ---

const TrapCard: React.FC<{ x: number; y: number; start: number; title: string; children: React.ReactNode }> = ({ x, y, start, title, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={50} y={125} start={l(0, 0)} title="E">
        <div style={{ position: 'absolute', left: 30, top: 105 }}><Tex tex={'\\dfrac{29}{90}=\\dfrac{1624}{5040}'} size={56} /></div>
        <div style={{ position: 'absolute', left: 30, top: 262, fontSize: 46, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>
          <span style={{ color: GREEN }}>◀ ✓</span> left end only <span style={{ color: RED, marginLeft: 16 }}>▶ ✗</span>
        </div>
      </TrapCard>
      <TrapCard x={990} y={125} start={l(1, 0)} title="D">
        <div style={{ position: 'absolute', left: 30, top: 105 }}><Tex tex={'\\left(\\dfrac{29}{90}\\right)^{2}=\\dfrac{841}{8100}'} size={50} /></div>
        <svg width={280} height={190} style={{ position: 'absolute', left: 570, top: 120 }}>
          <g transform="translate(140 180)">
            <rect x={-40} y={-100} width={80} height={100} rx={14} fill={WALL} />
            <text x={0} y={-35} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#fff">7</text>
          </g>
          <Badge cx={66} cy={60} kind="L" start={l(1, 0.3)} s={0.7} />
          <Badge cx={214} cy={60} kind="R" start={l(1, 0.35)} s={0.7} />
        </svg>
        <div style={{ position: 'absolute', left: 30, top: 265, fontSize: 42, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>both point at the same 7</div>
      </TrapCard>
      <TrapCard x={50} y={480} start={l(2, 0)} title="B">
        <div style={{ position: 'absolute', left: 30, top: 105 }}><Tex tex={'\\dfrac{1\\cdot11+3\\cdot3+11\\cdot1}{5040}=\\dfrac{31}{5040}'} size={48} /></div>
        <div style={{ position: 'absolute', left: 30, top: 250, opacity: 0.6, fontSize: 46, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>missing C(6,2), C(6,3), C(6,4)</div>
      </TrapCard>
      <TrapCard x={990} y={480} start={l(3, 0)} title="A">
        <svg width={420} height={170} style={{ position: 'absolute', left: 440, top: 40 }}>
          <Bars g={{ cx0: 40, pitch: 58, base: 120, bw: 48, unit: 13, hmin: 10 }} order={[1, 2, 3, 7, 6, 5, 4]} labels={false} floor={false} fx={(i) => (i === 3 ? { fill: WALL } : {})} />
        </svg>
        <div style={{ position: 'absolute', left: 30, top: 78, fontSize: 40, fontWeight: 800, color: INK, lineHeight: 1.3, width: 400 }}>7 in spot 4: left rising, right falling</div>
        <div style={{ position: 'absolute', left: 30, top: 200 }}><Tex tex={'\\text{C}(6,3)=20,\\ \\ \\dfrac{20}{5040}=\\dfrac{1}{252}'} size={48} /></div>
      </TrapCard>
    </>
  );
};

// --- variant ---

const VAR = [4, 2, 1, 6, 3, 5];

const Variant: SceneComponent = ({ scene }) => {
  const g: G = { cx0: 420, pitch: 180, base: 800, bw: 110, unit: 60, hmin: 40 };
  return (
    <>
      <Card x={160} y={95} w={1600} h={270} start={2} border={VIO} />
      <Words x={200} y={120} start={at(scene, 0, 0.1)} size={54} w={1520} weight={900}>6 people of different heights, random order</Words>
      <Words x={200} y={235} start={at(scene, 1, 0.15)} size={60} w={1520} weight={900} color={VIO}>exactly 2 <span style={{ color: GREEN }}>◀</span> and exactly 2 <span style={{ color: VIO }}>▶</span> ?</Words>
      <Stage>
        <Bars g={g} order={VAR} labels={false} fx={() => ({})} />
      </Stage>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const end = l(3, 0.92);
  const cells = [
    { x: 60, y: 330, tex: '\\text{spot 2: }1\\times\\dfrac{1}{4}=\\dfrac{1}{4}', s: l(2, 0.3) },
    { x: 700, y: 330, tex: '\\text{spot 3: }\\dfrac{1}{2}\\times\\dfrac{1}{3}=\\dfrac{1}{6}', s: l(2, 0.5) },
    { x: 60, y: 480, tex: '\\text{spot 4: }\\dfrac{1}{3}\\times\\dfrac{1}{2}=\\dfrac{1}{6}', s: l(2, 0.65) },
    { x: 700, y: 480, tex: '\\text{spot 5: }\\dfrac{1}{4}\\times1=\\dfrac{1}{4}', s: l(2, 0.8) },
  ];
  return (
    <>
      <Words x={40} y={118} start={4} size={40} w={190} color={C.muted}>spot of 6</Words>
      <SpotBoxes y={100} n={6} cx0={300} pitch={170} start={4} xs={f >= l(2, 0.1) ? [0, 5] : []} />
      <Words x={300} y={240} start={l(0, 0.3)} size={46} w={1500} color={GREEN} weight={900}>each side needs 1 more viewer: its tallest stands first</Words>
      <div style={{ position: 'absolute', left: 1330, top: 340, width: 520, height: 200, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `5px solid ${GREEN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, l(1, 0.2), 12) }}>
        group of m: <Tex tex={'\\dfrac{1}{m}'} size={64} color={GREEN} />
      </div>
      {cells.map((r, i) => <Tx key={i} x={r.x} y={r.y} start={r.s} tex={r.tex} size={50} />)}
      <Tx x={60} y={650} start={l(3, 0.15)} tex={'\\dfrac{1}{4}+\\dfrac{1}{6}+\\dfrac{1}{6}+\\dfrac{1}{4}=\\dfrac{5}{6}'} size={56} />
      <Tx x={1000} y={650} start={l(3, 0.55)} tex={'\\times\\dfrac{1}{6}=\\dfrac{5}{36}'} size={64} color={OK} />
      <Chime start={end} />
    </>
  );
};

// --- recap ---

const Recap: SceneComponent = ({ scene }) => {
  const g: G = { cx0: 300, pitch: 180, base: 830, bw: 110, unit: 44, hmin: 50 };
  const o = ORDER;
  const t = 3;
  return (
    <>
      <Card x={160} y={95} w={1600} h={220} start={4} border={VIO} />
      <Words x={200} y={115} start={at(scene, 0, 0.1)} size={60} w={1520} weight={900}>Split the row at the tallest:</Words>
      <Words x={200} y={205} start={at(scene, 0, 0.4)} size={60} w={1520} weight={900} color={VIO}>each side gets its own small job</Words>
      <Stage>
        <rect x={cxo(g, 0) - 80} y={455} width={cxo(g, t) - cxo(g, 0)} height={g.base - 445} rx={24} fill={GREEN} opacity={0.14} />
        <rect x={cxo(g, t) + 90} y={455} width={cxo(g, 6) + 80 - cxo(g, t) - 90} height={g.base - 445} rx={24} fill={VIO} opacity={0.14} />
        <Bars g={g} order={o} fx={(i) => (i === t ? { fill: WALL, stroke: '#1e293b' } : {})} />
      </Stage>
      <Words x={cxo(g, t) - 150} y={topy(g, 7) - 66} start={at(scene, 0, 0.6)} size={46} w={300} color={WALL} align="center" weight={900}>a wall</Words>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const PQ = <>Seven people stand in a row in random order. P(exactly <span style={{ color: GREEN }}>3 ◀</span> and exactly <span style={{ color: VIO }}>3 ▶</span>) = ?</>;
const PQ2 = <>Six people stand in a row in random order. P(exactly <span style={{ color: GREEN }}>2 ◀</span> and exactly <span style={{ color: VIO }}>2 ▶</span>) = ?</>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PQ, true),
  'sol1-tallest': Sol1Tallest,
  'sol1-small': Sol1Small,
  'sol1-sum': Sol1Sum,
  sol2: Sol2,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: makePause(PQ2, false),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the 7-bar row with both ends' viewers. No fraction, no answer.
export const Thumb: React.FC = () => {
  const g: G = { cx0: 50, pitch: 86, base: 600, bw: 66, unit: 50, hmin: 50 };
  const o = ORDER;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="a"><span style={{ color: RED }}>1 in 10</span>?</span>]}>
      <svg viewBox="0 0 600 640" style={{ width: '100%', height: 640 }}>
        <Bars g={g} order={o} label={40} fx={(i) => (i === 3 ? { fill: GOLD } : {})} />
        {o.map((r, i) => (isL(o, i) ? <Sight key={`l${i}`} g={g} order={o} i={i} dir={-1} start={-100} dur={1} /> : null))}
        {o.map((r, i) => (isR(o, i) ? <Sight key={`r${i}`} g={g} order={o} i={i} dir={1} start={-100} dur={1} /> : null))}
        <Badges g={g} order={o} start={() => -100} compact />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
