import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-fractions-sum-999-stop';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INK = C.ink, GRN = C.primary, VIO = C.violet, AMB = C.amber, RED = C.red, MUT = C.muted;
const GREY = '#b9bfcc';
const BAND = 'rgba(12, 194, 129, 0.18)';
const NEVER = 1e9;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

/** Full-frame group that fades in at `s` and out at `e`; children use screen coordinates. */
const G: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e, children }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>{children}</div>;
};
const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={volume} /></Sequence>
);
const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = INK, w, center, weight = 800, children }) => (
  <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>
);
const Row: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; box?: string }> = ({ x, y, tex, size = 64, color, box }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Card: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; bg?: string; children: React.ReactNode }> = ({ x, y, w, color = C.line, size = 52, bg = '#fff', children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
/** Factor tile: 2 = purple, 5 = amber, anything else grey. */
const Tile: React.FC<{ n: number | string; x: number; y: number; size?: number; start?: number; end?: number; dim?: boolean }> = ({ n, x, y, size = 76, start = -99, end, dim }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const col = n === 2 ? VIO : n === 5 ? AMB : GREY;
  const w = String(n).length > 1 ? size * 1.3 : size;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size, borderRadius: size * 0.22, background: col, color: '#fff', fontWeight: 900, fontSize: size * 0.62, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (dim ? 0.25 : 1), transform: `scale(${Math.min(1.15, pop(f, start))})` }}>{n}</div>
  );
};
const tileW = (n: number | string, size: number) => (String(n).length > 1 ? size * 1.3 : size);
/** A row of tiles; per-tile start via `ts(i)`. Returns the end x. */
const Tiles: React.FC<{ items: (number | string)[]; x: number; y: number; size?: number; gap?: number; ts: (i: number) => number; end?: number }> = ({ items, x, y, size = 76, gap = 10, ts, end }) => {
  let cx = x;
  return (
    <>
      {items.map((n, i) => {
        const el = <Tile key={i} n={n} x={cx} y={y} size={size} start={ts(i)} end={end} />;
        cx += tileW(n, size) + gap;
        return el;
      })}
    </>
  );
};
/** End bar: a decimal that stops. */
const Bar: React.FC<{ x: number; y: number; start: number; h?: number }> = ({ x, y, start, h = 80 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 16, height: h * o, borderRadius: 8, background: INK }} />;
};
const dec = (a: number, b: number, n: number) => (BigInt(a) * 10n ** BigInt(n) / BigInt(b)).toString().padStart(n, '0');

// ============================================================ intro
const FR = [[1, 998], [2, 997], [3, 996], [4, 995]];
const Intro: SceneComponent = ({ scene }) => (
  <>
    {FR.map(([a, b], i) => (
      <div key={a} style={{ position: 'absolute', left: 90, top: 150 + i * 140, height: 90, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontWeight: 900, fontSize: 72 }}>
        <span style={{ width: 330 }}>{a}/{b}</span>
        <span>=</span>
        <span style={{ display: 'block', width: 1400, overflow: 'hidden', letterSpacing: 2 }}>0.{dec(a, b, 44)}…</span>
      </div>
    ))}
    <Txt x={110} y={640} size={72} color={MUT}>⋮</Txt>
    <div style={{ position: 'absolute', left: 90, top: 760, height: 90, display: 'flex', alignItems: 'center', gap: 24, fontWeight: 900, fontSize: 72 }}>
      <span style={{ width: 330 }}>499/500</span><span>=</span><span style={{ color: VIO }}>?</span>
    </div>
    <Chip x={640} y={8} start={L(scene, 0, 0.1)} color={VIO} solid size={52}>499 fractions</Chip>
    <Chip x={620} y={730} start={L(scene, 1, 0.05)} color={GRN} solid size={80}>Which ones stop?</Chip>
  </>
);

// ============================================================ question
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</span>;
};
const QCard: React.FC<{ scene: Scene; total?: number; marks?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, total = 999, marks = true, x = 120, y = 100, w = 1680, size = 54 }) => {
  const h = (i: number, t: number) => (marks ? L(scene, i, t) : -99);
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many fractions {k(T`\dfrac{a}{b}`)} with positive integers <Hl on={h(0, 0.5)}>{k(T`a < b`)}</Hl> and <Hl on={h(1, 0.3)}>{k(T`a + b = ${total}`)}</Hl> are in <Hl on={h(2, 0.2)}>simplest form</Hl> and equal a <Hl on={h(2, 0.7)}>terminating decimal</Hl>?
    </div>
  );
};
const CH = ['3', '4', '5', '6', '9'];
const Choices: React.FC<{ y: number; x?: number; w?: number; size?: number; start: (i: number) => number }> = ({ y, x = 150, w = 300, size = 56, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 24), top: y, width: w, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: '#fff', borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${C.line}` }}>
            <span style={{ color: MUT, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span><span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <Choices y={560} start={(i) => L(scene, 2, 0.1 + i * 0.12)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.12), t1 = L(scene, 0, 0.6), t2 = L(scene, 1, 0.02), t3 = L(scene, 2, 0);
  const e1 = L(scene, 1, 0);
  const aW = 380, bW = 640, bx = 330;
  return (
    <>
      <G s={t0} e={e1}>
        <div style={{ position: 'absolute', left: 140, top: 200, display: 'flex', alignItems: 'center', gap: 28, fontWeight: 900, fontSize: 80 }}>
          <Tex tex={T`\dfrac{1}{2}`} size={80} /><span>= 0.5</span>
        </div>
      </G>
      <G s={t0} e={e1}>
        <Txt x={520} y={225} size={52} color={GRN}>stops = terminating</Txt>
      </G>
      <G s={t0 + 14} e={e1}><Bar x={470} y={215} start={t0 + 14} /></G>
      <G s={t1} e={e1}>
        <div style={{ position: 'absolute', left: 140, top: 430, display: 'flex', alignItems: 'center', gap: 28, fontWeight: 900, fontSize: 80 }}>
          <Tex tex={T`\dfrac{1}{3}`} size={80} /><span>= 0.3333…</span>
        </div>
        <Txt x={700} y={455} size={52} color={VIO}>never stops</Txt>
      </G>
      <G s={t2} e={t3}>
        <div style={{ position: 'absolute', left: bx, top: 300, width: aW, height: 110, background: AMB, borderRadius: '24px 0 0 24px', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>a</div>
        <div style={{ position: 'absolute', left: bx + aW, top: 300, width: bW, height: 110, background: VIO, borderRadius: '0 24px 24px 0', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>b</div>
        <Txt x={960} y={450} size={60} w={1200} center>a + b = 999, a &lt; b</Txt>
        <Txt x={960} y={540} size={46} color={MUT} w={1200} center>b is the longer part</Txt>
      </G>
      <G s={t3}>
        <div style={{ position: 'absolute', left: 200, top: 200, display: 'flex', alignItems: 'center', gap: 28, fontWeight: 900, fontSize: 84 }}>
          <Tex tex={T`\dfrac{333}{666}`} size={84} /><span>= 0.5</span><span>=</span><Tex tex={T`\dfrac{1}{2}`} size={84} />
        </div>
        <Card x={200} y={470} w={1200} color={RED} size={56}><span style={{ color: RED }}>✗</span> stops, but not simplest form</Card>
      </G>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} marks={false} x={80} y={125} w={1740} size={48} />
    <Choices y={470} x={80} w={200} size={48} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-rule
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => L(scene, i, k);
  const rows: [number, (2 | 5)[]][] = [[10, [2, 5]], [100, [2, 2, 5, 5]], [1000, [2, 2, 2, 5, 5, 5]]];
  const lift = ease(f, t(3, 0), 24);
  const cardY = 650 - 540 * lift;
  const two = ease(f, t(3, 0.05), 10);
  const fade3 = t(3, 0);
  return (
    <>
      <G s={t(0, 0.1)} e={fade3}>
        <Row x={140} y={145} tex={T`\dfrac{?}{10},\quad \dfrac{?}{100},\quad \dfrac{?}{1000},\ \dots`} size={64} />
      </G>
      {rows.map(([n, fs], r) => (
        <G key={n} s={t(1, 0.1 + r * 0.25)} e={fade3}>
          <Row x={140} y={330 + r * 100 + 6} tex={T`${n} =`} size={54} />
          <Tiles items={fs} x={430} y={330 + r * 100} size={72} gap={10} ts={(i) => t(1, 0.15 + r * 0.25 + i * 0.03)} />
        </G>
      ))}
      {f >= t(2, 0.2) && (
        <div style={{ position: 'absolute', left: 140, top: cardY, opacity: ease(f, t(2, 0.2), 12), transform: `scale(${1})` }}>
          <Card x={0} y={0} w={1620} color={GRN} size={54}>
            <span>stops</span> <span style={{ display: 'inline-block', transform: `scale(${1 + 0.2 * two})`, color: GRN, margin: '0 14px' }}>{lift > 0.5 ? '⇄' : '→'}</span> simplest bottom = only 2s and 5s
          </Card>
        </div>
      )}
      <G s={t(3, 0.1)}>
        <Row x={140} y={290} tex={T`\dfrac{374}{625}`} size={84} />
        <G s={t(4, 0)}>
          <Row x={440} y={290} tex={T`=\ \dfrac{374 \times 16}{625 \times 16}`} size={84} />
        </G>
        <Row x={140} y={620} tex={T`625 =`} size={54} />
        <Tiles items={[5, 5, 5, 5]} x={380} y={612} size={72} ts={(i) => t(3, 0.45 + i * 0.1)} />
        <G s={t(4, 0.15)}>
          <Row x={140} y={716} tex={T`16 =`} size={54} />
          <Tiles items={[2, 2, 2, 2]} x={380} y={708} size={72} ts={(i) => t(4, 0.2 + i * 0.1)} />
          <Txt x={760} y={724} size={44} color={MUT}>each 2 pairs with a 5 → 10</Txt>
        </G>
      </G>
      <G s={t(5, 0.1)}>
        <Row x={1010} y={290} tex={T`=\ \dfrac{5984}{10000} = 0.5984`} size={84} />
      </G>
      <G s={t(5, 0.55)}><Bar x={1855} y={320} start={t(5, 0.55)} /></G>
    </>
  );
};

// ============================================================ sol1-free
const Free: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => L(scene, i, k);
  const gt = (i: number) => t(2, 0.35 + i * 0.1);
  return (
    <>
      <G s={t(0, 0.1)} e={t(1, 0)}>
        <Card x={260} y={260} w={1400} color={VIO} size={70}>In simplest form? Check them all?</Card>
      </G>
      <G s={t(1, 0.05)} e={t(2, 0)}>
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 260 + i * 160, top: 280, width: 154, height: 110, background: AMB, borderRadius: i === 0 ? '24px 0 0 24px' : 0, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(useCurrentFrame(), t(1, 0.35 + i * 0.1), 8) }}>k</div>)}
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: 'absolute', left: 260 + (3 + i) * 160, top: 280, width: 154, height: 110, background: VIO, borderRadius: i === 4 ? '0 24px 24px 0' : 0, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(useCurrentFrame(), t(1, 0.4 + i * 0.1), 8) }}>k</div>)}
        <Txt x={260} y={410} size={50} color={AMB}>a = whole blocks</Txt>
        <Txt x={740} y={410} size={50} color={VIO}>b = whole blocks</Txt>
        <Txt x={260} y={500} size={54} color={INK}>a + b = whole blocks, too</Txt>
        <Txt x={260} y={600} size={42} color={MUT}>example picture</Txt>
      </G>
      <G s={t(2, 0.2)}>
        <Row x={140} y={150} tex={T`999 =`} size={64} />
        <Tiles items={[3, 3, 3, 37]} x={420} y={142} size={80} ts={(i) => gt(i)} />
      </G>
      <G s={t(3, 0.1)}>
        <Txt x={140} y={300} size={50} color={MUT}>b (simplest form): only</Txt>
        <Tiles items={[2, 5, 2, 2, 5, 5]} x={780} y={288} size={72} gap={10} ts={(i) => t(3, 0.1 + i * 0.05)} />
        <Card x={140} y={430} w={1100} color={C.line} size={52}>no matching tile: a and b share nothing</Card>
      </G>
      <G s={t(4, 0.1)}>
        <div style={{ position: 'absolute', left: 280, top: 600, transform: 'rotate(-3deg)', background: '#fff', border: `8px solid ${C.green}`, borderRadius: 26, padding: '12px 40px', fontSize: 72, fontWeight: 900, color: C.green }}>✓ simplest form: free!</div>
      </G>
      <G s={t(5, 0.1)}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg }} />
        <div style={{ position: 'absolute', left: 160, top: 125, width: 1580, height: 700, borderRadius: 30, background: '#eceef3', border: `6px solid ${GREY}` }} />
        <Txt x={220} y={150} size={50} color={MUT}>a different sum</Txt>
        <Row x={220} y={230} tex={T`1000 =`} size={64} />
        <Tiles items={[2, 2, 2, 5, 5, 5]} x={560} y={222} size={80} ts={(i) => t(5, 0.2 + i * 0.07)} />
        <Chip x={1170} y={220} start={t(5, 0.6)} color={AMB} solid size={44}>has 2s and 5s: check!</Chip>
      </G>
      <G s={t(6, 0.15)}>
        <Row x={220} y={420} tex={T`375 + 625 = 1000`} size={72} />
        <Row x={220} y={570} tex={T`\dfrac{375}{625} = \dfrac{3}{5}`} size={72} />
        <Txt x={900} y={600} size={48} color={MUT}>it shrinks!</Txt>
      </G>
    </>
  );
};

// ============================================================ number line helpers
const NL: React.FC<{ x0: number; k: number; y: number; to: number; ticks?: { v: number; label?: string; start: number; end?: number; side?: 'up' | 'down'; anchor?: 'start' | 'end' | 'middle'; color?: string }[]; band?: [number, number, number]; bandLabel?: string; start?: number }> = ({ x0, k, y, to, ticks = [], band, bandLabel, start = -99 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
        {band && (
          <div style={{ position: 'absolute', left: x0 + k * band[0], top: y - 46, width: (k * (band[1] - band[0])) * ease(f, band[2], 24), height: 92, background: BAND, borderRadius: 14 }} />
        )}
        <div style={{ position: 'absolute', left: x0, top: y - 4, width: k * to, height: 8, background: INK, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: x0 - 4, top: y - 22, width: 8, height: 44, background: INK, borderRadius: 4 }} />
        <Txt x={x0} y={y + 34} size={40} color={MUT} w={120} center>0</Txt>
      </div>
      {ticks.map((tk) => {
        const to2 = win(f, tk.start, tk.end);
        if (to2 <= 0) return null;
        const x = x0 + k * tk.v;
        return (
          <div key={tk.v + (tk.label ?? '')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: to2 }}>
            <div style={{ position: 'absolute', left: x - 5, top: y - 36, width: 10, height: 72, background: tk.color ?? INK, borderRadius: 5 }} />
            {tk.label && <div style={{ position: 'absolute', left: tk.anchor === 'end' ? x - 220 : tk.anchor === 'start' ? x + 14 : x - 110, width: 220, textAlign: tk.anchor === 'end' ? 'right' : tk.anchor === 'start' ? 'left' : 'center', top: y + 42, fontSize: 46, fontWeight: 900, color: tk.color ?? INK, whiteSpace: 'nowrap' }}>{tk.label}</div>}
          </div>
        );
      })}
      {band && bandLabel && <G s={band[2] + 14}><Txt x={x0 + k * (band[0] + band[1]) / 2} y={y + 100} size={46} color={GRN} w={700} center>{bandLabel}</Txt></G>}
    </>
  );
};
/** A hop arc between two x positions above the line. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; label: string; color?: string; h?: number }> = ({ x1, x2, y, start, end, label, color = VIO, h = 150 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 22);
  const mx = (x1 + x2) / 2;
  const len = 1200;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${x1} ${y - 40} Q${mx} ${y - 40 - h * 2} ${x2} ${y - 40}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        <circle cx={x2} cy={y - 40} r={12 * p} fill={color} />
      </svg>
      <Txt x={mx} y={y - 40 - h - 75} size={52} color={color} w={300} center>{label}</Txt>
    </div>
  );
};

// ============================================================ sol1-window
const WX = (v: number) => 160 + 1.45 * v;
const Window: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => L(scene, i, k);
  return (
    <>
      <NL x0={160} k={1.45} y={560} to={1100} start={0}
        band={[500, 998, t(2, 0.35)]} bandLabel="window for b"
        ticks={[
          { v: 499.5, label: '499.5', start: t(0, 0.35), end: t(1, 0.2), anchor: 'end', color: MUT },
          { v: 500, label: '500', start: t(1, 0.3), anchor: 'end' },
          { v: 998, label: '998', start: t(2, 0.2), anchor: 'start' },
        ]} />
      <G s={t(0, 0.3)}>
        <Row x={WX(499.5) - 780} y={300} tex={T`\dfrac{999}{2} = 499.5`} size={60} />
      </G>
      <G s={t(0, 0.3)} e={t(1, 0.2)}>
        <Txt x={WX(499.5) + 40} y={420} size={52} color={VIO}>b is bigger →</Txt>
      </G>
      <G s={t(1, 0.25)}>
        <Row x={WX(500) - 110} y={300} tex={T`\dfrac{499}{500}`} size={64} />
      </G>
      <G s={t(2, 0.2)}>
        <Row x={WX(998) - 70} y={300} tex={T`\dfrac{1}{998}`} size={64} />
        <Txt x={160} y={760} size={46} color={MUT}>both ends included</Txt>
      </G>
    </>
  );
};

// ============================================================ sol1-table
type TRow = { v: number; y: number; vals: number[]; hit: number; ghost?: number };
const ROWS: TRow[] = [
  { v: 1, y: 170, vals: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512], hit: 512, ghost: 1024 },
  { v: 5, y: 300, vals: [5, 10, 20, 40, 80, 160, 320, 640], hit: 640 },
  { v: 25, y: 430, vals: [25, 50, 100, 200, 400, 800], hit: 800 },
  { v: 125, y: 560, vals: [125, 250, 500], hit: 500, ghost: 1000 },
  { v: 625, y: 690, vals: [625], hit: 625 },
];
const CX = (j: number) => 420 + j * 130;
const Cell: React.FC<{ x: number; y: number; n: number; start: number; hitAt?: number; ghost?: boolean; pulse?: number; w?: number; ch?: number }> = ({ x, y, n, start, hitAt = NEVER, ghost, pulse = NEVER, w = 100, ch = 90 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const h = ease(f, hitAt, 8);
  const pl = Math.sin(Math.min(1, Math.max(0, (f - pulse) / 36)) * Math.PI);
  const bg = h > 0 ? GRN : '#fff';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: ch, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ghost ? o * 0.6 : o, transform: `scale(${(0.8 + 0.2 * o) * (1 + 0.18 * pl)})`, background: ghost ? '#eceef3' : bg, color: ghost ? MUT : h > 0 ? '#fff' : INK, border: ghost ? `4px dashed ${GREY}` : `4px solid ${h > 0 ? GRN : C.line}`, borderRadius: 18, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: h > 0 ? '0 8px 20px rgba(12,194,129,0.35)' : undefined }}>{n}</div>
  );
};
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => L(scene, i, k);
  const spread = (i: number, a: number, b: number, n: number, j: number) => t(i, a + (n <= 1 ? 0 : ((b - a) * j) / (n - 1)));
  // time of cell j in row r, and the time the hit lands
  const when = (r: number, j: number, n: number) => {
    switch (r) {
      case 0: return j < 9 ? spread(0, 0.1, 0.8, 9, j) : t(1, 0.15);
      case 1: return j < 7 ? spread(2, 0.05, 0.5, 7, j) : t(2, 0.62);
      case 2: return j < 5 ? spread(3, 0.05, 0.5, 5, j) : t(3, 0.7);
      case 3: return j < 2 ? spread(4, 0.05, 0.3, 2, j) : t(4, 0.55);
      default: return n && t(5, 0.05);
    }
  };
  const pulse = t(6, 0.1);
  const tAns = t(6, 0.65);
  const nFives = [0, 1, 2, 3, 4];
  return (
    <>
      <div style={{ position: 'absolute', left: 1060, top: 38, background: BAND, border: `4px solid ${GRN}`, borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900, color: INK }}>window 500–998</div>
      {ROWS.map((r, ri) => (
        <div key={r.v}>
          <Txt x={120} y={r.y + 10} size={56} w={120} center>{r.v}</Txt>
          {Array.from({ length: nFives[ri] }, (_, k) => (
            <Tile key={k} n={5} x={250 + k * 40} y={r.y + 24} size={38} start={when(ri, 0, 1) - 4} />
          ))}
          {r.vals.map((n, j) => (
            <Cell key={n} x={CX(j)} y={r.y} n={n} start={when(ri, j, r.vals.length)} hitAt={n === r.hit ? when(ri, j, r.vals.length) : NEVER} pulse={n === r.hit ? pulse : NEVER} />
          ))}
          {r.ghost && <Cell w={120} x={CX(r.vals.length)} y={r.y} n={r.ghost} ghost start={ri === 0 ? t(1, 0.5) : t(4, 0.8)} />}
          {ri === 0 && <G s={t(1, 0.5)}><Txt x={CX(10)} y={r.y + 96} size={40} color={MUT}>too big</Txt></G>}
        </div>
      ))}
      <G s={t(0, 0.1)}><Txt x={430} y={118} size={36} color={MUT}>×2 each step →</Txt></G>
      <G s={t(4, 0.6)}><Txt x={CX(4) + 20} y={ROWS[3].y + 14} size={46} color={GRN}>edge: counts!</Txt></G>
      <G s={t(5, 0.5)}>
        <div style={{ position: 'absolute', left: 580, top: 702, display: 'flex', alignItems: 'center', gap: 14, fontSize: 46, fontWeight: 900, color: MUT, whiteSpace: 'nowrap' }}>
          <Tex tex={T`5\times5\times5\times5\times5 = 3125`} size={46} color={MUT} /> too big
        </div>
      </G>
      {f >= tAns && (
        <div style={{ position: 'absolute', left: 1480, top: 540, width: 360, height: 160, borderRadius: 50, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, tAns)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>C  5</div>
      )}
      <Chime start={scene.lines[6].from + scene.lines[6].frames} />
    </>
  );
};

// ============================================================ sol2-why
const Why: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => L(scene, i, k);
  const nl0 = t(1, 0);
  return (
    <>
      <G s={t(0, 0.1)} e={nl0}>
        {ROWS.map((r, i) => (
          <div key={r.v}>
            <Txt x={200} y={150 + i * 120} size={60} w={140} center>{r.v}</Txt>
            <Txt x={380} y={150 + i * 120 + 4} size={52} color={MUT}>×2 … ×2</Txt>
            <Cell x={760} y={150 + i * 120} n={r.hit} start={t(0, 0.15 + i * 0.12)} hitAt={t(0, 0.15 + i * 0.12)} w={130} />
          </div>
        ))}
        <Txt x={1000} y={330} size={54} color={GRN}>one green per row</Txt>
      </G>
      <NL x0={160} k={1.45} y={560} to={1100} start={nl0}
        band={[500, 998, nl0]} bandLabel="window for b"
        ticks={[
          { v: 320, label: '320', start: t(1, 0.1), end: t(2, 0), anchor: 'middle' },
          { v: 640, label: '640', start: t(1, 0.4), end: t(2, 0), anchor: 'middle', color: GRN },
          { v: 499, label: '499', start: t(2, 0.1), end: t(3, 0), anchor: 'end' },
          { v: 998, label: '998', start: t(2, 0.55), end: t(3, 0), anchor: 'start', color: GRN },
          { v: 500, label: '500', start: t(3, 0.05), anchor: 'end' },
          { v: 1000, label: '1000', start: t(3, 0.5), anchor: 'start', color: MUT },
        ]} />
      <Hop x1={WX(320)} x2={WX(640)} y={560} start={t(1, 0.3)} end={t(2, 0)} label="×2" />
      <G s={t(1, 0.5)} e={t(2, 0)}>
        <Txt x={160} y={730} size={50} color={INK}>below 500 → double is below 1000</Txt>
      </G>
      <Hop x1={WX(499)} x2={WX(998)} y={560} start={t(2, 0.3)} end={t(3, 0)} label="×2" h={190} />
      <G s={t(2, 0.35)} e={t(3, 0)}>
        <Txt x={160} y={730} size={50} color={INK}>biggest case: 499 → 998 — can’t jump over</Txt>
      </G>
      <Hop x1={WX(500)} x2={WX(1000)} y={560} start={t(3, 0.3)} label="×2" color={MUT} h={190} />
      <G s={t(3, 0.4)}>
        <Txt x={160} y={730} size={50} color={MUT}>double ≥ 1000: out ✗</Txt>
      </G>
    </>
  );
};

// ============================================================ sol2-count
const Count: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => L(scene, i, k);
  const heads = [1, 5, 25, 125, 625];
  const f = useCurrentFrame();
  return (
    <>
      {heads.map((h, i) => {
        const on = ease(f, t(1, 0.2 + i * 0.13), 10);
        const y = 130 + i * 118;
        return (
          <div key={h}>
            <G s={t(0, 0.05)}>
              <div style={{ position: 'absolute', left: 150, top: y, width: 260, height: 92, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${on > 0 ? GRN : C.line}`, background: on > 0 ? BAND : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, transform: `scale(${1 + 0.1 * Math.sin(on * Math.PI)})` }}>{h}</div>
              {Array.from({ length: i }, (_, k) => <Tile key={k} n={5} x={440 + k * 44} y={y + 26} size={40} start={t(0, 0.1)} />)}
              <div style={{ position: 'absolute', left: 660, top: y + 28, width: 38, height: 38, borderRadius: 19, background: GRN, opacity: ease(f, t(0, 0.1 + i * 0.12), 8) }} />
            </G>
          </div>
        );
      })}
      <G s={t(1, 0.8)}>
        <div style={{ position: 'absolute', left: 150, top: 722, width: 260, height: 92, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${GREY}`, background: '#eceef3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: MUT }}>3125</div>
        <Txt x={440} y={742} size={46} color={MUT}>above 998</Txt>
      </G>
      <G s={t(2, 0.15)}>
        <Card x={900} y={150} w={880} color={GRN} size={58}>5 rows → 5 fractions → <b style={{ color: C.green }}>C</b></Card>
      </G>
      <G s={t(3, 0.2)}>
        <Card x={900} y={360} w={880} color={VIO} size={54}>Pick this when the window’s end ≈ 2 × its start</Card>
        <Txt x={900} y={600} size={64} color={GRN}>500 → 998</Txt>
      </G>
      <Chime start={scene.lines[2].from + scene.lines[2].frames} volume={0.2} />
    </>
  );
};

// ============================================================ traps
const TV = [500, 512, 625, 640, 800];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => L(scene, i, k);
  const lit = (v: number) => {
    if (v === 500) return 1 - 0.75 * ease(f, t(2, 0), 10) * (1 - ease(f, t(3, 0), 8));
    if (v === 512 || v === 625) return f < t(1, 0) ? 0.25 : 1;
    return 1;
  };
  const tw = 230;
  return (
    <>
      {TV.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 340 + i * (tw + 20), top: 100, width: tw, height: 90, boxSizing: 'border-box', borderRadius: 20, background: GRN, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: lit(v), boxShadow: '0 8px 20px rgba(12,194,129,0.3)' }}>{v}</div>
      ))}
      <G s={t(3, 0.1)} e={t(4, 0)}>
        <div style={{ position: 'absolute', left: 340 + 5 * (tw + 20) - 10, top: 100, width: 160, height: 90, boxSizing: 'border-box', borderRadius: 20, background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1000</div>
      </G>
      {/* L0 A = 3 */}
      <G s={t(0, 0.05)} e={t(1, 0)}>
        <Card x={120} y={260} w={1680} color={RED} size={56}><b style={{ color: RED }}>A = 3</b>: only the ones with both a 2 and a 5 …</Card>
        <Txt x={140} y={460} size={52} color={INK}>500, 640 and 800 have both: that makes 3?</Txt>
        <Txt x={140} y={560} size={52} color={RED}>but 512 and 625 count, too!</Txt>
      </G>
      {/* L1 */}
      <G s={t(1, 0.05)} e={t(2, 0)}>
        <Row x={140} y={290} tex={T`512 =`} size={60} />
        <Tiles items={[2, 2, 2, 2, 2, 2, 2, 2, 2]} x={380} y={284} size={72} gap={10} ts={(i) => t(1, 0.15 + i * 0.03)} />
        <Row x={140} y={450} tex={T`625 =`} size={60} />
        <Tiles items={[5, 5, 5, 5]} x={380} y={444} size={72} gap={10} ts={(i) => t(1, 0.5 + i * 0.05)} />
        <Txt x={140} y={600} size={52} color={C.green}>✓ all 2s is fine · ✓ all 5s is fine</Txt>
      </G>
      {/* L2 B = 4 */}
      <G s={t(2, 0.05)} e={t(3, 0)}>
        <Card x={120} y={260} w={1680} color={RED} size={56}><b style={{ color: RED }}>B = 4</b>: starts at 512, misses 500</Card>
        <Row x={140} y={470} tex={T`499 < 500\ \checkmark`} size={72} />
        <Txt x={140} y={600} size={50} color={MUT}>500 is on the edge, and it counts</Txt>
      </G>
      {/* L3 D = 6 */}
      <G s={t(3, 0.05)} e={t(4, 0)}>
        <Card x={120} y={260} w={1680} color={RED} size={56}><b style={{ color: RED }}>D = 6</b>: lets in 1000</Card>
        <Row x={140} y={470} tex={T`999 - 1000 = -1`} size={72} color={RED} />
        <Txt x={140} y={600} size={50} color={RED}>✗ the top can’t be negative</Txt>
      </G>
      {/* L4 E = 9 */}
      <G s={t(4, 0.05)}>
        <Card x={120} y={260} w={1680} color={RED} size={56}><b style={{ color: RED }}>E = 9</b>: the powers of two, 2 up to 512</Card>
        {[2, 4, 8, 16, 32, 64, 128, 256, 512].map((n, i) => (
          <Cell key={n} x={140 + i * 190} y={400} n={n} w={170} start={t(4, 0.2 + i * 0.05)} />
        ))}
        <Txt x={140} y={510} size={46} color={MUT}>count: 9</Txt>
      </G>
      {/* L5 */}
      <G s={t(5, 0.05)}>
        <Txt x={140} y={600} size={46} color={RED}>forgets the 5s:</Txt>
        {[640, 800, 500, 625].map((n, i) => <Cell key={n} x={620 + i * 190} y={590} n={n} w={170} start={t(5, 0.1 + i * 0.08)} hitAt={t(5, 0.1 + i * 0.08)} />)}
        <Txt x={140} y={720} size={46} color={RED}>2 … 256 are struck: b &lt; 500, so a &gt; b</Txt>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 140 + i * 190, top: 445, width: 170, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-6deg)', opacity: ease(f, t(5, 0.3 + i * 0.04), 8) }} />
        ))}
      </G>
    </>
  );
};

// ============================================================ variant / try2
const Variant: SceneComponent = ({ scene }) => <QCard scene={scene} total={333} marks={false} y={200} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} total={333} marks={false} x={80} y={110} w={1260} size={50} />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VX = (v: number) => 160 + 4.4 * v;
const VROWS: { v: number; y: number; vals: number[]; hit: number; t: number }[] = [
  { v: 1, y: 400, vals: [1, 2, 4, 8, 16, 32, 64, 128, 256], hit: 256, t: 2 },
  { v: 5, y: 490, vals: [5, 10, 20, 40, 80, 160, 320], hit: 320, t: 2 },
  { v: 25, y: 580, vals: [25, 50, 100, 200], hit: 200, t: 3 },
  { v: 125, y: 670, vals: [125, 250], hit: 250, t: 3 },
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => L(scene, i, k);
  return (
    <>
      <G s={t(0, 0.2)} e={t(1, 0)}>
        <Row x={140} y={200} tex={T`333 =`} size={72} />
        <Tiles items={[3, 3, 37]} x={440} y={190} size={90} ts={(i) => t(0, 0.3 + i * 0.1)} />
        <div style={{ position: 'absolute', left: 280, top: 400, transform: 'rotate(-3deg)', background: '#fff', border: `8px solid ${C.green}`, borderRadius: 26, padding: '12px 40px', fontSize: 72, fontWeight: 900, color: C.green }}>✓ simplest form: free</div>
      </G>
      <NL x0={160} k={4.4} y={295} to={340} start={t(1, 0)} band={[167, 332, t(1, 0.4)]} 
        ticks={[
          { v: 167, label: '167', start: t(1, 0.3), anchor: 'end' },
          { v: 332, label: '332', start: t(1, 0.45), anchor: 'start' },
        ]} />
      <G s={t(1, 0.3)}>
        <Row x={VX(167) - 110} y={100} tex={T`\dfrac{166}{167}`} size={50} />
        <Row x={VX(332) - 80} y={100} tex={T`\dfrac{1}{332}`} size={50} />
      </G>
      {VROWS.map((r, ri) => (
        <G key={r.v} s={t(r.t, 0.05 + (r.v === 125 || r.v === 5 ? 0.45 : 0))}>
          <Txt x={110} y={r.y + 12} size={52} w={120} center>{r.v}</Txt>
          {r.vals.map((n, j) => {
            const s0 = t(r.t, 0.08 + (ri % 2 === 1 ? 0.45 : 0) + (j / r.vals.length) * 0.4);
            return <Cell key={n} x={260 + j * 130} y={r.y} n={n} w={110} ch={80} start={s0} hitAt={n === r.hit ? s0 : NEVER} />;
          })}
        </G>
      ))}
      <G s={t(4, 0.1)}>
        <Txt x={110} y={772} size={52} w={120} center>625</Txt>
        <Cell x={260} y={760} n={625} w={130} ch={80} start={t(4, 0.1)} ghost />
        <Txt x={420} y={780} size={44} color={MUT}>too big</Txt>
      </G>
      <G s={t(4, 0.6)}>
        <div style={{ position: 'absolute', left: 1330, top: 600, width: 440, height: 170, borderRadius: 50, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>4 fractions</div>
      </G>
      <Chime start={scene.lines[4].from + scene.lines[4].frames} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => L(scene, i, k);
  return (
    <>
      <G s={t(0, 0.1)} e={t(1, 0)}>
        <Card x={220} y={200} w={1480} color={GRN} size={60}>divides a and b → divides a + b</Card>
        <Row x={220} y={420} tex={T`999 = 3 \times 3 \times 3 \times 37`} size={72} />
      </G>
      <G s={t(1, 0.1)}>
        <Card x={220} y={200} w={1480} color={VIO} size={56}>simplest form + stops → bottom = only 2s and 5s</Card>
        <Tiles items={[2, 5, 2, 2, 5]} x={560} y={420} size={90} gap={14} ts={(i) => t(1, 0.3 + i * 0.07)} />
      </G>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': Rule,
  'sol1-free': Free,
  'sol1-window': Window,
  'sol1-table': Table,
  'sol2-why': Why,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two near-twin fractions, a stop bar and a loop arrow between them. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Stops</span>, <span key="b">or <span style={{ color: RED }}>Loops</span>?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: 650 }}>
      {[T`\dfrac{374}{625}`, T`\dfrac{373}{626}`].map((tx, i) => (
        <div key={i} style={{ display: 'contents' }}>
          {i === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: 80 }}>
              <div style={{ width: 26, height: 100, borderRadius: 13, background: INK }} />
              <svg width={84} height={84} viewBox="0 0 84 84"><path d="M66 42 A24 24 0 1 1 52 20" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" /><polygon points="40,6 66,22 38,38" fill={INK} /></svg>
            </div>
          )}
          <div style={{ flex: 1, textAlign: 'center', fontWeight: 900 }}>
            <Tex tex={tx} size={96} />
            <div style={{ fontSize: 42, whiteSpace: 'nowrap', marginTop: 4 }}>= 0.5…?</div>
          </div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);
