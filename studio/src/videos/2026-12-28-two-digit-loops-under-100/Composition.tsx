import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-two-digit-loops-under-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const Hl: React.FC<{ start: number; color?: string; block?: boolean; children: React.ReactNode }> = ({ start, color = C.violet, block = false, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <span style={{ display: block ? 'inline-block' : undefined, background: `linear-gradient(${soft(color, '44')}, ${soft(color, '44')})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 8px' }}>
      {children}
    </span>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; o?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, o = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={i ? `{}${t}` : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const gone = (f: number, s: number) => 1 - ease(f, s, 10);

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

const Tape: React.FC<{ x: number; y: number; cells: TC[]; bw?: number; bh?: number; fs?: number; o?: number }> = ({ x, y, cells, bw = 64, bh = 80, fs = 56, o = 1 }) => {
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
              color: isPre ? GREY : c.color ?? C.ink, opacity: o * (c.o ?? 1) * (isPre ? 1 : 0.4 + 0.6 * p), transform: `scale(${isPre ? 1 : 0.85 + 0.15 * p})`,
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
const Br: React.FC<{ x: number; y: number; cells: TC[]; i0: number; i1: number; color: string; label?: React.ReactNode; start: number; bw?: number; bh?: number; below?: boolean; size?: number; o?: number }> = ({
  x, y, cells, i0, i1, color, label, start, bw = 64, bh = 80, below = false, size = 48, o = 1,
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
        <div style={{ position: 'absolute', left: -200, width: w + 400, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, [below ? 'top' : 'bottom']: 34, opacity: ease(f, start + 8, 10) } as React.CSSProperties}>
          {label}
        </div>
      )}
    </div>
  );
};

/** Digits of a string, each appearing at the frame in `times` (or the last given time + step). */
const dg = (s: string, times: number[], step = 5, colorFn?: (i: number) => Partial<TC>): TC[] =>
  s.split('').map((ch, i) => ({ ch, at: i < times.length ? times[i] : times[times.length - 1] + (i - times.length + 1) * step, ...(colorFn ? colorFn(i) : {}) }));

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; h1?: number; h2?: number; h3?: number }> = ({ x, y, w, size = 52, start = 0, h1, h2, h3 }) => {
  const nl = <Tex tex={T`n < 100`} size={size} />;
  const blk = <>shortest repeating block of exactly 2 digits</>;
  const ex = <Tex tex={T`\text{(For example, } \dfrac{1}{22} = 0.0\overline{45} \text{ counts.)}`} size={size + 4} />;
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.38 }}>
        For how many positive integers {h1 === undefined ? nl : <Hl start={h1}>{nl}</Hl>} does the decimal for <Tex tex={T`\dfrac{1}{n}`} size={size} /> have a{' '}
        {h2 === undefined ? blk : <Hl start={h2} color={C.primary}>{blk}</Hl>}?
      </div>
      <div style={{ marginTop: 6 }}>{h3 === undefined ? ex : <Hl start={h3} color={C.green} block>{ex}</Hl>}</div>
    </Card>
  );
};

const CHOICES = ['3', '5', '6', '8', '9'];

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
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t1, t2, t3] = sq(scene, 0, 'thirty thirty forever');
  const lit = (a: number, b: number) => (i: number): Partial<TC> =>
    i >= 3 && f >= (i < 5 ? t1 : i < 7 ? t2 : t3) && i >= a && i < b ? { bg: soft(C.primary, '33'), ring: C.primary, color: C.primary } : i < 3 ? { bg: soft(GREY, '33'), color: GREY } : {};
  const cells: TC[] = [{ ch: '0' }, { ch: '.' }, ...'01136363636'.slice(0, 9).split('').map((ch, i) => ({ ch, ...lit(0, 9)(i) }))];
  const bw = 84;
  const x0 = 650;
  return (
    <>
      <TexA x={400} y={330} tex={T`\dfrac{1}{88}`} size={140} start={-20} />
      <Tape x={x0} y={460} cells={cells} bw={bw} bh={104} fs={68} />
      <Txt x={x0 + tapeW(cells, bw) + 14} y={475} size={80} color={C.muted} start={-20}>…</Txt>
      <Br x={x0} y={460} cells={cells} i0={2} i1={4} color={GREY} label="messy" start={wf(scene, 0, 'messy')} bw={bw} bh={104} />
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={135} w={1500} start={at(scene, 0, 0.02)} h1={wf(scene, 1, 'under one hundred')} h2={wf(scene, 2, 'shortest')} h3={wf(scene, 3, 'one over')} />
    <ChoiceRow
      x={530}
      y={700}
      lit={(i) => (i < 3 ? sq(scene, 4, 'three five six')[i] - 6 : sq(scene, 5, 'eight nine')[i - 3] - 6)}
    />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const [a, b, c] = sq(scene, 0, 'three three three', 'point');
  const fin = wf(scene, 0, 'forever');
  const cells: TC[] = [{ ch: '0' }, { ch: '.' }, ...dg('33333333', [a, b, c, fin], 5)];
  const x0 = 520;
  return (
    <>
      <TexA x={160} y={225} tex={T`\dfrac{1}{3} =`} size={90} start={wf(scene, 0, 'one third')} />
      <Tape x={x0} y={300} cells={cells} />
      <Txt x={x0 + tapeW(cells, 64) + 12} y={312} size={72} color={C.muted} start={fin}>…</Txt>
      <Br x={x0} y={300} cells={cells} i0={2} i1={2} color={C.green} below label="1 digit" start={wf(scene, 1, 'single')} />
      <Br x={x0} y={300} cells={cells} i0={2} i1={3} color={GREY} label="33 also repeats" start={wf(scene, 1, 'even')} />
      <Txt x={960} y={495} w={1600} align="center" size={64} color={C.red} start={wf(scene, 2, 'does')}>✗ 1/3 does not count</Txt>
      <Card x={160} y={620} w={1600} start={wf(scene, 2, 'need')} ring={C.violet} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={T`n = 1, 2, \ldots, 99 \quad \text{shortest block of } \dfrac{1}{n} = 2 \text{ digits}`} size={56} />
      </Card>
    </>
  );
};

// =====================================================================
// pause 1
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1180} size={48} start={0} />
    <div style={{ position: 'absolute', left: 90, top: 680, width: 1180, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((tx, i) => (
        <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: 60, fontWeight: 900 }}>{tx}</span>
        </div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={460} tick={TICK} />
  </>
);

// =====================================================================
// sol1-strip
// =====================================================================
const Sol1Strip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gone(f, wf(scene, 5, 'so'));
  const t0 = sq(scene, 0, 'zero nine zero nine', 'point');
  const ca: TC[] = [{ ch: '0' }, { ch: '.' }, ...dg('09090909', t0, 6)];
  const slide = wf(scene, 3, 'slid');
  const sa = ease(f, slide, 12);
  const zA = wf(scene, 3, 'zero');
  const cA: TC[] = [{ ch: '0', at: zA }, { ch: '.', at: zA }, ...dg('45454545', [zA + 2], 5)];
  const cB: TC[] = [{ ch: '0' }, { ch: '.' }, { ch: '0', bg: soft(GREY, '33'), color: GREY }, ...dg('4545454', [slide + 4], 1).map((c) => ({ ...c, at: undefined }))];
  const ex = [['22', wf(scene, 5, 'strip')], ['55', wf(scene, 5, 'five')], ['66', wf(scene, 5, 'left')]] as const;
  const res = ['11', '11', '33'];
  const why = [T`22 = 2 \times 11`, T`55 = 5 \times 11`, T`66 = 2 \times 33`];
  let cur = 0;
  ex.forEach(([, t], k) => {
    if (f >= t) cur = k;
  });
  const m = ease(f, ex[0][1] - 4, 14);
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={110} y={130} tex={T`\dfrac{1}{11} =`} size={64} start={wf(scene, 0, 'one over eleven')} />
        <Tape x={410} y={172} cells={ca} />
        <Br x={410} y={172} cells={ca} i0={2} i1={3} color={C.primary} label="2 digits" below start={wf(scene, 1, 'two')} />
        <Chip x={1500} y={212} label="n = 11 ✓" size={56} ring={C.green} color={C.green} start={wf(scene, 1, 'eleven')} />
        <EqSplit x={110} y={375} parts={[[T`\dfrac{1}{22}`, wf(scene, 2, 'twenty')], [T`= \dfrac{1 \times 5}{22 \times 5}`, wf(scene, 2, 'multiply')], [T`= \dfrac{5}{110}`, wf(scene, 2, "it's")]]} />
        <div style={{ opacity: 1 - sa }}>
          <TexA x={110} y={640} tex={T`\dfrac{5}{11} =`} size={64} start={wf(scene, 3, 'five')} />
          <Tape x={410} y={682} cells={cA} />
        </div>
        {sa > 0 && (
          <div style={{ opacity: sa, transform: `translateX(${(sa - 1) * 70}px)` }}>
            <TexA x={110} y={640} tex={T`\dfrac{1}{22} =`} size={64} start={-20} />
            <Tape x={410} y={682} cells={cB} />
          </div>
        )}
        <Br x={410} y={682} cells={cB} i0={3} i1={4} color={C.primary} label="still 2 digits" start={wf(scene, 3, 'still')} o={sa} />
        <Chip x={1520} y={722} label="5/11 ÷ 10" size={60} ring={C.violet} color={C.violet} start={slide} />
        <Card x={1180} y={420} w={680} start={wf(scene, 4, 'only')} ring={C.violet} style={{ textAlign: 'center', padding: '14px 12px' }}>
          <span style={{ fontSize: 52, fontWeight: 900 }}>2s and 5s: <span style={{ color: C.violet }}>delay only</span></span>
        </Card>
      </div>
      {m > 0 && (
        <div style={{ opacity: m }}>
          <Chip x={460} y={420} label={ex[cur][0]} size={90} ring={C.violet} start={ex[0][1] - 4} />
          <div style={{ position: 'absolute', left: 620, top: 360, width: 520, textAlign: 'center', background: C.card, border: `5px solid ${C.line}`, borderRadius: 30, padding: '10px 0', fontSize: 62, fontWeight: 900 }}>strip 2s, 5s →</div>
          <div style={{ position: 'absolute', left: 1250, top: 320, width: 200, height: 200, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(123,97,255,0.3)' }}>{res[cur]}</div>
          <Txt x={1350} y={540} w={400} align="center" size={60} color={C.violet} start={wf(scene, 5, 'core')}>core</Txt>
          <TexA x={880} y={640} w={900} align="center" tex={why[cur]} size={72} />
        </div>
      )}
    </>
  );
};

// =====================================================================
// sol1-nines
// =====================================================================
const Sol1Nines: SceneComponent = ({ scene }) => {
  const BX = 600; // decimal point of the old group (left half); the new steps sit on the right
  const RX = 1420;
  const f = useCurrentFrame();
  const tails = ease(f, wf(scene, 2, 'cancel'), 12);
  // x comes first, then 100x above it, ready to subtract
  const row = (y: number, left: string, start: number) => (
    <>
      <Abs x={BX - 855} y={y} w={850} start={start} style={{ textAlign: 'right' }}><Tex tex={left} size={68} /></Abs>
      <Abs x={BX - 3} y={y} start={start} o={1 - 0.7 * tails}>
        <Tex tex={T`.4545\ldots`} size={68} />
      </Abs>
    </>
  );
  return (
    <>
      <div>
        <EqSplit x={BX - 60} y={130} center parts={[[T`0.\overline{\text{block}}`, wf(scene, 0, 'two')], [T`= \dfrac{\text{block}}{99}`, wf(scene, 0, 'ninety')]]} size={64} />
        {row(320, T`100x = 45`, wf(scene, 1, 'hundred'))}
        {row(410, T`x = 0`, wf(scene, 1, "here's"))}
        <TexA x={240} y={410} tex={T`-`} size={68} start={wf(scene, 2, 'subtract')} />
        <EqSplit x={BX - 60} y={515} center parts={[[T`99x`, wf(scene, 2, 'ninety')], [T`= 45`, wf(scene, 2, 'block', 0, 0, 0)]]} size={72} />
        <EqSplit x={BX - 60} y={620} center parts={[[T`x = \dfrac{45}{99}`, wf(scene, 2, 'block') + 24]]} size={64} />
      </div>
      <EqSplit x={RX} y={130} center parts={[[T`\dfrac{1}{\text{core}}`, wf(scene, 3, 'one')], [T`= \dfrac{\text{block}}{99}`, wf(scene, 3, 'equals')]]} size={80} />
      <EqSplit x={RX} y={345} center parts={[[T`\text{core} \times \text{block}`, wf(scene, 4, 'core')], [T`= 99`, wf(scene, 4, 'equals')]]} size={80} />
      <Chip x={RX} y={515} label="core divides 99" size={56} ring={C.green} color={C.green} start={wf(scene, 4, 'divides')} />
      <EqSplit x={RX} y={620} center parts={[[T`\dfrac{1}{33}`, wf(scene, 5, 'thirty')], [T`= \dfrac{3}{99}`, wf(scene, 5, 'three over')], [T`= 0.\overline{03}`, wf(scene, 5, 'zero')]]} size={72} />
    </>
  );
};

// =====================================================================
// sol1-list
// =====================================================================
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips = [1, 3, 9, 11, 33, 99];
  const ct = sq(scene, 1, 'one three nine eleven thirty ninety');
  const sk = wf(scene, 2, 'cross');
  const sk1 = wf(scene, 3, 'cross');
  const keep = sq(scene, 4, 'eleven thirty ninety');
  const struck = (i: number) => (i === 1 || i === 2 ? ease(f, sk, 8) : i === 0 ? ease(f, sk1, 8) : 0);
  return (
    <>
      <TexA x={960} y={130} w={1500} align="center" tex={T`\text{core divides } 99`} size={72} start={wf(scene, 0, 'core')} />
      <TexA x={960} y={250} w={1500} align="center" tex={T`99 = 9 \times 11`} size={72} start={wf(scene, 0, 'nine times')} />
      {chips.map((c, i) => {
        const st = struck(i);
        const kp = i >= 3 ? ease(f, keep[i - 3], 10) : 0;
        return <Chip key={c} x={360 + i * 240} y={460} label={c} size={64} start={ct[i]} ring={st > 0.5 ? C.red : kp > 0.5 ? C.green : C.line} bg={kp > 0.5 ? soft(C.green, '22') : C.card} strike={st > 0.5} o={st > 0.5 ? 0.4 : 1} />;
      })}
      <TexA x={300} y={590} tex={T`1/3 = 0.\overline{3}`} size={60} start={wf(scene, 2, 'one digit')} />
      <TexA x={300} y={690} tex={T`1/9 = 0.\overline{1}`} size={60} start={wf(scene, 2, 'one digit') + 8} />
      <Txt x={660} y={640} size={52} color={C.red} start={wf(scene, 2, 'one digit') + 14}>1 digit each</Txt>
      <TexA x={1080} y={590} tex={T`1/2 = 0.5 \ \text{stops}`} size={60} start={wf(scene, 3, 'one half')} />
      <Txt x={1320} y={700} w={600} align="center" size={64} color={C.green} start={wf(scene, 4, 'three')}>3 cores</Txt>
    </>
  );
};

// =====================================================================
// sol1-back
// =====================================================================
const Sol1Back: SceneComponent = ({ scene }) => {
  const col = [460, 960, 1460];
  const heads = ['11', '33', '99'];
  const lab = wf(scene, 0, 'twos');
  const c11 = sq(scene, 1, 'eleven twenty forty eighty fifty', 'gives');
  const v11 = ['11', '22', '44', '88', '55'];
  const c33 = [wf(scene, 3, 'thirty', 0, 0, 1), wf(scene, 3, 'sixty')];
  const c99 = wf(scene, 3, 'ninety', 0, 0, 1);
  const Y = (k: number) => 290 + k * 95;
  const badge = (x: number, y: number, n: string, start: number) => (
    <Abs x={x} y={y} start={start}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    </Abs>
  );
  return (
    <>
      <Txt x={960} y={30} w={1200} align="center" size={52} color={C.muted} start={lab}>× 2s and 5s, under 100</Txt>
      {heads.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: col[i] - 55, top: 130, width: 110, height: 110, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(123,97,255,0.3)' }}>{h}</div>
      ))}
      {v11.map((v, k) => <Chip key={v} x={col[0]} y={Y(k) + 40} label={v} size={52} ring={C.primary} start={c11[k]} />)}
      <Chip x={col[0]} y={Y(5) + 40} label="110" size={52} ring={C.red} strike o={0.45} start={wf(scene, 2, 'one hundred')} />
      <Txt x={col[0] + 150} y={Y(5) + 10} size={48} color={C.red} start={wf(scene, 2, 'too')}>≥ 100</Txt>
      {badge(col[0] + 170, Y(2), '5', wf(scene, 2, 'five'))}
      <Chip x={col[1]} y={Y(0) + 40} label="33" size={52} ring={C.primary} start={c33[0]} />
      <Chip x={col[1]} y={Y(1) + 40} label="66" size={52} ring={C.primary} start={c33[1]} />
      <Chip x={col[1]} y={Y(2) + 40} label="132" size={52} ring={C.red} strike o={0.45} start={c33[1] + 14} />
      {badge(col[1] + 150, Y(0), '2', c33[1] + 12)}
      <Chip x={col[2]} y={Y(0) + 40} label="99" size={52} ring={C.primary} start={c99} />
      <Chip x={col[2]} y={Y(1) + 40} label="198" size={52} ring={C.red} strike o={0.45} start={c99 + 14} />
      {badge(col[2] + 150, Y(0), '1', c99 + 12)}
      <EqSplit x={1130} y={600} parts={[[T`5`, wf(scene, 4, 'five')], [T`+ 2`, wf(scene, 4, 'two')], [T`+ 1`, wf(scene, 4, 'one')], [T`= 8`, wf(scene, 4, 'eight')]]} size={80} />
      <Chip x={1500} y={760} label="8, choice D" size={60} ring={C.green} color={C.green} start={wf(scene, 4, 'choice')} />
      <Abs x={1705} y={720} start={wf(scene, 4, 'choice')}><Check size={80} /></Abs>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// =====================================================================
// sol2
// =====================================================================
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = gone(f, wf(scene, 1, 'eleven', 0, 0, 1));
  const g2 = gone(f, wf(scene, 7, 'pick'));
  const X = (k: number) => 160 + k * 200; // centre of column k
  const t1 = wf(scene, 1, 'times one');
  const t9 = wf(scene, 1, 'times nine');
  const tileT = (k: number) => Math.round(t1 + ((t9 - t1) * k) / 8);
  const fill1 = sq(scene, 3, 'one two four five eight');
  const fill3 = sq(scene, 4, 'three six');
  const fill9 = wf(scene, 4, 'stays');
  const f7 = wf(scene, 5, 'stays');
  const no7 = wf(scene, 5, "doesn't");
  const out = wf(scene, 5, 'out');
  const slotT: Record<number, [number, string]> = { 1: [fill1[0], '1'], 2: [fill1[1], '1'], 4: [fill1[2], '1'], 5: [fill1[3], '1'], 8: [fill1[4], '1'], 3: [fill3[0], '3'], 6: [fill3[1], '3'], 9: [fill9, '9'], 7: [f7, '7'] };
  const slotsOn = wf(scene, 2, 'strip');
  return (
    <>
      <div style={{ opacity: g0 }}>
        <TexA x={960} y={115} w={1500} align="center" tex={T`99 = 9 \times 11`} size={64} start={wf(scene, 0, 'ninety')} />
        <Txt x={960} y={230} w={1600} align="center" size={56} color={C.green} start={wf(scene, 0, 'divides')}>core divides 99 ✓</Txt>
        <Txt x={960} y={320} w={1600} align="center" size={56} color={C.red} start={wf(scene, 0, 'but')}>core divides 9 ✗</Txt>
        <Txt x={960} y={410} w={1600} align="center" size={56} color={C.violet} start={wf(scene, 0, 'needs')}>so 11 is inside the core</Txt>
      </div>
      <EqSplit x={960} y={150} center o={g2} parts={[[T`11 \times \text{stripped divides } 11 \times 9`, wf(scene, 2, "what's")], [T`\Rightarrow \text{stripped divides } 9`, wf(scene, 2, 'divide')]]} size={60} />
      {range(9).map((k) => {
        const n = k + 1;
        const slot = slotT[n];
        const filled = slot !== undefined && f >= slot[0];
        const bad = n === 7 && f >= out;
        const tileRing = bad ? C.red : filled && n !== 7 ? C.green : C.line;
        const slotBg = n !== 7 ? C.green : f >= no7 ? C.red : GREY; // 7 is never "good"
        return (
          <div key={n}>
            <Chip x={X(k)} y={450} label={`11×${n}`} size={48} ring={tileRing} start={tileT(k)} />
            <Abs x={X(k)} y={510} w={160} align="center" start={tileT(k) + 4} style={{ fontSize: 52, fontWeight: 900, color: bad ? C.red : C.ink, textDecoration: bad ? 'line-through' : undefined }}>{11 * n}</Abs>
            <Abs x={X(k)} y={610} w={120} start={slotsOn} align="center" style={{ width: 120, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `4px dashed ${filled ? slotBg : GREY}`, background: filled ? slotBg : 'transparent', color: '#fff', fontSize: 56, fontWeight: 900, lineHeight: '76px' }}>
              {filled ? slot[1] : ''}
            </Abs>
          </div>
        );
      })}
      <Txt x={960} y={710} w={1200} align="center" size={48} color={C.muted} start={slotsOn}>↑ the stripped multiplier</Txt>
      <EqSplit x={960} y={250} center parts={[[T`9`, wf(scene, 6, 'nine')], [T`- 1`, wf(scene, 6, 'minus')], [T`= 8`, wf(scene, 6, 'eight')]]} size={72} o={g2} />
      <Chip x={960} y={250} label="every core shares one prime? count its multiples" size={52} ring={C.violet} color={C.violet} start={wf(scene, 7, 'every')} />
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapRow: React.FC<{ y: number; h: number; letter: string; start: number; children: React.ReactNode; w?: number }> = ({ y, h, letter, start, children, w = 1800 }) => (
  <Card x={60} y={y} w={w} h={h} start={start} ring={C.red} style={{ padding: 0 }}>
    <div style={{ position: 'absolute', left: 22, top: Math.min(20, (h - 88) / 2), width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const e1 = wf(scene, 1, 'seventy');
  const nums = ['11', '22', '33', '44', '55', '66', '77', '88', '99'];
  const z = wf(scene, 1, 'zero');
  const cells: TC[] = [{ ch: '0', at: z }, { ch: '.', at: z }, ...dg('012987012987', [z + 2], 6)];
  const st = ease(f, e1, 8);
  return (
    <>
      <TrapRow y={125} h={315} letter="E" start={l(0, 0.05)}>
        <div style={{ position: 'absolute', left: 130, top: 22, display: 'flex', gap: 22, alignItems: 'center', fontSize: 60, fontWeight: 900 }}>
          {nums.map((n, i) => (
            <span key={n} style={{ opacity: ease(f, wf(scene, 0, 'every') + i * 5, 8), color: n === '77' && st > 0.5 ? C.red : C.ink, textDecoration: n === '77' && st > 0.5 ? 'line-through' : undefined, textDecorationThickness: 6 }}>{n}{i < 8 ? ',' : ''}</span>
          ))}
          <span style={{ color: C.red, opacity: ease(f, wf(scene, 0, 'nine'), 8) }}>→ 9</span>
        </div>
        <TexA x={125} y={112} tex={T`1/77 =`} size={60} start={e1} />
        <Tape x={360} y={118} cells={cells} bw={60} bh={72} fs={48} />
        <Br x={360} y={118} cells={cells} i0={2} i1={7} color={C.red} below label="6 digits" start={wf(scene, 1, 'six')} bw={60} bh={72} />
      </TrapRow>
      <TrapRow y={455} h={115} letter="A" start={l(2, 0.05)}>
        <Abs x={130} y={7} start={wf(scene, 2, 'three')}><Tex tex={T`11,\ 33,\ 99 \ \to\ 3`} size={60} /></Abs>
        <Txt x={780} y={19} size={48} color={C.red} start={wf(scene, 2, 'forgets')}>forgot 22, 44, 55, 66, 88</Txt>
      </TrapRow>
      <TrapRow y={580} h={115} letter="B" start={l(3, 0.05)}>
        <Abs x={130} y={7} start={wf(scene, 3, 'five')}><Tex tex={T`11,\ 22,\ 44,\ 55,\ 88 \ \to\ 5`} size={60} /></Abs>
        <Txt x={1020} y={19} size={48} color={C.red} start={wf(scene, 3, 'missing')}>missing 33, 66, 99</Txt>
      </TrapRow>
      <TrapRow y={705} h={115} letter="C" start={l(4, 0.05)}>
        <Abs x={130} y={7} start={wf(scene, 4, 'six')}><Tex tex={T`1,\ 3,\ 9,\ 11,\ 33,\ 99 \ \to\ 6`} size={60} /></Abs>
        <Txt x={1060} y={19} size={48} color={C.red} start={wf(scene, 4, 'divisors')}>divisors of 99, not n</Txt>
      </TrapRow>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number }> = ({ x, y, w, size = 56, start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.38 }}>
      For how many <Tex tex={T`n < 100`} size={size} /> is the shortest repeating block of <Tex tex={T`\dfrac{1}{n}`} size={size} /> exactly 3 digits?
    </div>
  </Card>
);

const VariantScene: SceneComponent = ({ scene }) => <VCard x={260} y={260} w={1400} start={at(scene, 0, 0.05)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={90} y={250} w={1180} size={56} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={460} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chips = [1, 3, 9, 27, 37];
  const ct = sq(scene, 2, 'one three nine twenty thirty', 'divisors');
  const sk = sq(scene, 3, 'one three nine');
  const rows: [string, [string, number][], number, [string, number]][] = [
    ['27', [['27', wf(scene, 4, 'gives twenty', 1)], ['54', wf(scene, 4, 'fifty')]], 620, ['108', wf(scene, 4, 'fifty', 0, 16)]],
    ['37', [['37', wf(scene, 4, 'gives thirty', 1)], ['74', wf(scene, 4, 'seventy')]], 740, ['148', wf(scene, 4, 'seventy', 0, 16)]],
  ];
  const two = sq(scene, 5, 'two plus four');
  return (
    <>
      <EqSplit x={120} y={130} parts={[[T`\text{core divides}`, wf(scene, 0, 'divides')], [T`\ 999`, wf(scene, 0, 'nine')]]} size={64} />
      <EqSplit x={960} y={130} parts={[[T`999`, wf(scene, 1, 'nine')], [T`= 27`, wf(scene, 1, 'twenty')], [T`\times 37`, wf(scene, 1, 'thirty')]]} size={64} />
      {chips.map((c, i) => {
        const bad = i < 3 && f >= sk[i];
        return <Chip key={c} x={380 + i * 210} y={290} label={c} size={56} start={ct[i]} ring={bad ? C.red : C.line} strike={bad} o={bad ? 0.35 : 1} />;
      })}
      <Chip x={380 + 5 * 210} y={290} label="111" size={56} ring={C.red} strike o={0.4} start={ct[4] + 14} />
      <Txt x={1540} y={258} size={48} color={C.red} start={ct[4] + 20}>≥ 100</Txt>
      <TexA x={140} y={375} tex={T`\dfrac{1}{27} = 0.\overline{037}`} size={60} start={wf(scene, 3, 'other')} />
      <TexA x={1000} y={375} tex={T`\dfrac{1}{37} = 0.\overline{027}`} size={60} start={wf(scene, 3, 'other') + 10} />
      {rows.map(([lab, items, y, big]) => (
        <div key={lab}>
          <Txt x={110} y={y - 36} size={56} color={C.violet} start={items[0][1] - 6}>{lab}:</Txt>
          {items.map(([v, t], k) => (
            <Chip key={v} x={330 + k * 175} y={y} label={v} size={52} ring={C.primary} start={t} />
          ))}
          <Chip x={330 + 2 * 175} y={y} label={big[0]} size={52} ring={C.red} strike o={0.4} start={big[1]} />
          <Txt x={330 + 3 * 175 - 20} y={y - 28} size={48} color={C.red} start={big[1] + 6}>≥ 100</Txt>
        </div>
      ))}
      <Card x={1230} y={615} w={620} start={two[0]} ring={C.green} style={{ textAlign: 'center', padding: '16px 12px' }}>
        <EqSplit x={310} y={10} center parts={[[T`2`, two[0]], [T`+ 2`, two[1]], [T`= 4`, two[2]]]} size={72} color={C.green} />
        <div style={{ height: 90 }} />
      </Card>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Txt x={960} y={110} w={1200} align="center" size={64} weight={900} start={at(scene, 0, 0.05)}>The big idea</Txt>
    <Card x={300} y={230} w={1320} start={wf(scene, 0, 'strip')} ring={C.violet} style={{ textAlign: 'center', padding: '26px 40px' }}>
      <span style={{ fontSize: 60, fontWeight: 900 }}>Strip the <span style={{ color: C.violet }}>2s and 5s</span></span>
    </Card>
    <TexA x={960} y={380} w={1500} align="center" tex={T`66 \to 33`} size={64} start={wf(scene, 0, 'only')} />
    <Card x={300} y={500} w={1320} start={wf(scene, 1, 'block')} ring={C.primary} style={{ textAlign: 'center', padding: '26px 40px' }}>
      <span style={{ fontSize: 54, fontWeight: 900 }}>block length = fewest 9s the core divides</span>
    </Card>
    <TexA x={960} y={645} w={1500} align="center" tex={T`33 \text{ divides } 99 \text{, but not } 9`} size={64} start={wf(scene, 1, 'nines')} />
    <Txt x={960} y={745} w={1500} align="center" size={48} color={C.muted} start={wf(scene, 1, 'nines')}>(core bigger than 1)</Txt>
    <SignOff start={wf(scene, 2, 'see')} text="See you at the next one!" />
  </>
);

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

// YouTube thumbnail (`<slug>-thumb`): hook "Spot the Loop", 1/88 with its digits in plain grey boxes. No block, no list, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <span key="l" style={{ color: C.red }}>Loop</span>]}>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={T`\dfrac{1}{88}`} size={150} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 44, alignItems: 'center' }}>
        {['0', '.', '0', '1', '1', '3', '6', '3', '6'].map((ch, i) => (
          <div key={i} style={{ width: ch === '.' ? 26 : 56, height: 76, borderRadius: 12, background: soft(GREY, '22'), border: `4px solid ${soft(GREY, '88')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: GREY }}>{ch}</div>
        ))}
        <span style={{ fontSize: 60, fontWeight: 900, color: GREY }}>…</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
