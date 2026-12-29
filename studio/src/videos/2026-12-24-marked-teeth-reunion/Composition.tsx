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

export const SLUG = '2026-12-24-marked-teeth-reunion';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // gear A
const GRN = C.primary; // gear B
const MRK = C.amber; // the marked teeth
const OK = C.green;
const RED = C.red;
const HL = '#3c83f6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` (exact token of words.json, e.g. 'twenty-eight') of line i. Throws if it isn't there. */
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
const rp = (f: number, xs: number[], ys: number[], ez = false) => {
  const m = [...xs]; // keep the input range strictly rising
  for (let i = 1; i < m.length; i++) m[i] = Math.max(m[i], m[i - 1] + 1);
  return interpolate(f, m, ys, { ...clamp, ...(ez ? { easing: Easing.inOut(Easing.quad) } : {}) });
};
/** Skips: from `start` to `end` the tooth count rolls evenly from a to b (at most 1/5 tooth a frame); at a start only the marks jump (whole teeth, so the rims look the same). */
type Skip = [number, number, number, number]; // start, end, a, b
const roll = (f: number, xs: Skip[]) => xs.reduce((n, [s, e, a, b]) => (f >= s ? interpolate(f, [s, e], [a, b], clamp) : n), 0);
/** The marks fade out and in around the start of each skip. */
const skipFade = (f: number, starts: number[]) => Math.min(1, ...starts.map((s) => Math.abs(f - s) / 7));

// ---------- the gears: n = teeth that have passed the meeting spot (A turns n/16, B turns n/28, opposite ways) ----------
type GDef = { n: number; x: number; col: string; L: string; ph: number; sign: number };
const GY = 470;
const MAIN: GDef[] = [
  { n: 16, x: 400, col: VIO, L: 'A', ph: 0, sign: 1 },
  { n: 28, x: 928, col: GRN, L: 'B', ph: Math.PI + Math.PI / 28, sign: -1 },
];
const VAR: GDef[] = [
  { n: 15, x: 400, col: VIO, L: 'A', ph: 0, sign: 1 },
  { n: 24, x: 868, col: GRN, L: 'B', ph: Math.PI + Math.PI / 24, sign: -1 },
];
const spotX = (gs: GDef[]) => gs[0].x + 12 * gs[0].n;
const anchorOf = (g: GDef[]) => (g[0].x - 12 * g[0].n + g[1].x + 12 * g[1].n) / 2;
const toothPts = (n: number, r: number, ph: number, k: number): [number, number][] => {
  const h = Math.PI / n;
  const th = ph + (2 * Math.PI * k) / n;
  const rr = r - 9;
  const ro = r + 7;
  return [
    [th - 0.62 * h, rr],
    [th - 0.28 * h, ro],
    [th + 0.28 * h, ro],
    [th + 0.62 * h, rr],
  ];
};
const xy = ([a, r]: [number, number]) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
const bodyPath = (n: number, r: number, ph: number) => {
  let d = '';
  for (let k = 0; k < n; k++) toothPts(n, r, ph, k).forEach((p) => (d += `${d === '' ? 'M' : 'L'}${xy(p)} `));
  return `${d}Z`;
};
const toothPoly = (n: number, r: number, ph: number, k: number) => toothPts(n, r, ph, k).map(xy).join(' ');

type GearBodiesProps = { gs: GDef[]; n: number; f: number; ringAt?: number; okAt?: number; okEnd?: number; pulse?: [number, number][]; halo?: [number, number, number][]; pair?: [number, number]; markW?: number; markO?: number };
const GearBodies: React.FC<GearBodiesProps> = ({ gs, n, f, ringAt = INF, okAt = INF, okEnd = INF, pulse = [], halo = [], pair, markW = 1, markO = 1 }) => {
  const sx = spotX(gs);
  const ok = f >= okAt && f < okEnd;
  const okp = ok ? Math.sin(Math.PI * Math.min(1, (f - okAt) / 26)) : 0;
  const pu = pulse.some((p) => f >= p[0] && f < p[1]) ? 1 : 0;
  const pr = Math.round(n);
  const pairOn = pair !== undefined && f >= pair[0] && f < pair[1];
  return (
    <>
      {gs.map((g, i) => {
        const r = 12 * g.n;
        const rot = ((g.sign * n) / g.n) * 360;
        const hot = i === 0 ? (((-pr % g.n) + g.n) % g.n) : (((pr % g.n) + g.n) % g.n);
        return (
          <g key={i} transform={`translate(${g.x} ${GY})`}>
            <path d={bodyPath(g.n, r, g.ph)} fill={`${g.col}33`} stroke={g.col} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${rot})`} />
            <g transform={`rotate(${rot})`}>
              {pairOn && <polygon points={toothPoly(g.n, r, g.ph, hot)} fill={HL} stroke={HL} strokeWidth={4} strokeLinejoin="round" />}
              <g opacity={markO}>
              <polygon points={toothPoly(g.n, r, g.ph, 0)} fill={MRK} stroke="#b45309" strokeWidth={4 * markW} strokeLinejoin="round" />
              <line x1={(r - 28) * Math.cos(g.ph)} y1={(r - 28) * Math.sin(g.ph)} x2={r * Math.cos(g.ph)} y2={r * Math.sin(g.ph)} stroke={MRK} strokeWidth={8 * markW} strokeLinecap="round" />
              <circle cx={(r - 28) * Math.cos(g.ph)} cy={(r - 28) * Math.sin(g.ph)} r={13 * markW} fill={MRK} stroke="#b45309" strokeWidth={3 * markW} />
              </g>
              {pu > 0 && <circle cx={(r - 1) * Math.cos(g.ph)} cy={(r - 1) * Math.sin(g.ph)} r={44 + 10 * Math.sin(f / 4)} fill="none" stroke={MRK} strokeWidth={8} opacity={0.8} />}
            </g>
            {halo.filter((h) => h[0] === i && f >= h[1] - 2 && f < h[2]).map((h, j) => {
              const o = ease(f, h[1], 8) * (1 - ease(f, h[2] - 10, 10)) * (0.55 + 0.35 * Math.sin((f - h[1]) / 5));
              return <circle key={j} r={r + 24} fill="none" stroke={g.col} strokeWidth={14} opacity={o} />;
            })}
          </g>
        );
      })}
      {f >= ringAt && (
        <circle cx={sx} cy={GY} r={ok ? 50 + 10 * okp : 46} fill={ok ? `${OK}33` : 'none'} stroke={ok ? OK : HL} strokeWidth={ok ? 12 : 7} strokeDasharray={ok ? undefined : '14 10'} />
      )}
    </>
  );
};

type GearsProps = {
  gs?: GDef[]; px: number; py: number; s: number; n: number; tag?: 'full' | 'num' | 'none'; tagAt?: number[];
  ringAt?: number; okAt?: number; okEnd?: number; pulse?: [number, number][]; halo?: [number, number, number][]; pair?: [number, number]; checks?: number[]; opacity?: number; markO?: number;
};
/** The shared figure. (px, py) = where the middle of the A + B span lands on screen; text is drawn at screen size (>= 48 px). */
const Gears: React.FC<GearsProps> = ({ gs = MAIN, px, py, s, n, tag = 'none', tagAt = [0, 0], ringAt, okAt, okEnd, pulse, halo, pair, checks = [INF, INF], opacity = 1, markO }) => {
  const f = useCurrentFrame();
  if (opacity <= 0.001) return null;
  const anch = anchorOf(gs);
  const sx = (x: number) => px + s * (x - anch);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <g transform={`translate(${px} ${py}) scale(${s}) translate(${-anch} ${-GY})`}>
        <GearBodies gs={gs} n={n} f={f} ringAt={ringAt} okAt={okAt} okEnd={okEnd} pulse={pulse} halo={halo} pair={pair} markW={Math.max(1, 1 / s)} markO={markO} />
      </g>
      {gs.map((g, i) => {
        const r = 12 * g.n * s;
        const hubR = Math.min(32, (12 * g.n - 34) * s * 0.9);
        const tg = tag !== 'none' && f >= tagAt[i] ? ease(f, tagAt[i], 8) : 0;
        const ck = f >= checks[i] ? pop(f, checks[i]) : 0;
        return (
          <g key={i}>
            <circle cx={sx(g.x)} cy={py} r={hubR} fill="#fff" stroke={g.col} strokeWidth={5} />
            <text x={sx(g.x)} y={py + 17} fontSize={48} fontWeight={900} textAnchor="middle" fill={g.col}>{g.L}</text>
            {tg > 0 && (
              <text x={sx(g.x)} y={py + r + 52} fontSize={52} fontWeight={900} textAnchor="middle" fill={g.col} opacity={tg}>
                {tag === 'full' ? `${g.n} teeth` : `${g.n}`}
              </text>
            )}
            {ck > 0.01 && (
              <g transform={`translate(${sx(g.x)} ${py - r - 46}) scale(${ck})`}>
                <circle r={30} fill={OK} />
                <path d="M-14 1 L-4 11 L15 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- building blocks ----------
type PartDef = { t: string | React.ReactNode; s: number; c?: string; glow?: number; dim?: number };
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: PartDef[]; size?: number; center?: boolean; color?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const g = p.glow !== undefined ? ease(f, p.glow, 10) : 0;
        const d = p.dim !== undefined ? ease(f, p.dim, 10) : 0;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8) * (1 - 0.65 * d), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: p.c ?? color, borderRadius: 16, padding: '0 10px', background: g > 0 ? `rgba(123, 97, 255, ${0.22 * g})` : 'transparent', boxShadow: g > 0 ? `0 0 ${24 * g}px rgba(123, 97, 255, ${0.6 * g})` : 'none' }}>
            {typeof p.t === 'string' ? <Tex tex={p.t} size={size} color={p.c ?? color} /> : p.t}
          </span>
        );
      })}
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

/** One full turn of gear B: a circle arrow, mirrored because B turns anticlockwise. */
const TurnIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <svg width={100} height={100} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x, top: y, transform: `scale(${-p}, ${p})` }}>
      <path d="M 30 -22 A 36 36 0 1 0 36 8" fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" />
      <polygon points="38,-40 38,-8 10,-20" fill={GRN} />
    </svg>
  );
};

// ---------- question card and the five value chips (no letters: A and B are the gears) ----------
const lt = (c: string, s: string) => <span style={{ color: c, fontWeight: 900 }}>{s}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 120, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>Gear {lt(VIO, 'A')} has 16 teeth and gear {lt(GRN, 'B')} has 28 teeth, and they touch.</>)}{' '}
      {mk(m2, <>A marked tooth on each gear is touching the other marked tooth now.</>)}{' '}
      {mk(m3, <>Gear {lt(GRN, 'B')} makes 3 full turns every minute.</>)} {mk(m4, 'How many seconds pass before the marked teeth touch again?')}
    </div>
  );
};
const CHOICES = ['20', '40', '80', '140', '160'];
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
        const ticked = i === 2 && f >= tickAt;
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

/** The figure beside the question card (question, asked, pauses): small, at the start, nothing but the two marks. */
const QG = { px: 350, py: 430, s: 0.56 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const then = wd(scene, 0, 'then');
  const n = rp(useCurrentFrame(), [then, then + 60], [0, 5], true);
  return (
    <>
      <Gears px={960} py={535} s={0.8} n={n} okAt={0} okEnd={then + 6} />
      <Label x={960} y={105} start={wd(scene, 0, "when's", 0, -6)} size={84} weight={900}>When do they meet again?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lit = [wd(scene, 5, 'twenty'), wd(scene, 5, 'forty'), wd(scene, 5, 'eighty'), wd(scene, 5, 'hundred', 0), wd(scene, 5, 'hundred', 1)];
  const m = wd(scene, 2, 'marked');
  const t3 = wd(scene, 3, 'three');
  return (
    <>
      <Gears px={960 + (QG.px - 960) * k} py={535 + (QG.py - 535) * k} s={0.8 - 0.24 * k} n={0} tag="num" tagAt={[wd(scene, 1, 'sixteen'), wd(scene, 1, 'twenty-eight')]} pulse={[[m, m + 70], [wd(scene, 2, 'touching'), wd(scene, 2, 'touching') + 40]]} />
      <QCard x={690} y={110} w={1170} sz={48} m1={wd(scene, 1, 'gear')} m2={wd(scene, 2, 'each')} m3={wd(scene, 3, 'gear')} m4={wd(scene, 4, 'how')} />
      <Chip x={430} y={705} center start={t3} color={GRN} soft size={52}>3 turns a minute</Chip>
      <ChoiceRow x={690} y={680} size={54} dim lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const spot = wd(scene, 0, 'meeting');
  return (
    <>
      <Gears {...QG} n={0} tag="num" ringAt={spot} />
      <QCard x={690} y={110} w={1170} sz={48} />
      <Parts x={690} y={565} size={60} parts={[{ t: T`\text{turns per minute}`, s: wd(scene, 1, 'turns'), c: RED }, { t: T`\to`, s: wd(scene, 1, 'seconds', 0, -6) }, { t: T`\text{seconds}`, s: wd(scene, 1, 'seconds'), c: OK }]} />
      <ChoiceRow x={690} y={680} size={54} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1260} sz={48} />
    <ChoiceRow x={60} y={650} size={52} />
    <Gears px={1620} py={225} s={0.32} n={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- sol1-teeth ----------
const Teeth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const z = ease(f, 0, 18);
  const s = 0.62 + 0.18 * z;
  const n = rp(f, [0, L2, L3, wd(scene, 2, 'sixteen'), wd(scene, 2, 'sixteen', 0, 24), wd(scene, 2, 'twenty-eight'), L4, scene.frames], [0, 5, 9, 16, 16, 28, 28, 32]);
  const barW = rp(f, [L2, L3], [20, 360]);
  const s16 = wd(scene, 2, 'sixteen'), s28 = wd(scene, 2, 'twenty-eight');
  return (
    <>
      <Gears px={1250 + 144 * s} py={500} s={s} n={n} ringAt={0} pair={[wd(scene, 0, 'pairs', 0, -10), L2]} halo={[[0, s16, s16 + 50], [1, s28, s28 + 60]]} />
      <Label x={100} y={170} start={wd(scene, 0, 'pairs', 0, -10)} end={L2} center={false} size={56} color={HL}>1 tooth pushes 1 tooth</Label>
      <Win from={L2} to={L3}>
        <Label x={100} y={285} start={L2 + 4} center={false} size={56} color={VIO}>A</Label>
        <div style={{ position: 'absolute', left: 180, top: 292, width: barW, height: 44, borderRadius: 22, background: VIO }} />
        <Label x={100} y={385} start={L2 + 4} center={false} size={56} color={GRN}>B</Label>
        <div style={{ position: 'absolute', left: 180, top: 392, width: barW, height: 44, borderRadius: 22, background: GRN }} />
        <Label x={100} y={500} start={wd(scene, 1, 'same')} center={false} size={56}>same number of teeth</Label>
      </Win>
      <Chip x={100} y={300} start={wd(scene, 2, 'every')} end={L4} color={VIO} soft>A: every 16</Chip>
      <Chip x={100} y={420} start={wd(scene, 2, 'every', 1)} end={L4} color={GRN} soft>B: every 28</Chip>
      <Parts x={100} y={560} size={60} parts={[{ t: T`\text{smallest multiple of both}`, s: wd(scene, 3, 'smallest'), c: HL }]} />
    </>
  );
};

// ---------- sol1-multiple ----------
const Multiple: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const w28 = w(0, 'twenty-eight'), w56 = w(0, 'fifty-six'), w84 = w(0, 'eighty-four'), w112 = w(1, 'twelve');
  const n = roll(f, [[w28, w28 + 30, 23, 28], [w56, w56 + 30, 51, 56], [w84, w84 + 30, 79, 84], [w112, w(1, 'yes') - 2, 107, 112]]);
  const shown = f >= w112 ? 112 : f >= w84 ? 84 : f >= w56 ? 56 : 28;
  return (
    <>
      <Gears px={1480} py={420} s={0.55} n={n} tag="num" tagAt={[0, 0]} ringAt={0} okAt={w(1, 'yes')} okEnd={INF} markO={skipFade(f, [w28, w56, w84, w112])} />
      <Label x={1480} y={700} start={w28} size={56}>skip to {shown} teeth</Label>
      <Parts x={100} y={190} size={72} parts={[{ t: '28', s: w28 }, { t: <X s={64} />, s: w28 + 36 }, { t: '56', s: w56 }, { t: <X s={64} />, s: w56 + 36 }, { t: '84', s: w84 }, { t: <X s={64} />, s: w84 + 36 }]} />
      <Parts x={100} y={330} size={80} parts={[{ t: '112', s: w112, c: OK }, { t: T`= 7 \times 16`, s: w(1, 'seven') }, { t: <OKM s={72} />, s: w(1, 'sixteen') }]} />
      <Parts x={100} y={470} size={80} parts={[{ t: T`112 = 4 \times 28`, s: w(2, 'four') }]} />
      <TurnIcon x={100} y={610} start={w(2, 'four', 1)} />
      <TurnIcon x={230} y={610} start={w(2, 'four', 1, 10)} />
      <TurnIcon x={360} y={610} start={w(2, 'four', 1, 20)} />
      <TurnIcon x={490} y={610} start={w(2, 'four', 1, 30)} />
    </>
  );
};

// ---------- sol1-time ----------
const Time: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const eighty = w(2, 'eighty');
  const q = (eighty - L2) / 4; // one share per turn of B: skip to its last 4 teeth, then hold
  const n = roll(f, [[L2, L2 + 22, 24, 28], [L2 + q, L2 + q + 22, 52, 56], [L2 + 2 * q, L2 + 2 * q + 22, 80, 84], [L2 + 3 * q, eighty, 108, 112]]);
  const chime = lineEnd(scene, 2);
  return (
    <>
      <Gears px={1480} py={420} s={0.55} n={n} tag="num" tagAt={[0, 0]} ringAt={0} okAt={eighty} okEnd={INF} markO={skipFade(f, [L2, L2 + q, L2 + 2 * q, L2 + 3 * q])} />
      <Label x={1480} y={675} start={L2} size={48} color={C.muted}>skip to turn {Math.max(1, Math.ceil(n / 28))} of 4</Label>
      <Label x={1480} y={740} start={L2} size={56}>{`time: ${(n / 1.4).toFixed(1)} s`}</Label>
      <Parts x={100} y={170} size={64} parts={[{ t: T`60 \div 3`, s: w(0, 'sixty') }, { t: T`= 20 \text{ seconds per turn}`, s: w(0, 'twenty') }]} />
      <Parts x={100} y={400} size={72} parts={[{ t: T`4 \times 20 =`, s: w(1, 'four') }]} />
      <Parts x={100} y={520} size={120} color={OK} parts={[{ t: T`80 \text{ seconds}`, s: eighty }]} />
      <Confetti x={1050} y={560} start={chime} seed={80} />
      <ChoiceRow x={100} y={715} size={52} tickAt={eighty + 6} />
      <Chime start={chime} />
    </>
  );
};

// ---------- sol2 ----------
const ROWS: [string, string][] = [['1', '1\\dfrac{3}{4}'], ['2', '3\\dfrac{1}{2}'], ['3', '5\\dfrac{1}{4}'], ['4', '7']];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L5 = at(scene, 5), L7 = at(scene, 7);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const n1 = rp(f, [0, w(0, 'gear', 1), at(scene, 1), w(1, 'because')], [0, 28, 28, 38]);
  const swap = ease(f, w(2, 'one'), 12);
  const t2 = w(4, 'two'), t3 = w(4, 'three', 1), t4 = w(5, 'four');
  const n2 = roll(f, [[0, 1, 28, 28], [t2, t2 + 30, 51, 56], [t3, t3 + 30, 79, 84], [t4, t4 + 30, 107, 112]]);
  const okAt = w(5, 'both');
  const rowT = [w(2, 'one'), w(4, 'two'), w(4, 'three', 1), w(5, 'four')];
  const rowV = [w(3, 'fourths', 1), w(4, 'half'), w(4, 'fourth'), w(5, 'seven')];
  return (
    <>
      <Gears px={1550} py={420} s={0.5} n={n1} tag="num" tagAt={[0, 0]} ringAt={0} opacity={1 - swap} />
      <Gears px={1550} py={420} s={0.5} n={n2} tag="num" tagAt={[0, 0]} ringAt={0} okAt={okAt} okEnd={INF} opacity={swap} checks={[INF, INF]} markO={skipFade(f, [t2, t3, t4])} />
      <Label x={1550} y={700} start={t2} size={52}>skip to turn {f >= t4 ? 4 : f >= t3 ? 3 : 2} of B</Label>
      <Label x={1550} y={700} start={w(1, 'isn\'t')} end={L2} size={52} color={RED}>B's mark: away</Label>
      <Win from={w(0, 'turn')} to={INF}>
        <Label x={60} y={140} start={w(0, 'turn')} center={false} size={52} color={GRN}>turns of B</Label>
        <Label x={60} y={290} start={w(0, 'look')} center={false} size={52} color={VIO}>turns of A</Label>
        <div style={{ position: 'absolute', left: 60, top: 235, width: 1080, height: 4, background: C.line }} />
        <div style={{ position: 'absolute', left: 380, top: 145, width: 4, height: 285, background: C.line }} />
      </Win>
      {ROWS.map(([a, b], i) => (
        <div key={i}>
          <Parts x={440 + i * 170} y={125} size={60} parts={[{ t: a, s: rowT[i], c: GRN }]} />
          <Parts x={440 + i * 170} y={i === 3 ? 282 : 255} size={60} parts={[{ t: b, s: rowV[i], c: i === 3 ? OK : VIO }]} />
        </div>
      ))}
      <Parts x={100} y={515} size={64} end={L5} parts={[{ t: '28', s: w(2, 'twenty-eight') }, { t: '= 16', s: w(2, 'full') }, { t: '+\\;12', s: w(2, 'twelve') }]} />
      <Parts x={700} y={480} size={64} end={L5} parts={[{ t: T`\dfrac{12}{16}`, s: w(3, 'sixteen') }, { t: T`= \dfrac{3}{4}`, s: w(3, 'three') }]} />
      <Parts x={100} y={600} size={72} parts={[{ t: T`4 \times 20 = 80`, s: w(6, 'eighty'), c: OK }]} />
      <Card x={100} y={705} w={1120} h={110} start={L7} color={GRN} />
      <Label x={130} y={725} start={w(7, 'one', 1)} center={false} size={52} weight={800}>one gear sets the clock? test it turn by turn</Label>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const two = w(1, 'two'), sev = w(2, 'seven');
  const n = roll(f, [[0, 1, 28, 28], [two, two + 30, 51, 56], [L3, L3 + 1, 0, 0], [sev, L4, 96, 112]]);
  const gOp = 1 - ease(f, L5, 8);
  const sc = 9.4; // time strip: seconds -> px
  const sx0 = 150;
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} glow={[[0, RED, w(0, 'twenty'), L2], [1, RED, w(1, 'forty'), L3], [3, RED, w(2, 'hundred'), L5], [4, RED, w(4, 'hundred'), INF]]} />
      <Gears px={1500} py={470} s={0.55} n={n} tag="num" tagAt={[0, 0]} opacity={gOp} markO={skipFade(f, [two, sev])} />
      <Label x={1500} y={735} start={two} end={L3} size={52}>skip to turn 2 of B</Label>
      <Label x={1500} y={735} start={sev} end={L5} size={52}>skip to turn 7 of A</Label>
      {/* trap A */}
      <Card x={60} y={270} w={1060} h={360} start={0} end={L2} />
      <Parts x={110} y={310} size={64} end={L2} parts={[{ t: T`20 \text{ s} = 1 \text{ turn of B}`, s: w(0, 'one') }]} />
      <Parts x={110} y={430} size={64} end={L2} parts={[{ t: T`\text{A: } \dfrac{1}{4} \text{ turn to go}`, s: w(0, 'quarter'), c: RED }]} />
      {/* trap B */}
      <Card x={60} y={270} w={1060} h={360} start={L2} end={L3} />
      <Parts x={110} y={310} size={64} end={L3} parts={[{ t: T`40 \text{ s} = 2 \text{ turns of B}`, s: w(1, 'two') }]} />
      <Parts x={110} y={430} size={64} end={L3} parts={[{ t: T`\text{A: } \dfrac{1}{2} \text{ turn away}`, s: w(1, 'half'), c: RED }]} />
      {/* trap D */}
      <Card x={60} y={270} w={1060} h={500} start={L3} end={L5} />
      <Parts x={110} y={310} size={64} end={L5} parts={[{ t: T`7 \text{ turns of A}`, s: w(2, 'seven') }, { t: T`{}\times 20 \text{ s}`, s: w(2, 'twenty') }]} />
      <Parts x={110} y={420} size={72} end={L5} parts={[{ t: '= 140', s: w(2, 'twenty'), c: RED }]} />
      <Parts x={110} y={550} size={60} end={L5} parts={[{ t: T`20 \text{ s is B's time}`, s: w(3, 'seconds'), c: GRN }]} />
      <Parts x={110} y={650} size={60} end={L5} parts={[{ t: T`\text{A's turns are quicker}`, s: w(3, 'quicker', 0, -30), c: VIO }]} />
      {/* trap E */}
      <Card x={60} y={270} w={1760} h={520} start={L5} color={RED} />
      <Parts x={sx0} y={330} size={56} parts={[{ t: T`\text{time (seconds)}`, s: L5 + 4, c: C.muted }]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= L5 + 6 && (
          <g opacity={ease(f, L5 + 6, 10)}>
            <line x1={sx0} y1={560} x2={sx0 + 160 * sc} y2={560} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            {[0, 80, 160].map((v) => (
              <g key={v}>
                <line x1={sx0 + v * sc} y1={545} x2={sx0 + v * sc} y2={575} stroke={C.ink} strokeWidth={8} />
                <text x={sx0 + v * sc} y={650} fontSize={56} fontWeight={800} textAnchor="middle" fill={C.ink}>{v}</text>
              </g>
            ))}
          </g>
        )}
        {f >= w(4, 'second') && <circle cx={sx0 + 80 * sc} cy={560} r={22} fill={VIO} />}
        {f >= w(4, 'second') && <circle cx={sx0 + 160 * sc} cy={560} r={22} fill={RED} />}
        {f >= w(4, 'first') && <circle cx={sx0 + 80 * sc} cy={560} r={40} fill="none" stroke={OK} strokeWidth={10} />}
      </svg>
      <Label x={sx0 + 80 * sc} y={440} start={w(4, 'first')} size={56} color={OK}>first</Label>
      <Label x={sx0 + 160 * sc} y={440} start={w(4, 'second')} size={56} color={RED}>second</Label>
    </>
  );
};

// ---------- variant ----------
const VIEW = { gs: VAR, s: 0.6 };
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Chip x={100} y={150} start={6} end={L2} color={GRN} size={64}>Your turn!</Chip>
      <Parts x={100} y={130} size={60} parts={[{ t: T`\text{B makes 6 turns every minute}`, s: w(1, 'gear') }]} />
      <Parts x={100} y={230} size={60} parts={[{ t: T`\text{Seconds until the marks touch again?}`, s: w(1, 'how') }]} />
      <Gears {...VIEW} px={960} py={565} n={0} tag="num" tagAt={[w(0, 'fifteen'), w(0, 'twenty-four')]} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Parts x={60} y={250} size={60} parts={[{ t: T`\text{A: 15 teeth, B: 24 teeth}`, s: 0 }]} />
    <Parts x={60} y={340} size={60} parts={[{ t: T`\text{B makes 6 turns every minute.}`, s: 0 }]} />
    <Parts x={60} y={430} size={60} parts={[{ t: T`\text{Seconds until the marks touch again?}`, s: 0 }]} />
    <Gears {...VIEW} px={960} py={675} s={0.42} n={0} tag="num" tagAt={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 3);
  const fifty = w(3, 'fifty');
  const n = roll(f, [[L2, fifty, 96, 120]]);
  return (
    <>
      <Gears gs={VAR} px={1500} py={400} s={0.65} n={n} tag="num" tagAt={[0, 0]} ringAt={0} okAt={fifty} okEnd={INF} markO={skipFade(f, [L2])} />
      <Label x={1500} y={675} start={L2} size={48} color={C.muted}>skip to turn 5 of B</Label>
      <Label x={1500} y={740} start={w(2, 'ten')} size={56}>{`time: ${(n / 2.4).toFixed(1)} s`}</Label>
      <Win from={0} to={L2}>
        <Parts x={100} y={180} size={72} parts={[{ t: '24,', s: w(0, 'twenty-four') }, { t: '48,', s: w(0, 'forty-eight') }, { t: '72,', s: w(0, 'seventy-two') }, { t: '96,', s: w(0, 'ninety-six') }, { t: '120', s: w(0, 'twenty'), c: OK }]} />
        <Parts x={100} y={310} size={72} parts={[{ t: '120', s: w(1, 'twenty'), c: OK }, { t: <OKM s={64} />, s: w(1, 'first') }, { t: T`\text{multiple of } 15`, s: w(1, 'fifteen') }]} />
        <Parts x={100} y={440} size={72} parts={[{ t: T`5 \times 24 = 120`, s: w(1, 'five') }]} />
      </Win>
      <Win from={L2} to={INF}>
        <Parts x={100} y={190} size={72} parts={[{ t: T`60 \div 6`, s: w(2, 'sixty') }, { t: T`= 10 \text{ s per turn}`, s: w(2, 'ten') }]} />
        <Parts x={100} y={320} size={72} parts={[{ t: T`5 \times 10 =`, s: w(2, 'touch') }]} />
        <Parts x={100} y={450} size={120} color={OK} parts={[{ t: T`50 \text{ seconds}`, s: fifty }]} />
        <Confetti x={1000} y={500} start={end} seed={50} />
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
      <Gears px={1500} py={470} s={0.5} n={(0.25 * f) / 2} tag="num" tagAt={[0, 0]} />
      <Card x={80} y={170} w={1060} h={340} start={w(0, 'big')} color={VIO} />
      <Label x={130} y={205} start={w(0, 'big')} center={false} w={960} size={58} weight={900} color={VIO}>Marked teeth meet again at</Label>
      <Label x={130} y={300} start={w(0, 'smallest')} center={false} w={960} size={58} weight={800}>the smallest common multiple of the tooth counts</Label>
      <Card x={80} y={550} w={1060} h={250} start={w(1, 'turn')} color={GRN} />
      <Label x={130} y={585} start={w(1, 'turn')} center={false} w={960} size={58} weight={800} color={GRN}>teeth → turns of one gear</Label>
      <Label x={130} y={680} start={w(1, 'speed')} center={false} w={960} size={58} weight={800} color={GRN}>→ that gear's speed → time</Label>
      <SignOff start={at(scene, 2, 0.75)} text="Keep those wheels turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-teeth': Teeth,
  'sol1-multiple': Multiple,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two gears, marked teeth a little apart. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Next', <span key="u" style={{ color: RED }}>High Five?</span>]}>
    <svg width={700} height={446} viewBox="190 104 1100 730">
      <GearBodies gs={MAIN} n={2.5} f={0} markW={2.6} />
      {MAIN.map((g) => (
        <g key={g.L}>
          <circle cx={g.x} cy={GY} r={g.n === 16 ? 80 : 100} fill="#fff" stroke={g.col} strokeWidth={9} />
          <text x={g.x} y={GY + 34} fontSize={96} fontWeight={900} textAnchor="middle" fill={g.col}>{g.n}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
