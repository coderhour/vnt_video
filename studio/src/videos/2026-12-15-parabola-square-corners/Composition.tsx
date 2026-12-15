import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-parabola-square-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa0a6';
const DOT = '#333333';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset inside the phrase, `nth` = which match). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A rounded box drawn behind a row. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = GRN, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; size?: number }> = ({ x, y, value, start, r = 120, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- F1: the whole curve, 21 dots, NOT to scale (labels a = -10..10, x = 2a, y = a^2) ----------
type G = { ox: number; oy: number; s: number };
const pt = (g: G, a: number): [number, number] => [g.ox + 38 * a * g.s, g.oy - 6.3 * a * a * g.s];
type DotStyle = { fill?: string; r?: number; ring?: string };
const F1: React.FC<{ g: G; lim?: number; opacity?: number; dot?: (a: number, f: number) => DotStyle | null; tag?: boolean; children?: React.ReactNode }> = ({ g, lim = 10, opacity = 1, dot, tag = true, children }) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let a = -lim - 0.4; a <= lim + 0.4001; a += 0.2) {
    const [x, y] = pt(g, a);
    pts.push(`${pts.length ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const [xl] = pt(g, -lim - 0.6);
  const [xr] = pt(g, lim + 0.6);
  const [, yt] = pt(g, lim + 0.5);
  const r0 = g.s >= 0.6 ? 10 : 6;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
        <line x1={xl} y1={g.oy} x2={xr} y2={g.oy} stroke={GREY} strokeWidth={3} />
        <line x1={g.ox} y1={g.oy + 10} x2={g.ox} y2={yt} stroke={GREY} strokeWidth={3} />
        <path d={pts.join(' ')} fill="none" stroke="#333" strokeWidth={4} />
        {Array.from({ length: 2 * lim + 1 }, (_, k) => {
          const a = k - lim;
          const [x, y] = pt(g, a);
          const st = dot ? dot(a, f) : null;
          return (
            <g key={a}>
              {st?.ring && <circle cx={x} cy={y} r={(st.r ?? r0) + 9} fill="none" stroke={st.ring} strokeWidth={5} />}
              <circle cx={x} cy={y} r={st?.r ?? r0} fill={st?.fill ?? DOT} />
            </g>
          );
        })}
        {children}
      </svg>
      {tag && (
        <div style={{ position: 'absolute', left: g.ox + 38 * (lim + 0.4) * g.s - 360, top: g.oy + 14, width: 360, textAlign: 'right', fontSize: 48, fontWeight: 700, color: GREY, opacity }}>
          not to scale
        </div>
      )}
    </>
  );
};

// ---------- F3: the label strip (a white card with the labels in a row) ----------
type S3 = { cy: number; sp: number };
const kx = (s: S3, k: number) => 960 + s.sp * k;
const lab = (k: number) => (k < 0 ? `\u2212${-k}` : `${k}`);
const Strip3: React.FC<{ s: S3; lo: number; hi: number; start?: number; lit?: (k: number) => number; end?: number }> = ({ s, lo, hi, start = 0, lit, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: kx(s, lo) - 46, top: s.cy - 52, width: kx(s, hi) - kx(s, lo) + 92, height: 104, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }} />
      {Array.from({ length: hi - lo + 1 }, (_, i) => {
        const k = lo + i;
        const t = lit ? lit(k) : start;
        return (
          <div key={k} style={{ position: 'absolute', left: kx(s, k) - s.sp / 2, top: s.cy - 30, width: s.sp, height: 60, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: '60px', letterSpacing: -2.5, color: C.ink, opacity: ease(f, t, 6), whiteSpace: 'nowrap' }}>
            {lab(k)}
          </div>
        );
      })}
    </div>
  );
};
const Ring3: React.FC<{ s: S3; k: number; color: string; start?: number; end?: number; tag?: string; tagAt?: 'top' | 'bottom'; pulse?: number; fill?: boolean }> = ({ s, k, color, start = 0, end = INF, tag, tagAt = 'top', pulse = INF, fill = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pz = f >= pulse ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - pulse) / 22)) : 1;
  const w = s.sp - 2;
  return (
    <>
      <div style={{ position: 'absolute', left: kx(s, k) - w / 2, top: s.cy - 40, width: w, height: 80, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${color}`, background: fill ? `${color}22` : 'transparent', opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), transform: `scale(${pz})` }} />
      {tag && (
        <div style={{ position: 'absolute', left: kx(s, k) - 40, width: 80, textAlign: 'center', top: tagAt === 'top' ? s.cy - 40 - 62 : s.cy + 50, fontSize: 48, fontWeight: 900, fontStyle: 'italic', color, opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }}>{tag}</div>
      )}
    </>
  );
};
/** Translucent violet band over the labels lo..hi (c values); it grows left to right between g0 and g1. */
const Band3: React.FC<{ s: S3; lo: number; hi: number; g0: number; g1: number; end?: number }> = ({ s, lo, hi, g0, g1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < g0 || f >= end) return null;
  const reach = Math.min(hi, Math.floor(interpolate(f, [g0, g1], [lo, hi + 0.999], clamp)));
  const x0 = kx(s, lo) - s.sp / 2;
  const x1 = kx(s, reach) + s.sp / 2;
  return <div style={{ position: 'absolute', left: x0, top: s.cy - 46, width: x1 - x0, height: 92, borderRadius: 24, background: 'rgba(123, 97, 255, 0.18)', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card3: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; badge?: number; w?: number; hl?: boolean; size?: number }> = ({ x, y, tex, start, end = INF, badge = INF, w = 380, hl = true, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${hl ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
      {f >= badge && (
        <div style={{ position: 'absolute', right: -34, top: -30, width: 84, height: 84, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, badge)})` }}>15</div>
      )}
    </div>
  );
};
const Tile: React.FC<{ x: number; y: number; value: string; label: string; start: number; end?: number }> = ({ x, y, value, label, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 400, height: 200, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${VIO}`, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ fontSize: 110, fontWeight: 900, color: VIO, lineHeight: 1.05, marginTop: 8 }}>{value}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.ink, lineHeight: 1 }}>{label}</div>
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['15', '30', '45', '49', '90'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span style={{ whiteSpace: 'nowrap' }}>{children}</span> : <Mark on={on}><span style={{ whiteSpace: 'nowrap' }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m1b?: number; m2?: number; m2b?: number; m3?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m1b = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      There are {mk(m1, <Tex tex="21" size={sz} />)} points <Tex tex="(x, y)" size={sz} /> on the curve {mk(m1b, <Tex tex={T`y=\dfrac{x^2}{4}`} size={sz} />)} with both coordinates {mk(m2, 'integers')} and {mk(m2b, <Tex tex={T`-20\le x\le 20`} size={sz} />)}. How many triangles with three of these points as vertices have a {mk(m3, 'right angle')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number; end?: number; center?: boolean }> = ({ x, y, size = 48, pulses = [], greenAt = INF, reds = {}, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 2 && f >= greenAt;
          const red = reds[i] !== undefined && f >= reds[i];
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ position: 'relative', background: green ? OK : red ? '#fdeaea' : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              <span style={{ color: green ? '#fff' : red ? RED : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
              {green ? ' \u2713' : ''}
              {red && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-4deg)' }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const RightAngleIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GREY }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 14 L14 86 L86 86" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 62 L38 62 L38 86" fill="none" stroke={color} strokeWidth={6} />
  </svg>
);

// ---------- intro ----------
const G0: G = { ox: 800, oy: 745, s: 0.95 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const twenty = wf(scene, 0, 'twenty one');
  const sq = wf(scene, 0, 'square corners');
  const guess = wf(scene, 0, 'on a curve');
  return (
    <>
      <F1 g={G0} dot={(a) => (a === -8 ? { fill: VIO, r: 15, ring: VIO } : null)} />
      <Label x={290} y={338} center={false} start={0} color={VIO} weight={900}>Yannick</Label>
      <Chip x={800} y={332} center start={twenty} color={VIO} soft size={52}>21 dots</Chip>
      <div style={{ position: 'absolute', left: 1330, top: 290, width: 380, height: 230, boxSizing: 'border-box', borderRadius: 32, background: '#fff', border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, sq, 10), transform: `scale(${0.9 + 0.1 * ease(f, sq, 12)})` }}>
        <RightAngleIcon size={150} />
        <span style={{ fontSize: 140, fontWeight: 900, color: VIO }}>?</span>
      </div>
      <Chip x={1520} y={600} center start={guess} color={GRN} size={60}>Beat Yannick?</Chip>
    </>
  );
};

// ---------- question ----------
const GFIN: G = { ox: 400, oy: 650, s: 0.75 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { ox: G0.ox + (GFIN.ox - G0.ox) * k, oy: G0.oy + (GFIN.oy - G0.oy) * k, s: G0.s + (GFIN.s - G0.s) * k };
  const pulses = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'thirty'), wf(scene, 3, 'forty five'), wf(scene, 3, 'forty nine'), wf(scene, 3, 'ninety')];
  return (
    <>
      <F1 g={g} />
      <QCard x={790} y={140} w={1070} sz={48} m1={wf(scene, 0, 'twenty one')} m1b={wf(scene, 0, 'y equals')} m2={wf(scene, 1, 'whole numbers')} m2b={wf(scene, 1, 'from negative twenty')} m3={wf(scene, 2, 'right angle')} />
      <ChoiceRow x={790} y={620} size={48} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const SA: S3 = { cy: 790, sp: 88 };
const Asked: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 1, 'negative ten');
  const t1 = wf(scene, 1, 'to ten', 1);
  const litAt = (k: number) => t0 + ((k + 10) / 20) * (t1 - t0);
  const twentyOne = wf(scene, 1, 'twenty one labels');
  return (
    <>
      <F1 g={GFIN} dot={(a, f) => (f >= litAt(a) ? { fill: GRN, r: 11 } : null)} />
      <Chip x={200} y={656} center start={wf(scene, 0, 'be even', 1)} color={VIO} soft size={48}>x even</Chip>
      <EqSplit x={880} y={190} parts={[[T`x = 2a`, wf(scene, 0, 'two times a')]]} size={76} />
      <EqSplit x={880} y={320} parts={[[T`y = a^2`, wf(scene, 0, 'a squared')]]} size={76} />
      <Strip3 s={SA} lo={-10} hi={10} start={t0 - 10} lit={litAt} />
      <Chip x={1370} y={520} center start={twentyOne} color={GRN} soft size={52}>21 labels = 21 dots</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1150} sz={48} />
    <ChoiceRow x={60} y={640} size={48} />
    <F1 g={{ ox: 1070, oy: 815, s: 0.33 }} lim={10} tag={false} />
    <Countdown scene={scene} seconds={5} x={1590} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: slope ----------
const GD: G = { ox: 400, oy: 650, s: 0.75 };
const Slope: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const [ax, ay] = pt(GD, 1);
  const [bx, by] = pt(GD, 3);
  const t1 = wf(scene, 0, 'labels');
  const cancelAt = wf(scene, 2, 'that cancels');
  return (
    <>
      <F1 g={GD} opacity={0.55} tag={false} />
      <Win from={t1}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={GRN} strokeWidth={7} />
          <circle cx={ax} cy={ay} r={13} fill={GRN} />
          <circle cx={bx} cy={by} r={13} fill={GRN} />
        </svg>
      </Win>
      <Label x={ax - 52} y={ay - 78} start={wf(scene, 0, 'labels a')} color={GRN} weight={900}><i>a</i></Label>
      <Label x={bx - 44} y={by - 78} start={wf(scene, 0, 'and b')} color={GRN} weight={900}><i>b</i></Label>
      <EqSplit x={860} y={150} end={L4} parts={[[T`\text{slope} = \dfrac{b^2 - a^2}{2b - 2a}`, wf(scene, 1, 'rise over run')]]} />
      <EqSplit x={860} y={320} end={cancelAt} parts={[[T`= \dfrac{(b-a)(b+a)}{2(b-a)}`, wf(scene, 2, 'factor the top')]]} />
      <EqSplit x={860} y={320} end={L4} parts={[[T`= \dfrac{${rc('\\cancel{(b-a)}')}(b+a)}{2\,${rc('\\cancel{(b-a)}')}}`, cancelAt]]} />
      <Box x={840} y={515} w={700} h={195} start={wf(scene, 2, 'slope is')} />
      <EqSplit x={870} y={535} parts={[[T`\text{slope} = \dfrac{a+b}{2}`, wf(scene, 2, 'a plus b')]]} />
      <Win from={wf(scene, 3, 'two one')}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={385} y1={708} x2={ax - 6} y2={ay + 8} stroke={GRN} strokeWidth={4} />
          <line x1={606} y1={622} x2={bx + 12} y2={by + 6} stroke={GRN} strokeWidth={4} />
        </svg>
      </Win>
      <Chip x={215} y={680} start={wf(scene, 3, 'two one')} color={GRN} soft size={48}>(2, 1)</Chip>
      <Chip x={606} y={590} start={wf(scene, 3, 'six nine')} color={GRN} soft size={48}>(6, 9)</Chip>
      <EqSplit x={860} y={150} parts={[[T`\dfrac{8}{4} =`, wf(scene, 3, 'rise eight')], [T`2`, wf(scene, 3, 'is two')]]} />
      <EqSplit x={860} y={320} parts={[[T`\dfrac{1+3}{2} = 2`, wf(scene, 3, 'yes')], [<span style={{ fontSize: 56 }}>{'\u2713'}</span>, wf(scene, 3, 'yes', 0, 6)]]} lastColor={OK} />
    </>
  );
};
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- solution 1: the right-angle rule ----------
const Right: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const [vx, vy] = pt(GD, 3);
  const TX = (x: number) => 400 + 22 * x, TY = (y: number) => 820 - 22 * y;
  const tpath = Array.from({ length: 55 }, (_, k) => { const a = -5.4 + 0.2 * k; return `${k ? 'L' : 'M'}${TX(2 * a).toFixed(1)} ${TY(a * a).toFixed(1)}`; }).join(' ');
  const [cx, cy] = [TX(-2), TY(1)];
  const [ax, ay] = [TX(-6), TY(9)];
  const [bx, by] = [TX(4), TY(4)];
  const chords = wf(scene, 1, 'two slopes');
  return (
    <>
      <Win to={at(scene, 1)}><F1 g={GD} opacity={0.55} tag={false} /></Win>
      <Win from={wf(scene, 0, 'straight above')} to={at(scene, 1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={vx} y1={170} x2={vx} y2={vy + 60} stroke={RED} strokeWidth={5} strokeDasharray="14 12" />
          <circle cx={vx} cy={vy} r={13} fill={DOT} />
        </svg>
      </Win>
      <Chip x={860} y={190} start={wf(scene, 0, 'straight above')} end={at(scene, 1)} color={RED} soft size={52}>no vertical sides</Chip>
      <Win from={at(scene, 1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={TX(-12)} y1={TY(0)} x2={TX(12)} y2={TY(0)} stroke={GREY} strokeWidth={3} />
          <path d={tpath} fill="none" stroke="#333" strokeWidth={4} />
          {Array.from({ length: 11 }, (_, k) => <circle key={k} cx={TX(2 * (k - 5))} cy={TY((k - 5) ** 2)} r={9} fill={DOT} />)}
          <Chords from={chords} cx={cx} cy={cy} ax={ax} ay={ay} bx={bx} by={by} />
          <circle cx={cx} cy={cy} r={15} fill={VIO} />
          <circle cx={ax} cy={ay} r={13} fill={GRN} />
          <circle cx={bx} cy={by} r={13} fill={GRN} />
        </svg>
      </Win>
      <Label x={cx} y={cy + 30} start={wf(scene, 1, 'label c')} color={VIO} weight={900}><i>c</i></Label>
      <Label x={ax - 56} y={ay - 30} start={wf(scene, 1, 'two slopes')} color={GRN} weight={900}><i>a</i></Label>
      <Label x={bx + 52} y={by - 44} start={wf(scene, 1, 'two slopes')} color={GRN} weight={900}><i>b</i></Label>
      <EqSplit x={860} y={190} end={L3} parts={[[T`\text{slope} \times \text{slope}`, wf(scene, 1, 'multiply')], [T`= -1`, wf(scene, 1, 'negative one')]]} />
      <EqSplit x={860} y={280} parts={[[T`\dfrac{a+c}{2}`, wf(scene, 2, 'a plus c')], [T`\times \dfrac{b+c}{2}`, wf(scene, 2, 'b plus c')], [T`= -1`, wf(scene, 2, 'negative one')]]} size={64} />
      <Chip x={860} y={455} start={wf(scene, 3, 'by four')} color={VIO} soft size={48}>{'\u00d7 4 on both sides'}</Chip>
      <Box x={840} y={560} w={780} h={120} start={wf(scene, 3, 'a plus c')} />
      <EqSplit x={870} y={575} parts={[[T`(a+c)(b+c)`, wf(scene, 3, 'a plus c')], [T`= -4`, wf(scene, 3, 'negative four')]]} size={64} />
    </>
  );
};
const Chords: React.FC<{ from: number; cx: number; cy: number; ax: number; ay: number; bx: number; by: number }> = ({ from, cx, cy, ax, ay, bx, by }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 16);
  return (
    <>
      <line x1={cx} y1={cy} x2={cx + (ax - cx) * p} y2={cy + (ay - cy) * p} stroke={GRN} strokeWidth={7} />
      <line x1={cx} y1={cy} x2={cx + (bx - cx) * p} y2={cy + (by - cy) * p} stroke={GRN} strokeWidth={7} />
    </>
  );
};

// ---------- F2: zoom of the bottom, TO SCALE (equal axes) ----------
const F2O = { x: 1400, y: 760, u: 22 };
const f2 = (x: number, y: number): [number, number] => [F2O.x + F2O.u * x, F2O.y - F2O.u * y];
const F2: React.FC<{ start: number; tri?: number; mark?: number }> = ({ start, tri = INF, mark = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pts: string[] = [];
  for (let a = -5.4; a <= 5.4001; a += 0.2) {
    const [x, y] = f2(2 * a, a * a);
    pts.push(`${pts.length ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const [x0, y0] = f2(0, 0);
  const [xa, ya] = f2(4, 4);
  const [xb, yb] = f2(-4, 4);
  const u = (1 / Math.SQRT2) * 28;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
      <line x1={f2(-12, 0)[0]} y1={y0} x2={f2(12, 0)[0]} y2={y0} stroke={GREY} strokeWidth={3} />
      <line x1={x0} y1={y0 + 8} x2={x0} y2={f2(0, 26)[1]} stroke={GREY} strokeWidth={3} />
      <path d={pts.join(' ')} fill="none" stroke="#333" strokeWidth={4} />
      {Array.from({ length: 11 }, (_, k) => {
        const a = k - 5;
        const [x, y] = f2(2 * a, a * a);
        return <circle key={a} cx={x} cy={y} r={10} fill={DOT} />;
      })}
      {f >= tri && (
        <g>
          <line x1={x0} y1={y0} x2={xa} y2={ya} stroke={GRN} strokeWidth={8} />
          <line x1={x0} y1={y0} x2={xb} y2={yb} stroke={GRN} strokeWidth={8} />
          <line x1={xa} y1={ya} x2={xb} y2={yb} stroke={GRN} strokeWidth={4} strokeDasharray="10 8" />
          <circle cx={xa} cy={ya} r={14} fill={GRN} />
          <circle cx={xb} cy={yb} r={14} fill={GRN} />
          <circle cx={x0} cy={y0} r={16} fill={VIO} />
        </g>
      )}
      {f >= mark && (
        <path d={`M${x0 + u} ${y0 - u} L${x0} ${y0 - 2 * u} L${x0 - u} ${y0 - u}`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, mark, 6)} />
      )}
    </svg>
  );
};

// ---------- solution 1: the splits ----------
const Splits: SceneComponent = ({ scene }) => {
  const sq = wf(scene, 2, 'square corner');
  const t3 = wf(scene, 2, 'try two');
  return (
    <>
      <EqSplit x={100} y={170} parts={[[T`? \times ? =`, wf(scene, 0, 'multiply')], [T`-4`, wf(scene, 0, 'negative four')]]} size={84} />
      <Card3 x={320} y={330} w={440} tex={T`1 \times (-4)`} start={wf(scene, 1, 'one and negative four')} hl={false} />
      <Card3 x={320} y={450} w={440} tex={T`(-1) \times 4`} start={wf(scene, 1, 'negative one and four')} hl={false} />
      <Card3 x={320} y={570} w={440} tex={T`2 \times (-2)`} start={wf(scene, 1, 'two and negative two')} hl={false} />
      <Win from={t3}>
        <div style={{ position: 'absolute', left: 92, top: 562, width: 456, height: 106, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${VIO}` }} />
      </Win>
      <EqSplit x={640} y={330} parts={[[T`c = 0`, wf(scene, 2, 'c equal to zero')]]} size={64} />
      <EqSplit x={640} y={430} parts={[[T`a = 2`, wf(scene, 2, 'a is two')]]} size={64} />
      <EqSplit x={640} y={530} parts={[[T`b = -2`, wf(scene, 2, 'b is negative two')]]} size={64} />
      <F2 start={t3} tri={wf(scene, 2, 'c equal to zero')} mark={sq} />
      <Label x={F2O.x} y={F2O.y + 14} start={wf(scene, 2, 'c equal to zero')} color={VIO} weight={900}><i>c</i></Label>
      <Label x={f2(4, 4)[0] + 60} y={f2(4, 4)[1] + 16} start={wf(scene, 2, 'a is two')} color={GRN} weight={900}><i>a</i></Label>
      <Label x={f2(-4, 4)[0] - 60} y={f2(-4, 4)[1] + 16} start={wf(scene, 2, 'b is negative two')} color={GRN} weight={900}><i>b</i></Label>
    </>
  );
};

// ---------- solution 1: counting c ----------
const SC: S3 = { cy: 470, sp: 88 };
const KeyRule: React.FC<{ start?: number }> = ({ start = 0 }) => <EqSplit x={110} y={112} parts={[[T`(a+c)(b+c) = -4`, start]]} size={56} />;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const aOn = wf(scene, 0, 'a is');
  const bOn = wf(scene, 0, 'b is');
  const cOn = wf(scene, 0, 'minus c');
  const s0 = wf(scene, 1, 'from negative ten');
  const sN9 = wf(scene, 1, 'negative nine');
  const sSix = wf(scene, 1, 'to six', 1);
  const jump = wf(scene, 2, 'negative two');
  const flash = wf(scene, 2, 'b is negative two');
  const tagAt = wf(scene, 2, 'corner');
  let c = 0;
  if (f >= s0 && f < sN9) c = Math.min(10, -10 + Math.floor((f - s0) / 4));
  else if (f >= sN9 && f < sSix) c = Math.min(6, -9 + Math.floor(((f - sN9) / (sSix - sN9)) * 16));
  else if (f >= sSix && f < jump) c = 6;
  else if (f >= jump) c = -2;
  const a = 1 - c;
  const b = -4 - c;
  const okc = Math.abs(a) <= 10 && Math.abs(b) <= 10;
  const clash = f >= flash && c === -2;
  return (
    <>
      <KeyRule />
      <Card3 x={1130} y={104} tex={T`1 \times (-4)`} start={0} badge={wf(scene, 3, 'fifteen')} />
      <EqSplit x={150} y={240} parts={[[T`a = 1 - c`, wf(scene, 0, 'a is one minus c')]]} color={GRN} />
      <EqSplit x={700} y={240} parts={[[T`b = -4 - c`, wf(scene, 0, 'b is negative four minus c')]]} color={GRN} />
      <Strip3 s={SC} lo={-10} hi={10} />
      <Band3 s={SC} lo={-9} hi={6} g0={sN9} g1={sSix} />
      {f >= cOn && f < jump + 0 && <Ring3 s={SC} k={c} color={okc ? VIO : GREY} tag="c" tagAt="bottom" />}
      {f >= jump && <Ring3 s={SC} k={-2} color={clash ? RED : VIO} tag={clash ? undefined : 'c'} tagAt="bottom" pulse={flash} fill={clash} />}
      {f >= aOn && Math.abs(a) <= 10 && <Ring3 s={SC} k={a} color={GRN} tag="a" />}
      {f >= bOn && Math.abs(b) <= 10 && <Ring3 s={SC} k={b} color={clash ? RED : GRN} tag={clash ? undefined : 'b'} />}
      <Tile x={1440} y={104} value="16" label="values of c" start={wf(scene, 1, 'sixteen')} end={L3 + 1} />
      <Label x={788} y={588} start={tagAt} color={RED} weight={900}>{'b = c: not a triangle'}</Label>
      <EqSplit x={960} y={680} center parts={[[T`16 - 1 =`, wf(scene, 3, 'sixteen minus one')], [T`15`, wf(scene, 3, 'fifteen')]]} size={72} lastColor={OK} end={INF} />
    </>
  );
};

const Count2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <KeyRule />
      {/* L1: (-1) x 4 */}
      <Card3 x={1130} y={104} tex={T`(-1) \times 4`} start={0} end={L2} badge={wf(scene, 0, 'fifteen')} />
      <Strip3 s={SC} lo={-10} hi={10} />
      <Band3 s={SC} lo={-6} hi={9} g0={wf(scene, 0, 'sixteen values')} g1={wf(scene, 0, 'sixteen values') + 26} end={L2} />
      <Tile x={1440} y={104} value="16" label="values of c" start={wf(scene, 0, 'sixteen values')} end={L2} />
      <Ring3 s={SC} k={2} color={RED} start={wf(scene, 0, 'one collision')} end={L2} pulse={wf(scene, 0, 'one collision')} fill />
      <EqSplit x={960} y={680} center end={L2} parts={[[T`16 - 1 =`, wf(scene, 0, 'sixteen values', 0, 40)], [T`15`, wf(scene, 0, 'fifteen')]]} size={72} lastColor={OK} />
      {/* L2-L3: 2 x (-2) */}
      <Card3 x={1130} y={104} tex={T`2 \times (-2)`} start={L2} badge={wf(scene, 2, 'fifteen')} />
      <Band3 s={SC} lo={-8} hi={8} g0={wf(scene, 1, 'negative eight')} g1={wf(scene, 1, 'to eight', 1)} />
      <Tile x={1440} y={104} value="17" label="values of c" start={wf(scene, 1, 'seventeen')} />
      <Ring3 s={SC} k={1} color={RED} start={wf(scene, 2, 'equal to one')} pulse={wf(scene, 2, 'equal to one')} fill />
      <Ring3 s={SC} k={-1} color={RED} start={wf(scene, 2, 'negative one')} pulse={wf(scene, 2, 'negative one')} fill />
      <Label x={kx(SC, 1)} y={SC.cy + 50} start={wf(scene, 2, 'equal to one')} color={RED} weight={900}>c = 1</Label>
      <Label x={kx(SC, -1) - 130} y={SC.cy + 50} start={wf(scene, 2, 'negative one')} color={RED} weight={900}>{'c = \u22121'}</Label>
      <EqSplit x={960} y={680} center start={L3} parts={[[T`17 - 2 =`, wf(scene, 2, 'seventeen minus two')], [T`15`, wf(scene, 2, 'is fifteen')]]} size={72} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const L2 = at(scene, 1);
  const p15 = [wf(scene, 1, 'fifteen'), wf(scene, 1, 'fifteen', 0, 0, 1), wf(scene, 1, 'fifteen', 0, 0, 2)];
  const slide = ease(f, wf(scene, 1, 'so the number'), 24);
  const fromX = [420, 960, 1500];
  const toX = [425, 770, 1115];
  const reveal = wf(scene, 2, 'forty five');
  return (
    <>
      <Chip x={960} y={150} center start={wf(scene, 0, 'only one')} color={GRN} soft size={52}>1 triangle = 1 right angle = counted once</Chip>
      {[0, 1, 2].map((i) => {
        const x = fromX[i] + (toX[i] - fromX[i]) * slide;
        const y = 380 + (520 - 380) * slide;
        return f >= p15[i] ? <Badge key={i} x={x} y={y} value="15" start={p15[i]} r={64} size={64} /> : null;
      })}
      <Win from={wf(scene, 1, 'so the number')}>
        <div style={{ position: 'absolute', left: 500, top: 478, fontSize: 64, fontWeight: 900 }}>+</div>
        <div style={{ position: 'absolute', left: 845, top: 478, fontSize: 64, fontWeight: 900 }}>+</div>
        <div style={{ position: 'absolute', left: 1208, top: 478, fontSize: 64, fontWeight: 900 }}>=</div>
        <div style={{ position: 'absolute', left: 1290, top: 450, width: 300, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${GREY}` }} />
      </Win>
      {f >= reveal && (
        <div style={{ position: 'absolute', left: 1290, top: 440, width: 300, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: OK, transform: `scale(${pop(f, reveal)})` }}>45</div>
      )}
      <Confetti x={1440} y={520} start={end} seed={7} />
      <ChoiceRow x={960} y={700} center size={52} greenAt={reveal} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: slide a fixed gap ----------
const S2: S3 = { cy: 480, sp: 88 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const slideAt = wf(scene, 3, 'slide');
  const p = f >= slideAt ? Math.min(15, Math.floor((f - slideAt) / 3)) : -1;
  const bK = p >= 0 ? -10 + p : -4;
  const aK = bK + 5;
  const cK = -4 - bK;
  const bx0 = kx(S2, aK);
  const bx1 = kx(S2, bK);
  const gapAt = wf(scene, 0, 'gap');
  return (
    <>
      <Card3 x={330} y={130} w={440} size={52} tex={T`1 \times (-4)`} start={wf(scene, 0, 'split')} hl />
      <Card3 x={960} y={130} w={440} size={52} tex={T`(-1) \times 4`} start={wf(scene, 2, 'mirror')} hl={false} />
      <Card3 x={1590} y={130} w={440} size={52} tex={T`2 \times (-2)`} start={wf(scene, 2, 'two and')} hl={false} />
      <Label x={330} y={228} start={wf(scene, 1, 'a gap of five', 1)} color={GRN} weight={900}>gap 5</Label>
      <Label x={960} y={228} start={wf(scene, 2, 'same gap')} color={GRN} weight={900}>gap 5</Label>
      <Label x={1590} y={228} start={wf(scene, 2, 'give four')} color={GRN} weight={900}>gap 4</Label>
      <EqSplit x={120} y={300} parts={[[T`1 - (-4) =`, wf(scene, 1, 'one minus negative four')], [T`5`, wf(scene, 1, 'is five')]]} size={64} lastColor={GRN} />
      <Strip3 s={S2} lo={-10} hi={10} start={wf(scene, 0, 'another view')} />
      <Win from={wf(scene, 0, 'two far labels')}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${bx1} ${S2.cy - 58} L${bx1} ${S2.cy - 80} L${bx0} ${S2.cy - 80} L${bx0} ${S2.cy - 58}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </Win>
      <Label x={(bx0 + bx1) / 2} y={S2.cy - 150} start={gapAt} color={GRN} weight={900}>{f >= wf(scene, 1, 'a gap of five', 1) ? 'gap 5' : 'gap'}</Label>
      <Ring3 s={S2} k={aK} color={GRN} start={wf(scene, 0, 'two far labels')} />
      <Ring3 s={S2} k={bK} color={GRN} start={wf(scene, 0, 'two far labels')} />
      <Ring3 s={S2} k={cK} color={VIO} start={wf(scene, 3, 'fix')} tag="c" tagAt="bottom" />
      <Label x={960} y={S2.cy + 100} start={wf(scene, 3, 'fix')} end={at(scene, 4)} color={VIO} weight={900}>the pair fixes c</Label>
      <EqSplit x={120} y={640} parts={[[T`21 - 5 =`, wf(scene, 4, 'twenty one minus five')], [T`16`, wf(scene, 4, 'sixteen ways')]]} size={64} lastColor={OK} />
      <EqSplit x={1000} y={640} parts={[[T`21 - 4 =`, wf(scene, 4, 'gap of four')], [T`17`, wf(scene, 4, 'seventeen')]]} size={64} lastColor={OK} />
      <EqSplit x={120} y={745} parts={[[T`16 + 16 + 17 =`, wf(scene, 5, 'sixteen plus sixteen')], [T`49`, wf(scene, 5, 'forty nine')]]} size={64} />
      <EqSplit x={1000} y={745} parts={[[T`49 - 4 =`, wf(scene, 5, 'take away')], [T`45`, wf(scene, 5, 'forty five')]]} size={64} lastColor={OK} />
      <Chip x={960} y={545} center start={wf(scene, 6, 'when would')} color={VIO} soft size={52}>{'messy ranges \u2192 slide the gap'}</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const rows: { i: number; why: string; tex: string; when: number; texWhen: number }[] = [
    { i: 0, why: 'only 1 of 3 splits', tex: T`15`, when: wf(scene, 0, 'only one'), texWhen: wf(scene, 0, 'only one') },
    { i: 1, why: 'only 2 of 3 splits', tex: T`15 + 15 = 30`, when: wf(scene, 1, 'only two'), texWhen: wf(scene, 1, 'thirty') },
    { i: 3, why: 'kept the collisions', tex: T`16 + 16 + 17 = 49`, when: wf(scene, 2, 'keeps the collisions'), texWhen: wf(scene, 2, 'keeps') },
    { i: 4, why: 'a, b and b, a both counted', tex: T`2 \times 45 = 90`, when: wf(scene, 3, 'counts each triangle twice'), texWhen: wf(scene, 3, 'once for each') },
  ];
  const reds: Record<number, number> = {};
  rows.forEach((r) => { reds[r.i] = r.when; });
  return (
    <>
      <ChoiceRow x={960} y={140} center size={56} reds={reds} />
      {rows.map((r, k) => (
        <div key={k}>
          <Label x={120} y={290 + k * 125} center={false} start={r.when} color={RED} weight={900}>{`${'ABCDE'[r.i]}: ${r.why}`}</Label>
          <EqSplit x={1100} y={282 + k * 125} parts={[[r.tex, r.texWhen]]} size={60} color={C.ink} />
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const VG: G = { ox: 960, oy: 740, s: 0.85 };
const VCard: React.FC<{ second: number; y?: number; w?: number }> = ({ second, y = 150, w = 1800 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      <div>
        Same curve <Tex tex={T`y = \dfrac{x^2}{4}`} size={56} />, now <Tex tex={T`-16 \le x \le 16`} size={56} />:
      </div>
      <div style={{ opacity: ease(f, second, 10), transform: `translateY(${(1 - ease(f, second, 10)) * 12}px)` }}>
        <Tex tex="17" size={56} /> integer points. How many right triangles?
      </div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard second={wf(scene, 1, 'seventeen')} y={140} />
    <F1 g={{ ox: 960, oy: 770, s: 0.7 }} lim={8} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard second={0} y={140} w={1250} />
    <F1 g={{ ox: 650, oy: 795, s: 0.7 }} lim={8} tag={false} />
    <Countdown scene={scene} seconds={5} x={1610} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const SV: S3 = { cy: 220, sp: 100 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const reveal = wf(scene, 2, 'thirty three');
  const f = useCurrentFrame();
  const ladd = wf(scene, 1, 'eleven');
  return (
    <>
      <Strip3 s={SV} lo={-8} hi={8} start={wf(scene, 0, 'labels now')} lit={(k) => wf(scene, 0, 'labels now') + 8 + (k + 8)} />
      <EqSplit x={100} y={400} parts={[[T`17 - 5 =`, wf(scene, 0, 'gaps of five')], [T`12`, wf(scene, 0, 'twelve')]]} size={64} lastColor={OK} />
      <EqSplit x={100} y={500} parts={[[T`17 - 4 =`, wf(scene, 0, 'gap of four')], [T`13`, wf(scene, 0, 'thirteen')]]} size={64} lastColor={OK} />
      <EqSplit x={840} y={380} parts={[[T`12 - 1 =`, wf(scene, 1, 'take away one')], [T`11`, ladd]]} size={64} lastColor={OK} />
      <EqSplit x={840} y={470} parts={[[T`12 - 1 =`, wf(scene, 1, 'one', 0, 0, 1)], [T`11`, ladd + 6]]} size={64} lastColor={OK} />
      <EqSplit x={840} y={560} parts={[[T`13 - 2 =`, wf(scene, 1, 'two collisions')], [T`11`, ladd + 12]]} size={64} lastColor={OK} />
      <EqSplit x={840} y={690} parts={[[T`11 + 11 + 11 =`, wf(scene, 1, 'the total')]]} size={64} />
      <Win from={wf(scene, 1, 'the total')}>
        <div style={{ position: 'absolute', left: 1440, top: 660, width: 300, height: 135, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${GREY}` }} />
      </Win>
      {f >= reveal && (
        <div style={{ position: 'absolute', left: 1440, top: 655, width: 300, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: OK, transform: `scale(${pop(f, reveal)})` }}>33</div>
      )}
      <Confetti x={1590} y={725} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={200} center end={L2 + 400} parts={[[T`\text{slope} = \dfrac{a+b}{2}`, wf(scene, 0, 'slope is')]]} size={84} />
      <EqSplit x={960} y={372} center end={L2 + 400} parts={[[T`\Downarrow`, wf(scene, 0, 'so a right')]]} size={72} color={GRN} />
      <EqSplit x={960} y={510} center end={L2 + 400} parts={[[T`(a+c)(b+c) = -4`, wf(scene, 0, 'right angle')]]} size={84} />
      <Chip x={960} y={680} center start={wf(scene, 0, 'factoring')} end={L2 + 400} color={VIO} size={64}>count the splits</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep hunting for square corners!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slope': Slope,
  'sol1-right': Right,
  'sol1-splits': Splits,
  'sol1-count': Count,
  'sol1-count2': Count2,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): equal-scale curve, one square corner, a big "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const O = { x: 330, y: 520, u: 18 };
  const m = (x: number, y: number): [number, number] => [O.x + O.u * x, O.y - O.u * y];
  const pts: string[] = [];
  for (let a = -5.4; a <= 5.4001; a += 0.2) {
    const [x, y] = m(2 * a, a * a);
    pts.push(`${pts.length ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const [x0, y0] = m(0, 0);
  const [xa, ya] = m(4, 4);
  const [xb, yb] = m(-4, 4);
  const u = (1 / Math.SQRT2) * 34;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Square', 'Corners', <span key="u" style={{ color: RED }}>Hiding?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <line x1={30} y1={y0} x2={630} y2={y0} stroke={GREY} strokeWidth={4} />
        <path d={pts.join(' ')} fill="none" stroke="#333" strokeWidth={6} />
        {Array.from({ length: 11 }, (_, k) => {
          const a = k - 5;
          const [x, y] = m(2 * a, a * a);
          return <circle key={a} cx={x} cy={y} r={11} fill={DOT} />;
        })}
        <line x1={x0} y1={y0} x2={xa} y2={ya} stroke={GRN} strokeWidth={10} />
        <line x1={x0} y1={y0} x2={xb} y2={yb} stroke={GRN} strokeWidth={10} />
        <circle cx={xa} cy={ya} r={16} fill={GRN} />
        <circle cx={xb} cy={yb} r={16} fill={GRN} />
        <circle cx={x0} cy={y0} r={18} fill={VIO} />
        <path d={`M${x0 + u} ${y0 - u} L${x0} ${y0 - 2 * u} L${x0 - u} ${y0 - u}`} fill="none" stroke={C.amber} strokeWidth={9} strokeLinejoin="round" />
        <text x={330} y={290} textAnchor="middle" fontSize={260} fontWeight={900} fill={VIO} fontFamily="Nunito, sans-serif">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void gc;
void vc;
