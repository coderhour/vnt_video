import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-garden-path-equal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const SAND = '#f3d398'; // path (#f2c46d at 70 % on the page background, solid so pieces never show seams)
const SAND_LIT = '#f6b13f';
const SAND_DARK = '#e0a030';
const GARDEN = '#ccede5'; // #0cc281 at 18 %

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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
const pulse = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const Lt = vc('L');
const Wt = vc('W');
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; align?: 'left' | 'right' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, align, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; sub?: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 120, lineHeight: 1, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      {sub && <div style={{ fontSize: 56, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the garden + path figure ----------
type G = { cx: number; cy: number; s: number; gw: number; gh: number; t: number };
/** Main figure (off-scale on purpose: a 2.4 : 1 garden), centred at (cx, cy). */
const MAIN = (cx: number, cy: number, s: number): G => ({ cx, cy, s, gw: 720, gh: 300, t: 70 });
const VARF = (cx: number, cy: number, s: number): G => ({ cx, cy, s, gw: 600, gh: 260, t: 44 });
const px = (g: G, X: number, Y: number): [number, number] => [g.cx + X * g.s, g.cy + Y * g.s];

type FigProps = { g: G; e?: number; litH?: number; litV?: number; dark?: number; ghost?: number; cornerOutline?: string; gardenOp?: number; gardenLit?: number; ring?: boolean };
const Fig: React.FC<FigProps> = ({ g, e = 0, litH = 0, litV = 0, dark = 0, ghost = 0, cornerOutline = RED, gardenOp = 1, gardenLit = 0, ring = true }) => {
  const { gw, gh, t, s } = g;
  const hw = gw / 2, hh = gh / 2;
  const box = (x: number, y: number, w: number, h: number, dx = 0, dy = 0): React.CSSProperties => {
    const l = Math.round(g.cx + x * s + dx * e), r = Math.round(g.cx + (x + w) * s + dx * e);
    const tp = Math.round(g.cy + y * s + dy * e), b = Math.round(g.cy + (y + h) * s + dy * e);
    return { position: 'absolute', left: l, top: tp, width: r - l, height: b - tp, boxSizing: 'border-box' };
  };
  const strips: [number, number, number, number, number, number, number][] = [
    [-hw, -hh - t, gw, t, 0, -1, litH],
    [-hw, hh, gw, t, 0, 1, litH],
    [-hw - t, -hh, t, gh, -1, 0, litV],
    [hw, -hh, t, gh, 1, 0, litV],
  ];
  const corners: [number, number, number, number][] = [[-hw - t, -hh - t, -1, -1], [hw, -hh - t, 1, -1], [-hw - t, hh, -1, 1], [hw, hh, 1, 1]];
  return (
    <>
      {ring && strips.map(([x, y, w, h, dx, dy, lit], i) => (
        <div key={i} style={{ ...box(x, y, w, h, dx, dy), background: interpolateColors(lit, [0, 1], [SAND, SAND_LIT]) }} />
      ))}
      {ring && corners.map(([x, y, dx, dy], i) => (
        <div key={i} style={{ ...box(x, y, t, t, dx, dy), background: interpolateColors(dark, [0, 1], [SAND, SAND_DARK]), opacity: 1 - 0.78 * ghost, border: ghost > 0.05 ? `4px dashed ${cornerOutline}` : cornerOutline === GRN && ghost === 0 ? 'none' : 'none' }} />
      ))}
      <div style={{ ...box(-hw, -hh, gw, gh), background: interpolateColors(gardenLit, [0, 1], [GARDEN, '#9fe0c4']), border: `${Math.max(3, Math.round(5 * s))}px solid ${GRN}`, opacity: gardenOp }} />
    </>
  );
};

/** L, W and the "2 m" arrow of the figure. Each shows from its start frame. */
const FigLabels: React.FC<{ g: G; l?: number; w?: number; m?: number; glow?: number; mtext?: string; size?: number }> = ({ g, l = INF, w = INF, m = INF, glow = INF, mtext = '2 m', size = 56 }) => {
  const f = useCurrentFrame();
  const { gw, gh, t, s } = g;
  const gl = 1 + 0.35 * pulse(f, glow, 30);
  const sh = pulse(f, glow, 30);
  const [lx, ly] = px(g, 0, gh / 2 + t / 2);
  const [wx, wy] = px(g, -gw / 2 - t / 2, 0);
  const [mx, my] = px(g, -gw * 0.1, -gh / 2 - t / 2);
  const ah = Math.max(24, t * s * 0.86);
  const lab = (x: number, y: number, ch: string, start: number) =>
    f >= start ? (
      <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${gl})`, fontSize: size, lineHeight: 1, fontWeight: 900, fontStyle: 'italic', color: VIO, opacity: ease(f, start, 8), textShadow: `0 0 ${30 * sh}px ${VIO}` }}>{ch}</div>
    ) : null;
  return (
    <>
      {lab(lx, ly, 'L', l)}
      {lab(wx, wy, 'W', w)}
      {f >= m && (
        <div style={{ opacity: ease(f, m, 10) }}>
          <svg style={{ position: 'absolute', left: mx - 20, top: my - ah / 2 - 4, overflow: 'visible' }} width={40} height={ah + 8}>
            <line x1={20} y1={4} x2={20} y2={ah + 4} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            <path d={`M10 16 L20 4 L30 16 M10 ${ah - 8} L20 ${ah + 4} L30 ${ah - 8}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: mx + 34, top: my, transform: 'translateY(-50%)', fontSize: 52, lineHeight: 1, fontWeight: 900, whiteSpace: 'nowrap' }}>{mtext}</div>
        </div>
      )}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const Q = {
  a: 'A ', b: 'rectangular garden', c: ' has ', d: 'whole-number side lengths', e: ', in meters. A path ', f2: '2 meters wide goes all the way around the outside', g: '. The ', h: 'area of the path equals the area of the garden', i: '. What is the ', j: 'smallest possible area', k: ' of the garden, in square meters?',
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x = 60, y = 150, w, sz = 48, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const o = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {Q.a}{mk(o(0), Q.b)}{Q.c}{mk(o(1), Q.d)}{Q.e}{mk(o(2), Q.f2)}{Q.g}{mk(o(3), Q.h)}{Q.i}{mk(o(4), Q.j)}{Q.k}
    </div>
  );
};
const CHOICES = ['64', '96', '120', '180', '192'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wf(scene, 0, 'as big');
  const p = pulse(f, big, 30);
  const g = MAIN(960, 470, 1 + 0.025 * p);
  return (
    <>
      <Label x={960} y={168} start={0} size={56} weight={900}><span style={{ color: GRN }}>🌱</span> Mateo's garden</Label>
      <Fig g={g} litH={p} litV={p} />
      <FigLabels g={g} l={0} w={0} m={0} />
      <Chip x={770} y={742} center start={wf(scene, 0, 'path', 0)} color={AMB} size={52}>path</Chip>
      <Chip x={960} y={742} center start={big} color={C.ink} size={56}>=</Chip>
      <Chip x={1170} y={742} center start={wf(scene, 0, 'his garden')} color={GRN} size={52}>garden</Chip>
      <Chip x={960} y={470} center start={wf(scene, 0, 'how small')} color={VIO} size={92}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = MAIN(960 - 460 * k, 470 - 70 * k, 1 - 0.3 * k);
  const pulses = [wf(scene, 4, 'sixty four'), wf(scene, 4, 'ninety six'), wf(scene, 4, 'one hundred twenty'), wf(scene, 4, 'one hundred eighty'), wf(scene, 4, 'one hundred ninety two')];
  const m = [wf(scene, 1, 'rectangular garden'), wf(scene, 1, 'whole number'), wf(scene, 2, 'two meters wide'), wf(scene, 3, "path's area equals"), wf(scene, 3, 'smallest possible')];
  return (
    <>
      <Fig g={g} />
      <FigLabels g={g} l={0} w={0} m={0} />
      <QCard x={860} y={150} w={1000} m={m} start={0} />
      <ChoiceRow x={300} y={700} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = MAIN(500, 450, 0.7);
  const lw = wf(scene, 0, 'l by w');
  const panel = (y: number, h: number, start: number, color: string, children: React.ReactNode) => (
    <Win from={start}>
      <div style={{ position: 'absolute', left: 900, top: y, width: 960, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 26, padding: '14px 32px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, display: 'flex', alignItems: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </Win>
  );
  return (
    <>
      <Fig g={g} />
      <FigLabels g={g} l={0} w={0} m={0} glow={lw} />
      <Label x={900} y={160} start={0} center={false} size={56} weight={900} color={GRN}>What we know</Label>
      {panel(250, 130, wf(scene, 0, 'l by w'), VIO, <span>Garden: <V>L</V> × <V>W</V>, whole numbers</span>)}
      {panel(410, 130, wf(scene, 0, 'ring of path'), AMB, <span>Path: a 2 m ring</span>)}
      {panel(600, 210, wf(scene, 1, 'our goal'), GRN, <span>Goal: path area = garden area, then the smallest <V>L</V> × <V>W</V></span>)}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={160} />
    <ChoiceRow x={60} y={690} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: strips and corners ----------
const Path1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = 26 * ease(f, wf(scene, 0, 'cut the path'), 20);
  const lt = wf(scene, 0, 'two long strips');
  const lv = wf(scene, 1, 'two more');
  const dk = wf(scene, 1, 'four corner squares');
  const g: G = { cx: 960, cy: 330, s: 0.8, gw: 720, gh: 300, t: 70 };
  const S = g.s, hw = g.gw / 2, hh = g.gh / 2, t = g.t;
  const c = (X: number, Y: number, dx: number, dy: number): [number, number] => [g.cx + X * S + dx * e, g.cy + Y * S + dy * e];
  const [tx, ty] = c(0, -hh - t / 2, 0, -1);
  const [bx, by] = c(0, hh + t / 2, 0, 1);
  const [lx, lyy] = c(-hw - t, 0, -1, 0);
  const [rx] = c(hw + t, 0, 1, 0);
  const cl = c(-hw - t, -hh - t / 2, -1, -1);
  const cr = c(hw + t, -hh - t / 2, 1, -1);
  const bl = c(-hw - t, hh + t / 2, -1, 1);
  const br = c(hw + t, hh + t / 2, 1, 1);
  const L4 = at(scene, 3);
  const [t1, t2, t3] = sq(scene, 3, 'four four sixteen', 'equals');
  const [s1, s2, s3] = sq(scene, 2, 'four four sixteen', "path's area");
  const tl = wf(scene, 0, 'l by two');
  const tw = wf(scene, 1, 'w by two');
  const tc = wf(scene, 1, 'two by two');
  const sz = 48;
  const lab = (x: number, y: number, start: number, node: React.ReactNode, align: 'center' | 'right' | 'left' = 'center') => (
    <Label x={align === 'center' ? x : align === 'right' ? x - 300 : x} y={y - 24} start={start} w={align === 'center' ? undefined : 300} center={align === 'center'} align={align} size={sz} weight={900}>{node}</Label>
  );
  return (
    <>
      <Fig g={g} e={e} litH={ease(f, lt, 12)} litV={ease(f, lv, 12)} dark={ease(f, dk, 14)} gardenLit={0.3 * pulse(f, wf(scene, 3, 'set it equal'), 30)} />
      {lab(tx, ty, tl, <span><V>L</V> × 2</span>)}
      {lab(bx, by, tl, <span><V>L</V> × 2</span>)}
      {lab(lx - 16, lyy, tw, <span><V>W</V> × 2</span>, 'right')}
      {lab(rx + 16, lyy, tw, <span><V>W</V> × 2</span>, 'left')}
      {lab(cl[0] - 12, cl[1], tc, '2 × 2', 'right')}
      {lab(cr[0] + 12, cr[1], tc, '2 × 2', 'left')}
      {lab(bl[0] - 12, bl[1], tc, '2 × 2', 'right')}
      {lab(br[0] + 12, br[1], tc, '2 × 2', 'left')}
      <Eq x={160} y={585} start={wf(scene, 2, "path's area")} end={L4} tex={T`\text{path} = 2\cdot(2${Lt}) + 2\cdot(2${Wt}) + 4\cdot(2\cdot 2)`} />
      <EqSplit x={160} y={672} parts={[[W('path ='), s1 - 4], [T`4${Lt}`, s1], [T`+\;4${Wt}`, s2], [T`+\;16`, s3]]} />
      <EqSplit x={160} y={760} parts={[[T`${Lt}\times ${Wt}\; =`, wf(scene, 3, 'l times w')], [T`4${Lt}`, t1], [T`+\;4${Wt}`, t2], [T`+\;16`, t3]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the table ----------
const COL = { w: 140, eq: 400, len: 1600, area: 1700, nt: 1240 };
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ry = (k: number) => 375 + k * 72;
  const hdr = (x: number, text: React.ReactNode) => <div style={{ position: 'absolute', left: x, top: 212, fontSize: 48, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>{text}</div>;
  const fade = (start: number, node: React.ReactNode, op = 1) => <div style={{ opacity: ease(f, start, 8) * op }}>{node}</div>;
  const cell = (x: number, y: number, start: number, tex: string, color = C.ink, size = 56, op = 1) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * op, transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}><Tex tex={tex} size={size} color={color} /></div>
  );
  const note = (x: number, y: number, start: number, text: string, color: string) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color, opacity: ease(f, start, 8) }}>{text}</div>
  );
  const spark = wf(scene, 4, 'is twelve', 1);
  const sp = pulse(f, spark, 36);
  void fade;
  return (
    <>
      <Eq x={960} y={118} center start={0} tex={T`${Lt}\times ${Wt} = 4${Lt} + 4${Wt} + 16`} size={60} />
      {hdr(COL.w, <span>width <V>W</V></span>)}
      {hdr(COL.eq, 'equation')}
      {hdr(COL.len, <span>length <V>L</V></span>)}
      {hdr(COL.nt, <span>4<V>W</V> + 16</span>)}
      {/* L1: W <= 4 fails */}
      <Win from={wf(scene, 0, 'four or less')}>
        <div style={{ position: 'absolute', left: 120, top: 282, width: 1680, height: 80, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 24 }} />
        <div style={{ position: 'absolute', left: 150, top: 290, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex={T`${Wt}\le 4:\;\; 4${Lt} \ge ${Lt}\times ${Wt}`} size={56} />
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 48 }}>fails</span>
          <span style={{ fontSize: 48, color: C.muted }}>path too big</span>
        </div>
      </Win>
      {/* L2: width 5 */}
      {cell(COL.w + 30, ry(0), wf(scene, 1, 'width five'), '5')}
      {cell(COL.eq, ry(0), wf(scene, 1, 'five l'), T`5${Lt} = 4${Lt} + 36`)}
      {note(COL.nt, ry(0) + 4, wf(scene, 1, 'five l'), '4·5 + 16 = 36', C.muted)}
      {cell(COL.len + 30, ry(0), wf(scene, 1, 'length is thirty six', 3), '36', OK)}
      {/* L3: width 6 */}
      {cell(COL.w + 30, ry(1), wf(scene, 2, 'width six'), '6')}
      {cell(COL.eq, ry(1), wf(scene, 2, 'six l'), T`6${Lt} = 4${Lt} + 40`)}
      {note(COL.nt, ry(1) + 4, wf(scene, 2, 'six l'), '4·6 + 16 = 40', C.muted)}
      {cell(COL.eq + 420, ry(1), wf(scene, 2, 'two l'), T`\Rightarrow\; 2${Lt} = 40`)}
      {cell(COL.len + 30, ry(1), wf(scene, 2, 'length is twenty', 2), '20', OK)}
      {/* L4: width 7 */}
      {cell(COL.w + 30, ry(2), wf(scene, 3, 'width seven'), '7')}
      {cell(COL.eq, ry(2), wf(scene, 3, 'three l'), T`7${Lt} = 4${Lt} + 44`)}
      {note(COL.nt, ry(2) + 4, wf(scene, 3, 'three l'), '4·7 + 16 = 44', C.muted)}
      {cell(COL.eq + 420, ry(2), wf(scene, 3, 'three l'), T`\Rightarrow\; 3${Lt} = 44`)}
      {note(COL.len + 30, ry(2) + 4, wf(scene, 3, 'forty four', 0, 0, 1), '✗ 44 ÷ 3', RED)}
      {/* L5: width 8 */}
      {cell(COL.w + 30, ry(3), wf(scene, 4, 'width eight'), '8')}
      {cell(COL.eq, ry(3), wf(scene, 4, 'four l'), T`8${Lt} = 4${Lt} + 48`)}
      {note(COL.nt, ry(3) + 4, wf(scene, 4, 'four l'), '4·8 + 16 = 48', C.muted)}
      {cell(COL.eq + 420, ry(3), wf(scene, 4, 'four l'), T`\Rightarrow\; 4${Lt} = 48`)}
      {f >= spark && <div style={{ position: 'absolute', left: COL.len - 20, top: ry(3) - 8, width: 200, height: 84, borderRadius: 48, border: `6px solid ${OK}`, background: `rgba(33,196,93,${0.15 + 0.25 * sp})`, transform: `scale(${1 + 0.08 * sp})` }} />}
      {cell(COL.len + 30, ry(3), spark, '12', OK)}
      {/* L6: nine, ten, eleven */}
      <Win from={wf(scene, 5, 'nine ten eleven')}>
        <div style={{ position: 'absolute', left: COL.w, top: ry(4), opacity: 0.55, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}><Tex tex={T`9,\;10,\;11`} size={56} /></div>
        <div style={{ position: 'absolute', left: COL.eq + 40, top: ry(4) + 4, opacity: 0.55, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>no whole length</div>
        <div style={{ position: 'absolute', left: COL.len + 30, top: ry(4) + 4, opacity: 0.7, fontSize: 56, fontWeight: 900, color: RED }}>✗</div>
      </Win>
      <Win from={wf(scene, 5, 'from twelve on')}>
        <div style={{ position: 'absolute', left: 140, top: ry(5) + 6, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, fontSize: 50, fontWeight: 800, color: VIO, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '4px 30px' }}>
          <Tex tex={T`${Wt}\ge 12:`} size={56} /> the same gardens, turned sideways
        </div>
      </Win>
    </>
  );
};

// ---------- solution 1: the three gardens ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const L3 = at(scene, 2);
  const cards: [string, number, number | null][] = [
    [T`5\times 36`, wf(scene, 0, 'five by thirty six'), wf(scene, 1, 'one hundred eighty')],
    [T`6\times 20`, wf(scene, 0, 'six by twenty'), wf(scene, 1, 'one hundred twenty')],
    [T`8\times 12`, wf(scene, 0, 'eight by twelve'), wf(scene, 3, 'ninety six')],
  ];
  const areas = ['180', '120', '96'];
  const grow = ease(f, L3, 16);
  return (
    <>
      {cards.map(([tex, s, a], i) => {
        const x = 110 + i * 600;
        const star = i === 2;
        const sc = star ? 1 + 0.06 * grow : 1;
        return f >= s ? (
          <div key={i} style={{ position: 'absolute', left: x, top: 170, width: 560, height: 260, boxSizing: 'border-box', background: '#fff', border: `6px solid ${star && f >= L3 ? OK : '#cfd4e2'}`, borderRadius: 30, boxShadow: star && f >= L3 ? '0 8px 30px rgba(33,196,93,0.3)' : '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc * pop(f, s)})`, opacity: ease(f, s, 6) }}>
            <Tex tex={tex} size={84} />
            <div style={{ height: 96, display: 'flex', alignItems: 'center', fontSize: 76, fontWeight: 900, color: star ? OK : C.ink, opacity: a !== null ? ease(f, a, 8) : 0 }}>= {areas[i]}</div>
          </div>
        ) : null;
      })}
      <Chip x={110 + 2 * 600 + 280} y={118} center start={L3 + 6} color={AMB} size={48}>smallest?</Chip>
      <ChoiceRow x={300} y={500} start={wf(scene, 3, 'ninety six', 0, 8)} greenAt={wf(scene, 3, 'choice b')} />
      <Confetti x={960} y={640} start={end} seed={7} />
      <Badge x={960} y={700} value="96" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: fold the path inside ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GX = 120, GY = 250, GW = 720, GH = 300, BW = 110;
  const band = wf(scene, 0, 'inside the garden');
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const lit = ease(f, L4 - 2, 14);
  const flash = Math.max(pulse(f, wf(scene, 1, 'counts twice'), 16), pulse(f, wf(scene, 1, 'counts twice', 0, 18), 16));
  const [b1, b2, b3, b4] = sq(scene, 1, 'band four four sixteen', 'that');
  const R = 920;
  const chipsX = [900, 1220, 1540];
  const pairs: [string, string, number, number][] = [
    [T`1\times 32`, T`5\times 36`, wf(scene, 4, 'one times'), wf(scene, 5, 'five by thirty six')],
    [T`2\times 16`, T`6\times 20`, wf(scene, 4, 'two times sixteen'), wf(scene, 5, 'six by twenty')],
    [T`4\times 8`, T`8\times 12`, wf(scene, 4, 'four times eight'), wf(scene, 5, 'eight by twelve')],
  ];
  const [p1, p2, p3] = sq(scene, 2, 'path same sixteen', 'the');
  return (
    <>
      <div style={{ position: 'absolute', left: GX, top: GY, width: GW, height: GH, boxSizing: 'border-box', background: GARDEN, border: `5px solid ${GRN}` }} />
      {/* the band */}
      {f >= band && (
        <>
          <div style={{ position: 'absolute', left: GX, top: GY + GH - BW * ease(f, band, 14), width: GW, height: BW * ease(f, band, 14), background: 'rgba(123,97,255,0.28)' }} />
          <div style={{ position: 'absolute', left: GX, top: GY, width: BW * ease(f, band + 6, 14), height: GH, background: 'rgba(123,97,255,0.28)' }} />
        </>
      )}
      {f >= band && flash > 0.02 && <div style={{ position: 'absolute', left: GX - 4, top: GY + GH - BW - 4, width: BW + 8, height: BW + 8, boxSizing: 'border-box', border: `8px solid ${AMB}`, background: `rgba(245,159,10,${0.35 * flash})`, opacity: flash }} />}
      <Label x={GX + GW / 2} y={GY + GH - BW / 2 - 28} start={band + 14} size={56} color={VIO} weight={900}>4</Label>
      <Label x={GX + BW / 2} y={GY + 100} start={band + 20} size={56} color={VIO} weight={900}>4</Label>
      {/* green leftover */}
      {f >= L4 - 2 && <div style={{ position: 'absolute', left: GX + BW, top: GY, width: GW - BW, height: GH - BW, boxSizing: 'border-box', background: `rgba(33,196,93,${0.35 * lit})`, border: `${6 * lit}px solid ${OK}`, boxShadow: `0 0 ${24 * pulse(f, L4, 30)}px ${OK}` }} />}
      <Label x={GX + GW / 2} y={GY + GH + 20 + 24 - 24} start={0} size={56} weight={900} color={VIO}><i>L</i></Label>
      <Label x={66} y={GY + GH / 2 - 28} start={0} size={56} weight={900} color={VIO}><i>W</i></Label>
      <Label x={GX + BW + (GW - BW) / 2} y={GY + 12} start={wf(scene, 3, 'l minus four')} size={52} weight={900} color={OK}><Tex tex={T`${Lt} - 4`} size={52} color={OK} /></Label>
      <Label x={GX + BW + 130} y={GY + 100} start={wf(scene, 3, 'w minus four')} size={52} weight={900} color={OK}><Tex tex={T`${Wt} - 4`} size={52} color={OK} /></Label>
      <Label x={GX + BW + (GW - BW) * 0.62} y={GY + 84} start={wf(scene, 3, 'thirty two')} size={84} weight={900} color={OK}>32</Label>
      {/* L2-L3 rows */}
      <Win from={0} to={L4}>
        <EqSplit x={R} y={250} parts={[[W('band ='), b1], [T`4${Lt}`, b2], [T`+\;4${Wt}`, b3], [T`-\;16`, b4]]} />
        <EqSplit x={R} y={350} color="#b9791a" parts={[[W('path ='), p1], [T`4${Lt}+4${Wt}`, p2], [T`+\;16`, p3]]} />
        <EqSplit x={R} y={450} parts={[[W('garden = path = band +'), wf(scene, 2, 'so the garden')], [T`32`, wf(scene, 2, 'thirty two')]]} lastColor={OK} />
        <Label x={1490} y={535} start={wf(scene, 2, 'thirty two', 0, 6)} size={48} color={AMB} weight={900}>16 + 16</Label>
      </Win>
      {/* L4 */}
      <EqSplit x={R} y={250} parts={[[T`(${Lt} - 4)\times(${Wt} - 4)`, wf(scene, 3, 'l minus four')], [T`=\;32`, wf(scene, 3, 'thirty two')]]} lastColor={OK} end={INF} />
      {/* L5-L6: factor pairs */}
      {pairs.map(([a, b, s5, s6], i) => {
        const x = chipsX[i];
        if (f < s5) return null;
        const swapped = f >= s6;
        const pp = pop(f, s5);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: 380, transform: `scale(${Math.min(1.1, pp)})`, transformOrigin: '0 50%', opacity: ease(f, s5, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: `4px solid ${swapped ? OK : VIO}`, borderRadius: 999, padding: '4px 20px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
              <Tex tex={swapped ? b : a} size={54} color={swapped ? OK : C.ink} />
              {swapped && <span style={{ color: OK }}>✓</span>}
            </div>
            <Label x={x + 20} y={480} center={false} start={wf(scene, 4, 'add four')} end={s6} size={48} color={VIO} weight={900}>+4  +4</Label>
          </div>
        );
      })}
      {/* L7 */}
      <Win from={at(scene, 6)}>
        <div style={{ position: 'absolute', left: 120, top: 650, width: 1680, height: 190, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 30, padding: '14px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div><span style={{ color: GRN }}>When to use it:</span> a ring or band wraps a rectangle</div>
          <div>Fold it inside, then list the factor pairs</div>
        </div>
      </Win>
      <Win from={wf(scene, 5, 'five by thirty six') - 1} to={L6 + 0}><div /></Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const chipDefs: [string, string, number, number, number][] = [
    ['A', '64', wf(scene, 0, 'sixty four'), L(0), L(2)],
    ['C', '120', wf(scene, 2, 'one hundred twenty'), L(2), L(3)],
    ['D', '180', wf(scene, 3, 'one hundred eighty'), L(3), L(4)],
    ['E', '192', wf(scene, 4, 'one hundred ninety two'), L(4), L(6)],
  ];
  const strikeAt = [wf(scene, 1, 'path too', 1, 12), lineEnd(scene, 2), lineEnd(scene, 3), lineEnd(scene, 5)];
  const xs = [120, 520, 920, 1320];
  const gA = { cx: 500, cy: 560, s: 0.75, gw: 720, gh: 300, t: 70 } as G;
  const ghost = ease(f, wf(scene, 0, 'forgot'), 14) * (1 - ease(f, wf(scene, 1, 'corners are'), 12));
  const back = ease(f, wf(scene, 1, 'corners are'), 12);
  const gE: G = { cx: 520, cy: 560, s: 1, gw: 432, gh: 288, t: 72 };
  const [e1, e2] = sq(scene, 4, 'twelve sixteen', 'the outside');
  const [x1, x2] = sq(scene, 5, 'equal promised');
  void x1; void x2;
  return (
    <>
      {chipDefs.map(([ltr, val, s, a, b], i) => {
        if (f < s) return null;
        const act = f >= a && f < b;
        const p = pop(f, s);
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i], top: 150, width: 300, height: 82, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, p)})`, opacity: (act ? 1 : 0.4) * ease(f, s, 6), background: '#fff', border: `5px solid ${RED}`, borderRadius: 20, fontSize: 52, fontWeight: 900, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <span style={{ color: C.muted }}>{ltr}</span>{val}
          </div>
        );
      })}
      {strikeAt.map((s, i) => <Strike key={i} x={xs[i] + 10} y={188} w={280} start={s} />)}
      {/* A */}
      <Win from={0} to={L(2)}>
        <Fig g={gA} ghost={ghost} cornerOutline={back > 0.5 ? GRN : RED} />
        {back > 0 && (
          <>
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => {
              const [cx2, cy2] = px(gA, dx * (gA.gw / 2 + gA.t / 2), dy * (gA.gh / 2 + gA.t / 2));
              const w = gA.t * gA.s;
              return <div key={i} style={{ position: 'absolute', left: cx2 - w / 2, top: cy2 - w / 2, width: w, height: w, boxSizing: 'border-box', border: `5px solid ${OK}`, opacity: back }} />;
            })}
          </>
        )}
        <EqSplit x={920} y={310} parts={[[T`4${Lt}+4${Wt} = ${Lt}\times ${Wt}`, wf(scene, 1, 'then four l')]]} color={RED} size={60} />
        <Label x={920} y={405} center={false} start={wf(scene, 0, 'forgot', 0, 10)} size={48} color={RED} weight={900}>no corners</Label>
        <EqSplit x={920} y={510} parts={[[T`4\cdot 8 + 4\cdot 8 = 64 `, wf(scene, 1, 'eight by eight', 0, -4)], [T`= 8\times 8`, wf(scene, 1, 'eight by eight', 1, 4)]]} size={58} />
        <Label x={920} y={620} center={false} start={wf(scene, 1, 'corners are')} size={52} color={OK} weight={900}>corners are path too!</Label>
      </Win>
      {/* C */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={700} y={300} parts={[[T`5\to 36`, wf(scene, 2, 'stopped at')]]} />
        <EqSplit x={700} y={390} parts={[[T`6\to 20`, wf(scene, 2, 'six by twenty')]]} />
        <div style={{ position: 'absolute', left: 600, top: 490, width: 720, height: 84, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 18, background: 'rgba(239,67,67,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, wf(scene, 2, 'stopped at'), 10) }}>stopped here</div>
        <EqSplit x={960} y={650} center parts={[[T`6\times 20`, wf(scene, 2, 'six by twenty')], [T`= 120`, wf(scene, 2, 'six by twenty', 0, 14)]]} size={78} />
      </Win>
      {/* D */}
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={960} y={400} center parts={[[T`5\times 36`, wf(scene, 3, 'five by thirty six')], [T`= 180`, wf(scene, 3, 'five by thirty six', 0, 14)]]} size={92} />
        <Chip x={960} y={600} center soft start={wf(scene, 3, 'first isn\'t')} color={RED} size={54}>first found ≠ smallest</Chip>
      </Win>
      {/* E */}
      <Win from={L(4)}>
        <Fig g={gE} gardenOp={1 - ease(f, wf(scene, 5, 'garden away'), 14)} />
        <div style={{ position: 'absolute', left: gE.cx - gE.gw / 2 - gE.t, top: gE.cy - gE.gh / 2 - gE.t, width: gE.gw + 2 * gE.t, height: gE.gh + 2 * gE.t, boxSizing: 'border-box', border: `5px dashed ${C.ink}`, opacity: ease(f, e1, 10) }} />
        <Label x={gE.cx} y={gE.cy - gE.gh / 2 - gE.t - 66} start={e2} size={52} weight={900}>16</Label>
        <Label x={gE.cx + gE.gw / 2 + gE.t + 56} y={gE.cy - 26} start={e1} size={52} weight={900}>12</Label>
        <Win from={0} to={L(5)}>
          <EqSplit x={960} y={400} parts={[[T`12\times 16`, e1], [T`= 192`, e2 + 6]]} size={78} />
          <Chip x={960} y={560} soft start={wf(scene, 4, 'garden and path')} color={AMB} size={52}>garden + path</Chip>
        </Win>
        <Win from={L(5)}>
          <EqSplit x={960} y={400} parts={[[T`192 - 96`, wf(scene, 5, 'garden away')], [T`= 96`, wf(scene, 5, 'ninety six')]]} lastColor={OK} size={78} />
          <Chip x={960} y={560} start={wf(scene, 5, 'equal')} color={OK} size={54}>path = garden ✓</Chip>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = VARF(960, 500, 1);
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig g={g} />
      <FigLabels g={g} l={wf(scene, 0, 'garden puzzle')} w={wf(scene, 0, 'garden puzzle')} m={wf(scene, 0, 'one meter')} mtext="1 m" />
      <Win from={wf(scene, 1, 'path\'s area')}>
        <div style={{ position: 'absolute', left: 960, top: 722, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 999, padding: '10px 44px', fontSize: 52, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          path area = garden area. Smallest area?
        </div>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = VARF(430, 470, 0.78);
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={52}>Your turn!</Chip>
      <Fig g={g} />
      <FigLabels g={g} l={0} w={0} m={0} mtext="1 m" />
      <div style={{ position: 'absolute', left: 760, top: 300, width: 580, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
        The path is 1 m wide. Path area = garden area. What is the smallest garden area?
      </div>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const g = VARF(480, 400, 0.7);
  const R = 920;
  const [a1, a2, a3] = sq(scene, 0, 'two two four', 'path is');
  const fl = pulse(f, wf(scene, 0, 'corner squares'), 30);
  const chips: [string, number, number, number][] = [
    [T`1\times 8`, wf(scene, 2, 'one times eight'), 600, R],
    [T`2\times 4`, wf(scene, 2, 'two times four'), 600, R + 500],
    [T`3\times 10`, wf(scene, 2, 'three by ten'), 750, R],
    [T`4\times 6`, wf(scene, 2, 'four by six'), 750, R + 500],
  ];
  const areaTex: (string | null)[] = [null, null, T`=\;30`, T`=\;24`];
  const areaAt = [0, 0, wf(scene, 3, 'is thirty'), end - 10];
  const bandAt = wf(scene, 1, 'a band');
  const bw = 2 * g.t * g.s * ease(f, bandAt, 14);
  const gl0 = g.cx - (g.gw * g.s) / 2, gt0 = g.cy - (g.gh * g.s) / 2, gw0 = g.gw * g.s, gh0 = g.gh * g.s;
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const glow = pulse(f, wf(scene, 3, 'closer pair'), 40);
  return (
    <>
      <Fig g={g} dark={fl} />
      {f >= bandAt && (
        <>
          <div style={{ position: 'absolute', left: gl0, top: gt0 + gh0 - bw, width: gw0, height: bw, background: 'rgba(123,97,255,0.28)' }} />
          <div style={{ position: 'absolute', left: gl0, top: gt0, width: bw, height: gh0, background: 'rgba(123,97,255,0.28)' }} />
        </>
      )}
      <EqSplit x={R} y={230} parts={[[W('path ='), a1 - 4], [T`2${Lt}`, a1], [T`+\;2${Wt}`, a2], [T`+\;4`, a3]]} />
      <EqSplit x={R} y={315} parts={[[W('band ='), wf(scene, 1, 'a band')], [T`2${Lt}+2${Wt}-4`, wf(scene, 1, 'two meters wide')]]} />
      <EqSplit x={R} y={395} parts={[[W('garden = band +'), wf(scene, 1, 'leftover')], [T`8`, wf(scene, 1, 'area eight', 1)], [<span style={{ color: AMB, fontSize: 48 }}>(4 + 4)</span>, wf(scene, 1, 'area eight', 1)]]} lastColor={OK} />
      <EqSplit x={R} y={475} parts={[[T`(${Lt}-2)\times(${Wt}-2)`, wf(scene, 1, 'leftover')], [T`=\;8`, wf(scene, 1, 'area eight', 1)]]} lastColor={OK} />
      {chips.map(([tex, s, y, x], i) => (
        f >= s ? (
          <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, s)) * (i === 3 ? 1 + 0.08 * glow : 1)})`, transformOrigin: '0 50%', opacity: ease(f, s, 6), whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${i === 3 && f >= L4 ? OK : i < 2 ? VIO : GRN}`, borderRadius: 999, padding: '4px 30px', boxShadow: i === 3 ? `0 0 ${26 * glow}px ${OK}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
            <Tex tex={tex} size={58} />
            {areaTex[i] && f >= areaAt[i] && <span style={{ opacity: ease(f, areaAt[i], 8), display: 'inline-block', marginLeft: 8 }}><Tex tex={areaTex[i] as string} size={58} color={i === 3 ? OK : C.ink} /></span>}
          </div>
        ) : null
      ))}
      <Label x={R} y={690} center={false} start={wf(scene, 2, 'add two')} size={48} color={VIO} weight={900}>add 2 to each</Label>
      <Label x={R + 500} y={690} center={false} start={wf(scene, 3, 'closer pair')} size={48} color={OK} weight={900}>closer pair</Label>
      <Confetti x={480} y={700} start={end} seed={11} />
      <Badge x={480} y={730} value="24" sub="m²" start={end} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'a ring of path')} end={L2} size={72} weight={900}>Ring around a rectangle</Label>
      <Chip x={960} y={380} center start={wf(scene, 0, 'strips and corners')} end={L2} color={AMB} size={64}>strips + corners</Chip>
      <Label x={960} y={230} start={wf(scene, 1, 'fold it inside')} end={L3 + 400} size={72} weight={900} color={GRN}>Fold it inside</Label>
      <Label x={960} y={340} start={wf(scene, 1, 'factor the leftover')} end={L3 + 400} size={60} weight={800}>factor the leftover rectangle</Label>
      <Chip x={960} y={480} center start={wf(scene, 1, 'test every')} end={L3 + 400} color={VIO} soft size={62}>test every factor pair</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy gardening!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-path': Path1,
  'sol1-table': Table,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale garden + path ring with an "=" badge. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { cx: 330, cy: 250, s: 0.7, gw: 720, gh: 300, t: 70 };
  const [bx, by] = px(g, g.gw / 2 + g.t / 2, 0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How', <span key="u" style={{ color: RED }}>Small?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <Fig g={g} />
        <div style={{ position: 'absolute', left: bx - 40, top: by - 40, width: 80, height: 80, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 70, fontWeight: 900, lineHeight: '74px', textAlign: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.3)' }}>=</div>
        <div style={{ position: 'absolute', left: g.cx, top: g.cy + g.gh * g.s * 0.5 + g.t * g.s * 0.5 - 30, fontSize: 56, lineHeight: 1, fontWeight: 900, fontStyle: 'italic', color: VIO, transform: 'translate(-50%, 0)' }}>L</div>
        <div style={{ position: 'absolute', left: g.cx - 290, top: 28, fontSize: 52, lineHeight: 1, fontWeight: 900, whiteSpace: 'nowrap' }}>↕ 2 m</div>
        <div style={{ position: 'absolute', left: 30, top: 470, display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900 }}>
          <span style={{ background: SAND_LIT, borderRadius: 18, width: 150, height: 80 }} />
          <span>=</span>
          <span style={{ background: '#9fe0c4', borderRadius: 18, width: 150, height: 80 }} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void Audio;
