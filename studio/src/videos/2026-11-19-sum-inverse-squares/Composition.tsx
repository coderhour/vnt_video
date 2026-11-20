import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-sum-inverse-squares';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const RED = C.red;
const OK = C.green;
const TEAL = C.primary;
const VIO = C.violet;
const FLOOR = '#5b6b8c';
const ODD = '#f08a24';
const MUTED = C.muted;
const GREY = '#cfd4df';

const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;
const SUM = '\\dfrac{1}{1^2} + \\dfrac{1}{2^2} + \\dfrac{1}{3^2} + \\cdots + \\dfrac{1}{100^2}';

// ---------- timing from the WAVs ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = Math.max(0, t.indexOf(phrase.toLowerCase()));
  const segs = SG[`${s.id}:${i}`] ?? [[0, s.lines[i].frames]];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + ((SG[`${s.id}:${i}`] ?? [[0, 0]])[k] ?? [0, 0])[0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`] ?? [[0, s.lines[i].frames]];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- small pieces ----------
/** Absolute-positioned group that fades in at `start` and out at `end`. cx = x is the centre. */
const Abs: React.FC<{ x: number; y: number; start: number; end?: number; cx?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, cx = false, w = 600, style, children }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 12);
  const o = e * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx ? x - w / 2 : x, top: y, width: cx ? w : undefined, display: cx ? 'flex' : undefined, justifyContent: cx ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - e) * 16}px)`, ...style }}>
      {children}
    </div>
  );
};

const TX: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; cx?: boolean; w?: number }> = ({ x, y, start, end, tex, size = 56, color = INK, cx, w }) => (
  <Abs x={x} y={y} start={start} end={end} cx={cx} w={w}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; cx?: boolean; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, cx, w = 1200, weight = 800, children }) => (
  <Abs x={x} y={y} start={start} end={end} cx={cx} w={w}>
    <div style={{ fontSize: size, fontWeight: weight, color }}>{children}</div>
  </Abs>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; solid?: boolean; cx?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color = INK, size = 46, solid = false, cx, w = 900, children }) => (
  <Abs x={x} y={y} start={start} end={end} cx={cx} w={w}>
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 12 }}>{children}</div>
  </Abs>
);

const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={10} layout="none">
    <Audio src={TICK} volume={0.2} />
  </Sequence>
);

/** A domino card: two halves joined, e.g. +1/2 | -1/3. */
const Domino: React.FC<{ a: string; b: string; color: string; size?: number }> = ({ a, b, color, size = 52 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'stretch', border: `5px solid ${color}`, borderRadius: 18, overflow: 'hidden', background: C.card, boxShadow: '0 6px 18px rgba(30,40,80,0.1)' }}>
    <div style={{ padding: '6px 22px', background: `${color}22`, display: 'flex', alignItems: 'center' }}><Tex tex={a} size={size} color={color} /></div>
    <div style={{ width: 5, background: color }} />
    <div style={{ padding: '6px 22px', display: 'flex', alignItems: 'center' }}><Tex tex={b} size={size} color={color} /></div>
  </div>
);

// ---------- bars: the terms 1, 1/4, 1/9, 1/16, ..., 1/100^2 ----------
const BH = [1, 1 / 4, 1 / 9, 1 / 16];
const BarRow: React.FC<{ xs: number[]; unit: number; base: number; bw: number; start: (k: number) => number; color?: (k: number) => string; dots?: boolean; sliver?: boolean }> = ({ xs, unit, base, bw, start, color = () => TEAL, dots = true, sliver = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(4).map((k) => {
        const p = Math.min(1, pop(f, start(k)));
        const h = BH[k] * unit;
        return <div key={k} style={{ position: 'absolute', left: xs[k] - bw / 2, top: base - h, width: bw, height: h, background: color(k), borderRadius: '10px 10px 0 0', transform: `scaleY(${p})`, transformOrigin: 'bottom', opacity: p > 0 ? 1 : 0 }} />;
      })}
      {dots && <div style={{ position: 'absolute', left: xs[4] - 60, top: base - 70, width: 120, textAlign: 'center', fontSize: 80, fontWeight: 900, color: MUTED, opacity: ease(f, start(4), 10) }}>⋯</div>}
      {sliver && <div style={{ position: 'absolute', left: xs[5] - bw / 2, top: base - 4, width: bw, height: 4, background: TEAL, opacity: ease(f, start(5), 10) }} />}
      <div style={{ position: 'absolute', left: xs[0] - bw, top: base, width: xs[5] - xs[0] + bw * 2, height: 3, background: C.line }} />
    </>
  );
};

// ---------- number line ----------
const NX = (v: number, lo = 1) => 340 + (v - lo) * 1290;
const NY = 660;
const NumLine: React.FC<{ start: number; lo?: number; hi?: number; end?: number; children?: React.ReactNode }> = ({ start, lo = 1, hi = 2.1, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: NX(lo, lo) - 30, top: NY - 3, width: NX(hi, lo) - NX(lo, lo) + 60, height: 6, background: '#b9c0cf', borderRadius: 3 }} />
      {children}
    </div>
  );
};
/** A small tick with a label under the line. */
const NTick: React.FC<{ v: number; label: string; start: number; lo?: number; color?: string; dot?: boolean }> = ({ v, label, start, lo = 1, color = INK, dot = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: NX(v, lo) - 2, top: NY - 16, width: 4, height: 32, background: color }} />
      {dot && <div style={{ position: 'absolute', left: NX(v, lo) - 14, top: NY - 14, width: 28, height: 28, borderRadius: 14, background: color }} />}
      <div style={{ position: 'absolute', left: NX(v, lo) - 80, top: NY + 18, width: 160, textAlign: 'center', fontSize: 46, fontWeight: 800, color }}>{label}</div>
    </div>
  );
};
/** A pin dropping onto the line (floor or ceiling), label above. `from` -> `v` slides at `slideAt`. */
const Pin: React.FC<{ v: number; label: string; color: string; start: number; end?: number; from?: number; slideAt?: number; lo?: number }> = ({ v, label, color, start, end, from, slideAt = 0, lo = 1 }) => {
  const f = useCurrentFrame();
  const drop = ease(f, start, 14);
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  if (drop <= 0.01 || o <= 0.01) return null;
  const val = from === undefined ? v : v + (from - v) * (1 - ease(f, slideAt, 18));
  const x = NX(val, lo);
  const dy = (1 - drop) * -60;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: drop * o }}>
      <div style={{ position: 'absolute', left: x - 4, top: NY - 100 + dy, width: 8, height: 100, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x - 18, top: NY - 18 + dy, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `22px solid ${color}` }} />
      <div style={{ position: 'absolute', left: x - 90, top: NY - 160 + dy, width: 180, textAlign: 'center', fontSize: 52, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};
const Window: React.FC<{ a: number; b: number; start: number; end?: number; color?: string; lo?: number }> = ({ a, b, start, end, color = TEAL, lo = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: NX(a, lo), top: NY - 70, width: (NX(b, lo) - NX(a, lo)) * ease(f, start, 16), height: 70, background: `${color}30`, borderBottom: `6px solid ${color}`, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }} />;
};
/** A choice marker on the line: letter in a circle above the line. */
const Dot: React.FC<{ v: number; letter: string; start: number; color?: string; lo?: number; below?: boolean }> = ({ v, letter, start, color = INK, lo = 1, below = false }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, pop(f, start));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: NX(v, lo) - 30, top: below ? NY + 86 : NY - 78, width: 60, height: 60, borderRadius: 30, background: color, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>{letter}</div>
  );
};

// ---------- chain of dominoes (tokens), with cancelling pairs ----------
type Tok = { tex: string; id?: string; op?: boolean; lab?: string };
const P = (s: string): Tok[] => [{ tex: '\\Big(', op: true }, ...[], { tex: s, op: true }, { tex: '\\Big)', op: true }];
void P;
const open: Tok = { tex: '\\Big(', op: true };
const close: Tok = { tex: '\\Big)', op: true };
const plus: Tok = { tex: '+', op: true };
const minus: Tok = { tex: '-', op: true };
const dots: Tok = { tex: '\\cdots', op: true, id: 'dots' };
const fr = (a: string, b: string, id?: string, col?: string): Tok => ({ tex: `\\dfrac{${a}}{${b}}`, id, op: false, ...(col ? { tex: tc(col, `\\dfrac{${a}}{${b}}`) } : {}) });

const Chain: React.FC<{ toks: Tok[]; x: number; y: number; start: number; end?: number; size?: number; pairs?: { ids: string[]; at: number }[]; keep?: string[]; keepAt?: number; color?: string }> = ({ toks, x, y, start, end, size = 48, pairs = [], keep = [], keepAt, color = INK }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 12);
  const o = e * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  const dimK = keepAt !== undefined ? ease(f, keepAt, 14) : 0;
  const labE = ease(f, start + 24, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - e) * 16}px)` }}>
      {toks.map((t, i) => {
        const pr = pairs.find((p) => t.id && p.ids.includes(t.id));
        const cp = pr ? ease(f, pr.at, 14) : 0;
        const isKeep = t.id && keep.includes(t.id);
        let op = 1 - 0.75 * cp;
        let col = color;
        if (keepAt !== undefined && !isKeep) op *= 1 - 0.8 * dimK;
        if (keepAt !== undefined && isKeep) col = OK;
        return (
          <div key={i} style={{ position: 'relative', opacity: op, transform: isKeep && dimK > 0 ? `scale(${1 + 0.15 * dimK})` : undefined }}>
            <Tex tex={t.tex} size={size} color={col} />
            {t.lab && <div style={{ position: 'absolute', top: 'calc(50% + 66px)', left: '50%', transform: 'translateX(-50%)', opacity: 0.6 * labE * (1 - dimK) }}><Tex tex={t.lab} size={36} color={MUTED} /></div>}
            {cp > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, width: `calc(${cp * 100}% + 12px)`, background: RED, borderRadius: 4, marginTop: -4 }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card (shared by question / asked / try1) ----------
const QCard: React.FC<{ start?: number; markAt?: number; y?: number; sumTex?: string }> = ({ start = -100, markAt = -100, y = 170, sumTex = SUM }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px 22px', boxShadow: '0 10px 34px rgba(30,40,80,0.1)', ...fadeUp(f, start, 14) }}>
      <div style={{ fontSize: 48, fontWeight: 700, marginBottom: 6 }}>
        Which is <Mark on={markAt}>closest</Mark> to
      </div>
      <Tex tex={sumTex} size={60} />
    </div>
  );
};

const ChoiceChips: React.FC<{ items: string[]; x: number; y: number; start: number; hl?: number[]; hlEnd?: number[]; green?: number; greenAt?: number }> = ({ items, x, y, start, hl = [], hlEnd = [], green, greenAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 12) }}>
      {items.map((c, i) => {
        const h = hl[i] !== undefined ? ease(f, hl[i], 8) * (hlEnd[i] !== undefined ? fadeTo(f, hlEnd[i], 0, 10) : 1) : 0;
        const g = green === i ? ease(f, greenAt, 10) : 0;
        return (
          <div key={i} style={{ background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : INK, border: `4px solid ${g > 0 ? OK : h > 0.5 ? TEAL : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * h})` }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const CH = ['1', '1.25', '1.65', '2', '5.19'];

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 52, color }) => (
  <TX x={x} y={y} cx w={440} start={start} end={end} tex={tex} size={size} color={color} />
);

// ================= scenes =================

// ----- intro -----
const IXS = [330, 600, 870, 1140, 1380, 1580];
const Intro: SceneComponent = ({ scene }) => {
  const st = (k: number) => [0, wf(scene, 0, 'a quarter', 0), wf(scene, 0, 'a ninth', 0), wf(scene, 0, 'a hundred', -6), wf(scene, 0, 'a hundred', 4), wf(scene, 0, 'a hundred', 14)][k];
  return (
    <>
      <BarRow xs={IXS} unit={300} base={620} bw={130} start={st} />
      <Lab x={IXS[0]} y={636} start={st(0) + 6} tex="1" />
      <Lab x={IXS[1]} y={636} start={st(1) + 6} tex="\dfrac14" />
      <Lab x={IXS[2]} y={636} start={st(2) + 6} tex="\dfrac19" />
      <Lab x={IXS[5]} y={636} start={st(5) + 6} tex="\dfrac1{100^2}" />
      <Abs x={1150} y={190} start={wf(scene, 0, 'guess the total', 0)} w={560} cx>
        <div style={{ textAlign: 'center', lineHeight: 1 }}>
          <div style={{ fontSize: 56, fontWeight: 800, color: MUTED }}>total</div>
          <div style={{ fontSize: 170, fontWeight: 900, color: VIO }}>?</div>
        </div>
      </Abs>
    </>
  );
};

// ----- question -----
const QXS = [420, 500, 580, 660, 730, 800];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = [wf(scene, 2, 'choice a'), wf(scene, 2, 'choice b'), wf(scene, 2, 'choice c'), wf(scene, 3, 'choice d'), wf(scene, 3, 'choice e')];
  const he = [hl[1], hl[2], scene.lines[3].from, hl[4], scene.lines[4].from];
  void f;
  return (
    <>
      <QCard start={0} markAt={wf(scene, 1, 'closest')} />
      <BarRow xs={QXS} unit={110} base={600} bw={44} start={() => -100} />
      <ChoiceChips items={CH} x={90} y={700} start={0} hl={hl} hlEnd={he} />
    </>
  );
};

// ----- asked -----
const AXS = [280, 660, 1040, 1330, 1520, 1660];
const Asked: SceneComponent = ({ scene }) => {
  const t2 = wf(scene, 0, 'one over two squared');
  const t3 = wf(scene, 0, 'one over three squared');
  const tf = wf(scene, 0, 'the pieces shrink');
  return (
    <>
      <QCard />
      <BarRow xs={AXS} unit={190} base={640} bw={110} start={() => -100} />
      <Lab x={AXS[1]} y={660} start={t2} tex="\dfrac1{2^2} = \dfrac14" size={50} />
      <Lab x={AXS[2]} y={660} start={t3} tex="\dfrac1{3^2} = \dfrac19" size={50} />
      <Abs x={1180} y={500} start={tf} end={wf(scene, 1, 'we only need')} w={420} cx>
        <div style={{ fontSize: 46, fontWeight: 900, color: TEAL, textAlign: 'center' }}>shrinks fast →</div>
      </Abs>
      <Chip x={1100} y={500} start={wf(scene, 1, 'we only need')} cx w={1000} color={VIO} size={46}>nearest choice, not the exact total</Chip>
    </>
  );
};

// ----- try1 -----
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <BarRow xs={QXS} unit={110} base={600} bw={44} start={() => -100} />
    <ChoiceChips items={CH} x={90} y={700} start={-100} />
    <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
  </>
);

// ----- sol1-start -----
const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'one, then');
  const t2 = wf(scene, 1, 'one and a quarter');
  const t3 = wf(scene, 1, 'a bit more');
  const dv = interpolate(f, [t2 - 12, t2 + 14, t3 - 12, t3 + 14], [1, 1.25, 1.25, 1.36], clamp);
  return (
    <>
      <Abs x={960} y={290} cx w={1400} start={wf(scene, 0, 'floor')}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <div style={{ border: `6px dashed ${FLOOR}`, color: FLOOR, borderRadius: 24, padding: '14px 44px', fontSize: 64, fontWeight: 900 }}>floor</div>
          <div style={{ fontSize: 130, fontWeight: 900, color: VIO, opacity: ease(f, wf(scene, 0, 'trap'), 10) }}>?</div>
          <div style={{ border: `6px dashed ${VIO}`, color: VIO, borderRadius: 24, padding: '14px 44px', fontSize: 64, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'ceiling'), 10) }}>ceiling</div>
        </div>
      </Abs>
      <NumLine start={wf(scene, 1, 'watch')} hi={1.7}>
        <NTick v={1} label="1" start={t1} />
        <NTick v={1.25} label="1.25" start={t2} />
        <NTick v={1.36} label="1.36" start={t3} />
        <div style={{ position: 'absolute', left: NX(dv) - 20, top: NY - 20, width: 40, height: 40, borderRadius: 20, background: TEAL, boxShadow: '0 4px 12px rgba(12,194,129,0.5)' }} />
      </NumLine>
      <Tick at={t2} />
      <Tick at={t3} />
    </>
  );
};

// ----- sol1-ceiling -----
const CHAIN_CEIL: Tok[] = [open, fr('1', '2', 'h'), { ...minus, lab: '\\text{covers } \\dfrac1{3^2}' }, fr('1', '3', 'c1'), close, plus, open, fr('1', '3', 'c2'), { ...minus, lab: '\\dfrac1{4^2}' }, fr('1', '4', 'q'), close, plus, dots, plus, open, fr('1', '99', 'n'), { ...minus, lab: '\\dfrac1{100^2}' }, fr('1', '100', 'z'), close];
const Sol1Ceiling: SceneComponent = ({ scene }) => {
  const g1End = wf(scene, 2, 'line up', -2);
  const g3End = wf(scene, 5, 'the first two');
  const tCancel = wf(scene, 3, 'minus a third');
  const tEnds = wf(scene, 4, 'only the ends');
  return (
    <>
      <NumLine start={0}>
        <NTick v={1} label="1" start={0} />
        <NTick v={1.25} label="1.25" start={0} />
        <Pin v={1.75} label="1.75" color={VIO} start={wf(scene, 5, 'less than one and three')} />
      </NumLine>
      {/* L1: the domino */}
      <Win from={wf(scene, 0, 'here')} to={g1End}>
        <Abs x={150} y={190} start={wf(scene, 0, 'one over two times')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <Tex tex="\dfrac{1}{2 \times 3} =" size={56} />
            <Domino a="\dfrac12" b="-\dfrac13" color={VIO} />
          </div>
        </Abs>
        <TX x={150} y={400} start={wf(scene, 0, 'three sixths')} tex="\dfrac36 - \dfrac26 = \dfrac16" />
      </Win>
      {/* L2: the 1/9 piece fits under the 1/6 domino */}
      <Win from={wf(scene, 1, 'one over three squared')} to={g1End}>
        <TX x={960} y={190} start={wf(scene, 1, 'one over three squared')} tex="\dfrac1{3^2} = \dfrac19" />
        <TX x={960} y={350} start={wf(scene, 1, 'smaller than')} tex={`${tc(TEAL, '\\dfrac19')} < ${tc(VIO, '\\dfrac16')}`} />
        <div style={{ position: 'absolute', left: 1520, top: 190, width: 170, height: 180, background: VIO, borderRadius: 14, opacity: 0.9, display: 'flex', alignItems: 'flex-end' }} />
        <div style={{ position: 'absolute', left: 1520, top: 190 + 60, width: 170, height: 120, background: TEAL, borderRadius: 14, transform: `translateY(${(1 - ease(useCurrentFrame(), wf(scene, 1, 'fits'), 14)) * -140}px)` }} />
        <TX x={1710} y={190} start={wf(scene, 1, 'smaller than')} tex={tc(VIO, '1/6')} size={52} />
        <TX x={1710} y={290} start={wf(scene, 1, 'fits')} tex={tc(TEAL, '1/9')} size={52} />
      </Win>
      {/* L4-L6: the chain */}
      <Chain toks={CHAIN_CEIL} x={150} y={190} start={wf(scene, 2, 'a half minus')} end={g3End} pairs={[{ ids: ['c1', 'c2'], at: tCancel }]} keep={['h', 'z']} keepAt={tEnds} />
      <Tick at={tCancel + 4} />
      <TX x={150} y={325} start={wf(scene, 4, 'one half, minus')} end={g3End} tex={tc(OK, '\\dfrac12 - \\dfrac1{100}')} />
      <TX x={150} y={485} start={wf(scene, 4, 'so all the pieces')} end={g3End} tex="\dfrac1{3^2} + \cdots + \dfrac1{100^2} < \dfrac12 - \dfrac1{100} < \dfrac12" size={52} />
      {/* L7 */}
      <TX x={150} y={200} start={wf(scene, 5, 'the first two')} tex="1 + \dfrac14 = 1.25" />
      <TX x={150} y={350} start={wf(scene, 5, 'so the total')} tex={`\\text{total} < 1.25 + \\dfrac12 = ${tc(VIO, '1.75')}`} />
    </>
  );
};

// ----- sol1-floor -----
const CHAIN_FLOOR: Tok[] = [open, fr('1', '3', 'h'), minus, fr('1', '4', 'q'), close, plus, dots, plus, open, fr('1', '100', 'n'), minus, fr('1', '101', 'z'), close];
const Sol1Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1End = wf(scene, 2, 'chain these', -2);
  const tEnds = wf(scene, 2, 'only one third');
  return (
    <>
      <NumLine start={0}>
        <NTick v={1} label="1" start={0} />
        <NTick v={1.25} label="1.25" start={0} />
        <Pin v={1.75} label="1.75" color={VIO} start={-100} />
        <Pin v={1.5} label="1.5" color={FLOOR} start={wf(scene, 3, 'more than one and a half')} />
      </NumLine>
      <Win from={wf(scene, 0, 'now the floor', 0)} to={g1End}>
        <Abs x={150} y={190} start={wf(scene, 0, 'one over three times four')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <Tex tex="\dfrac{1}{3 \times 4} =" size={56} />
            <Domino a="\dfrac13" b="-\dfrac14" color={FLOOR} />
            <Tex tex="= \dfrac1{12}" size={56} />
          </div>
        </Abs>
        <TX x={150} y={375} start={wf(scene, 1, 'a ninth')} tex={`\\dfrac19 > ${tc(FLOOR, '\\dfrac1{12}')}`} />
        <div style={{ position: 'absolute', left: 1300, top: 330, width: 170, height: 110, background: TEAL, borderRadius: 14, opacity: ease(f, wf(scene, 1, 'a ninth'), 12) }} />
        <div style={{ position: 'absolute', left: 1300, top: 330 + 36, width: 170, height: 74, background: FLOOR, borderRadius: 14, opacity: ease(f, wf(scene, 1, 'fits underneath'), 12) }} />
        <TX x={1490} y={320} start={wf(scene, 1, 'a ninth')} tex={tc(TEAL, '1/9')} size={52} />
        <TX x={1490} y={395} start={wf(scene, 1, 'fits underneath')} tex={tc(FLOOR, '1/12')} size={52} />
      </Win>
      <Chain toks={CHAIN_FLOOR} x={150} y={190} start={wf(scene, 2, 'chain these')} pairs={[]} keep={['h', 'z']} keepAt={tEnds} />
      <TX x={150} y={320} start={wf(scene, 2, 'only one third')} end={wf(scene, 3, 'still more than', -4)} tex={tc(OK, '\\dfrac13 - \\dfrac1{101}')} />
      <TX x={150} y={320} start={wf(scene, 3, 'still more than', -4)} tex="\dfrac13 - \dfrac1{101} > \dfrac14" />
      <TX x={150} y={470} start={wf(scene, 3, 'so the total')} tex={`\\text{total} > 1.25 + \\dfrac14 = ${tc(FLOOR, '1.5')}`} />
    </>
  );
};

// ----- sol1-answer -----
const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tReveal = lineEnd(scene, 2);
  const tc1 = wf(scene, 0, 'between');
  const dots2 = wf(scene, 1, 'every number');
  const gap = wf(scene, 2, 'one and a quarter and two');
  const revealWord = segStart(scene, 2, 1, 0);
  return (
    <>
      <NumLine start={0} hi={2.1}>
        <Window a={1.5} b={1.75} start={tc1} />
        <NTick v={1} label="1" start={0} />
        <NTick v={1.25} label="1.25" start={dots2} />
        <NTick v={1.65} label="1.65" start={dots2} />
        <NTick v={2} label="2" start={dots2} />
        <Pin v={1.5} label="1.5" color={FLOOR} start={-100} />
        <Pin v={1.75} label="1.75" color={VIO} start={-100} />
        <Dot v={1} letter="A" start={dots2} />
        <Dot v={1.25} letter="B" start={dots2 + 3} />
        <Dot v={1.65} letter="C" start={dots2 + 6} color={f >= revealWord ? OK : INK} />
        <Dot v={2} letter="D" start={dots2 + 9} />
        <Abs x={1500} y={NY - 190} start={dots2 + 12}><div style={{ fontSize: 40, fontWeight: 800, color: MUTED }}>E 5.19 is off the line</div></Abs>
        {/* L2: bracket 1.5 -> 1.65 */}
        <Win from={dots2 + 12} to={gap}>
          <div style={{ position: 'absolute', left: NX(1.5), top: NY + 82, width: NX(1.65) - NX(1.5), height: 20, borderLeft: `6px solid ${TEAL}`, borderRight: `6px solid ${TEAL}`, borderBottom: `6px solid ${TEAL}` }} />
          <div style={{ position: 'absolute', left: NX(1.575) - 90, top: NY + 106, width: 180, textAlign: 'center', fontSize: 50, fontWeight: 900, color: TEAL }}>0.15</div>
        </Win>
        {/* L3: gaps */}
        <div style={{ position: 'absolute', left: NX(1.25), top: NY - 4, width: (NX(1.5) - NX(1.25)) * ease(f, gap, 14), height: 8, background: RED }} />
        <div style={{ position: 'absolute', left: NX(1.75), top: NY - 4, width: (NX(2) - NX(1.75)) * ease(f, gap + 8, 14), height: 8, background: RED }} />
        <Abs x={(NX(1.25) + NX(1.5)) / 2} y={NY + 82} cx w={260} start={gap}><div style={{ fontSize: 46, fontWeight: 900, color: RED }}>0.25</div></Abs>
        <Abs x={(NX(1.75) + NX(2)) / 2} y={NY + 82} cx w={260} start={gap + 8}><div style={{ fontSize: 46, fontWeight: 900, color: RED }}>0.25</div></Abs>
      </NumLine>
      <TX x={150} y={190} start={tc1} tex={`${tc(FLOOR, '1.5')} < \\text{total} < ${tc(VIO, '1.75')}`} />
      <Note x={150} y={320} start={wf(scene, 2, 'a quarter away', -30)} color={RED} size={46} w={900}>B and D: at least 0.25 away</Note>
      <Confetti x={1560} y={360} start={tReveal} seed={7} />
      <Answer x={1560} y={360} value="C" start={tReveal} chime={CHIME} />
    </>
  );
};

// ----- sol2 -----
const CHAIN_ODD: Tok[] = [open, fr('2', '3', 'h'), minus, fr('2', '5', 'c1'), close, plus, open, fr('2', '5', 'c2'), minus, fr('2', '7', 'q'), close, plus, dots, plus, open, fr('2', '199', 'n'), minus, fr('2', '201', 'z'), close];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gA = wf(scene, 3, 'so a quarter', -2); // end of rules group
  const gB = wf(scene, 6, 'chain them', -2);
  const gC = wf(scene, 7, 'add the first', -2);
  const gD = wf(scene, 8, 'with our floor', -2);
  const tCancel = wf(scene, 6, 'only two thirds', -8);
  return (
    <>
      {/* L1-L3 rules */}
      <Win from={0} to={gA}>
        <TX x={150} y={190} start={wf(scene, 0, 'three times five')} tex="3 \times 5 = 15" />
        <TX x={880} y={190} start={wf(scene, 0, 'four squared')} tex="4^2 = 16" />
        <Chip x={560} y={205} start={wf(scene, 0, 'one less')} color={ODD} size={38}>1 less</Chip>
        <TX x={150} y={310} start={wf(scene, 1, 'five times seven')} tex="5 \times 7 = 35" />
        <TX x={880} y={310} start={wf(scene, 1, 'thirty-six')} tex="6^2 = 36" />
        <Abs x={1250} y={205} start={wf(scene, 0, 'one less')} w={100}><div style={{ fontSize: 60, color: OK, fontWeight: 900 }}>✓</div></Abs>
        <Abs x={1250} y={325} start={wf(scene, 1, 'thirty-six') + 10} w={100}><div style={{ fontSize: 60, color: OK, fontWeight: 900 }}>✓</div></Abs>
        <Abs x={960} y={520} cx w={1560} start={wf(scene, 2, 'the odd numbers')}>
          <div style={{ background: C.card, border: `6px solid ${ODD}`, borderRadius: 26, padding: '14px 34px', fontSize: 42, fontWeight: 800, color: INK, lineHeight: 1.25, textAlign: 'center', whiteSpace: 'normal', width: 1560, boxSizing: 'border-box' }}>
            odd neighbors of an even number multiply to <span style={{ color: ODD }}>one less</span> than its square
          </div>
        </Abs>
      </Win>
      {/* L4-L6 */}
      <Win from={gA} to={gB}>
        <TX x={150} y={190} start={wf(scene, 3, 'so a quarter')} tex={`\\dfrac14 = \\dfrac4{16} < \\dfrac4{15} = ${tc(ODD, '\\dfrac23 - \\dfrac25')}`} size={54} />
        <TX x={150} y={360} start={wf(scene, 4, 'a ninth')} tex={`\\dfrac19 = \\dfrac4{36} < \\dfrac4{35} = ${tc(ODD, '\\dfrac25 - \\dfrac27')}`} size={54} />
        <TX x={150} y={530} start={wf(scene, 5, 'the last piece')} tex={`\\dfrac1{100^2} = \\dfrac4{200^2} < \\dfrac4{199 \\times 201} = ${tc(ODD, '\\dfrac2{199} - \\dfrac2{201}')}`} size={50} />
      </Win>
      {/* L7 */}
      <Chain toks={CHAIN_ODD} x={150} y={190} start={wf(scene, 6, 'chain them')} end={gC} pairs={[{ ids: ['c1', 'c2'], at: tCancel - 14 }]} keep={['h', 'z']} keepAt={tCancel} color={ODD} />
      <TX x={150} y={340} start={tCancel} end={gC} tex={tc(OK, '\\dfrac23 - \\dfrac2{201}')} />
      {/* L8-L10 */}
      <TX x={150} y={190} start={wf(scene, 7, 'add the first')} tex={`\\text{total} < 1 + \\dfrac23 = 1\\tfrac23 \\approx ${tc(ODD, '1.67')}`} />
      <NumLine start={wf(scene, 7, 'the total is less')} hi={2.1}>
        <NTick v={1} label="1" start={0} />
        <NTick v={1.65} label="1.65" start={wf(scene, 8, 'choice c')} />
        <Pin v={1.5} label="1.5" color={FLOOR} start={wf(scene, 7, 'the total is less')} />
        <Pin v={1.75} label="1.75" color={VIO} start={wf(scene, 7, 'the total is less')} end={wf(scene, 7, 'the total is less') + 30} />
        <Pin v={1.67} from={1.75} slideAt={wf(scene, 7, 'the total is less') + 12} label="1.67" color={ODD} start={wf(scene, 7, 'the total is less') + 12} />
        <Window a={1.5} b={1.67} start={wf(scene, 8, 'with our floor')} color={ODD} />
        <Dot v={1.65} letter="C" start={wf(scene, 8, 'choice c')} color={OK} below />
      </NumLine>
      <TX x={NX(1.585)} y={NY - 370} cx w={400} start={wf(scene, 8, 'only a sixth')} end={wf(scene, 9, 'when would you', -2)} tex="\dfrac16" color={ODD} size={60} />
      <Win from={wf(scene, 8, 'only a sixth')} to={wf(scene, 9, 'when would you', -2)}>
        <div style={{ position: 'absolute', left: NX(1.5), top: NY - 200, width: NX(1.67) - NX(1.5), height: 16, borderLeft: `6px solid ${ODD}`, borderRight: `6px solid ${ODD}`, borderTop: `6px solid ${ODD}` }} />
      </Win>
      <Chip x={960} y={400} cx w={1500} start={wf(scene, 9, 'when would you')} color={ODD} size={46}>pick it when: choices crowd close together</Chip>
      <div style={{ display: 'none' }}>{f}</div>
      <div style={{ display: 'none' }}>{gD}</div>
    </>
  );
};

// ----- traps -----
const TCARD = (letter: string, val: string) => (
  <div style={{ background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '6px 34px', fontSize: 84, fontWeight: 900, color: RED, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'baseline', gap: 18 }}>
    <span style={{ fontSize: 54 }}>{letter}</span>
    {val}
  </div>
);
const TXS = [560, 840, 1120, 1330, 1520, 1700];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = scene.lines[0].from;
  const s2 = scene.lines[1].from;
  const s3 = scene.lines[2].from;
  const s4 = scene.lines[3].from;
  const s6 = scene.lines[5].from;
  const bstart = (k: number) => (k === 0 ? s1 + 6 : k === 1 ? s2 + 6 : k === 2 ? s3 + 6 : -100);
  void bstart;
  const lit1 = (k: number) => k === 0 || (f >= s2 && k === 1 && f >= s2);
  void lit1;
  return (
    <>
      {/* L1-L2: bars 1, 1/4 lit */}
      <Win from={s1} to={s3}>
        <BarRow xs={[600, 880, 1160, 1380, 1560, 1720]} unit={300} base={600} bw={130} start={() => s1 + 4} color={(k) => (k === 0 ? TEAL : k === 1 && f >= s2 ? TEAL : GREY)} />
        <Abs x={150} y={620} start={s1 + 20} end={s2} w={500}><div style={{ fontSize: 46, fontWeight: 900, color: MUTED }}>+ 99 more pieces</div></Abs>
        <Abs x={150} y={620} start={s2 + 10} end={s3} w={500} style={{ transform: 'none' }}><div style={{ fontSize: 46, fontWeight: 900, color: MUTED, background: C.bg }}>+ 98 more</div></Abs>
        <TX x={150} y={190} start={s2 + 10} tex="1 + \dfrac14 = 1.25" />
      </Win>
      {/* L3: domino over the 1/4 bar */}
      <Win from={s3} to={s4}>
        <BarRow xs={[600, 880, 1160, 1380, 1560, 1720]} unit={300} base={600} bw={130} start={() => s3} />
        <div style={{ position: 'absolute', left: 880 - 65, top: 600 - 150 * ease(f, s3 + 20, 14), width: 130, height: 150 * ease(f, s3 + 20, 14), background: `${VIO}55`, border: `5px solid ${VIO}`, borderRadius: 14, boxSizing: 'border-box' }} />
        <TX x={150} y={190} start={wf(scene, 2, 'one minus a half')} tex={`${tc(VIO, '1 - \\dfrac12')} = \\dfrac12`} />
        <Lab x={880} y={620} start={s3 + 14} tex="\dfrac14" />
      </Win>
      {/* L4-L5: the chain */}
      <Chain toks={[open, { tex: '1' }, minus, fr('1', '2', 'a'), close, plus, open, fr('1', '2', 'b'), minus, fr('1', '3', 'c'), close, plus, dots, plus, open, fr('1', '99', 'd'), minus, fr('1', '100', 'e'), close]} x={150} y={180} start={s4 + 6} end={s6} pairs={[]} color={VIO} />
      <TX x={150} y={320} start={wf(scene, 3, 'leaves')} end={s6} tex="= 1 - \dfrac1{100}" />
      <TX x={150} y={480} start={wf(scene, 3, 'so the ceiling')} end={s6} tex={'1 + 0.99 = 1.99 \\approx 2'} />
      <Chip x={150} y={650} start={wf(scene, 4, 'but that')} color={VIO} size={46} end={s6}>ceiling, not the total</Chip>
      <Win from={wf(scene, 4, 'that first domino')} to={s6}>
        <div style={{ position: 'absolute', left: 1180, top: 620 - 100 + 30, width: 130, height: 100, background: `${VIO}55`, border: `5px solid ${VIO}`, borderRadius: 14, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 1340, top: 620 - 50 + 30, width: 130, height: 50, background: TEAL, borderRadius: 14 }} />
        <TX x={1245} y={662} cx w={160} start={0} tex="\dfrac12" size={50} />
        <TX x={1405} y={662} cx w={160} start={0} tex="\dfrac14" size={50} />
        <Abs x={1300} y={460} start={wf(scene, 4, 'double')} cx w={300}><div style={{ fontSize: 60, fontWeight: 900, color: RED }}>×2</div></Abs>
      </Win>
      {/* L6: E */}
      <Win from={s6}>
        <TX x={150} y={250} start={s6 + 6} tex="1 + \dfrac12 + \dfrac13 + \cdots + \dfrac1{100} \approx 5.19" size={54} />
        <Abs x={150} y={420} start={wf(scene, 5, 'forgot to square')}>
          <div style={{ fontSize: 50, fontWeight: 900, color: RED }}>forgot to square: no <span style={{ border: `4px dashed ${RED}`, borderRadius: 10, padding: '0 14px' }}>²</span> on the bottoms</div>
        </Abs>
      </Win>
      {/* trap card per line */}
      <Abs x={1500} y={130} start={s1} end={s2}>{TCARD('A', '1')}</Abs>
      <Abs x={1500} y={130} start={s2} end={s3}>{TCARD('B', '1.25')}</Abs>
      <Abs x={1500} y={130} start={s3} end={s6}>{TCARD('D', '2')}</Abs>
      <Abs x={1500} y={130} start={s6}>{TCARD('E', '5.19')}</Abs>
    </>
  );
};

// ----- variant -----
const VSUM = '\\dfrac{1}{2^2} + \\dfrac{1}{3^2} + \\cdots + \\dfrac{1}{50^2}';
const VCH = ['0.25', '0.36', '0.63', '1', '3.5'];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard start={wf(scene, 0, 'your turn', 0)} sumTex={VSUM} />
    <ChoiceChips items={VCH} x={90} y={470} start={wf(scene, 1, 'which is closest')} hl={[wf(scene, 1, 'a quarter'), wf(scene, 1, 'thirty-six'), wf(scene, 1, 'sixty-three'), wf(scene, 1, 'one,'), wf(scene, 1, 'three and a half')]} hlEnd={[wf(scene, 1, 'thirty-six'), wf(scene, 1, 'sixty-three'), wf(scene, 1, 'one,'), wf(scene, 1, 'three and a half'), scene.frames]} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard sumTex={VSUM} />
    <ChoiceChips items={VCH} x={90} y={470} start={-100} />
    <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
  </>
);

// ----- variant-answer -----
const CHAIN_V: Tok[] = [open, fr('1', '2', 'h'), minus, fr('1', '3', 'c1'), close, plus, dots, plus, open, fr('1', '49', 'n'), minus, fr('1', '50', 'z'), close];
const VAnswer: SceneComponent = ({ scene }) => {
  const g1 = wf(scene, 1, 'the floor', -2);
  const g2 = wf(scene, 2, 'every number', -2);
  const tReveal = lineEnd(scene, 2);
  const w0 = wf(scene, 2, 'every number');
  const rev = segStart(scene, 2, 1, 0);
  const gapT = wf(scene, 2, 'nearest');
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={g1}>
        <TX x={150} y={190} start={wf(scene, 0, 'keep the quarter')} tex="\dfrac14 + \dfrac1{3^2} + \cdots + \dfrac1{50^2}" />
        <TX x={150} y={340} start={wf(scene, 0, 'the ceiling chain')} tex={`\\dfrac1{3^2} + \\cdots + \\dfrac1{50^2} < ${tc(VIO, '\\dfrac12 - \\dfrac1{50}')}`} />
        <TX x={150} y={500} start={wf(scene, 0, 'so the total')} tex={`\\text{total} < \\dfrac14 + \\dfrac12 = ${tc(VIO, '\\dfrac34')}`} />
      </Win>
      <Win from={g1} to={g2}>
        <TX x={150} y={190} start={wf(scene, 1, 'the floor chain')} tex={`\\dfrac1{3^2} + \\cdots + \\dfrac1{50^2} > ${tc(FLOOR, '\\dfrac13 - \\dfrac1{51}')} > \\dfrac14`} size={52} />
        <TX x={150} y={360} start={wf(scene, 1, 'so the total')} tex={`\\text{total} > \\dfrac14 + \\dfrac14 = ${tc(FLOOR, '\\dfrac12')}`} />
      </Win>
      <NumLine start={g2 - 6} lo={0} hi={1.1}>
        <Window a={0.5} b={0.75} start={w0} lo={0} />
        <NTick v={0} label="0" start={0} lo={0} />
        <Pin v={0.5} label="0.5" color={FLOOR} start={w0} lo={0} />
        <Pin v={0.75} label="0.75" color={VIO} start={w0 + 8} lo={0} />
        <NTick v={0.63} label="0.63" start={w0 + 16} lo={0} color={f >= rev ? OK : INK} />
        <NTick v={0.25} label="0.25" start={w0 + 16} lo={0} />
        <NTick v={0.36} label="0.36" start={w0 + 19} lo={0} />
        <NTick v={1} label="1" start={w0 + 25} lo={0} />
        <div style={{ position: 'absolute', left: NX(0.36, 0), top: NY - 4, width: (NX(0.5, 0) - NX(0.36, 0)) * ease(f, gapT, 14), height: 8, background: RED }} />
        <div style={{ position: 'absolute', left: NX(0.5, 0), top: NY - 4, width: (NX(0.63, 0) - NX(0.5, 0)) * ease(f, gapT + 8, 14), height: 8, background: OK }} />
        <Abs x={(NX(0.36, 0) + NX(0.5, 0)) / 2} y={NY + 96} cx w={200} start={gapT}><div style={{ fontSize: 44, fontWeight: 900, color: RED }}>0.14</div></Abs>
        <Abs x={(NX(0.5, 0) + NX(0.63, 0)) / 2} y={NY + 96} cx w={200} start={gapT + 8}><div style={{ fontSize: 44, fontWeight: 900, color: OK }}>0.13</div></Abs>
        <Dot v={0.25} letter="A" start={w0 + 16} lo={0} />
        <Dot v={0.36} letter="B" start={w0 + 19} lo={0} />
        <Dot v={0.63} letter="C" start={w0 + 22} lo={0} color={f >= rev ? OK : INK} />
        <Dot v={1} letter="D" start={w0 + 25} lo={0} />
        <Abs x={1500} y={NY - 190} start={w0 + 28}><div style={{ fontSize: 40, fontWeight: 800, color: MUTED }}>E 3.5 is off the line</div></Abs>
      </NumLine>
      <Confetti x={1560} y={360} start={tReveal} seed={11} />
      <Answer x={1560} y={360} value="C" start={tReveal} chime={CHIME} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'to size up');
  return (
    <>
      <Win from={a} to={at(scene, 1, 0.0)}>
        <div style={{ position: 'absolute', left: 160, top: 240, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${TEAL}`, padding: '16px 30px', textAlign: 'center', fontSize: 46, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', ...fadeUp(f, a, 14) }}>
          <div>
            squeeze each <span style={{ color: TEAL }}>piece</span> between dominoes that <span style={{ color: VIO }}>cancel in a chain</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 36, marginTop: 20, height: 190 }}>
            <div style={{ width: 150, height: 180, background: `${VIO}33`, border: `5px solid ${VIO}`, borderRadius: 14, boxSizing: 'border-box', fontSize: 34, color: VIO }}>ceiling</div>
            <div style={{ width: 150, height: 120, background: TEAL, borderRadius: 14, fontSize: 34, color: '#fff', paddingTop: 36, boxSizing: 'border-box' }}>piece</div>
            <div style={{ width: 150, height: 70, background: `${FLOOR}33`, border: `5px solid ${FLOOR}`, borderRadius: 14, boxSizing: 'border-box', fontSize: 34, color: FLOOR, paddingTop: 6 }}>floor</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 50, marginBottom: 60 }}>
              {range(3).map((i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: ease(f, a + 20 + i * 8, 10) }}>
                  <div style={{ width: 70, height: 44, border: `5px solid ${VIO}`, borderRadius: 12, background: `${VIO}22` }} />
                  {i < 2 && <div style={{ fontSize: 40, color: MUTED }}>+</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Happy squeezing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-start': Sol1Start,
  'sol1-ceiling': Sol1Ceiling,
  'sol1-floor': Sol1Floor,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the first bars of the sum, no answer, no choices.
export const Thumb: React.FC = () => {
  const xs = [1, 1 / 4, 1 / 9, 1 / 16];
  const labels = ['1', '\\dfrac14', '\\dfrac19', '\\dfrac1{16}'];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Gut-Guess', <span key="t" style={{ color: VIO }}>the Total</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22, height: 300 }}>
          {xs.map((h, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: 84, height: h * 300, background: TEAL, borderRadius: '10px 10px 0 0' }} />
            </div>
          ))}
          <div style={{ fontSize: 80, fontWeight: 900, color: MUTED, lineHeight: 1, marginBottom: 6 }}>⋯</div>
          <div style={{ width: 84, height: 5, background: TEAL }} />
        </div>
        <div style={{ display: 'flex', gap: 22, alignItems: 'center', height: 90 }}>
          {labels.map((l, i) => (
            <div key={i} style={{ width: 84, textAlign: 'center' }}><Tex tex={l} size={34} /></div>
          ))}
          <div style={{ width: 70 }} />
          <div style={{ width: 84, textAlign: 'center' }}><Tex tex="\dfrac1{100^2}" size={30} /></div>
        </div>
        <div style={{ fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1 }}>= ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
