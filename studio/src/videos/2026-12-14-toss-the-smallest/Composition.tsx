import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-toss-the-smallest';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#aab2c5';
const RING = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Hyphenated words stay whole ("twenty-one"). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const n_ = vc('n');
const W = (t: string) => <span>{t}</span>;
void gc;

/** The hidden number n: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const NN = <V>n</V>;
const NP = (k: number) => (
  <span style={{ fontSize: 64 }}>
    <V>n</V> + {k}
  </span>
);
const NPLUS = (
  <span style={{ fontSize: 64 }}>
    <V>n</V> +
  </span>
);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w && center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; color?: string }> = ({ x, y, w, h, start = 0, color = RED }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
/** Fades an older group to 45% from `at`. */
const Dim: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.55 * ease(f, a, 12) }}>{children}</div>;
};
/** A trap card group: appears at `from`, full opacity while its lines are voiced ([a, b)), dimmed otherwise. */
const CardGroup: React.FC<{ from: number; a: number; b: number; children: React.ReactNode }> = ({ from, a, b, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const act = ease(f, a, 8) - ease(f, b, 8);
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (0.35 + 0.65 * act) }}>{children}</div>;
};

const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) }}>{children}</span>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AnsBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - 100, width: 460, height: 200, borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** A "?" that becomes the answer at `at`. */
const Swap: React.FC<{ at: number; value: string }> = ({ at: a, value }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  return (
    <span style={{ display: 'inline-block', fontSize: done ? 76 : 64, fontWeight: 900, color: done ? OK : C.ink, transform: `scale(${done ? Math.min(1.15, pop(f, a)) : 1})` }}>
      {done ? value : '?'}
    </span>
  );
};

// ---------- the five-slot list (and its small chip-row twin) ----------
type St = [React.ReactNode, number];
type Cell = { s: St[]; ring?: string; fillAt?: number; out?: [number, number]; glow?: number; shake?: [number, number]; dimAt?: number; dash?: boolean };

const Cells: React.FC<{ x: number; y: number; cw: number; ch: number; gap: number; font: number; scale?: number; start?: number; end?: number; cells: Cell[]; dxy?: [number, number]; rot?: number; noFade?: boolean }> = ({
  x, y, cw, ch, gap, font, scale = 1, start = 0, end = INF, cells, noFade, dxy = [-110, 70], rot = -12,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = cells.length;
  const TW = n * cw + (n - 1) * gap;
  const rad = cw > 150 ? 24 : 18;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: ch, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: (noFade ? 1 : ease(f, start, 8)) * (1 - ease(f, end - 7, 7)) }}>
      {cells.map((c, i) => {
        const left = i * (cw + gap);
        const first = c.s[0][1];
        const o = c.out ? ease(f, c.out[0], 18) - ease(f, c.out[1], 18) : 0;
        const ghost = c.out && o > 0.02 ? (
          <div key={`g${i}`} style={{ position: 'absolute', left, top: 0, width: cw, height: ch, boxSizing: 'border-box', borderRadius: rad, border: `5px dashed ${GREY}` }} />
        ) : null;
        if (f < first) return ghost;
        let k = 0;
        c.s.forEach((st, j) => { if (f >= st[1]) k = j; });
        const [txt, tf] = c.s[k];
        const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tf) / 14)));
        const sc = k === 0 ? (tf > 0 ? Math.min(1.1, pop(f, tf)) : 1) : 1 + 0.18 * pulse;
        const sh = c.shake && f >= c.shake[0] && f < c.shake[1] ? Math.sin((f - c.shake[0]) * 1.9) * 9 : 0;
        const filled = c.fillAt !== undefined && f >= c.fillAt;
        const glow = c.glow !== undefined && f >= c.glow ? 10 + 8 * Math.sin((f - c.glow) / 5) : 0;
        const dimO = c.dimAt !== undefined ? 1 - 0.65 * ease(f, c.dimAt, 12) : 1;
        const isQ = txt === '?';
        return (
          <div key={i}>
            {ghost}
            <div style={{ position: 'absolute', left, top: 0, width: cw, height: ch, boxSizing: 'border-box', borderRadius: rad, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: font, fontWeight: 900, color: isQ ? C.muted : C.ink,
              background: filled ? 'rgba(33,196,93,0.16)' : '#fff', border: `6px solid ${filled ? OK : c.ring ?? RING}`, boxShadow: glow ? `0 0 ${glow}px ${VIO}` : '0 3px 10px rgba(30,40,80,0.08)',
              opacity: (1 - 0.7 * o) * dimO, transform: `translate(${dxy[0] * o + sh}px, ${dxy[1] * o}px) rotate(${rot * o}deg) scale(${sc})` }}>
              {txt}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const SW = 220, SG = 24, SH = 130;
const SWT = 5 * SW + 4 * SG; // 1196
const sl = (cx: number, sc = 1) => cx - (SWT * sc) / 2;
/** Centre x of slot i. */
const sx = (i: number, cx = 960, sc = 1) => sl(cx, sc) + (i * (SW + SG) + SW / 2) * sc;
const sleft = (i: number, cx = 960, sc = 1) => sl(cx, sc) + i * (SW + SG) * sc;
const SY = 215; // slot row y in solution scenes
const ringOf = (i: number) => (i === 0 ? GRN : i === 2 ? VIO : undefined);
const cell = (i: number, s: St[], extra: Partial<Cell> = {}): Cell => ({ s, ring: ringOf(i), ...extra });
const Q: St[] = [['?', 0]];

const SlotRow: React.FC<{ noFade?: boolean; cx?: number; y: number; scale?: number; start?: number; end?: number; cells: Cell[] }> = ({ noFade, cx = 960, y, scale = 1, start = 0, end = INF, cells }) => (
  <Cells noFade={noFade} x={sl(cx, scale)} y={y} cw={SW} ch={SH} gap={SG} font={72} scale={scale} start={start} end={end} cells={cells} />
);

/** A row of small number chips (the lists in the checks). */
const CW = 112, CG = 14, CHH = 88;
const ROWW = 5 * CW + 4 * CG; // 616
const ListRow: React.FC<{ x: number; y: number; vals: St[][]; ring?: string; start?: number; end?: number; outFirst?: [number, number]; fillAt?: number; cw?: number; gap?: number; font?: number; ch?: number }> = ({
  x, y, vals, ring = RING, start = 0, end = INF, outFirst, fillAt, cw = CW, gap = CG, font = 58, ch = CHH,
}) => (
  <Cells x={x} y={y} cw={cw} ch={ch} gap={gap} font={font} start={start} end={end} dxy={[-70, 40]} rot={-8}
    cells={vals.map((s, i) => ({ s, ring, fillAt, out: i === 0 ? outFirst : undefined }))} />
);
const L = (v: (string | number)[], fr: number[]): St[][] => v.map((x, i) => [[String(x), fr[i]]]);

/** A bracket under (or over) a stretch of slots with a label that builds up. */
const Brace: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; color?: string; up?: boolean; parts: [string, number][]; size?: number }> = ({
  x0, x1, y, start, end = INF, color = GREY, up = false, parts, size = 52,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const edge = `6px solid ${color}`;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * p, height: 24, boxSizing: 'border-box', borderLeft: edge, borderRight: edge, [up ? 'borderTop' : 'borderBottom']: edge, borderRadius: up ? '12px 12px 0 0' : '0 0 12px 12px' }} />
      <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: up ? y - 70 : y + 34, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: up ? C.ink : C.ink }}>
        {parts.map(([t, s], i) => (
          <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>
        ))}
      </div>
    </div>
  );
};

// ---------- question card and the five choices ----------
const CH = ['21.25', '21.50', '21.75', '22.00', '22.25'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of {mk(g(0), 'five whole numbers')} has {mk(g(1), 'mean 20')}, {mk(g(2), 'median 21')}, and {mk(g(3), 'range 10')}. Its {mk(g(4), 'smallest number is removed')}. What is the {mk(g(5), 'greatest possible mean of the four numbers left')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 4 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  const tosses = w('tosses'), out = w('out'), guess = w('guess'), nw = w('new');
  const e = ease(f, nw, 16);
  return (
    <>
      <SlotRow noFade y={400} cells={[
        cell(0, Q, { out: [out, INF], shake: [tosses, out] }),
        cell(1, Q),
        cell(2, [['21', 0]]),
        cell(3, Q),
        cell(4, Q),
      ]} />
      <Chip x={sx(2)} y={290} center start={4} end={guess} color={VIO} soft size={56}>mean 20</Chip>
      {f >= nw && (
        <div style={{ position: 'absolute', left: (sx(1) + sx(4)) / 2, top: 250, transform: `translate(-50%, ${(1 - e) * 70}px)`, opacity: e, whiteSpace: 'nowrap', background: GRN, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 72, fontWeight: 900, boxShadow: '0 8px 24px rgba(12,194,129,0.35)' }}>
          ↑ new mean = ?
        </div>
      )}
      <Chip x={960} y={700} center start={guess} color={VIO} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const sc = 1 - 0.3 * k;
  const y = 400 + (95 - 400) * k;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const pulses = [w(4, 'twenty-one'), w(4, 'twenty-one', 0, 0, 1), w(4, 'twenty-one', 0, 0, 2), w(4, 'twenty-two'), w(4, 'twenty-two', 0, 0, 1)];
  return (
    <>
      <SlotRow y={y} scale={sc} cells={[
        cell(0, [['?', 0]], { out: [-100, 6] }),
        cell(1, Q),
        cell(2, [['21', 0]]),
        cell(3, Q),
        cell(4, Q),
      ]} />
      <QCard y={215} w={1800} sz={54} m={[w(1, 'five'), w(1, 'mean'), w(2, 'median'), w(2, 'range'), w(2, 'removes'), w(3, 'greatest')]} />
      <ChoiceRow x={150} y={560} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = 960, SC = 0.8, AY = 215;
  const L2 = at(scene, 1);
  return (
    <>
      <SlotRow y={AY} scale={SC} cells={[
        cell(0, Q, { dimAt: w(1, 'leaves') }),
        cell(1, Q),
        cell(2, [['21', 0]], { glow: w(0, 'middle') }),
        cell(3, Q),
        cell(4, Q),
      ]} />
      <Brace x0={sleft(0, CX, SC)} x1={sleft(4, CX, SC) + SW * SC} y={AY + SH * SC + 14} start={w(0, 'biggest')} end={L2} color={VIO}
        parts={[['+ 10', w(0, 'ten')]]} />
      <Brace x0={sleft(1, CX, SC)} x1={sleft(4, CX, SC) + SW * SC} y={AY - 40} up start={w(1, 'four')} color={GRN}
        parts={[['the 4 that stay: ', w(1, 'four')], ['average as HIGH as possible', w(1, 'average')]]} />
      <Chip x={sx(0, CX, SC)} y={AY + SH * SC + 20} center start={w(1, 'leaves')} color={GREY} soft size={52}>leaves ↓</Chip>
      <EqSplit x={960} y={520} center parts={[[W('sorted: the middle ='), w(0, 'middle')], ['21', w(0, 'twenty-one')]]} />
      <EqSplit x={960} y={620} center parts={[[W('biggest = smallest +'), w(0, 'biggest')], ['10', w(0, 'ten')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={510} size={48} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hundred = w(0, 'hundred'), other = w(1, 'other');
  const e = ease(f, other, 16);
  const left = 362 + (sleft(1) - 362) * e;
  const width = SWT + (4 * SW + 3 * SG - SWT) * e;
  const rightTxt = f < other + 8 ? 'total 100' : f < w(1, 'more') ? "what's left" : "what's left: MORE ↑";
  return (
    <>
      <SlotRow y={SY} cells={[
        cell(0, Q, { out: [other, INF] }),
        cell(1, Q),
        cell(2, [['21', 0]]),
        cell(3, Q),
        cell(4, Q),
      ]} />
      {f >= hundred && (
        <div style={{ position: 'absolute', left, top: 122, width, boxSizing: 'border-box', height: 76, borderRadius: 999, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${f < other ? pop(f, hundred) : 1})`, transformOrigin: '50% 50%', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
          {rightTxt}
        </div>
      )}
      <Chip x={sx(0)} y={122} center start={w(1, 'smaller')} color={RED} soft size={52}>smaller ↓</Chip>
      <EqSplit x={100} y={470} parts={[['5', w(0, 'five')], ['\\times 20 =', w(0, 'twenty')], ['100', hundred]]} lastColor={OK} />
      <Label x={100} y={590} center={false} size={52} start={w(1, 'four')} color={C.ink}>the other 4 share what's left</Label>
    </>
  );
};

const Limits: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tA = w(1, 'twenty-one'), tB = w(1, 'ten');
  return (
    <>
      <SlotRow y={SY} cells={[
        cell(0, [[NN, w(0, 'n')]]),
        cell(1, Q),
        cell(2, [['21', 0]]),
        cell(3, Q),
        cell(4, [[NN, w(0, 'n', 0, 0, 1)], [NPLUS, w(0, 'plus')], [NP(10), w(0, 'ten', 0, 0, 1)]]),
      ]} />
      <Brace x0={sleft(0)} x1={sleft(4) + SW} y={SY + SH + 12} start={w(0, 'range')} color={GRN}
        parts={[['range', w(0, 'range')], [' 10', w(0, 'ten')]]} />
      <Chip x={sx(1)} y={118} center start={w(1, 'median')} end={tA} color={VIO} soft>≤ median</Chip>
      <Chip x={sx(1)} y={118} center start={tA} color={VIO} soft>≤ 21</Chip>
      <Chip x={sx(3)} y={118} center start={w(1, 'biggest')} end={tB} color={VIO} soft>≤ biggest</Chip>
      <Chip x={sx(3)} y={118} center start={tB} color={VIO} soft>≤ <V>n</V> + 10</Chip>
    </>
  );
};

const Push: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  const s21 = w(1, 'twenty-one'), s10 = w(1, 'ten');
  return (
    <>
      <SlotRow y={SY} cells={[
        cell(0, [[NN, 0]]),
        cell(1, [['?', 0], ['21', s21]], { fillAt: s21 }),
        cell(2, [['21', 0]]),
        cell(3, [['?', 0], [NP(10), s10]], { fillAt: s10 }),
        cell(4, [[NP(10), 0]]),
      ]} />
      <Chip x={sx(1)} y={350} center start={w(0, 'push')} end={L2} color={GRN} size={52}>↑ push</Chip>
      <Chip x={sx(3)} y={350} center start={w(0, 'push', 0, 6)} end={L2} color={GRN} size={52}>↑ push</Chip>
      <Chip x={sx(2)} y={450} center start={w(0, 'hundred')} end={L2} color={VIO} soft size={52}>goal: total 100</Chip>
      {/* L2 */}
      <EqSplit x={70} y={450} size={60} gap={8} parts={[['21', w(1, 'twenty-one')], ['+ 21', w(1, 'twenty-one', 0, 0, 1)], [T`+ (${n_} + 10)`, s10], [T`+ (${n_} + 10)`, w(1, 'twice')], [T`+ ${n_}`, w(1, 'add')]]} />
      <EqSplit x={70} y={535} size={60} parts={[[T`= 3${n_}`, w(1, 'three')], ['+ 62', w(1, 'sixty-two')]]} />
      {/* L3 */}
      <EqSplit x={1110} y={405} parts={[[T`3${n_}`, w(2, 'three')], ['+ 62', w(2, 'sixty-two')], [T`\geq 100`, w(2, 'hundred')]]} />
      <EqSplit x={1110} y={495} parts={[[T`3${n_} \geq`, w(2, 'three', 0, 0, 1)], ['38', w(2, 'thirty-eight')]]} />
      {/* L4 */}
      <EqSplit x={1110} y={590} parts={[[T`${n_} \geq`, w(3, 'thirty-eight')], [T`\dfrac{38}{3}`, w(3, 'three')], ['= 12', w(3, 'twelve')], [T`\dfrac{2}{3}`, w(3, 'two')]]} />
      <Chip x={1110} y={762} start={w(3, 'thirteen')} color={OK} size={50}><i>n</i><span>≥ 13 (whole number)</span></Chip>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const R1 = 150, R2 = 270, R3 = 390;
  const SX = 100 + ROWW + 36;
  const L3s = at(scene, 2), L5 = at(scene, 4);
  const q = w(5, 'quarters');
  const tick = w(2, 'twenty-two');
  return (
    <>
      <Dim at={L3s}>
        <ListRow x={100} y={R1} vals={L(['12', '21', '21', '22', '22'], [w(0, 'twelve'), w(0, 'twenty-one'), w(0, 'twenty-one', 0, 0, 1), w(0, 'twenty-two'), w(0, 'twenty-two', 0, 0, 1)])} />
        <EqSplit x={SX} y={R1 + 4} parts={[['= 98', w(0, 'ninety-eight')]]} lastColor={RED} />
        <Chip x={SX + 190} y={R1 + 6} start={w(0, 'two')} color={RED} size={52}>2 short</Chip>
      </Dim>
      <Dim at={L3s}>
        <ListRow x={100} y={R2} vals={L(['13', '21', '21', '23', '23'], [w(1, 'thirteen'), w(1, 'twenty-one'), w(1, 'twenty-one', 0, 0, 1), w(1, 'twenty-three'), w(1, 'twenty-three', 0, 0, 1)])} />
        <EqSplit x={SX} y={R2 + 4} parts={[['= 101', w(1, 'hundred')]]} lastColor={AMB} />
        <Chip x={SX + 210} y={R2 + 6} start={w(1, 'one', 0, 0, 2)} color={AMB} size={52}>1 to spare</Chip>
      </Dim>
      {/* L3: tick the fourth number down by one step */}
      <Cells x={100} y={R3} cw={CW} ch={CHH} gap={CG} font={58} dxy={[-70, 40]} rot={-8} start={w(2, 'fourth')} cells={[
        { s: [['13', w(2, 'fourth')]], ring: RING, out: [w(4, 'thirteen'), INF] },
        { s: [['21', w(2, 'fourth')]], ring: RING },
        { s: [['21', w(2, 'fourth')]], ring: RING },
        { s: [['23', w(2, 'fourth')], ['22', tick]], ring: RING, fillAt: tick },
        { s: [['23', w(2, 'fourth')]], ring: RING },
      ]} />
      <EqSplit x={SX} y={R3 + 4} parts={[['= 100', w(2, 'hundred')]]} lastColor={OK} />
      {/* L4 */}
      <Win from={w(3, 'median')} to={L5}>
        <EqSplit x={100} y={540} parts={[[W('median is'), w(3, 'median')], ['21', w(3, 'twenty-one')], [<span key="c" style={{ color: OK }}>✓</span>, w(3, 'twenty-one', 0, 12)]]} />
        <EqSplit x={100} y={630} parts={[[W('range:'), w(3, 'twenty-three')], ['23 -', w(3, 'twenty-three')], ['13 =', w(3, 'thirteen')], ['10', w(3, 'ten')], [<span key="c" style={{ color: OK }}>✓</span>, w(3, 'every')]]} />
      </Win>
      {/* L5 */}
      <EqSplit x={100} y={540} parts={[['100 - 13 =', w(4, 'thirteen')], ['87', w(4, 'eighty-seven')]]} lastColor={OK} end={INF} />
      <EqSplit x={100} y={630} parts={[[T`87 \div 4 =`, w(4, 'four')], [<Swap key="s" at={q} value="21.75" />, w(4, 'mean')]]} />
      {/* L6 */}
      <AnsBadge x={1420} y={600} value="21.75" start={q} />
      <Confetti x={1420} y={600} start={q} seed={7} />
      <Win from={q} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 745, display: 'flex', gap: 16 }}>
          {CH.map((c, i) => {
            return <MiniChoice key={i} i={i} label={c} at={w(5, 'c')} green={i === 2} />;
          })}
        </div>
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const MiniChoice: React.FC<{ i: number; label: string; at: number; green: boolean }> = ({ i, label, at: a, green }) => {
  const f = useCurrentFrame();
  const on = green && f >= a;
  const p = on ? Math.min(1.12, pop(f, a)) : 1;
  return (
    <div style={{ whiteSpace: 'nowrap', background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${p})` }}>
      <span style={{ color: on ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>{label}{on ? ' ✓' : ''}
    </div>
  );
};

// ---------- solution 2 ----------
const StackChip: React.FC<{ k: number; mark?: ['✓' | '✗', number]; hot?: number }> = ({ k, mark, hot }) => {
  const f = useCurrentFrame();
  const idx = 4 - k; // k=0 is E at the top
  const good = mark && mark[0] === '✓' && f >= mark[1];
  const bad = mark && mark[0] === '✗' && f >= mark[1];
  const h = hot !== undefined ? ease(f, hot, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: 80, top: 150 + k * 100, width: 380, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderRadius: 18, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap',
      background: good ? OK : C.card, color: good ? '#fff' : C.ink, border: `4px solid ${bad ? RED : good ? OK : h > 0.5 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: bad ? 0.7 : 1 }}>
      <span><span style={{ color: good ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[idx]}</span>{CH[idx]}</span>
      {(good || bad) && <span style={{ color: good ? '#fff' : RED, transform: `scale(${Math.min(1.2, pop(f, mark![1]))})` }}>{mark![0]}</span>}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const eMark: ['✗', number] = ['✗', w(2, 'small')];
  const dMark: ['✗', number] = ['✗', w(3, 'ninety-eight', 0, 10)];
  const cMark: ['✓', number] = ['✓', w(4, 'works')];
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => (
        <StackChip key={k} k={k} mark={k === 0 ? eMark : k === 1 ? dMark : k === 2 ? cMark : undefined} hot={k === 0 ? w(0, 'biggest') : k === 1 ? w(3, 'twenty-two') : k === 2 ? w(4, 'twenty-one') : undefined} />
      ))}
      <Label x={500} y={160} center={false} size={64} start={w(0, 'biggest')} end={L2} color={VIO}>←</Label>
      {/* L2: 22.25 */}
      <Win from={w(1, 'four')} to={L3}>
        <EqSplit x={620} y={170} parts={[['4 \\times', w(1, 'four')], ['22.25 =', w(1, 'quarter')], ['89', w(1, 'eighty-nine')]]} />
        <EqSplit x={620} y={270} parts={[['100 - 89 =', w(1, 'smallest')], ['11', w(1, 'eleven')]]} />
        <Label x={620} y={370} center={false} size={52} start={w(1, 'eleven')} color={VIO}>that's the smallest</Label>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <ListRow x={620} y={170} vals={[[['11', w(2, 'eleven')]], [['?', w(2, 'eleven')]], [['21', w(2, 'twenty-one')]], [['21', w(2, 'twenty-one')]], [['21', w(2, 'twenty-one')]]]} />
        <EqSplit x={620} y={290} size={60} parts={[['11', w(2, 'eleven')], ['+ 21 + 21 + 21 + 21', w(2, 'twenty-ones')], ['= 95', w(2, 'ninety-five')]]} lastColor={RED} />
        <Chip x={620} y={390} start={w(2, 'too')} color={RED} size={52}>too small (need 100)</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <EqSplit x={620} y={170} parts={[['4 \\times 22 =', w(3, 'twenty-two')], ['88', w(3, 'eighty-eight')]]} />
        <EqSplit x={620} y={270} parts={[['100 - 88 =', w(3, 'smallest')], ['12', w(3, 'twelve')]]} />
        <Chip x={620} y={380} start={w(3, 'ninety-eight')} color={AMB} size={52}>max 98</Chip>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <EqSplit x={620} y={170} parts={[['4 \\times 21.75 =', w(4, 'quarters')], ['87', w(4, 'eighty-seven')]]} />
        <EqSplit x={620} y={270} parts={[['100 - 87 =', w(4, 'smallest')], ['13', w(4, 'thirteen')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <ListRow x={620} y={380} ring={OK} vals={L(['13', '21', '21', '22', '23'], [w(4, 'thirteen', 0, 4), w(4, 'thirteen', 0, 8), w(4, 'thirteen', 0, 12), w(4, 'thirteen', 0, 16), w(4, 'thirteen', 0, 20)])} />
      </Win>
      {/* L6 */}
      <Label x={620} y={560} center={false} size={64} weight={900} start={L6} color={GRN}>When to use it</Label>
      <Chip x={620} y={660} start={w(5, 'choices')} color={GRN} soft size={50}>choices close together + each test is quick</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const XD = 60, XE = 660, XA = 1260, CWD = 580, CY = 130, CHT = 690;
  const Lx = (i: number) => at(scene, i);
  return (
    <>
      {/* D */}
      <CardGroup from={0} a={0} b={Lx(2)}>
        <Card x={XD} y={CY} w={CWD} h={CHT} color={RED} />
        <Label x={XD + CWD / 2} y={CY + 22} start={w(0, 'd')} size={60} weight={900} color={RED}>D: 22.00</Label>
        <EqSplit x={XD + 40} y={CY + 130} size={60} parts={[['100 - 12 =', w(0, 'twelve')], ['88', w(0, 'eighty-eight')]]} />
        <EqSplit x={XD + 40} y={CY + 225} size={60} parts={[['88 \\div', w(0, 'eighty-eight', 0, 0, 1)], ['4 =', w(0, 'four')], ['22', w(0, 'twenty-two', 0, 0, 1)]]} />
        <ListRow x={XD + 34} y={CY + 345} cw={96} gap={8} font={52} ch={80} ring={RED} vals={L(['12', '21', '21', '22', '22'], [0, 1, 2, 3, 4].map((k) => w(1, 'pushed', 0, k * 6)))} />
        <EqSplit x={XD + 40} y={CY + 445} size={60} parts={[['= 98', w(1, 'ninety-eight')]]} lastColor={RED} />
        <Chip x={XD + CWD / 2} y={CY + 560} center start={w(1, "can't")} color={RED} size={52}>can't happen</Chip>
      </CardGroup>
      {/* E */}
      <CardGroup from={Lx(2)} a={Lx(2)} b={Lx(5)}>
        <Card x={XE} y={CY} w={CWD} h={CHT} color={RED} />
        <Label x={XE + CWD / 2} y={CY + 22} start={w(2, 'e')} size={60} weight={900} color={RED}>E: 22.25</Label>
        <Label x={XE + CWD / 2} y={CY + 100} start={w(2, 'never')} size={48}>never checked the total</Label>
        <EqSplit x={XE + 40} y={CY + 180} size={62} parts={[[W('biggest ≥'), w(3, 'biggest')], ['21', w(3, 'twenty-one')]]} />
        <EqSplit x={XE + 40} y={CY + 265} size={62} parts={[[W('smallest ≥'), w(3, 'smallest')], ['11', w(3, 'eleven')]]} />
        <EqSplit x={XE + 40} y={CY + 350} size={60} parts={[['100 - 11 =', w(3, 'leaves')], ['89', w(3, 'eighty-nine')]]} />
        <EqSplit x={XE + 40} y={CY + 445} size={60} parts={[['89 \\div 4 =', w(4, 'over')], ['22.25', w(4, 'quarter')]]} lastColor={RED} />
        <Label x={XE + CWD / 2} y={CY + 545} w={500} start={w(4, 'out')} size={50} weight={900} color={RED}>with 11: total 100 out of reach</Label>
      </CardGroup>
      {/* A and B */}
      <CardGroup from={Lx(5)} a={Lx(5)} b={INF}>
        <Card x={XA} y={CY} w={CWD} h={CHT} color={GREY} />
        <Label x={XA + CWD / 2} y={CY + 22} start={w(5, 'a')} size={60} weight={900} color={C.muted}>A and B: real</Label>
        <EqSplit x={XA + 40} y={CY + 115} size={60} parts={[['100 - 14 =', w(5, 'fourteen')], ['86', w(5, 'eighty-six')]]} />
        <EqSplit x={XA + 40} y={CY + 200} size={60} parts={[['86 \\div 4 =', w(5, 'mean')], ['21.5', w(5, 'half')]]} />
        <EqSplit x={XA + 40} y={CY + 305} size={60} parts={[['100 - 15 =', w(6, 'fifteen')], ['85', w(6, 'eighty-five')]]} />
        <EqSplit x={XA + 40} y={CY + 390} size={60} parts={[['85 \\div 4 =', w(6, 'twenty-one')], ['21.25', w(6, 'quarter')]]} />
        <Label x={XA + CWD / 2} y={CY + 500} w={500} start={w(6, 'smaller')} size={52} weight={900} color={GRN}>smaller smallest → more left</Label>
      </CardGroup>
    </>
  );
};

// ---------- variant ----------
const VCX = 700;
const VariantBoard: React.FC<{ scene: Scene; live: boolean }> = ({ scene, live }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => (live ? wf(scene, i, p, sk, off, nth) : 0);
  const out = live ? w(1, 'remove') : -100;
  const m32 = w(0, 'thirty-two');
  return (
    <>
      <SlotRow cx={VCX} y={340} cells={[
        cell(0, Q, { out: [out, INF] }),
        cell(1, Q),
        cell(2, [['?', 0], ['32', m32]], { glow: live ? m32 : 0 }),
        cell(3, Q),
        cell(4, Q),
      ]} />
      <Chip x={sx(1, VCX)} y={245} center start={live ? w(0, 'thirty') : 0} color={VIO} soft size={56}>mean 30</Chip>
      <Chip x={sx(3, VCX)} y={245} center start={live ? w(0, 'twelve') : 0} color={VIO} soft size={56}>range 12</Chip>
      <Brace x0={sleft(1, VCX)} x1={sleft(4, VCX) + SW} y={SY + 290} start={live ? w(1, 'four') : 0} color={GRN} parts={[['4 left', live ? w(1, 'four') : 0]]} />
      <div style={{ position: 'absolute', left: (sx(1, VCX) + sx(4, VCX)) / 2, top: 640, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <VChip start={live ? w(1, 'greatest') : 0} />
      </div>
    </>
  );
};
const VChip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 64, fontWeight: 900, transform: `scale(${start > 0 ? pop(f, start) : 1})`, boxShadow: '0 8px 24px rgba(12,194,129,0.35)' }}>
      ↑ new mean = ?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={VCX} y={150} start={0} size={72} weight={900} color={GRN}>Your turn!</Label>
    <VariantBoard scene={scene} live />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={VCX} y={150} start={0} size={72} weight={900} color={GRN}>Your turn!</Label>
    <VariantBoard scene={scene} live={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = at(scene, 4);
  const n21 = w(3, 'twenty-one');
  const q = w(5, 'quarter');
  const SX = 70 + ROWW + 36;
  return (
    <>
      <SlotRow y={SY} cells={[
        cell(0, [[NN, w(0, 'n')], ['21', n21]], { out: [w(4, 'toss'), INF] }),
        cell(1, [['?', 0], ['32', w(1, 'thirty-two')]], { fillAt: w(1, 'thirty-two') }),
        cell(2, [['32', 0]]),
        cell(3, [['?', 0], [NP(12), w(1, 'twelve')]], { fillAt: w(1, 'twelve') }),
        cell(4, [[NN, w(0, 'n', 0, 0, 1)], [NP(12), w(0, 'twelve')]]),
      ]} />
      <Win from={0} to={L5}>
        <EqSplit x={70} y={430} parts={[['5', w(0, 'five')], ['\\times 30 =', w(0, 'thirty')], ['150', w(0, 'fifty')]]} lastColor={OK} />
        <EqSplit x={70} y={515} size={60} gap={8} parts={[['32', w(1, 'thirty-two')], ['+ 32', w(1, 'thirty-two', 0, 0, 1)], [T`+ (${n_} + 12)`, w(1, 'twelve')], [T`+ (${n_} + 12)`, w(1, 'twice')], [T`+ ${n_}`, w(1, 'twice', 0, 14)]]} />
        <EqSplit x={70} y={600} size={60} parts={[[T`= 3${n_}`, w(1, 'three')], ['+ 88', w(1, 'eighty-eight')]]} />
        <EqSplit x={1110} y={405} parts={[[T`3${n_} + 88`, w(2, 'reach')], [T`\geq 150`, w(2, 'fifty')]]} />
        <EqSplit x={1110} y={495} parts={[[T`3${n_} \geq`, w(2, 'three')], ['62', w(2, 'sixty-two')]]} />
        <EqSplit x={1110} y={590} parts={[[T`${n_} \geq`, w(2, 'sixty-two', 0, 0, 1)], [T`\dfrac{62}{3}`, w(2, 'three', 0, 0, 1)], ['= 20', w(2, 'twenty')], [T`\dfrac{2}{3}`, w(2, 'two')]]} />
        <Chip x={1110} y={762} start={n21} color={OK} size={50}><i>n</i><span>≥ 21</span></Chip>
        <ListRow x={70} y={710} ring={OK} vals={L(['21', '32', '32', '32', '33'], [w(3, 'check', 0, 14), w(3, 'twenty-one', 0, 0, 1), w(3, 'thirty-two'), w(3, 'thirty-two', 0, 0, 1), w(3, 'thirty-three')])} />
        <EqSplit x={SX} y={714} parts={[['= 150', w(3, 'hundred')]]} lastColor={OK} />
      </Win>
      <EqSplit x={70} y={430} parts={[['150 - 21 =', w(4, 'twenty-one')], ['129', w(4, 'twenty-nine')]]} lastColor={OK} />
      <EqSplit x={70} y={520} parts={[[T`129 \div 4 =`, w(4, 'four')], [<Swap key="s" at={q} value="32.25" />, w(4, 'mean')]]} />
      <AnsBadge x={1400} y={560} value="32.25" start={q} />
      <Confetti x={1400} y={560} start={q} seed={11} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={w(0, 'mean')} end={L2} size={72} weight={900}>Mean of what's left</Label>
      <Chip x={960} y={340} center start={w(0, 'big', 0, 0, 1)} end={L2} color={GRN} size={72}>BIG ↑</Chip>
      <Label x={960} y={500} start={w(0, 'remove')} end={L2} size={72} weight={900}>The number you remove</Label>
      <Chip x={960} y={610} center start={w(0, 'small')} end={L2} color={VIO} size={72}>SMALL ↓</Chip>
      <Label x={960} y={240} start={w(1, 'test')} end={L3 + 400} size={72} weight={900} color={GRN}>To test a small number</Label>
      <Chip x={960} y={400} center start={w(1, 'push')} end={L3 + 400} color={VIO} soft size={64}>push every other number</Chip>
      <Chip x={960} y={530} center start={w(1, 'as', 0, 0, 1)} end={L3 + 400} color={VIO} soft size={64}>to its limit</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time, list builder!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-limits': Limits,
  'sol1-push': Push,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the five-slot list, the first slot thrown out. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How High', <span key="u" style={{ color: RED }}>Now?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ position: 'relative', display: 'flex', gap: 10 }}>
        {['?', '?', '21', '?', '?'].map((t, i) => (
          <div key={i} style={{ position: 'relative', width: 116, height: 150, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900,
            background: i === 0 ? 'transparent' : '#fff', color: t === '?' ? C.muted : C.ink, border: i === 0 ? `6px dashed ${GREY}` : `6px solid ${i === 2 ? VIO : RING}`, boxShadow: i === 0 ? 'none' : '0 4px 12px rgba(30,40,80,0.12)' }}>
            {i === 0 ? '' : t}
          </div>
        ))}
        <div style={{ position: 'absolute', left: -56, top: 100, width: 116, height: 150, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, background: '#fff', color: C.muted, border: `6px solid ${GRN}`, opacity: 0.55, transform: 'rotate(-18deg)', boxShadow: '0 8px 20px rgba(30,40,80,0.2)' }}>?</div>
      </div>
      <div style={{ display: 'flex', gap: 24, marginTop: 40 }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 56, fontWeight: 900 }}>mean 20</div>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 56, fontWeight: 900 }}>range 10</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
