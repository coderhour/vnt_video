import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-powers-up-over-powers-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = C.amber;
const GREY = C.muted;

// ---------- word timing (words.json: frames from the start of each line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which match). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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

// ---------- maths snippets ----------
const col = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const sumTex = (b: number, n: number, neg: boolean) => {
  const e = (k: number) => `${b}^{${neg ? '-' : ''}${k}}`;
  const ks = n > 4 ? [e(1), e(2), e(3), T`\cdots`, e(n)] : Array.from({ length: n }, (_, i) => e(i + 1));
  return ks.join('+');
};
const CH = ['1024', '2046', '2048', '4096', T`1{,}048{,}576`];

// ---------- building blocks ----------
const win = (f: number, a: number, b = INF) => ease(f, a, 10) * (1 - ease(f, b - 8, 8));

type It = { tex?: string; node?: React.ReactNode; at: number; color?: string; hl?: number; hlc?: string };
/** A row of pieces laid out together; each fades in at its own frame (layout never shifts). Strings are KaTeX. */
const Pcs: React.FC<{ x: number; y: number; items: It[]; size?: number; gap?: number; end?: number; center?: boolean }> = ({ x, y, items, size = 72, gap = 10, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...items.map((i) => i.at)) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'relative', padding: '2px 12px', borderRadius: 18, opacity: ease(f, it.at, 8), transform: `translateY(${(1 - ease(f, it.at, 10)) * 14}px)` }}>
          {it.hl !== undefined && <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: it.hlc ?? C.primarySoft, opacity: ease(f, it.hl, 12) }} />}
          <div style={{ position: 'relative' }}>{it.node ?? <Tex tex={it.tex!} size={size} color={it.color ?? C.ink} />}</div>
        </div>
      ))}
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: win(f, from, to) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 330 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.48, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the giant fraction ----------
type FracP = { b?: number; n?: number; size?: number; top?: [number, number]; bot?: [number, number]; bar?: [number, number]; botAt?: number; pulseTop?: number; pulseBot?: number };
const Frac: React.FC<FracP> = ({ b = 2, n = 10, size = 72, top, bot, bar, botAt = -99, pulseTop = INF, pulseBot = INF }) => {
  const f = useCurrentFrame();
  const pl = (p: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 40)));
  const row = (tex: string, hl: [number, number] | undefined, c: string, sc: number, o: number) => (
    <div style={{ position: 'relative', padding: '4px 24px', borderRadius: 22, opacity: o, transform: `scale(${sc})`, whiteSpace: 'nowrap', textAlign: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: c, opacity: hl ? win(f, hl[0], hl[1]) : 0 }} />
      <div style={{ position: 'relative' }}><Tex tex={tex} size={size} /></div>
    </div>
  );
  const g = bar ? win(f, bar[0], bar[1]) : 0;
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
      {row(sumTex(b, n, false), top, C.primarySoft, 1 + 0.07 * pl(pulseTop), 1)}
      <div style={{ height: 8, borderRadius: 4, background: g > 0.05 ? GRN : C.ink, boxShadow: `0 0 ${22 * g}px ${GRN}` }} />
      {row(sumTex(b, n, true), bot, C.violetSoft, 1 - 0.07 * pl(pulseBot), ease(f, botAt, 10))}
    </div>
  );
};

/** The question card ("What is [fraction] ?") with its five choices under it. */
const QBlock: React.FC<{ fp?: FracP; pulse?: number[]; good?: number; choices?: boolean; chStart?: number; what?: boolean }> = ({ fp, pulse = [], good = INF, choices = true, chStart = 4, what = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, 0, 10) }}>
        {what && <div style={{ fontSize: 56, fontWeight: 800 }}>What is</div>}
        <Frac {...fp} />
        <div style={{ fontSize: 64, fontWeight: 800 }}>?</div>
      </div>
      {choices && (
        <div style={{ position: 'absolute', left: 60, top: 490, display: 'flex', gap: 16, opacity: ease(f, chStart, 10) }}>
          {CH.map((c, i) => {
            const isG = i === 2 && f >= good;
            const s = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (pulse[i] ?? INF)) / 26)));
            return (
              <div key={i} style={{ transform: `scale(${s})`, background: isG ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${isG ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
                <span style={{ color: GREY, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
                <Tex tex={c} size={56} />
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

// ---------- the ladder of powers ----------
type G = { x: number; y: number; hi: number; pitch: number; b: number };
const G2: G = { x: 1500, y: 170, hi: 10, pitch: 30, b: 2 };
const G3: G = { x: 1500, y: 190, hi: 4, pitch: 64, b: 3 };
const gy = (g: G, p: number) => g.y + (g.hi - p) * g.pitch;
const rungCol = (p: number) => (p > 0 ? GRN : p === 0 ? GREY : VIO);
/** Equal rungs, one per power (labels, not a size scale). */
const Ladder: React.FC<{ g: G; lo: number; start?: number; end?: number }> = ({ g, lo, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  const ps = Array.from({ length: g.hi - lo + 1 }, (_, i) => g.hi - i);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: win(f, start, end) }}>
      {ps.map((p) => (
        <div key={p} style={{ position: 'absolute', left: g.x, top: gy(g, p), width: 190, height: g.pitch * 0.62, borderRadius: 8, background: rungCol(p), opacity: p === 0 ? 1 : 0.85 }} />
      ))}
    </div>
  );
};
const kf = (f: number, keys: [number, number][]) =>
  interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * (3 - 2 * x) });
/** A bracket spanning `span` doublings; `pos(f)` = power of its top end (float while sliding). */
const Brk: React.FC<{ g: G; span: number; pos: (f: number) => number; color?: string; side?: 'left' | 'right'; mid?: React.ReactNode; midAt?: number; start?: number; end?: number }> = ({ g, span, pos, color = VIO, side = 'left', mid, midAt = 0, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  const p = pos(f);
  const hc = g.pitch * 0.31;
  const y1 = gy(g, p) + hc;
  const y2 = gy(g, p - span) + hc;
  const L = side === 'left';
  const bx = L ? g.x - 24 : g.x + 214;
  const dir = L ? 1 : -1;
  const k = Math.round(p);
  const lab = (pw: number, y: number) => (
    <div style={{ position: 'absolute', left: L ? g.x - 44 : g.x + 234, top: y, transform: `translate(${L ? '-100%' : '0'}, -50%)`, whiteSpace: 'nowrap' }}>
      <Tex tex={`${g.b}^{${pw}}`} size={72} color={rungCol(pw)} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }}>
        <path d={`M ${bx + dir * 20} ${y1} L ${bx} ${y1} L ${bx} ${y2} L ${bx + dir * 20} ${y2}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {lab(k, y1)}
      {lab(k - span, y2)}
      {mid && f >= midAt && (
        <div style={{ position: 'absolute', left: L ? g.x - 44 : g.x + 244, top: (y1 + y2) / 2, transform: `translate(${L ? '-100%' : '0'}, -50%)`, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color, opacity: ease(f, midAt, 10) }}>{mid}</div>
      )}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'doubling');
  const h = wf(scene, 0, 'halving');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 8) }}>
        <Frac size={72} top={[d, INF]} bot={[h, INF]} pulseTop={d} pulseBot={h} />
      </div>
      <Lab x={1560} y={322} start={d} color={GRN}>growing ▲</Lab>
      <Lab x={1560} y={482} start={h} color={VIO}>shrinking ▼</Lab>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <QBlock
      fp={{ top: [wf(scene, 1, 'the top'), t(2)], bot: [wf(scene, 2, 'on the bottom'), t(3)], bar: [wf(scene, 3, 'what is'), t(4)] }}
      pulse={[wf(scene, 4, 'choice a'), wf(scene, 4, 'b is'), wf(scene, 4, 'and c', 1), wf(scene, 5, 'choice d'), wf(scene, 5, 'and e', 1)]}
    />
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const [a4, a2, a1, a12] = sq(scene, 0, 'four two one one', 'cut in half');
  const chip = (s: number): It => ({ node: <div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>÷ 2</div>, at: s });
  const e1 = wf(scene, 1, 'minus one');
  const e2 = wf(scene, 1, 'minus two');
  return (
    <>
      <QBlock fp={{ bot: [wf(scene, 1, 'bottom adds'), INF] }} chStart={0} />
      <Pcs
        x={80}
        y={620}
        end={e1}
        size={72}
        items={[
          { tex: T`2^{2}=4`, at: a4 },
          chip(a2),
          { tex: T`2^{1}=2`, at: a2 },
          chip(a1),
          { tex: T`2^{0}=1`, at: a1 },
          chip(a12),
          { tex: T`2^{-1}=\dfrac12`, at: a12, color: VIO },
        ]}
      />
      <Pcs x={140} y={620} size={72} items={[{ tex: T`2^{-1}`, at: e1, color: VIO }, { tex: T`=\dfrac12`, at: wf(scene, 1, 'one half'), color: VIO }]} />
      <Pcs x={900} y={620} size={72} items={[{ tex: T`2^{-2}`, at: e2, color: VIO }, { tex: T`=\dfrac14`, at: wf(scene, 1, 'one fourth'), color: VIO }]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBlock chStart={4} what={false} />
    <Countdown scene={scene} seconds={5} x={1640} y={595} tick={TICK} />
  </>
);

// ----- Solution 1 -----
const Sol1: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const [two, four, eight] = sq(scene, 0, 'two four eight', 'the top is');
  const last = wf(scene, 0, 'to one thousand', 1);
  const h2 = wf(scene, 2, 'one thousand');
  const h2b = wf(scene, 2, 'and one half', 1);
  // bracket: top end at 2^10 (L4), 2^9 (L5), then slides on to 2^1 (L6)
  const pos = (ff: number) => kf(ff, [[wf(scene, 4, 'five hundred'), 10], [wf(scene, 4, 'power nine'), 9], [t(5, 0.08), 9], [t(5, 0.85), 1]]);
  const A = 215;
  const lad = wf(scene, 3, 'one is'); // the pair stays up until here
  const l5 = wf(scene, 5, 'drops');
  const mul = wf(scene, 6, 'is its');
  const ans = wf(scene, 9, 'two thousand');
  return (
    <>
      <Win to={wf(scene, 0, 'the top')}>
        <QBlock choices={false} />
      </Win>
      <Win to={lad}>
        <Pcs x={60} y={200} items={[{ tex: '2', at: two, color: GRN }, { tex: '{}+4', at: four, color: GRN }, { tex: '{}+8', at: eight, color: GRN }, { tex: T`{}+\cdots`, at: wf(scene, 0, 'so on'), color: GRN }, { tex: '{}+1024', at: last, color: GRN, hl: h2, hlc: C.primarySoft }]} />
        <Pcs x={60} y={380} items={[{ tex: T`\dfrac12`, at: wf(scene, 1, 'one half'), color: VIO, hl: h2b, hlc: C.violetSoft }, { tex: T`{}+\dfrac14`, at: wf(scene, 1, 'one fourth'), color: VIO }, { tex: T`{}+\cdots`, at: wf(scene, 1, 'so on'), color: VIO }, { tex: T`{}+\dfrac{1}{1024}`, at: wf(scene, 1, 'one over', 0), color: VIO }]} />
        <Pcs x={60} y={580} items={[{ tex: '1024', at: h2, color: GRN, hl: h2, hlc: C.primarySoft }, { tex: T`\leftrightarrow`, at: h2b }, { tex: T`\dfrac12`, at: h2b, color: VIO, hl: h2b, hlc: C.violetSoft }]} />
      </Win>
      {/* L4-L6: the ladder with the sliding bracket */}
      <Ladder g={G2} lo={-10} start={lad} end={mul} />
      <Brk g={G2} span={11} pos={pos} start={wf(scene, 3, 'power minus one')} end={mul} mid="11 doublings" midAt={wf(scene, 3, 'eleven doublings')} />
      <Win from={lad} to={t(4)}>
        <Pcs x={80} y={A} items={[{ tex: T`1024=2^{10}`, at: wf(scene, 3, 'power ten') }]} />
        <Pcs x={80} y={A + 170} items={[{ tex: T`\dfrac12=2^{-1}`, at: wf(scene, 3, 'power minus one'), color: VIO }]} />
      </Win>
      <Win from={t(4)} to={l5}>
        <Pcs x={80} y={A} items={[{ tex: '512', at: wf(scene, 4, 'five hundred') }, { tex: T`=2^{9}`, at: wf(scene, 4, 'power nine') }]} />
        <Pcs x={80} y={A + 170} items={[{ tex: T`\dfrac14`, at: wf(scene, 4, 'one fourth'), color: VIO }, { tex: T`=2^{-2}`, at: wf(scene, 4, 'power minus two'), color: VIO }]} />
        <Lab x={80} y={A + 360} start={wf(scene, 4, 'eleven doublings')} color={VIO}>11 again</Lab>
      </Win>
      <Win from={l5} to={mul}>
        <Pcs x={80} y={A} items={[{ tex: T`2=2^{1}`, at: wf(scene, 5, 'power one') }]} />
        <Pcs x={80} y={A + 170} items={[{ tex: T`\dfrac{1}{1024}=2^{-10}`, at: wf(scene, 5, 'power minus ten'), color: VIO }]} />
        <Lab x={80} y={A + 360} start={wf(scene, 5, 'stays eleven')} color={VIO}>always 11 apart</Lab>
      </Win>
      {/* L7-L10: the multiplier */}
      <Pcs x={60} y={200} items={[{ tex: T`\text{top piece}`, at: mul }, { tex: '=', at: mul }, { tex: T`\text{partner}`, at: wf(scene, 6, 'partner'), color: VIO }, { tex: T`\times\,2\times2\times\cdots\times2`, at: wf(scene, 6, 'eleven'), color: GRN }]} />
      <Lab x={60} y={315} start={wf(scene, 6, 'eleven twos')} color={GRN}>11 twos multiplied</Lab>
      <Pcs x={60} y={410} items={[{ tex: T`\text{top}`, at: wf(scene, 7, 'the top') }, { tex: '=', at: wf(scene, 7, 'top is', 1) }, { tex: T`\text{bottom}`, at: wf(scene, 7, 'the bottom'), color: VIO }, { tex: T`\times\,2^{11}`, at: wf(scene, 7, 'times that'), color: GRN }]} />
      <Lab x={620} y={315} start={wf(scene, 7, 'true for every')} color={VIO}>true for every piece</Lab>
      <Pcs x={60} y={600} items={[{ tex: T`2^{10}=1024`, at: wf(scene, 8, 'ten twos') }]} end={INF} />
      <Pcs x={560} y={600} end={ans} items={[{ tex: T`2\times1024=\,?`, at: wf(scene, 8, 'double') }]} />
      <Pcs x={560} y={600} items={[{ tex: T`2\times1024=2048`, at: ans, color: OK }]} />
      {/* answer */}
      <Win from={ans}>
        <QBlockChoices good={ans} start={ans} />
      </Win>
      <Confetti x={1500} y={560} start={ans} seed={5} />
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

/** The five choices alone (sol1's last beat), C turns green. */
const QBlockChoices: React.FC<{ good: number; start: number }> = ({ good, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 730, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const isG = i === 2 && f >= good;
        const s = i === 2 ? 1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / 26))) : 1;
        return (
          <div key={i} style={{ transform: `scale(${s})`, background: isG ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${isG ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
            <span style={{ color: GREY, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

// ----- Solution 2 -----
const BAR_Y = 420;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const block = (x: number, w: number, c: string, start: number, k: number) => (
    <div key={k} style={{ position: 'absolute', left: x, top: BAR_Y, width: w - 6, height: 80, borderRadius: 12, background: c, opacity: ease(f, start, 10), transform: `scaleX(${0.4 + 0.6 * ease(f, start, 12)})`, transformOrigin: 'left center' }} />
  );
  const [b1, b2, b3] = [wf(scene, 3, 'half of it'), wf(scene, 3, 'then half'), wf(scene, 3, 'ten times')];
  const lastBite = wf(scene, 4, 'last bite');
  const frac = wf(scene, 4, 'so one over');
  const left = wf(scene, 4, 'is left');
  const pizza = wf(scene, 3, 'pizza'); // 2046 stays up until here
  return (
    <>
      {/* L1-L3: add the top with one extra 2 */}
      <Win to={pizza}>
        <Pcs x={60} y={190} items={[
          { tex: '2', at: wf(scene, 0, 'extra'), color: ORG, hl: wf(scene, 0, 'extra'), hlc: 'rgba(245,159,10,0.25)' },
          { tex: '{}+2', at: wf(scene, 0, 'start with') },
          { tex: '{}+4', at: wf(scene, 0, 'start with', 0, 6) },
          { tex: '{}+8', at: wf(scene, 0, 'start with', 0, 12) },
          { tex: T`{}+\cdots`, at: wf(scene, 0, 'start with', 0, 18) },
          { tex: '{}+1024', at: wf(scene, 0, 'start with', 0, 24) },
        ]} />
        <Pcs x={60} y={350} items={[
          { tex: '2+2=4', at: wf(scene, 1, 'is four', 1) },
          { tex: T`\to`, at: wf(scene, 1, 'is four', 1) },
          { tex: '4+4=8', at: wf(scene, 1, 'is eight', 1) },
          { tex: T`\to\cdots\to`, at: wf(scene, 1, 'snowballs') },
          { tex: '2048', at: wf(scene, 1, 'to two thousand', 1), color: GRN },
        ]} />
        <Pcs x={60} y={520} items={[
          { tex: '2048', at: wf(scene, 2, 'take the') },
          { tex: '{}-2', at: wf(scene, 2, 'take the'), color: ORG },
          { tex: '=2046', at: wf(scene, 2, 'is two thousand', 1), color: GRN },
        ]} />
      </Win>
      {/* L4-L6: the pizza */}
      <Win from={pizza} to={t(6)}>
        <div style={{ position: 'absolute', left: 100, top: BAR_Y, width: 1090, height: 80, borderRadius: 12, background: C.line }} />
        {block(100, 480, VIO, b1, 1)}
        {block(580, 240, '#9b88ff', b2, 2)}
        {block(820, 120, VIO, b3, 3)}
        {block(1030, 80, '#9b88ff', lastBite, 4)}
        {block(1110, 80, ORG, left, 5)}
        <Lab x={940} y={BAR_Y + 4} start={b3} size={64} color={GREY}>⋯</Lab>
        <Lab x={340} y={BAR_Y - 165} start={b1} center><Tex tex={T`\dfrac12`} size={60} /></Lab>
        <Lab x={700} y={BAR_Y - 165} start={b2} center><Tex tex={T`\dfrac14`} size={60} /></Lab>
        <Lab x={560} y={BAR_Y - 248} start={wf(scene, 3, 'ten times')} color={VIO} center>10 bites</Lab>
        <Lab x={1070} y={BAR_Y - 248} start={lastBite} color={VIO} center>last bite</Lab>
        <Lab x={1070} y={BAR_Y - 165} start={frac} center><Tex tex={T`\dfrac{1}{1024}`} size={56} color={VIO} /></Lab>
        <Lab x={1150} y={BAR_Y + 86} start={left} color={ORG} center>left</Lab>
        <Lab x={1150} y={BAR_Y + 165} start={left} center><Tex tex={T`\dfrac{1}{1024}`} size={56} color={ORG} /></Lab>
        <Lab x={1230} y={BAR_Y + 14} start={lastBite} color={GREY} size={48}>not to scale</Lab>
      </Win>
      <Pcs x={100} y={640} end={t(6)} items={[
        { tex: T`1-\dfrac{1}{1024}`, at: wf(scene, 5, 'so the bottom') },
        { tex: T`=\dfrac{1023}{1024}`, at: wf(scene, 5, 'is one thousand', 1), color: VIO },
      ]} />
      {/* L7-L8: divide */}
      <Pcs x={60} y={200} end={t(7)} items={[
        { tex: T`\div\dfrac{1023}{1024}`, at: wf(scene, 6, 'divide by that') },
        { tex: T`\Longrightarrow`, at: wf(scene, 6, 'divide by one') },
        { tex: T`\div\,1023`, at: wf(scene, 6, 'divide by one'), color: VIO },
        { node: <div style={{ fontSize: 52, fontWeight: 800 }}>then</div>, at: wf(scene, 6, 'then multiply') },
        { tex: T`\times\,1024`, at: wf(scene, 6, 'multiply'), color: GRN },
      ]} />
      <Pcs x={60} y={200} items={[
        { tex: T`2046\div1023`, at: t(7) },
        { tex: '=2', at: wf(scene, 7, 'is two', 1), color: GRN },
      ]} />
      <Pcs x={60} y={380} items={[
        { tex: T`2\times1024`, at: wf(scene, 7, 'two times') },
        { tex: '=2048', at: wf(scene, 7, 'is two thousand', 1), color: GRN },
      ]} />
      <Chip x={60} y={600} start={wf(scene, 8, 'when would')} color={VIO}>pick this when both sums are quick to add</Chip>
    </>
  );
};

// ----- Traps -----
const TrapTag: React.FC<{ letter: string; v: string; start: number; end: number; strike?: number }> = ({ letter, v, start, end, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 50, top: 160, display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `4px solid ${RED}`, borderRadius: 22, padding: '6px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: GREY }}>{letter}</span>
      <span style={{ position: 'relative' }}>
        <Tex tex={v} size={60} color={RED} />
        <span style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `${108 * ease(f, strike, 12)}%`, background: RED, borderRadius: 4, transform: 'rotate(-4deg)' }} />
      </span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const arrow = (s: number, hl?: number): It => ({ node: <div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>×2</div>, at: s, hl, hlc: C.violetSoft });
  const chain = wf(scene, 2, 'one thousand'); // B stays up until here
  return (
    <>
      {/* B */}
      <TrapTag letter="B" v="2046" start={t(0)} end={chain} strike={t(1, 0.8)} />
      <Win from={t(0)} to={chain}>
        <Pcs x={380} y={160} items={[{ tex: T`\dfrac{2046}{\textcolor{#ef4343}{1}}`, at: wf(scene, 0, 'is the top') }]} />
        <Lab x={760} y={185} start={wf(scene, 0, "isn't one")} color={RED}>the bottom is not 1</Lab>
        <Pcs x={380} y={400} items={[{ tex: T`\dfrac{1023}{1024}<1`, at: wf(scene, 0, 'tiny bit'), color: VIO }]} />
        <Pcs x={380} y={625} items={[{ tex: T`2046\div\dfrac{1023}{1024}`, at: wf(scene, 1, 'dividing') }, { tex: T`>2046`, at: wf(scene, 1, 'gives') }]} />
      </Win>
      {/* A */}
      <TrapTag letter="A" v="1024" start={chain} end={t(3)} strike={t(2, 0.85)} />
      <Win from={chain} to={t(3)}>
        <Pcs x={60} y={310} size={72} items={[
          { tex: T`\dfrac12`, at: chain, color: VIO },
          arrow(chain, wf(scene, 2, 'going from')),
          { tex: '1', at: chain },
          arrow(chain),
          { tex: '2', at: chain },
          { tex: T`\cdots`, at: chain },
          arrow(chain),
          { tex: '1024', at: chain, color: GRN },
        ]} />
        <Lab x={60} y={510} start={wf(scene, 2, 'ten doublings')} color={RED}>counted 10: from 1 up to 1024</Lab>
        <Lab x={60} y={600} start={wf(scene, 2, 'going from')} color={VIO}>but 1/2 to 1 is one more!</Lab>
      </Win>
      {/* D */}
      <TrapTag letter="D" v="4096" start={t(3)} end={t(4)} strike={t(3, 0.85)} />
      <Ladder g={G2} lo={-10} start={t(3)} end={t(4)} />
      <Brk g={G2} span={11} pos={() => 10} start={t(3)} end={t(4)} color={OK} mid="11" midAt={t(3, 0.1)} />
      <Brk g={G2} span={12} pos={() => 10} start={t(3)} end={t(4)} color={RED} side="right" mid="12" midAt={wf(scene, 3, 'twelve doublings')} />
      <Win from={t(3)} to={t(4)}>
        <Pcs x={60} y={300} items={[{ tex: T`2^{12}=4096`, at: wf(scene, 3, 'twelve doublings') }]} />
        <Lab x={60} y={440} start={wf(scene, 3, 'twelve doublings')} color={RED}>one rung too far</Lab>
      </Win>
      {/* E */}
      <TrapTag letter="E" v={T`1{,}048{,}576`} start={t(4)} end={INF} strike={t(4, 0.85)} />
      <Win from={t(4)}>
        <Pcs x={60} y={300} items={[
          { tex: T`1024\div\dfrac{1}{1024}`, at: wf(scene, 4, 'last piece') },
          { tex: T`=1024\times1024`, at: wf(scene, 4, 'over') },
        ]} />
        <Lab x={60} y={520} start={wf(scene, 4, 'last piece')} color={RED}>only the last pair, not the whole sums</Lab>
      </Win>
      {void f}
    </>
  );
};

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 230, background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, 2, 10) }}>
      <div style={{ fontSize: 56, fontWeight: 800 }}>What is</div>
      <Frac b={3} n={4} size={76} top={[wf(scene, 0, 'on top'), INF]} bot={[wf(scene, 1, 'on the bottom'), INF]} botAt={wf(scene, 1, 'on the bottom')} />
      <div style={{ fontSize: 64, fontWeight: 800 }}>?</div>
    </div>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 230, background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, 2, 10) }}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>What is</div>
        <Frac b={3} n={4} size={76} />
        <div style={{ fontSize: 64, fontWeight: 800 }}>?</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1640} y={610} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const pos = (ff: number) => kf(ff, [[wf(scene, 1, 'one ninth'), 4], [wf(scene, 1, 'power three'), 3]]);
  const five = wf(scene, 2, 'five threes');
  return (
    <>
      <Ladder g={G3} lo={-4} end={t(3)} />
      <Brk g={G3} span={5} pos={pos} start={wf(scene, 0, 'power minus one')} end={t(3)} mid="5 steps" midAt={wf(scene, 0, 'five steps')} />
      <Win to={t(1)}>
        <Pcs x={80} y={220} items={[{ tex: '81', at: wf(scene, 0, 'eighty one') }, { tex: T`=3^{4}`, at: wf(scene, 0, 'power four') }]} />
        <Pcs x={80} y={390} items={[{ tex: T`\dfrac13`, at: wf(scene, 0, 'one third'), color: VIO }, { tex: T`=3^{-1}`, at: wf(scene, 0, 'power minus one'), color: VIO }]} />
      </Win>
      <Win from={t(1)} to={t(2)}>
        <Pcs x={80} y={220} items={[{ tex: '27', at: wf(scene, 1, 'twenty seven') }, { tex: T`=3^{3}`, at: wf(scene, 1, 'power three') }]} />
        <Pcs x={80} y={390} items={[{ tex: T`\dfrac19`, at: wf(scene, 1, 'one ninth'), color: VIO }, { tex: T`=3^{-2}`, at: wf(scene, 1, 'power minus two'), color: VIO }]} />
        <Lab x={80} y={600} start={wf(scene, 1, 'five steps')} color={VIO}>5 steps again</Lab>
      </Win>
      <Lab x={80} y={600} start={wf(scene, 2, 'multiplies')} end={t(3)} color={VIO}>each step: × 3</Lab>
      <Pcs x={60} y={250} items={[
        { tex: T`3\times3\times3\times3\times3`, at: five, color: GRN },
        { tex: T`=3\times81`, at: wf(scene, 2, 'three times') },
      ]} />
      <Pcs x={60} y={430} items={[{ tex: T`3\times81=\,?`, at: t(3) }]} end={t(4)} />
      <Badge x={600} y={560} value="243" start={t(4)} />
      <Confetti x={600} y={560} start={t(4)} seed={9} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const pos = (ff: number) => kf(ff, [[t(0, 0.35), 10], [t(0, 0.95), 1]]);
  return (
    <>
      <Ladder g={G2} lo={-10} end={t(2)} />
      <Brk g={G2} span={11} pos={pos} end={t(2)} mid="11 apart" midAt={t(0, 0.1)} />
      <Win to={t(2)}>
        <Chip x={60} y={220} start={t(0, 0.05)} color={VIO}>compare piece by piece</Chip>
        <Pcs x={60} y={420} items={[{ tex: T`\text{top}=\text{bottom}\times2^{11}`, at: wf(scene, 1, 'times bigger') }]} />
        <Lab x={60} y={540} start={wf(scene, 1, 'same number')} color={GRN}>same factor for every piece</Lab>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Match first, add later!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the giant fraction with "= ?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Don't", <span key="s" style={{ color: GRN }}>Add Yet!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <Frac size={40} />
      <div style={{ fontSize: 110, fontWeight: 900, color: VIO }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
