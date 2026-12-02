import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-six-digit-repeat-block';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;

// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 56, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; label: React.ReactNode; size?: number; ring?: string; bg?: string; color?: string; o?: number; start?: number; s?: number; strike?: boolean }> = ({
  x, y, label, size = 52, ring = C.line, bg = C.card, color = C.ink, o = 1, start = 0, s = 1, strike = false,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (0.8 + 0.2 * p)})`, opacity: o * p, background: bg, border: `5px solid ${ring}`, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, textDecoration: strike ? 'line-through' : undefined, textDecorationColor: C.red, textDecorationThickness: 6, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label}
    </div>
  );
};

const Check: React.FC<{ size?: number; color?: string }> = ({ size = 54, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; o?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, o = 1, ring, children, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Pad: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 26, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);

const Hl: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = C.violet, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <span style={{ background: `linear-gradient(${soft(color, '44')}, ${soft(color, '44')})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 8px' }}>
      {children}
    </span>
  );
};

// ---------- decimal tape ----------
type TC = { ch: string; at?: number; pre?: string; bg?: string; ring?: string; color?: string; o?: number };
const GAPX = 6;
const cw = (c: TC, bw: number) => (c.ch === '.' ? Math.round(bw * 0.45) : bw);
const lay = (cells: TC[], bw: number) => {
  let x = 0;
  return cells.map((c) => {
    const l = x;
    const w = cw(c, bw);
    x += w + GAPX;
    return { l, w };
  });
};
const tapeW = (cells: TC[], bw: number) => lay(cells, bw).reduce((m, c) => Math.max(m, c.l + c.w), 0);

const Tape: React.FC<{ x: number; y: number; cells: TC[]; bw?: number; bh?: number; fs?: number }> = ({ x, y, cells, bw = 64, bh = 80, fs = 56 }) => {
  const f = useCurrentFrame();
  const L = lay(cells, bw);
  return (
    <>
      {cells.map((c, i) => {
        const p = c.at === undefined ? 1 : ease(f, c.at, 10);
        const shown = p > 0.01;
        const txt = shown ? c.ch : c.pre;
        if (txt === undefined) return null;
        const isPre = !shown;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x + L[i].l, top: y, width: L[i].w, height: bh, boxSizing: 'border-box',
              borderRadius: 14, background: isPre ? soft(GREY, '22') : c.bg ?? C.card, border: `4px solid ${isPre ? soft(GREY, '66') : c.ring ?? C.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
              color: isPre ? GREY : c.color ?? C.ink, opacity: (c.o ?? 1) * (isPre ? 1 : 0.4 + 0.6 * p), transform: `scale(${isPre ? 1 : 0.85 + 0.15 * p})`,
            }}
          >
            {txt}
          </div>
        );
      })}
    </>
  );
};

/** bracket over (or under) tape cells i0..i1, with a label. */
const Br: React.FC<{ x: number; y: number; cells: TC[]; i0: number; i1: number; color: string; label?: React.ReactNode; start: number; bw?: number; bh?: number; below?: boolean; size?: number; o?: number; strike?: boolean }> = ({
  x, y, cells, i0, i1, color, label, start, bw = 64, bh = 80, below = false, size = 48, o = 1, strike = false,
}) => {
  const f = useCurrentFrame();
  const L = lay(cells, bw);
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  const left = x + L[i0].l - 4;
  const w = L[i1].l + L[i1].w - L[i0].l + 8;
  const top = below ? y + bh + 8 : y - 30;
  return (
    <div style={{ position: 'absolute', left, top, width: w * p, height: 22, boxSizing: 'border-box', borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, [below ? 'borderBottom' : 'borderTop']: `7px solid ${color}`, opacity: o * p, overflow: 'visible' } as React.CSSProperties}>
      {label && (
        <div style={{ position: 'absolute', left: -200, width: w + 400, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, [below ? 'top' : 'bottom']: 34, opacity: ease(f, start + 8, 10), textDecoration: strike ? 'line-through' : undefined } as React.CSSProperties}>
          {label}
        </div>
      )}
    </div>
  );
};

const digits = (s: string, a: number, step: number, colorFn?: (i: number) => Partial<TC>): TC[] =>
  s.split('').map((ch, i) => ({ ch, at: a + i * step, ...(colorFn ? colorFn(i) : {}) }));

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; lim?: string; len?: string; h1?: number; h2?: number }> = ({ x, y, w, size = 52, start = 0, lim = '50', len = '6', h1, h2 }) => {
  const nl = <Tex tex={`n \\le ${lim}`} size={size} />;
  const blk = (
    <>
      shortest repeating block of exactly {len} digits
    </>
  );
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.38 }}>
        For how many positive integers {h1 === undefined ? nl : <Hl start={h1}>{nl}</Hl>} does the decimal for <Tex tex={T`\dfrac{1}{n}`} size={size} /> have a{' '}
        {h2 === undefined ? blk : <Hl start={h2} color={C.primary}>{blk}</Hl>}?
      </div>
    </Card>
  );
};

const CHOICES = ['4', '5', '7', '9', '11'];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, lit, size = 64, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.5 ? C.violet : C.line}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 16, opacity: 0.4 + 0.6 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{tx}</span>
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// intro
// =====================================================================
const D7: TC[] = [{ ch: '0' }, { ch: '.' }];
const mkTape = (s: string, a: number, step: number, unknown = 6): TC[] => [
  { ch: '0' },
  { ch: '.' },
  ...s.split('').map((ch, i) => ({ ch, at: i < unknown ? a + i * step : a + 6 * step, pre: i < unknown ? '?' : undefined, o: i < unknown ? 1 : 0.35 })),
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c7 = mkTape('142857142', l(0, 0.1), 6);
  const c13 = mkTape('076923076', l(0, 0.12), 6);
  const stamp = pop(f, l(0, 0.8));
  const q = 1 - ease(f, l(0, 0.78), 8);
  void D7;
  const x7 = 560 - tapeW(c7, 64) / 2;
  const x13 = 1360 - tapeW(c13, 64) / 2;
  return (
    <>
      <TexA x={560} y={115} w={400} align="center" tex={T`\dfrac{1}{7}`} size={130} />
      <TexA x={1360} y={115} w={400} align="center" tex={T`\dfrac{1}{13}`} size={130} />
      <Txt x={960} y={170} w={200} align="center" size={130} weight={900} color={C.muted} o={q}>?</Txt>
      <Tape x={x7} y={540} cells={c7} />
      <Tape x={x13} y={540} cells={c13} />
      <Br x={x7} y={540} cells={c7} i0={2} i1={7} color={C.primary} label="6 digits" start={l(0, 0.55)} />
      <Br x={x13} y={540} cells={c13} i0={2} i1={7} color={C.primary} label="6 digits" start={l(0, 0.58)} />
      {stamp > 0.01 && (
        <div style={{ position: 'absolute', left: 960 - 190, top: 200, width: 380, textAlign: 'center', transform: `rotate(-8deg) scale(${stamp})`, border: `10px solid ${C.violet}`, borderRadius: 28, padding: '4px 0', fontSize: 120, fontWeight: 900, color: C.violet, background: C.card, boxShadow: '0 12px 40px rgba(123,97,255,0.25)' }}>
          TIE
        </div>
      )}
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={150} w={1400} start={at(scene, 0, 0.05)} h1={at(scene, 1, 0.55)} h2={at(scene, 2, 0.1)} />
    <ChoiceRow x={470} y={640} lit={(i) => (i < 3 ? at(scene, 3, 0.02 + i * 0.3) : at(scene, 4, 0.05 + (i - 3) * 0.4))} />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const cells: TC[] = [{ ch: '0' }, { ch: '.' }, ...digits('33333333', l(0, 0.55), 5)];
  const x0 = 520;
  return (
    <>
      <TexA x={160} y={225} tex={T`\dfrac{1}{3} =`} size={90} start={l(0, 0.35)} />
      <Tape x={x0} y={250} cells={cells} />
      <Txt x={x0 + tapeW(cells, 64) + 12} y={262} size={72} color={C.muted} start={l(0, 0.85)}>…</Txt>
      <Br x={x0} y={250} cells={cells} i0={2} i1={3} color={GREY} label="33 also repeats" start={l(1, 0.05)} strike />
      <Br x={x0} y={250} cells={cells} i0={2} i1={2} color={C.green} below label="shortest block: 1 digit" start={l(1, 0.4)} />
      <Card x={160} y={560} w={1600} start={l(2, 0.05)} ring={C.violet} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={T`n = 1, 2, \ldots, 50 \quad \text{shortest block of } \dfrac{1}{n} = 6 \text{ digits}`} size={56} />
      </Card>
    </>
  );
};

// =====================================================================
// pause 1
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1140} size={46} start={0} />
    <div style={{ position: 'absolute', left: 90, top: 560, width: 1140, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((tx, i) => (
        <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: 60, fontWeight: 900 }}>{tx}</span>
        </div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1540} y={540} tick={TICK} />
  </>
);

// =====================================================================
// sol1-strip
// =====================================================================
const Sol1Strip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = fadeTo(f, l(5, 0), 0, 14);
  const ca: TC[] = [{ ch: '0', at: l(0, 0.45) }, { ch: '.', at: l(0, 0.45) }, ...digits('142857142', l(0, 0.5), 7).map((c, i) => ({ ...c, o: i >= 6 ? 0.35 : 1 }))];
  const cb: TC[] = [{ ch: '0', at: l(3, 0.05) }, { ch: '.', at: l(3, 0.05) }, ...digits('0714285714', l(3, 0.1), 5).map((c, i) => (i === 0 ? { ...c, bg: soft(GREY, '33'), color: GREY } : { ...c, o: i >= 7 ? 0.35 : 1 }))];
  const ex = [[14, 0.12], [28, 0.42], [35, 0.72]] as const;
  let cur = 0;
  ex.forEach(([, t], k) => {
    if (f >= l(5, t)) cur = k;
  });
  const m = ease(f, l(5, 0.04), 14);
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={130} y={172} tex={T`\dfrac{1}{7} =`} size={80} start={l(0, 0.3)} />
        <Tape x={410} y={200} cells={ca} />
        <Br x={410} y={200} cells={ca} i0={2} i1={7} color={C.primary} label="6 digits" start={l(1, 0.15)} />
        <Chip x={1530} y={240} label="n = 7 ✓" size={56} ring={C.green} color={C.green} start={l(1, 0.5)} />
        <TexA x={250} y={385} tex={T`\dfrac{1}{14} = \dfrac{1}{7} \div 2`} size={60} start={l(2, 0.35)} />
        <TexA x={130} y={622} tex={T`\dfrac{1}{14} =`} size={80} start={l(3, 0.05)} />
        <Tape x={410} y={650} cells={cb} />
        <Br x={410} y={650} cells={cb} i0={3} i1={8} color={C.primary} label="still 6 digits" start={l(3, 0.6)} />
        <Br x={410} y={650} cells={cb} i0={2} i1={2} color={GREY} below label="delay" start={l(3, 0.3)} />
        <Card x={1000} y={410} w={800} start={l(4, 0.15)} ring={C.violet} style={{ textAlign: 'center' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>2s and 5s: <span style={{ color: C.violet }}>delay only</span></span>
        </Card>
      </div>
      {m > 0 && (
        <div style={{ opacity: m }}>
          <Chip x={460} y={420} label={ex[cur][0]} size={90} ring={C.violet} start={l(5, 0.04)} />
          <Svg>
            <defs>
              <marker id="ah1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={C.muted} /></marker>
            </defs>
            <line x1={580} y1={420} x2={720} y2={420} stroke={C.muted} strokeWidth={8} markerEnd="url(#ah1)" />
            <line x1={1190} y1={420} x2={1320} y2={420} stroke={C.muted} strokeWidth={8} markerEnd="url(#ah1)" />
          </Svg>
          <div style={{ position: 'absolute', left: 740, top: 360, width: 440, textAlign: 'center', background: C.card, border: `5px solid ${C.line}`, borderRadius: 30, padding: '10px 0', fontSize: 62, fontWeight: 900 }}>÷ 2 &nbsp; ÷ 5</div>
          <div style={{ position: 'absolute', left: 1340, top: 320, width: 200, height: 200, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(123,97,255,0.3)' }}>7</div>
          <div style={{ position: 'absolute', left: 1340, top: 540, width: 200, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.violet }}>core</div>
        </div>
      )}
    </>
  );
};

// =====================================================================
// sol1-nines
// =====================================================================
const Sol1Nines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = fadeTo(f, l(3, 0), 0, 12);
  const line = (x1: number, y1: number, x2: number, y2: number, s: number) => {
    const p = ease(f, s, 14);
    if (p <= 0) return null;
    return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />;
  };
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={960} y={150} w={1700} align="center" tex={T`0.\overline{abcdef} = \dfrac{abcdef}{999999}`} size={72} start={l(0, 0.3)} />
        <TexA x={960} y={360} w={1700} align="center" tex={T`\dfrac{1}{\text{core}} = \dfrac{\text{block}}{999999}`} size={72} start={l(1, 0.3)} />
        <TexA x={960} y={590} w={1700} align="center" tex={T`\text{core} \times \text{block} = 999999`} size={72} start={l(2, 0.3)} />
        <Chip x={960} y={770} label="core divides 999999" size={56} ring={C.green} color={C.green} start={l(2, 0.75)} />
      </div>
      <Chip x={420} y={215} label="core divides 999999" size={48} ring={C.green} color={C.green} start={l(3, 0.05)} />
      <Svg>
        {line(930, 250, 600, 380, l(3, 0.45))}
        {line(990, 250, 1320, 380, l(3, 0.55))}
        {line(560, 480, 400, 580, l(4, 0.3))}
        {line(620, 480, 720, 580, l(4, 0.4))}
        {line(1330, 480, 1160, 580, l(5, 0.25))}
        {line(1360, 480, 1360, 580, l(5, 0.35))}
        {line(1390, 480, 1560, 580, l(5, 0.45))}
      </Svg>
      <Chip x={960} y={200} label="999999" size={80} ring={C.violet} start={l(3, 0.05)} />
      <Chip x={560} y={430} label="999" size={68} start={l(3, 0.45)} />
      <Chip x={1360} y={430} label="1001" size={68} start={l(3, 0.6)} />
      <Chip x={400} y={640} label="27" size={64} ring={C.primary} start={l(4, 0.3)} />
      <Chip x={720} y={640} label="37" size={64} ring={C.primary} start={l(4, 0.45)} />
      <Chip x={1160} y={640} label="7" size={64} ring={C.primary} start={l(5, 0.25)} />
      <Chip x={1360} y={640} label="11" size={64} ring={C.primary} start={l(5, 0.4)} />
      <Chip x={1560} y={640} label="13" size={64} ring={C.primary} start={l(5, 0.55)} />
    </>
  );
};

// =====================================================================
// sol1-list
// =====================================================================
const DIV = [1, 3, 7, 9, 11, 13, 21, 27, 33, 37, 39];
const SURV = [7, 13, 21, 39];
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const strikeAt: Record<number, number> = {
    1: l(4, 0.5), 3: l(4, 0.6), 9: l(4, 0.7), 11: l(4, 0.8), 33: l(4, 0.9), 27: l(5, 0.55), 37: l(5, 0.82),
  };
  // keys above are values; map
  const appear = (i: number) => (i < 6 ? l(0, 0.04 + i * 0.15) : l(1, 0.02 + (i - 6) * 0.17));
  const slide = ease(f, l(6, 0.05), 24);
  const lower = fadeTo(f, l(6, 0), 0, 12);
  const sx = [540, 820, 1100, 1380];
  return (
    <>
      <Txt x={960} y={86} w={700} align="center" size={48} color={C.muted} start={2}>divisors of 999999, up to 50</Txt>
      {DIV.map((d, i) => {
        const si = SURV.indexOf(d);
        const baseX = 150 + i * 162;
        const surv = si >= 0;
        const x = surv ? baseX + (sx[si] - baseX) * slide : baseX;
        const y = surv ? 190 + (420 - 190) * slide : 190;
        const st = strikeAt[d] !== undefined ? ease(f, strikeAt[d], 10) : 0;
        const glow = surv ? ease(f, l(6, 0.02), 14) : 0;
        return (
          <Chip
            key={d}
            x={x}
            y={y}
            label={d}
            size={56}
            start={appear(i)}
            ring={st > 0.5 ? C.red : glow > 0.5 ? C.primary : C.line}
            bg={glow > 0.5 ? soft(C.primary, '22') : C.card}
            strike={st > 0.5}
            o={st > 0.5 ? 0.35 : surv ? 1 : 1 - 0.8 * ease(f, l(6, 0.05), 14)}
            s={1 + 0.3 * glow * (surv ? 1 : 0)}
          />
        );
      })}
      <div style={{ opacity: lower }}>
        {[
          [1, 6],
          [2, 3],
          [3, 2],
        ].map(([g, n], b) => {
          const bx = 160 + b * 560;
          const blocks = 6 / g;
          return (
            <div key={b}>
              {range(blocks).map((k) => (
                <Abs key={k} x={bx + k * (g * 52 + 4)} y={300} start={l(2, 0.2 + b * 0.18 + k * 0.03)}>
                  <div style={{ width: g * 52 - 4, height: 64, boxSizing: 'border-box', borderRadius: 14, background: k % 2 ? soft(C.violet, '33') : soft(C.primary, '33'), border: `4px solid ${k % 2 ? C.violet : C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{g}</div>
                </Abs>
              ))}
              <TexA x={bx + 150} y={400} w={420} align="center" tex={[T`1 \text{ digit} \to 9`, T`2 \text{ digits} \to 99`, T`3 \text{ digits} \to 999`][b]} size={52} start={l(3, 0.45 + b * 0.18)} />
              <Txt x={bx} y={236} size={0} start={0}>{n}</Txt>
            </div>
          );
        })}
        <TexA x={960} y={530} w={1000} align="center" tex={T`99 = 9 \times 11`} size={68} start={l(4, 0.05)} o={1 - ease(f, l(5, 0), 10)} />
        <TexA x={960} y={530} w={1000} align="center" tex={T`999 = 27 \times 37`} size={68} start={l(5, 0.05)} />
      </div>
      <Txt x={960} y={560} w={1400} align="center" size={72} weight={900} color={C.green} start={l(6, 0.35)}>4 cores survive</Txt>
    </>
  );
};

// =====================================================================
// sol1-back
// =====================================================================
const COLX = [360, 760, 1160, 1560];
const Sol1Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = fadeTo(f, l(4, 0), 0, 14);
  const item = (c: number, k: number, label: React.ReactNode, start: number, bad = false) => (
    <Chip key={`${c}-${k}`} x={COLX[c]} y={340 + k * 95} label={label} size={bad ? 48 : 56} ring={bad ? C.red : C.line} color={bad ? C.red : C.ink} start={start} o={bad ? 0.8 : 1} strike={false} />
  );
  const badge = (c: number, n: number, start: number) => (
    <Abs key={`b${c}`} x={COLX[c] + 70} y={165} start={start}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    </Abs>
  );
  const sumP = ease(f, l(4, 0.5), 8);
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={960} y={62} w={900} align="center" tex={T`\times 2,\ \times 4,\ \times 5 \ \ldots \ \text{up to } 50`} size={52} start={l(0, 0.2)} />
        {[7, 13, 21, 39].map((v, c) => (
          <Abs key={v} x={COLX[c] - 55} y={145} start={l(0, 0.35 + c * 0.12)}>
            <div style={{ width: 110, height: 110, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          </Abs>
        ))}
        {[7, 14, 28, 35].map((v, k) => item(0, k, v, l(1, 0.1 + k * 0.17)))}
        {item(0, 4, '56, 70 > 50', l(1, 0.88), true)}
        {badge(0, 4, l(1, 0.8))}
        {[13, 26].map((v, k) => item(1, k, v, l(2, 0.05 + k * 0.1)))}
        {item(1, 2, '52 > 50', l(2, 0.36), true)}
        {badge(1, 2, l(2, 0.3))}
        {[21, 42].map((v, k) => item(2, k, v, l(2, 0.5 + k * 0.1)))}
        {item(2, 2, '84 > 50', l(2, 0.82), true)}
        {badge(2, 2, l(2, 0.76))}
        {item(3, 0, 39, l(3, 0.08))}
        {badge(3, 1, l(3, 0.18))}
        {item(3, 1, '78 > 50', l(3, 0.5), true)}
      </div>
      <Abs x={960} y={290} w={1600} align="center" start={l(4, 0.3)}>
        <Tex tex={T`4 + 2 + 2 + 1 = ${sumP > 0.5 ? col(C.green, '9') : '\;'}`} size={110} />
      </Abs>
      <Answer9 start={l(4, 0.82)} chime={l(4, 0.97)} />
    </>
  );
};

const Answer9: React.FC<{ start: number; chime: number }> = ({ start, chime }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={chime} />
      {s > 0 && (
        <>
          <div style={{ position: 'absolute', left: 560, top: 490, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>9</div>
          <div style={{ position: 'absolute', left: 860, top: 545, fontSize: 110, fontWeight: 900, color: C.green, whiteSpace: 'nowrap', opacity: Math.min(1, s) }}>choice D</div>
        </>
      )}
    </>
  );
};

// =====================================================================
// sol2
// =====================================================================
const REM = [1, 3, 2, 6, 4, 5];
const DIG = [1, 4, 2, 8, 5, 7];
const DIVR = [10, 30, 20, 60, 40, 50];
const CX = 520;
const CY = 480;
const RR = 230;
const NR = 54;
const npos = (k: number) => {
  const a = ((-90 + 60 * k) * Math.PI) / 180;
  return [CX + RR * Math.cos(a), CY + RR * Math.sin(a)] as const;
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const clock = fadeTo(f, l(5, 0), 0, 14);
  const stepT = [l(2, 0.12), l(2, 0.45), l(2, 0.78), l(3, 0.08), l(3, 0.42), l(3, 0.76)];
  const closed = ease(f, l(4, 0.1), 12);
  const shown = stepT.filter((s) => f >= s).length;
  const dstr = DIG.slice(0, shown).join('');
  return (
    <>
      <div style={{ opacity: clock }}>
        <Svg>
          <defs>
            <marker id="ah2" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill={C.violet} /></marker>
            <marker id="ah3" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill={C.green} /></marker>
          </defs>
          {range(6).map((k) => {
            const [x1, y1] = npos(k);
            const [x2, y2] = npos((k + 1) % 6);
            const d = Math.hypot(x2 - x1, y2 - y1);
            const ux = (x2 - x1) / d;
            const uy = (y2 - y1) / d;
            const p = ease(f, stepT[k], 14);
            if (p <= 0) return null;
            const sx = x1 + ux * (NR + 4);
            const sy = y1 + uy * (NR + 4);
            const ex = x2 - ux * (NR + 10);
            const ey = y2 - uy * (NR + 10);
            const closedCol = closed > 0.5;
            return <line key={k} x1={sx} y1={sy} x2={sx + (ex - sx) * p} y2={sy + (ey - sy) * p} stroke={closedCol ? C.green : C.violet} strokeWidth={8} strokeLinecap="round" markerEnd={p > 0.95 ? (closedCol ? 'url(#ah3)' : 'url(#ah2)') : undefined} />;
          })}
        </Svg>
        {REM.map((r, k) => {
          const [x, y] = npos(k);
          const p = ease(f, l(1, 0.1 + k * 0.1), 12);
          if (p <= 0) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: x - NR, top: y - NR, width: NR * 2, height: NR * 2, borderRadius: '50%', boxSizing: 'border-box', background: k === 0 ? soft(C.violet, '33') : C.card, border: `6px solid ${closed > 0.5 ? C.green : C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
              {r}
            </div>
          );
        })}
        <Txt x={CX} y={CY - 70} w={340} align="center" size={46} color={C.muted} start={l(0, 0.4)} o={(1 - closed) * (1 - ease(f, l(2, 0), 10))}>remainder clock</Txt>
        <Txt x={CX} y={CY - 80} w={340} align="center" size={64} color={C.green} start={l(4, 0.35)} o={closed}>6 steps</Txt>
        <Txt x={CX} y={CY + 5} w={340} align="center" size={52} color={C.green} start={l(4, 0.5)} o={closed}>block = 6</Txt>
        <TexA x={980} y={120} tex={T`\dfrac{1}{7} = 0.${dstr}`} size={80} start={l(1, 0.4)} />
        {DIVR.map((d, k) => (
          <TexA key={k} x={980} y={335 + k * 76} tex={T`${d} \div 7 = ${DIG[k]} \text{ rem } ${REM[(k + 1) % 6]}`} size={52} start={stepT[k]} />
        ))}
      </div>
      <TexA x={170} y={150} tex={T`7:\; 1 \to 3 \to 2 \to 6 \to 4 \to 5 \to 1`} size={58} start={l(5, 0.02)} />
      <Chip x={1560} y={190} label="6 steps" size={48} ring={C.green} color={C.green} start={l(5, 0.04)} />
      <TexA x={170} y={320} tex={T`13:\; 1 \to 10 \to 9 \to 12 \to 3 \to 4 \to 1`} size={58} start={l(5, 0.12)} />
      <Chip x={1560} y={360} label="6 steps" size={48} ring={C.green} color={C.green} start={l(5, 0.85)} />
      <TexA x={170} y={490} tex={T`21:\; 1 \to 10 \to 16 \to 13 \to 4 \to 19 \to 1`} size={58} start={l(6, 0.05)} />
      <Chip x={1560} y={530} label="6 steps" size={48} ring={C.green} color={C.green} start={l(6, 0.85)} />
      <Card x={80} y={650} w={860} start={l(7, 0.1)} ring={C.violet} style={{ textAlign: 'center', padding: '18px 20px' }}>
        <span style={{ fontSize: 46, fontWeight: 900 }}>remainder clock: <span style={{ color: C.violet }}>check one core</span></span>
      </Card>
      <Card x={980} y={650} w={860} start={l(7, 0.55)} ring={C.primary} style={{ textAlign: 'center', padding: '18px 20px' }}>
        <span style={{ fontSize: 46, fontWeight: 900 }}>nines test: <span style={{ color: C.primary }}>find them all</span></span>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; h: number; w?: number; letter: string; start: number; children: React.ReactNode }> = ({ x, y, h, w = 900, letter, start, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} ring={C.red} style={{ padding: '18px 24px 18px 124px' }}>
    <div style={{ position: 'absolute', left: 26, top: 22, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e1: TC[] = [{ ch: '0', at: l(6, 0.38) }, { ch: '.', at: l(6, 0.38) }, ...digits('027027', l(6, 0.4), 5)];
  const e2: TC[] = [{ ch: '0', at: l(7, 0.38) }, { ch: '.', at: l(7, 0.38) }, ...digits('037037', l(7, 0.4), 5)];
  return (
    <>
      <Chip x={960} y={72} label="D 9 ✓" size={48} ring={C.green} color={C.green} start={4} o={0.9} />
      <div style={{ opacity: fadeTo(f, l(4, 0), 0, 10) }}>
      <TrapCard x={60} y={125} h={310} letter="C" start={l(0, 0.05)}>
        <Pad gap={0} style={{ alignItems: 'baseline' }}>
          <Tex tex={T`7,\ 14,\ 21,\ 28,\ 35,\ 42,\ `} size={50} />
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex="49" size={50} color={ease(f, l(1, 0.12), 8) > 0.5 ? C.red : undefined} />
            {ease(f, l(1, 0.12), 8) > 0.01 && <span style={{ position: 'absolute', left: 0, top: 24, width: `${ease(f, l(1, 0.12), 8) * 100}%`, height: 7, background: C.red, borderRadius: 4 }} />}
          </span>
        </Pad>
        <Pad gap={24} style={{ marginTop: 8 }}>
          <Abs x={0} y={0} start={l(0, 0.7)} style={{ position: 'relative' }}><span style={{ fontSize: 52, fontWeight: 900 }}>→ 7</span></Abs>
          <Abs x={0} y={0} start={l(1, 0.18)} style={{ position: 'relative' }}><span style={{ fontSize: 48, fontWeight: 900, color: C.red }}>49: block of 42 digits</span></Abs>
        </Pad>
        <div style={{ marginTop: 8, opacity: ease(f, l(1, 0.62), 12) }}>
          <span style={{ fontSize: 48, fontWeight: 900, color: C.green }}>missing: 13, 26, 39</span>
        </div>
      </TrapCard>
      <TrapCard x={980} y={125} h={290} letter="A" start={l(2, 0.05)}>
        <Tex tex={T`7,\ 13,\ 21,\ 39 \ \to\ 4`} size={56} />
        <div style={{ marginTop: 18, opacity: ease(f, l(2, 0.5), 12), fontSize: 48, fontWeight: 900, color: C.red }}>forgot the 2s and 5s</div>
      </TrapCard>
      <TrapCard x={60} y={440} h={290} letter="B" start={l(3, 0.05)}>
        <Tex tex={T`7,\ 13,\ 21,\ 35,\ 39 \ \to\ 5`} size={56} />
        <div style={{ marginTop: 18, opacity: ease(f, l(3, 0.55), 12), fontSize: 48, fontWeight: 900, color: C.red }}>forgot even n: 14, 26, 28, 42</div>
      </TrapCard>
      </div>
      <Card x={260} y={130} w={1400} h={640} start={l(4, 0.05)} ring={C.red} style={{ padding: 0 }}>
        <div style={{ position: 'absolute', left: 26, top: 22, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>E</div>
      </Card>
      <TexA x={400} y={160} tex={T`9 + 2 = 11`} size={72} start={l(4, 0.1)} />
      <Txt x={900} y={180} size={52} color={C.red} start={l(4, 0.45)}>27 and 37 sneak in</Txt>
      <TexA x={310} y={352} tex={T`\dfrac{1}{37}`} size={72} start={l(6, 0.3)} />
      <Tape x={560} y={370} cells={e1} />
      <Br x={560} y={370} cells={e1} i0={2} i1={4} color={C.primary} label="3 digits" start={l(6, 0.6)} />
      <TexA x={310} y={582} tex={T`\dfrac{1}{27}`} size={72} start={l(7, 0.3)} />
      <Tape x={560} y={600} cells={e2} />
      <Br x={560} y={600} cells={e2} i0={2} i1={4} color={C.primary} label="3 digits" start={l(7, 0.6)} />
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => <QCard x={260} y={260} w={1400} size={56} lim="100" len="2" start={at(scene, 0, 0.1)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={90} w={1500} size={46} lim="100" len="2" start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={665} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const chips = [1, 3, 9, 11, 33, 99];
  const strikeT = [l(2, 0.35), l(2, 0.5), l(2, 0.65)];
  const rows: [string, number[], number, number][] = [
    ['11', [11, 22, 44, 88, 55], 500, 3],
    ['33', [33, 66], 610, 4],
    ['99', [99], 720, 4],
  ];
  return (
    <>
      <TexA x={170} y={125} tex={T`99 = 9 \times 11`} size={64} start={l(0, 0.3)} />
      {chips.map((c, i) => {
        const st = i < 3 ? ease(f, strikeT[i], 10) : 0;
        return <Chip key={c} x={430 + i * 210} y={300} label={c} size={56} start={l(1, 0.15 + i * 0.12)} ring={st > 0.5 ? C.red : C.line} strike={st > 0.5} o={st > 0.5 ? 0.35 : 1} />;
      })}
      <Txt x={640} y={365} w={600} align="center" size={48} color={C.red} start={l(2, 0.7)}>block: 1 digit</Txt>
      {rows.map(([lab, items, y, li], r) => (
        <div key={lab}>
          <Txt x={110} y={y - 36} size={56} color={C.violet} start={l(li, r === 0 ? 0.04 : r === 1 ? 0.04 : 0.55)}>{lab}:</Txt>
          {items.map((v, k) => (
            <Chip key={v} x={330 + k * 175} y={y} label={v} size={52} ring={C.primary} start={l(li, r === 0 ? 0.08 + k * 0.17 : r === 1 ? 0.1 + k * 0.15 : 0.6)} />
          ))}
          <Abs x={330 + (items.length - 1) * 175 + 110} y={y - 36} start={l(li, r === 0 ? 0.94 : r === 1 ? 0.5 : 0.75)}>
            <div style={{ width: 66, height: 66, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{items.length}</div>
          </Abs>
        </div>
      ))}
      <Card x={1230} y={575} w={620} start={l(5, 0.35)} ring={C.green} style={{ textAlign: 'center', padding: '16px 12px' }}>
        <Tex tex={T`5 + 2 + 1 = ${col(C.green, '8')}`} size={72} />
      </Card>
      <Abs x={1440} y={730} start={l(5, 0.7)}><Check size={80} /></Abs>
      <Chime start={l(5, 0.96)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Txt x={960} y={120} w={1200} align="center" size={64} weight={900} start={l(0, 0.05)}>The big idea</Txt>
      <Card x={300} y={240} w={1320} start={l(0, 0.2)} ring={C.violet} style={{ textAlign: 'center', padding: '26px 40px' }}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>Strip the <span style={{ color: C.violet }}>2s and 5s</span></span>
      </Card>
      <Card x={300} y={400} w={1320} start={l(1, 0.1)} ring={C.primary} style={{ textAlign: 'center', padding: '26px 40px' }}>
        <span style={{ fontSize: 54, fontWeight: 900 }}>block length = fewest 9s the core divides</span>
      </Card>
      <TexA x={960} y={600} w={1500} align="center" tex={T`7 \nmid 9,\ 99,\ 999 \qquad 7 \mid 999999`} size={64} start={l(1, 0.5)} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-strip': Sol1Strip,
  'sol1-nines': Sol1Nines,
  'sol1-list': Sol1List,
  'sol1-back': Sol1Back,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Guess First!", 1/7 vs 1/13 with empty "?" tapes. No block lengths, no answer.
export const Thumb: React.FC = () => {
  const tape = (
    <div style={{ position: 'relative', marginTop: 120 }}>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        {range(5).map((i) => (
          <div key={i} style={{ width: 50, height: 66, borderRadius: 12, background: soft(GREY, '22'), border: `4px solid ${soft(GREY, '77')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: GREY }}>?</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: -30, height: 22, borderLeft: `7px solid ${C.violet}`, borderRight: `7px solid ${C.violet}`, borderTop: `7px solid ${C.violet}` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 24, textAlign: 'center', fontSize: 54, fontWeight: 900, color: C.violet }}>?</div>
      </div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Guess', <span style={{ color: C.red }}>First!</span>]}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ width: 300, textAlign: 'center' }}>
          <Tex tex={T`\dfrac{1}{7}`} size={150} />
          {tape}
        </div>
        <div style={{ width: 110, textAlign: 'center', marginTop: 80, fontSize: 70, fontWeight: 900, color: C.muted }}>vs</div>
        <div style={{ width: 300, textAlign: 'center' }}>
          <Tex tex={T`\dfrac{1}{13}`} size={150} />
          {tape}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
