import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-half-million-subset-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;

// ---------- blocks ----------
/** Absolute block centred on (x, y): fades in at s, out at e. */
const Fx: React.FC<{ x: number; y: number; s: number; e?: number; rise?: number; sc?: boolean; children: React.ReactNode }> = ({ x, y, s, e = INF, rise = 14, sc = false, children }) => {
  const f = useCurrentFrame();
  if (f < s - 1 || f >= e) return null;
  const p = ease(f, s, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: p * (1 - ease(f, e - 7, 7)), transform: `translate(-50%, calc(-50% + ${(1 - p) * rise}px)) scale(${sc ? pop(f, s) : 1})` }}>
      {children}
    </div>
  );
};

const Tx: React.FC<{ tex: string; x: number; y: number; s: number; e?: number; size?: number; color?: string }> = ({ tex, x, y, s, e, size = 56, color }) => (
  <Fx x={x} y={y} s={s} e={e}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

const Lb: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, s, e, size = 44, color = C.ink, children }) => (
  <Fx x={x} y={y} s={s} e={e}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </Fx>
);

const Pl: React.FC<{ x: number; y: number; s: number; e?: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, s, e, color, soft = false, size = 48, children }) => (
  <Fx x={x} y={y} s={s} e={e} sc>
    <div style={{ background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  </Fx>
);

/** Row of items on one baseline, centred on (x, y). */
const Rw: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: 'translate(-50%, -50%)' }}>{children}</div>
);
const It: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e = INF, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8) * (1 - ease(f, e - 7, 7));
  return <div style={{ opacity: p, transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)`, display: 'flex', alignItems: 'center' }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tile: React.FC<{ n: string | number; x: number; y: number; s: number; e?: number; g?: number; grey?: number; size?: number; ring?: string }> = ({ n, x, y, s, e, g = INF, grey = INF, size = 104, ring }) => {
  const f = useCurrentFrame();
  const gp = ease(f, g, 8);
  const xp = ease(f, grey, 8);
  return (
    <Fx x={x} y={y} s={s} e={e}>
      <div style={{ position: 'relative', width: size, height: size, borderRadius: size * 0.22, background: '#fff', border: `4px solid ${ring ?? (gp > 0.4 ? GRN : '#b9c0d0')}`, boxSizing: 'border-box', opacity: 1 - 0.6 * xp, transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - g) / 14)))})` }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: size * 0.2, background: `rgba(12,194,129,${gp})` }} />
        <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size / 2, fontWeight: 900, color: gp > 0.5 ? '#fff' : C.ink }}>{n}</div>
      </div>
    </Fx>
  );
};

/** Static mini tile (no timing). */
const Mini: React.FC<{ n: string | number; size?: number; hl?: boolean; green?: boolean }> = ({ n, size = 56, hl = false, green = true }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: green ? GRN : '#fff', border: `4px solid ${hl ? AMB : green ? GRN : '#b9c0d0'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, color: green ? '#fff' : C.ink }}>{n}</div>
);
/** A subset chip: its tiles in a pill (or an empty one). */
const SChip: React.FC<{ nums: number[]; hl?: number; red?: boolean }> = ({ nums, hl, red }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 18, background: '#fff', border: nums.length ? `3px solid ${C.line}` : `4px dashed ${RED}`, minWidth: nums.length ? 0 : 90, minHeight: 56, justifyContent: 'center', boxShadow: red ? `0 0 0 4px rgba(239,67,67,0.25)` : undefined }}>
    {nums.length ? nums.map((n) => <Mini key={n} n={n} hl={n === hl} />) : <span style={{ fontSize: 40, fontWeight: 900, color: RED }}>{'{ }'}</span>}
  </div>
);
const Arrow: React.FC<{ c?: string }> = ({ c = C.muted }) => <span style={{ fontSize: 52, fontWeight: 900, color: c, padding: '0 6px' }}>→</span>;

/** Fraction card under a tile. */
const FCard: React.FC<{ tex: string; x: number; y: number; s: number; e?: number; size?: number }> = ({ tex, x, y, s, e, size = 48 }) => (
  <Fx x={x} y={y} s={s} e={e}>
    <div style={{ background: '#fff', border: `3px solid ${VIO}`, borderRadius: 18, padding: '6px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fx>
);

const SX = [420, 600, 780, 960, 1140, 1320, 1500];
const SN = [2, 3, 4, 5, 0, 19, 20];
const Strip: React.FC<{ y: number; s: number; e?: number; g?: Record<number, number>; grey?: Record<number, number>; hide?: number[] }> = ({ y, s, e, g = {}, grey = {}, hide = [] }) => (
  <>
    {SN.map((n, i) =>
      hide.includes(i) ? null : n ? (
        <Tile key={i} n={n} x={SX[i]} y={y} s={s + i * 2} e={e} g={g[i] ?? INF} grey={grey[i] ?? INF} />
      ) : (
        <Lb key={i} x={SX[i]} y={y} s={s + i * 2} e={e} size={64} color={C.muted}>⋯</Lb>
      ),
    )}
  </>
);

const CHT = [T`\dfrac{10}{21}`, T`\dfrac{19}{21}`, T`\dfrac{19}{20}`, T`\dfrac{20}{21}`, T`\dfrac{40}{21}`];
const Chip: React.FC<{ i: number; x: number; y: number; lit?: number; green?: number; red?: number }> = ({ i, x, y, lit = -99, green = INF, red = INF }) => {
  const f = useCurrentFrame();
  const l = ease(f, lit, 8);
  const g = ease(f, green, 8);
  const r = ease(f, red, 8);
  const bc = r > 0.4 ? RED : g > 0.4 ? OK : l > 0.4 ? VIO : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', padding: '8px 22px', borderRadius: 20, background: g > 0.4 ? 'rgba(33,196,93,0.18)' : '#fff', border: `4px solid ${bc}`, opacity: 0.35 + 0.65 * Math.max(l, g, r), boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
      <Tex tex={CHT[i]} size={48} />
      {r > 0.4 && <span style={{ position: 'absolute', right: -16, top: -26, width: 46, height: 46, borderRadius: 23, background: RED, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, red)})` }}>✕</span>}
    </div>
  );
};
const ChipRow: React.FC<{ x?: number; y: number; gap?: number; lit?: number[]; green?: Record<number, number>; red?: Record<number, number> }> = ({ x = 960, y, gap = 300, lit = [], green = {}, red = {} }) => (
  <>
    {range(5).map((i) => <Chip key={i} i={i} x={x + (i - 2) * gap} y={y} lit={lit[i] ?? -99} green={green[i] ?? INF} red={red[i] ?? INF} />)}
  </>
);

const Cross: React.FC<{ x: number; y: number; s: number; size?: number }> = ({ x, y, s, size = 150 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: RED, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translate(-50%, -50%) scale(${pop(f, s)}) rotate(-8deg)`, boxShadow: '0 10px 30px rgba(239,67,67,0.4)' }}>✕</div>
  );
};

/** One piece of a stacked fraction with an optional cancelling strike. */
type Cx = { c: string; s: number };
const Nm: React.FC<{ v: string; size: number; col: string; cx?: Cx }> = ({ v, size, col, cx }) => {
  const f = useCurrentFrame();
  const p = cx ? ease(f, cx.s, 10) : 0;
  return (
    <span style={{ position: 'relative', display: 'inline-block', fontSize: size, fontWeight: 800, lineHeight: 1.1, color: p > 0.3 ? cx!.c : col, padding: '0 6px' }}>
      {v}
      {cx && <span style={{ position: 'absolute', left: 0, right: 0, top: '52%', height: 7, borderRadius: 4, background: cx.c, transform: `scaleX(${p})`, transformOrigin: '0 50%' }} />}
    </span>
  );
};
const F: React.FC<{ top: string; bot: string; size?: number; tx?: Cx; bx?: Cx; tc?: string; bc?: string }> = ({ top, bot, size = 64, tx, bx, tc = GRN, bc = VIO }) => (
  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', padding: '0 6px' }}>
    <Nm v={top} size={size} col={tc} cx={tx} />
    <div style={{ height: 5, alignSelf: 'stretch', background: C.ink, borderRadius: 3, margin: '2px 0' }} />
    <Nm v={bot} size={size} col={bc} cx={bx} />
  </div>
);
const Times: React.FC<{ size?: number }> = ({ size = 56 }) => <span style={{ fontSize: size, fontWeight: 800, color: C.ink, padding: '0 6px' }}>×</span>;
const Dots: React.FC<{ size?: number; cx?: Cx }> = ({ size = 64, cx }) => <Nm v="⋯" size={size} col={C.ink} cx={cx} />;

/** The question text with its highlights (frames in m: set, fraction, product, sum). */
const QT: React.FC<{ w: number; size?: number; m?: number[] }> = ({ w, size = 44, m = [INF, INF, INF, INF] }) => (
  <div style={{ width: w, fontSize: size, fontWeight: 600, lineHeight: 1.3, color: C.ink, whiteSpace: 'normal' }}>
    For each nonempty subset S of <Mark on={m[0]}>{'{2, 3, 4, …, 20}'}</Mark>, let p(S) be the <Mark on={m[2]}>product</Mark> of the numbers <Mark on={m[1]}>1/(k² − 1)</Mark> for all k in S. What is the{' '}
    <Mark on={m[3]}>sum of p(S) over all nonempty subsets S</Mark>?
  </div>
);
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: number[] }> = ({ x, y, w, size, m }) => (
  <Fx x={x} y={y} s={0} rise={0}>
    <div style={{ background: '#fff', borderRadius: 24, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <QT w={w - 72} size={size} m={m} />
    </div>
  </Fx>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const heights = range(12).map(() => 0);
  const chips = range(36).map((i) => {
    const b = (i * 5) % 12; // scatter the buckets, 3 chips each: the pile stays below the card
    const y = 815 - 24 * heights[b]++;
    return { x: 700 + b * 43 + 21, y, st: at(s, 1, 0.08) + Math.round(i * s.lines[1].frames * 0.02) };
  });
  return (
    <>
      <Strip y={300} s={-30} />
      <Fx x={960} y={525} s={-30}>
        <div style={{ background: '#fff', border: `5px solid ${f > at(s, 0, 0.7) ? RED : VIO}`, borderRadius: 30, padding: '24px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
          <Tex tex={T`\dfrac{40}{21}`} size={110} />
        </div>
      </Fx>
      <Cross x={1150} y={440} s={at(s, 0, 0.7)} />
      <Pl x={960} y={165} s={at(s, 1, 0.12)} color={VIO} size={52}>524,287 products</Pl>
      {chips.map((c, i) => {
        const p = Math.min(1, Math.max(0, (f - c.st) / 14));
        if (p <= 0) return null;
        return <div key={i} style={{ position: 'absolute', left: c.x - 24, top: 690 + (c.y - 690) * p * p, width: 40, height: 22, borderRadius: 8, background: 'rgba(123,97,255,0.25)', border: `3px solid ${VIO}`, opacity: Math.min(1, p * 3) }} />;
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <QCard x={960} y={225} w={1640} m={[L(0, 0.3), L(1, 0.35), L(2, 0.3), L(3, 0.35)]} />
      <Strip y={580} s={4} g={{ 0: L(0, 0.55), 2: L(0, 0.7), 6: L(0, 0.85) }} />
      <Tx tex={T`k \to \dfrac{1}{k^2 - 1}`} x={960} y={445} s={L(1, 0.3)} size={60} color={VIO} />
      <ChipRow y={770} lit={[L(5, 0.12), L(5, 0.4), L(5, 0.68), L(6, 0.05), L(6, 0.5)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const drop = ease(f, L(1, 0.82), 22);
  return (
    <>
      <Strip y={290} s={-30} g={{ 0: 0, 1: 0 }} grey={{ 2: 4, 3: 4, 4: 4, 5: 4, 6: 4 }} />
      <Tx tex={T`2^2 - 1 = 4 - 1 = 3`} x={560} y={450} s={L(0, 0.2)} size={58} />
      <Tx tex={T`2 \to \dfrac13`} x={560} y={580} s={L(0, 0.75)} size={60} color={VIO} />
      <Tx tex={T`3 \to \dfrac{1}{3^2 - 1} = \dfrac18`} x={1250} y={480} s={L(1, 0.05)} size={60} color={VIO} />
      <Fx x={700} y={740} s={L(1, 0.4)} e={L(1, 0.82)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <SChip nums={[2, 3]} />
          <Arrow />
          <Tex tex={T`\dfrac13 \times \dfrac18 = \dfrac1{24}`} size={60} />
        </div>
      </Fx>
      <Fx x={1560} y={700} s={L(1, 0.8)}>
        <div style={{ width: 380, height: 230, boxSizing: 'border-box', paddingTop: 14, borderRadius: 26, border: `5px dashed ${VIO}`, background: 'rgba(123,97,255,0.07)', textAlign: 'center', fontSize: 40, fontWeight: 900, color: VIO }}>grand total = ?</div>
      </Fx>
      {f >= L(1, 0.82) && <Tx tex={T`\dfrac1{24}`} x={1000 + 560 * drop} y={740 - 10 * drop} s={L(1, 0.82)} size={60} />}
    </>
  );
};

const QSmall: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Fx x={620} y={235} s={s} rise={0}>
      <div style={{ background: '#fff', borderRadius: 22, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <QT w={1000} size={38} />
      </div>
    </Fx>
  </>
);
const Pause1: SceneComponent = ({ scene: s }) => (
  <>
    <QSmall s={0} />
    {range(5).map((i) => <Chip key={i} i={i} x={190 + (i % 3) * 340 + (i > 2 ? 170 : 0)} y={520 + Math.floor(i / 3) * 150} lit={0} />)}
    <Countdown scene={s} seconds={5} x={1500} y={610} tick={TICK} />
  </>
);

// ---- Solution 1
const Totals: React.FC<{ rows: { n: number; tex: string; s: number }[] }> = ({ rows }) => (
  <>
    <Lb x={1640} y={170} s={0} size={44} color={C.muted}>totals</Lb>
    {rows.map((r, i) => (
      <Fx key={i} x={1640} y={290 + i * 165} s={r.s} sc>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 22, padding: '8px 26px', border: `3px solid ${VIO}` }}>
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>ends at {r.n}</span>
          <Tex tex={r.tex} size={52} />
        </div>
      </Fx>
    ))}
  </>
);
const SRow: React.FC<{ nums: number[]; prod: string; y: number; s: number; ps: number; pulse?: number }> = ({ nums, prod, y, s, ps, pulse = INF }) => {
  const f = useCurrentFrame();
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <>
      <Fx x={760} y={y} s={s}>
        <div style={{ transform: `scale(${1 + 0.1 * pl})` }}><SChip nums={nums} /></div>
      </Fx>
      <Fx x={900} y={y} s={s}><Arrow /></Fx>
      <Tx tex={prod} x={1010} y={y} s={ps} size={48} />
    </>
  );
};

const Sol1Small: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const mv = (a: number, b: number, st: number, d = 22) => a + (b - a) * ease(f, st, d);
  return (
    <>
      <Strip y={300} s={-30} e={L(0, 0.35)} hide={[0]} />
      <Tile n={2} x={mv(420, 190, L(0, 0.3))} y={300} s={-30} g={0} />
      <Tile n={3} x={mv(600, 330, L(2, 0.05))} y={300} s={L(2, 0.0)} g={0} />
      <SRow nums={[2]} prod={T`\dfrac13`} y={385} s={L(1, 0.05)} ps={L(1, 0.4)} pulse={L(2, 0.45)} />
      <SRow nums={[3]} prod={T`\dfrac18`} y={515} s={L(2, 0.62)} ps={L(3, 0.2)} />
      <SRow nums={[2, 3]} prod={T`\dfrac1{24}`} y={645} s={L(2, 0.84)} ps={L(3, 0.42)} />
      <Tx tex={T`\dfrac13 + \dfrac18 + \dfrac1{24}`} x={700} y={805} s={L(3, 0.5)} e={L(3, 0.78)} size={56} />
      <Tx tex={T`\dfrac{8}{24} + \dfrac{3}{24} + \dfrac{1}{24} = \dfrac{8+3+1}{24}`} x={700} y={805} s={L(3, 0.78)} size={56} />
      <Tx tex={T`= \dfrac{12}{24} = \dfrac12`} x={1400} y={805} s={L(4, 0.1)} size={56} />
      <Totals rows={[{ n: 2, tex: T`\dfrac13`, s: L(1, 0.8) }, { n: 3, tex: T`\dfrac12`, s: L(4, 0.7) }]} />
    </>
  );
};

const BoxT: React.FC<{ x: number; w: number; s: number; title: string }> = ({ x, w, s, title }) => (
  <Fx x={x + w / 2} y={385} s={s} rise={0}>
    <div style={{ width: w, height: 470, borderRadius: 26, border: `4px solid ${C.line}`, background: 'rgba(255,255,255,0.7)', boxSizing: 'border-box', paddingTop: 12, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, alignSelf: 'flex-start' }}>{title}</div>
  </Fx>
);
const Sol1Grow: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <BoxT x={60} w={410} s={L(0, 0.35)} title="old subsets" />
      <BoxT x={510} w={360} s={L(1, 0.05)} title="4 alone" />
      <BoxT x={910} w={500} s={L(1, 0.55)} title="4 + an old subset" />
      <Tile n={4} x={200} y={720} s={L(0, 0.05)} e={L(2, 0)} g={L(0, 0.1)} />
      <FCard tex={T`\dfrac1{15}`} x={360} y={720} s={L(0, 0.12)} e={L(2, 0)} />
      {[[2], [3], [2, 3]].map((n, i) => (
        <Fx key={i} x={265} y={270 + i * 74} s={L(0, 0.5 + i * 0.1)}><SChip nums={n} /></Fx>
      ))}
      <Tx tex={T`\dfrac12`} x={265} y={535} s={L(0, 0.78)} size={52} />
      <Fx x={690} y={270} s={L(1, 0.25)}><SChip nums={[4]} /></Fx>
      <Tx tex={T`\dfrac1{15}`} x={690} y={535} s={L(1, 0.6)} size={52} />
      {[[2, 4], [3, 4], [2, 3, 4]].map((n, i) => (
        <Fx key={i} x={1160} y={270 + i * 74} s={L(1, 0.6 + i * 0.1)}><SChip nums={n} hl={4} /></Fx>
      ))}
      <Tx tex={T`\dfrac1{30}`} x={1160} y={535} s={L(2, 0.9)} size={52} />
      <Tx tex={T`\left(\dfrac13 + \dfrac18 + \dfrac1{24}\right) \times \dfrac1{15}`} x={500} y={730} s={L(2, 0.1)} e={L(3, 0)} size={52} />
      <Tx tex={T`= \dfrac12 \times \dfrac1{15} = \dfrac1{30}`} x={1230} y={730} s={L(2, 0.55)} e={L(3, 0)} size={52} />
      <Tx tex={T`\dfrac12 + \dfrac1{15} + \dfrac1{30} = \dfrac{15 + 2 + 1}{30}`} x={620} y={800} s={L(3, 0.45)} size={56} />
      <Tx tex={T`= \dfrac{18}{30} = \dfrac35`} x={1300} y={800} s={L(4, 0.1)} size={56} />
      <Totals rows={[{ n: 2, tex: T`\dfrac13`, s: -30 }, { n: 3, tex: T`\dfrac12`, s: -30 }, { n: 4, tex: T`\dfrac35`, s: L(4, 0.7) }]} />
    </>
  );
};

const PCol: React.FC<{ x: number; top: string; bot: string; s: number; e?: number; size?: number }> = ({ x, top, bot, s, e, size = 100 }) => (
  <Fx x={x} y={400} s={s} e={e}>
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ opacity: 1 }}><Nm v={top} size={size} col={GRN} /></div>
      <div style={{ height: 6, width: size * 1.1, background: C.ink, borderRadius: 3, margin: '4px 0' }} />
      <Nm v={bot} size={size} col={VIO} />
    </div>
  </Fx>
);
const Sol1Pattern: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const land = (st: number): React.CSSProperties => ({ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 24}px) scale(${1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - st) / 18)))})` });
  const arrow = (x: number, y: number, st: number, c: string) => <Fx key={`${x}${y}`} x={x} y={y} s={st}><span style={{ fontSize: 46, fontWeight: 900, color: c }}>+1 →</span></Fx>;
  return (
    <>
      <Lb x={300} y={180} s={-30} color={C.muted}>ends at 2</Lb>
      <Lb x={640} y={180} s={-30} color={C.muted}>ends at 3</Lb>
      <Lb x={980} y={180} s={-30} color={C.muted}>ends at 4</Lb>
      <PCol x={300} top="1" bot="3" s={-30} />
      <PCol x={640} top="1" bot="2" s={-30} e={L(0, 0.4)} />
      <PCol x={640} top="2" bot="4" s={L(0, 0.4)} />
      <PCol x={980} top="3" bot="5" s={-30} />
      <Pl x={640} y={262} s={L(0, 0.45)} e={L(1, 0)} color={AMB} size={40}>×2</Pl>
      <Pl x={640} y={600} s={L(0, 0.55)} e={L(1, 0)} color={AMB} size={40}>×2</Pl>
      {arrow(470, 345, L(1, 0.35), GRN)}
      {arrow(810, 345, L(1, 0.5), GRN)}
      {arrow(470, 455, L(1, 0.6), VIO)}
      {arrow(810, 455, L(1, 0.75), VIO)}
      <Lb x={980} y={262} s={L(2, 0.35)} size={40} color={AMB}>one below 4</Lb>
      <Lb x={980} y={600} s={L(2, 0.6)} size={40} color={AMB}>one above 4</Lb>
      <Lb x={1250} y={400} s={L(3, 0.05)} size={80} color={C.muted}>⋯</Lb>
      <Lb x={1560} y={180} s={L(3, 0.05)} color={C.muted}>ends at 20</Lb>
      <Fx x={1560} y={400} s={L(3, 0.3)} rise={0}>
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={land(L(3, 0.45))}><Nm v="19" size={100} col={GRN} /></div>
          <div style={{ height: 6, width: 190, background: C.ink, borderRadius: 3, margin: '4px 0' }} />
          <div style={land(L(3, 0.62))}><Nm v="21" size={100} col={VIO} /></div>
        </div>
      </Fx>
      <Win0 s={L(3, 0.3)}><Chip i={1} x={1560} y={660} lit={-99} green={L(3, 0.82)} /></Win0>
      <Chime start={L(3, 0) + s.lines[3].frames - 8} />
      <Pl x={800} y={780} s={L(4, 0.12)} color={AMB} soft size={46}>pattern spotted, not proved yet</Pl>
      <Lb x={1450} y={780} s={L(4, 0.6)} size={46} color={VIO}>→ Solution 2</Lb>
    </>
  );
};

// ---- Solution 2
const pick = (f: number, list: [number, 'o' | 'f'][]) => {
  let v: 'o' | 'f' | null = null;
  for (const [st, k] of list) if (f >= st) v = k;
  return v;
};
const Ring: React.FC<{ x: number; k: 'o' | 'f' | null }> = ({ x, k }) =>
  k ? <div style={{ position: 'absolute', left: x + (k === 'o' ? -78 - 30 : 66 - 38), top: 286 - (k === 'o' ? 56 : 95), width: k === 'o' ? 60 : 76, height: k === 'o' ? 112 : 190, borderRadius: 50, border: `6px solid ${AMB}`, boxSizing: 'border-box', background: 'rgba(245,159,10,0.10)' }} /> : null;
const BRow: React.FC<{ x?: number; y: number; a: string; b: string; chip: number[]; prod: string; s: number; red?: boolean }> = ({ x = 900, y, a, b, chip, prod, s, red }) => (
  <Fx x={x} y={y} s={s} rise={8}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 22px', borderRadius: 24, border: red ? `5px solid ${RED}` : '5px solid transparent', background: red ? 'rgba(239,67,67,0.07)' : 'transparent' }}>
      <div style={{ border: `3px solid ${VIO}`, borderRadius: 16, background: '#fff', padding: '8px 14px', minWidth: 70, textAlign: 'center' }}><Tex tex={a} size={48} /></div>
      <div style={{ border: `3px solid ${VIO}`, borderRadius: 16, background: '#fff', padding: '8px 14px', minWidth: 70, textAlign: 'center' }}><Tex tex={b} size={48} /></div>
      <Arrow />
      <SChip nums={chip} red={red} />
      <Arrow />
      <Tex tex={prod} size={48} color={red ? RED : C.ink} />
    </div>
  </Fx>
);
const Sol2Brackets: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const p1 = pick(f, [[L(1, 0.05), 'o'], [L(1, 0.45), 'f'], [L(2, 0.1), 'f'], [L(2, 0.55), 'o'], [L(3, 0.05), 'f'], [L(3, 0.38), 'o'], [L(3, 0.7), 'f'], [L(4, 0.1), 'o']]);
  const p2 = pick(f, [[L(1, 0.3), 'o'], [L(1, 0.75), 'f'], [L(2, 0.1), 'o'], [L(2, 0.55), 'f'], [L(3, 0.05), 'o'], [L(3, 0.38), 'f'], [L(3, 0.7), 'f'], [L(4, 0.1), 'o']]);
  const tile = (p: 'o' | 'f' | null) => (f < L(2, 0.05) || !p ? {} : p === 'f' ? { g: 0 } : { grey: 0 });
  return (
    <>
      <Tile n={2} x={760} y={150} s={-30} size={92} {...tile(p1)} />
      <Tile n={3} x={1160} y={150} s={-30} size={92} {...tile(p2)} />
      <Tx tex={T`\left(1 + \dfrac13\right)`} x={760} y={290} s={L(0, 0.35)} size={64} />
      <Tx tex={T`\left(1 + \dfrac18\right)`} x={1160} y={290} s={L(0, 0.65)} size={64} />
      <Ring x={760} k={p1} />
      <Ring x={1160} k={p2} />
      <BRow x={540} y={500} a={T`\dfrac13`} b="1" chip={[2]} prod={T`\dfrac13`} s={L(3, 0.1)} />
      <BRow x={540} y={690} a="1" b={T`\dfrac18`} chip={[3]} prod={T`\dfrac18`} s={L(3, 0.4)} />
      <BRow x={1380} y={500} a={T`\dfrac13`} b={T`\dfrac18`} chip={[2, 3]} prod={T`\dfrac1{24}`} s={L(3, 0.7)} />
      <BRow x={1380} y={680} a="1" b="1" chip={[]} prod="1" s={L(4, 0.15)} red />
      <Pl x={1380} y={790} s={L(4, 0.3)} color={RED} size={50}>empty set</Pl>
    </>
  );
};

const BX = [300, 560, 830, 1020, 1250];
const BT = [T`\left(1 + \dfrac13\right)`, T`\left(1 + \dfrac18\right)`, T`\left(1 + \dfrac1{15}\right)`, T`\cdots`, T`\left(1 + \dfrac1{399}\right)`];
const Sol2Chain: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const g = L(5, 0);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(7, 0.55)) / 30)));
  const cs: Cx[] = [{ c: BLU, s: 0 }, { c: AMB, s: 0 }, { c: VIO, s: 0 }];
  const c1 = (k: number, t: number): Cx => ({ c: cs[k].c, s: L(5, t) });
  const c2 = (k: number, t: number): Cx => ({ c: cs[k].c, s: L(6, t) });
  const stage = (i: number) => [
    [T`\dfrac43`, T`\dfrac98`, T`\dfrac{16}{15}`],
    [T`\dfrac{{\color{#0cc281}2 \times 2}}{3}`, T`\dfrac{{\color{#0cc281}3 \times 3}}{8}`, T`\dfrac{{\color{#0cc281}4 \times 4}}{15}`],
    [T`\dfrac{{\color{#0cc281}2 \times 2}}{{\color{#7b61ff}1 \times 3}}`, T`\dfrac{{\color{#0cc281}3 \times 3}}{{\color{#7b61ff}2 \times 4}}`, T`\dfrac{{\color{#0cc281}4 \times 4}}{{\color{#7b61ff}3 \times 5}}`],
  ][i];
  const starts = [L(1, 0.1), L(2, 0.3), L(3, 0.2)];
  return (
    <>
      <Win0 e={L(5, 0)}>
        <Tile n={20} x={BX[4]} y={115} s={L(0, 0.3)} size={80} />
        {BT.map((t, i) => <Tx key={i} tex={t} x={BX[i]} y={245} s={L(0, 0.15 + i * 0.08)} size={56} />)}
        {[0, 1, 2].map((k) => starts.map((st, j) => (
          <Tx key={`${k}${j}`} tex={stage(j)[k]} x={BX[k]} y={430} s={st + k * 5} e={j < 2 ? starts[j + 1] : L(5, 0)} size={60} />
        )))}
        <Lb x={180} y={430} s={L(1, 0.1)} size={56}>=</Lb>
        {[430, 695, 955].map((x, i) => <Lb key={x} x={x} y={430} s={L(1, 0.1) + i * 5} size={56}>×</Lb>)}
        <Lb x={1030} y={430} s={L(1, 0.1) + 10} size={56}>⋯</Lb>
        <Tx tex={T`(k - 1)(k + 1) = k^2 - 1`} x={560} y={640} s={L(3, 0.05)} e={L(4, 0)} size={64} color={VIO} />
        <Tx tex={T`19 \times 21 = 399`} x={1250} y={640} s={L(3, 0.8)} e={L(4, 0)} size={64} />
        <Fx x={1440} y={440} s={L(3, 0.25)} e={L(4, 0)}>
          <svg width={540} height={150} viewBox="0 0 540 150">
            <line x1={30} y1={80} x2={510} y2={80} stroke={C.ink} strokeWidth={6} />
            {[2, 3, 4].map((n, i) => (
              <g key={n}>
                <line x1={90 + i * 180} y1={62} x2={90 + i * 180} y2={98} stroke={C.ink} strokeWidth={6} />
                <text x={90 + i * 180} y={140} textAnchor="middle" fontSize={52} fontWeight={900} fill={n === 3 ? VIO : C.ink}>{n}</text>
              </g>
            ))}
            <circle cx={270} cy={80} r={16} fill={VIO} />
            <text x={270} y={34} textAnchor="middle" fontSize={40} fontWeight={800} fill={VIO}>between 2 and 4</text>
          </svg>
        </Fx>
        <Tx tex={T`\dfrac{3 \times 3}{2 \times 4} = \dfrac32 \times \dfrac34`} x={960} y={620} s={L(4, 0.15)} size={72} />
      </Win0>
      <Fx x={BX[4] + 330} y={245} s={L(0, 0.55)} e={L(8, 0.15)}>
        <div style={{ border: `5px solid ${RED}`, borderRadius: 18, padding: '2px 22px', opacity: 0.5 + 0.5 * pulse, transform: `scale(${1 + 0.35 * pulse})` }}><Tex tex={T`- 1`} size={64} /></div>
      </Fx>
      {/* row 1: first parts */}
      <Win0 s={g} e={L(9, 0.05)}>
        <Lb x={150} y={430} s={g} size={36} color={C.muted}>first parts</Lb>
        <Rw x={880} y={430} gap={4}>
          <It s={L(5, 0.05)}><F top="2" bot="1" tx={c1(0, 0.6)} /></It>
          <It s={L(5, 0.12)}><Times /></It>
          <It s={L(5, 0.16)}><F top="3" bot="2" tx={c1(1, 0.7)} bx={c1(0, 0.6)} /></It>
          <It s={L(5, 0.24)}><Times /></It>
          <It s={L(5, 0.28)}><F top="4" bot="3" tx={c1(2, 0.8)} bx={c1(1, 0.7)} /></It>
          <It s={L(5, 0.36)}><Times /></It>
          <It s={L(5, 0.4)}><Dots cx={{ c: C.muted, s: L(5, 0.8) }} /></It>
          <It s={L(5, 0.46)}><Times /></It>
          <It s={L(5, 0.5)}><F top="20" bot="19" bx={{ c: C.muted, s: L(5, 0.8) }} /></It>
          <It s={L(5, 0.9)}><Tex tex="= 20" size={72} color={OK} /></It>
        </Rw>
        <Lb x={150} y={620} s={L(6, 0)} size={36} color={C.muted}>second parts</Lb>
        <Rw x={880} y={620} gap={4}>
          <It s={L(6, 0.05)}><F top="2" bot="3" bx={c2(0, 0.45)} /></It>
          <It s={L(6, 0.12)}><Times /></It>
          <It s={L(6, 0.16)}><F top="3" bot="4" tx={c2(0, 0.45)} bx={c2(1, 0.58)} /></It>
          <It s={L(6, 0.24)}><Times /></It>
          <It s={L(6, 0.28)}><F top="4" bot="5" tx={c2(1, 0.58)} bx={c2(2, 0.7)} /></It>
          <It s={L(6, 0.36)}><Times /></It>
          <It s={L(6, 0.4)}><Dots cx={{ c: C.muted, s: L(6, 0.7) }} /></It>
          <It s={L(6, 0.46)}><Times /></It>
          <It s={L(6, 0.5)}><F top="20" bot="21" tx={{ c: C.muted, s: L(6, 0.7) }} /></It>
          <It s={L(6, 0.88)}><Tex tex={T`= \dfrac{2}{21}`} size={72} color={OK} /></It>
        </Rw>
      </Win0>
      <Win0 s={L(7, 0.1)} e={L(8, 0.2)}>
        <Tx tex={T`20 \times \dfrac2{21} = \dfrac{40}{21}`} x={760} y={790} s={L(7, 0.1)} size={64} />
        <Pl x={1380} y={790} s={L(7, 0.5)} color={AMB} size={46}>not done yet</Pl>
      </Win0>
      <Win0 s={L(8, 0.15)} e={L(9, 0.05)}>
        <Rw x={800} y={790}>
          <It s={L(8, 0.2)}><Tex tex={T`\dfrac{40}{21} - \dfrac{21}{21}`} size={64} /></It>
          <It s={L(8, 0.7)}><Tex tex={T`= \dfrac{19}{21}`} size={64} /></It>
        </Rw>
        <Win0 s={L(8, 0.7)}><Chip i={1} x={1560} y={790} green={L(8, 0.7)} /></Win0>
      </Win0>
      <Chime start={L(8, 0) + s.lines[8].frames - 8} />
      <Pl x={960} y={400} s={L(9, 0.15)} color={VIO} size={54}>tiny list: find the pattern</Pl>
      <Pl x={960} y={570} s={L(9, 0.4)} color={GRN} size={54}>brackets: prove it</Pl>
    </>
  );
};
const Win0: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f < s - 1 || f >= e) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, e - 8, 8) }}>{children}</div>;
};

// ---- Traps
const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const barX = 540;
  const bw = 21 * 40;
  const fill = ease(f, L(5, 0.15), 30);
  return (
    <>
      <ChipRow y={200} gap={300} green={{ 1: -30 }} red={{ 4: L(0, 0.75), 2: L(2, 0.9), 3: L(3, 0.9), 0: L(5, 0.9) }} />
      <Win0 s={L(0, 0.05)} e={L(1, 0)}>
        <Tx tex={T`\dfrac{40}{21} = 1 + \dfrac{19}{21}`} x={820} y={420} s={L(0, 0.2)} size={80} />
        <Pl x={1235} y={330} s={L(0, 0.45)} color={RED} size={42}>empty set</Pl>
        <BRow y={620} a="1" b="1" chip={[]} prod="1" s={L(0, 0.4)} red />
      </Win0>
      <Win0 s={L(1, 0.1)} e={L(4, 0.05)}>
        <Fx x={960} y={520} s={L(1, 0.45)} rise={0}>
          <div style={{ width: 400, height: 360, boxSizing: 'border-box', borderRadius: 26, border: `5px solid ${OK}`, background: 'rgba(33,196,93,0.10)', padding: '14px 20px', textAlign: 'center', fontSize: 42, fontWeight: 800, color: OK }}>
            list with only 2
            <div style={{ color: C.ink, marginTop: 6 }}><Tex tex={T`\dfrac13`} size={84} /></div>
            <div style={{ color: C.ink, fontSize: 36, marginTop: 6 }}>true total</div>
          </div>
        </Fx>
        {[{ x: 360, c: 'C', lbl: 'last number on the bottom', a: T`\dfrac{19}{20} \leftrightarrow \dfrac12`, b: T`\dfrac12 \ne \dfrac13`, s: 1, t: 0.1 }, { x: 1560, c: 'D', lbl: 'last number on top', a: T`\dfrac{20}{21} \leftrightarrow \dfrac23`, b: T`\dfrac23 \ne \dfrac13`, s: 3, t: 0.1 }].map((cd) => (
          <Fx key={cd.c} x={cd.x} y={520} s={L(1, 0.2)} rise={0}>
            <div style={{ width: 560, height: 360, boxSizing: 'border-box', borderRadius: 26, border: `4px solid ${C.line}`, background: '#fff' }} />
          </Fx>
        ))}
        <Lb x={360} y={385} s={L(2, 0.1)} size={40} color={RED}>last number on the bottom</Lb>
        <Tx tex={T`\dfrac{19}{20} \leftrightarrow \dfrac12`} x={360} y={470} s={L(2, 0.35)} size={48} />
        <Tx tex={T`\dfrac12 \ne \dfrac13`} x={360} y={615} s={L(2, 0.65)} size={48} color={RED} />
        <Lb x={1560} y={385} s={L(3, 0.1)} size={40} color={RED}>last number on top</Lb>
        <Tx tex={T`\dfrac{20}{21} \leftrightarrow \dfrac23`} x={1560} y={470} s={L(3, 0.35)} size={48} />
        <Tx tex={T`\dfrac23 \ne \dfrac13`} x={1560} y={615} s={L(3, 0.65)} size={48} color={RED} />
      </Win0>
      <Win0 s={L(4, 0.05)}>
        <Tx tex={T`\dfrac{10}{21} < \dfrac12`} x={960} y={410} s={L(4, 0.15)} size={80} />
        <Fx x={barX + bw / 2} y={620} s={L(4, 0.35)} rise={0}>
          <svg width={bw + 4} height={150} viewBox={`-2 -70 ${bw + 4} 150`} style={{ overflow: 'visible' }}>
            <rect x={0} y={0} width={bw} height={64} rx={8} fill="#fff" stroke={C.ink} strokeWidth={4} />
            <rect x={0} y={0} width={10 * 40} height={64} rx={8} fill={VIO} opacity={0.8} />
            <rect x={0} y={0} width={Math.max(10 * 40, 10.5 * 40 * fill)} height={64} rx={8} fill={fill > 0 ? AMB : VIO} opacity={fill > 0 ? 0.9 : 0} />
            {range(22).map((i) => <line key={i} x1={i * 40} y1={0} x2={i * 40} y2={64} stroke={C.ink} strokeWidth={2} opacity={0.5} />)}
            <line x1={10.5 * 40} y1={-30} x2={10.5 * 40} y2={94} stroke={RED} strokeWidth={6} />
            <text x={10.5 * 40} y={-42} textAnchor="middle" fontSize={44} fontWeight={900} fill={RED}>half</text>
            <text x={0} y={134} fontSize={40} fontWeight={800} fill={C.muted}>21 equal parts</text>
          </svg>
        </Fx>
        <Lb x={960} y={800} s={L(5, 0.18)} size={44} color={AMB}>2 and 3 alone already reach half</Lb>
        {[0, 1, 2].map((i) => (
          <Pl key={i} x={barX + 10.5 * 40 + 70 + i * 90} y={730} s={L(5, 0.55 + i * 0.08)} color={VIO} size={36}>+</Pl>
        ))}
        <Lb x={barX + 10.5 * 40 + 370} y={730} s={L(5, 0.75)} size={40} color={VIO}>more</Lb>
      </Win0>
    </>
  );
};

// ---- Variant
const Variant: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Tx tex={T`k \to \dfrac1k`} x={960} y={165} s={L(0, 0.15)} size={64} color={VIO} />
      {range(8).map((i) => (
        <Tile key={i} n={i + 2} x={540 + 120 * i} y={330} s={L(0, 0.3 + i * 0.03)} size={92} />
      ))}
      {range(8).map((i) => <FCard key={i} tex={T`\dfrac1{${i + 2}}`} x={540 + 120 * i} y={460} s={L(0, 0.45 + i * 0.04)} />)}
      <Fx x={960} y={680} s={L(1, 0.2)} rise={0}>
        <div style={{ background: '#fff', border: `5px solid ${VIO}`, borderRadius: 26, padding: '16px 36px', fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
          sum of the products over all nonempty<br />subsets of {'{2, 3, …, 9}'} = ?
        </div>
      </Fx>
    </>
  );
};
const Pause2: SceneComponent = ({ scene: s }) => (
  <>
    <Fx x={960} y={210} s={0} rise={0}>
      <div style={{ background: '#fff', border: `5px solid ${VIO}`, borderRadius: 26, padding: '14px 36px', fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
        k → 1/k · sum of the products over all nonempty<br />subsets of {'{2, 3, …, 9}'} = ?
      </div>
    </Fx>
    <Countdown scene={s} seconds={5} x={960} y={660} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const c = (k: number, t: number): Cx => ({ c: [BLU, AMB][k], s: L(2, t) });
  return (
    <>
      <Tx tex={T`\left(1 + \dfrac12\right)\left(1 + \dfrac13\right) \cdots \left(1 + \dfrac19\right)`} x={960} y={250} s={L(0, 0.35)} size={72} />
      <Rw x={960} y={450} gap={4}>
        <It s={L(1, 0.15)}><F top="3" bot="2" tx={c(0, 0.1)} /></It>
        <It s={L(1, 0.3)}><Times /></It>
        <It s={L(1, 0.35)}><F top="4" bot="3" tx={c(1, 0.3)} bx={c(0, 0.1)} /></It>
        <It s={L(1, 0.5)}><Times /></It>
        <It s={L(1, 0.55)}><Dots cx={{ c: C.muted, s: L(2, 0.5) }} /></It>
        <It s={L(1, 0.7)}><Times /></It>
        <It s={L(1, 0.75)}><F top="10" bot="9" bx={{ c: C.muted, s: L(2, 0.5) }} /></It>
      </Rw>
      <Tx tex={T`= \dfrac{10}{2} = 5`} x={960} y={625} s={L(2, 0.6)} size={80} />
      <Rw x={900} y={805} gap={20}>
        <It s={L(3, 0.1)}><Tex tex="5 - 1 =" size={80} /></It>
        <It s={L(3, 0.85)}><Tex tex="4" size={80} color={OK} /></It>
      </Rw>
      <Pl x={1400} y={805} s={L(3, 0.3)} color={RED} size={42}>the 1 is the empty set</Pl>
      <Chime start={L(3, 0) + s.lines[3].frames - 8} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const xs = [420, 860, 1300];
  return (
    <>
      {xs.map((x, i) => {
        const st = L(0, 0.35 + i * 0.2);
        const p = ease(f, st, 14);
        return (
          <div key={i}>
            <Fx x={x} y={440} s={L(0, 0.1 + i * 0.05)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 90, fontWeight: 800 }}>
                <span>(</span>
                <span>1 +</span>
                <div style={{ width: 86, height: 86, borderRadius: 20, border: `4px dashed ${C.line}`, boxSizing: 'border-box' }} />
                <span>)</span>
              </div>
            </Fx>
            {f >= st - 1 && (
              <div style={{ position: 'absolute', left: x + 68, top: 140 + (440 - 140) * p - 43 + 0, width: 86, height: 86, transform: 'translate(-50%, 0)', opacity: Math.min(1, p * 4) }}>
                <Mini n={'abc'[i]} size={86} />
              </div>
            )}
          </div>
        );
      })}
      <Fx x={1660} y={440} s={L(1, 0.2)} sc>
        <div style={{ border: `5px solid ${RED}`, borderRadius: 20, padding: '4px 24px', fontSize: 90, fontWeight: 800 }}>− 1</div>
      </Fx>
      <Pl x={1660} y={560} s={L(1, 0.5)} color={RED} size={42}>empty set</Pl>
      <SignOff start={at(s, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-small': Sol1Small,
  'sol1-grow': Sol1Grow,
  'sol1-pattern': Sol1Pattern,
  'sol2-brackets': Sol2Brackets,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tile row 2 … 20, three fraction cards, 2 and 4 joined. No answer, no choices.
export const Thumb: React.FC = () => {
  const xs = [60, 190, 320, 450, 600];
  const Til = ({ n, x, on }: { n: string; x: number; on?: boolean }) => (
    <div style={{ position: 'absolute', left: x, top: 150, width: 108, height: 108, borderRadius: 24, background: on ? GRN : '#fff', border: `5px solid ${on ? GRN : '#b9c0d0'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: on ? '#fff' : C.ink }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span key="u" style={{ color: RED }}>40/21?</span>]}>
      <div style={{ position: 'relative', width: 720, height: 560 }}>
        <svg width={720} height={200} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${xs[0] + 54} 148 C ${xs[0] + 54} 20, ${xs[2] + 54} 20, ${xs[2] + 54} 148`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <Til n="2" x={xs[0]} on />
        <Til n="3" x={xs[1]} />
        <Til n="4" x={xs[2]} on />
        <div style={{ position: 'absolute', left: xs[3], top: 150, width: 108, height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.muted }}>⋯</div>
        <Til n="20" x={xs[4]} />
        {[T`\dfrac13`, T`\dfrac18`, T`\dfrac1{15}`].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 6, top: 290, width: 120, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: '#fff', border: `4px solid ${VIO}`, borderRadius: 18, padding: '16px 14px' }}>
              <Tex tex={t} size={60} />
            </div>
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
