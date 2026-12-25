import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-eighths-two-thirds-gap';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const LO = C.violet; // the lower end (5/8, then 3/4)
const HI = C.amber; // the upper end (2/3, then 4/5)
const TRY = C.blue; // the fraction being tested
const CARD: React.CSSProperties = { background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };

type Fr = [number, number];
const dfrac = ([a, b]: Fr) => `\\dfrac{${a}}{${b}}`;

/** Fades in at `start`, out at `end` (frames of the scene). */
const Win: React.FC<{ start: number; end?: number; x: number; y: number; w?: number; children: React.ReactNode }> = ({ start, end = 1e9, x, y, w, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 18}px)` }}>
      {children}
    </div>
  );
};

/** Zoomed strip, not to scale: two posts, no other ticks, a "?/?" chip hovering over the gap. */
const X1 = 700;
const X2 = 1220;
const Strip: React.FC<{ y: number; lo: Fr; hi: Fr; start?: number; hollowAt?: number; glowAt?: number; chip?: number; size?: number; chipDy?: number }> = ({
  y, lo, hi, start = 0, hollowAt = 1e9, glowAt = 1e9, chip = 0, size = 84, chipDy = -130,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const h = ease(f, hollowAt, 12);
  const glow = ease(f, glowAt, 8) * (1 - ease(f, glowAt + 36, 14));
  const hover = Math.sin(f / 14) * 7;
  const post = (x: number, col: string) => (
    <g>
      <line x1={x} y1={y - 44} x2={x} y2={y + 44} stroke={col} strokeWidth={8} strokeLinecap="round" />
      <circle cx={x} cy={y} r={24} fill={h > 0.5 ? C.bg : col} stroke={col} strokeWidth={9} />
    </g>
  );
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <line x1={240} y1={y} x2={1680} y2={y} stroke={C.line} strokeWidth={14} strokeLinecap="round" />
        {post(X1, LO)}
        {post(X2, HI)}
      </Stage>
      {[[X1, lo, LO], [X2, hi, HI]].map(([x, fr, col]) => (
        <div key={x as number} style={{ position: 'absolute', left: (x as number) - 150, top: y + 54, width: 300, textAlign: 'center', transform: `scale(${1 + 0.18 * glow})` }}>
          <Tex tex={dfrac(fr as Fr)} size={size} color={col as string} />
        </div>
      ))}
      {chip > 0 && (
        <div style={{ position: 'absolute', left: (X1 + X2) / 2 - 130, top: y + chipDy + hover, width: 260, textAlign: 'center', opacity: ease(f, chip, 10), transform: `scale(${0.85 + 0.15 * ease(f, chip, 10)})` }}>
          <span style={{ display: 'inline-block', background: TRY, color: '#fff', borderRadius: 999, padding: '4px 36px 10px', fontSize: 84, fontWeight: 900, boxShadow: '0 10px 26px rgba(60,131,246,0.35)' }}>?/?</span>
        </div>
      )}
    </div>
  );
};

const NotToScale: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 38, fontWeight: 800, color: C.muted, border: `3px dashed ${C.muted}`, borderRadius: 999, padding: '4px 22px', whiteSpace: 'nowrap' }}>not to scale</div>
);

// ---------- the test table (solution 1 and the variant) ----------

type TRow = { d: string; best: string; line: number; t: number; mark?: 'x' | 'ok'; markLine?: number; markT?: number; tag?: string };
const ROW_H = 56;
const TY = 190;

const Table: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; rows: TRow[]; head: string; past: string; reveal?: { line: number; d: string; best: string } }> = ({ scene, rows, head, past, reveal }) => {
  const f = useCurrentFrame();
  const rv = reveal ? ease(f, at(scene, reveal.line, 0.55), 10) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 130, display: 'flex', fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 4) }}>
        <div style={{ width: 150, textAlign: 'center' }}>bottom</div>
        <div style={{ width: 400, textAlign: 'center' }}>{head}</div>
        <div style={{ width: 370, textAlign: 'center' }}>{past}</div>
      </div>
      <div style={{ position: 'absolute', left: 120, top: TY - 8, width: 920, height: 2, background: C.line }} />
      {rows.map((r, i) => {
        const s = at(scene, r.line, r.t);
        const ms = r.markLine == null ? s + 20 : at(scene, r.markLine, r.markT ?? 0);
        const isReveal = reveal && r.d === '?';
        const col = isReveal && rv > 0.5 ? C.green : C.ink;
        const flash = ease(f, s, 6) * (1 - ease(f, s + 40, 20));
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: TY + i * ROW_H, width: 920, height: ROW_H - 4, display: 'flex', alignItems: 'center', borderRadius: 14, background: `rgba(60,131,246,${0.12 * flash})`, fontSize: 48, fontWeight: 900, ...fadeUp(f, s, 10), ...(isReveal && rv > 0.5 ? { background: C.primarySoft } : null) }}>
            <div style={{ width: 150, textAlign: 'center', color: col }}>{isReveal && rv > 0.5 ? reveal!.d : r.d}</div>
            <div style={{ width: 400, textAlign: 'center', color: isReveal && rv > 0.5 ? C.green : TRY }}>{isReveal && rv > 0.5 ? reveal!.best : r.best}</div>
            <div style={{ width: 370, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 24, color: C.muted, fontSize: 48, opacity: ease(f, ms, 8) }}>
              {r.mark && <span style={{ color: r.mark === 'x' ? C.red : C.green, fontSize: 54 }}>{r.mark === 'x' ? '✗' : '✓'}</span>}
              {r.tag && <span>{r.tag}</span>}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={170} w={1600} size={72} weight={900} align="center" style={fadeUp(f, 0)}>
        Between <span style={{ color: LO }}>these two</span>, is there room?
      </Text>
      <Strip y={520} lo={[5, 8]} hi={[2, 3]} chip={20} />
      <NotToScale x={1380} y={700} />
    </>
  );
};

const PROMPT_Q = (m: (i: number, t: number) => number) => (
  <>
    What is the <Mark on={m(0, 0.5)}>smallest whole number d</Mark>, such that <Mark on={m(1, 0.25)}>some fraction with denominator d</Mark> is greater than{' '}
    <Tex tex={dfrac([5, 8])} size={60} color={LO} /> and less than <Tex tex={dfrac([2, 3])} size={60} color={HI} />?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Strip y={205} lo={[5, 8]} hi={[2, 3]} chip={1} size={60} chipDy={-125} glowAt={at(scene, 1, 0.55)} />
      <div style={{ position: 'absolute', left: 100, top: 470, width: 1720, borderRadius: 32, padding: '24px 48px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxSizing: 'border-box', ...CARD, ...fadeUp(f, at(scene, 0, 0.05)) }}>
        {PROMPT_Q(m)}
      </div>
      <Choices x={560} y={765} start={(i) => at(scene, 2, 0.35 + i * 0.1)} items={['9', '11', '12', '24', '48']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 135, width: 600, height: 330, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', ...CARD, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <Tex tex={'\\dfrac{\\text{top}}{\\textcolor{#3c83f6}{\\text{bottom}}}'} size={92} />
      </div>
      <Pill x={800} y={295} color={TRY} style={fadeUp(f, at(scene, 0, 0.45))}>◀ the bottom is d</Pill>
      <Pill x={1240} y={150} color={C.primary} style={fadeUp(f, at(scene, 1, 0.5))}>strictly between</Pill>
      <Strip y={610} lo={[5, 8]} hi={[2, 3]} start={at(scene, 1, 0.05)} hollowAt={at(scene, 1, 0.3)} chip={at(scene, 1, 0.05)} size={64} chipDy={-125} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const lo: Fr = variant ? [3, 4] : [5, 8];
  const hi: Fr = variant ? [4, 5] : [2, 3];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1060, borderRadius: 28, padding: '22px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxSizing: 'border-box', ...CARD, ...fadeUp(f, 4) }}>
        What is the smallest whole number d, such that some fraction with denominator d is greater than <Tex tex={dfrac(lo)} size={56} color={LO} /> and less than{' '}
        <Tex tex={dfrac(hi)} size={56} color={HI} />?
      </div>
      {!variant && <Choices x={150} y={560} start={() => 8} items={['9', '11', '12', '24', '48']} />}
      <Countdown scene={scene} seconds={5} x={1480} y={430} tick={TICK} />
    </>
  );
};

// ---- Solution 1 ----

const ListScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: TRow[] = [
    { d: '1', best: '0', line: 3, t: 0.1, mark: 'x' },
    { d: '2', best: '1/2', line: 4, t: 0.12, mark: 'x', tag: '= 4/8' },
    { d: '3', best: '1/3', line: 3, t: 0.55, mark: 'x' },
    { d: '4', best: '2/4', line: 4, t: 0.3, mark: 'x' },
    { d: '5', best: '3/5', line: 5, t: 0.1, mark: 'x', markLine: 6, markT: 0.85 },
    { d: '6', best: '3/6', line: 4, t: 0.48, mark: 'x' },
    { d: '7', best: '4/7', line: 7, t: 0.1, mark: 'x', markLine: 7, markT: 0.85 },
    { d: '8', best: '5/8', line: 8, t: 0.1, mark: 'x', tag: 'equal' },
    { d: '9', best: '5/9', line: 9, t: 0.1, mark: 'x', markLine: 9, markT: 0.75 },
    { d: '10', best: '6/10', line: 10, t: 0.1, mark: 'x', tag: '= 3/5' },
    { d: '?', best: '7/?', line: 11, t: 0.1, mark: 'ok', markLine: 11, markT: 0.85 },
  ];
  const done = L(13, 1);
  const barY = 360;
  return (
    <>
      <Table scene={scene} rows={rows} head="best try under 2/3" past="past 5/8?" reveal={{ line: 13, d: '11', best: '7/11' }} />
      <Win start={L(1, 0.4)} end={L(3)} x={1180} y={260}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex={'\\dfrac{?}{d} < ' + dfrac([2, 3])} size={72} color={TRY} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 10 }}>biggest top that fits</div>
      </Win>
      <Win start={L(2, 0.35)} end={L(3)} x={1180} y={560}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red }}>not past 5/8: none fits</div>
      </Win>
      {/* :5 cross-multiply arrows */}
      <Win start={L(5, 0.45)} end={L(7)} x={1180} y={250}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Tex tex={dfrac([3, 5])} size={76} color={TRY} />
          <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>vs</span>
          <Tex tex={dfrac([5, 8])} size={76} color={LO} />
        </div>
        <div style={{ marginTop: 14, opacity: ease(f, L(5, 0.8), 10) }}><Tex tex={f >= L(6, 0.1) ? '3 \\times 8 = 24 \\quad 5 \\times 5 = 25' : '3 \\times 8 \\qquad 5 \\times 5'} size={52} /></div>
      </Win>
      <Win start={L(6, 0.4)} end={L(7)} x={1180} y={560}>
        <Tex tex={'24 < 25'} size={70} color={C.red} />
      </Win>
      <Win start={L(7, 0.3)} end={L(8)} x={1180} y={300}>
        <Tex tex={'4 \\times 8 = 32'} size={64} />
        <div><Tex tex={'5 \\times 7 = 35'} size={64} /></div>
        <div style={{ marginTop: 6 }}><Tex tex={'32 < 35'} size={64} color={C.red} /></div>
      </Win>
      {/* :4 one half = four eighths */}
      <Win start={L(4, 0.55)} end={L(5)} x={1180} y={300}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Tex tex={dfrac([1, 2])} size={80} color={TRY} />
          <span style={{ fontSize: 64, fontWeight: 900 }}>=</span>
          <Tex tex={dfrac([4, 8])} size={80} color={LO} />
        </div>
      </Win>
      {/* :8 equal */}
      <Win start={L(8, 0.45)} end={L(9)} x={1180} y={300}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Tex tex={dfrac([5, 8])} size={80} color={TRY} />
          <span style={{ fontSize: 64, fontWeight: 900 }}>=</span>
          <Tex tex={dfrac([5, 8])} size={80} color={LO} />
        </div>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red, marginTop: 10 }}>equal is not greater</div>
      </Win>
      {/* :9 an eighth-bar against a ninth-bar */}
      <Win start={L(9, 0.4)} end={L(10)} x={1180} y={barY - 80}>
        <div style={{ fontSize: 44, fontWeight: 800, color: LO, marginBottom: 6 }}>5 eighths</div>
        <Bar n={8} k={5} color={LO} />
        <div style={{ fontSize: 44, fontWeight: 800, color: TRY, margin: '22px 0 6px' }}>5 ninths</div>
        <Bar n={9} k={5} color={TRY} />
      </Win>
      {/* :10 six tenths = three fifths */}
      <Win start={L(10, 0.45)} end={L(11)} x={1180} y={300}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <Tex tex={dfrac([6, 10])} size={80} color={TRY} />
          <span style={{ fontSize: 64, fontWeight: 900 }}>=</span>
          <Tex tex={dfrac([3, 5])} size={80} color={TRY} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 10 }}>already tested</div>
      </Win>
      {/* :11-:12 both ends, bottom hidden */}
      <Win start={L(11, 0.2)} end={L(13)} x={1180} y={260}>
        <Tex tex={'7 \\times 8 = 56'} size={64} />
        <div><Tex tex={'5 \\times {?} = 55'} size={64} /></div>
        <div style={{ marginTop: 6, opacity: ease(f, L(11, 0.75), 8) }}><Tex tex={'56 > 55'} size={64} color={C.green} /></div>
      </Win>
      <Win start={L(12, 0.15)} end={L(13)} x={1180} y={560}>
        <Tex tex={'7 \\times 3 = 21 < 2 \\times {?} = 22'} size={52} color={C.green} />
      </Win>
      <Answer x={1500} y={330} value="11" chime={CHIME} start={done} />
      <Pill x={1380} y={480} color={C.green} style={fadeUp(f, done + 14)}>Choice B</Pill>
      <Confetti x={1500} y={330} start={done} seed={5} />
    </>
  );
};

/** A bar split into n equal parts, k of them filled; same total width for every n. */
const Bar: React.FC<{ n: number; k: number; color: string }> = ({ n, k, color }) => {
  const W = 600;
  return (
    <div style={{ position: 'relative', width: W, height: 56, borderRadius: 12, border: `4px solid ${color}`, background: C.card, overflow: 'hidden', boxSizing: 'content-box' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: (W * k) / n, height: '100%', background: color, opacity: 0.35 }} />
      {Array.from({ length: n - 1 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: (W * (i + 1)) / n - 1.5, top: 0, width: 3, height: '100%', background: color }} />
      ))}
    </div>
  );
};

// ---- Solution 2 ----

const GapScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const row = (s: number, y: number, tex: string, size = 60) => (
    <div style={{ position: 'absolute', left: 150, top: y, whiteSpace: 'nowrap', ...fadeUp(f, s) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  const cancel = ease(f, L(5, 0.2), 14);
  const n24 = cancel > 0.4 ? '\\cancel{24n}' : '24n';
  const done = L(6, 0.3);
  return (
    <>
      {row(L(0, 0.3), 130, f >= L(1, 0.35) ? '\\textcolor{#3c83f6}{\\dfrac{n}{d}} > \\textcolor{#7b61ff}{\\dfrac{5}{8}} \\;\\Rightarrow\\; 8n > 5d \\;\\Rightarrow\\; 8n - 5d \\ge 1' : '\\textcolor{#3c83f6}{\\dfrac{n}{d}}', 58)}
      {row(L(2, 0.2), 300, '\\textcolor{#3c83f6}{\\dfrac{n}{d}} < \\textcolor{#f59f0a}{\\dfrac{2}{3}} \\;\\Rightarrow\\; 3n < 2d \\;\\Rightarrow\\; 2d - 3n \\ge 1', 58)}
      {row(L(3, 0.4), 470, `${n24} - 15d \\ge 3`, 62)}
      {row(L(4, 0.4), 565, `16d - ${n24} \\ge 8`, 62)}
      <Pill x={820} y={475} color={LO} style={{ ...fadeUp(f, L(3, 0.2)), fontSize: 38 }}>× 3</Pill>
      <Pill x={820} y={570} color={HI} style={{ ...fadeUp(f, L(4, 0.2)), fontSize: 38 }}>× 8</Pill>
      <div style={{ position: 'absolute', left: 150, top: 662, width: 640, height: 5, background: C.ink, opacity: ease(f, L(5, 0.05), 10) }} />
      <Pill x={820} y={655} color={C.primary} style={{ ...fadeUp(f, L(5, 0.05)), fontSize: 38 }}>add</Pill>
      {row(L(5, 0.6), 685, f >= L(6, 0.1) ? '\\textcolor{#21c45d}{d \\ge 11}' : 'd \\ge 3 + 8', 66)}
      <Win start={done} end={1e9} x={1420} y={170}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex={dfrac([7, 11])} size={96} color={C.green} />
          <svg width={70} height={70} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Win>
      {[['Test', 'good for small bottoms', TRY], ['Gaps', 'skips the whole list', LO]].map(([t, s, col], i) => (
        <div key={t} style={{ position: 'absolute', left: 1120, top: 470 + i * 180, width: 700, borderRadius: 26, padding: '14px 32px', boxSizing: 'border-box', border: `5px solid ${col}`, ...CARD, ...fadeUp(f, L(7, 0.2 + i * 0.25)) }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: col }}>{t}</div>
          <div style={{ fontSize: 40, fontWeight: 700, color: C.ink }}>{s}</div>
        </div>
      ))}
    </>
  );
};

// ---- Common traps ----

const TrapCard: React.FC<{ i: number; v: string; s: number; col: string; badge: string; children: React.ReactNode }> = ({ i, v, s, col, badge, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90 + i * 352, top: 170, width: 332, height: 640, borderRadius: 28, boxSizing: 'border-box', border: `6px solid ${f >= s ? col : 'transparent'}`, textAlign: 'center', ...CARD, ...fadeUp(f, s - 8) }}>
      <div style={{ fontSize: 92, fontWeight: 900, color: col, marginTop: 6 }}>{v}</div>
      <div style={{ position: 'absolute', top: -26, right: -20, minWidth: 64, height: 64, borderRadius: 32, background: col, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 14px', opacity: ease(f, s, 8) }}>{badge}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cell = (s: number, node: React.ReactNode, mt = 18) => <div style={{ marginTop: mt, display: 'flex', justifyContent: 'center', ...fadeUp(f, s) }}>{node}</div>;
  return (
    <>
      <TrapCard i={0} v="9" s={L(0, 0.1)} col={C.red} badge="✗">
        {cell(L(0, 0.3), <Tex tex={`${dfrac([6, 9])}=${dfrac([2, 3])}`} size={54} color={C.red} />)}
        {cell(L(0, 0.6), <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>equal, not between</span>, 30)}
      </TrapCard>
      <TrapCard i={1} v="11" s={L(4, 0.75)} col={C.green} badge="✓">
        {cell(L(4, 0.8), <Tex tex={dfrac([7, 11])} size={64} color={C.green} />)}
        {cell(L(4, 0.85), <span style={{ fontSize: 44, fontWeight: 800, color: C.green }}>the smallest</span>, 30)}
      </TrapCard>
      <TrapCard i={2} v="12" s={L(1, 0.1)} col={C.red} badge="✗">
        {cell(L(1, 0.25), <Tex tex={`${dfrac([8, 12])}=${dfrac([2, 3])}`} size={50} color={C.red} />, 4)}
        {cell(L(1, 0.6), <Tex tex={dfrac([7, 12])} size={54} color={TRY} />, 0)}
        {cell(L(1, 0.7), <Tex tex={'7\\times8=56'} size={48} color={TRY} />, 0)}
        {cell(L(1, 0.8), <Tex tex={'5\\times12=60'} size={48} color={LO} />, 0)}
        {cell(L(1, 0.9), <Tex tex={'56 < 60'} size={48} color={C.red} />, 0)}
      </TrapCard>
      <TrapCard i={3} v="24" s={L(2, 0.1)} col={C.red} badge="✗">
        {cell(L(2, 0.35), <Tex tex={`${dfrac([15, 24])}\\quad${dfrac([16, 24])}`} size={50} />)}
        <div style={{ marginTop: 34 }}>
          <svg width={300} height={135} viewBox="0 0 300 135" style={{ opacity: ease(f, L(2, 0.7), 10) }}>
            <line x1={30} y1={50} x2={270} y2={50} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
            <circle cx={90} cy={50} r={16} fill={LO} />
            <circle cx={210} cy={50} r={16} fill={HI} />
            <text x={90} y={115} fill={LO} fontSize={48} fontWeight={900} textAnchor="middle" fontFamily="Nunito, sans-serif">15</text>
            <text x={210} y={115} fill={HI} fontSize={48} fontWeight={900} textAnchor="middle" fontFamily="Nunito, sans-serif">16</text>
          </svg>
        </div>
        {cell(L(3, 0.3), <span style={{ fontSize: 42, fontWeight: 800, color: C.red }}>nothing in between</span>, 8)}
      </TrapCard>
      <TrapCard i={4} v="48" s={L(4, 0.05)} col={C.amber} badge="too big">
        {[[30, LO], [31, TRY], [32, HI]].map(([n, col], k) => (
          <div key={k}>{cell(L(4, 0.15 + k * 0.12), <span style={{ fontSize: 58, fontWeight: 900, color: col as string }}>{n as number}/48</span>, 10)}</div>
        ))}
        {cell(L(4, 0.6), <Tex tex={'11 < 48'} size={58} color={C.green} />, 36)}
      </TrapCard>
    </>
  );
};

// ---- Variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={780} y={150} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.1)), fontSize: 52 }}>Your turn!</Pill>
      <Strip y={500} lo={[3, 4]} hi={[4, 5]} start={at(scene, 0, 0.15)} chip={at(scene, 1, 0.1)} />
      <NotToScale x={1380} y={700} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: TRow[] = [
    { d: '1', best: '0', line: 0, t: 0.5, mark: 'x' },
    { d: '2', best: '1/2', line: 0, t: 0.62, mark: 'x' },
    { d: '3', best: '2/3', line: 0, t: 0.74, mark: 'x' },
    { d: '4', best: '3/4', line: 1, t: 0.1, mark: 'x', tag: 'equal' },
    { d: '5', best: '3/5', line: 1, t: 0.5, mark: 'x' },
    { d: '6', best: '4/6', line: 1, t: 0.65, mark: 'x' },
    { d: '7', best: '5/7', line: 2, t: 0.1, mark: 'x', markLine: 2, markT: 0.85 },
    { d: '8', best: '6/8', line: 1, t: 0.35, mark: 'x', tag: 'equal' },
    { d: '?', best: '7/?', line: 3, t: 0.1, mark: 'ok', markLine: 3, markT: 0.85 },
  ];
  const done = L(4, 1);
  return (
    <>
      <Table scene={scene} rows={rows} head="best try under 4/5" past="past 3/4?" reveal={{ line: 4, d: '9', best: '7/9' }} />
      <Win start={L(2, 0.4)} end={L(3)} x={1180} y={500}>
        <Tex tex={'5 \\times 4 = 20'} size={64} />
        <div><Tex tex={'3 \\times 7 = 21'} size={64} /></div>
        <div style={{ marginTop: 6 }}><Tex tex={'20 < 21'} size={64} color={C.red} /></div>
      </Win>
      <Win start={L(3, 0.2)} end={L(4, 0.5)} x={1180} y={500}>
        <Tex tex={'7 \\times 4 = 28'} size={64} />
        <div><Tex tex={'3 \\times {?} = 27'} size={64} /></div>
        <div style={{ marginTop: 6, opacity: ease(f, L(3, 0.75), 8) }}><Tex tex={'28 > 27'} size={64} color={C.green} /></div>
      </Win>
      <Win start={L(5, 0.3)} end={1e9} x={1180} y={500}>
        <Tex tex={'7 \\times 5 = 35'} size={64} />
        <div><Tex tex={'4 \\times 9 = 36'} size={64} /></div>
        <div style={{ marginTop: 6 }}><Tex tex={'35 < 36'} size={64} color={C.green} /></div>
      </Win>
      <Answer x={1500} y={300} value="9" chime={CHIME} start={done} />
      <Confetti x={1500} y={300} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, at(scene, 2, 0), 12);
  return (
    <>
      <div style={{ opacity: out }}>
      <div style={{ position: 'absolute', left: 150, top: 135, width: 780, borderRadius: 32, padding: '22px 40px', boxSizing: 'border-box', ...CARD, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.primary, marginBottom: 8 }}>best try, in order</div>
        {[['2', '1/2', 'x'], ['8', '5/8', 'x'], ['?', '7/?', 'ok']].map(([d, b, m], i) => (
          <div key={i} style={{ display: 'flex', gap: 30, fontSize: 52, fontWeight: 900, marginTop: 8, ...fadeUp(f, at(scene, 0, 0.2 + i * 0.22)) }}>
            <span style={{ width: 80, textAlign: 'center' }}>{d}</span>
            <span style={{ width: 200, textAlign: 'center', color: TRY }}>{b}</span>
            <span style={{ color: m === 'x' ? C.red : C.green }}>{m === 'x' ? '✗' : '✓'}</span>
          </div>
        ))}
      </div>
      <Strip y={560} lo={[5, 8]} hi={[2, 3]} start={at(scene, 1, 0)} hollowAt={at(scene, 1, 0.35)} />
      <Pill x={1000} y={170} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 46 }}>both ends open</Pill>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep squeezing!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  list: ListScene,
  gap: GapScene,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-five-eighths-two-thirds-gap-thumb`): the two posts and a "?/?" chip pushed between them. No 7/11, 6/9, 24 or choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Squeeze', <span style={{ color: C.red }}>one in?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <line x1={20} y1={400} x2={660} y2={400} stroke={C.line} strokeWidth={16} strokeLinecap="round" />
      <line x1={150} y1={350} x2={150} y2={450} stroke={LO} strokeWidth={12} strokeLinecap="round" />
      <circle cx={150} cy={400} r={30} fill={LO} />
      <line x1={530} y1={350} x2={530} y2={450} stroke={HI} strokeWidth={12} strokeLinecap="round" />
      <circle cx={530} cy={400} r={30} fill={HI} />
      <text x={150} y={540} textAnchor="middle" fill={LO} fontSize={110} fontWeight={900} fontFamily="Nunito, sans-serif">5/8</text>
      <text x={530} y={540} textAnchor="middle" fill={HI} fontSize={110} fontWeight={900} fontFamily="Nunito, sans-serif">2/3</text>
      <rect x={200} y={140} width={280} height={150} rx={75} fill={TRY} />
      <text x={340} y={242} textAnchor="middle" fill="#fff" fontSize={110} fontWeight={900} fontFamily="Nunito, sans-serif">?/?</text>
    </svg>
  </ThumbFrame>
);
