import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-marked-teeth-two-minutes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // small gear
const GRN = C.primary; // big gear
const OK = C.green;
const RED = C.red;
const HL = '#3c83f6';
const ORG = '#ff8a1f'; // the marked teeth

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` (exact token of words.json) of line i. Throws when the word isn't there. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (let k = 0; k < ws.length; k++) {
    if (ws[k][0] === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const rp = (f: number, xs: number[], ys: number[], ez = false) =>
  interpolate(f, xs, ys, { ...clamp, ...(ez ? { easing: Easing.inOut(Easing.quad) } : {}) });

/** Skips: from `start` to `end` the count rolls evenly from a to b; between skips only the marks jump (whole teeth, so the rims look the same). */
type Skip = [number, number, number, number]; // start, end, a, b
const roll = (f: number, xs: Skip[]) => xs.reduce((n, [s, e, a, b]) => (f >= s ? interpolate(f, [s, e], [a, b], clamp) : n), 0);
/** The marks fade out and in around the start of each skip. */
const skipFade = (f: number, starts: number[]) => Math.min(1, ...starts.map((s) => Math.abs(f - s) / 7));

// ---------- the two gears (same tooth size: radius is proportional to the tooth count) ----------
type G = { n: number; R: number; x: number; col: string; dir: 1 | -1 };
type Cfg = [G, G];
const GY = 480;
const MAIN: Cfg = [
  { n: 45, R: 210, x: 400, col: VIO, dir: 1 },
  { n: 60, R: 280, x: 890, col: GRN, dir: -1 },
];
const VAR: Cfg = [
  { n: 16, R: 120, x: 400, col: VIO, dir: 1 },
  { n: 40, R: 300, x: 820, col: GRN, dir: -1 },
];
const spotX = (c: Cfg) => c[0].x + c[0].R;
const midX = (c: Cfg) => (c[0].x - c[0].R + c[1].x + c[1].R) / 2;
/** Tooth 0 of the small gear points at the big one; the big gear's teeth sit half a pitch off, so the teeth interleave. */
const phase = (c: Cfg, i: number) => (i === 0 ? 0 : Math.PI + Math.PI / c[1].n);
const pitch = (g: G) => (2 * Math.PI * g.R) / g.n;
const toothPts = (g: G, ph: number, k: number): [number, number][] => {
  const h = Math.PI / g.n;
  const th = ph + (2 * Math.PI * k) / g.n;
  const d = 0.17 * pitch(g);
  return [
    [th - 0.62 * h, g.R - d],
    [th - 0.28 * h, g.R + d],
    [th + 0.28 * h, g.R + d],
    [th + 0.62 * h, g.R - d],
  ];
};
const xy = ([a, r]: [number, number]) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
const bodyPath = (g: G, ph: number) => {
  let d = '';
  for (let k = 0; k < g.n; k++) toothPts(g, ph, k).forEach((p) => (d += `${d === '' ? 'M' : 'L'}${xy(p)} `));
  return `${d}Z`;
};
const toothPoly = (g: G, ph: number, k: number) => toothPts(g, ph, k).map(xy).join(' ');

type Hl = [number, number, number]; // gear, tooth, from-frame
type Ring = [number, number]; // from, to
/** The gears after `n` teeth have passed the meeting spot (small turns n/45 of a turn, big n/60). */
const Bodies: React.FC<{ c: Cfg; n: number; f: number; hl?: Hl[]; rings?: Ring[]; markW?: number; markO?: number }> = ({ c, n, f, hl = [], rings = [], markW = 1, markO = 1 }) => (
  <>
    {c.map((g, i) => {
      const ph = phase(c, i);
      const p = pitch(g);
      const rot = g.dir * (n / g.n) * 360;
      const dr = 0.55 * p * markW;
      return (
        <g key={i} transform={`translate(${g.x} ${GY})`}>
          <g transform={`rotate(${rot})`}>
            <path d={bodyPath(g, ph)} fill={`${g.col}33`} stroke={g.col} strokeWidth={4} strokeLinejoin="round" />
            <circle r={0.12 * g.R} fill="#fff" stroke={g.col} strokeWidth={4} />
            {hl.filter((h) => h[0] === i && f >= h[2]).map((h, j) => (
              <polygon key={j} points={toothPoly(g, ph, h[1])} fill={HL} stroke={HL} strokeWidth={3} strokeLinejoin="round" />
            ))}
            <g opacity={markO}>
              <polygon points={toothPoly(g, ph, 0)} fill={ORG} stroke={ORG} strokeWidth={3} strokeLinejoin="round" />
              <circle cx={(g.R - 1.5 * p) * Math.cos(ph)} cy={(g.R - 1.5 * p) * Math.sin(ph)} r={dr} fill={ORG} stroke="#fff" strokeWidth={3} />
            </g>
          </g>
        </g>
      );
    })}
    {rings.filter((r) => f >= r[0] && f < r[1]).map((r, j) => {
      const o = ease(f, r[0], 6) * (1 - ease(f, r[1] - 8, 8));
      const k = 0.5 + 0.5 * Math.sin((f - r[0]) / 5);
      return <circle key={j} cx={spotX(c)} cy={GY} r={44 + 8 * k} fill="none" stroke={OK} strokeWidth={9} opacity={o} />;
    })}
  </>
);

type GearsProps = {
  c?: Cfg; px: number; py: number; s: number; n: number; tag?: boolean; tagAt?: [number, number]; focus?: 'mid' | 'spot';
  hl?: Hl[]; rings?: Ring[]; opacity?: number; markO?: number;
};
/** The shared figure. (px, py) = where the middle of the row (or the meeting spot, focus 'spot') lands on screen. */
const Gears: React.FC<GearsProps> = ({ c = MAIN, px, py, s, n, tag = false, tagAt = [0, 0], focus = 'mid', hl, rings, opacity = 1, markO }) => {
  const f = useCurrentFrame();
  if (opacity <= 0.001) return null;
  const anch = focus === 'mid' ? midX(c) : spotX(c);
  const sx = (x: number) => px + s * (x - anch);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <g transform={`translate(${px} ${py}) scale(${s}) translate(${-anch} ${-GY})`}>
        <Bodies c={c} n={n} f={f} hl={hl} rings={rings} markO={markO} />
      </g>
      {tag && c.map((g, i) => {
        const t = f >= tagAt[i] ? ease(f, tagAt[i], 8) : 0;
        return t > 0 ? (
          <text key={i} x={c === VAR && i === 0 ? sx(g.x) - 20 : sx(g.x)} y={py + g.R * s + 50} fontSize={48} fontWeight={900} textAnchor={c === VAR && i === 0 ? 'end' : 'middle'} fill={g.col} opacity={t}>{g.n} teeth</text>
        ) : null;
      })}
    </svg>
  );
};

// ---------- building blocks ----------
type PartDef = { t: string | React.ReactNode; s: number; c?: string };
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: PartDef[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: p.c ?? color }}>
          {typeof p.t === 'string' ? <Tex tex={p.t} size={size} color={p.c ?? color} /> : p.t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const X: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: RED, fontSize: s, fontWeight: 900 }}>✗</span>;
const OKM: React.FC<{ s?: number }> = ({ s = 60 }) => <span style={{ color: OK, fontSize: s, fontWeight: 900 }}>✓</span>;

/** A time strip: ticks pop in at their own frames; `glow` rings a tick. Labels are 48 px. */
type Tick = { v: number; s: number; col?: string; lab?: string; glow?: number };
const Strip: React.FC<{ x0: number; x1: number; y: number; max: number; ticks: Tick[]; col?: string; end?: number }> = ({ x0, x1, y, max, ticks, col = C.muted, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...ticks.map((t) => t.s));
  if (f < first || f >= end) return null;
  const X0 = (v: number) => x0 + ((x1 - x0) * v) / max;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, first, 8) * (1 - ease(f, end - 7, 7)) }}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
      {ticks.map((t, i) => {
        if (f < t.s) return null;
        const p = pop(f, t.s);
        const cl = t.col ?? col;
        const g = t.glow !== undefined && f >= t.glow ? ease(f, t.glow, 8) : 0;
        return (
          <g key={i} transform={`translate(${X0(t.v)} ${y}) scale(${p})`}>
            {g > 0 && <circle r={34 + 6 * Math.sin((f - (t.glow ?? 0)) / 5)} fill="none" stroke={OK} strokeWidth={8} opacity={g} />}
            <line y1={-26} y2={26} stroke={cl} strokeWidth={9} strokeLinecap="round" />
            <text y={86} fontSize={48} fontWeight={900} textAnchor="middle" fill={cl}>{t.lab ?? String(t.v)}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'A gear with 45 teeth touches a gear with 60 teeth.')} {mk(m2, 'A marked tooth on each gear is touching the other marked tooth now.')}{' '}
      {mk(m3, 'The big gear makes one full turn every 4 seconds.')} {mk(m4, 'How many times do the marked teeth touch again in the next 2 minutes?')}
    </div>
  );
};
const CHOICES = ['8', '10', '11', '30', '40'];
type ChoiceProps = { x: number; y: number; size: number; lit?: number[]; dim?: boolean; glow?: [number, string, number, number][]; tickAt?: number; end?: number };
const ChoiceRow: React.FC<ChoiceProps> = ({ x, y, size, lit = [], dim = false, glow = [], tickAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const l = lit[i] === undefined ? INF : lit[i];
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l) / 26)));
        const on = !dim || f >= l;
        const g = glow.find((q) => q[0] === i && f >= q[2] && f < q[3]);
        const ticked = i === 1 && f >= tickAt;
        const tp = ticked ? pop(f, tickAt) : 1;
        const bg = ticked ? OK : g ? '#fdecec' : C.card;
        const fg = ticked ? '#fff' : g ? RED : C.ink;
        const bd = ticked ? OK : g ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: bg, color: fg, border: `4px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: on ? 1 : 0.5, transform: `scale(${(1 + 0.12 * p) * (ticked ? tp : 1)})`, whiteSpace: 'nowrap' }}>
            {c}{ticked ? ' ✓' : ''}{g ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = rp(f, [0, 50, 200], [0, 0, 22]); // under half a big turn in all
  return (
    <>
      <Gears px={960} py={520} s={1} n={n} rings={[[8, 48]]} />
      <Label x={960} y={122} start={wd(scene, 0, 'how', 0, -6)} size={84} weight={900}>How often do the marks meet?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lit = [wd(scene, 5, 'eight'), wd(scene, 5, 'ten'), wd(scene, 5, 'eleven'), wd(scene, 5, 'thirty'), wd(scene, 5, 'forty')];
  const touch = wd(scene, 2, 'touching');
  return (
    <>
      <Gears px={960 + (360 - 960) * k} py={520 + (330 - 520) * k} s={1 - 0.42 * k} n={0} tag tagAt={[wd(scene, 1, 'forty-five'), wd(scene, 1, 'sixty')]} rings={[[touch, touch + 70]]} />
      <QCard x={690} y={120} w={1170} sz={48} m1={wd(scene, 1, 'gear')} m2={wd(scene, 2, 'each')} m3={wd(scene, 3, 'big')} m4={wd(scene, 4, 'how')} />
      <ChoiceRow x={690} y={700} size={54} dim lit={lit} />
      <Chip x={360} y={620} center start={wd(scene, 3, 'four')} color={GRN} soft size={48}>big gear: 1 turn = 4 s</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const touch = wd(scene, 1, 'touching');
  return (
    <>
      <QCard x={60} y={130} w={1240} sz={48} />
      <ChoiceRow x={60} y={520} size={52} />
      <Gears px={1595} py={300} s={0.5} n={0} rings={[[touch, touch + 80]]} tag tagAt={[0, 0]} />
      <Parts x={60} y={665} size={72} parts={[{ t: T`2 \text{ min}`, s: wd(scene, 0, 'two') }, { t: T`= 120 \text{ s}`, s: wd(scene, 0, 'one') }]} />
      <Label x={760} y={675} center={false} start={wd(scene, 1, 'count')} size={56} weight={800}>count every NEW touch</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1260} sz={48} />
    <ChoiceRow x={60} y={650} size={52} />
    <Gears px={1620} py={250} s={0.3} n={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- sol1-teeth ----------
const Teeth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const z = ease(f, 0, 18);
  const out = ease(f, L2, 26);
  const s = 0.7 + 0.3 * z - 0.4 * out;
  const py = 520 + 70 * out;
  const n = rp(f, [w(0, 'their'), w(2, 'spot')], [0, 45]);
  const cnt = Math.round(n);
  return (
    <>
      <Gears px={960} py={py} s={s} n={n} focus="spot" hl={[[0, 44, w(0, 'their')], [1, 1, w(0, 'their')]]} tag={f >= L2} tagAt={[L2 + 20, L2 + 20]} />
      <Label x={960} y={130} start={w(0, 'pairs')} end={L1} size={60} color={HL}>teeth pass in pairs</Label>
      <Win from={L1} to={w(2, 'forty-five')}>
        <Parts x={960} y={130} center size={64} parts={[{ t: T`\text{teeth past the spot: } ${cnt}`, s: L1 + 4 }]} />
      </Win>
      <Chip x={500} y={150} center start={w(2, 'forty-five')} color={VIO} soft>small mark: every 45</Chip>
      <Chip x={1380} y={150} center start={w(2, 'sixty')} color={GRN} soft>big mark: every 60</Chip>
      <Parts x={960} y={270} center size={60} parts={[{ t: T`\text{tooth count: a multiple of both}`, s: w(3, 'multiple') }]} />
    </>
  );
};

// ---------- sol1-lcm ----------
const Lcm: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const t60 = w(1, 'sixty'), t120 = w(1, 'twenty'), t180 = w(1, 'eighty');
  const n = roll(f, [[t60, w(1, 'no') - 3, 55, 60], [t120, w(1, 'no', 1) - 3, 115, 120], [t180, w(1, 'yes') - 2, 175, 180]]);
  const shown = f >= t180 ? 180 : f >= t120 ? 120 : f >= t60 ? 60 : 0;
  return (
    <>
      <Gears px={1450} py={420} s={0.6} n={n} markO={skipFade(f, [t60, t120, t180])} tag tagAt={[0, 0]} rings={[[w(1, 'yes'), INF]]} />
      <Parts x={100} y={130} size={56} parts={[{ t: T`\text{by sixties:}`, s: w(0, 'sixties') }, { t: T`\text{does } 45 \text{ divide it?}`, s: w(0, 'forty-five') }]} />
      <Parts x={100} y={250} size={72} parts={[{ t: '60', s: t60 }, { t: <X s={72} />, s: w(1, 'no') }]} />
      <Parts x={100} y={370} size={72} parts={[{ t: '120', s: t120 }, { t: <X s={72} />, s: w(1, 'no', 1) }]} />
      <Parts x={100} y={490} size={72} parts={[{ t: '180', s: t180 }, { t: <OKM s={72} />, s: w(1, 'yes') }, { t: T`= 4 \times 45`, s: w(1, 'four') }]} />
      <Parts x={100} y={650} size={64} color={OK} parts={[{ t: T`\text{touch again every } 180 \text{ teeth}`, s: w(2, 'every') }]} />
      {shown > 0 && <Label x={1450} y={740} start={t60} size={60} color={C.ink}>skip to {shown} teeth</Label>}
    </>
  );
};

// ---------- sol1-time ----------
const Time: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const n = rp(f, [0, w(1, 'twelve')], [120, 180]);
  const chime = lineEnd(scene, 3);
  const k = (i: number) => w(4, 'last', 0, 10) + 3 * i;
  const ticks: Tick[] = Array.from({ length: 10 }, (_, i) => ({ v: 12 * (i + 1), s: k(i), col: i === 9 ? OK : GRN, glow: i === 9 ? w(4, 'exactly') : undefined }));
  return (
    <>
      <Gears px={1480} py={420} s={0.6} n={n} tag tagAt={[0, 0]} rings={[[w(1, 'twelve'), INF]]} opacity={1 - ease(f, L4, 10)} />
      <Win from={0} to={L4}>
        <Label x={1480} y={670} start={w(0, 'three')} size={48} color={C.muted}>turn 3 of 3, slowed down</Label>
        <Label x={1480} y={740} start={w(1, 'four')} size={56}>{`time: ${(n / 15).toFixed(1)} s`}</Label>
        <Parts x={100} y={140} size={64} parts={[{ t: '180', s: w(0, 'eighty') }, { t: T`\text{teeth}`, s: w(0, 'teeth', 1) }]} />
        <Parts x={100} y={235} size={64} parts={[{ t: T`= 3 \text{ turns of the big gear}`, s: w(0, 'three') }]} />
        <Parts x={100} y={330} size={64} parts={[{ t: T`3 \times 4 \text{ s}`, s: w(1, 'four') }, { t: T`= 12 \text{ s}`, s: w(1, 'twelve') }]} />
        <Parts x={100} y={440} size={72} parts={[{ t: '120', s: w(2, 'twenty') }, { t: T`{} \div 12 = {?}`, s: w(2, 'twenty', 0, 6) }]} />
        <Parts x={100} y={550} size={120} color={OK} parts={[{ t: '10', s: w(3, 'ten') }, { t: T`\,\text{times}`, s: w(3, 'times') }]} />
        <Confetti x={620} y={640} start={chime} seed={42} />
      </Win>
      <ChoiceRow x={100} y={740} size={52} tickAt={w(3, 'ten', 0, 6)} end={L4} />
      <Win from={L4} to={INF}>
        <Parts x={100} y={190} size={72} parts={[{ t: T`120 \div 12 = 10`, s: L4 + 2, c: OK }]} />
        <Label x={160} y={330} center={false} start={L4 + 10} size={56} color={C.muted}>seconds: 0 to 120</Label>
      </Win>
      <Strip x0={160} x1={1720} y={560} max={120} ticks={ticks} />
      <Chime start={chime} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end5 = lineEnd(scene, 5);
  const st = (xs: number[], col: string): Tick[] => xs.map((v, i) => ({ v, s: L4 + 4 + 6 * i, col }));
  const f = useCurrentFrame();
  const n = rp(f, [L1, w(2, 'three'), w(3, 'four')], [0, 45, 60]); // slowed down; the clock shows the true time, n / 15 s
  const both = w(4, 'twelve');
  const small: Tick[] = [...st([3, 6, 9], VIO), { v: 12, s: both, col: VIO, glow: both + 8 }];
  const big: Tick[] = [...st([4, 8], GRN), { v: 12, s: both, col: GRN, glow: both + 8 }];
  return (
    <>
      <Win from={0} to={L4}>
        <Label x={100} y={140} center={false} start={w(0, 'another')} size={60} color={C.muted}>time for one turn</Label>
        <Gears px={1530} py={440} s={0.55} n={n} tag tagAt={[0, 0]} />
        <Label x={1530} y={670} start={L1} size={56}>{`time: ${(n / 15).toFixed(1)} s`}</Label>
        <Label x={1530} y={750} start={L1} size={48} color={C.muted}>slowed down</Label>
        <Parts x={100} y={250} size={72} parts={[{ t: T`60 \div 4`, s: w(1, 'sixty') }, { t: '= 15', s: w(1, 'fifteen') }, { t: T`\text{teeth per second}`, s: w(1, 'fifteen', 0, 6), c: GRN }]} />
        <Parts x={100} y={370} size={72} parts={[{ t: T`45 \div 15`, s: w(2, 'forty-five') }, { t: '= 3', s: w(2, 'three') }, { t: T`\text{s}`, s: w(2, 'three', 0, 4), c: VIO }]} />
        <Chip x={100} y={520} start={w(3, 'three')} color={VIO} soft>small mark: every 3 s</Chip>
        <Chip x={100} y={640} start={w(3, 'four')} color={GRN} soft>big mark: every 4 s</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <Label x={200} y={230} center={false} start={L4 + 2} size={52} color={VIO}>small mark home: 3, 6, 9 …</Label>
        <Label x={200} y={520} center={false} start={L4 + 2} size={52} color={GRN}>big mark home: 4, 8 …</Label>
      </Win>
      <Strip x0={200} x1={1640} y={370} max={12} ticks={small} end={L5} />
      <Strip x0={200} x1={1640} y={660} max={12} ticks={big} end={L5} />
      <Win from={L5} to={L6}>
        <Parts x={100} y={260} size={100} color={OK} parts={[{ t: T`120 \div 12`, s: w(5, 'twenty') }, { t: '= 10', s: w(5, 'ten') }]} />
        <Confetti x={700} y={420} start={end5} seed={7} />
      </Win>
      <Win from={L6} to={INF}>
        <Card x={100} y={230} w={1500} h={360} start={L6} color={GRN} />
        <Label x={160} y={270} start={w(6, 'when', 1)} center={false} w={1380} size={64} weight={900} color={GRN}>Turn times in whole seconds?</Label>
        <Label x={160} y={420} start={w(6, 'whole')} center={false} w={1380} size={60} weight={800}>find the first number in both lists</Label>
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const ticks: Tick[] = [{ v: 0, s: w(0, 'start'), col: RED, lab: 'now' }, ...Array.from({ length: 10 }, (_, i) => ({ v: 12 * (i + 1), s: 4, col: GRN }))];
  const g1 = ease(f, L2, 12) * (1 - ease(f, L3, 6));
  const g2 = ease(f, L5, 12);
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} glow={[[2, RED, w(0, 'eleven'), L1], [3, RED, w(1, 'thirty'), L3], [4, RED, w(3, 'forty'), L4], [0, RED, w(4, 'eight'), INF]]} />
      {/* C */}
      <Win from={0} to={L1}>
        <Parts x={110} y={290} size={64} parts={[{ t: T`\text{counting the start as “again”}`, s: w(0, 'start'), c: RED }, { t: <X s={72} />, s: w(0, 'again') }]} />
      </Win>
      <Strip x0={160} x1={1720} y={540} max={120} ticks={ticks} end={L1} />
      {/* D */}
      <Card x={60} y={270} w={1060} h={220} start={L1} end={L2} />
      <Parts x={110} y={320} size={72} end={L2} parts={[{ t: T`120 \div 4 = 30`, s: w(1, 'twenty') }, { t: T`\text{turns}`, s: w(1, 'twenty', 0, 8), c: RED }]} />
      {/* big gear turned once: the small mark is not home */}
      <Card x={60} y={270} w={1060} h={400} start={L2} end={L3} />
      <Parts x={110} y={310} size={64} end={L3} parts={[{ t: T`1 \text{ big turn} = 60 \text{ teeth}`, s: w(2, 'one') }]} />
      <Parts x={110} y={445} size={72} end={L3} parts={[{ t: T`\dfrac{60}{45} = 1\dfrac{1}{3}`, s: w(2, 'third') }]} />
      <Label x={1450} y={680} start={w(2, 'third')} end={L3} size={52} color={RED}>small mark: 1/3 turn past</Label>
      <Gears px={1450} py={420} s={0.6} n={60} opacity={g1} />
      {/* E */}
      <Card x={60} y={270} w={1060} h={220} start={L3} end={L4} />
      <Parts x={110} y={320} size={72} end={L4} parts={[{ t: T`120 \div 3 = 40`, s: w(3, 'gear') }, { t: T`\text{turns}`, s: w(3, 'gear', 0, 8), c: RED }]} />
      {/* A */}
      <Card x={60} y={270} w={1060} h={540} start={L4} />
      <Parts x={110} y={300} size={64} parts={[{ t: T`\text{greatest common factor}`, s: w(4, 'greatest') }, { t: '= 15', s: w(4, 'fifteen') }]} />
      <Parts x={110} y={395} size={72} parts={[{ t: T`120 \div 15 = 8`, s: w(4, 'seconds') }]} />
      <Parts x={110} y={490} size={64} parts={[{ t: T`\text{taking 15 as seconds}`, s: w(4, 'seconds', 0, 8), c: RED }]} />
      <Parts x={110} y={620} size={64} parts={[{ t: T`15 \text{ s} = 3\dfrac{3}{4} \text{ big turns}`, s: w(5, 'partway') }]} />
      <Label x={1500} y={680} start={w(5, 'away')} size={52} color={RED}>big mark: away</Label>
      <Gears px={1450} py={420} s={0.6} n={225} opacity={g2} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Chip x={960} y={140} center start={6} end={L1} color={GRN} size={64}>Your turn!</Chip>
      <Parts x={960} y={130} center size={64} parts={[{ t: T`\text{big gear: } 1 \text{ turn} = 5 \text{ s}`, s: w(1, 'five') }]} />
      <Parts x={960} y={230} center size={64} parts={[{ t: T`\text{new touches in } 90 \text{ s?}`, s: w(2, 'ninety') }]} />
      <Gears c={VAR} px={960} py={560} s={0.7} n={0} tag tagAt={[w(0, 'sixteen'), w(0, 'forty')]} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={60} y={260} size={60} parts={[{ t: T`\text{big gear: } 1 \text{ turn} = 5 \text{ s}`, s: 0 }]} />
    <Parts x={60} y={350} size={60} parts={[{ t: T`\text{new touches in } 90 \text{ s?}`, s: 0 }]} />
    <Gears c={VAR} px={940} py={600} s={0.6} n={0} tag tagAt={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 3);
  const t40 = w(0, 'forties'), t80 = w(0, 'eighty');
  const n = roll(f, [[t40, w(0, 'divide') - 4, 36, 40], [t80, w(0, 'five') - 4, 76, 80]]);
  return (
    <>
      <Gears c={VAR} px={1450} py={420} s={0.6} n={n} markO={skipFade(f, [t40, t80])} tag tagAt={[0, 0]} rings={[[w(0, 'five'), INF]]} />
      <Win from={0} to={L1}>
        {f >= t40 && <Label x={1450} y={690} start={t40} size={56}>skip to {f >= t80 ? 80 : 40} teeth</Label>}
        <Parts x={100} y={190} size={72} parts={[{ t: '40', s: t40 }, { t: <X s={72} />, s: w(0, 'divide') }]} />
        <Parts x={100} y={330} size={72} parts={[{ t: '80', s: t80 }, { t: T`= 5 \times 16`, s: w(0, 'five') }, { t: <OKM s={72} />, s: w(0, 'sixteen', 1) }]} />
      </Win>
      <Win from={L1} to={INF}>
        <Parts x={100} y={170} size={64} parts={[{ t: T`80 \div 40 = 2 \text{ turns}`, s: w(1, 'two') }]} />
        <Parts x={100} y={280} size={64} parts={[{ t: T`2 \times 5 \text{ s}`, s: w(1, 'two', 1) }, { t: T`= 10 \text{ s}`, s: w(1, 'ten') }]} />
      </Win>
      <Parts x={100} y={400} size={72} end={L3} parts={[{ t: '90', s: w(2, 'ninety') }, { t: T`{} \div 10 = {?}`, s: w(2, 'ninety', 0, 6) }]} />
      <Win from={L3} to={INF}>
        <Parts x={100} y={400} size={72} parts={[{ t: T`90 \div 10`, s: L3 }]} />
        <Parts x={100} y={520} size={120} color={OK} parts={[{ t: '9', s: w(3, 'nine') }, { t: T`\,\text{times}`, s: w(3, 'times') }]} />
        <Confetti x={600} y={600} start={end} seed={20} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Gears px={1500} py={470} s={0.55} n={(2 * f) / 30} tag tagAt={[0, 0]} />
      <Card x={80} y={170} w={1060} h={340} start={w(0, 'big')} color={GRN} />
      <Label x={130} y={205} start={w(0, 'big')} center={false} w={960} size={58} weight={900} color={GRN}>Marks touch again at each</Label>
      <Label x={130} y={300} start={w(0, 'common')} center={false} w={960} size={58} weight={800}>common multiple of the tooth counts</Label>
      <Card x={80} y={550} w={1060} h={250} start={w(1, 'change')} color={VIO} />
      <Label x={130} y={585} start={w(1, 'change')} center={false} w={960} size={58} weight={800} color={VIO}>teeth → turns → seconds</Label>
      <Label x={130} y={680} start={w(1, 'count')} center={false} w={960} size={58} weight={800} color={VIO}>then count</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next turn!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-teeth': Teeth,
  'sol1-lcm': Lcm,
  'sol1-time': Time,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two gears, the marks a little apart. No answer, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Touch', <span key="u" style={{ color: RED }}>Again?</span>]}>
    <svg width={790} height={460} viewBox="170 180 1030 600">
      <Bodies c={MAIN} n={7} f={0} markW={1.8} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
