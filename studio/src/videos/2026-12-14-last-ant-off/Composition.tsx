import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-last-ant-off';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
// hats: orange = ant 10, sky = ant 40, pink = ant 70, gold = ant 100
const HAT: Record<string, string> = { '10': '#ff9f1c', '40': '#3aa0ff', '70': '#ff5fa2', '100': '#f2c200' };
const VHAT: Record<string, string> = { '20': '#ff9f1c', '35': '#3aa0ff', '60': '#ff5fa2', '85': '#f2c200' };

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (s: string) => s.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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
/** Piecewise-linear value over frames (clamped). */
const pw = (f: number, pts: [number, number][]) => {
  const xs: number[] = [];
  const ys: number[] = [];
  let last = -1e9;
  for (const [x, y] of pts) {
    const xx = Math.max(x, last + 1);
    xs.push(xx);
    ys.push(y);
    last = xx;
  }
  return interpolate(f, xs, ys, clamp);
};
const bump = (f: number, s: number, d = 20) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- the exact bouncing-ants simulation (same event logic as verify.py) ----------
type Seg = { t: number; x: number; d: number };
const simulate = (L: number, starts: [number, number][], v: number) => {
  const n = starts.length;
  const pos = starts.map((s) => s[0]);
  const d = starts.map((s) => s[1]);
  const alive = starts.map(() => true);
  const segs: Seg[][] = starts.map((s) => [{ t: 0, x: s[0], d: s[1] }]);
  const fall: number[] = starts.map(() => 0);
  let t = 0;
  while (alive.some(Boolean)) {
    const idx = [...Array(n).keys()].filter((i) => alive[i]).sort((a, b) => pos[a] - pos[b]);
    const cand: { dt: number; kind: 'fall' | 'meet'; a: number; b: number }[] = [];
    for (const i of idx) cand.push({ dt: (d[i] > 0 ? L - pos[i] : pos[i]) / v, kind: 'fall', a: i, b: -1 });
    for (let k = 0; k + 1 < idx.length; k++) {
      const a = idx[k];
      const b = idx[k + 1];
      if (d[a] > 0 && d[b] < 0) cand.push({ dt: (pos[b] - pos[a]) / (2 * v), kind: 'meet', a, b });
    }
    const dt = Math.min(...cand.map((c) => c.dt));
    for (const i of idx) pos[i] += d[i] * v * dt;
    t += dt;
    for (const c of cand) {
      if (c.dt - dt > 1e-9) continue;
      if (c.kind === 'fall') {
        alive[c.a] = false;
        fall[c.a] = t;
      } else {
        d[c.a] *= -1;
        d[c.b] *= -1;
        segs[c.a].push({ t, x: pos[c.a], d: d[c.a] });
        segs[c.b].push({ t, x: pos[c.b], d: d[c.b] });
      }
    }
  }
  return { segs, fall };
};
const antAt = (sim: ReturnType<typeof simulate>, L: number, v: number, i: number, t: number) => {
  const ss = sim.segs[i];
  let s = ss[0];
  for (const q of ss) if (q.t <= t + 1e-9) s = q;
  const x = Math.max(0, Math.min(L, s.x + s.d * v * (t - s.t)));
  return { cm: x, dir: s.d as 1 | -1 };
};
const SIM = simulate(120, [[10, 1], [40, -1], [70, 1], [100, -1]], 2);

// ---------- building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

type RP = [React.ReactNode, number, string?, number?];
/** One baseline of parts, each fading in at its own frame (a total shows only when it is said). */
const Row: React.FC<{ x: number; y: number; parts: RP[]; size?: number; end?: number; center?: boolean }> = ({ x, y, parts, size = 58, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, fontSize: size, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col, e = INF], i) =>
        f < s || f >= e ? null : (
          <span key={i} style={{ display: 'inline-block', color: col ?? C.ink, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            {t}
          </span>
        ),
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 8, borderRadius: 4, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Clock: React.FC<{ start: number; text: React.ReactNode; color?: string }> = ({ start, text, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 104, background: '#fff', border: `5px solid ${color}`, color, borderRadius: 999, padding: '4px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.10)', opacity: ease(f, start, 10) }}>
      t = {text} s
    </div>
  );
};

const Burst: React.FC<{ x: number; y: number; start: number; color?: string }> = ({ x, y, start, color = AMB }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 44) return null;
  const p = t / 44;
  return (
    <svg style={{ position: 'absolute', left: x - 140, top: y - 140 }} width={280} height={280} viewBox="-140 -140 280 280">
      <circle r={20 + 100 * ease(f, start, 30)} fill="none" stroke={color} strokeWidth={10 * (1 - p)} opacity={1 - p} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2;
        const r0 = 28 + 40 * ease(f, start, 24);
        const r1 = r0 + 34 * (1 - p);
        return <line key={k} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - p} />;
      })}
    </svg>
  );
};
/** A star that stays (the meeting spot of the ants from 40 and 70: never labelled with a number). */
const Star: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 === 0 ? 52 : 22;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(' ');
  return (
    <svg style={{ position: 'absolute', left: x - 60, top: y - 60, opacity: 1 - ease(f, end - 8, 8) }} width={120} height={120} viewBox="-60 -60 120 120">
      <polygon points={pts} fill={AMB} stroke="#fff" strokeWidth={4} transform={`scale(${Math.min(1.1, pop(f, start))}) rotate(${(f - start) * 1.5})`} />
    </svg>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 40, border: `6px dashed ${AMB}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (0.7 + 0.3 * Math.sin(f / 4)) }} />;
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; text?: string }> = ({ x1, x2, y, start, end = INF, color = MET, text }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const w = (x2 - x1) * p;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: w, height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x1 - 4, top: y - 14, width: 8, height: 36, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x1 + w - 4, top: y - 14, width: 8, height: 36, borderRadius: 4, background: color }} />
      {text && <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 18, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, start + 6, 8) }}>{text}</div>}
    </div>
  );
};

// ---------- the stick, the ants, the hats ----------
const ARROW = 'M2 9h14V2l12 10-12 10v-7H2z';
const TagPill: React.FC<{ tag?: string; dir: 1 | -1; color: string; size?: number; arrowOnly?: boolean; pulse?: number }> = ({ tag, dir, color, size = 48, arrowOnly = false, pulse = 0 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.14, flexDirection: dir < 0 ? 'row-reverse' : 'row', background: color, color: '#fff', borderRadius: 999, padding: `${size * 0.02}px ${size * (arrowOnly ? 0.24 : 0.32)}px`, fontSize: size, lineHeight: 1.15, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.18)', transform: `scale(${1 + 0.22 * pulse})` }}>
    {!arrowOnly && <span>{tag}</span>}
    <svg width={size * 0.72} height={size * 0.58} viewBox="0 0 30 24" style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined }}>
      <path d={ARROW} fill="#fff" />
    </svg>
  </div>
);

const AntSvg: React.FC<{ dir: 1 | -1; w: number; body?: string; hat?: string }> = ({ dir, w, body = '#4a3426', hat }) => (
  <svg width={w} height={w * 0.86} viewBox="0 -14 100 86" style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined, overflow: 'visible', display: 'block' }}>
    <g stroke={body} strokeWidth={4.5} strokeLinecap="round">
      <line x1={36} y1={48} x2={24} y2={72} />
      <line x1={50} y1={50} x2={50} y2={72} />
      <line x1={62} y1={48} x2={76} y2={72} />
      <path d="M82 24 Q88 8 98 6" fill="none" />
      <path d="M76 22 Q76 8 84 2" fill="none" />
    </g>
    <ellipse cx={24} cy={40} rx={22} ry={16} fill={body} />
    <circle cx={52} cy={38} r={12} fill={body} />
    <circle cx={76} cy={34} r={13} fill={body} />
    <circle cx={81} cy={31} r={3.6} fill="#fff" />
    <circle cx={82} cy={31} r={1.7} fill="#222" />
    {hat && (
      <g>
        <polygon points="63,26 95,26 79,-10" fill={hat} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
        <circle cx={79} cy={-7} r={5} fill="#fff" />
      </g>
    )}
  </svg>
);

type AntS = { cm: number; dir: 1 | -1; tag?: string; fall?: number; show?: number; hat?: string; pc?: string; pd?: 1 | -1; pulse?: number; body?: string };
type StickLabel = { cm: number; start?: number; pulse?: number; color?: string };
const Stick: React.FC<{ y: number; L?: number; x0?: number; kx?: number; ants: AntS[]; labels?: StickLabel[]; tags?: 'full' | 'arrow' | 'mini' | 'none'; icon?: number; tagSize?: number; start?: number }> = ({
  y, L = 120, x0 = 160, kx = 13, ants, labels = [], tags = 'full', icon = 76, tagSize = 48, start = 0,
}) => {
  const f = useCurrentFrame();
  const px = (cm: number) => x0 + kx * cm;
  const items = ants.map((a, i) => ({ i, x: px(a.cm), ok: !(a.fall && a.fall > 0) && (a.show ?? 1) > 0 }));
  const sorted = items.filter((o) => o.ok).sort((a, b) => a.x - b.x || a.i - b.i);
  const SEP = tags === 'full' ? tagSize * 3.5 : icon * 1.5;
  for (let k = 0; k + 1 < sorted.length; k++) {
    const d = sorted[k + 1].x - sorted[k].x;
    if (d < SEP) {
      sorted[k].x -= (SEP - d) / 2;
      sorted[k + 1].x += (SEP - d) / 2;
    }
  }
  const w = (icon * 100) / 86;
  const pillTop = y - icon - 12 - tagSize * 1.25;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: start > 0 ? ease(f, start, 6) : 1 }}>
      <div style={{ position: 'absolute', left: px(0) - 10, top: y, width: kx * L + 20, height: 26, borderRadius: 8, background: '#d9b98a', borderBottom: '7px solid #b08c5a', boxSizing: 'content-box', boxShadow: '0 8px 14px rgba(30,40,80,0.14)' }} />
      {Array.from({ length: Math.floor(L / 10) + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(k * 10) - 2, top: y + 34, width: 4, height: 16, borderRadius: 2, background: '#b08c5a' }} />
      ))}
      {labels.map((l, k) => {
        if (l.start !== undefined && f < l.start) return null;
        const p = l.pulse !== undefined ? bump(f, l.pulse) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: px(l.cm), top: y + 54, transform: `translateX(-50%) scale(${1 + 0.3 * p})`, fontSize: tagSize, fontWeight: 900, color: p > 0.05 ? VIO : (l.color ?? C.ink), lineHeight: 1.1 }}>{l.cm}</div>
        );
      })}
      {ants.map((a, i) => {
        const o = items[i];
        const q = a.fall ?? 0;
        const vis = (a.show ?? 1) * (q >= 1 ? 0 : 1);
        if (vis <= 0) return null;
        const x = q > 0 ? px(a.cm) : o.x;
        const dropY = 300 * q * q;
        const op = 1 - Math.max(0, q - 0.55) / 0.45;
        const pc = a.pc ?? (a.dir > 0 ? GRN : VIO);
        return (
          <div key={i} style={{ opacity: vis * op }}>
            <div style={{ position: 'absolute', left: x - w / 2, top: y - icon + dropY, transform: `rotate(${q * 80 * (a.dir > 0 ? 1 : -1)}deg)` }}>
              <AntSvg dir={a.dir} w={w} body={a.body} hat={a.hat} />
            </div>
            {tags !== 'none' && (a.tag !== undefined || a.pc !== undefined || tags === 'arrow') && (
              <div style={{ position: 'absolute', left: x, top: pillTop + dropY * 0.6 - (tags === 'mini' && i % 2 === 1 ? tagSize * 1.35 : 0), transform: 'translateX(-50%)', opacity: 1 - Math.min(1, q * 3) }}>
                <TagPill tag={a.tag} dir={a.pd ?? a.dir} color={pc} size={tagSize} arrowOnly={tags === 'arrow'} pulse={a.pulse} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const MARKS = [0, 10, 40, 70, 100, 120].map((cm) => ({ cm }));
const START: AntS[] = [
  { cm: 10, dir: 1, tag: '10' },
  { cm: 40, dir: -1, tag: '40' },
  { cm: 70, dir: 1, tag: '70' },
  { cm: 100, dir: -1, tag: '100' },
];

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 40, y = 335, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, 0, 8) }}>
      Four ants stand on a {M(0, '120 centimeter stick')}, at the marks {M(1, '10, 40, 70 and 100')} centimeters from the left end. At the same moment {M(2, 'the ants at 10 and 70 start walking right, and the ants at 40 and 100 start walking left')}, all at {M(3, '2 centimeters per second')}. When two ants meet, {M(4, 'each turns around at once')} and keeps its speed. An ant {M(5, 'falls off when it reaches an end')} of the stick. {M(6, 'After how many seconds have all the ants fallen off?')}
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const CH = ['20', '50', '55', '60', '110'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const BlythePill: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => (
  <Chip x={x} y={y} start={start} end={end} color={VIO} soft size={48}>My pick: the ant at 10!</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bl = wf(scene, 0, 'blythe');
  return (
    <>
      <Stick y={470} ants={START.map((a, i) => ({ ...a, pulse: i === 0 ? bump(f, bl, 24) : 0 }))} labels={MARKS} />
      <Chip x={960} y={160} center start={0} color={GRN} size={64}>Who&apos;s last?</Chip>
      <BlythePill x={160} y={232} start={bl} />
      <div style={{ position: 'absolute', left: 290 - 18, top: 302, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `24px solid ${VIO}`, opacity: ease(f, bl + 4, 8) }} />
      <Chip x={960} y={660} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const y = 470 - 208 * k;
  const p = (a: string, b = 0) => wf(scene, 1, a, 0, 0, b);
  const flash = (i: number, s: number) => bump(f, s, 22);
  const ants: AntS[] = [
    { cm: 10, dir: 1, tag: '10', pulse: Math.max(flash(0, wf(scene, 1, 'ten')), flash(0, wf(scene, 2, 'ten'))) },
    { cm: 40, dir: -1, tag: '40', pulse: Math.max(flash(1, wf(scene, 1, 'forty')), flash(1, wf(scene, 2, 'forty'))) },
    { cm: 70, dir: 1, tag: '70', pulse: Math.max(flash(2, wf(scene, 1, 'seventy')), flash(2, wf(scene, 2, 'seventy'))) },
    { cm: 100, dir: -1, tag: '100', pulse: Math.max(flash(3, wf(scene, 1, 'one hundred')), flash(3, wf(scene, 2, 'one hundred'))) },
  ];
  void p;
  return (
    <>
      <Stick y={y} ants={ants} labels={MARKS.map((l) => (l.cm === 120 ? { ...l, pulse: wf(scene, 0, 'one hundred twenty') } : l))} />
      <QCard w={1840} sz={48} y={380}
        m={[wf(scene, 0, 'one hundred twenty'), wf(scene, 1, 'marks'), wf(scene, 2, 'walk'), wf(scene, 3, 'two centimeters'), wf(scene, 3, 'each turns'), wf(scene, 4, 'falls'), wf(scene, 5, 'after')]} />
      <ChoiceRow x={60} y={782} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'all');
  const bumpAt = wf(scene, 0, 'meeting');
  const L2 = at(scene, 1);
  // two small ants bump and both flip
  const m = ease(f, a, 40);
  const flipped = f >= bumpAt + 20;
  const pa = 1230 + 70 * m;
  const pb = 1530 - 70 * m;
  return (
    <>
      <Stick y={262} ants={START} labels={MARKS} />
      <Card x={80} y={430} w={1760} h={140} start={a - 8} end={INF} color={GRN} />
      <Label x={120} y={452} center={false} size={56} start={a - 4} weight={900}>Same speed: 2 cm/s for everyone</Label>
      <div style={{ position: 'absolute', left: pa - 55, top: 450, opacity: ease(f, a, 8) }}>
        <AntSvg dir={flipped ? -1 : 1} w={90} />
      </div>
      <div style={{ position: 'absolute', left: pb - 35, top: 450, opacity: ease(f, a, 8) }}>
        <AntSvg dir={flipped ? 1 : -1} w={90} />
      </div>
      <Card x={80} y={620} w={1760} h={140} start={L2} color={VIO} />
      <Label x={120} y={642} center={false} size={56} start={L2 + 4} weight={800}>Goal: the time the <span style={{ fontWeight: 900, color: RED }}>LAST</span> ant drops off</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={125} w={1300} sz={48} />
    <ChoiceRow x={60} y={735} />
    <Stick y={290} L={120} x0={1400} kx={3.8} ants={START} tags="mini" icon={48} tagSize={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const BY = 470;
const px13 = (cm: number) => 160 + 13 * cm;
const LBL_Y = BY + 54;
const BR_Y = 610;

const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const A0 = wf(scene, 2, 'so');
  const A1 = wf(scene, 2, 'twenty-five');
  const flipF = wf(scene, 4, 'turn');
  const W0 = wf(scene, 5, 'so');
  const W1 = wf(scene, 5, 'twenty');
  const B0 = wf(scene, 7, 'has');
  const B1 = wf(scene, 8, 'drops');
  const fl = f >= flipF ? -1 : 1;
  const pu = bump(f, flipF, 24);
  const ants: AntS[] = [
    { cm: pw(f, [[A0, 10], [A1, 25], [W0, 25], [W1, 0]]), dir: fl as 1 | -1, tag: '10', pulse: pu, fall: ease(f, W1, 16) },
    { cm: pw(f, [[A0, 40], [A1, 25]]), dir: (-fl) as 1 | -1, tag: '40', pulse: pu },
    { cm: pw(f, [[A0, 70], [A1, 85]]), dir: fl as 1 | -1, tag: '70', pulse: pu },
    { cm: pw(f, [[A0, 100], [A1, 85], [B0, 85], [B1, 120]]), dir: (-fl) as 1 | -1, tag: '100', pulse: pu, fall: ease(f, B1 + 2, 16) },
  ];
  // clock
  let clock: string | null = null;
  if (f >= L(0) + 40) clock = '0';
  if (f >= wf(scene, 2, 'seven')) clock = '7½';
  if (f >= W1) clock = '20';
  if (f >= L(7) + 3) clock = '7½';
  if (f >= wf(scene, 8, 'twenty-five')) clock = '25';
  return (
    <>
      <Stick y={BY} ants={ants} labels={[...MARKS, { cm: 25, start: wf(scene, 2, 'twenty-five'), color: AMB }, { cm: 85, start: wf(scene, 3, 'eighty-five'), color: AMB }]} />
      {clock && <Clock start={L(0) + 40} text={clock} color={f >= W1 && f < L(7) + 3 ? OK : C.ink} />}
      <Burst x={px13(25)} y={BY + 10} start={A1} />
      <Burst x={px13(85)} y={BY + 10} start={A1} />
      <Ring x={px13(85)} y={BY - 70} w={420} h={200} start={L(3)} end={L(4) + 20} />
      {/* L2 */}
      <Bracket x1={px13(10)} x2={px13(40)} y={BR_Y} start={wf(scene, 1, 'close')} end={L(3)} text={f >= wf(scene, 2, 'thirty') ? '30 cm' : undefined} />
      <Row x={100} y={150} end={L(2)} parts={[['gap shrinks', wf(scene, 1, 'close')], ['2 + 2 =', wf(scene, 1, 'by')], ['4', wf(scene, 1, 'four'), OK], ['cm every second', wf(scene, 1, 'centimeters')]]} />
      {/* L3 */}
      <Row x={100} y={150} end={L(3)} parts={[['30 ÷ 4 =', wf(scene, 2, 'so')], ['7½ s', wf(scene, 2, 'seven'), OK]]} />
      {/* L5 */}
      <Bracket x1={px13(0)} x2={px13(25)} y={BR_Y} start={wf(scene, 4, 'twenty-five')} end={W0} text="25 cm" />
      {/* L6 */}
      <Row x={100} y={150} end={L(6)} parts={[['25 ÷ 2 =', L(5)], ['12½ s', wf(scene, 5, 'twelve'), OK]]} />
      <Row x={100} y={240} end={L(6)} parts={[['7½ + 12½ =', W0], ['20', W1, OK]]} />
      <Chip x={px13(0) + 20} y={BR_Y + 10} start={W1 + 8} end={L(6) + 20} color={RED} size={48}>OFF at 20 s</Chip>
      {/* L7 */}
      <BlythePill x={170} y={640} start={L(6) + 4} end={L(7)} />
      <Chip x={1010} y={632} start={wf(scene, 6, 'first')} end={L(7)} color={RED} size={56} rot={-6}>FIRST off!</Chip>
      {/* L8 */}
      <Bracket x1={px13(85)} x2={px13(120)} y={BR_Y} start={wf(scene, 7, 'thirty-five')} text="35 cm" />
      <Row x={100} y={150} parts={[['35 ÷ 2 =', wf(scene, 7, 'thirty-five')], ['17½ s', wf(scene, 7, 'seventeen'), OK]]} end={INF} />
      <Row x={100} y={240} parts={[['7½ + 17½ =', L(8)], ['25', wf(scene, 8, 'twenty-five'), OK]]} end={INF} />
    </>
  );
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const M0 = L(1) + 4;
  const M1 = wf(scene, 1, 'twenty-two');
  const flipF = wf(scene, 1, 'turn');
  const e5 = wf(scene, 5, 'fifty-five');
  const pu = bump(f, flipF, 24);
  const d40 = f >= flipF ? -1 : 1;
  const ants: AntS[] = [
    {
      cm: pw(f, [[M0, 25], [M1 - 3, 55], [wf(scene, 2, 'walks'), 55], [wf(scene, 2, 'then') - 6, 25], [wf(scene, 2, 'twenty-five'), 25], [wf(scene, 2, 'it'), 0]]),
      dir: d40 as 1 | -1, tag: '40', pulse: pu, fall: ease(f, wf(scene, 2, 'at'), 16),
    },
    {
      cm: pw(f, [[M0, 85], [M1 - 3, 55], [wf(scene, 3, 'walks'), 55], [wf(scene, 3, 'then') - 4, 85], [L(4) + 10, 85], [e5 - 6, 120]]),
      dir: (-d40) as 1 | -1, tag: '70', pulse: pu, fall: ease(f, e5, 16),
    },
  ];
  let clock = '7½';
  if (f >= M1) clock = '22½';
  if (f >= wf(scene, 2, 'fifty')) clock = '50';
  if (f >= wf(scene, 3, 'walks')) clock = '22½';
  const done = f >= e5;
  const x55 = px13(55);
  const pill = (name: string, t: string, k: number) => (
    <Chip key={name} x={330 + k * 330} y={700} start={e5 + 4 + k * 9} color={HAT[name]} size={48} soft>
      <span style={{ background: HAT[name], color: '#fff', borderRadius: 999, padding: '0 14px' }}>{name}</span>
      <span style={{ color: C.ink }}>{t}</span>
    </Chip>
  );
  return (
    <>
      <Stick y={BY} ants={ants} labels={MARKS} />
      <Clock start={0} text={done ? '55' : clock} color={done ? OK : C.ink} />
      {/* L1 */}
      <Bracket x1={px13(25)} x2={px13(85)} y={BR_Y} start={wf(scene, 0, 'sixty')} end={M0 + 30} text="60 cm" />
      {/* L2 */}
      <Row x={100} y={150} end={L(2)} parts={[['60 ÷ 4 =', L(1)], ['15 s', wf(scene, 1, 'fifteen'), OK]]} />
      <Row x={100} y={240} end={L(2)} parts={[['7½ + 15 =', wf(scene, 1, 'seconds')], ['22½', M1, OK]]} />
      <Burst x={x55} y={BY + 10} start={M1} />
      <Star x={x55} y={BY - 30} start={M1 + 4} end={L(2)} />
      {/* L3 */}
      <Bracket x1={px13(25)} x2={px13(55)} y={BR_Y} start={wf(scene, 2, 'thirty')} end={L(3)} text="30" />
      <Bracket x1={px13(0)} x2={px13(25)} y={BR_Y} start={wf(scene, 2, 'twenty-five')} end={L(3)} text="25" />
      <Row x={100} y={150} end={L(3)} parts={[['(30 + 25) ÷ 2 =', wf(scene, 2, 'twenty-five', 0, 8)], ['27½ s', wf(scene, 2, 'more'), OK]]} />
      <Row x={100} y={240} end={L(3)} parts={[['22½ + 27½ =', wf(scene, 2, 'it')], ['50', wf(scene, 2, 'fifty'), OK]]} />
      {/* L4 */}
      <Bracket x1={px13(55)} x2={px13(85)} y={BR_Y} start={wf(scene, 3, 'thirty')} end={L(5)} text="30" />
      <Bracket x1={px13(85)} x2={px13(120)} y={BR_Y} start={wf(scene, 3, 'thirty-five')} end={L(5)} text="35" />
      <Row x={100} y={150} end={L(4)} parts={[['30 + 35 =', wf(scene, 3, "that's")], ['65 cm', wf(scene, 3, 'sixty-five'), OK]]} />
      {/* L5 */}
      <Row x={100} y={150} parts={[['65 ÷ 2 =', L(4)], ['32½ s', wf(scene, 4, 'thirty-two'), OK]]} />
      <Row x={100} y={240} parts={[['22½ + 32½ =', wf(scene, 4, 'more')], ['?', wf(scene, 4, 'empty'), AMB, e5], ['55', e5, OK]]} />
      {/* L6 */}
      <ChoiceRow x={160} y={620} start={L(5)} greenAt={e5} />
      <Confetti x={1500} y={330} start={lineEnd(scene, 5)} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
      {[['10', '20 s'], ['100', '25 s'], ['40', '50 s'], ['70', '55 s']].map(([n, t], k) => pill(n, t, k))}
    </>
  );
};

// ---------- solution 2: hats ----------
const HY = 520;
const HATS: { k: string; start: number; d: 1 | -1 }[] = [
  { k: '10', start: 10, d: 1 },
  { k: '40', start: 40, d: -1 },
  { k: '70', start: 70, d: 1 },
  { k: '100', start: 100, d: -1 },
];
const LANE_Y = (k: number) => 668 + k * 50;

/** State of the four ants and their hats at sim time t (hats walk straight, the ants bounce). */
const hatAnts = (t: number, dtFall: number, hatsOn: number[]): AntS[] => {
  const hs = HATS.map((h, k) => ({ k, cm: Math.max(0, Math.min(120, h.start + h.d * 2 * t)), d: h.d }));
  const order = [...hs].sort((a, b) => a.cm - a.d * 1e-6 - (b.cm - b.d * 1e-6));
  return HATS.map((_, i) => {
    const a = antAt(SIM, 120, 2, i, t);
    const h = order[i];
    const q = SIM.fall[i] > 0 && t >= SIM.fall[i] ? Math.min(1, (t - SIM.fall[i]) / dtFall) : 0;
    const on = hatsOn[h.k] <= 0;
    return { cm: a.cm, dir: a.dir, body: '#9aa3b5', hat: on ? HAT[HATS[h.k].k] : undefined, pc: on ? HAT[HATS[h.k].k] : undefined, tag: on ? HATS[h.k].k : undefined, pd: h.d, fall: q };
  });
};

const Sol2Hats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const give = wf(scene, 0, 'give');
  const hatsOn = [0, 1, 2, 3].map((k) => give + k * 9 - f); // <= 0 once the hat is on
  const T0 = L(1) + 8;
  const T1 = L(1) + 176;
  const rate = 55 / (T1 - T0 - 20);
  const t = f < T0 ? 0 : Math.min(55 + 16 * rate + 0.5, (f - T0) * rate);
  const ants = hatAnts(t, 16 * rate, hatsOn);
  const trailOn = f >= L(1);
  // inset: two ants meet, turn, and the hats hop across
  const meetF = wf(scene, 0, 'meet');
  const turnF = wf(scene, 0, 'turn');
  const swapF = wf(scene, 0, 'swap');
  const insetOn = wf(scene, 0, 'when');
  const mv = ease(f, insetOn + 4, meetF - insetOn);
  const xa = 760 + 120 * mv + (f > swapF + 26 ? -(ease(f, swapF + 26, 20)) * 70 : 0);
  const xb = 1160 - 120 * mv + (f > swapF + 26 ? ease(f, swapF + 26, 20) * 70 : 0);
  const turned = f >= turnF;
  const hop = ease(f, swapF, 24);
  const arc = -110 * Math.sin(Math.PI * hop);
  const IB = 335; // inset baseline
  const hatSvg = (col: string, dir: 1 | -1) => (
    <div style={{ position: 'relative', width: 80 }}>
      <svg width={80} height={70} viewBox="0 0 80 70" style={{ overflow: 'visible' }}>
        <polygon points="14,64 66,64 40,6" fill={col} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
        <circle cx={40} cy={4} r={9} fill="#fff" />
      </svg>
      <div style={{ position: 'absolute', left: 10, top: -56 }}>
        <svg width={60} height={42} viewBox="0 0 30 24" style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined }}><path d={ARROW} fill={col} /></svg>
      </div>
    </div>
  );
  const dirA: 1 | -1 = turned ? -1 : 1;
  const dirB: 1 | -1 = turned ? 1 : -1;
  const head = (x: number, d: 1 | -1) => x - 75 + (d > 0 ? 114 : 36);
  const hA = head(xa, dirA);
  const hB = head(xb, dirB);
  const hatA = { x: hA + (hB - hA) * hop, y: IB - 142 + arc };
  const hatB = { x: hB + (hA - hB) * hop, y: IB - 142 + arc };
  return (
    <>
      <Stick y={HY} ants={ants} labels={MARKS} />
      {/* L1: zoom inset on one meeting */}
      <Win from={insetOn} to={L(1)}>
        <div style={{ position: 'absolute', left: 560, top: 110, width: 800, height: 250, borderRadius: 30, background: '#fff', border: `5px solid ${MET}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }} />
        <div style={{ position: 'absolute', left: 560, top: IB, width: 800, height: 8, background: '#d9b98a', borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: xa - 75, top: IB - 130 }}><AntSvg dir={dirA} w={150} body="#9aa3b5" /></div>
        <div style={{ position: 'absolute', left: xb - 75, top: IB - 130 }}><AntSvg dir={dirB} w={150} body="#9aa3b5" /></div>
        <div style={{ position: 'absolute', left: hatA.x - 40, top: hatA.y }}>{hatSvg(HAT['10'], 1)}</div>
        <div style={{ position: 'absolute', left: hatB.x - 40, top: hatB.y }}>{hatSvg(HAT['40'], -1)}</div>
      </Win>
      {/* L2: hats walk straight: their trails */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {trailOn &&
          HATS.map((h, k) => {
            const cur = Math.max(0, Math.min(120, h.start + h.d * 2 * t));
            const x1 = px13(h.start);
            const x2 = px13(cur);
            const col = HAT[h.k];
            return (
              <g key={h.k} opacity={ease(f, L(1), 10)}>
                <circle cx={x1} cy={LANE_Y(k)} r={9} fill="none" stroke={col} strokeWidth={5} />
                <line x1={x1} y1={LANE_Y(k)} x2={x2} y2={LANE_Y(k)} stroke={col} strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" />
                <circle cx={x2} cy={LANE_Y(k)} r={15} fill={col} stroke="#fff" strokeWidth={4} />
              </g>
            );
          })}
      </svg>
      {/* L3 */}
      <Card x={160} y={130} w={1600} h={190} start={L(2)} color={VIO} />
      <Label x={960} y={146} start={L(2) + 6} size={52} weight={900}>A hat is always on an ant,</Label>
      <Label x={960} y={222} start={wf(scene, 2, 'so')} size={52} weight={900} color={VIO}>so the stick is empty when the last HAT falls off</Label>
    </>
  );
};

// ---------- solution 2: the walks as bars ----------
const RY = 150;
const LANE = (k: number) => 250 + k * 120;
const Bar: React.FC<{ k: number; from: number; to: number; color: string; start: number; dur: number; kx?: number; text: React.ReactNode[]; x0?: number; hl?: number }> = ({ k, from, to, color, start, dur, kx = 13, text, x0 = 160, hl = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const xa = x0 + kx * from;
  const xb = x0 + kx * to;
  const cur = xa + (xb - xa) * p;
  const lx = Math.min(xa, xb);
  const y = LANE(k) + 62;
  return (
    <>
      <div style={{ position: 'absolute', left: Math.min(xa, cur), top: y, width: Math.abs(cur - xa), height: 38, borderRadius: 19, background: color, opacity: 0.9, boxShadow: hl > 0 ? `0 0 ${20 * hl}px ${color}` : 'none' }} />
      <div style={{ position: 'absolute', left: xa - 14, top: y + 5, width: 28, height: 28, borderRadius: 14, background: '#fff', border: `5px solid ${color}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: cur - 18, top: y - 2, width: 36, height: 42, transform: 'translateX(0)' }}>
        <svg width={36} height={42} viewBox="0 0 80 70"><polygon points="14,64 66,64 40,6" fill={color} stroke="#fff" strokeWidth={6} strokeLinejoin="round" /></svg>
      </div>
      <div style={{ position: 'absolute', left: lx, top: LANE(k), display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900 }}>
        {text.map((t, i) => (
          <span key={i} style={{ opacity: ease(f, (t as { s: number }).s ?? 0, 8), color: (t as { c?: string }).c ?? C.ink }}>{(t as { v: React.ReactNode }).v}</span>
        ))}
      </div>
    </>
  );
};
const tx = (v: React.ReactNode, s: number, c?: string) => ({ v, s, c }) as unknown as React.ReactNode;

const Ruler: React.FC<{ labels: number[]; kx: number; x0?: number; L: number; start?: number }> = ({ labels, kx, x0 = 160, L, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: x0 - 8, top: RY, width: kx * L + 16, height: 14, borderRadius: 7, background: '#d9b98a', borderBottom: '5px solid #b08c5a' }} />
      {labels.map((cm) => (
        <div key={cm} style={{ position: 'absolute', left: x0 + kx * cm, top: RY + 24, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{cm}</div>
      ))}
    </div>
  );
};

const Sol2Walks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const t110 = w(3, 'fifty-five');
  const hl = bump(f, L(4) + 60, 60);
  const band = 745;
  return (
    <>
      <Ruler labels={[0, 10, 40, 70, 100, 120]} kx={13} L={120} />
      <Bar k={0} from={40} to={0} color={HAT['40']} start={w(0, 'walk')} dur={50} text={[tx('40 cm', w(0, 'forty', 1)), tx('→ 40 ÷ 2 =', w(0, 'twenty')), tx('20 s', w(0, 'twenty'), OK)]} />
      <Bar k={1} from={70} to={120} color={HAT['70']} start={w(0, 'walk') + 6} dur={50} text={[tx('50 cm', w(0, 'fifty')), tx('→ 50 ÷ 2 =', w(0, 'twenty-five')), tx('25 s', w(0, 'twenty-five'), OK)]} />
      <Bar k={2} from={100} to={0} color={HAT['100']} start={w(1, 'walks')} dur={60} text={[tx('100 cm', w(1, 'one', 1)), tx('→ 100 ÷ 2 =', w(1, 'fifty')), tx('50 s', w(1, 'fifty'), OK)]} />
      <Bar k={3} from={10} to={120} color={HAT['10']} start={w(2, 'walks')} dur={56} hl={hl} text={[tx('110 cm', w(2, 'one')), tx('→ 110 ÷ 2 =', t110), tx('55 s', t110, OK)]} />
      {/* L4 */}
      <Win from={w(3, 'again')} to={L(4)}>
        {['20', '25', '50', '55'].map((n, k) => (
          <div key={n} style={{ position: 'absolute', left: 160 + k * 150, top: band, width: 130, textAlign: 'center', background: '#fff', border: `4px solid ${k === 3 ? OK : MET}`, borderRadius: 999, fontSize: 48, fontWeight: 900, color: k === 3 ? OK : MET }}>{n}</div>
        ))}
        <Label x={800} y={band + 2} center={false} size={48} start={w(3, 'again')} color={C.muted}>same times as Solution 1</Label>
      </Win>
      <Chip x={1450} y={band - 4} start={w(3, 'no')} end={L(4)} color={GRN} size={48} rot={-4}>no bounces</Chip>
      {/* L5 */}
      <Chip x={160} y={band} start={w(4, 'right')} end={L(5)} color={OK} soft size={48}>right path ✓</Chip>
      <Chip x={600} y={band} start={w(4, 'wrong')} end={L(5)} color={RED} soft size={48}>wrong ant ✗</Chip>
      <Label x={1060} y={band + 4} center={false} size={48} start={w(4, 'her')} end={L(5)} color={HAT['10']}>orange hat: ant 10 to ant 70</Label>
      {/* L6 */}
      <Chip x={160} y={band} start={L(5) + 6} color={VIO} soft size={52}>same speed + bouncing: follow the hats</Chip>
    </>
  );
};

// ---------- traps ----------
const TCX = (i: number) => 56 + i * 456;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lx = (i: number) => at(scene, i);
  const CY = 130;
  const hdr = (i: number, name: string, val: string) => {
    const s = Lx(i);
    return (
      <>
        <Card x={TCX(i)} y={CY} w={440} h={700} start={s} />
        <Chip x={TCX(i) + 24} y={CY + 24} start={s + 4} color={RED} size={60}>{name} {val}</Chip>
        <Strike x={TCX(i) + 14} y={CY + 62} w={240} color="#333" start={Lx(i) + (i === 0 ? 120 : 150)} />
      </>
    );
  };
  const body = (i: number, txt: React.ReactNode, start: number) => (
    <Label x={TCX(i) + 24} y={CY + 130} center={false} w={392} size={48} start={start} weight={800}>{txt}</Label>
  );
  return (
    <>
      {hdr(0, 'A', '20')}
      {body(0, 'the first ant off, not the last', wf(scene, 0, 'stopped'))}
      {['20', '25', '50', '55'].map((n, k) => (
        <div key={n} style={{ position: 'absolute', left: TCX(0) + 24 + k * 98, top: CY + 560, width: 86, textAlign: 'center', background: k === 0 ? RED : '#fff', color: k === 0 ? '#fff' : MET, border: `4px solid ${k === 0 ? RED : MET}`, borderRadius: 999, fontSize: 48, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'first') + k * 4, 8) }}>{n}</div>
      ))}
      <Label x={TCX(0) + 24} y={CY + 490} center={false} size={48} start={wf(scene, 0, 'first')} color={RED}>first off</Label>
      {hdr(1, 'B', '50')}
      {body(1, 'the hat from 100, not the last', wf(scene, 1, 'hat'))}
      <div style={{ position: 'absolute', left: TCX(1) + 24, top: CY + 380, opacity: ease(f, wf(scene, 1, 'hat'), 8) }}><TagPill tag="100" dir={-1} color={HAT['100']} /></div>
      <Row x={TCX(1) + 24} y={CY + 520} size={56} parts={[['100 ÷ 2 =', wf(scene, 1, 'over', 0, -6)], ['50', wf(scene, 1, 'two'), RED]]} />
      {hdr(2, 'D', '60')}
      {body(2, 'the whole stick, but no hat walks all 120', wf(scene, 2, 'whole'))}
      <Row x={TCX(2) + 24} y={CY + 520} size={56} parts={[['120 ÷ 2 =', wf(scene, 2, 'over', 0, -6)], ['60', wf(scene, 2, 'two'), RED]]} />
      {hdr(3, 'E', '110')}
      {body(3, 'a distance in cm, not seconds', wf(scene, 3, 'longest'))}
      <Row x={TCX(3) + 24} y={CY + 400} size={56} parts={[['110 cm', wf(scene, 3, 'one'), RED]]} />
      <Row x={TCX(3) + 24} y={CY + 520} size={56} parts={[['still ÷ 2', wf(scene, 3, 'divide'), AMB]]} />
    </>
  );
};

// ---------- variant ----------
const VY = 470;
const VKX = 15.6;
const vpx = (cm: number) => 160 + VKX * cm;
const VANTS: AntS[] = [
  { cm: 20, dir: 1, tag: '20' },
  { cm: 35, dir: -1, tag: '35' },
  { cm: 60, dir: 1, tag: '60' },
  { cm: 85, dir: -1, tag: '85' },
];
const VMARKS = [0, 20, 35, 60, 85, 100];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1);
  const showAnts = f >= l2;
  const ants = VANTS.map((a, i) => ({ ...a, show: showAnts ? ease(f, wf(scene, 1, ['twenty', 'thirty-five', 'sixty', 'eighty-five'][i]) - 6, 8) : 0 }));
  return (
    <>
      <Stick y={VY} L={100} kx={VKX} ants={ants} labels={VMARKS.map((cm) => ({ cm, pulse: cm === 100 ? wf(scene, 0, 'one hundred') : undefined, start: cm === 0 || cm === 100 ? 0 : l2 }))} />
      <Chip x={160} y={640} start={wf(scene, 2, 'five')} color={GRN} size={52}>5 cm/s</Chip>
      <Chip x={480} y={640} start={wf(scene, 2, 'turn')} color={VIO} soft size={52}>turn when they meet</Chip>
      <Chip x={160} y={735} start={wf(scene, 2, 'when', 1)} color={AMB} size={52}>When is the stick empty?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 40, top: 130, width: 1300, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>
      A 100 centimeter stick. Ants at 20 and 60 walk right, ants at 35 and 85 walk left, all at 5 centimeters per second. They turn when they meet. When is the stick empty?
    </div>
    <Stick y={700} L={100} x0={110} kx={11} ants={VANTS} labels={VMARKS.map((cm) => ({ cm }))} />
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const end = lineEnd(scene, 3);
  const hl = bump(f, w(1, 'longest'), 50);
  const VB = (k: number, from: number, to: number, key: string, start: number, label: string, lc: number) => (
    <Bar k={k} from={from} to={to} color={VHAT[key]} start={start} dur={30} kx={VKX} hl={key === '85' ? hl : 0} text={[tx(label, start + 14)]} />
  );
  return (
    <>
      <Ruler labels={VMARKS} kx={VKX} L={100} />
      {VB(0, 20, 100, '20', w(0, 'eighty'), '80 cm', 0)}
      {VB(1, 60, 100, '60', w(0, 'forty'), '40 cm', 0)}
      {VB(2, 35, 0, '35', w(1, 'thirty-five'), '35 cm', 0)}
      {VB(3, 85, 0, '85', w(1, 'eighty-five'), '85 cm', 0)}
      <Row x={160} y={745} parts={[['85 ÷ 5 =', w(2, 'eighty-five')], ['17 s', L(3), OK]]} size={72} />
      <Confetti x={1500} y={330} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={200} y={190} w={1520} h={380} start={wf(scene, 0, 'act')} end={L2 + 400} color={VIO} />
      <Label x={960} y={230} start={wf(scene, 0, 'equal-speed')} end={L2 + 400} size={56} weight={900}>Same-speed bounces?</Label>
      <Label x={960} y={320} start={wf(scene, 0, 'act')} end={L2 + 400} size={56} weight={900} color={VIO}>Pretend they walk right through each other.</Label>
      <div style={{ position: 'absolute', left: 880, top: 420, opacity: ease(useCurrentFrame(), wf(scene, 0, 'walk'), 10) }}>
        <AntSvg dir={1} w={150} body="#9aa3b5" hat={HAT['100']} />
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Act out the hat swap!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-middle': Sol1Middle,
  'sol2-hats': Sol2Hats,
  'sol2-walks': Sol2Walks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the stick with four ants and their arrows. No times, no answer, no hats.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Drops', <span key="u" style={{ color: RED }}>Last?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Stick y={360} L={120} x0={30} kx={4.7} ants={START} icon={84} tagSize={40} />
      <div style={{ position: 'absolute', left: 30 + 4.7 * 120 - 60, top: 70, width: 120, height: 120, borderRadius: 60, background: AMB, color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.25)', transform: 'rotate(8deg)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
