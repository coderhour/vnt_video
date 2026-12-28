import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-instant-repeat-six-digits';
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

// ---------- word timing (words.json); a phrase that is not found THROWS ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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

const tx = (tex: string, size = 72) => <Tex tex={tex} size={size} />;

/** Several parts on one baseline, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; w: number; items: [React.ReactNode, number][]; align?: 'left' | 'center'; gap?: number }> = ({ x, y, w, items, align = 'center', gap = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
      {items.map(([n, s], i) => (
        <div key={i} style={{ opacity: ease(f, s, 10) }}>{n}</div>
      ))}
    </div>
  );
};

const Bad: React.FC<{ x: number; y: number; w?: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 700, start, size = 50, children }) => (
  <Txt x={x} y={y} w={w} size={size} color={C.red} start={start}>{children}</Txt>
);

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; len?: string; h1?: number; h2?: number; h3?: number }> = ({ x, y, w, size = 52, start = 0, len = '6', h1, h2, h3 }) => {
  const H = (s: number | undefined, c: string, children: React.ReactNode) => (s === undefined ? <>{children}</> : <Hl start={s} color={c}>{children}</Hl>);
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: h1 === undefined ? 1.38 : 1.6 }}>
        For how many {H(h1, C.violet, <>positive integers <Tex tex="n" size={size} /></>)} does the decimal for <Tex tex={T`\dfrac{1}{n}`} size={size} /> repeat forever{' '}
        {H(h2, C.primary, 'from right after the decimal point')} with a {H(h3, C.amber, `shortest repeating block of exactly ${len} digits`)}?
      </div>
    </Card>
  );
};

const CHOICES = ['50', '53', '54', '63', '64'];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; gap?: number }> = ({ x, y, lit, size = 64, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((t, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: C.card, border: `5px solid ${p > 0.5 ? C.violet : C.line}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 16, opacity: 0.4 + 0.6 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{t}</span>
          </div>
        );
      })}
    </div>
  );
};

/** in/out switch; `ev` = [frame, state] changes, the last one reached wins. */
type SwS = 'on' | 'off' | 'green';
const Sw: React.FC<{ x: number; y: number; start: number; ev?: [number, SwS][] }> = ({ x, y, start, ev = [] }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const st = ev.reduce<SwS>((cur, [t, s]) => (f >= t ? s : cur), 'on');
  const col = st === 'off' ? GREY : st === 'green' ? C.green : C.violet;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 34, width: 140, height: 68, boxSizing: 'border-box', borderRadius: 40, background: soft(col, '33'), border: `6px solid ${col}`, opacity: p }}>
      <div style={{ position: 'absolute', top: 6, left: st === 'off' ? 6 : 76, width: 44, height: 44, borderRadius: '50%', background: col }} />
    </div>
  );
};

// =====================================================================
// intro
// =====================================================================
const q12 = (s: string, a: number, step: number): TC[] => [
  { ch: '0' },
  { ch: '.' },
  ...s.split('').map((ch, i) => ({ ch, at: a + i * step, pre: '?' })),
];

const Intro: SceneComponent = ({ scene }) => {
  const c7 = q12('142857142857', wf(scene, 0, 'repeating'), 4);
  const c1001 = q12('000999000999', wf(scene, 0, 'so does'), 4);
  const x0 = 540;
  return (
    <>
      <TexA x={110} y={215} tex={T`\dfrac{1}{7} =`} size={90} />
      <TexA x={110} y={545} tex={T`\dfrac{1}{1001} =`} size={90} />
      <Tape x={x0} y={292} cells={c7} />
      <Tape x={x0} y={622} cells={c1001} />
      <Br x={x0} y={292} cells={c7} i0={2} i1={7} color={C.primary} label="6 digits" start={wf(scene, 0, 'six digits')} />
      <Br x={x0} y={292} cells={c7} i0={8} i1={13} color={C.violet} label="6 digits" start={wf(scene, 0, 'six digits', 1, 14)} />
      <Br x={x0} y={622} cells={c1001} i0={2} i1={7} color={C.primary} label="6 digits" start={wf(scene, 0, 'thousand', 0, 14)} />
      <Br x={x0} y={622} cells={c1001} i0={8} i1={13} color={C.violet} label="6 digits" start={wf(scene, 0, 'thousand', 0, 28)} />
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={150} w={1400} start={2} h1={wf(scene, 1, 'positive')} h2={wf(scene, 2, 'starting')} h3={wf(scene, 3, 'shortest')} />
    <ChoiceRow
      x={433}
      y={655}
      lit={(i) => [wf(scene, 4, 'a'), wf(scene, 4, 'b'), wf(scene, 4, 'c'), wf(scene, 5, 'd'), wf(scene, 5, 'e')][i]}
    />
  </>
);

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const x0 = 480;
  const y0 = 650;
  const c3: TC[] = [{ ch: '0' }, { ch: '.' }, ...digits('33333333', wf(scene, 0, 'three three three'), 5)];
  const c6: TC[] = [{ ch: '0' }, { ch: '.' }, ...digits('16666666', l(2, 0.3), 5).map((c, i) => (i === 0 ? { ...c, bg: soft(C.amber, '33'), ring: C.amber } : c))];
  const g1 = fadeTo(f, l(2, 0), 0, 12);
  const g2 = fadeTo(f, l(3, 0), 0, 12);
  const nl = ease(f, l(3, 0.1), 14);
  return (
    <>
      <QCard x={50} y={124} w={1820} size={48} start={-30} />
      <ChoiceRow x={470} y={438} lit={() => -30} size={52} />
      <div style={{ opacity: g1 }}>
        <TexA x={120} y={573} tex={T`\dfrac{1}{3} =`} size={90} start={wf(scene, 0, 'one third')} />
        <Tape x={x0} y={y0} cells={c3} />
        <Txt x={x0 + tapeW(c3, 64) + 12} y={y0 + 10} size={72} color={C.muted} start={wf(scene, 0, 'forever')}>…</Txt>
        <Br x={x0} y={y0} cells={c3} i0={2} i1={3} color={GREY} label="33 also repeats" start={wf(scene, 1, 'three three')} strike />
        <Br x={x0} y={y0} cells={c3} i0={2} i1={2} color={C.green} below label="shortest block: 1 digit" start={wf(scene, 1, 'single digit')} />
      </div>
      <div style={{ opacity: g2 }}>
        <TexA x={120} y={573} tex={T`\dfrac{1}{6} =`} size={90} start={l(2, 0.05)} />
        <Tape x={x0} y={y0} cells={c6} />
        <Txt x={x0 + tapeW(c6, 64) + 12} y={y0 + 10} size={72} color={C.muted} start={l(2, 0.5)}>…</Txt>
        <Br x={x0} y={y0} cells={c6} i0={2} i1={2} color={C.amber} label="delay" start={wf(scene, 2, 'delays')} />
        <Br x={x0} y={y0} cells={c6} i0={3} i1={3} color={C.green} below label="block: 1 digit" start={wf(scene, 2, 'sixes')} />
        <Chip x={1560} y={y0 + 40} label="n = 6 ✗" size={56} ring={C.red} color={C.red} start={wf(scene, 2, 'delays', 0, 10)} />
      </div>
      <Txt x={110} y={605} size={64} start={l(3, 0.05)}>n =</Txt>
      <Svg>
        {nl > 0.01 && <line x1={260} y1={720} x2={260 + 1570 * nl} y2={720} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />}
        {nl > 0.95 && <path d="M1790 690 L1840 720 L1790 750" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </Svg>
      {range(8).map((i) => (
        <Chip key={i} x={340 + i * 200} y={640} label={i + 1} size={56} start={wf(scene, 3, 'testing') + i * 9} />
      ))}
      <Txt x={960} y={765} w={1200} align="center" size={60} color={C.red} start={wf(scene, 3, 'never')}>no upper limit: it never ends</Txt>
    </>
  );
};

// =====================================================================
// pause 1 / 2
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1180} size={48} start={0} />
    <div style={{ position: 'absolute', left: 90, top: 560, width: 1180, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((t, i) => (
        <div key={i} style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 22, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: C.violet, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: 60, fontWeight: 900 }}>{t}</span>
        </div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1540} y={540} tick={TICK} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={270} w={1180} size={52} len="4" start={0} />
    <Countdown scene={scene} seconds={5} x={1540} y={540} tick={TICK} />
  </>
);

// =====================================================================
// sol1-nines
// =====================================================================
const Sol1Nines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const gA = fadeTo(f, l(2, 0), 0, 12);
  const gB = fadeTo(f, l(4, 0), 0, 12);
  const gF = fadeTo(f, l(3, 0), 0, 12);
  const gG = fadeTo(f, l(6, 0), 0, 14);
  const dg = sq(scene, 0, 'one four two eight five seven');
  const rep = wf(scene, 0, 'repeating');
  const ca: TC[] = [
    { ch: '0', at: wf(scene, 0, 'zero') },
    { ch: '.', at: wf(scene, 0, 'point') },
    ...'142857142'.split('').map((ch, i) => ({ ch, at: i < 6 ? dg[i] : rep + (i - 6) * 5, o: i < 6 ? 1 : 0.35 })),
  ];
  const c1001: TC[] = [
    { ch: '0', at: wf(scene, 6, 'six') },
    { ch: '.', at: wf(scene, 6, 'six') },
    ...digits('000999000', wf(scene, 6, 'six', 0, 6), 5).map((c, i) => (i < 3 ? { ...c, bg: soft(C.amber, '33'), ring: C.amber } : { ...c, o: i >= 6 ? 0.35 : 1 })),
  ];
  const ruleP = ease(f, wf(scene, 3, 'minus'), 14);
  return (
    <>
      <div style={{ opacity: gA }}>
        <TexA x={130} y={222} tex={T`\dfrac{1}{7} =`} size={80} start={wf(scene, 0, 'one over seven')} />
        <Tape x={410} y={278} cells={ca} />
        <Br x={410} y={278} cells={ca} i0={2} i1={7} color={C.primary} label="6 digits" start={wf(scene, 1, 'six digits')} />
        <Chip x={1530} y={318} label="n = 7 ✓" size={56} ring={C.green} color={C.green} start={wf(scene, 1, 'counts')} />
      </div>
      <div style={{ opacity: gG }}>
        <div style={{ opacity: gF }}><TexA x={960} y={125} w={1700} align="center" tex={T`\dfrac{1}{n} = \dfrac{\text{block}}{\text{six } 9\text{s}}`} size={80} start={wf(scene, 2, 'rule')} /></div>
        <div style={{ opacity: gB }}>
          <TexA x={960} y={120} w={1700} align="center" tex={T`\phantom{-}1000000 \times \dfrac{1}{7} = 142857.\overline{142857}`} size={64} start={wf(scene, 3, 'million')} />
          <TexA x={960} y={320} w={1700} align="center" tex={T`-\phantom{000000}1 \times \dfrac{1}{7} = \phantom{14285}0.\overline{142857}`} size={64} start={wf(scene, 3, 'minus')} />
          <div style={{ position: 'absolute', left: 300, top: 500, width: 1320 * ruleP, height: 6, background: C.muted, borderRadius: 3 }} />
          <TexA x={960} y={530} w={1700} align="center" tex={T`\text{leaves } \textcolor{#21c45d}{142857}`} size={72} start={wf(scene, 3, 'leaves')} />
        </div>
        <Parts
          x={960}
          y={200}
          w={1700}
          items={[
            [tx(T`n \times \text{block}`, 90), wf(scene, 4, 'times')],
            [tx(T`\;=\;999999`, 90), wf(scene, 4, 'nine hundred')],
          ]}
        />
        <Chip x={560} y={480} label="n divides 999999" size={56} ring={C.green} color={C.green} start={wf(scene, 5, 'divides')} />
        <Txt x={992} y={403} w={160} align="center" size={110} color={C.muted} start={wf(scene, 5, 'backwards')}>⇄</Txt>
        <Chip x={1370} y={480} label="6 digits repeat" size={56} ring={C.primary} color={C.primary} start={wf(scene, 5, 'backwards')} />
      </div>
      <TexA x={960} y={150} w={1700} align="center" tex={T`1001 \times 999 = 999999`} size={80} start={l(6, 0.1)} />
      <TexA x={110} y={406} tex={T`\dfrac{1}{1001} =`} size={80} start={wf(scene, 6, 'six digits')} />
      <Tape x={500} y={470} cells={c1001} />
      <Br x={500} y={470} cells={c1001} i0={2} i1={7} color={C.primary} label="6 digits" start={wf(scene, 6, 'digits')} />
      <Br x={500} y={470} cells={c1001} i0={2} i1={4} color={C.amber} below label="zeros in front" start={wf(scene, 6, 'zeros')} />
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const PX = { root: [1110, 170], a: [720, 380], b: [1500, 380], l27: [440, 580], l37: [1000, 580], l7: [1260, 580], l11: [1500, 580], l13: [1740, 580] } as const;

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = fadeTo(f, l(5, 0), 0, 12);
  const line = (a: readonly number[], b: readonly number[], s: number) => {
    const p = ease(f, s, 14);
    if (p <= 0) return null;
    return <line x1={a[0]} y1={a[1] + 46} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + 46 + (b[1] - 46 - 46 - a[1]) * p} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />;
  };
  const t0 = wf(scene, 0, 'nine hundred');
  const t1001 = wf(scene, 0, 'one thousand');
  const t27 = wf(scene, 1, 'twenty seven');
  const t37 = wf(scene, 1, 'thirty seven');
  const t7 = wf(scene, 2, 'seven');
  const t11 = wf(scene, 2, 'eleven');
  const t13 = wf(scene, 2, 'thirteen');
  const dial = sq(scene, 3, 'none one two all');
  const sws = sq(scene, 4, 'seven eleven thirteen thirty');
  const prod = sq(scene, 5, 'four two two two two sixty');
  const dl = ['none', '3', '3×3', '3×3×3'];
  return (
    <>
      <div style={{ opacity: g }}>
        <Svg>
          {line(PX.root, PX.a, t0)}
          {line(PX.root, PX.b, t1001)}
          {line(PX.a, PX.l27, t27)}
          {line(PX.a, PX.l37, t37)}
          {line(PX.b, PX.l7, t7)}
          {line(PX.b, PX.l11, t11)}
          {line(PX.b, PX.l13, t13)}
        </Svg>
        <Chip x={PX.root[0]} y={PX.root[1]} label="999999" size={72} ring={C.violet} start={wf(scene, 0, 'six')} />
        <Chip x={PX.a[0]} y={PX.a[1]} label="999" size={64} start={t0} />
        <Chip x={PX.b[0]} y={PX.b[1]} label="1001" size={64} start={t1001} />
        <Chip x={PX.l27[0]} y={PX.l27[1]} label="27" size={64} ring={C.primary} start={t27} />
        <Chip x={PX.l37[0]} y={PX.l37[1]} label="37" size={64} ring={C.primary} start={t37} />
        <Chip x={PX.l7[0]} y={PX.l7[1]} label="7" size={64} ring={C.primary} start={t7} />
        <Chip x={PX.l11[0]} y={PX.l11[1]} label="11" size={64} ring={C.primary} start={t11} />
        <Chip x={PX.l13[0]} y={PX.l13[1]} label="13" size={64} ring={C.primary} start={t13} />
        {dl.map((d, i) => {
          const xs = [190, 342, 480, 675];
          return <Chip key={d} x={xs[i]} y={690} label={d} size={48} ring={C.violet} start={dial[i]} />;
        })}
        <Txt x={440} y={760} w={600} align="center" size={60} color={C.green} start={wf(scene, 4, 'four')}>4 choices</Txt>
        {[
          [PX.l37[0], sws[3]],
          [PX.l7[0], sws[0]],
          [PX.l11[0], sws[1]],
          [PX.l13[0], sws[2]],
        ].map(([x, s]) => (
          <div key={x}>
            <Chip x={x} y={690} label="in / out" size={48} ring={C.violet} start={s} />
            <Txt x={x} y={745} w={200} align="center" size={64} color={C.green} start={s + 8}>2</Txt>
          </div>
        ))}
      </div>
      <Parts
        x={960}
        y={330}
        w={1700}
        items={[
          [tx('4', 110), prod[0]],
          [tx(T`{}\times 2`, 110), prod[1]],
          [tx(T`{}\times 2`, 110), prod[2]],
          [tx(T`{}\times 2`, 110), prod[3]],
          [tx(T`{}\times 2`, 110), prod[4]],
          [tx(T`\;=\;${col(C.green, '64')}`, 110), prod[5]],
        ]}
      />
      <Txt x={960} y={520} w={1400} align="center" size={64} color={C.muted} start={wf(scene, 5, 'divisors')}>divisors of 999999</Txt>
    </>
  );
};

// =====================================================================
// sol1-shorter / sol1-answer: the two divisor lists
// =====================================================================
const LEFT = [1, 3, 9, 11, 33, 99];
const R1 = [1, 3, 9, 27];
const R2 = [37, 111, 333, 999];
const lx = (i: number) => 60 + i * 145;
const rx = (k: number) => 1130 + k * 185;
const LY = 530;
const RY1 = 530;
const RY2 = 645;

const Sol1Shorter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lt = sq(scene, 3, 'six one three nine eleven thirty three ninety nine');
  const rt = sq(scene, 5, 'eight one three nine twenty seven times thirty seven');
  const fadeRuler = fadeTo(f, l(2, 0), 0, 12);
  const tens = wf(scene, 4, 'divisor');
  const ring9 = ease(f, tens, 10) > 0.5;
  const unit = 150;
  const mx = (k: number) => 300 + k * unit;
  return (
    <>
      {[
        [1, 6],
        [2, 3],
        [3, 2],
      ].map(([g, n], b) => {
        const bx = 160 + b * 560;
        return (
          <div key={b}>
            {range(n).map((k) => (
              <Abs key={k} x={bx + k * (g * 52 + 4)} y={150} start={wf(scene, 0, 'fit') + b * 14 + k * 2}>
                <div style={{ width: g * 52 - 4, height: 64, boxSizing: 'border-box', borderRadius: 14, background: k % 2 ? soft(C.violet, '33') : soft(C.primary, '33'), border: `4px solid ${k % 2 ? C.violet : C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{g}</div>
              </Abs>
            ))}
          </div>
        );
      })}
      <div style={{ opacity: fadeRuler * ease(f, l(1, 0), 12) }}>
        <Svg>
          <line x1={mx(0)} y1={520} x2={mx(8)} y2={520} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
          {[4, 6].map((k) => (
            <line key={k} x1={mx(k)} y1={490} x2={mx(k)} y2={550} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          ))}
        </Svg>
        <Txt x={mx(4)} y={400} w={120} align="center" size={64} color={C.violet} start={wf(scene, 1, 'four')}>4</Txt>
        <Txt x={mx(6)} y={400} w={120} align="center" size={64} color={C.violet} start={wf(scene, 1, 'six')}>6</Txt>
        <Br x={mx(4)} y={560} cells={[{ ch: ' ' }]} i0={0} i1={0} color={C.green} below start={wf(scene, 1, 'gap')} bw={2 * unit} />
        <Txt x={mx(5)} y={660} w={200} align="center" size={64} color={C.green} start={wf(scene, 1, 'gap')}>2</Txt>
        <Txt x={960} y={745} w={1700} align="center" size={52} color={C.ink} start={wf(scene, 1, 'gap', 0, 6)}>repeats after 4 and after 6, so it repeats after 2</Txt>
      </div>
      <TexA x={170} y={255} tex={T`1 \text{ digit} \to 9`} size={56} start={wf(scene, 2, 'divides nine', 1)} />
      <TexA x={730} y={255} tex={T`2 \text{ digits} \to 99`} size={56} start={wf(scene, 2, 'ninety nine')} />
      <TexA x={1290} y={255} tex={T`3 \text{ digits} \to 999`} size={56} start={wf(scene, 2, 'nine hundred')} />
      <Txt x={462} y={390} w={700} align="center" size={50} color={C.violet} start={lt[0] - 10}>divisors of 99</Txt>
      {LEFT.map((v, i) => (
        <Chip key={v} x={lx(i) + 40} y={LY} label={v} size={52} start={lt[[1, 2, 3, 4, 6, 7][i]]} ring={i < 3 && ring9 ? C.violet : C.line} bg={i < 3 && ring9 ? soft(C.violet, '22') : C.card} />
      ))}
      <Abs x={662} y={385} start={lt[0]}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>6</div>
      </Abs>
      <Txt x={380} y={610} w={600} align="center" size={50} color={C.violet} start={tens}>1, 3, 9: divisors of 9</Txt>
      <Txt x={1400} y={390} w={700} align="center" size={50} color={C.violet} start={rt[0] - 10}>divisors of 999</Txt>
      {R1.map((v, k) => (
        <Chip key={v} x={rx(k)} y={RY1} label={v} size={52} start={rt[[1, 2, 3, 4][k]]} />
      ))}
      {R2.map((v, k) => (
        <Chip key={v} x={rx(k)} y={RY2} label={v} size={52} start={rt[6] + k * 4} ring={C.primary} />
      ))}
      <Txt x={rx(0) - 190} y={RY2 - 36} size={52} color={C.primary} start={rt[6]}>× 37</Txt>
      <Abs x={1620} y={385} start={rt[0]}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>8</div>
      </Abs>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const glow = sq(scene, 0, 'one three nine');
  const e1 = sq(scene, 1, 'six eight minus three eleven');
  const e2 = sq(scene, 2, 'sixty minus eleven fifty');
  const bT = wf(scene, 2, 'choice b', 1);
  const strikeL = e1[0];
  const strikeR = e1[1];
  const dim = e1[2];
  const gl = (i: number) => (i < 3 && f >= glow[i] ? C.violet : C.line);
  return (
    <>
      <Txt x={462} y={390} w={700} align="center" size={50} color={C.violet} start={-30}>divisors of 99</Txt>
      {[[662, 6], [1620, 8]].map(([x, n]) => (
        <Abs key={n} x={x} y={385} start={-30}>
          <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
        </Abs>
      ))}
      <Txt x={1400} y={390} w={700} align="center" size={50} color={C.violet} start={-30}>divisors of 999</Txt>
      {LEFT.map((v, i) => {
        const st = ease(f, strikeL + i * 3, 8) > 0.5;
        return <Chip key={v} x={lx(i) + 40} y={LY} label={v} size={52} start={-30} ring={st ? C.red : gl(i)} strike={st} o={st ? 0.4 : 1} />;
      })}
      {R1.map((v, k) => {
        const shared = k < 3;
        const st = !shared && ease(f, strikeR, 8) > 0.5;
        const dm = shared ? 1 - 0.65 * ease(f, dim, 10) : 1;
        return <Chip key={v} x={rx(k)} y={RY1} label={v} size={52} start={-30} ring={st ? C.red : gl(k)} strike={st} o={st ? 0.4 : dm} />;
      })}
      {R2.map((v, k) => {
        const st = ease(f, strikeR + (k + 1) * 3, 8) > 0.5;
        return <Chip key={v} x={rx(k)} y={RY2} label={v} size={52} start={-30} ring={st ? C.red : C.primary} strike={st} o={st ? 0.4 : 1} />;
      })}
      <Txt x={rx(0) - 190} y={RY2 - 36} size={52} color={C.primary} start={-30}>× 37</Txt>
      <Parts
        x={960}
        y={110}
        w={1500}
        items={[
          [tx('6', 80), e1[0]],
          [tx(T`\;+\;8`, 80), e1[1]],
          [tx(T`\;-\;3`, 80), e1[2]],
          [tx(T`\;=\;11`, 80), e1[3]],
        ]}
      />
      <Parts
        x={960}
        y={235}
        w={1500}
        items={[
          [tx('64', 80), e2[0]],
          [tx(T`\;-\;11`, 80), e2[1]],
          [tx(T`\;=\;${col(C.green, '53')}`, 80), e2[2]],
        ]}
      />
      <Chip x={960} y={790} label="B  53 ✓" size={72} ring={C.green} color={C.green} start={bT} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// =====================================================================
// sol2
// =====================================================================
const SWX = { s27: 300, s37: 640, s7: 980, s11: 1280, s13: 1580 };

const Col: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    {children}
    <div style={{ fontSize: 50, fontWeight: 900, color: C.muted, whiteSpace: 'pre', paddingLeft: label === '11' || label === '37' ? 160 : 0 }}>{label}</div>
  </div>
);

const Bin: React.FC<{ x: number; y?: number; w?: number; h?: number; start: number; ring: string; title: string; children?: React.ReactNode }> = ({ x, y = 365, w = 560, h = 385, start, ring, title, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} ring={ring} style={{ padding: '18px 24px' }}>
    <div style={{ fontSize: 50, fontWeight: 900, color: ring, textAlign: 'center' }}>{title}</div>
    {children}
  </Card>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g3 = fadeTo(f, l(4, 0), 0, 12);
  const g12 = fadeTo(f, l(3, 0), 0, 12);
  const g8 = fadeTo(f, l(8, 0), 0, 12);
  const s7 = wf(scene, 1, 'seven');
  const s13 = wf(scene, 1, 'thirteen');
  const g7 = wf(scene, 2, 'seven');
  const g13 = wf(scene, 2, 'thirteen');
  const off = wf(scene, 3, 'neither');
  const t3 = sq(scene, 3, 'four two two sixteen forty');
  const e11 = wf(scene, 4, 'eleven');
  const e11b = wf(scene, 5, 'eleven');
  const e27 = wf(scene, 5, 'twenty');
  const e37 = wf(scene, 5, 'thirty');
  const b3 = [wf(scene, 6, 'twenty seven'), wf(scene, 6, 'thirty seven'), wf(scene, 6, 'one hundred eleven'), wf(scene, 6, 'three hundred thirty'), wf(scene, 6, 'nine hundred ninety')];
  const e7 = sq(scene, 7, 'forty five fifty');
  const chipsB3 = ['11×27', '11×37', '11×111', '11×333', '11×999'];
  return (
    <>
      <div style={{ opacity: g8 }}>
        <Chip x={SWX.s27} y={190} label="27" size={64} ring={C.primary} start={l(0, 0.1)} />
        <Chip x={SWX.s37} y={190} label="37" size={64} ring={C.primary} start={l(0, 0.2)} />
        <Chip x={SWX.s7} y={190} label="7" size={64} ring={C.primary} start={l(0, 0.3)} />
        <Chip x={SWX.s11} y={190} label="11" size={64} ring={C.primary} start={l(0, 0.4)} />
        <Chip x={SWX.s13} y={190} label="13" size={64} ring={C.primary} start={l(0, 0.5)} />
        <Sw x={SWX.s27} y={285} start={l(0, 0.15)} ev={[[e27, 'off'], [b3[0], 'on']]} />
        <Sw x={SWX.s37} y={285} start={l(0, 0.25)} ev={[[e37, 'off'], [b3[1], 'on']]} />
        <Sw x={SWX.s7} y={285} start={l(0, 0.35)} ev={[[g7, 'green'], [off, 'off']]} />
        <Sw x={SWX.s11} y={285} start={l(0, 0.45)} ev={[[e11, 'off'], [e11b, 'on']]} />
        <Sw x={SWX.s13} y={285} start={l(0, 0.55)} ev={[[g13, 'green'], [off, 'off']]} />
        <div style={{ opacity: g12 }}>
          <TexA x={300} y={400} tex={T`7 \nmid 9,\ 99,\ 999`} size={64} start={s7} />
          <TexA x={300} y={520} tex={T`13 \nmid 9,\ 99,\ 999`} size={64} start={s13} />
          <TexA x={300} y={660} tex={T`\text{7 or 13 inside} \to 6 \text{ digits}`} size={64} start={wf(scene, 2, 'six')} />
        </div>
        <div style={{ opacity: g3 }}>
          <Parts
            x={960}
            y={430}
            w={1500}
            items={[
              [<Col key="a" label="3s">{tx('4', 110)}</Col>, t3[0]],
              [<Col key="b" label="11">{tx(T`{}\times 2`, 110)}</Col>, t3[1]],
              [<Col key="c" label="37">{tx(T`{}\times 2`, 110)}</Col>, t3[2]],
              [<Col key="d" label=" ">{tx(T`\;=\;16`, 110)}</Col>, t3[3]],
            ]}
          />
          <Parts x={960} y={680} w={1500} items={[[tx(T`64 - 16 = ${col(C.green, '48')}`, 90), t3[4]]]} />
        </div>
        <Bin x={60} start={wf(scene, 4, 'eleven')} ring={C.red} title="no 11 inside">
          <div style={{ marginTop: 26, textAlign: 'center', opacity: ease(f, wf(scene, 4, 'divides'), 10) }}><span style={{ fontSize: 58, fontWeight: 900 }}>n divides 999</span></div>
          <div style={{ marginTop: 26, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red, opacity: ease(f, wf(scene, 4, 'short'), 10) }}>too short ✗</div>
        </Bin>
        <Bin x={680} start={e11b} ring={C.red} title="11, no 27 or 37">
          <div style={{ marginTop: 8, display: 'flex', gap: 14, justifyContent: 'center' }}>
            {[11, 33, 99].map((v, i) => (
              <div key={v} style={{ opacity: ease(f, wf(scene, 5, 'divides') + i * 6, 10) }}>
                <span style={{ display: 'inline-block', lineHeight: 1.1, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 22px', fontSize: 52, fontWeight: 900 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 6, textAlign: 'center', opacity: ease(f, wf(scene, 5, 'divides'), 10) }}><span style={{ fontSize: 54, fontWeight: 900 }}>n divides 99</span></div>
          <div style={{ marginTop: 4, textAlign: 'center', fontSize: 54, fontWeight: 900, color: C.red, opacity: ease(f, wf(scene, 5, 'short'), 10) }}>too short ✗</div>
        </Bin>
        <Bin x={1300} start={b3[0] - 10} ring={C.green} title="11 with 27 or 37">
          <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            {chipsB3.map((c, i) => (
              <div key={c} style={{ opacity: ease(f, b3[i], 10) }}>
                <span style={{ display: 'inline-block', lineHeight: 1.1, background: C.card, border: `5px solid ${C.green}`, borderRadius: 999, padding: '2px 20px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{c}</span>
              </div>
            ))}
          </div>
        </Bin>
        <Abs x={1800} y={330} start={e7[1]}>
          <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>5</div>
        </Abs>
        <Parts x={960} y={775} w={1500} items={[[tx('48', 72), e7[0]], [tx(T`\;+\;5`, 72), e7[1]], [tx(T`\;=\;${col(C.green, '53')}`, 72), e7[2]]]} />
      </div>
      <Card x={300} y={270} w={1320} start={l(8, 0.05)} ring={C.primary} style={{ textAlign: 'center', padding: '22px 20px' }}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>nines test: <span style={{ color: C.primary }}>count fast</span></span>
      </Card>
      <Card x={300} y={470} w={1320} start={wf(scene, 8, 'why', 0, -10)} ring={C.violet} style={{ textAlign: 'center', padding: '22px 20px' }}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>primes inside: <span style={{ color: C.violet }}>see why</span></span>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; h: number; w?: number; letter: string; start: number; children: React.ReactNode }> = ({ x, y, h, w = 880, letter, start, children }) => (
  <Card x={x} y={y} w={w} h={h} start={start} ring={C.red} style={{ padding: '18px 24px 18px 124px' }}>
    <div style={{ position: 'absolute', left: 26, top: 22, width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </Card>
);

const Op: React.FC<{ start: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, children, style }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 12), ...style }}>{children}</div>;
};

const Pill: React.FC<{ label: React.ReactNode; ring: string; strike?: boolean }> = ({ label, ring, strike }) => (
  <span style={{ display: 'inline-block', border: `5px solid ${ring}`, borderRadius: 999, padding: '0 24px', fontSize: 52, fontWeight: 900, color: ring, textDecoration: strike ? 'line-through' : undefined, textDecorationColor: C.red, textDecorationThickness: 6 }}>{label}</span>
);
const RedT: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.red }) => <span style={{ display: 'inline-block', lineHeight: 1.1, fontSize: 50, fontWeight: 900, color }}>{children}</span>;

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = sq(scene, 4, 'six eight one three nine');
  const row = { display: 'flex', alignItems: 'center', gap: 22, marginTop: 4 } as const;
  return (
    <>
      <TrapCard x={60} y={128} h={346} letter="E" start={l(0, 0.05)}>
        <Op start={l(0, 0.1)}>{tx('64', 72)}</Op>
        <Op start={wf(scene, 0, 'even three', 1)} style={row}>
          <Pill label="3" ring={C.red} />
          {tx(T`\dfrac{1}{3} = 0.333\ldots`, 56)}
        </Op>
        <Op start={wf(scene, 0, 'one digit')} style={{ marginTop: 3 }}><RedT>1 digit, not 6</RedT></Op>
      </TrapCard>
      <TrapCard x={980} y={128} h={346} letter="D" start={l(1, 0.05)}>
        <Op start={l(1, 0.1)}>{tx(T`64 - 1 = 63`, 72)}</Op>
        <Op start={wf(scene, 1, 'number one', 1)} style={row}>
          <Pill label="1" ring={C.green} strike />
          <RedT color={C.green}>thrown out</RedT>
        </Op>
        <Op start={wf(scene, 1, 'ten')}>
          <RedT>10 still there:</RedT>
          <div style={{ display: 'flex', gap: 11, fontSize: 48, lineHeight: 1.1, fontWeight: 900, color: C.red }}>
            {[3, 9, 11, 27, 33, 37, 99, 111, 333, 999].map((v) => <span key={v}>{v}</span>)}
          </div>
        </Op>
      </TrapCard>
      <TrapCard x={60} y={488} h={346} letter="C" start={l(2, 0.05)}>
        <Op start={l(2, 0.1)}>{tx(T`64 - 10 = 54`, 64)}</Op>
        <Op start={wf(scene, 2, 'keeping')} style={row}>
          <Pill label="1" ring={C.red} />
          <RedT>left over</RedT>
          <Op start={wf(scene, 3, 'one over one')}>{tx(T`\dfrac{1}{1} = 1`, 56)}</Op>
        </Op>
        <Op start={wf(scene, 3, 'no six')} style={{ marginTop: 10 }}><RedT>no block at all</RedT></Op>
      </TrapCard>
      <TrapCard x={980} y={488} h={346} letter="A" start={l(4, 0.05)}>
        <Op start={a[0]}>{tx(T`64 - 6 - 8 = 50`, 72)}</Op>
        <Op start={a[2]} style={row}>
          {[1, 3, 9].map((v, i) => (
            <Op key={v} start={a[2 + i]}><Pill label={v} ring={C.red} strike /></Op>
          ))}
        </Op>
        <Op start={a[4]}><RedT>each crossed out twice</RedT></Op>
      </TrapCard>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => <QCard x={260} y={260} w={1400} size={56} len="4" start={at(scene, 0, 0.1)} />;

const V1 = [1, 3, 9, 11, 33, 99];
const V2 = [101, 303, 909, 1111, 3333, 9999];

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const six = wf(scene, 1, 'six');
  const times = wf(scene, 1, 'times');
  const st = wf(scene, 3, 'cross');
  const g12 = fadeTo(f, l(4, 0), 0, 12);
  const vx = (i: number) => 300 + i * 200;
  const bx = [130, 650, 1170];
  const box = (w: number, c: string, bad = false) => ({ width: w * 64 - 4, height: 64, boxSizing: 'border-box' as const, borderRadius: 14, background: soft(bad ? C.red : c, '33'), border: `4px solid ${bad ? C.red : c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 });
  return (
    <>
      <TexA x={170} y={140} tex={T`9999 = 99 \times 101`} size={72} start={l(0, 0.3)} />
      <Txt x={60} y={296} size={50} color={C.muted} start={six}>× 1</Txt>
      <Txt x={60} y={436} size={50} color={C.muted} start={times}>× 101</Txt>
      {V1.map((v, i) => {
        const s = ease(f, st + i * 3, 8) > 0.5;
        return <Chip key={v} x={vx(i) + 70} y={330} label={v} size={52} start={six + i * 4} ring={s ? C.red : C.line} strike={s} o={s ? 0.4 : 1} />;
      })}
      {V2.map((v, i) => {
        const g = f >= wf(scene, 4, 'six', 0, 0) ? C.green : C.line;
        return <Chip key={v} x={vx(i) + 70} y={470} label={v} size={52} start={times + i * 4} ring={g} bg={g === C.green ? soft(C.green, '22') : C.card} />;
      })}
      <div style={{ opacity: g12 }}>
        <TexA x={960} y={560} w={1200} align="center" tex={T`6 \times 2 = 12`} size={72} start={wf(scene, 1, 'twelve')} />
      </div>
      <TexA x={960} y={560} w={1200} align="center" tex={T`12 - 6 = ${col(C.green, '6')}`} size={72} start={wf(scene, 4, 'twelve')} />
      <Txt x={1500} y={296} w={380} size={50} color={C.red} start={st + 20}>6 crossed out</Txt>
      <Txt x={1500} y={436} w={380} size={50} color={C.green} start={wf(scene, 4, 'six')}>6 left</Txt>
      {[
        [1, 4, 0],
        [2, 2, 0],
      ].map(([g, n], b) => (
        <div key={b}>
          {range(n).map((k) => (
            <Abs key={k} x={bx[b] + k * (g * 64 + 4)} y={720} start={wf(scene, 2, b ? 'one or two' : 'fit', 0, 0) + b * 14 + k * 3}>
              <div style={box(g, b ? C.violet : C.primary)}>{g}</div>
            </Abs>
          ))}
        </div>
      ))}
      <Abs x={bx[2]} y={720} start={wf(scene, 2, 'four')}>
        <div style={{ display: 'flex', gap: 4 }}>
          <div style={box(3, C.red, true)}>3</div>
          <div style={box(1, C.red, true)}>1</div>
        </div>
      </Abs>
      <Txt x={bx[2] + 270} y={718} size={50} color={C.red} start={wf(scene, 2, 'four', 0, 6)}>3 doesn't fit</Txt>
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g0 = fadeTo(f, l(1, 0), 0, 14);
  const cr = wf(scene, 1, 'cross');
  const cnt = wf(scene, 1, 'count');
  return (
    <>
      <div style={{ opacity: g0 }}>
        <TexA x={960} y={150} w={1500} align="center" tex={T`7 \text{ divides } 999999`} size={80} start={wf(scene, 0, 'fewest')} />
        <TexA x={960} y={290} w={1500} align="center" tex={T`7 \text{ doesn't divide } 9,\ 99,\ 999`} size={80} start={wf(scene, 0, 'fewest', 0, 8)} />
        <Card x={300} y={480} w={1320} start={wf(scene, 0, 'block')} ring={C.violet} style={{ textAlign: 'center', padding: '26px 40px' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>fewest <span style={{ color: C.violet }}>9s</span> = block length</span>
        </Card>
      </div>
      {range(64).map((i) => {
        const sx = i % 8;
        const sy = Math.floor(i / 8);
        const gone = i >= 53 && ease(f, cr + (i - 53) * 3, 8) > 0.5;
        return <Abs key={i} x={200 + sx * 62} y={150 + sy * 62} start={cnt + i / 2}><div style={{ width: 46, height: 46, borderRadius: '50%', background: gone ? C.red : C.green, opacity: gone ? 0.35 : 1 }} /></Abs>;
      })}
      <Parts x={1250} y={300} w={900} items={[[tx(T`64 - 11 = ${col(C.green, '53')}`, 90), cr]]} />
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
  'sol1-nines': Sol1Nines,
  'sol1-count': Sol1Count,
  'sol1-shorter': Sol1Shorter,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Spot Them All", 1/n = 0. then six "?" boxes under a bracket, then the same six fainter. No numbers, no answer.
export const Thumb: React.FC = () => {
  const box = (o: number, i: number) => (
    <div key={i} style={{ width: 44, height: 64, borderRadius: 11, background: soft(GREY, '22'), border: `4px solid ${soft(GREY, '77')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900, color: GREY, opacity: o }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spot Them', <span style={{ color: C.red }}>All</span>]}>
      <div style={{ textAlign: 'center' }}>
        <Tex tex={T`\dfrac{1}{n} = 0.`} size={110} />
        <div style={{ position: 'relative', marginTop: 140, display: 'flex', gap: 6, justifyContent: 'center' }}>
          {range(6).map((i) => box(1, i))}
          {range(6).map((i) => box(0.35, i + 6))}
          <div style={{ position: 'absolute', left: 0, width: 6 * 50 - 6, top: -34, height: 22, borderLeft: `8px solid ${C.violet}`, borderRight: `8px solid ${C.violet}`, borderTop: `8px solid ${C.violet}` }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>?</div>
          </div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
