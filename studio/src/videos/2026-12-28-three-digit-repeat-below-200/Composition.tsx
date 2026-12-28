import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-digit-repeat-below-200';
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

const digits = (s: string, a: number, step: number, colorFn?: (i: number) => Partial<TC>): TC[] =>
  s.split('').map((ch, i) => ({ ch, at: a + i * step, ...(colorFn ? colorFn(i) : {}) }));

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; lim?: string; len?: string; h1?: number; h2?: number }> = ({ x, y, w, size = 52, start = 0, lim = '200', len = '3', h1, h2 }) => {
  const nl = <Tex tex={`n < ${lim}`} size={size} />;
  const blk = (
    <>
      shortest repeating block of exactly {len} digits
    </>
  );
  return (
    <Card x={x} y={y} w={w} start={start} style={{ padding: '26px 44px' }}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.55 }}>
        For how many positive integers {h1 === undefined ? nl : <Hl start={h1}>{nl}</Hl>} does the decimal for <Tex tex={T`\dfrac{1}{n}`} size={size} /> have a{' '}
        {h2 === undefined ? blk : <Hl start={h2} color={C.primary}>{blk}</Hl>}?
      </div>
    </Card>
  );
};

const CHOICES = ['3', '7', '9', '11', '13'];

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

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. Throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** Several KaTeX parts on one row, each fading in at its own frame (a total shows only when said). */
const Seq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; gap?: number; color?: string; center?: boolean }> = ({
  x, y, parts, size = 60, gap = 14, color, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => {
        const p = ease(f, s, 8);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
            <Tex tex={t} size={size} color={color} />
          </span>
        );
      })}
    </div>
  );
};

const Disc: React.FC<{ x: number; y: number; d?: number; bg?: string; size?: number; start: number; children: React.ReactNode }> = ({ x, y, d = 110, bg = C.violet, size = 58, start, children }) => (
  <Abs x={x - d / 2} y={y} start={start}>
    <div style={{ width: d, height: d, borderRadius: '50%', background: bg, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
  </Abs>
);

const mkTape = (s: string, ats: number[], ghost = 6): TC[] => [
  { ch: '0' },
  { ch: '.' },
  ...s.split('').map((ch, i) => ({ ch, at: ats[i], pre: i < ghost ? '?' : undefined, o: i < ghost ? 1 : 0.35 })),
];
const STATIC = -30; // a start frame long past: fully shown from frame 0

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, skip = 0, off = 0, nth = 0) => wf(scene, 0, p, skip, off, nth);
  const mk = (s: string, z: number, a: number, b: number) => mkTape(s, [z, a, b, b + 14, b + 20, b + 26, b + 34, b + 38, b + 42]);
  const c27 = mk('037037037', w('zero'), w('three'), w('seven', 0, 5, 1));
  const c37 = mk('027027027', w('zero', 0, 0, 1), w('two'), w('seven', 0, 5, 3));
  const x27 = 560 - tapeW(c27, 64) / 2;
  const x37 = 1360 - tapeW(c37, 64) / 2;
  const f = useCurrentFrame();
  const e = scene.lines[0].from + scene.lines[0].frames; // speech over: swap the figures for the question card (visible by frame 240)
  const fig = fadeTo(f, e, 0, 10);
  return (
    <>
      <div style={{ opacity: fig }}>
      <TexA x={560} y={120} w={400} align="center" tex={T`\dfrac{1}{27}`} size={120} start={w('one')} />
      <TexA x={1360} y={120} w={400} align="center" tex={T`\dfrac{1}{37}`} size={120} start={w('one', 0, 0, 1)} />
      <Tape x={x27} y={560} cells={c27} />
      <Tape x={x37} y={560} cells={c37} />
      <Br x={x27} y={560} cells={c27} i0={2} i1={4} color={C.primary} label="block" start={w('seven', 0, 8, 1)} />
      <Br x={x37} y={560} cells={c37} i0={2} i1={4} color={C.primary} label="block" start={w('seven', 0, 8, 3)} />
      </div>
      <QCard x={260} y={150} w={1400} start={e + 6} />
      <div style={{ opacity: 1 - fig }}><ChoiceRow x={470} y={640} lit={() => 1e9} /></div>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <QCard x={260} y={150} w={1400} start={STATIC} h1={w(1, 'n')} h2={w(2, 'exactly')} />
      <ChoiceRow x={470} y={640} lit={(i) => [w(3, 'a'), w(3, 'b'), w(3, 'c'), w(4, 'd'), w(4, 'e')][i]} />
    </>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const t0 = w(0, 'zero');
  const cells: TC[] = [{ ch: '0' }, { ch: '.' }, ...digits('33333333', t0, 7)];
  const x0 = 720;
  const y0 = 170;
  return (
    <>
      <TexA x={540} y={y0 - 50} tex={T`\dfrac{1}{3} =`} size={72} start={w(0, 'one third')} />
      <Tape x={x0} y={y0} cells={cells} />
      <Txt x={x0 + tapeW(cells, 64) + 12} y={y0 + 12} size={72} color={C.muted} start={w(0, 'forever', 0, -10)}>…</Txt>
      <Br x={x0} y={y0} cells={cells} i0={2} i1={2} color={C.green} label="shortest block: 1 digit" start={w(1, 'single')} />
      <Br x={x0} y={y0} cells={cells} i0={2} i1={4} color={GREY} below label="333 repeats too, but it is longer" start={w(1, 'even', 0, 8)} />
      <QCard x={85} y={385} w={1750} size={48} start={STATIC} h1={w(2, 'every n', 1)} h2={w(2, 'smallest')} />
      <ChoiceRow x={470} y={700} lit={() => STATIC} size={56} gap={20} />
    </>
  );
};

// =====================================================================
// pause 1
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1140} size={48} start={STATIC} />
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
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const g = fadeTo(f, at(scene, 6, 0), 0, 14);
  const z = w(0, 'zero point');
  const r = w(0, 'repeating');
  const ca: TC[] = [
    { ch: '0', at: z - 6 }, { ch: '.', at: z - 6 },
    ...['0', '2', '7', '0', '2', '7', '0', '2', '7'].map((ch, i): TC => ({ ch, at: i < 3 ? z + i * 7 : r + (i - 3) * 5, o: i >= 6 ? 0.35 : 1 })),
  ];
  const t3 = w(3, 'zero');
  const cb: TC[] = [
    { ch: '0', at: t3 }, { ch: '.', at: t3 },
    ...['0', '1', '3', '5', '1', '3', '5'].map((ch, i): TC => {
      const base = i === 0 ? t3 : w(3, 'one three five') + (i - 1) * 6;
      return i === 0 ? { ch, at: base, bg: soft(GREY, '33'), color: GREY } : { ch, at: base, o: i >= 4 ? 0.35 : 1 };
    }),
  ];
  const tt = w(4, 'five over');
  const cc: TC[] = [{ ch: '0', at: tt }, { ch: '.', at: tt }, ...digits('135135', tt + 4, 5).map((c, i) => ({ ...c, o: i >= 3 ? 0.35 : 1 }))];
  const ex: [number, number][] = [[74, w(6, 'strip')], [185, w(6, 'five')]];
  let cur = 0;
  ex.forEach(([, t], k) => {
    if (f >= t) cur = k;
  });
  const m = ease(f, w(6, 'strip'), 14);
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={420} y={135} tex={T`\dfrac{1}{37} =`} size={64} start={w(0, 'one over')} />
        <Tape x={700} y={170} cells={ca} />
        <Br x={700} y={170} cells={ca} i0={2} i1={4} color={C.primary} label="3 digits" start={w(1, 'three')} />
        <Chip x={1680} y={210} label="n = 37 ✓" size={56} ring={C.green} color={C.green} start={w(1, 'counts')} />
        <TexA x={250} y={325} tex={T`\dfrac{1}{74} = \dfrac{1}{37} \div 2`} size={56} start={w(2, 'cut')} />
        <TexA x={130} y={575} tex={T`\dfrac{1}{74} =`} size={64} start={t3} />
        <Tape x={410} y={615} cells={cb} />
        <Br x={410} y={615} cells={cb} i0={3} i1={5} color={C.primary} label="3 digits" start={w(3, 'still')} />
        <Br x={410} y={615} cells={cb} i0={2} i1={2} color={GREY} below label="delay" start={w(3, 'and', 0, 4)} />
        <Seq x={1080} y={285} size={60} parts={[[T`10 \times \dfrac{1}{74} =`, w(4, 'ten')], [T`\dfrac{5}{37}`, tt]]} />
        <TexA x={1080} y={452} tex={T`\dfrac{5}{37} =`} size={56} start={tt} />
        <Tape x={1290} y={484} cells={cc} bw={56} bh={70} fs={48} />
        <Txt x={1080} y={607} size={48} color={C.violet} start={w(4, 'gone', 0, -50)}>×10 only slides the point</Txt>
        <Card x={1080} y={692} w={760} start={w(5, 'factors')} ring={C.violet} style={{ textAlign: 'center' }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>2s and 5s: <span style={{ color: C.violet }}>delay only</span></span>
        </Card>
      </div>
      {m > 0 && (
        <div style={{ opacity: m }}>
          <Chip x={460} y={420} label={ex[cur][0]} size={90} ring={C.violet} start={w(6, 'strip')} />
          <Svg>
            <defs>
              <marker id="ah1" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={C.muted} /></marker>
            </defs>
            <line x1={580} y1={420} x2={720} y2={420} stroke={C.muted} strokeWidth={8} markerEnd="url(#ah1)" />
            <line x1={1190} y1={420} x2={1320} y2={420} stroke={C.muted} strokeWidth={8} markerEnd="url(#ah1)" />
          </Svg>
          <div style={{ position: 'absolute', left: 740, top: 360, width: 440, textAlign: 'center', background: C.card, border: `5px solid ${C.line}`, borderRadius: 30, padding: '10px 0', fontSize: 62, fontWeight: 900 }}>÷ 2 &nbsp; ÷ 5</div>
          <Disc x={1440} y={320} d={200} size={100} start={w(6, "what's")}>37</Disc>
          <Txt x={1440} y={540} w={200} align="center" size={60} color={C.violet} start={w(6, 'core')}>core</Txt>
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
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const g = fadeTo(f, at(scene, 4, 0), 0, 12);
  const row = (l: string, r: string) => T`\hphantom{1000x}\mathllap{${l}} = ${r}`;
  const line = (x1: number, y1: number, x2: number, y2: number, s: number) => {
    const p = ease(f, s, 14);
    if (p <= 0) return null;
    return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />;
  };
  const ruleP = ease(f, w(1, 'subtract', 0, 10), 14);
  return (
    <>
      <div style={{ opacity: g }}>
        <TexA x={140} y={150} tex={row('x', T`\phantom{2}0.\overline{027}`)} size={72} start={w(0, 'now')} />
        <TexA x={140} y={270} tex={row('1000x', T`27.\overline{027}`)} size={72} start={w(0, 'thousand')} />
        <TexA x={140} y={380} tex={row('-\\;x', T`\phantom{2}0.\overline{027}`)} size={72} start={w(1, 'original')} />
        <div style={{ position: 'absolute', left: 140, top: 488, width: 590 * ruleP, height: 6, background: C.muted, borderRadius: 3 }} />
        <TexA x={140} y={505} tex={row('999x', '27')} size={72} start={w(1, 'nine')} />
        <Txt x={600} y={520} size={48} color={C.violet} start={w(1, 'block')}>← the block, 027</Txt>
        <Seq x={1080} y={190} size={64} parts={[[T`\dfrac{1}{\text{core}} =`, w(2, 'one over')], [T`\dfrac{\text{block}}{999}`, w(2, 'block')]]} />
        <Seq x={1080} y={385} size={64} parts={[[T`\text{core} \times {}`, w(3, 'core')], [T`\text{block} =`, w(3, 'block')], ['999', w(3, 'nine')]]} />
        <Chip x={1450} y={580} label="core divides 999" size={56} ring={C.green} color={C.green} start={w(3, 'divides')} />
      </div>
      <Svg>
        {line(900, 255, 640, 395, w(4, 'twenty')) }
        {line(1020, 255, 1290, 395, w(4, 'thirty'))}
        {line(560, 495, 440, 600, w(5, 'three'))}
        {line(600, 495, 600, 600, w(5, 'three', 0, 0, 1))}
        {line(640, 495, 760, 600, w(5, 'three', 0, 0, 2))}
      </Svg>
      <Chip x={960} y={200} label="999" size={80} ring={C.violet} start={w(4, 'nine')} />
      <Chip x={600} y={440} label="27" size={68} start={w(4, 'twenty')} />
      <Chip x={1320} y={440} label="37" size={68} ring={C.primary} start={w(4, 'thirty')} />
      <Chip x={440} y={650} label="3" size={64} ring={C.primary} start={w(5, 'three')} />
      <Chip x={600} y={650} label="3" size={64} ring={C.primary} start={w(5, 'three', 0, 0, 1)} />
      <Chip x={760} y={650} label="3" size={64} ring={C.primary} start={w(5, 'three', 0, 0, 2)} />
      <Txt x={1320} y={500} w={200} align="center" size={56} color={C.primary} start={w(5, 'prime')}>prime</Txt>
    </>
  );
};

// =====================================================================
// sol1-list
// =====================================================================
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const DIV = [1, 3, 9, 27, 37, 111];
  const appear = [w(0, 'one'), w(0, 'three'), w(0, 'nine'), w(0, 'twenty seven'), w(0, 'thirty seven'), w(0, 'one', 0, 0, 1)];
  const strikeAt: Record<number, number> = { 1: w(2, 'cross out one', 2), 3: w(2, 'three'), 9: w(2, 'and nine', 1) };
  const lower = fadeTo(f, at(scene, 3, 0), 0, 12);
  const BX = 720;
  const box = (k: number, y: number, bg: string, bd: string, label: string, start: number, wd = 160) => (
    <Abs key={`${y}-${k}`} x={BX + k * 164} y={y} start={start}>
      <div style={{ width: wd * 1 - 4, height: 64, boxSizing: 'border-box', borderRadius: 14, background: bg, border: `4px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{label}</div>
    </Abs>
  );
  return (
    <>
      <Txt x={960} y={110} w={1100} align="center" size={48} color={C.muted} start={w(0, 'divisors')}>divisors of 999, below 200</Txt>
      {DIV.map((d, i) => {
        const st = strikeAt[d] !== undefined ? ease(f, strikeAt[d], 10) : 0;
        const surv = d >= 27;
        const glow = surv ? ease(f, at(scene, 3, 0.02), 14) : 0;
        const gx = 260 + i * 280;
        return (
          <Chip key={d} x={gx} y={430} label={d} size={56} start={appear[i]} ring={st > 0.5 ? C.red : glow > 0.5 ? C.primary : C.line} bg={glow > 0.5 ? soft(C.primary, '22') : C.card} strike={st > 0.5} o={st > 0.5 ? 0.35 : 1} s={1 + 0.2 * glow} />
        );
      })}
      <TexA x={960} y={265} w={900} align="center" tex={T`3 \times 37 = 111`} size={60} start={w(0, 'three times')} />
      <Txt x={1620} y={265} w={400} align="center" size={48} color={C.muted} start={w(0, 'which', 0, 20)}>next: 333, too big</Txt>
      <Txt x={260} y={485} w={400} align="center" size={48} color={C.muted} start={w(2, 'cross out one', 2)}>1/1 = 1 just ends</Txt>
      <div style={{ opacity: lower }}>
        {[0, 1, 2].map((k) => box(k, 545, soft(C.primary, '33'), C.primary, '', w(1, 'three', 0, k * 4)))}
        <Txt x={BX + 506} y={543} size={48} color={C.primary} start={w(1, 'three', 0, 10)}>block of 3 digits</Txt>
        {[0, 1].map((k) => box(k, 645, soft(C.violet, '33'), C.violet, '', w(2, 'two')))}
        {box(2, 645, soft(C.red, '22'), C.red, '', w(2, 'two', 0, 10))}
        <Txt x={BX + 506} y={643} size={48} color={C.red} start={w(2, 'won\'t')}>2 digits: one box over</Txt>
        {[0, 1, 2].map((k) => box(k, 740, soft(C.green, '33'), C.green, '3', w(2, 'one digit', 0, 0, 0) + k * 4))}
        <Txt x={BX + 506} y={738} size={48} color={C.green} start={w(2, 'one digit')}>1 digit: core divides 9</Txt>
      </div>
      {[27, 37, 111].map((d, k) => {
        const blk = ['037', '027', '009'][k];
        const bx = 260 + (3 + k) * 280 - 105;
        const t = at(scene, 3, 0.3 + 0.2 * k);
        return <Tape key={d} x={bx} y={540} cells={blk.split('').map((ch, i) => ({ ch, at: t + i * 5, ring: C.primary }))} />;
      })}
    </>
  );
};

// =====================================================================
// sol1-back
// =====================================================================
const COLX = [460, 960, 1460];
const Sol1Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const g = fadeTo(f, at(scene, 5, 0), 0, 14);
  const item = (c: number, k: number, label: React.ReactNode, start: number, bad = false) => (
    <Chip key={`${c}-${k}`} x={COLX[c]} y={325 + k * 110} label={label} size={bad ? 48 : 56} ring={bad ? C.red : C.line} color={bad ? C.red : C.ink} start={start} o={bad ? 0.85 : 1} />
  );
  const badge = (c: number, n: number, start: number) => (
    <Abs key={`b${c}`} x={COLX[c] + 75} y={135} start={start}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    </Abs>
  );
  return (
    <>
      <div style={{ opacity: g }}>
        <Chip x={960} y={70} label="n < 200" size={52} ring={C.violet} start={w(0, 'below two hundred')} />
        {['×1', '×2', '×4', '×5'].map((t, k) => (
          <Chip key={t} x={170} y={325 + k * 110} label={t} size={52} ring={C.primary} start={[w(1, 'we'), w(1, 'two'), w(1, 'four'), w(1, 'five')][k]} />
        ))}
        {[27, 37, 111].map((v, c) => (
          <Disc key={v} x={COLX[c]} y={135} d={120} size={50} start={w(0, 'now') + c * 6}>{v}</Disc>
        ))}
        {item(0, 4, '8 × 27 = 216: past 200', w(1, 'two hundred sixteen'), true)}
        {[[27, w(2, 'gives twenty seven', 1)], [54, w(2, 'fifty four')], [108, w(2, 'one hundred eight')], [135, w(2, 'thirty five')]].map(([v, t], k) => item(0, k, v, t))}
        {badge(0, 4, w(2, 'four numbers'))}
        {[[37, w(3, 'gives thirty seven', 1)], [74, w(3, 'seventy four')], [148, w(3, 'forty eight')], [185, w(3, 'eighty five')]].map(([v, t], k) => item(1, k, v, t))}
        {badge(1, 4, w(3, 'four more'))}
        {item(2, 0, 111, w(4, 'itself'))}
        {item(2, 1, '2 × 111 = 222: past 200', w(4, 'two hundred twenty two'), true)}
        {badge(2, 1, w(4, 'itself', 0, 8))}
      </div>
      <Seq x={960} y={290} size={110} center parts={[['4', w(5, 'four')], ['+\\,4', w(5, 'four', 0, 0, 1)], ['+\\,1', w(5, 'one')], [T`= ${col(C.green, '9')}`, w(5, 'nine')]]} />
      <Answer9 start={w(5, 'answer is nine', 2)} label={w(5, 'choice')} chime={lineEnd(scene, 5)} />
    </>
  );
};

const Answer9: React.FC<{ start: number; label: number; chime: number }> = ({ start, label, chime }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={chime} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 490, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>9</div>
      )}
      {f >= label && <div style={{ position: 'absolute', left: 860, top: 545, fontSize: 110, fontWeight: 900, color: C.green, whiteSpace: 'nowrap', opacity: ease(f, label, 8) }}>choice C</div>}
    </>
  );
};

// =====================================================================
// sol2
// =====================================================================
const REM = [1, 10, 26];
const DIG = [0, 2, 7];
const DIVR = [T`10 = 0 \times 37 + 10`, T`100 = 2 \times 37 + 26`, T`260 = 7 \times 37 + 1`];
const CX = 560;
const CY = 450;
const RR = 200;
const NR = 54;
const npos = (k: number) => {
  const a = ((-90 + 120 * k) * Math.PI) / 180;
  return [CX + RR * Math.cos(a), CY + RR * Math.sin(a)] as const;
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const clock = fadeTo(f, at(scene, 4, 0), 0, 14);
  const stepT = [w(2, 'stays'), w(2, 'leaves'), w(2, 'leaves', 0, 0, 1)];
  const nodeT = [w(1, 'one'), stepT[0], stepT[1]];
  const closedT = w(3, 'back');
  const closed = ease(f, closedT, 12);
  const shown = stepT.filter((s) => f >= s).length;
  const dstr = DIG.slice(0, shown).join('');
  const rowS = (y: number, parts: [string, number][]) => <Seq x={170} y={y} size={58} parts={parts} />;
  const out9 = ease(f, w(6, 'nine is out'), 10);
  return (
    <>
      <div style={{ opacity: clock }}>
        <Svg>
          <defs>
            <marker id="ah2" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill={C.violet} /></marker>
            <marker id="ah3" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill={C.green} /></marker>
          </defs>
          {range(3).map((k) => {
            const [x1, y1] = npos(k);
            const [x2, y2] = npos((k + 1) % 3);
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
          const p = ease(f, nodeT[k], 12);
          if (p <= 0) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: x - NR, top: y - NR, width: NR * 2, height: NR * 2, borderRadius: '50%', boxSizing: 'border-box', background: k === 0 ? soft(C.violet, '33') : C.card, border: `6px solid ${closed > 0.5 ? C.green : C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
              {r}
            </div>
          );
        })}
        <Txt x={CX} y={650} w={400} align="center" size={48} color={C.muted} start={w(0, 'remainder')} o={1 - closed}>remainder clock</Txt>
        <Txt x={CX} y={645} w={400} align="center" size={64} color={C.green} start={closedT} o={closed}>3 steps</Txt>
        <Txt x={CX} y={725} w={400} align="center" size={52} color={C.green} start={w(3, 'block')} o={closed}>block = 3</Txt>
        <div style={{ opacity: fadeTo(f, at(scene, 1, 0), 0, 10) }}>
          <Txt x={960} y={270} w={800} align="center" size={56} start={w(0, 'check')}>cores to check</Txt>
          {[27, 37, 111].map((v, k) => <Chip key={v} x={720 + k * 240} y={420} label={v} size={72} ring={C.violet} start={w(0, 'core', 0, k * 4)} />)}
        </div>
        <TexA x={980} y={120} tex={T`\dfrac{1}{37} = 0.${dstr ? T`${dstr}\ldots` : '\\,?'}`} size={80} start={w(1, 'thirty seven')} />
        {DIVR.map((d, k) => (
          <TexA key={k} x={980} y={355 + k * 90} tex={d} size={56} start={stepT[k]} />
        ))}
      </div>
      {rowS(150, [[T`\text{27:}`, at(scene, 4, 0.02)], ['1', w(4, 'one')], [T`\to 10`, w(4, 'ten')], [T`\to 19`, w(4, 'nineteen')], [T`\to 1`, w(4, 'back')]])}
      <Chip x={1150} y={190} label="3 steps" size={48} ring={C.green} color={C.green} start={w(4, 'three steps')} />
      {rowS(320, [[T`\text{111:}`, at(scene, 5, 0.02)], ['1', w(5, 'one', 0, 0, 1)], [T`\to 10`, w(5, 'ten')], [T`\to 100`, w(5, 'one', 0, 0, 2)], [T`\to 1`, w(5, 'one', 0, 0, 3)]])}
      <Chip x={1150} y={360} label="3 steps" size={48} ring={C.green} color={C.green} start={w(5, 'three steps')} />
      {rowS(490, [[T`\text{9:}`, at(scene, 6, 0.02)], ['1', w(6, 'one')], [T`\to 1`, w(6, 'one', 0, 0, 1)]])}
      <div style={{ position: 'absolute', left: 160, top: 523, width: 60 * out9, height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />
      <Chip x={1150} y={530} label="1 step" size={48} ring={C.red} color={C.red} start={w(6, 'single step')} />
      <Card x={80} y={650} w={860} start={w(7, 'check')} ring={C.violet} style={{ textAlign: 'center', padding: '18px 20px' }}>
        <span style={{ fontSize: 48, fontWeight: 900 }}>remainder clock: <span style={{ color: C.violet }}>check one core</span></span>
      </Card>
      <Card x={980} y={650} w={860} start={w(7, 'nines')} ring={C.primary} style={{ textAlign: 'center', padding: '18px 20px' }}>
        <span style={{ fontSize: 48, fontWeight: 900 }}>nines test: <span style={{ color: C.primary }}>find them all</span></span>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const Disc2: React.FC<{ x: number; y: number; letter: string; start: number }> = ({ x, y, letter, start }) => (
  <Abs x={x} y={y} start={start}>
    <div style={{ width: 76, height: 76, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
  </Abs>
);

const LX = (v: number) => 140 + (v - 180) * 13.67;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const dim = (t: number) => ease(f, t, 8);
  const num = (n: number, t?: number) => {
    const d = t === undefined ? 0 : dim(t);
    return <span key={n} style={{ color: d > 0.5 ? C.red : undefined, opacity: 1 - 0.65 * d }}><Tex tex={`${n}`} size={52} color={d > 0.5 ? C.red : undefined} /></span>;
  };
  const dot = (v: number, t: number, up: boolean) => {
    const p = ease(f, t, 10);
    if (p <= 0) return null;
    return (
      <div key={v}>
        <div style={{ position: 'absolute', left: LX(v) - 16, top: 690 - 16, width: 32, height: 32, borderRadius: '50%', background: C.red, opacity: p }} />
        <Txt x={LX(v)} y={up ? 608 : 715} w={160} align="center" size={48} color={C.red} start={t}>{v}</Txt>
      </div>
    );
  };
  const eT = w(4, 'choice');
  const ex = ease(f, eT, 10);
  return (
    <>
      <Card x={60} y={130} w={880} h={290} start={w(0, 'choice')} ring={C.red} style={{ padding: '18px 24px 18px 124px' }}>
        <Tex tex={T`27,\ 37,\ 111 \ \to\ 3`} size={56} />
        <div style={{ marginTop: 18, opacity: ease(f, w(0, 'forgets'), 12), fontSize: 48, fontWeight: 900, color: C.red }}>forgot the 2s and 5s</div>
      </Card>
      <Disc2 x={86} y={152} letter="A" start={w(0, 'choice')} />
      <Card x={980} y={130} w={880} h={290} start={w(1, 'choice')} ring={C.red} style={{ padding: '18px 24px 18px 124px' }}>
        <Pad gap={20} style={{ opacity: ease(f, w(1, 'leaving'), 12) }}>{num(27)}{num(54)}{num(108)}{num(135, w(1, 'one hundred thirty five'))}</Pad>
        <Pad gap={20} style={{ marginTop: 6, opacity: ease(f, w(1, 'leaving'), 12) }}>{num(37)}{num(74)}{num(148)}{num(185, w(1, 'one hundred eighty five'))}{num(111)}</Pad>
        <div style={{ marginTop: 8, opacity: ease(f, w(1, 'multiples'), 12) }}><Tex tex={T`9 - 2 = 7`} size={60} /></div>
      </Card>
      <Disc2 x={1006} y={152} letter="B" start={w(1, 'choice')} />
      <Card x={60} y={440} w={1800} h={365} start={w(2, 'choice')} ring={C.red} style={{ padding: 0 }}>{null}</Card>
      <Disc2 x={86} y={462} letter="D" start={w(2, 'choice')} />
      <TexA x={190} y={466} tex={T`9 + 2 = 11`} size={64} start={w(2, 'eleven')} />
      <Disc2 x={1000} y={462} letter="E" start={eT} />
      <TexA x={1104} y={466} tex={T`9 + 4 = 13`} size={64} start={w(4, 'thirteen')} />
      <Txt x={1160} y={548} w={1200} align="center" size={48} color={C.red} start={w(3, 'but')}>3-digit blocks, but past the limit</Txt>
      <div style={{ opacity: ease(f, w(2, 'choice'), 14) }}>
        <Svg>
          <line x1={140} y1={690} x2={1780} y2={690} stroke={C.muted} strokeWidth={6} />
          <line x1={LX(200)} y1={655} x2={LX(200)} y2={725} stroke={C.green} strokeWidth={9} />
        </Svg>
      </div>
      <Txt x={LX(200)} y={715} w={300} align="center" size={48} color={C.green} start={w(2, 'two hundred sixteen', 0, -40)}>limit 200</Txt>
      {dot(216, w(2, 'two hundred sixteen'), true)}
      {dot(222, w(2, 'two hundred twenty two'), false)}
      {dot(270, w(4, 'two hundred seventy'), false)}
      {dot(296, w(4, 'two hundred ninety six'), true)}
      <Txt x={LX(300)} y={715} w={160} align="center" size={48} color={C.muted} start={w(4, 'three hundred')} o={ex}>300</Txt>
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VariantScene: SceneComponent = ({ scene }) => <QCard x={260} y={260} w={1400} size={56} lim="1000" len="4" start={at(scene, 0, 0.05)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={210} y={135} w={1500} size={48} lim="1000" len="4" start={STATIC} />
    <Countdown scene={scene} seconds={5} x={960} y={665} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const chips = [1, 3, 9, 11, 33, 99];
  const strikeT = chips.map((_, i) => w(1, 'cross', 0, i * 5));
  const ROWY = [390, 500, 610];
  const rows: [number, number][][] = [
    [[101, w(3, 'one hundred one')], [202, w(3, 'two hundred two')], [404, w(3, 'four hundred four')], [505, w(3, 'five hundred five')], [808, w(3, 'eight hundred eight')]],
    [[303, w(4, 'three hundred three')], [606, w(4, 'six hundred six')]],
    [[909, w(4, 'nine hundred nine')]],
  ];
  return (
    <>
      <Seq x={170} y={135} size={64} parts={[[T`9999 =`, w(0, 'nines')], [T`99 \times {}`, w(0, 'ninety')], ['101', w(0, 'one hundred one')]]} />
      <Txt x={170} y={230} size={48} color={C.muted} start={w(1, 'one')}>1 or 2 digits: divides 99</Txt>
      {chips.map((c, i) => {
        const st = ease(f, strikeT[i], 10);
        return <Chip key={c} x={1000 + i * 145} y={268} label={c} size={52} start={w(1, 'divides', 0, i * 4)} ring={st > 0.5 ? C.red : C.line} strike={st > 0.5} o={st > 0.5 ? 0.35 : 1} />;
      })}
      {[['101', 'one hundred one', '1'], ['303', 'three hundred three', '3'], ['909', 'nine hundred nine', '9']].map(([v, ph, m], k) => (
        <div key={v}>
          <Txt x={110} y={ROWY[k] - 33} size={48} color={C.muted} start={w(2, ph)}>101 × {m} =</Txt>
          <Chip x={440} y={ROWY[k]} label={v} size={56} ring={C.violet} color={C.violet} start={w(2, ph)} />
        </div>
      ))}
      <Txt x={1000} y={138} size={48} color={C.violet} start={w(2, 'prime')}>101 is prime</Txt>
      <TexA x={1080} y={ROWY[1] - 42} tex={T`101 \times 11 = 1111`} size={56} start={w(2, 'nine hundred nine', 0, 25)} />
      <Txt x={1590} y={ROWY[1] - 33} size={48} color={C.red} start={w(2, 'nine hundred nine', 0, 30)}>too big</Txt>
      {rows.map((items, r) => (
        <div key={r}>
          {items.map(([v, t], k) => (
            <Chip key={v} x={660 + k * 175} y={ROWY[r]} label={v} size={52} ring={C.primary} start={t} />
          ))}
          <Abs x={660 + (items.length - 1) * 175 + 110} y={ROWY[r] - 33} start={items[items.length - 1][1] + 30}>
            <div style={{ width: 66, height: 66, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{items.length}</div>
          </Abs>
        </div>
      ))}
      <Card x={650} y={700} w={620} h={125} start={w(5, 'five')} ring={C.green} style={{ padding: 0 }}>
        <Seq x={304} y={12} center size={72} parts={[['5', w(5, 'five')], ['+\\,2', w(5, 'two')], ['+\\,1', w(5, 'one')], [T`= ${col(C.green, '8')}`, w(5, 'eight')]]} />
      </Card>
      <Abs x={1310} y={722} start={w(5, 'eight')}><Check size={80} /></Abs>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <Txt x={960} y={120} w={1200} align="center" size={64} weight={900} start={at(scene, 0, 0.05)}>The big idea</Txt>
      <Card x={300} y={240} w={1320} start={w(0, 'strip')} ring={C.violet} style={{ textAlign: 'center', padding: '26px 40px' }}>
        <span style={{ fontSize: 60, fontWeight: 900 }}>Strip the <span style={{ color: C.violet }}>2s and 5s</span></span>
      </Card>
      <Card x={300} y={400} w={1320} start={w(1, 'fewest')} ring={C.primary} style={{ textAlign: 'center', padding: '26px 40px' }}>
        <span style={{ fontSize: 54, fontWeight: 900 }}>block length = fewest 9s the core divides</span>
      </Card>
      <Txt x={960} y={590} w={1500} align="center" size={54} start={w(1, 'divides')}>37: not 9, not 99, <span style={{ color: C.primary }}>yes 999 → 3 digits</span></Txt>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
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

// YouTube thumbnail (`<slug>-thumb`): hook "Three Digits, Forever", 1/37 over its tape with one block bracketed. No answer.
export const Thumb: React.FC = () => {
  const cells: TC[] = [{ ch: '0' }, { ch: '.' }, ...'027027027'.split('').map((ch) => ({ ch }))];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Three', 'Digits,', <span key="f" style={{ color: C.red }}>Forever</span>]}>
      <div style={{ position: 'relative', width: 620, height: 520 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 620, display: 'flex', justifyContent: 'center' }}>
          <Tex tex={T`\dfrac{1}{37}`} size={130} />
        </div>
        <Tape x={20} y={420} cells={cells} bw={48} bh={72} fs={46} />
        <Br x={20} y={420} cells={cells} i0={2} i1={4} color={C.violet} start={STATIC} bw={48} bh={72} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
