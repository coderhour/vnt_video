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

export const SLUG = '2026-12-15-two-circles-most-area';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const GRN_SOFT = 'rgba(12, 194, 129, 0.2)';
const VIO_SOFT = 'rgba(123, 97, 255, 0.2)';
const AMB = C.amber;
const RED = C.red;
const SQ3 = Math.sqrt(3);
const K = 5 - 2 * SQ3; // x + y for every touching pair in the 3 x 2 box
const MID = 0.85;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const normCache: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!normCache[key]) {
    const raw = (WORDS as unknown as Words)[key];
    normCache[key] = raw.flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p): [string, number] => [p, fr]));
  }
  return normCache[key];
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (from words.json); `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

/** Piecewise eased keyframes. */
const kf = (f: number, fr: number[], v: number[]) => interpolate(f, fr, v, { ...clamp, easing: Easing.inOut(Easing.cubic) });
const pulse = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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

/** A box drawn around a KaTeX row (boxed result). */
const Boxed: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string }> = ({ x, y, w, h = 92, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 18, top: y - 12, width: w + 36, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the figure ----------
type G = { ox: number; oy: number; u: number };
const INTRO_G: G = { ox: 615, oy: 700, u: 230 };
const HOME_G: G = { ox: 1480, oy: 690, u: 100 };
const SOL_G: G = { ox: 150, oy: 745, u: 200 };
const TRY_G: G = { ox: 1010, oy: 770, u: 80 };
const VAR_G: G = { ox: 260, oy: 770, u: 50 };
const lerpG = (a: G, b: G, t: number): G => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u + (b.u - a.u) * t });

type Ov = { X: (m: number) => number; Y: (m: number) => number; S: (m: number) => number };
const Halo: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, anchor = 'middle', opacity = 1, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={opacity} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);

type Hl = Partial<Record<'ab' | 'ad' | 'cb' | 'cd', string>>;
/** The rectangle with its two touching circles. Maths coords: A at the origin, x right, y up. */
const Fig: React.FC<{
  g: G; w?: number; h?: number; x: number; y?: number; labels?: boolean; labW?: string; labH?: string; p3?: number; p2?: number; hl?: Hl; hlOp?: number;
  dot?: boolean; noCircles?: boolean; vioOp?: number; opacity?: number; bg?: (o: Ov) => React.ReactNode; fg?: (o: Ov) => React.ReactNode;
}> = ({ g, w = 3, h = 2, x, y, labels = true, labW = '3', labH = '2', p3 = 0, p2 = 0, hl = {}, hlOp = 1, dot = false, noCircles = false, vioOp = 1, opacity = 1, bg, fg }) => {
  const f = useCurrentFrame();
  const yy = y ?? K - x;
  const o: Ov = { X: (m) => g.ox + g.u * m, Y: (m) => g.oy - g.u * m, S: (m) => g.u * m };
  const a = [x, x];
  const c = [w - yy, h - yy];
  const dd = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const tx = a[0] + ((c[0] - a[0]) * x) / (x + yy);
  const ty = a[1] + ((c[1] - a[1]) * x) / (x + yy);
  void dd;
  const side = (k: 'ab' | 'ad' | 'cb' | 'cd') => {
    const col = hl[k];
    if (!col) return null;
    const pts = { ab: [0, 0, w, 0], ad: [0, 0, 0, h], cb: [w, 0, w, h], cd: [w, h, 0, h] }[k];
    return <line x1={o.X(pts[0])} y1={o.Y(pts[1])} x2={o.X(pts[2])} y2={o.Y(pts[3])} stroke={col} strokeWidth={16} strokeLinecap="round" opacity={hlOp} />;
  };
  const dotR = 11 + (dot ? 9 * Math.abs(Math.sin(f / 7)) : 0);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <rect x={o.X(0)} y={o.Y(h)} width={o.S(w)} height={o.S(h)} fill="#fff" stroke={C.ink} strokeWidth={6} />
      {bg?.(o)}
      {!noCircles && (
        <>
          <circle cx={o.X(a[0])} cy={o.Y(a[1])} r={o.S(x)} fill={GRN_SOFT} stroke={GRN} strokeWidth={7} />
          <circle cx={o.X(c[0])} cy={o.Y(c[1])} r={o.S(yy)} fill={VIO_SOFT} stroke={VIO} strokeWidth={7} opacity={vioOp} />
          {dot && <circle cx={o.X(tx)} cy={o.Y(ty)} r={dotR} fill={C.ink} opacity={0.9} />}
        </>
      )}
      {side('ab')}{side('ad')}{side('cb')}{side('cd')}
      {fg?.(o)}
      {labels && (
        <>
          <Halo x={o.X(0) - 12} y={o.Y(0) + 54} anchor="end">A</Halo>
          <Halo x={o.X(w) + 12} y={o.Y(0) + 54} anchor="start">B</Halo>
          <Halo x={o.X(w) + 12} y={o.Y(h) - 14} anchor="start">C</Halo>
          <Halo x={o.X(0) - 12} y={o.Y(h) - 14} anchor="end">D</Halo>
          <Halo x={o.X(w / 2)} y={o.Y(0) + 62} size={52 * (1 + 0.3 * p3)} color={p3 > 0.05 ? VIO : C.ink}>{labW}</Halo>
          <Halo x={o.X(w) + 36} y={o.Y(h / 2) + 18} size={52 * (1 + 0.3 * p2)} color={p2 > 0.05 ? VIO : C.ink} anchor="start">{labH}</Halo>
        </>
      )}
    </svg>
  );
};

// ---------- question card and the five value chips (no letters: A, B, C, D are the rectangle's corners) ----------
const CH = [
  T`\dfrac{(29-16\sqrt{3})\pi}{2}`,
  T`\dfrac{(37-20\sqrt{3})\pi}{2}`,
  T`(29-16\sqrt{3})\pi`,
  T`\dfrac{(53-28\sqrt{3})\pi}{2}`,
  T`(37-20\sqrt{3})\pi`,
];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const OL = (s: string) => <Tex tex={T`\overline{${s}}`} size={48} />;
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m4?: number; start?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Rectangle <i>ABCD</i> has {mk(m1, <>AB = 3</>)} and {mk(m2, <>BC = 2</>)}. Two circles lie inside the rectangle. One touches sides {OL('AB')} and {OL('AD')}, the other touches sides {OL('CB')} and {OL('CD')}, and the two circles touch each other. What is the {mk(m4, 'largest possible total area')} of the two circles?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; rows: number[][]; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({
  x, y, size, rows, pulses = [], greenAt = INF, start = 0, end = INF, gap = 24,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {rows.map((r, ri) => (
        <div key={ri} style={{ display: 'flex', gap: 24 }}>
          {r.map((i) => {
            const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
            const green = i === 2 && f >= greenAt;
            const gp = green ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 16)) : 1;
            return (
              <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * gp})` }}>
                <Tex tex={CH[i]} size={size} color={green ? '#fff' : C.ink} />
                {green && <span style={{ fontSize: size, fontWeight: 900 }}>✓</span>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const QROWS = [[0, 1, 2], [3, 4]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = wf(scene, 0, 'shrinks');
  const gr = wf(scene, 0, 'grows');
  const an = wf(scene, 0, 'and');
  const to = wf(scene, 0, 'touch');
  const x = kf(f, [0, s, gr, an, to], [MID, MID, 0.72, 0.88, MID]);
  return (
    <>
      <Fig g={INTRO_G} x={x} dot />
      <Chip x={960} y={120} center start={to} color={VIO} size={56}>Most total area?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lerpG(INTRO_G, HOME_G, ease(f, 0, 26));
  const L2 = at(scene, 2);
  const L4 = at(scene, 4);
  const hl: Hl = {};
  if (f >= wf(scene, 2, 'a b')) { hl.ab = GRN; hl.ad = GRN; }
  if (f >= wf(scene, 2, 'c b')) { hl.cb = VIO; hl.cd = VIO; }
  const hlOp = 1 - ease(f, L4, 10);
  const pulses = [wf(scene, 4, 'first choice'), wf(scene, 5, 'next'), wf(scene, 5, 'then'), wf(scene, 6, 'then'), wf(scene, 6, 'last')];
  void L2;
  return (
    <>
      <Fig g={g} x={MID} dot={f >= wf(scene, 3, 'touch')} hl={hl} hlOp={hlOp} p3={pulse(f, wf(scene, 1, 'three'))} p2={pulse(f, wf(scene, 1, 'two'))} />
      <QCard x={60} y={118} w={1800} m1={wf(scene, 1, 'a b equal to three', 4)} m2={wf(scene, 1, 'b c equal to two', 4)} m4={wf(scene, 3, 'largest possible')} />
      <ChoiceRow x={60} y={450} size={48} rows={QROWS} pulses={pulses} start={8} gap={18} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sz = wf(scene, 0, 'sizes');
  const ch = wf(scene, 0, 'change');
  const st = wf(scene, 0, 'still');
  const x = kf(f, [0, sz, ch + 20, st], [MID, MID, 0.78, MID]);
  return (
    <>
      <Fig g={HOME_G} x={x} dot />
      <Label x={60} y={118} center={false} size={60} weight={900} start={0}>What we know</Label>
      <Chip x={60} y={205} center={false} soft color={GRN} size={52} start={wf(scene, 0, 'each')}>each circle hugs its corner</Chip>
      <Chip x={800} y={205} center={false} soft color={VIO} size={52} start={sz}>sizes can change</Chip>
      <Chip x={60} y={315} center={false} soft color={C.ink} size={52} start={wf(scene, 0, 'the two circles still')}>but the circles must touch</Chip>
      <ChoiceRow x={60} y={450} size={48} rows={QROWS} start={-50} gap={18} />
    </>
  );
};

/** The pause countdown at 80%, anchored at its top centre (keeps its heading >= 48 px and clear of the choices). */
const Ring: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: `${x}px ${y - 260}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={TRY_G} x={MID} />
    <QCard x={60} y={118} w={1800} start={-50} />
    <ChoiceRow x={60} y={450} size={48} rows={QROWS} start={-50} gap={18} />
    <Ring scene={scene} x={1700} y={700} />
  </>
);

// ---------- solution 1: centers and Pythagoras ----------
const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const g = SOL_G;
  const L8 = L(8);
  const x = kf(f, [L8, w(8, 'always'), w(8, 'grow'), w(8, 'shrinks', 0, 12)], [MID, 0.8, 0.7, MID]);
  const yv = K - x;
  const PX = 900;
  const L7 = L(7);
  // helpers in the figure
  const dash = '12 10';
  const fg = (o: Ov) => {
    const gx = o.X(x), gy = o.Y(x), cx = o.X(3 - yv), cy = o.Y(2 - yv);
    const fade = 1 - ease(f, L7, 10);
    const e = (s: number, d = 14) => ease(f, s, d);
    const tri = ease(f, w(4, 'pythagoras'), 12);
    return (
      <g opacity={fade}>
        {/* radii x (green) and y (violet) */}
        <line x1={gx} y1={gy} x2={gx} y2={o.Y(0)} stroke={GRN} strokeWidth={6} strokeDasharray={dash} opacity={e(w(0, 'x'))} />
        <Halo x={gx + 16} y={o.Y(x / 2) + 18} color={GRN} anchor="start" opacity={e(w(0, 'x'))}>x</Halo>
        <line x1={cx} y1={cy} x2={o.X(3)} y2={cy} stroke={VIO} strokeWidth={6} strokeDasharray={dash} opacity={e(w(0, 'y'))} />
        <Halo x={(cx + o.X(3)) / 2} y={cy - 14} color={VIO} opacity={e(w(0, 'y'))}>y</Halo>
        <line x1={gx} y1={gy} x2={o.X(0)} y2={gy} stroke={GRN} strokeWidth={6} strokeDasharray={dash} opacity={e(w(1, 'each'))} />
        <Halo x={(gx + o.X(0)) / 2} y={gy - 14} color={GRN} opacity={e(w(1, 'each'))}>x</Halo>
        <line x1={cx} y1={cy} x2={cx} y2={o.Y(2)} stroke={VIO} strokeWidth={6} strokeDasharray={dash} opacity={e(w(1, 'each'))} />
        <Halo x={cx - 16} y={(cy + o.Y(2)) / 2 + 18} color={VIO} anchor="end" opacity={e(w(1, 'each'))}>y</Halo>
        {/* gaps */}
        <polygon points={`${gx},${gy} ${cx},${gy} ${cx},${cy}`} fill="rgba(245,159,10,0.22)" opacity={tri} />
        <line x1={gx} y1={gy} x2={cx} y2={gy} stroke={AMB} strokeWidth={9} opacity={e(w(2, 'across'))} />
        <line x1={cx} y1={gy} x2={cx} y2={cy} stroke={AMB} strokeWidth={9} opacity={e(w(2, 'up'))} />
        <line x1={gx} y1={gy} x2={cx} y2={cy} stroke={C.ink} strokeWidth={9} opacity={e(w(3, 'touching'))} />
      </g>
    );
  };
  const tagOp = 1 - ease(f, L7, 10);
  const cxp = g.ox + g.u * (3 - yv);
  const gyp = g.oy - g.u * x;
  const cyp = g.oy - g.u * (2 - yv);
  const gxp = g.ox + g.u * x;
  const A3 = L(3);
  const A4 = L(4);
  const A5 = L(5);
  const A6 = L(6);
  return (
    <>
      <Fig g={g} x={x} fg={fg} />
      {/* tags on the figure */}
      <Label x={(gxp + cxp) / 2} y={gyp + 8} start={w(2, 'across')} size={48} color={C.ink}><span style={{ background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '0 14px', opacity: tagOp }}>across</span></Label>
      <Label x={cxp + 16} y={(gyp + cyp) / 2 - 30} start={w(2, 'up')} size={48} center={false}><span style={{ background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '0 14px', opacity: tagOp }}>up</span></Label>
      <Label x={(gxp + cxp) / 2 - 40} y={(gyp + cyp) / 2 - 92} start={w(3, 'touching')} end={L7} size={52} weight={900}><span style={{ background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '0 12px' }}>k</span></Label>
      {/* L2: gaps */}
      <Win from={0} to={A4}>
        <EqSplit x={PX} y={150} end={A3 + 60} parts={[[W('across:'), w(2, 'across')], [T`3 - x - y`, w(2, 'three')]]} />
        <EqSplit x={PX} y={240} end={A3 + 60} parts={[[W('up:'), w(2, 'up')], [T`2 - x - y`, w(2, 'two')]]} />
      </Win>
      {/* L3: x + y = k, rows turn into 3 - k and 2 - k */}
      <EqSplit x={PX} y={150} end={A4} parts={[[W('across:'), A3 + 62], [T`3 - k`, A3 + 62]]} />
      <EqSplit x={PX} y={240} end={A4} parts={[[W('up:'), A3 + 62], [T`2 - k`, A3 + 62]]} />
      <Boxed x={PX} y={335} w={150} h={84} start={w(3, 'sum')} color={AMB} end={A4} />
      <EqSplit x={PX} y={340} end={A4} parts={[[T`x + y`, w(3, 'sum')], [T`\;\;= k`, w(3, 'call')]]} />
      <Label x={PX} y={440} center={false} size={48} color={C.muted} start={w(3, 'touching')} end={A4}>the centers are k apart</Label>
      {/* L4: Pythagoras */}
      <Eq x={PX} y={150} start={w(4, 'pythagoras')} end={A7(scene)} tex={T`(3 - k)^2 + (2 - k)^2 = k^2`} />
      {/* L5 */}
      <Eq x={PX} y={250} start={w(5, 'expand')} end={A7(scene)} tex={T`9 - 6k + k^2 + 4 - 4k + k^2 = k^2`} />
      <Eq x={PX} y={350} start={w(5, 'k squared minus')} end={A7(scene)} tex={T`k^2 - 10k + 13 = 0`} />
      {/* L6 */}
      <Eq x={PX} y={470} start={w(6, 'k minus five')} end={A7(scene)} tex={T`(k - 5)^2 = 12`} />
      <Eq x={PX} y={570} start={w(6, 'so k is')} end={A7(scene)} tex={T`k = 5 \pm 2\sqrt{3}`} />
      {/* L7: radius at most one */}
      <Win from={L7} to={L8}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={PX + 20} y={500} width={560} height={200} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={ease(f, w(7, 'box'), 10)} />
          <circle cx={PX + 20 + 130} cy={600} r={100} fill={GRN_SOFT} stroke={GRN} strokeWidth={7} opacity={ease(f, w(7, 'radius'), 10)} />
          <line x1={PX + 150} y1={600} x2={PX + 150} y2={500} stroke={GRN} strokeWidth={6} strokeDasharray={dash} opacity={ease(f, w(7, 'one'), 10)} />
        </svg>
        <Label x={PX + 175} y={522} center={false} size={52} color={GRN} start={w(7, 'one')}>1</Label>
        <Label x={PX + 610} y={575} center={false} size={52} start={w(7, 'two')}>2</Label>
        <Label x={PX + 400} y={575} center={false} size={52} start={w(7, 'one', 0, 6)} color={GRN}>r ≤ 1</Label>
        <Eq x={PX} y={150} start={w(7, 'k is at most')} tex={T`k \le 2`} />
        <Eq x={PX} y={250} start={w(7, 'k is at most', 4)} tex={T`5 + 2\sqrt{3} > 2`} />
        <Strike x={PX - 10} y={285} w={430} start={w(7, 'k is at most', 4, 20)} />
        <Boxed x={PX} y={355} w={400} start={w(7, 'five minus')} />
        <Eq x={PX} y={360} start={w(7, 'five minus')} tex={T`k = 5 - 2\sqrt{3}`} color={OK} />
      </Win>
      {/* L8: the trick */}
      <Win from={L8} to={INF}>
        <Boxed x={PX} y={150} w={400} start={L8} />
        <Eq x={PX} y={155} start={L8} tex={T`k = 5 - 2\sqrt{3}`} color={OK} />
        <Eq x={PX} y={300} start={w(8, 'always')} size={72} tex={T`${gc('x')} + ${vc('y')} = k`} />
        <Chip x={PX} y={450} start={w(8, "hugo's")} color={VIO} size={56}>Hugo's trick</Chip>
      </Win>
    </>
  );
};
const A7 = (s: Scene) => at(s, 7);

// ---------- solution 1: which split wins ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const g = SOL_G;
  const PX = 900;
  const L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6), L7 = L(7), L8 = L(8), L9 = L(9);
  const x = kf(f, [L3, L3 + 90, w(4, 'radius'), w(4, 'radius', 0, 40)], [MID, 0.97, 0.97, 1]);
  const fgFn = (o: Ov) => {
    const top = o.Y(2);
    return (
      <g>
        <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(3)} y2={o.Y(0)} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={ease(f, w(4, 'radius'), 10)} />
        <line x1={o.X(0)} y1={top} x2={o.X(3)} y2={top} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={ease(f, w(4, 'radius'), 10)} />
        {/* ghost circle of radius 3/2 */}
        <g opacity={ease(f, w(4, 'width'), 12) * (1 - ease(f, L5, 10))}>
          <circle cx={o.X(1.5)} cy={o.Y(1.5)} r={o.S(1.5)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" />
        </g>
        {f >= L6 && f < L7 + 20 && (
          <g opacity={ease(f, w(6, 'real'), 10) * (1 - ease(f, L7 + 6, 12))}>
            <circle cx={o.X(3 - (K - 1))} cy={o.Y(2 - (K - 1))} r={o.S(K - 1) + 14} fill="none" stroke={OK} strokeWidth={8} />
          </g>
        )}
      </g>
    );
  };
  const t = sq(scene, 1, 'five and five give fifty');
  const t2 = sq(scene, 1, 'seven and three give fifty', 'give fifty');
  const t2e = sq(scene, 1, 'seven and three give eight', 'give fifty');
  const t3 = sq(scene, 1, 'nine and one give two', 'give fifty');
  const arr = ease(f, w(2, 'uneven'), 12);
  return (
    <>
      <Fig g={g} x={x} fg={fgFn} />
      {/* L0 */}
      <Win from={0} to={L4}>
        <EqSplit x={PX} y={150} parts={[[T`\text{area} = \pi(x^2 + y^2)`, w(0, 'pi')]]} />
        <EqSplit x={PX} y={240} parts={[[T`x + y = k`, w(0, 'split')]]} />
        <Chip x={PX + 560} y={235} start={w(0, 'which')} color={VIO} size={52}>which split?</Chip>
        {/* L1: the sum-ten table */}
        <Chip x={PX} y={330} start={w(1, 'ten')} soft color={AMB} size={52}>sum 10</Chip>
        <EqSplit x={PX} y={420} parts={[[T`5 + 5`, t[0]], [T`\to`, t[3]], [T`25 + 25 =`, t[3]], [T`50`, t[4]]]} />
        <EqSplit x={PX} y={505} parts={[[T`7 + 3`, t2[0]], [T`\to`, t2[3]], [T`49 + 9 =`, t2[3]], [T`58`, t2e[4]]]} />
        <EqSplit x={PX} y={590} parts={[[T`9 + 1`, t3[0]], [T`\to`, t3[3]], [T`81 + 1 =`, t3[3]], [T`82`, t3[4]]]} lastColor={OK} />
        {/* L2: arrow */}
        <div style={{ position: 'absolute', left: PX, top: 695, opacity: arr, transform: `translateX(${(1 - arr) * -20}px)`, fontSize: 52, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>more uneven → bigger</div>
      </Win>
      {/* L4: what stops it */}
      <Win from={L4} to={L6}>
        <EqSplit x={PX} y={150} parts={[[W('height:'), w(4, 'radius')], [T`2 \div 2 = 1`, w(4, 'one')]]} />
        <EqSplit x={PX} y={260} parts={[[W('width:'), w(4, 'width')], [T`3 \div 2 = \dfrac{3}{2}`, w(4, 'one', 0, 0, 1)]]} />
        <Label x={PX} y={390} center={false} size={48} color={RED} start={w(4, 'allow')}>sticks out the top!</Label>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <EqSplit x={PX} y={470} parts={[[T`x = 1`, w(5, 'big', 0, 0)]]} />
        <EqSplit x={PX} y={560} parts={[[T`y = k - 1`, w(5, 'small')]]} />
        <EqSplit x={PX} y={650} parts={[[T`y = 4 - 2\sqrt{3}`, w(5, 'four')]]} />
      </Win>
      {/* L6: it fits */}
      <Win from={L6} to={L7}>
        <EqSplit x={PX} y={150} parts={[[T`4 - 2\sqrt{3} \approx 0.54`, w(6, 'bit')]]} />
        <EqSplit x={PX} y={250} parts={[[W('a bit more than'), w(6, 'bit')], [T`\dfrac{1}{2}`, w(6, 'one over')]]} />
        <Chip x={PX} y={380} start={w(6, 'real')} color={OK} size={52}>fits ✓</Chip>
      </Win>
      {/* L7: square it */}
      <Win from={L7} to={L9}>
        <EqSplit x={PX} y={150} parts={[[T`(4 - 2\sqrt{3})^2 =`, w(7, 'square')], [T`16`, w(7, 'sixteen')], [T`{} - 16\sqrt{3}`, w(7, 'sixteen', 0, 0, 1)], [T`{} + 12`, w(7, 'plus')]]} />
        <EqSplit x={PX} y={250} parts={[[T`= 28 - 16\sqrt{3}`, w(7, 'twenty eight')]]} />
        <EqSplit x={PX} y={400} parts={[[T`(1^2 + 28 - 16\sqrt{3})`, w(8, 'one')], [T`\times \pi`, w(8, 'pi')]]} />
      </Win>
      {/* L9: the answer */}
      <Win from={L9} to={INF}>
        <Eq x={PX} y={150} start={w(9, 'twenty')} size={88} color={OK} tex={T`(29 - 16\sqrt{3})\pi`} />
      </Win>
      <ChoiceRow x={PX} y={290} size={48} rows={[[0, 1], [2, 3], [4]]} start={w(9, 'twenty')} greenAt={lineEnd(scene, 9) - 6} />
      <Confetti x={1560} y={560} start={lineEnd(scene, 9)} seed={4} />
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- solution 2: the product trick ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const PX = 900;
  const L2 = L(2), L3 = L(3), L5 = L(5);
  const rect = (x0: number, y0: number, wd: number, ht: number, on: number, label: string, lx: number, ly: number) => (
    <g opacity={ease(f, on, 12)}>
      <rect x={x0} y={y0} width={wd} height={ht} fill={GRN_SOFT} stroke={GRN} strokeWidth={6} />
      <Halo x={lx} y={ly} size={48} anchor="start">{label}</Halo>
    </g>
  );
  return (
    <>
      <Fig g={SOL_G} x={1} />
      <Win from={0} to={L2}>
        <EqSplit x={PX} y={150} parts={[[T`x^2 + y^2 =`, w(0, 'x squared')], [T`k^2 - 2xy`, w(0, 'k squared')]]} />
        <Chip x={PX} y={250} start={w(0, 'small')} soft color={AMB} size={52}><Tex tex={T`\underline{xy}`} size={56} color={AMB} /> small!</Chip>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {rect(PX, 450, 220, 220, w(1, 'square'), 'square', PX, 725)}
          {rect(PX + 400, 450, 400, 44, w(1, 'thin', 0, 0), 'thin one', PX + 400, 550)}
        </svg>
        <Label x={PX} y={375} center={false} size={48} color={C.muted} start={w(1, 'fixed')}>same perimeter</Label>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={PX} y={150} parts={[[T`x = 1`, w(2, 'push')]]} />
        <EqSplit x={PX} y={250} parts={[[T`2xy = 2 \cdot 1 \cdot (4 - 2\sqrt{3})`, w(2, 'two', 0, 0, 1)]]} />
        <EqSplit x={PX} y={350} parts={[[T`= 8 - 4\sqrt{3}`, w(2, 'eight')]]} />
      </Win>
      <Win from={L3} to={L5}>
        <EqSplit x={PX} y={150} parts={[[T`k^2 = 37 - 20\sqrt{3}`, w(3, 'k squared')]]} />
        <EqSplit x={PX} y={250} parts={[[T`(37 - 20\sqrt{3}) - (8 - 4\sqrt{3})`, w(3, 'take')]]} />
        <Eq x={PX} y={370} start={L(4) + 4} size={80} color={OK} tex={T`= 29 - 16\sqrt{3}`} />
        <Chip x={PX} y={510} start={L(4) + 40} color={OK} size={56}>same answer!</Chip>
      </Win>
      <Win from={L5} to={INF}>
        <Card x={PX - 20} y={190} w={960} h={290} start={L5} color={VIO} />
        <Label x={PX + 20} y={230} center={false} w={880} size={56} weight={900} start={L5 + 4}>Use it when the <span style={{ color: VIO }}>sum</span> is known and the <span style={{ color: VIO }}>product</span> is easy.</Label>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const PX = 920;
  const L1 = L(1), L2 = L(2), L4 = L(4), L5 = L(5), L6 = L(6);
  const g = SOL_G;
  // figure state per line
  const eq = f < L1;
  const ghost = f >= L1 && f < L2;
  const big = f >= L2 && f < L4;
  const vanish = ease(f, w(3, 'vanishes'), 14);
  const bigX = kf(f, [L2, w(2, 'all'), w(2, 'all', 0, 50)], [MID, MID, K - 0.05]);
  const overflow = (o: Ov, cx: number, cy: number, r: number, op: number) => (
    <g opacity={op}>
      <clipPath id="above"><rect x={0} y={0} width={1920} height={o.Y(2)} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill="rgba(239,67,67,0.42)" clipPath="url(#above)" />
    </g>
  );
  const fg = (o: Ov) => {
    if (ghost) {
      const op = ease(f, L1, 12);
      return (
        <g>
          <circle cx={o.X(1.5)} cy={o.Y(1.5)} r={o.S(1.5)} fill={GRN_SOFT} stroke={GRN} strokeWidth={7} strokeDasharray="16 12" opacity={op} />
          {overflow(o, o.X(1.5), o.Y(1.5), o.S(1.5), op)}
          <circle cx={o.X(3 - (K - 1.5))} cy={o.Y(2 - (K - 1.5))} r={o.S(K - 1.5)} fill={VIO_SOFT} stroke={VIO} strokeWidth={7} opacity={op} />
          <Halo x={o.X(1.5)} y={o.Y(1.5) + 18} size={56} color={GRN} opacity={ease(f, w(1, 'radius'), 10)}>r = 3/2</Halo>
        </g>
      );
    }
    if (big) {
      const kx = bigX;
      const r = o.S(kx);
      const vy = Math.max(0, K - kx);
      return (
        <g>
          <circle cx={o.X(kx)} cy={o.Y(kx)} r={r} fill={GRN_SOFT} stroke={GRN} strokeWidth={7} />
          {overflow(o, o.X(kx), o.Y(kx), r, 1)}
          {vy > 0.005 && <circle cx={o.X(3 - vy)} cy={o.Y(2 - vy)} r={o.S(vy)} fill={VIO_SOFT} stroke={VIO} strokeWidth={7} opacity={1 - vanish} />}
          <g opacity={ease(f, w(3, 'fit'), 10)}>
            <rect x={o.X(kx) + 120 - 140} y={o.Y(2) - 60 - 52} width={280} height={72} rx={14} fill="rgba(255,255,255,0.92)" />
            <text x={o.X(kx) + 120} y={o.Y(2) - 60} fontSize={52} fontWeight={900} fill={RED} textAnchor="middle">can't fit</text>
          </g>
        </g>
      );
    }
    return null;
  };
  const useFig = eq || f >= L4;
  const figX = eq ? K / 2 : MID;
  const FigAns = f >= L5 ? 1 : MID;
  void FigAns;
  const ansX = f >= L5 ? 1 : MID;
  return (
    <>
      <Fig g={g} x={eq ? K / 2 : useFig ? ansX : MID} noCircles={ghost || big} fg={fg} y={f >= L5 ? 4 - 2 * SQ3 : undefined} />
      {/* L0: equal circles */}
      <Card x={PX - 20} y={150} w={940} h={340} start={0} end={L1} />
      <Eq x={PX + 20} y={190} start={w(0, 'thirty')} end={L1} tex={CH[1]} />
      <Chip x={PX + 20} y={390} start={w(0, 'smallest')} end={L1} color={RED} size={52}>SMALLEST total</Chip>
      {/* L1: radius 3/2 */}
      <Card x={PX - 20} y={150} w={940} h={340} start={L1} end={L2} />
      <Eq x={PX + 20} y={190} start={w(1, 'fifty')} end={L2} tex={CH[3]} />
      <EqSplit x={PX + 20} y={390} end={L2} parts={[[W('radius'), w(1, 'radius')], [T`3/2`, w(1, 'one and a half')], [W('pokes out!'), w(1, 'pokes')]]} />
      {/* L2-L3: all of k to one circle */}
      <Card x={PX - 20} y={150} w={940} h={340} start={L2} end={L4} />
      <Eq x={PX + 20} y={190} start={w(2, 'thirty')} end={L4} tex={CH[4]} />
      <Eq x={PX + 20} y={310} start={w(2, 'all')} end={L4} tex={T`\pi k^2`} />
      <Label x={PX + 20} y={415} center={false} size={48} color={RED} start={w(3, 'fit')} end={L4}>and the other one vanishes</Label>
      {/* L4: bigger than six */}
      <Win from={L4} to={L5}>
        <EqSplit x={PX} y={150} parts={[[W('rectangle:'), w(4, "rectangle's")], [T`3 \times 2 = 6`, w(4, 'six')]]} />
        <Card x={PX - 20} y={260} w={940} h={210} start={w(4, 'both')} color={RED} />
        <EqSplit x={PX + 20} y={285} parts={[[CH[3], w(4, 'both')], [T`> 6`, w(4, 'six')]]} />
        <Card x={PX - 20} y={500} w={940} h={130} start={w(4, 'bigger')} color={RED} />
        <EqSplit x={PX + 20} y={525} parts={[[CH[4], w(4, 'bigger')], [T`> 6`, w(4, 'six')]]} />
      </Win>
      {/* L5-L6: the average trap */}
      <Card x={PX - 20} y={150} w={940} h={390} start={L5} />
      <Eq x={PX + 20} y={190} start={w(5, 'last')} tex={CH[0]} />
      <Eq x={PX + 20} y={380} start={w(5, 'half')} tex={T`= \dfrac{1}{2} \times (29 - 16\sqrt{3})\pi`} />
      <Win from={L6} to={INF}>
        <Card x={PX - 20} y={565} w={940} h={270} start={L6} color={AMB} />
        <Eq x={PX + 20} y={585} start={w(6, 'averaged')} tex={T`\dfrac{\pi \cdot 1^2 + \pi(4 - 2\sqrt{3})^2}{2}`} />
        <Label x={PX + 20} y={760} center={false} size={52} color={RED} start={w(6, 'instead')}>average, not sum</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ x: number; y: number; hl?: boolean; pw?: number }> = ({ x, y, pw = 0 }) => (
  <Fig g={VAR_G} w={8} h={9} x={x} y={y} labW="8" labH="9" p3={pw} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig x={3} y={2} />
    <Chip x={800} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={800} y={330} start={wf(scene, 0, "what's")} soft color={VIO} size={56}>Largest total area?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig x={3} y={2} />
    <Chip x={800} y={190} start={-50} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={800} y={330} start={-50} soft color={VIO} size={56}>Largest total area?</Chip>
    <Ring scene={scene} x={1680} y={600} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L = (i: number) => at(scene, i);
  const PX = 840;
  const L2 = L(2);
  const x = kf(f, [L2, w(2, 'one radius'), w(2, 'one radius', 0, 40)], [3, 3, 4]);
  const end = lineEnd(scene, 4);
  return (
    <>
      <VarFig x={x} y={5 - x} pw={pulse(f, w(2, 'width'))} />
      <Win from={0} to={L2}>
        <EqSplit x={PX} y={150} parts={[[W('across:'), w(0, 'eight')], [T`8 - k`, w(0, 'eight')]]} />
        <EqSplit x={PX} y={240} parts={[[W('up:'), w(0, 'nine')], [T`9 - k`, w(0, 'nine')]]} />
        <EqSplit x={PX} y={340} parts={[[T`k^2 - 34k + 145 = 0`, w(0, 'k squared')]]} />
        <Eq x={PX} y={470} start={w(1, 'k minus five')} tex={T`(k - 5)(k - 29) = 0`} />
        <Eq x={PX} y={570} start={w(1, 'twenty nine')} tex={T`k = 29`} color={C.ink} />
        <Strike x={PX - 10} y={607} w={240} start={w(1, 'far')} />
        <Eq x={PX + 330} y={575} start={w(1, 'big')} size={52} color={C.muted} tex={T`k \le 4 + 4 = 8`} />
        <Boxed x={PX} y={685} w={170} start={w(1, 'k is five')} />
        <Eq x={PX} y={690} start={w(1, 'k is five')} tex={T`k = 5`} color={OK} />
      </Win>
      <Win from={L2} to={INF}>
        <Boxed x={PX} y={150} w={170} start={L2} />
        <Eq x={PX} y={155} start={L2} tex={T`k = 5`} color={OK} />
        <EqSplit x={PX} y={290} parts={[[gcT('x = 4'), w(2, 'four')]]} />
        <EqSplit x={PX} y={390} parts={[[vcT('y = 1'), w(2, 'one', 0, 0, 1)]]} />
        <Eq x={PX} y={510} start={w(3, 'square')} tex={T`4^2 + 1^2`} />
        <EqSplit x={PX} y={610} parts={[[T`16 + 1 =`, w(4, 'sixteen')], [T`17`, w(4, 'seventeen')]]} />
        <Eq x={PX + 460} y={590} start={w(4, 'pi')} size={110} color={OK} tex={T`17\pi`} />
      </Win>
      <Confetti x={1640} y={560} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};
const gcT = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const vcT = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Fig g={{ ox: 120, oy: 640, u: 150 }} x={1} noCircles={false} labels />
      <Win from={0} to={L1 + 30}>
        <Chip x={760} y={200} start={w(0, 'sum')} soft color={GRN} size={60}>sum locked</Chip>
        <Label x={760} y={330} center={false} size={60} weight={900} start={w(0, 'squares')}>↓ spread the parts</Label>
        <Chip x={760} y={450} start={w(0, 'until')} color={VIO} size={60}>until a wall stops one</Chip>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Push one part to its limit!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-sum': SolSum,
  'sol1-split': SolSplit,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the box with the two touching circles. No answer, no choices.
export const Thumb: React.FC = () => {
  const u = 165;
  const ox = 70, oy = 470;
  const X = (m: number) => ox + u * m;
  const Y = (m: number) => oy - u * m;
  const x = MID;
  const y = K - x;
  const tx = x + ((3 - y - x) * x) / (x + y);
  const ty = x + ((2 - y - x) * x) / (x + y);
  const ux = (3 - y - x) / (x + y), uy = (2 - y - x) / (x + y);
  const ang = Math.atan2(-uy, ux);
  const cx = X(tx), cy = Y(ty);
  const L = 70;
  const ex = Math.cos(ang) * L, ey = Math.sin(ang) * L;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Grow One,', <span key="s" style={{ color: RED }}>Shrink One?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <rect x={X(0)} y={Y(2)} width={u * 3} height={u * 2} fill="#fff" stroke={C.ink} strokeWidth={8} />
        <circle cx={X(x)} cy={Y(x)} r={u * x} fill={GRN_SOFT} stroke={GRN} strokeWidth={9} />
        <circle cx={X(3 - y)} cy={Y(2 - y)} r={u * y} fill={VIO_SOFT} stroke={VIO} strokeWidth={9} />
        <line x1={cx - ex} y1={cy - ey} x2={cx + ex} y2={cy + ey} stroke={AMB} strokeWidth={16} strokeLinecap="round" />
        <polygon points={`${cx + ex},${cy + ey} ${cx + ex - 38 * Math.cos(ang - 0.5)},${cy + ey - 38 * Math.sin(ang - 0.5)} ${cx + ex - 38 * Math.cos(ang + 0.5)},${cy + ey - 38 * Math.sin(ang + 0.5)}`} fill={AMB} />
        <polygon points={`${cx - ex},${cy - ey} ${cx - ex + 38 * Math.cos(ang - 0.5)},${cy - ey + 38 * Math.sin(ang - 0.5)} ${cx - ex + 38 * Math.cos(ang + 0.5)},${cy - ey + 38 * Math.sin(ang + 0.5)}`} fill={AMB} />
        <text x={X(1.5)} y={Y(0) + 70} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle">3</text>
        <text x={X(3) + 22} y={Y(1) + 22} fontSize={64} fontWeight={900} fill={C.ink}>2</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void fadeUp;
void Strike;
void rc;
