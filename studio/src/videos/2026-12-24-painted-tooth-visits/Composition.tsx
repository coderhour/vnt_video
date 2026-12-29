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

export const SLUG = '2026-12-24-painted-tooth-visits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // small gear
const SLATE = '#5b6b8c'; // large gear
const VIO = C.violet; // the paint
const OK = C.green;
const RED = C.red;
const BLK = ['#f59e0b', '#10b981', '#3b82f6', '#84cc16', '#ec4899', '#14b8a6', '#fb923c']; // the 7 blocks of 6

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

// ---------- the two gears (same tooth size: radius is proportional to the tooth count) ----------
type G = { n: number; R: number; x: number; col: string; dir: 1 | -1; lab: string };
type Cfg = [G, G];
const GY = 480;
const mkCfg = (n0: number, n1: number, k: number, l0: string, l1: string): Cfg => [
  { n: n0, R: n0 * k, x: 400, col: GRN, dir: 1, lab: l0 },
  { n: n1, R: n1 * k, x: 400 + n0 * k + n1 * k, col: SLATE, dir: -1, lab: l1 },
];
// before the pause: a SKETCH, 12 and 17 teeth drawn, labelled with the real counts
const SK = mkCfg(12, 17, 14, '30 teeth', '42 teeth');
const SKV = mkCfg(12, 17, 14, '16 teeth', '36 teeth');
// after the pause: true tooth counts
const TRUE = mkCfg(30, 42, 6, '30 teeth', '42 teeth');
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

type Hl = [number, number, number]; // gear, tooth, from-frame (painted violet)
/** The gears after `n` teeth have passed the meeting spot (small turns n/n0 of a turn, big n/n1). Tooth 0 of the small gear is the painted one. */
const Bodies: React.FC<{ c: Cfg; n: number; f: number; hl?: Hl[]; pm?: number; q?: boolean }> = ({ c, n, f, hl = [], pm = 1, q = false }) => (
  <>
    {c.map((g, i) => {
      const ph = phase(c, i);
      const p = pitch(g);
      const rot = g.dir * (n / g.n) * 360;
      const tip = g.R + 0.17 * p;
      return (
        <g key={i} transform={`translate(${g.x} ${GY})`}>
          <g transform={`rotate(${rot})`}>
            <path d={bodyPath(g, ph)} fill={`${g.col}33`} stroke={g.col} strokeWidth={4} strokeLinejoin="round" />
            {!(q && i === 1) && <circle r={0.12 * g.R} fill="#fff" stroke={g.col} strokeWidth={4} />}
            {hl.filter((h) => h[0] === i && f >= h[2]).map((h, j) => (
              <polygon key={j} points={toothPoly(g, ph, h[1])} fill={VIO} stroke={VIO} strokeWidth={3} strokeLinejoin="round" />
            ))}
            {i === 0 && (
              <g>
                <polygon points={toothPoly(g, ph, 0)} fill={VIO} stroke={VIO} strokeWidth={3} strokeLinejoin="round" />
                <circle cx={tip + 0.12 * p * pm} cy={0} r={0.3 * p * pm} fill={VIO} stroke="#fff" strokeWidth={2} />
                <circle cx={tip + 0.62 * p * pm} cy={0} r={0.14 * p * pm} fill={VIO} />
              </g>
            )}
          </g>
          {q && i === 1 && (
            <text textAnchor="middle" dominantBaseline="central" fontSize={0.62 * g.R} fontWeight={900} fill={VIO}>?</text>
          )}
        </g>
      );
    })}
  </>
);

type GearsProps = {
  c?: Cfg; px: number; py: number; s: number; n: number; tag?: boolean; tagAt?: [number, number]; focus?: 'mid' | 'spot';
  hl?: Hl[]; opacity?: number; q?: boolean; pm?: number;
};
/** The shared figure. (px, py) = where the middle of the row (or the meeting spot, focus 'spot') lands on screen. */
const Gears: React.FC<GearsProps> = ({ c = SK, px, py, s, n, tag = false, tagAt = [0, 0], focus = 'mid', hl, opacity = 1, q, pm }) => {
  const f = useCurrentFrame();
  if (opacity <= 0.001) return null;
  const anch = focus === 'mid' ? midX(c) : spotX(c);
  const sx = (x: number) => px + s * (x - anch);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <g transform={`translate(${px} ${py}) scale(${s}) translate(${-anch} ${-GY})`}>
        <Bodies c={c} n={n} f={f} hl={hl} q={q} pm={pm} />
      </g>
      {tag && c.map((g, i) => {
        const t = f >= tagAt[i] ? ease(f, tagAt[i], 8) : 0;
        return t > 0 ? (
          <text key={i} x={sx(g.x)} y={py + g.R * s + 50} fontSize={48} fontWeight={900} textAnchor="middle" fill={g.col} opacity={t}>{g.lab}</text>
        ) : null;
      })}
    </svg>
  );
};
/** Screen position of the meeting spot and of a gear's centre, for the same px / py / s / focus as `Gears`. */
const spotAt = (c: Cfg, px: number, s: number, focus: 'mid' | 'spot' = 'mid') => px + s * (spotX(c) - (focus === 'mid' ? midX(c) : spotX(c)));
const gearAt = (c: Cfg, i: number, px: number, s: number, focus: 'mid' | 'spot' = 'mid') => px + s * (c[i].x - (focus === 'mid' ? midX(c) : spotX(c)));

// ---------- the ring of the large gear's teeth ----------
const RC = { x: 1380, y: 480, r: 280 };
const ang = (k: number, n: number) => ((-90 + (360 * k) / n) * Math.PI) / 180;
type Cell = { fill?: string; stroke?: string; r?: number };
type RLab = { k: number; s: number; col?: string; text?: string; dx?: number };
type RArc = { a: number; b: number; s: number; d: number; rad: number; col: string; lab?: string; ls?: number; lr?: number };
const Ring: React.FC<{ n?: number; cx?: number; cy?: number; r?: number; cr?: number; cell?: (k: number) => Cell; labs?: RLab[]; arcs?: RArc[]; opacity?: number; start?: number }> = ({
  n = 42, cx = RC.x, cy = RC.y, r = RC.r, cr = 15, cell = (): Cell => ({}), labs = [], arcs = [], opacity = 1, start = 0,
}) => {
  const f = useCurrentFrame();
  if (opacity <= 0.001 || f < start) return null;
  const pt = (k: number, rad: number): [number, number] => [cx + rad * Math.cos(ang(k, n)), cy + rad * Math.sin(ang(k, n))];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: opacity * ease(f, start, 10) }}>
      {Array.from({ length: n }, (_, k) => {
        const c = cell(k);
        const [x, y] = pt(k, r);
        return <circle key={k} cx={x} cy={y} r={c.r ?? cr} fill={c.fill ?? '#e3e6ee'} stroke={c.stroke ?? '#fff'} strokeWidth={c.stroke ? 6 : 2} />;
      })}
      {arcs.map((a, i) => {
        if (f < a.s) return null;
        const p = Math.min(1, (f - a.s) / a.d);
        const [x1, y1] = pt(a.a, a.rad);
        const [x2, y2] = pt(a.b, a.rad);
        const span = (((a.b - a.a) % n) + n) % n;
        const mid = ang(a.a + span / 2, n);
        const lr = a.lr ?? a.rad;
        return (
          <g key={i}>
            <path d={`M${x1} ${y1} A${a.rad} ${a.rad} 0 ${span * 2 > n ? 1 : 0} 1 ${x2} ${y2}`} fill="none" stroke={a.col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
            {p >= 1 && <circle cx={x2} cy={y2} r={11} fill={a.col} />}
            {a.lab && f >= (a.ls ?? a.s) && (
              <text x={cx + lr * Math.cos(mid)} y={cy + lr * Math.sin(mid)} fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={a.col} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={ease(f, a.ls ?? a.s, 8)}>{a.lab}</text>
            )}
          </g>
        );
      })}
      {labs.map((l, i) => {
        if (f < l.s) return null;
        const [x, y] = pt(l.k, r + 56);
        return (
          <text key={i} x={x + (l.dx ?? 0)} y={y} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={l.col ?? C.ink} opacity={ease(f, l.s, 8)}>{l.text ?? String(l.k)}</text>
        );
      })}
    </svg>
  );
};
const PAINTED = [0, 30, 18, 6, 36, 24, 12]; // in the order the dabs land
const isPainted = (k: number) => PAINTED.includes(k);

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
const Strike: React.FC<{ s?: number; children: React.ReactNode }> = ({ s = 64, children }) => (
  <span style={{ fontSize: s, fontWeight: 800, color: RED, textDecoration: 'line-through', textDecorationThickness: 7 }}>{children}</span>
);
const NotScale: React.FC<{ x: number; y: number; center?: boolean }> = ({ x, y, center = false }) => (
  <Chip x={x} y={y} center={center} start={0} color={C.muted} soft size={48}>not to scale</Chip>
);

/** The list of dabs as chips: `lit` = frame each one lights. */
const ListChip: React.FC<{ v: number; x: number; y: number; lit: number }> = ({ v, x, y, lit }) => {
  const f = useCurrentFrame();
  const on = f >= lit ? ease(f, lit, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 66, boxSizing: 'border-box', textAlign: 'center', borderRadius: 18, padding: '6px 16px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
      background: on > 0.5 ? VIO : '#fff', color: on > 0.5 ? '#fff' : C.ink, border: `4px solid ${on > 0.5 ? VIO : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, on))})` }}>{v}</div>
  );
};
const CW = (v: number) => (v < 10 ? 66 : 94); // chip width

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'A gear with 30 teeth touches a gear with 42 teeth.')} {mk(m2, 'One tooth of the small gear is painted.')}{' '}
      {mk(m3, 'As the gears keep turning, how many different teeth of the large gear does the painted tooth ever touch?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'A gear with 16 teeth touches a gear with 36 teeth.')} {mk(m2, 'One tooth of the small gear is painted.')}{' '}
      {mk(m3, 'How many different teeth of the large gear does the painted tooth ever touch?')}
    </div>
  );
};
const CHOICES = ['5', '6', '7', '35', '42'];
type ChoiceProps = { x: number; y: number; size: number; lit?: number[]; dim?: boolean; glow?: [number, string, number, number][]; tickAt?: number; end?: number };
const ChoiceRow: React.FC<ChoiceProps> = ({ x, y, size, lit = [], dim = false, glow = [], tickAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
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
          <div key={i} style={{ background: bg, color: fg, border: `4px solid ${bd}`, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: on ? 1 : 0.5, transform: `scale(${(1 + 0.12 * p) * (ticked ? tp : 1)})`, whiteSpace: 'nowrap' }}>
            {'ABCDE'[i]} {c}{ticked ? ' ✓' : ''}{g ? ' ✗' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = rp(f, [0, 160], [-3, 19]);
  return (
    <>
      <Gears px={960} py={520} s={1.1} n={n} q />
      <Label x={960} y={122} start={wd(scene, 0, 'where', 0, -6)} size={84} weight={900}>Where does the paint go?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lit = [wd(scene, 4, 'five'), wd(scene, 4, 'six'), wd(scene, 4, 'seven'), wd(scene, 4, 'thirty-five'), wd(scene, 4, 'forty-two')];
  return (
    <>
      <Gears px={960 + (360 - 960) * k} py={520 + (330 - 520) * k} s={1.1 - 0.52 * k} n={-3} tag tagAt={[wd(scene, 1, 'thirty'), wd(scene, 1, 'forty-two')]} />
      <QCard x={690} y={120} w={1170} sz={48} m1={wd(scene, 1, 'gear')} m2={wd(scene, 2, 'one')} m3={wd(scene, 3, 'how')} />
      <ChoiceRow x={690} y={650} size={54} dim lit={lit} />
      <NotScale x={360} y={600} center />
    </>
  );
};

// ---------- asked ----------
/** A dab of paint at the meeting spot (a drop on the contact, not a number). */
const Dab: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${p})`}>
        <circle r={30} fill={VIO} stroke="#fff" strokeWidth={4} />
        <circle cx={-9} cy={-9} r={8} fill="#fff" opacity={0.6} />
      </g>
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const px = 1570, py = 330, s = 0.5;
  const sp = spotAt(SK, px, s);
  return (
    <>
      <QCard x={60} y={140} w={1240} sz={48} />
      <ChoiceRow x={60} y={510} size={52} />
      <Gears px={px} py={py} s={s} n={-3} tag />
      <Dab x={sp} y={py} start={wd(scene, 0, 'dab')} />
      <NotScale x={px} y={530} center />
      <Label x={60} y={650} center={false} start={wd(scene, 0, 'touches')} end={at(scene, 1)} size={56} color={VIO}>each touch leaves a dab</Label>
      <Label x={60} y={650} center={false} start={wd(scene, 1, 'touching')} size={56} color={VIO}>same tooth again: no new dab</Label>
      <Label x={60} y={740} center={false} start={wd(scene, 1, 'count')} size={56} color={GRN}>count different teeth</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1260} sz={48} />
    <ChoiceRow x={60} y={510} size={52} />
    <Gears px={1580} py={210} s={0.42} n={-3} />
    <NotScale x={984} y={510} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- sol1-step ----------
const Step: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const n = rp(f, [L2, w(2, 'later')], [0, 30]);
  const GX = 470, GYY = 400, GS = 0.8;
  const T3 = L3 + 16; // "= 30 teeth later" stays 2 s
  const sweep = w(3, 'thirty');
  return (
    <>
      <Gears c={TRUE} px={GX} py={GYY} s={GS} n={n} pm={2} tag tagAt={[0, 0]} hl={[[1, 0, w(1, 'dab')]]} />
      <Win from={0} to={L1}>
        <Label x={GX} y={690} start={w(0, 'follow')} size={56} color={VIO}>follow the paint</Label>
        <Label x={GX} y={770} start={w(0, 'list')} size={56} color={C.ink}>make a list</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={GX} y={690} start={w(1, 'tooth')} size={56} color={VIO}>tooth 0: first dab</Label>
      </Win>
      <Win from={L2} to={T3}>
        <Label x={GX} y={690} start={w(2, 'full')} size={56} color={GRN}>one full turn</Label>
        <Label x={GX} y={770} start={w(2, 'thirty')} size={56} color={C.ink}>= 30 teeth later</Label>
      </Win>
      <Win from={T3} to={L4}>
        <Label x={GX} y={690} start={T3} size={56} color={C.ink}>teeth pass one for one</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Label x={GX} y={690} start={w(4, 'thirty')} size={56} color={VIO}>dabs: 30 teeth apart</Label>
      </Win>
      <Ring start={L1} cell={(k) => (k === 0 ? { fill: f >= w(1, 'dab') ? VIO : GRN, r: 20 } : {})}
        labs={[{ k: 0, s: w(1, 'zero'), col: GRN }, { k: 41, s: w(1, 'forty-one'), dx: -36 }]}
        arcs={[{ a: 0, b: 30, s: sweep, d: w(3, 'by') - sweep, rad: 240, col: GRN, lab: '+30', ls: w(4, 'thirty'), lr: 175 }]} />
      <Label x={RC.x} y={RC.y - 60} start={w(1, 'large')} size={56} color={SLATE}>large gear</Label>
      <Label x={RC.x} y={RC.y} start={w(1, 'large')} size={56} color={SLATE}>42 teeth</Label>
    </>
  );
};

// ---------- sol1-list ----------
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  // frame each dab number is said
  const t: Record<number, number> = { 0: 0, 30: w(0, 'thirty'), 18: w(1, 'eighteen'), 6: w(2, 'six'), 36: w(3, 'thirty-six'), 24: w(3, 'twenty-four'), 12: w(4, 'twelve') };
  const back = w(4, 'zero');
  const stops = [0, 30, 18, 6, 36, 24, 12, 0];
  const ts = [0, t[30], t[18], t[6], t[36], t[24], t[12], back];
  const arcs: RArc[] = stops.slice(0, -1).map((a, i) => ({ a, b: stops[i + 1], s: ts[i + 1], d: 26, rad: 240 - 22 * i, col: i === 6 ? OK : GRN }));
  const row = (i: number, slot: number, parts: PartDef[]) => {
    const x = i % 2 === 0 ? 90 : 530;
    return <Parts key={`${i}-${slot}`} x={x} y={150 + 78 * slot} size={60} end={L(i + 1) + 80} parts={parts} />;
  };
  const chipX: number[] = [];
  PAINTED.reduce((x, v, i) => { chipX[i] = x; return x + CW(v) + 16; }, 90);
  const lit = [w(6, 'zero'), w(6, 'thirty'), w(6, 'eighteen'), w(6, 'six'), w(6, 'thirty-six'), w(6, 'twenty-four'), w(6, 'twelve')].map((x) => x);
  const L6 = L(6), L7 = L(7);
  const end = lineEnd(scene, 7);
  return (
    <>
      <Ring labs={Object.keys(t).map((k) => ({ k: +k, s: t[+k], col: VIO, text: String(k) }))} arcs={arcs}
        cell={(k) => {
          const hit = isPainted(k) && f >= t[k];
          const glow = k === 0 && f >= back ? { stroke: OK } : {};
          return hit ? { fill: VIO, r: 20, ...glow } : { ...glow };
        }} />
      {/* line 1 */}
      {row(0, 0, [{ t: '30', s: t[30] }, { t: '{}+ 30', s: w(0, 'thirty', 1) }, { t: '= 60', s: w(0, 'sixty') }])}
      {/* line 2 */}
      {row(1, 0, [{ t: T`\text{wrap at } 42`, s: w(1, 'forty-two') }])}
      {row(1, 1, [{ t: '60', s: w(1, 'sixty') }, { t: '{}- 42', s: w(1, 'forty-two', 1) }, { t: '= 18', s: t[18] }])}
      {/* line 3 */}
      {row(2, 0, [{ t: '18 + 30', s: w(2, 'plus') }, { t: '= 48', s: w(2, 'forty-eight') }])}
      {row(2, 1, [{ t: '48 - 42', s: w(2, 'away') }, { t: '= 6', s: t[6] }])}
      {/* line 4 */}
      {row(3, 0, [{ t: '6 + 30', s: w(3, 'plus') }, { t: '= 36', s: t[36] }])}
      {row(3, 1, [{ t: '36 + 30', s: w(3, 'more') }, { t: '= 66', s: w(3, 'sixty-six') }])}
      {row(3, 2, [{ t: '66 - 42', s: w(3, 'so') }, { t: '= 24', s: t[24] }])}
      {/* line 5 */}
      {row(4, 0, [{ t: '24 + 30', s: w(4, 'more') }, { t: '= 54', s: w(4, 'fifty-four') }])}
      {row(4, 1, [{ t: '54 - 42', s: w(4, 'so') }, { t: '= 12', s: t[12] }])}
      {row(4, 2, [{ t: '12 + 30', s: w(4, 'more', 1) }, { t: '= 42', s: w(4, 'forty-two') }])}
      {row(4, 3, [{ t: '42 - 42', s: w(4, 'so', 1) }, { t: '= 0', s: back }])}
      {/* line 6 */}
      <Win from={L(5)} to={L6}>
        <Label x={100} y={520} center={false} start={w(5, 'back')} size={60} color={OK}>back at the start</Label>
        <Label x={100} y={610} center={false} start={w(5, 'same')} size={60} color={VIO}>the same teeth repeat</Label>
      </Win>
      {/* lines 7-8: the list */}
      <Win from={L6} to={INF}>
        <Label x={90} y={520} center={false} start={w(6, 'list')} size={56} color={C.muted}>the list</Label>
        {PAINTED.map((v, i) => <ListChip key={v} v={v} x={chipX[i]} y={600} lit={lit[i]} />)}
      </Win>
      <Win from={L7} to={INF}>
        <Label x={90} y={170} center={false} start={w(7, 'seven')} size={120} weight={900} color={OK}>7 teeth</Label>
        <Confetti x={780} y={350} start={end} seed={11} />
        <ChoiceRow x={90} y={730} size={52} tickAt={w(7, 'seven', 0, 4)} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6);
  const T3 = w(3, 'ring', 0, 4), T4 = L4 + 46, T5 = L5 + 16, T6 = L6 + 14; // each panel is held into the next line, so its last row stays 2 s
  const end6 = w(6, 'answer', 0, -6);
  // chips: first in the order of the dabs, then sorted into steps of 6
  const compact: number[] = [];
  PAINTED.reduce((x, v, i) => { compact[i] = x; return x + CW(v) + 16; }, 90);
  const sorted = (v: number) => 100 + 250 * (v / 6);
  const mv = (i: number) => rp(f, [w(0, 'put'), w(0, 'order')], [compact[i], sorted(PAINTED[i])], true);
  const litT: Record<number, number> = { 0: w(1, 'zero'), 6: w(1, 'six'), 12: w(1, 'twelve'), 18: w(1, 'eighteen'), 24: w(1, 'twenty-four'), 30: w(1, 'thirty'), 36: w(1, 'thirty-six') };
  const blk = (k: number) => Math.floor(k / 6);
  const blocksOn = w(3, 'blocks');
  const glowT = (b: number) => w(4, 'first') + 5 * b;
  const hopBlocks = [0, 5, 3, 1, 6, 4, 2, 0].map((b, m) => ({ b, s: w(5, 'so') + 9 * m }));
  const hopNow = hopBlocks.reduce((cur, h) => (f >= h.s ? h : cur), hopBlocks[0]);
  const step5 = w(3, 'five');
  return (
    <>
      <Win from={0} to={T3}>
        <Chip x={100} y={130} start={w(0, 'c')} color={OK} size={56}>Choice C ✓</Chip>
        {PAINTED.map((v, i) => <ListChip key={v} v={v} x={mv(i)} y={250} lit={litT[v] ?? INF} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Label key={i} x={sorted(i * 6) + 130} y={340} start={w(1, 'six', 1) + 4 * i} size={52} color={GRN}>+6</Label>
        ))}
        <Label x={960} y={440} start={w(1, 'why')} size={84} weight={900} color={VIO}>Why 6?</Label>
        <Parts x={100} y={570} size={60} parts={[{ t: '6', s: w(2, 'six') }, { t: T`\text{= greatest common factor}`, s: w(2, 'greatest'), c: VIO }]} />
        <Parts x={100} y={660} size={60} parts={[{ t: T`\text{of } 30`, s: w(2, 'thirty') }, { t: T`\text{and } 42`, s: w(2, 'forty-two') }]} />
      </Win>
      <Ring start={T3}
        cell={(k) => {
          const b = blk(k);
          const on = f >= blocksOn;
          const first = k % 6 === 0;
          const lit = f >= glowT(b);
          const hop = f >= hopNow.s && f >= L5 && k === hopNow.b * 6;
          const base = on ? { fill: BLK[b] } : {};
          if (f >= L5 && first && f >= hopBlocks.slice(0, 7).find((h) => h.b === b)!.s) return { ...base, fill: VIO, r: hop ? 24 : 20, stroke: hop ? OK : '#fff' };
          if (f >= L4 && f < L5 && first && lit) return { ...base, fill: VIO, r: 20, stroke: OK };
          return base;
        }}
        arcs={[{ a: 0, b: 30, s: step5, d: 24, rad: 215, col: GRN, lab: '+30', ls: step5 + 10, lr: 150 }]} />
      <Win from={T3} to={T4}>
        <Chip x={100} y={190} start={w(3, 'six', 0, 0)} color={C.ink} soft size={56}>blocks of 6</Chip>
        <Chip x={100} y={330} start={w(3, 'seven')} color={C.ink} soft size={56}>7 blocks</Chip>
        <Chip x={100} y={470} start={w(3, 'five')} color={GRN} soft size={56}>1 step = 5 blocks</Chip>
      </Win>
      <Win from={T4} to={T5}>
        <Label x={100} y={200} center={false} start={w(4, 'first')} size={60} color={VIO} w={820}>paint lands on the first tooth of a block</Label>
        <Label x={100} y={420} center={false} start={w(4, 'never')} size={60} color={RED}>never in between</Label>
      </Win>
      <Win from={T5} to={T6}>
        <Parts x={100} y={180} size={64} parts={[{ t: '5', s: w(5, 'five') }, { t: T`\text{and}`, s: w(5, 'and') }, { t: '7', s: w(5, 'seven') }]} />
        <Parts x={100} y={280} size={60} parts={[{ t: T`\text{share no factor above } 1`, s: w(5, 'no') }]} />
        <Parts x={100} y={420} size={64} parts={[{ t: T`7 \text{ steps of } 5 \text{ blocks}`, s: w(5, 'seven', 1) }]} />
        <Parts x={100} y={520} size={64} parts={[{ t: T`= 5 \text{ rings of } 7 \text{ blocks}`, s: w(5, 'steps') }]} color={GRN} />
      </Win>
      <Win from={T6} to={INF}>
        <Parts x={100} y={190} size={110} color={OK} parts={[{ t: T`42 \div 6`, s: T6 }, { t: '{}= 7', s: w(6, 'seven') }]} />
        <Label x={100} y={400} center={false} start={w(6, 'use')} size={60} color={GRN} w={820}>equal steps around a ring</Label>
        <Confetti x={620} y={680} start={end6} seed={5} />
      </Win>
      <Chime start={end6} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const gx = 420, gy = 620, gs = 0.5;
  const smallX = gearAt(TRUE, 0, gx, gs);
  const redAt = w(2, 'counted');
  const E1 = L2 + 24, E2 = w(3, 'forty-two', 0, -1); // cards B and D are held into the next line
  return (
    <>
      <ChoiceRow x={60} y={140} size={52} glow={[[0, RED, w(0, 'five'), L1], [1, RED, w(1, 'six'), E1], [3, RED, w(2, 'thirty-five'), E2], [4, RED, w(3, 'forty-two'), INF]]} />
      <Ring
        cell={(k) => {
          if (isPainted(k)) return { fill: VIO, r: 20 };
          if (f >= redAt && f < E2) return { fill: RED };
          if (f >= w(3, 'tooth', 1) && k === 1) return { fill: '#fff', stroke: RED, r: 20 };
          return {};
        }}
        labs={[{ k: 0, s: 0, col: VIO }, { k: 1, s: w(3, 'one'), col: RED }]}
        arcs={f < E1 ? [{ a: 0, b: 6, s: w(1, 'gap'), d: 18, rad: 240, col: RED, lab: '6', ls: w(1, 'gap'), lr: 190 }] : []} />
      {/* A */}
      <Card x={60} y={260} w={860} h={140} start={w(0, 'thirty')} end={L1} />
      <Parts x={110} y={290} size={72} end={L1} parts={[{ t: '30', s: w(0, 'thirty') }, { t: T`{}\div 6`, s: w(0, 'six') }, { t: '{}= 5', s: w(0, 'six', 0, 12), c: RED }]} />
      <Win from={w(0, 'large')} to={L1}>
        <Gears c={TRUE} px={gx} py={gy} s={gs} n={0} pm={2.5} tag tagAt={[0, 0]} />
        <Label x={smallX} y={gy - 95} start={w(0, 'not')} size={140} weight={900} color={RED}>✗</Label>
      </Win>
      {/* B */}
      <Card x={60} y={260} w={960} h={340} start={L1} end={E1} />
      <Parts x={110} y={290} size={56} end={E1} parts={[{ t: T`\text{greatest common factor}`, s: w(1, 'greatest') }, { t: '= 6', s: w(1, 'greatest', 0, 40) }]} />
      <Parts x={110} y={400} size={60} end={E1} parts={[{ t: T`\text{= gap between dabs}`, s: w(1, 'gap'), c: VIO }]} />
      <Parts x={110} y={500} size={60} end={E1} parts={[{ t: T`\text{not how many dabs}`, s: w(1, 'not'), c: RED }]} />
      {/* D */}
      <Card x={60} y={260} w={860} h={240} start={E1} end={E2} />
      <Parts x={110} y={290} size={72} end={E2} parts={[{ t: '42', s: w(2, 'what') }, { t: '{}- 7', s: w(2, 'get') }, { t: '{}= 35', s: w(2, 'counted'), c: RED }]} />
      <Parts x={110} y={390} size={64} end={E2} parts={[{ t: T`\text{clean teeth}`, s: w(2, 'large'), c: RED }]} />
      {/* E */}
      <Card x={60} y={260} w={860} h={380} start={E2} />
      <Parts x={110} y={290} size={64} end={w(3, 'but')} parts={[{ t: <span>42 teeth</span>, s: E2 }]} />
      <Parts x={110} y={290} size={64} parts={[{ t: <Strike>42 teeth</Strike>, s: w(3, 'but') }]} />
      <Parts x={110} y={400} size={64} parts={[{ t: T`\text{tooth } 1 \text{ stays blank}`, s: w(3, 'tooth', 1) }]} />
      <Parts x={110} y={510} size={64} parts={[{ t: T`1 \text{ is not a multiple of } 6`, s: w(3, 'isn\'t'), c: RED }]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const px = 1560, py = 330, s = 0.5;
  return (
    <>
      <VCard x={60} y={140} w={1180} sz={50} m1={wd(scene, 0, 'gear')} m2={wd(scene, 0, 'one')} m3={wd(scene, 1, 'how')} />
      <Gears c={SKV} px={px} py={py} s={s} n={-3} tag tagAt={[wd(scene, 0, 'sixteen'), wd(scene, 0, 'thirty-six')]} />
      <NotScale x={px} y={545} center />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={250} w={1260} sz={48} />
    <Gears c={SKV} px={1580} py={210} s={0.42} n={-3} />
    <NotScale x={984} y={600} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const tm: Record<number, number> = { 0: w(2, 'zero'), 4: w(2, 'four'), 8: w(2, 'eight'), 32: w(2, 'thirty-two') };
  const mid = (k: number) => w(2, 'and') + ((k - 12) / 4) * 3; // 12 … 28 in a quick run after "and so on"
  const on = (k: number) => k % 4 === 0 && f >= (tm[k] ?? (k < 32 ? mid(k) : INF));
  return (
    <>
      <Ring n={36} start={w(0, 'ring')} cell={(k) => (on(k) ? { fill: VIO, r: 20 } : {})}
        labs={Object.keys(tm).map((k) => ({ k: +k, s: tm[+k], col: VIO }))}
        arcs={[{ a: 0, b: 16, s: w(0, 'ring', 0, 8), d: 22, rad: 240, col: GRN, lab: '+16', ls: w(0, 'ring', 0, 14), lr: 170 }]} />
      {/* the rows stack and stay */}
      <Parts x={100} y={140} size={60} parts={[{ t: '+ 16', s: w(0, 'sixteen') }, { t: T`\text{per dab,}`, s: w(0, 'further') }, { t: T`\text{ring: } 36`, s: w(0, 'thirty-six') }]} />
      <Parts x={100} y={240} size={60} parts={[{ t: T`\text{greatest common factor}`, s: w(1, 'greatest') }]} />
      <Parts x={100} y={320} size={60} parts={[{ t: T`\text{of } 16`, s: w(1, 'sixteen') }, { t: T`\text{and } 36`, s: w(1, 'thirty-six') }, { t: '= 4', s: w(1, 'four') }]} />
      <Parts x={100} y={430} size={60} color={VIO} parts={[{ t: '0,', s: tm[0] }, { t: '4,', s: tm[4] }, { t: '8,', s: tm[8] }, { t: T`\ldots,`, s: w(2, 'and') }, { t: '32', s: tm[32] }]} />
      <Label x={620} y={434} center={false} start={w(2, 'and')} size={56} color={C.muted}>steps of 4</Label>
      <Parts x={100} y={540} size={72} parts={[{ t: T`36 \div 4`, s: L3 + 2 }]} />
      <Parts x={370} y={540} size={72} end={L4 + 4} parts={[{ t: T`= \;?`, s: w(3, 'is') }]} />
      <Parts x={370} y={540} size={72} parts={[{ t: '= 9', s: L4 + 4 }]} />
      <Label x={100} y={660} center={false} start={L4} size={120} weight={900} color={OK}>9 teeth</Label>
      <Confetti x={800} y={690} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  return (
    <>
      <Ring n={42} cx={1480} cy={470} r={230} cr={13} cell={(k) => ({ fill: BLK[Math.floor(k / 6)], ...(k % 6 === 0 ? { r: 17, stroke: VIO } : {}) })} />
      <Card x={80} y={170} w={1060} h={340} start={w(0, 'big')} color={GRN} />
      <Label x={130} y={205} start={w(0, 'big')} center={false} w={960} size={58} weight={900} color={GRN}>for equal steps</Label>
      <Label x={130} y={300} start={w(0, 'greatest')} center={false} w={960} size={58} weight={800}>ring ÷ greatest common factor of step and ring</Label>
      <Card x={80} y={550} w={1060} h={200} start={w(1, 'divide')} color={VIO} />
      <Label x={130} y={585} start={w(1, 'divide')} center={false} w={960} size={58} weight={800} color={VIO}>that is how many spots you visit</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those gears turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-step': Step,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the sketch gears, one painted tooth dripping, "?" on the big gear. No dabs, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span key="u" style={{ color: VIO }}>Painted?</span>]}>
    <svg width={790} height={500} viewBox="190 200 900 560">
      <Bodies c={SK} n={3} f={0} pm={1.3} q />
    </svg>
  </ThumbFrame>
);

export type { Scene };
