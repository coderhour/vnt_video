import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-no-share-count-fits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const OFF = -1000;
const DKGREEN = '#12843b';
const GREENBG = 'rgba(33,196,93,0.18)';
const REDBG = 'rgba(239,67,67,0.13)';
const ORANGE = '#e08a00';
const PCOL: Record<number, string> = { 2: C.violet, 3: ORANGE, 5: C.blue };
const tc = (p: number, s: string) => `\\textcolor{${PCOL[p]}}{${s}}`;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- building blocks ----------
const P: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 52, color = C.ink, start, end, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h, start, end, color = C.violet, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 26, padding: '12px 26px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, textAlign: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const TexRow: React.FC<{ y: number; tex: string; size?: number; color?: string; start: number; end?: number; x?: number; w?: number }> = ({ y, tex, size = 64, color = C.ink, start, end, x = 0, w = 1920 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Hl: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return <span style={{ backgroundImage: `linear-gradient(${color},${color})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 100%', backgroundSize: `${p * 100}% 10px`, paddingBottom: 4 }}>{children}</span>;
};
const Check: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 80 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: C.green, transform: `scale(${p})`, lineHeight: 1 }}>✓</div>;
};
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 80 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: C.red, transform: `scale(${p})`, lineHeight: 1 }}>✗</div>;
};
const Banner: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 300, top: 122, width: 1320, height: 70, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 40, background: C.violetSoft, border: `4px solid ${C.violet}`, fontSize: 46, fontWeight: 900, color: C.violet, opacity: p, transform: `translateY(${(1 - p) * -14}px)` }}>
      Which sets of primes make a whole number?
    </div>
  );
};

// number tile on a centre point, optional green / slash
const NTile: React.FC<{ cx: number; cy: number; n: React.ReactNode; w?: number; h?: number; size?: number; start?: number; green?: number; grey?: number; slash?: [string, number]; ring?: string }> = ({ cx, cy, n, w = 130, h = 110, size = 56, start = 0, green, grey, slash, ring }) => {
  const f = useCurrentFrame();
  const isG = green !== undefined && f >= green;
  const isS = slash !== undefined && f >= slash[1];
  const isGrey = isS || (grey !== undefined && f >= grey);
  const bg = isGrey ? '#e9ecf3' : isG ? GREENBG : C.card;
  const bd = isGrey ? '#c4c9d6' : isG ? C.green : C.line;
  const col = isGrey ? C.muted : isG ? DKGREEN : C.ink;
  const sp = slash ? clamp01((f - slash[1]) / 10) : 0;
  const L = Math.hypot(w - 36, h - 36);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, border: `6px solid ${ring ?? bd}`, borderRadius: 22, fontSize: size, fontWeight: 900, color: col, boxShadow: ring ? `0 0 22px ${ring}` : undefined, ...fadeUp(f, start, 10) }}>
      {n}
      {slash && sp > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6 }}>
          <line x1={18} y1={h - 18} x2={w - 18} y2={18} stroke={slash[0]} strokeWidth={6} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - sp)} />
        </svg>
      )}
    </div>
  );
};

// a fraction a/b that flips to b/a (squash in y, swap at the middle)
const Flip: React.FC<{ cx: number; cy: number; a: number; b: number; color: string; start: number; flipAt: number; size?: number }> = ({ cx, cy, a, b, color, start, flipAt, size = 90 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  const u = clamp01((f - flipAt) / 20);
  const sy = Math.abs(Math.cos(Math.PI * u));
  const flipped = u >= 0.5;
  return (
    <div style={{ position: 'absolute', left: cx - 100, top: cy - 90, width: 200, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p}) scaleY(${Math.max(0.05, sy)})`, filter: u > 0 && u < 1 ? `drop-shadow(0 0 14px ${color})` : undefined }}>
      <Tex tex={flipped ? T`\dfrac{${b}}{${a}}` : T`\dfrac{${a}}{${b}}`} size={size} color={color} />
    </div>
  );
};

// ---------- cards ----------
const NumCard: React.FC<{ cx: number; cy: number; n: number; w?: number; h?: number; size?: number; pulse?: number; slashAt?: number; tag?: number }> = ({ cx, cy, n, w = 520, h = 360, size = 230, pulse, slashAt, tag }) => {
  const f = useCurrentFrame();
  const q = pulse === undefined || f < pulse ? 0 : 1;
  const sc = 1 + 0.16 * Math.sin((f - (pulse ?? 0)) / 5) * q;
  const sp = slashAt === undefined ? 0 : clamp01((f - slashAt) / 14);
  const tp = tag === undefined ? 0 : pop(f, tag);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `8px solid ${C.line}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 12px 34px rgba(30,40,80,0.12)' }}>
        {n}
        {sp > 0 && (
          <svg width={w} height={h} style={{ position: 'absolute', left: -8, top: -8 }}>
            <line x1={w * 0.12} y1={h * 0.88} x2={w * 0.88} y2={h * 0.12} stroke={C.muted} strokeWidth={8} strokeLinecap="round" strokeDasharray={w} strokeDashoffset={w * (1 - sp)} />
          </svg>
        )}
      </div>
      {q > 0 && (
        <div style={{ position: 'absolute', left: cx + w / 2 - 62, top: cy - h / 2 - 34, width: 100, height: 100, borderRadius: 50, background: C.violet, color: '#fff', fontSize: 74, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})` }}>?</div>
      )}
      {tp > 0.01 && (
        <div style={{ position: 'absolute', left: cx - 120, top: cy + h / 2 - 34, width: 240, height: 66, borderRadius: 33, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tp})` }}>winner</div>
      )}
    </>
  );
};

const CH = [15, 16, 17, 20, 25];
const QCard: React.FC<{ x: number; y: number; w: number; compact?: boolean; hl1?: number; hl2?: number; hl3?: number; lit?: number }> = ({ x, y, w, compact = false, hl1 = OFF, hl2 = OFF, hl3 = OFF, lit = -1 }) => {
  const f = useCurrentFrame();
  const fs = compact ? 42 : 50;
  const ts = compact ? 46 : 54;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.line}`, borderRadius: 32, padding: '24px 40px 30px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.violet }}>AMC 10-style question</div>
      <div style={{ fontSize: fs, fontWeight: 700, lineHeight: 1.4, marginTop: 12 }}>
        For a positive integer n, let <Tex tex={T`\varphi(n)`} size={ts} /> be the number of integers from 1 to n that{' '}
        <Hl start={hl1} color={C.violet}>have no common factor with n other than 1</Hl>.
      </div>
      <div style={{ fontSize: compact ? 46 : 54, fontWeight: 900, lineHeight: 1.4, marginTop: 18 }}>
        For how many integers n with{' '}
        <Hl start={hl2} color={C.primary}>
          <Tex tex={T`1\le n\le 100`} size={compact ? 50 : 58} />
        </Hl>{' '}
        does <Tex tex={T`\varphi(n)`} size={compact ? 50 : 58} />{' '}
        <Hl start={hl3} color={C.amber}>divide n</Hl>?
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 26 }}>
        {CH.map((n, i) => {
          const L = lit === i;
          return (
            <div key={i} style={{ flex: 1, textAlign: 'center', boxSizing: 'border-box', padding: '8px 0', borderRadius: 20, fontSize: compact ? 52 : 62, fontWeight: 900, background: L ? C.violetSoft : '#fff', border: `6px solid ${L ? C.violet : C.line}`, transform: `scale(${L ? 1.07 : 1})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, 0, 1) }}>
              <span style={{ color: C.muted, fontSize: compact ? 34 : 40, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {n}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <P x={0} y={130} w={1920} size={64} align="center" weight={900} start={OFF}>
        Who shares no factor with more numbers?
      </P>
      <NumCard cx={560} cy={420} n={31} pulse={l(1, 0.1)} />
      <NumCard cx={1360} cy={420} n={90} pulse={l(1, 0.1)} />
      <Box x={560} y={670} w={800} start={OFF} color={C.violet} size={46}>
        factor bigger than 1
      </Box>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const L3 = scene.lines[3];
  const b = [0.0, 0.24, 0.43, 0.62, 0.8, 1.0];
  let lit = -1;
  if (L3 && f >= l(3, 0)) {
    const u = (f - l(3, 0)) / L3.frames;
    for (let i = 0; i < 5; i++) if (u >= b[i] && u < b[i + 1]) lit = i;
  }
  return <QCard x={130} y={130} w={1660} hl1={l(1, 0.55)} hl2={l(2, 0.45)} hl3={l(2, 0.7)} lit={lit} />;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const GOOD = [1, 5, 7, 11];
  return (
    <>
      <P x={0} y={170} w={1920} size={54} align="center" color={C.muted} start={l(0, 0.3)}>
        strangers of n: no common factor with n except 1
      </P>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
        <NTile key={n} cx={245 + (n - 1) * 130} cy={380} w={110} h={110} n={n} green={GOOD.includes(n) ? l(1, 0.25 + GOOD.indexOf(n) * 0.1) : undefined} grey={GOOD.includes(n) ? undefined : l(1, 0.2)} start={l(0, 0.02)} />
      ))}
      <TexRow y={500} x={0} w={960} tex={T`\varphi(12)=4`} size={96} color={DKGREEN} start={l(1, 0.1)} />
      <TexRow y={500} x={960} w={960} tex={T`12 \div 4 = 3`} size={96} start={l(2, 0.15)} />
      <Check x={1735} y={505} start={l(2, 0.35)} />
      <Box x={460} y={680} w={1000} start={l(2, 0.65)} color={C.violet} size={50}>
        <Tex tex={T`n \div \varphi(n)`} size={60} /> is a whole number
      </Box>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1240} compact />
    <Countdown scene={scene} seconds={5} x={1580} y={400} tick={TICK} />
  </>
);

const FACT = (dim: boolean) => T`12 = ${tc(2, '2')} \times ${dim ? '\\textcolor{#c4c9d6}{2}' : tc(2, '2')} \times ${tc(3, '3')}`;

const Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const evens = [2, 4, 6, 8, 10, 12];
  const pos = (n: number): [number, number] => [460 + 200 * ((n - 1) % 6), n <= 6 ? 260 : 420];
  const GOOD = [1, 5, 7, 11];
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const [cx, cy] = pos(n);
        const slash: [string, number] | undefined = evens.includes(n) ? [C.violet, l(1, 0.2 + (n / 2 - 1) * 0.08)] : n === 3 || n === 9 ? [ORANGE, l(2, 0.25 + (n === 9 ? 0.12 : 0))] : undefined;
        return <NTile key={n} cx={cx} cy={cy} w={140} h={120} size={60} n={n} slash={slash} green={GOOD.includes(n) ? l(2, 0.75 + GOOD.indexOf(n) * 0.04) : undefined} start={OFF} />;
      })}
      <TexRow y={490} tex={FACT(f >= l(5, 0.15))} size={66} start={l(0, 0.5)} />
      <TexRow y={605} tex={T`12 \times ${tc(2, '\\dfrac12')} = 6`} size={72} start={l(1, 0.55)} end={l(2, 0.05)} />
      <TexRow y={605} tex={T`6 \times ${tc(3, '\\dfrac23')} = 4`} size={72} start={l(2, 0.55)} end={l(3, 0.02)} />
      {[1, 2, 3, 4].map((k) => (
        <Box key={k} x={445 + (k - 1) * 270} y={590} w={220} h={100} start={l(3, 0.1 + k * 0.05)} end={l(4, 0.02)} color={C.line} size={52}>
          <Tex tex={T`3 \times ${k}`} size={58} color={k === 2 || k === 4 ? C.muted : C.ink} />
          {(k === 2 || k === 4) && f >= l(3, k === 2 ? 0.45 : 0.55) && <div style={{ position: 'absolute', left: 14, top: 44, width: 180, height: 6, background: C.violet, borderRadius: 3, transform: 'rotate(-25deg)' }} />}
        </Box>
      ))}
      <P x={160} y={725} w={1600} size={50} align="center" color={C.violet} start={l(3, 0.45)} end={l(3, 0.78)}>
        half of the multiples of 3 are even, too
      </P>
      <TexRow y={705} tex={T`6 \text{ left},\ 2 \text{ are multiples of } 3:\ \dfrac26 = \dfrac13`} size={52} start={l(3, 0.8)} end={l(4, 0.02)} />
      <div style={{ position: 'absolute', left: 240, top: 585, width: 1440, height: 185, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${C.green}`, borderRadius: 28, fontSize: 52, fontWeight: 900, ...fadeUp(f, l(4, 0.1)), ...(f < l(4, 0.1) ? { visibility: 'hidden' } : {}) }}>
        <span>each prime p of n keeps</span>
        <Tex tex={T`\dfrac{p-1}{p}`} size={52} />
        <span>of what's left</span>
      </div>
      <P x={240} y={778} w={1440} size={44} color={C.muted} align="center" start={l(4, 0.5)} end={l(5, 0.3)}>
        p divides n
      </P>
      <P x={240} y={778} w={1440} size={48} color={C.ink} align="center" start={l(5, 0.4)}>
        primes in 12: 2 and 3
      </P>
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cols = [1100, 1290, 1480, 1670];
  const fr: [number, number, number][] = [
    [1, 2, 2],
    [2, 3, 3],
    [4, 5, 5],
  ];
  const vals = [45, 30, 24];
  const vStart = [l(1, 0.55), l(1, 0.72), l(2, 0.15)];
  return (
    <>
      <NumCard cx={480} cy={260} n={31} w={400} h={240} size={150} slashAt={l(0, 0.1)} tag={l(2, 0.62)} />
      <NumCard cx={1440} cy={260} n={90} w={400} h={240} size={150} />
      <P x={160} y={430} w={640} size={42} align="center" color={C.muted} start={l(0, 0.1)}>
        only 31 itself is struck
      </P>
      <TexRow y={480} x={160} w={640} tex={T`\varphi(31)=30`} size={84} color={DKGREEN} start={l(0, 0.55)} />
      <TexRow y={380} x={1000} w={880} tex={T`90 = ${tc(2, '2')} \times ${tc(3, '3')} \times 3 \times ${tc(5, '5')}`} size={58} start={l(1, 0.05)} />
      <TexRow y={505} x={cols[0] - 100} w={200} tex={T`90`} size={64} start={l(1, 0.3)} />
      {fr.map(([a, b, p], i) => (
        <TexRow key={i} y={495} x={cols[i + 1] - 100} w={200} tex={T`\times ${tc(p, `\\dfrac{${a}}{${b}}`)}`} size={64} start={[l(1, 0.5), l(1, 0.67), l(1, 0.84)][i]} />
      ))}
      {vals.map((v, i) => (
        <Box key={v} x={cols[i + 1] - 65} y={665} w={130} h={84} start={vStart[i]} color={PCOL[[2, 3, 5][i]]} size={52}>
          {v}
        </Box>
      ))}
      <TexRow y={762} x={1000} w={880} tex={T`\varphi(90)=24`} size={72} color={DKGREEN} start={l(2, 0.12)} />
      {[
        ['31', 30, 730, C.green],
        ['90', 24, 800, C.blue],
      ].map(([lab, v, y, col]) => (
        <div key={lab as string} style={{ opacity: ease(f, l(2, 0.3), 12) }}>
          <div style={{ position: 'absolute', left: 90, top: (y as number) - 12, width: 110, textAlign: 'right', fontSize: 50, fontWeight: 900 }}>{lab}</div>
          <div style={{ position: 'absolute', left: 220, top: y as number, width: (v as number) * 17 * ease(f, l(2, 0.3), 18), height: 46, borderRadius: 12, background: col as string }} />
          <div style={{ position: 'absolute', left: 220 + (v as number) * 17 + 20, top: (y as number) - 12, fontSize: 50, fontWeight: 900 }}>{v}</div>
        </div>
      ))}
    </>
  );
};

const Flipper: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cancelled = f >= l(1, 0.32);
  return (
    <>
      {/* L0 */}
      <Box x={110} y={240} w={760} h={220} start={l(0, 0.1)} end={l(1, 0.02)} color={C.violet} size={54}>
        <Tex tex={T`\varphi(n)`} size={66} /> divides n
      </Box>
      <P x={880} y={290} w={160} size={96} align="center" color={C.muted} start={l(0, 0.35)} end={l(1, 0.02)}>
        ⇔
      </P>
      <Box x={1050} y={200} w={760} h={290} start={l(0, 0.5)} end={l(1, 0.02)} color={C.green} size={50}>
        <Tex tex={T`\dfrac{n}{\varphi(n)}`} size={80} /> whole
      </Box>
      <P x={1050} y={505} w={760} size={44} align="center" color={C.muted} start={l(0, 0.6)} end={l(1, 0.02)}>
        the ratio is a whole number
      </P>
      {/* L1 */}
      <TexRow y={140} x={0} w={1920} tex={cancelled ? T`\dfrac{\textcolor{#ef4343}{\cancel{12}}}{\textcolor{#ef4343}{\cancel{12}} \times ${tc(2, '\\dfrac12')} \times ${tc(3, '\\dfrac23')}}` : T`\dfrac{12}{12 \times ${tc(2, '\\dfrac12')} \times ${tc(3, '\\dfrac23')}}`} size={78} start={l(1, 0.05)} end={l(2, 0.02)} />
      <P x={40} y={665} w={400} size={50} align="right" color={C.muted} start={l(1, 0.55)} end={l(2, 0.02)}>
        flip them:
      </P>
      <TexRow y={650} x={500} w={150} tex={T`=`} size={90} start={l(1, 0.5)} end={l(2, 0.02)} />
      <div style={{ opacity: 1 - ease(f, l(2, 0.02), 10) }}>
        <Flip cx={780} cy={705} a={1} b={2} color={C.violet} start={l(1, 0.5)} flipAt={l(1, 0.62)} />
        <TexRow y={665} x={880} w={140} tex={T`\times`} size={80} start={l(1, 0.5)} />
        <Flip cx={1130} cy={705} a={2} b={3} color={ORANGE} start={l(1, 0.5)} flipAt={l(1, 0.62)} />
      </div>
      {/* L2 */}
      {[
        [360, 2, 1, 2],
        [960, 3, 2, 3],
        [1560, 5, 4, 5],
      ].map(([cx, p, a], i) => (
        <Box key={p} x={cx - 240} y={200} w={480} h={210} start={i < 2 ? l(2, 0.1 + i * 0.28) : l(2, 0.75)} color={PCOL[p]} size={60}>
          <Tex tex={T`${p} \to \dfrac{${p}}{${a}}`} size={62} />
        </Box>
      ))}
      <Box x={560} y={440} w={800} h={200} start={l(2, 0.9)} color={C.primary} size={60}>
        <Tex tex={T`p \to \dfrac{p}{p-1}`} size={58} />
      </Box>
      {/* L3 */}
      <TexRow y={665} tex={T`${tc(2, '\\dfrac21')} \times ${tc(3, '\\dfrac32')} = 3`} size={84} start={l(3, 0.15)} />
      <Check x={1330} y={690} start={l(3, 0.6)} />
      <Banner start={at(scene, 3, 1.02)} />
    </>
  );
};

const LongBar: React.FC<{ y: number; start: number; litTop?: number; litBot?: number[]; botStart?: number }> = ({ y, start, litTop, litBot = [], botStart }) => {
  const f = useCurrentFrame();
  const cols = [
    { p: 2, b: 1, cx: 560 },
    { p: 3, b: 2, cx: 860 },
    { p: 5, b: 4, cx: 1160 },
  ];
  const o = ease(f, start, 12);
  const NB: React.FC<{ cx: number; cy: number; n: number; lit: boolean; col: string; w: number }> = ({ cx, cy, n, lit, col, w }) => (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - 55, width: w, height: 110, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 24, border: `6px solid ${lit ? col : 'transparent'}`, background: lit ? C.violetSoft : 'transparent', fontSize: 96, fontWeight: 900, color: lit ? col : C.ink }}>
      {n}
    </div>
  );
  void botStart;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 60, top: y + 30, width: 400, textAlign: 'right', fontSize: 44, fontWeight: 800, color: C.muted }}>primes</div>
      <div style={{ position: 'absolute', left: 60, top: y + 175, width: 400, textAlign: 'right', fontSize: 44, fontWeight: 800, color: C.muted }}>prime − 1</div>
      {cols.map((c, i) => (
        <div key={c.p}>
          <NB cx={c.cx} cy={y + 60} n={c.p} lit={i === 0 && litTop !== undefined && f >= litTop} col={C.violet} w={130} />
          <NB cx={c.cx} cy={y + 200} n={c.b} lit={litBot.includes(c.b) && f >= (botStart ?? 0)} col={C.violet} w={130} />
        </div>
      ))}
      {[710, 1010].map((x) => (
        <div key={x}>
          <div style={{ position: 'absolute', left: x - 30, top: y + 20, width: 60, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.muted }}>×</div>
          <div style={{ position: 'absolute', left: x - 30, top: y + 160, width: 60, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.muted }}>×</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1280, top: y + 20, width: 160, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.muted }}>×…</div>
      <div style={{ position: 'absolute', left: 1280, top: y + 160, width: 160, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.muted }}>×…</div>
      <div style={{ position: 'absolute', left: 470, top: y + 118, width: 970, height: 8, borderRadius: 4, background: C.ink }} />
    </div>
  );
};

const TCard: React.FC<{ cx: number; y: number; w?: number; h?: number; text: React.ReactNode; start: number; size?: number; color?: string }> = ({ cx, y, w = 540, h = 110, text, start, size = 48, color = C.violet }) => (
  <Box x={cx - w / 2} y={y} w={w} h={h} start={start} color={color} size={size}>
    {text}
  </Box>
);

const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const out = ease(f, l(3, 0.02), 10);
  const Case: React.FC<{ x: number; title: string; tex: string; verdict: string; ok: boolean; start: number }> = ({ x, title, tex, verdict, ok, start }) => {
    const p = pop(f, start);
    if (p <= 0.01) return null;
    const col = ok ? C.green : C.red;
    return (
      <div style={{ position: 'absolute', left: x, top: 560, width: 560, height: 262, boxSizing: 'border-box', background: ok ? GREENBG : REDBG, border: `6px solid ${col}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0 22px', transform: `scale(${p})`, opacity: 1 - out }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{title}</div>
        <Tex tex={tex} size={50} />
        <div style={{ fontSize: 44, fontWeight: 900, color: ok ? DKGREEN : C.red }}>
          {ok ? '✓' : '✗'} {verdict}
        </div>
      </div>
    );
  };
  return (
    <>
      <Banner start={OFF} />
      <div style={{ opacity: 1 - out }}>
        <LongBar y={255} start={l(0, 0.02)} litTop={l(1, 0.35)} litBot={[2, 4]} botStart={l(0, 0.55)} />
        <P x={1470} y={290} w={400} size={40} color={C.violet} start={l(1, 0.4)} end={l(2, 0.02)}>
          at most one 2
        </P>
        <P x={720} y={528} w={280} size={38} align="center" color={C.violet} start={l(0, 0.6)} end={l(2, 0.02)}>
          has a 2
        </P>
        <P x={1020} y={528} w={340} size={38} align="center" color={C.violet} start={l(0, 0.68)} end={l(2, 0.02)}>
          at least one 2
        </P>
        <Box x={560} y={585} w={800} h={210} start={l(0, 0.15)} end={l(2, 0.02)} color={C.primary} size={54}>
          <Tex tex={T`\dfrac{p}{p-1}`} size={62} /> odd over even
        </Box>
      </div>
      <Case x={80} title="two odd primes" tex={T`\dfrac{2\cdot3\cdot5}{1\cdot2\cdot4}`} verdict="2 needed, 1 there" ok={false} start={l(2, 0.08)} />
      <Case x={680} title="2 and one odd prime" tex={T`\dfrac{2\cdot3}{1\cdot2}`} verdict="possible" ok start={l(2, 0.38)} />
      <Case x={1280} title="one odd prime alone" tex={T`\dfrac{3}{2}`} verdict="1 needed, 0 there" ok={false} start={l(2, 0.68)} />
      <TCard cx={330} y={380} h={130} size={54} text="no primes" start={l(3, 0.15)} />
      <TCard cx={960} y={380} h={130} size={54} text="only 2" start={l(3, 0.45)} />
      <TCard cx={1590} y={380} h={130} size={42} text="2 and one odd prime p" start={l(3, 0.75)} w={560} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const third = f >= l(3, 0.45);
  const out2 = 1 - ease(f, l(3, 0.02), 10);
  return (
    <>
      <Banner start={OFF} />
      <Box x={60} y={205} w={540} h={110} start={OFF} color={C.violet} size={50}>
        no primes
      </Box>
      <Box x={690} y={205} w={540} h={110} start={OFF} color={C.violet} size={50}>
        only 2
      </Box>
      <Box x={1320} y={205} w={540} h={110} start={OFF} color={third ? C.green : C.violet} size={42}>
        {third ? '2 and 3' : '2 and one odd prime p'}
      </Box>
      <TexRow y={335} x={60} w={540} tex={T`\dfrac{n}{\varphi(n)} = 1`} size={50} start={l(0, 0.1)} />
      <P x={30} y={492} w={440} size={38} align="center" color={C.muted} start={l(0, 0.15)}>
        ratio, for n = 1
      </P>
      <Check x={500} y={330} start={l(0, 0.35)} size={64} />
      <TexRow y={335} x={690} w={540} tex={T`${tc(2, '\\dfrac21')} = 2`} size={50} start={l(0, 0.5)} />
      <Check x={1120} y={330} start={l(0, 0.8)} size={64} />
      <Check x={1730} y={330} start={l(3, 0.8)} size={80} />
      <div style={{ opacity: out2 }}>
        <TexRow y={530} tex={T`${tc(2, '\\dfrac21')} \times \dfrac{p}{p-1} = \dfrac{2p}{p-1}`} size={58} start={l(1, 0.25)} end={l(2, 0.6)} />
        <TexRow y={530} tex={T`${tc(2, '\\dfrac21')} \times \dfrac{p}{p-1} = \dfrac{2\textcolor{#c4c9d6}{p}}{p-1}`} size={58} start={l(2, 0.6)} end={l(3, 0.02)} />
        <NTile cx={640} cy={738} w={190} h={90} size={52} n="p − 1" start={l(2, 0.1)} />
        <NTile cx={850} cy={738} w={120} h={90} size={52} n="p" start={l(2, 0.1)} />
        <P x={440} y={792} w={620} size={40} align="center" color={C.muted} start={l(2, 0.25)}>
          only common factor: 1
        </P>
        <TexRow y={700} x={1000} w={820} tex={T`p-1 \text{ divides } 2`} size={60} color={C.violet} start={l(2, 0.62)} end={l(3, 0.02)} />
      </div>
      <TexRow y={560} x={0} w={640} tex={T`p - 1 = 2`} size={72} start={l(3, 0.1)} />
      <TexRow y={560} x={640} w={640} tex={T`p = 3`} size={72} start={l(3, 0.38)} />
      <TexRow y={545} x={1280} w={640} tex={T`\dfrac{6}{2} = 3`} size={72} start={l(3, 0.62)} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const POW = [2, 4, 8, 16, 32, 64];
  const KS = [1, 2, 3, 4, 6, 8, 9, 12, 16];
  const pStart = (i: number) => l(2, [0.15, 0.26, 0.38, 0.48, 0.62, 0.74][i]);
  const mStart = (i: number) => l(4, [0.01, 0.09, 0.18, 0.28, 0.39, 0.5, 0.61, 0.7, 0.81][i]);
  const cellState = (n: number) => {
    if (n === 1 && f >= l(1, 0.2)) return C.green;
    const pi = POW.indexOf(n);
    if (pi >= 0 && f >= pStart(pi)) return C.violet;
    const mi = KS.indexOf(n / 6);
    if (n % 6 === 0 && mi >= 0 && f >= mStart(mi)) return ORANGE;
    return null;
  };
  return (
    <>
      {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
        const c = cellState(n);
        const x = 120 + ((n - 1) % 10) * 66;
        const y = 130 + Math.floor((n - 1) / 10) * 66;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 62, height: 62, boxSizing: 'border-box', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, background: c ?? C.card, color: c ? '#fff' : C.muted, border: `3px solid ${c ?? C.line}` }}>
            {n}
          </div>
        );
      })}
      {/* row headers */}
      <Box x={870} y={120} w={150} h={76} start={l(0, 0.1)} color={C.green} size={48}>
        1
      </Box>
      <Box x={870} y={215} w={220} h={76} start={l(0, 0.4)} color={C.violet} size={48}>
        twos
      </Box>
      <Box x={870} y={395} w={440} h={76} start={l(0, 0.7)} color={ORANGE} size={48}>
        twos and threes
      </Box>
      {/* row 1 */}
      <TexRow y={112} x={1060} w={560} tex={T`\varphi(1) = 1`} size={64} start={l(1, 0.4)} />
      <Box x={1700} y={120} w={110} h={70} start={l(1, 0.7)} color={C.green} bg={GREENBG} size={48}>
        1
      </Box>
      {/* row 2 */}
      {POW.map((n, i) => (
        <Box key={n} x={1120 + i * 118} y={215} w={104} h={76} start={pStart(i)} color={C.violet} size={48}>
          {n}
        </Box>
      ))}
      <Box x={1700} y={305} w={110} h={70} start={l(2, 0.95)} color={C.green} bg={GREENBG} size={48}>
        6
      </Box>
      {/* row 3 */}
      <TexRow y={390} x={1330} w={330} tex={T`n = 6 \times k`} size={60} start={l(3, 0.1)} />
      <TexRow y={485} x={860} w={500} tex={T`6 \times 16 = 96`} size={50} color={DKGREEN} start={l(3, 0.3)} />
      <TexRow y={485} x={1360} w={500} tex={T`6 \times 17 = 102`} size={50} color={C.red} start={l(3, 0.45)} />
      {KS.map((k, i) => (
        <div key={k}>
          <Box x={870 + i * 110} y={570} w={100} h={70} start={l(3, 0.55 + i * 0.04)} color={C.line} size={48}>
            {k}
          </Box>
          <Box x={870 + i * 110} y={665} w={100} h={70} start={mStart(i)} color={ORANGE} size={48}>
            {6 * k}
          </Box>
        </div>
      ))}
      <P x={870} y={530} w={300} size={36} color={C.muted} start={l(3, 0.55)}>
        k
      </P>
      <Box x={1700} y={395} w={110} h={70} start={l(4, 0.95)} color={C.green} bg={GREENBG} size={48}>
        9
      </Box>
      {/* L5 sum */}
      <div style={{ position: 'absolute', left: 860, top: 810, width: 1000, textAlign: 'center' }} />
      <TexRow y={755} x={1090} w={500} tex={T`1 + 6 + 9`} size={72} start={l(5, 0.1)} />
      <TexRow y={755} x={1600} w={300} tex={T`= 16`} size={72} color={DKGREEN} start={l(5, 0.64)} />
      <Box x={900} y={752} w={150} h={84} start={l(5, 0.92)} color={C.green} bg={GREENBG} size={58}>
        B
      </Box>
      <Sequence from={at(scene, 5, 1) - 3} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const X = (r: number) => 300 + 330 * (r - 1);
  const LY = 700;
  const rowOut = 1 - ease(f, l(2, 0.02), 10);
  const lineIn = ease(f, l(2, 0.05), 12) * (1 - ease(f, l(6, 0.45), 10));
  const GOOD = [1, 5, 7, 11];
  const top = (i: number) => (i >= 2 && i <= 6 ? 1 : 0);
  void top;
  const arc = (a: number, b: number, c: number, color: string, st: number) => {
    const x1 = 245 + (a - 1) * 130;
    const x2 = 245 + (b - 1) * 130;
    const p = ease(f, st, 18);
    const len = 1400;
    return <path d={`M ${x1} 205 Q ${(x1 + x2) / 2} ${c} ${x2} 205`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
  };
  return (
    <>
      <div style={{ opacity: rowOut }}>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
          <NTile key={n} cx={245 + (n - 1) * 130} cy={260} w={110} h={100} size={50} n={n} green={GOOD.includes(n) ? l(0, 0.05) : undefined} grey={GOOD.includes(n) ? undefined : l(0, 0.05)} ring={n === 6 && f >= l(1, 0.1) ? C.amber : undefined} start={OFF} />
        ))}
        <Stage>{arc(1, 11, 70, DKGREEN, l(0, 0.2))}{arc(5, 7, 120, DKGREEN, l(0, 0.45))}</Stage>
        <TexRow y={380} x={100} w={800} tex={T`1 + 11 = 12`} size={72} color={DKGREEN} start={l(0, 0.3)} end={l(1, 0.02)} />
        <TexRow y={380} x={1000} w={800} tex={T`5 + 7 = 12`} size={72} color={DKGREEN} start={l(0, 0.5)} end={l(1, 0.02)} />
        <TexRow y={520} tex={T`\text{a common factor of } n \text{ and } n-k \text{ also divides } k`} size={52} color={C.muted} start={l(0, 0.78)} end={l(1, 0.02)} />
        <P x={445} y={330} w={900} size={46} align="center" color={ORANGE} start={l(1, 0.1)}>
          own partner? 6 shares 6 with 12
        </P>
        <TexRow y={415} tex={T`\dfrac n2 \text{ shares } \dfrac n2 \text{ with } n`} size={64} start={l(1, 0.3)} />
        <TexRow y={600} tex={T`\varphi(n) \text{ is even, so } n \text{ is even}`} size={60} color={C.violet} start={l(1, 0.58)} />
        <TexRow y={725} tex={T`n = 1 \text{ and } n = 2 \text{ work: } \varphi = 1`} size={50} color={C.muted} start={l(1, 0.8)} />
      </div>
      {/* number line */}
      <div style={{ opacity: lineIn }}>
        <div style={{ position: 'absolute', left: X(1), top: LY - 4, width: X(5) - X(1), height: 8, borderRadius: 4, background: C.ink }} />
        {[1, 2, 3, 4, 5].map((r) => (
          <div key={r}>
            <div style={{ position: 'absolute', left: X(r) - 3, top: LY - 18, width: 6, height: 36, background: C.ink }} />
            <div style={{ position: 'absolute', left: X(r) - 40, top: LY + 24, width: 80, textAlign: 'center', fontSize: 50, fontWeight: 900 }}>{r}</div>
          </div>
        ))}
        <P x={60} y={LY - 30} w={230} size={40} align="right" color={C.muted} start={OFF}>
          ratio
        </P>
        {/* wall at 2 */}
        <div style={{ position: 'absolute', left: X(1), top: LY - 70, width: X(2) - X(1), height: 52, background: REDBG, opacity: ease(f, l(2, 0.4), 12) }} />
        <div style={{ position: 'absolute', left: X(2) - 5, top: LY - 100, width: 10, height: 100, background: C.red, borderRadius: 5, opacity: ease(f, l(2, 0.4), 12) }} />
        {/* wall at 3.75 */}
        <div style={{ position: 'absolute', left: X(3.75), top: LY - 70, width: X(5) - X(3.75), height: 52, background: REDBG, opacity: ease(f, l(4, 0.55), 12) }} />
        <div style={{ position: 'absolute', left: X(3.75) - 5, top: LY - 100, width: 10, height: 100, background: C.red, borderRadius: 5, opacity: ease(f, l(4, 0.55), 12) }} />
        <TexRow y={LY - 275} x={X(3.75) - 100} w={200} tex={T`\dfrac{15}{4}`} size={60} color={C.red} start={l(4, 0.55)} end={l(6, 0.02)} />
        {[2, 3].map((r, i) => (
          <div key={r} style={{ position: 'absolute', left: X(r) - 30, top: LY - 30, width: 60, height: 60, borderRadius: 30, background: C.green, border: '6px solid #fff', boxShadow: '0 0 22px rgba(33,196,93,0.7)', transform: `scale(${pop(f, l(5, 0.1 + i * 0.3))})` }} />
        ))}
      </div>
      <TexRow y={190} tex={T`\dfrac{n}{\varphi(n)} \ge 2`} size={84} start={l(2, 0.3)} end={l(3, 0.02)} />
      <P x={1250} y={215} w={400} size={42} color={C.muted} start={l(2, 0.4)} end={l(3, 0.02)}>
        ratio
      </P>
      <TexRow y={200} tex={T`2 \times 3 \times 5 \times 7 = 210 > 100`} size={74} start={l(3, 0.3)} end={l(4, 0.02)} />
      <P x={0} y={330} w={1920} size={52} align="center" color={C.violet} start={l(3, 0.72)} end={l(4, 0.02)}>
        so n has at most three primes
      </P>
      <TexRow y={190} tex={T`${tc(2, '\\dfrac21')} \times ${tc(3, '\\dfrac32')} \times ${tc(5, '\\dfrac54')} = \dfrac{15}{4} < 4`} size={78} start={l(4, 0.1)} end={l(5, 0.02)} />
      <TexRow y={200} x={60} w={900} tex={T`2 = ${tc(2, '\\dfrac21')}`} size={80} start={l(5, 0.45)} end={l(6, 0.02)} />
      <TexRow y={200} x={960} w={900} tex={T`3 = ${tc(2, '\\dfrac21')} \times ${tc(3, '\\dfrac32')}`} size={80} start={l(5, 0.7)} end={l(6, 0.02)} />
      <TexRow y={140} tex={T`${tc(3, '\\dfrac32')} \text{ from the prime } 3 \text{ alone}`} size={72} start={l(6, 0.05)} end={l(7, 0.02)} />
      <TexRow y={305} tex={T`\text{3 with another prime: more than } \dfrac32`} size={50} color={C.muted} start={l(6, 0.28)} end={l(7, 0.02)} />
      <TexRow y={450} tex={T`\dfrac54 \times \dfrac76 = \dfrac{35}{24} < \dfrac{36}{24} = \dfrac32`} size={64} start={l(6, 0.5)} end={l(7, 0.02)} />
      {[
        ['1', 'n = 1', 300],
        ['6', 'only twos', 760],
        ['9', 'twos and threes', 1220],
      ].map(([v, lab, x], i) => (
        <div key={v}>
          <Box x={(x as number) - 60} y={210} w={200} h={110} start={l(7, 0.05 + i * 0.12)} color={C.green} bg={GREENBG} size={64}>
            {v}
          </Box>
          <P x={(x as number) - 160} y={335} w={400} size={40} align="center" color={C.muted} start={l(7, 0.1 + i * 0.12)}>
            {lab}
          </P>
        </div>
      ))}
      <TexRow y={215} x={1560} w={300} tex={T`= 16`} size={76} color={DKGREEN} start={l(7, 0.5)} />
      <Check x={1560} y={320} start={l(7, 0.55)} size={70} />
      <Box x={310} y={500} w={1300} h={170} start={l(7, 0.65)} color={C.violet} size={54}>
        a limit on n <span style={{ color: C.muted }}>→</span> few ratios are possible
      </Box>
    </>
  );
};

const TRow: React.FC<{ y: number; h: number; label: string; start: number; children: React.ReactNode }> = ({ y, h, label, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1580, height: h, boxSizing: 'border-box', background: REDBG, border: `6px solid ${C.red}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 36, padding: '0 30px', opacity: p, transform: `translateY(${(1 - p) * 22}px)` }}>
      <div style={{ width: 240, fontSize: 52, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center' }}>{children}</div>
    </div>
  );
};
const Chip: React.FC<{ n: React.ReactNode; ring?: boolean; size?: number; w?: number; color?: string }> = ({ n, ring, size = 48, w = 84, color = C.ink }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: w, height: 66, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${ring ? C.red : C.line}`, background: ring ? REDBG : '#fff', fontSize: size, fontWeight: 900, color, padding: '0 10px', boxShadow: ring ? '0 0 18px rgba(239,67,67,0.6)' : undefined }}>{n}</span>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const blink = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <>
      <Box x={1690} y={125} w={150} h={70} start={l(0, 0.05)} color={C.green} bg={GREENBG} size={44}>
        16 ✓
      </Box>
      <TRow y={125} h={140} label="A  15" start={l(0, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={T`6 + 9 = 15`} size={60} />
          <span style={{ opacity: 0.35 + 0.65 * blink }}>
            <Chip n="1" ring />
          </span>
          <span style={{ fontSize: 42, fontWeight: 800, color: C.red }}>
            n = 1 left out: <Tex tex={T`\varphi(1) = 1`} size={50} />
          </span>
        </div>
      </TRow>
      <TRow y={280} h={170} label="C  17" start={l(1, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Chip n="1" ring />
          <span style={{ fontSize: 56, fontWeight: 900 }}>+</span>
          <Chip n="7" />
          <span style={{ fontSize: 56, fontWeight: 900 }}>+</span>
          <Chip n="9" />
          <span style={{ fontSize: 56, fontWeight: 900 }}>= 17</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginRight: 8 }}>7 =</span>
          <Chip n="1" ring w={70} />
          {[2, 4, 8, 16, 32, 64].map((n) => (
            <Chip key={n} n={n} w={n > 9 ? 84 : 70} />
          ))}
          <span style={{ fontSize: 44, fontWeight: 800, color: C.red, marginLeft: 12 }}>1 counted twice</span>
        </div>
      </TRow>
      <TRow y={465} h={170} label="D  20" start={l(2, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex={T`16 + 4 = 20`} size={54} />
          <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>adds {[3, 9, 27, 81].map((n) => <Chip key={n} n={n} w={n > 9 ? 84 : 64} />)}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {[
            [3, 2],
            [9, 6],
            [27, 18],
            [81, 54],
          ].map(([n, v], i) => (
            <span key={n} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: ease(f, l(2, 0.3 + i * 0.12), 10) }}>
              <Tex tex={T`\varphi(${n})=${v}`} size={46} />
              <span style={{ fontSize: 44, fontWeight: 900, color: C.red }}>✗</span>
            </span>
          ))}
        </div>
      </TRow>
      <TRow y={650} h={190} label="E  25" start={l(3, 0.05)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex={T`16 + 9 = 25`} size={54} />
          <Tex tex={T`\varphi(10) = 4:\ 10 \div 4 \text{ is not whole}`} size={46} color={C.red} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {[10, 20, 30, 40, 50, 60, 80, 90, 100].map((n) => (
            <Chip key={n} n={n} w={n === 100 ? 110 : 80} size={48} color={C.red} />
          ))}
        </div>
      </TRow>
    </>
  );
};

const Variant: SceneComponent = () => (
  <div style={{ position: 'absolute', left: 130, top: 230, width: 1660, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.line}`, borderRadius: 32, padding: '40px 50px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
    <div style={{ fontSize: 44, fontWeight: 800, color: C.violet }}>Your turn</div>
    <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.45, marginTop: 20 }}>
      For how many integers n with <Tex tex={T`101\le n\le200`} size={66} /> does <Tex tex={T`\varphi(n)`} size={66} /> divide n?
    </div>
  </div>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 70, top: 230, width: 1240, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.line}`, borderRadius: 32, padding: '34px 44px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.violet }}>Your turn</div>
      <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.45, marginTop: 14 }}>
        For how many integers n with <Tex tex={T`101\le n\le200`} size={58} /> does <Tex tex={T`\varphi(n)`} size={58} /> divide n?
      </div>
    </div>
    <Countdown scene={scene} seconds={5} x={1580} y={400} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ks = [18, 24, 27, 32];
  const endChime = at(scene, 2, 1);
  return (
    <>
      {[64, 128, 256].map((n, i) => (
        <Box key={n} x={440 + i * 410} y={170} w={260} h={110} start={l(0, 0.15 + i * 0.2)} color={n === 128 ? C.green : C.line} bg={n === 128 ? GREENBG : C.card} size={64}>
          <span style={{ color: n === 128 ? DKGREEN : C.muted }}>{n}</span>
        </Box>
      ))}
      <div style={{ position: 'absolute', left: 830, top: 150, width: 300, height: 150, border: `5px dashed ${C.green}`, borderRadius: 26, opacity: ease(f, l(0, 0.5), 10) }} />
      <P x={680} y={305} w={600} size={44} align="center" color={DKGREEN} start={l(0, 0.55)}>
        only 128 is in 101 to 200
      </P>
      <TexRow y={470} x={20} w={380} tex={T`n = 6 \times k`} size={56} start={l(1, 0.05)} />
      {ks.map((k, i) => (
        <div key={k}>
          <Box x={440 + i * 230} y={430} w={150} h={90} start={l(1, 0.12 + i * 0.15)} color={C.line} size={56}>
            {k}
          </Box>
          <Box x={440 + i * 230} y={560} w={190} h={90} start={l(1, 0.16 + i * 0.15)} color={ORANGE} size={56}>
            {6 * k}
          </Box>
        </div>
      ))}
      {[
        [16, 96],
        [36, 216],
      ].map(([k, n], i) => (
        <div key={k} style={{ opacity: ease(f, l(1, 0.78 + i * 0.08), 10) }}>
          <div style={{ position: 'absolute', left: 1400 + i * 230, top: 440, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{k}</div>
          <div style={{ position: 'absolute', left: 1385 + i * 230, top: 570, width: 170, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, textDecoration: 'line-through', textDecorationColor: C.red, textDecorationThickness: 6 }}>{n}</div>
        </div>
      ))}
      <P x={1330} y={665} w={450} size={40} align="center" color={C.red} start={l(1, 0.85)}>
        just outside
      </P>
      <TexRow y={730} tex={T`1 + 4 = 5`} size={96} color={DKGREEN} start={l(2, 0.5)} />
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexRow y={140} tex={T`\dfrac{n}{\varphi(n)} = \dfrac{p}{p-1} \times \dfrac{q}{q-1} \times \cdots`} size={80} start={l(0, 0.15)} end={l(1, 0.02)} />
      <P x={0} y={330} w={1920} size={46} align="center" color={C.muted} start={l(0, 0.5)} end={l(1, 0.02)}>
        one fraction for each prime of n
      </P>
      <LongBar y={170} start={l(1, 0.02)} litTop={l(1, 0.35)} litBot={[2, 4]} botStart={l(1, 0.6)} />
      <P x={1470} y={200} w={400} size={40} color={C.violet} start={l(1, 0.4)}>
        one 2 on top
      </P>
      <P x={0} y={480} w={1920} size={46} align="center" color={C.violet} start={l(1, 0.65)}>
        a 2 on the bottom for each odd prime
      </P>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-share': Share,
  'sol1-guess': Guess,
  'sol1-flip': Flipper,
  'sol1-twos': Twos,
  'sol1-three': Three,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two number cards with the same crowd of grey dots on each, and a "?".
export const Thumb: React.FC = () => {
  const dots = Array.from({ length: 20 }, (_, i) => [i % 4, Math.floor(i / 4)]);
  const card = (x: number, n: number) => (
    <g key={n}>
      <rect x={x} y={70} width={310} height={470} rx={36} fill="#fff" stroke={C.line} strokeWidth={8} />
      <text x={x + 155} y={190} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={140} textAnchor="middle" dominantBaseline="central">
        {n}
      </text>
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={x + 64 + cx * 62} cy={310 + cy * 46} r={15} fill="#c4c9d6" />
      ))}
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Has', <span key="m" style={{ color: C.red }}>More?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {card(10, 31)}
        {card(360, 90)}
        <circle cx={340} cy={560} r={58} fill={C.violet} stroke="#fff" strokeWidth={8} />
        <text x={340} y={564} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={86} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
