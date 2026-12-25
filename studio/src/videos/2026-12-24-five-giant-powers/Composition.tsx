import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-giant-powers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
// one colour per number (a, b, c, d, e)
const COL = [VIO, C.blue, C.amber, C.primary, '#d9488a'];
const POW = [T`2^{300}`, T`3^{200}`, T`10^{100}`, T`5^{150}`, T`6^{120}`];
const LET = ['a', 'b', 'c', 'd', 'e'];

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** KaTeX centred (or left) at x, fading in at start and out at end. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 60, color = C.ink, center = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the power cards: equal size, one colour each ----------
type Item = { letter?: string; tex: [string, number][]; col: string };
type Win = [number, number?];
const five = (starts: number[] = [0, 0, 0, 0, 0], swaps: Record<number, [string, number][]> = {}): Item[] =>
  POW.map((p, i) => ({ letter: LET[i], tex: [[p, starts[i]], ...(swaps[i] ?? [])] as [string, number][], col: COL[i] }));

const Cards: React.FC<{
  items: Item[]; y?: number; w?: number; gap?: number; x0?: number;
  dim?: Record<number, Win>; ring?: Record<number, [string, number, number?]>; pulse?: number[][];
  crown?: [number, number]; green?: [number, number];
}> = ({ items, y = 150, w = 340, gap = 24, x0 = 70, dim = {}, ring = {}, pulse = [], crown, green }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const st = it.tex[0][1];
        if (f < st) return null;
        const cur = [...it.tex].reverse().find((t) => f >= t[1]) ?? it.tex[0];
        const d = dim[i];
        const dimmed = d && f >= d[0] && (d[1] === undefined || f < d[1]);
        const r = ring[i];
        const on = !!r && f >= r[1] && (r[2] === undefined || f < r[2]);
        const isG = !!green && green[0] === i && f >= green[1];
        const pl = (pulse[i] ?? []).reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)))), 0);
        const col = isG ? OK : it.col;
        const sc = pop(f, st) * (1 + 0.04 * pl) * (isG ? Math.min(1.1, pop(f, green![1])) : 1);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, height: 170, boxSizing: 'border-box', background: isG ? 'rgba(33,196,93,0.14)' : '#fff', border: `6px solid ${on ? r[0] : col}`, borderRadius: 28,
            boxShadow: on ? `0 0 0 8px ${r[0]}44` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, st, 6) * (dimmed ? 0.3 : 1), transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 14 }}>
            {it.letter && <div style={{ position: 'absolute', left: 14, top: 10, width: 54, height: 54, borderRadius: 27, background: col, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.letter}</div>}
            <Tex tex={cur[0]} size={68} color={col} />
            {crown && crown[0] === i && f >= crown[1] && (
              <svg width="96" height="70" viewBox="0 0 96 70" style={{ position: 'absolute', right: 10, top: -40, transform: `scale(${pop(f, crown[1])})` }}>
                <path d="M6 62 L6 18 L30 40 L48 6 L66 40 L90 18 L90 62 Z" fill="#f5b400" stroke="#d98f00" strokeWidth="5" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

/** The ring: the match area. */
const Ring: React.FC<{ start?: number; y?: number; h?: number }> = ({ start = 0, y = 350, h = 480 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 70, top: y, width: 1780, height: h, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 48, background: 'rgba(123,97,255,0.05)', opacity: ease(f, start, 10) }} />;
};

/** One group of factor tiles folding into a value: [2] × [2] × [2] = 8. */
const Group: React.FC<{ cx: number; y: number; base: string; n: number; col: string; t0: number; t1: number; value: string; end?: number }> = ({ cx, y, base, n, col, t0, t1, value, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const tw = 82, xw = 40;
  const w = n * tw + (n - 1) * xw + 30 + 40 + value.length * 40;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, height: 96, display: 'flex', alignItems: 'center', gap: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => {
        const s = t0 + i * 7;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>
            {i > 0 && <div style={{ width: xw, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.muted }}>×</div>}
            <div style={{ width: tw, height: 84, borderRadius: 18, background: '#fff', border: `5px solid ${col}`, color: col, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{base}</div>
          </div>
        );
      })}
      {f >= t1 && (
        <div style={{ display: 'flex', alignItems: 'center', opacity: ease(f, t1, 6), transform: `scale(${pop(f, t1)})`, transformOrigin: '0 50%' }}>
          <div style={{ width: 70, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>=</div>
          <div style={{ padding: '4px 22px', height: 84, boxSizing: 'border-box', borderRadius: 18, background: col, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center' }}>{value}</div>
        </div>
      )}
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Cards items={five()} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Cards items={five([0, 6, 12, 18, 24])} y={170} />
    <div style={{ position: 'absolute', left: 460, top: 450, width: 1000, height: 330, boxSizing: 'border-box', border: `8px dashed ${VIO}`, borderRadius: 60, background: 'rgba(123,97,255,0.06)' }} />
    <Chip x={960} y={575} center start={at(scene, 0, 0.55)} color={VIO} soft size={72}>champion?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = at(scene, 1, 0.1);
  const starts = [at(scene, 2, 0.25), at(scene, 2, 0.5), at(scene, 2, 0.8), at(scene, 3, 0.2), at(scene, 3, 0.7)];
  const pulse = [0, 1, 2, 3, 4].map((k) => [at(scene, 4, 0.35 + k * 0.1)]);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 0, 8) }}>
        Let <Tex tex={`a = ${POW[0]}`} size={46} />, <Tex tex={`b = ${POW[1]}`} size={46} />, <Tex tex={`c = ${POW[2]}`} size={46} />, <Tex tex={`d = ${POW[3]}`} size={46} /> and <Tex tex={`e = ${POW[4]}`} size={46} />. Which is the largest?
      </div>
      <Chip x={960} y={360} center start={q + 6} color={VIO} size={56}>5 numbers</Chip>
      <Cards items={five(starts)} y={500} pulse={pulse} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Cards items={five()} ring={{ 0: [VIO, at(scene, 0, 0.3), at(scene, 0, 0.55)], 2: [C.amber, at(scene, 0, 0.55), at(scene, 0, 0.95)] }} />
    <Chip x={70} y={350} start={at(scene, 0, 0.3)} color={VIO} soft size={48}>biggest exponent</Chip>
    <Chip x={968} y={350} center start={at(scene, 0, 0.55)} color={C.amber} soft size={48}>biggest base</Chip>
    <Chip x={960} y={500} center start={at(scene, 0, 0.78)} color={VIO} size={60}>a fair way to compare</Chip>
    <Chip x={960} y={660} center start={at(scene, 1, 0.55)} color={C.primary} size={64}>largest = ?</Chip>
  </>
);

// ---------- solution 1: the knockout ----------
const COL3 = [360, 960, 1560];
const COL2 = [560, 1360];

const First: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const a = at(scene, 3, 0.6), b = at(scene, 4, 0.6);
  const items = five([0, 0, 0, 0, 0], { 0: [[T`8^{100}`, a]], 1: [[T`9^{100}`, b]] });
  const out = at(scene, 5, 0.8);
  return (
    <>
      <Cards items={items} dim={{ 3: [L1], 4: [L1], 0: [out], 1: [out] }} ring={{ 0: [VIO, L1, L2], 1: [VIO, L1, L2], 2: [VIO, L1, L2] }} />
      <Ring start={at(scene, 0, 0.2)} />
      <Chip x={960} y={360} center start={at(scene, 1, 0.65)} color={VIO} size={46}>100 groups of each</Chip>
      {[0, 1, 2].map((k) => {
        const e = ['300', '200', '100'][k];
        return <Chip key={k} x={COL3[k]} y={462} center start={at(scene, 1, 0.2 + k * 0.17)} color={COL[k]} soft size={46}>{LET[k]}: exponent {e}</Chip>;
      })}
      <Eq x={COL3[0]} y={562} tex={T`300 \div 100 = 3`} start={L2 + 6} end={L3 + 6} color={COL[0]} size={56} />
      <Group cx={COL3[0]} y={562} base="2" n={3} col={COL[0]} t0={L3 + 6} t1={at(scene, 3, 0.45)} value="8" end={out} />
      <Eq x={COL3[0]} y={660} tex={T`a = 8^{100}`} start={a + 6} end={out} color={COL[0]} size={64} />
      <Group cx={COL3[1]} y={562} base="3" n={2} col={COL[1]} t0={L4 + 6} t1={at(scene, 4, 0.45)} value="9" end={out} />
      <Eq x={COL3[1]} y={660} tex={T`b = 9^{100}`} start={b + 6} end={out} color={COL[1]} size={64} />
      <Eq x={COL3[2]} y={577} tex={T`c = 10^{100}`} start={L5} color={COL[2]} size={64} />
      <Eq x={960} y={735} tex={T`8 < 9 < 10`} start={at(scene, 5, 0.35)} size={60} />
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const items = five([0, 0, 0, 0, 0], { 2: [[T`100^{50}`, at(scene, 1, 0.55)]], 3: [[T`125^{50}`, at(scene, 1, 0.9)]] });
  const out = at(scene, 2, 0.75);
  return (
    <>
      <Cards items={items} dim={{ 0: [0], 1: [0], 4: [0], 2: [out]}} ring={{ 2: [VIO, 0, L1], 3: [VIO, 0, L1] }} />
      <Ring />
      <Chip x={960} y={360} center start={at(scene, 0, 0.7)} color={VIO} size={46}>50 groups of each</Chip>
      <Chip x={COL2[0]} y={462} center start={at(scene, 0, 0.2)} color={COL[2]} soft size={46}>c: exponent 100</Chip>
      <Chip x={COL2[1]} y={462} center start={at(scene, 0, 0.4)} color={COL[3]} soft size={46}>d: exponent 150</Chip>
      <Group cx={COL2[0]} y={562} base="10" n={2} col={COL[2]} t0={L1 + 6} t1={at(scene, 1, 0.3)} value="100" end={out + 20} />
      <Eq x={COL2[0]} y={660} tex={T`10^{2} = 100`} start={at(scene, 1, 0.35)} end={out + 20} color={COL[2]} size={60} />
      <Group cx={COL2[1]} y={562} base="5" n={3} col={COL[3]} t0={at(scene, 1, 0.55)} t1={at(scene, 1, 0.8)} value="125" />
      <Eq x={COL2[1]} y={660} tex={T`5^{3} = 125`} start={at(scene, 1, 0.82)} color={COL[3]} size={60} />
      <Eq x={960} y={735} tex={T`125 > 100`} start={L2 + 4} size={60} />
    </>
  );
};

const Final: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const items = five();
  const end = endOf(scene, 3);
  const out = at(scene, 2, 0.8);
  return (
    <>
      <Cards items={items} dim={{ 0: [0], 1: [0], 2: [0], 4: [out] }} ring={{ 3: [VIO, 0, L1], 4: [VIO, 0, L1] }} crown={[3, L3 + 30]} green={[3, L3 + 30]} />
      <Ring />
      <Chip x={960} y={360} center end={L3 + 30} start={at(scene, 0, 0.7)} color={VIO} size={46}>30 groups of each</Chip>
      <Chip x={COL2[0]} y={462} center end={L3 + 30} start={at(scene, 0, 0.2)} color={COL[3]} soft size={46}>d: exponent 150</Chip>
      <Chip x={COL2[1]} y={462} center end={L3 + 30} start={at(scene, 0, 0.4)} color={COL[4]} soft size={46}>e: exponent 120</Chip>
      <Group cx={COL2[0]} y={562} base="5" n={5} col={COL[3]} t0={L1 + 6} t1={at(scene, 1, 0.4)} value="3125" end={L3 + 30} />
      <Group cx={COL2[1]} y={562} base="6" n={4} col={COL[4]} t0={at(scene, 1, 0.55)} t1={at(scene, 1, 0.85)} value="1296" end={L3 + 30} />
      <Eq x={960} y={700} tex={T`3125 > 1296`} start={L2 + 4} end={L3 + 30} size={64} />
      <Chip x={1500} y={700} center start={L2 + 70} end={L3 + 30} color={VIO} soft size={64}>?</Chip>
      <Eq x={960} y={480} tex={T`5^{150}`} start={L3 + 30} size={110} color={COL[3]} />
      <Chip x={960} y={660} center start={L3 + 36} color={OK} size={72}>D ✓</Chip>
      <Confetti x={960} y={560} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one exponent for all ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const X = (i: number) => 70 + i * 364 + 170;
  const rows: { i: number; lines: [string, number][] }[] = [
    { i: 2, lines: [[T`10^{10}`, at(scene, 1, 0.45)], [T`\text{10 billion}`, at(scene, 1, 0.8)]] },
    { i: 0, lines: [[T`2^{30}`, at(scene, 2, 0.1)], [T`= 8^{10}`, at(scene, 2, 0.3)], [T`< 10^{10}`, at(scene, 2, 0.8)]] },
    { i: 1, lines: [[T`3^{20}`, at(scene, 2, 0.45)], [T`= 9^{10}`, at(scene, 2, 0.6)], [T`< 10^{10}`, at(scene, 2, 0.8)]] },
    { i: 4, lines: [[T`6^{12}`, at(scene, 3, 0.1)], [T`= 1296^{3}`, at(scene, 3, 0.35)], [T`< 2000^{3}`, at(scene, 3, 0.6)], [T`= \text{8 billion}`, at(scene, 3, 0.85)]] },
    { i: 3, lines: [[T`5^{15}`, at(scene, 4, 0.1)], [T`= 3125^{3}`, at(scene, 4, 0.35)], [T`> 3000^{3}`, at(scene, 4, 0.6)], [T`= \text{27 billion}`, at(scene, 4, 0.85)]] },
  ];
  return (
    <>
      <Cards items={five()} green={[3, L5 + 4]} ring={{ 3: [OK, L5 + 4] }} />
      <Chip x={960} y={335} center start={at(scene, 0, 0.6)} color={VIO} size={52}>one of 10 groups</Chip>
      {rows.map((r) =>
        r.lines.map(([tex, s], k) => (
          <Eq key={`${r.i}-${k}`} x={X(r.i)} y={450 + k * 88} tex={tex} start={s} size={52} color={r.i === 3 && k === 3 ? OK : C.ink} />
        ))
      )}
      <Chip x={968} y={660} center start={L6} color={VIO} soft size={52}>All at once?</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <Cards items={five()} dim={{ 3: [t[2], t[3]], 4: [t[2], t[3]] }}
        ring={{ 0: [RED, t[0] + 20, t[1]], 1: [RED, t[1] + 20, t[2]], 2: [RED, t[2] + 20, t[3]], 3: [C.amber, t[3] + 20, t[4]], 4: [C.amber, t[3] + 20, t[4]] }} />
      <Chip x={960} y={480} center start={t[0] + 20} end={t[1]} color={RED} soft size={56}>A: the biggest exponent</Chip>
      <Label x={960} y={600} start={at(scene, 0, 0.55)} end={t[1]} size={52} color={C.ink}>but its base, 2, is small</Label>
      <Chip x={960} y={480} center start={t[1] + 20} end={t[2]} color={RED} soft size={56}>B: wins, then loses</Chip>
      <Eq x={640} y={600} tex={T`9 > 8`} start={at(scene, 1, 0.45)} end={t[2]} size={70} color={OK} />
      <Eq x={1280} y={600} tex={T`9 < 10`} start={at(scene, 1, 0.8)} end={t[2]} size={70} color={RED} />
      <Chip x={960} y={480} center start={t[2] + 20} end={t[3]} color={RED} soft size={56}>C: only a, b, c compared</Chip>
      <Label x={960} y={600} start={at(scene, 2, 0.5)} end={t[3]} size={52} color={C.ink}>then it stopped too soon</Label>
      <Chip x={960} y={480} center start={t[3] + 20} end={t[4]} color={C.amber} soft size={52}>150 and 120 are not multiples of 100</Chip>
      <Label x={960} y={600} start={at(scene, 3, 0.55)} end={t[4]} size={52} color={C.ink}>so d and e need their own match</Label>
      <Chip x={960} y={480} center start={t[4] + 20} color={RED} soft size={56}>E: the bigger base</Chip>
      <Eq x={960} y={600} tex={T`1296 < 3125`} start={at(scene, 4, 0.55)} size={70} color={RED} />
      <Label x={960} y={720} start={at(scene, 4, 0.4)} size={52} color={C.ink}>30 groups each</Label>
    </>
  );
};

// ---------- variant ----------
const VPOW = [T`2^{70}`, T`3^{50}`, T`5^{30}`, T`10^{20}`];
const vitems = (starts: number[], swaps: Record<number, [string, number][]> = {}): Item[] =>
  VPOW.map((p, i) => ({ tex: [[p, starts[i]], ...(swaps[i] ?? [])] as [string, number][], col: COL[i === 3 ? 2 : i === 2 ? 3 : i] }));
const VG = { y: 150, w: 400, gap: 40, x0: 130 };

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Cards items={vitems([at(scene, 1, 0.1), at(scene, 1, 0.35), at(scene, 1, 0.6), at(scene, 1, 0.82)])} {...VG} />
    <Chip x={960} y={500} center start={at(scene, 0, 0.5)} color={VIO} size={60}>largest of four?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Cards items={vitems([0, 0, 0, 0])} {...VG} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const end = endOf(scene, 4);
  const X = (i: number) => 130 + i * 440 + 200;
  const eq = [T`2^{7} = 128`, T`3^{5} = 243`, T`5^{3} = 125`, T`10^{2} = 100`];
  const st = [at(scene, 1, 0.1), at(scene, 1, 0.65), at(scene, 2, 0.1), at(scene, 2, 0.6)];
  return (
    <>
      <Cards items={vitems([0, 0, 0, 0])} {...VG} dim={{ 0: [L3 + 30], 2: [L3 + 30], 3: [L3 + 30] }} crown={[1, L4 + 6]} green={[1, L4 + 6]} />
      <Chip x={960} y={360} center start={at(scene, 0, 0.6)} color={VIO} size={52}>10 groups of each</Chip>
      {eq.map((e, i) => (
        <Eq key={i} x={X(i)} y={480} tex={e} start={st[i]} size={58} color={C.ink} />
      ))}
      <Label x={X(1)} y={580} start={L3 + 6} size={48} color={OK}>the biggest group</Label>
      <Confetti x={X(1)} y={250} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Chip x={960} y={200} center start={at(scene, 0, 0.35)} end={L2} color={VIO} size={64}>1. Match the exponents</Chip>
      <Chip x={960} y={340} center start={at(scene, 0, 0.7)} end={L2} color={C.primary} size={64}>2. Compare the bases</Chip>
      <Eq x={960} y={500} tex={T`2^{300} = 8^{100}`} start={at(scene, 0, 0.6)} end={L2} size={80} />
      <RecapRing start={L2 + 4} end={L3} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy comparing, champion!" />
    </>
  );
};
const RecapRing: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 460, top: 300, width: 1000, height: 400, boxSizing: 'border-box', border: `8px dashed ${VIO}`, borderRadius: 60, background: 'rgba(123,97,255,0.06)', opacity: o }} />
      <Chip x={960} y={400} center start={start + 8} color={VIO} size={64}>two at a time</Chip>
      <Chip x={960} y={540} center start={start + 40} color={OK} size={64}>the winner stays in</Chip>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': First,
  'sol1-second': Second,
  'sol1-final': Final,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five powers at equal size around a ring. No crown, no group values, no choices.
export const Thumb: React.FC = () => {
  const pos = [[320, 52], [535, 175], [440, 395], [200, 395], [105, 175]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="u" style={{ color: RED }}>Wins?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 470 }}>
        <div style={{ position: 'absolute', left: 220, top: 135, width: 200, height: 200, borderRadius: 100, border: `10px dashed ${VIO}`, background: 'rgba(123,97,255,0.06)' }} />
        {pos.map(([x, y], i) => (
          <div key={i} style={{ position: 'absolute', left: x - 100, top: y - 48, width: 200, height: 96, boxSizing: 'border-box', background: '#fff', border: `6px solid ${COL[i]}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
            <Tex tex={POW[i]} size={54} color={COL[i]} />
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
