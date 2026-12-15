import { Fragment as Frag } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';

import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-clock-shift-subsets';

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
type P = [number, number];

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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

type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const tile = (color: string, txt: React.ReactNode, solid = false) => (
  <span style={{ display: 'inline-block', border: `4px solid ${color}`, background: solid ? color : '#fff', color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</span>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; soft?: boolean; pulse?: number; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, soft = false, pulse, size = 50, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.2 * pl)})`, transformOrigin: '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** Arrow a→b that draws itself on (progress over `dur` frames from `start`). */
const Arr: React.FC<{ a: P; b: P; start: number; end?: number; color?: string; w?: number; dur?: number; dashed?: boolean }> = ({ a, b, start, end = INF, color = GRN, w = 7, dur = 16, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const o = 1 - ease(f, end - 7, 7);
  const ex = a[0] + (b[0] - a[0]) * p;
  const ey = a[1] + (b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => `${ex - 24 * Math.cos(ang + s)} ${ey - 24 * Math.sin(ang + s)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} strokeDasharray={dashed ? '14 12' : undefined} />
        {p > 0.85 && <path d={`M ${hd(0.5)} L ${ex} ${ey} L ${hd(-0.5)}`} />}
      </g>
    </svg>
  );
};

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; start: number; end?: number; color?: string; dashed?: boolean; size?: number }> = ({ x, y, w = 420, h = 110, tex, start, end = INF, color = GRN, dashed = false, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={color === GREY ? GREY : C.ink} />
    </div>
  );
};

const AMB = '#f59e0b';
const RC = [GRN, VIO, AMB];
const rc = (n: number) => RC[n % 3];
const GREYL = '#eef0f6';

/** Number tile centred at (x, y). `col` undefined = neutral grey; `solid` fills it. */
const Tile: React.FC<{ x: number; y: number; n: number | string; size?: number; col?: string; solid?: boolean; o?: number; s?: number; ring?: boolean }> = ({ x, y, n, size = 110, col, solid = false, o = 1, s = 1, ring = false }) => {
  const c = col ?? GREY;
  const on = solid && col;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: on ? c : '#fff', border: `5px solid ${c}`, color: on ? '#fff' : col ? c : C.ink,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.55), fontWeight: 900, opacity: o, transform: `scale(${s})`, boxShadow: ring ? `0 0 0 8px ${c}55` : '0 3px 10px rgba(30,40,80,0.08)' }}>
      {n}
    </div>
  );
};
/** Inline tile for EqSplit rows. */
const itl = (n: number | string, col: string, solid = true, size = 84) => (
  <span style={{ display: 'inline-flex', width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: solid ? col : '#fff', border: `5px solid ${col}`, color: solid ? '#fff' : col, alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.58), fontWeight: 900 }}>{n}</span>
);


// ---------- clock ----------
const rowX = (i: number, n = 12, pitch = 130) => 960 - ((n - 1) * pitch) / 2 + i * pitch;
const rowOf = (n: number, y: number, pitch = 130): P[] => Array.from({ length: n }, (_, i) => [rowX(i, n, pitch), y]);
const PAGE_BG = '#c9cfdd';
const spotPos = (i: number, n: number, cx: number, cy: number, R: number): P => [cx + R * Math.sin((2 * Math.PI * i) / n), cy - R * Math.cos((2 * Math.PI * i) / n)];

type St = 'off' | 'on' | 'ghost' | 'vio' | 'vioSoft' | 'ok';
const Spot: React.FC<{ x: number; y: number; n: number | string; size?: number; st?: St; o?: number; s?: number }> = ({ x, y, n, size = 84, st = 'off', o = 1, s = 1 }) => {
  const bg = st === 'on' ? GRN : st === 'vio' ? VIO : st === 'ok' ? OK : st === 'vioSoft' ? 'rgba(123,97,255,0.16)' : '#fff';
  const bd = st === 'on' ? GRN : st === 'vio' || st === 'vioSoft' ? VIO : st === 'ok' ? OK : PAGE_BG;
  const fg = st === 'on' || st === 'vio' || st === 'ok' ? '#fff' : st === 'vioSoft' ? VIO : st === 'ghost' ? GREY : C.ink;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: bg, border: `5px ${st === 'ghost' ? 'dashed' : 'solid'} ${st === 'ghost' ? GREY : bd}`, color: fg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o, transform: `scale(${s})`, boxShadow: st === 'ghost' ? 'none' : '0 3px 10px rgba(30,40,80,0.10)' }}>
      {n}
    </div>
  );
};

type SpotSt = { st?: St; o?: number; s?: number } | null;
/** n-spot clock: faint ring + spots. `spots(i)` gives each spot's style (null = not drawn). */
const Clock: React.FC<{ n?: number; cx: number; cy: number; R: number; size?: number; spots: (i: number) => SpotSt; start?: number; end?: number }> = ({ n = 13, cx, cy, R, size = 84, spots, start = -20, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={8} />
      </svg>
      {range(n).map((i) => {
        const sp = spots(i);
        if (!sp) return null;
        const [x, y] = spotPos(i, n, cx, cy, R);
        return <Spot key={i} x={x} y={y} n={i} size={size} st={sp.st} o={sp.o} s={sp.s} />;
      })}
    </div>
  );
};

/** Lit (green) dots on a set of spots, with an optional one-step slide ALONG THE ARC (clockwise) at `slide`. */
const Dots: React.FC<{ set: number[]; n?: number; cx: number; cy: number; R: number; size?: number; start: number; end?: number; slide?: number; dur?: number; col?: St; tags?: boolean; tagCol?: string }> = ({
  set, n = 13, cx, cy, R, size = 84, start, end = INF, slide, dur = 26, col = 'on', tags = false, tagCol = VIO,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  const p = slide === undefined ? 0 : ease(f, slide, dur);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {set.map((s) => {
        const ang = (2 * Math.PI * (s + p)) / n;
        const x = cx + R * Math.sin(ang), y = cy - R * Math.cos(ang);
        const [tx, ty] = [cx + (R + 72) * Math.sin(ang), cy - (R + 72) * Math.cos(ang)];
        return (
          <Frag key={s}>
            <Spot x={x} y={y} n={p < 0.5 ? s : (s + 1) % n} size={size} st={col} />
            {tags && p > 0.05 && <div style={{ position: 'absolute', left: tx - 60, top: ty - 30, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: tagCol, opacity: ease(f, (slide ?? 0) + 6, 8) }}>+1</div>}
          </Frag>
        );
      })}
    </div>
  );
};

const CX = 560, CY = 470, CR = 285;
const Clock13: React.FC<{ spots: (i: number) => SpotSt; start?: number; end?: number }> = ({ spots, start, end }) => <Clock cx={CX} cy={CY} R={CR} spots={spots} start={start} end={end} />;
const Lit13: React.FC<Omit<React.ComponentProps<typeof Dots>, 'cx' | 'cy' | 'R'>> = (p) => <Dots cx={CX} cy={CY} R={CR} {...p} />;

/** Arc arrow around a circle, clockwise, drawing itself on. */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; start: number; end?: number; color?: string; dur?: number; w?: number }> = ({ cx, cy, r, a0, a1, start, end = INF, color = VIO, dur = 24, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const a = a0 + (a1 - a0) * p;
  const pt = (t: number): P => [cx + r * Math.sin(t), cy - r * Math.cos(t)];
  const [sx, sy] = pt(a0), [ex, ey] = pt(a);
  const large = a - a0 > Math.PI ? 1 : 0;
  // travel direction (clockwise on screen) at angle a: (cos a, sin a)
  const tx = Math.cos(a), ty = Math.sin(a);
  const head = (s: number) => {
    const c = Math.cos(s), sn = Math.sin(s);
    const bx = -(tx * c - ty * sn), by = -(tx * sn + ty * c);
    return `${ex + 32 * bx} ${ey + 32 * by}`;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 8, 8) }} width={1920} height={1080}>
      <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey}`} />
        {p > 0.15 && <path d={`M ${head(0.5)} L ${ex} ${ey} L ${head(-0.5)}`} />}
      </g>
    </svg>
  );
};
const ang = (i: number, n = 13) => (2 * Math.PI * i) / n;

const CHOICES = ['312', '315', '316', '320', '328'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hit?: number; size?: number }> = ({ y, start, hit, size = 60 }) => {
  const f = useCurrentFrame();
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <>
      {CHOICES.map((c, i) => {
        const s = start(i);
        if (f < s) return null;
        const p = pop(f, s);
        const flash = 1 - ease(f, s + 8, 36);
        const win = hit !== undefined && f >= hit;
        const right = win && i === 2;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: right ? OK : '#fff', color: right ? '#fff' : i === 1 && !win ? RED : C.ink,
            border: `6px solid ${right ? OK : flash > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, opacity: win && !right ? 0.4 : 1, transform: `scale(${p * (1 + 0.12 * flash + (right ? 0.1 * pop(f, hit!) : 0))})`, boxShadow: flash > 0.05 ? `0 0 0 ${8 * flash}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: right ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}{i === 1 && !win && <span style={{ fontSize: size * 0.8 }}>?</span>}
            {right && <span>{'\u2713'}</span>}
          </div>
        );
      })}
    </>
  );
};

/** 13 remainder bins. vals[i] = text inside (null = empty). */
const Bins: React.FC<{ y: number; start: number; end?: number; vals: (string | null)[]; st: (i: number) => 'ok' | 'grey' | 'empty'; h?: number }> = ({ y, start, end = INF, vals, st, h = 220 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(13).map((i) => {
        const x = 960 + (i - 6) * 134;
        const s = st(i);
        const t = start + 4 + i * 2;
        return (
          <Frag key={i}>
            <div style={{ position: 'absolute', left: x - 56, top: y, width: 112, height: h, boxSizing: 'border-box', borderRadius: 18, background: s === 'ok' ? OK : s === 'grey' ? '#eef0f6' : '#fff', border: `5px ${s === 'empty' ? 'dashed' : 'solid'} ${s === 'ok' ? OK : s === 'grey' ? GREY : PAGE_BG}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: s === 'ok' ? '#fff' : GREY, transform: `scale(${pop(f, t)})`, transformOrigin: '50% 100%' }}>{vals[i]}</div>
            <div style={{ position: 'absolute', left: x - 56, top: y + h + 8, width: 112, textAlign: 'center', fontSize: 48, fontWeight: 900, color: s === 'ok' ? OK : C.ink }}>{i}</div>
          </Frag>
        );
      })}
    </div>
  );
};

const Sticky: React.FC<{ x: number; y: number; start: number; end?: number; done?: number; children: React.ReactNode; w?: number }> = ({ x, y, start, end = INF, done, children, w = 520 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = done !== undefined && f >= done;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', transform: `scale(${pop(f, start)}) rotate(-2deg)`, background: '#f1f2f6', border: `4px dashed ${GREY}`, borderRadius: 20, padding: '10px 24px', fontSize: 48, fontWeight: 800, color: GREY, textAlign: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {d ? <span style={{ color: OK }}>{'\u2713'} </span> : null}{children}
    </div>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; start: number }> = ({ x1, x2, y, color, start }) => {
  const f = useCurrentFrame();
  const m = (x1 + x2) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} Q ${x1} ${y + 26} ${m - 20} ${y + 26} L ${m} ${y + 40} L ${m + 20} ${y + 26} Q ${x2} ${y + 26} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, a(0, 0.55), 14);
  return (
    <>
      <Clock13 spots={(i) => (i === 0 ? null : { st: 'off' })} />
      <Lit13 set={[2, 5, 9]} start={0} slide={a(1, 0.55)} />
      <Label x={1360} y={190} start={4} size={64} color={GREY}>the tempting answer</Label>
      <div style={{ position: 'absolute', left: 1360 - 250, top: 270, width: 500, textAlign: 'center', fontSize: 230, fontWeight: 900, color: RED, lineHeight: 1, opacity: ease(f, 6, 10) }}>
        315
        {f < a(0, 0.5) && <span style={{ fontSize: 150 }}>?</span>}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={500} height={240}>
          <line x1={20} y1={190} x2={20 + 460 * strike} y2={50} stroke={RED} strokeWidth={16} strokeLinecap="round" />
        </svg>
      </div>
      <Eq x={1360} y={560} start={a(0, 0.75)} tex={T`4096\div13\approx315`} size={64} center color={GREY} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {rowOf(12, 170).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} size={86} />)}
      <Label x={960} y={290} start={-10} w={1640} size={64} weight={800}>
        How many subsets of <Tex tex={T`\{1,2,3,\dots,12\}`} size={64} />, including the <Mark on={a(1, 0.5)}>empty set</Mark>, have a sum that is a <Mark on={a(1, 0.8)}>multiple of 13</Mark>?
      </Label>
      <ChoiceRow y={600} start={(i) => (i < 3 ? a(2, 0.05 + i * 0.3) : i < 5 ? a(3, 0.08 + (i - 3) * 0.5) : 0)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tp = rowOf(12, 330);
  const inn = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1];
  return (
    <>
      <Win to={a(1, 0)}>
        {tp.map(([x, y], i) => {
          const t = a(0, 0.1 + i * 0.03);
          const flip = ease(f, t, 10);
          const on = inn[i] && f >= t + 8;
          return (
            <Frag key={i}>
              <Tile x={x} y={y} n={i + 1} col={on ? VIO : undefined} solid={!!on} o={0.35 + 0.65 * flip} />
              <div style={{ position: 'absolute', left: x - 50, top: y + 70, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900, color: on ? VIO : GREY, opacity: flip }}>{on ? 'in' : 'out'}</div>
            </Frag>
          );
        })}
        <Eq x={960} y={540} start={a(0, 0.55)} tex={T`2\times2\times\cdots\times2=2^{12}=4096`} size={76} center />
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Eq x={960} y={150} start={a(1, 0)} tex={T`2^{12}=4096`} size={70} center color={GREY} />
        <Eq x={960} y={280} start={a(1, 0.2)} tex={T`13,\ 26,\ 39,\ \dots`} size={90} center />
        <EqSplit x={960} y={470} center parts={[['\\{\\ \\}', a(1, 0.65)], [T`\to`, a(1, 0.72)], [tile(OK, 'sum 0'), a(1, 0.78)], [col(OK, T`\checkmark\ \text{counts}`), a(1, 0.9)]]} size={72} />
      </Win>
      <Win from={a(2, 0)}>
        <Label x={960} y={190} start={a(2, 0.3)} size={80} color={RED} weight={900}>{'\u2248'} 315 each?</Label>
        <Bins y={340} start={a(2, 0.02)} vals={range(13).map(() => null)} st={() => 'empty'} />
        <Label x={960} y={780} start={a(2, 0.15)} size={48} color={GREY}>13 piles, one for each remainder</Label>
      </Win>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; q: React.ReactNode; tiles: number; choices: boolean }> = ({ scene, q, tiles, choices }) => (
  <>
    <Label x={960} y={choices ? 140 : 105} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    {choices && <ChoiceRow y={225} start={() => -10} size={52} />}
    {!choices && rowOf(tiles, 240, 130).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} size={100} />)}
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} q={<>Subsets of <Tex tex={T`\{1,\dots,12\}`} size={52} /> with a sum that is a multiple of 13?</>} tiles={12} choices />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} q={<>Subsets of <Tex tex={T`\{1,\dots,6\}`} size={52} /> with a sum that is a multiple of 7?</>} tiles={6} choices={false} />;

// -- Solution 1
const SolClock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const z = ease(f, a(1, 0.25), 14);
  return (
    <>
      <Clock13
        start={a(0, 0.05)}
        spots={(i) => {
          if (i === 0) return f < a(1, 0.2) ? null : { st: 'ghost', o: 1 };
          const t = a(0, 0.2 + i * 0.05);
          return { st: 'off', o: ease(f, t, 8), s: pop(f, t) };
        }}
      />
      {f >= a(1, 0.25) && <Spot x={CX} y={CY - CR} n={0} st="ok" s={pop(f, a(1, 0.25))} o={z} />}
      <Box x={1440} y={220} w={720} h={120} tex={T`\text{set}=\{0,1,2,\dots,12\}`} start={a(1, 0.45)} color={VIO} size={52} />
      <Box x={1440} y={420} w={720} h={110} tex={T`+\,0\ \text{never changes a sum}`} start={a(2, 0.1)} color={GRN} size={52} />
      <Sticky x={1440} y={560} start={a(2, 0.45)}>undo it at the end</Sticky>
    </>
  );
};

const SolShift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const slide = a(1, 0.6);
  const showA = a(3, 0);
  return (
    <>
      <Clock13 spots={(i) => ({ st: 'off' })} />
      <ArcArrow cx={CX} cy={CY} r={CR + 62} a0={ang(0.3)} a1={ang(3.6)} start={a(0, 0.2)} end={a(1, 0)} />
      <Label x={1380} y={300} start={a(0, 0.25)} end={a(1, 0)} size={64} color={VIO} weight={900}>shift: one step clockwise</Label>
      <Lit13 set={[2, 5, 9]} start={a(1, 0.1)} end={showA} slide={slide} tags={f > a(2, 0.2)} />
      <EqSplit x={1010} y={190} parts={[[T`\{2,5,9\}`, a(1, 0.2)], [T`\to`, slide], [T`\{3,6,10\}`, slide + 20]]} size={64} end={showA} />
      <EqSplit x={1010} y={340} parts={[[T`2+5+9=16`, a(2, 0.2)]]} size={64} end={showA} />
      <Label x={1130} y={430} start={a(2, 0.55)} end={showA} size={64} color={VIO} weight={900} center={false}>{'\u2193'} +3</Label>
      <EqSplit x={1010} y={530} parts={[[T`3+6+10=19`, a(2, 0.65)]]} size={64} end={showA} />
      <Win from={showA} to={a(4, 0)}>
        <Lit13 set={[12]} start={showA} slide={a(3, 0.4)} dur={26} col="on" />
        <Eq x={1300} y={230} start={a(3, 0.3)} tex={T`12\to0`} size={80} center />
        <Eq x={1300} y={350} start={a(3, 0.5)} tex={col(VIO, T`\text{think }13`)} size={64} center />
        <Eq x={1300} y={470} start={a(3, 0.65)} tex={T`13\equiv0`} size={80} center />
      </Win>
      <Win from={a(4, 0)}>
        <Card x={1000} y={170} w={860} h={500} start={a(4, 0.05)} color={VIO} />
        <div style={{ position: 'absolute', left: 1000, top: 200, width: 860, textAlign: 'center', ...fadeUp(f, a(4, 0.1)) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: VIO, letterSpacing: 2 }}>THE RULE</div>
          <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.25, marginTop: 14 }}>
            <Tex tex={T`k`} size={72} /> numbers
          </div>
          <div style={{ fontSize: 100, fontWeight: 900, color: VIO, lineHeight: 1 }}>{'\u21D2'}</div>
          <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.25, padding: '0 20px' }}>each shift adds <span style={{ color: VIO }}>k</span> to the remainder</div>
        </div>
      </Win>
    </>
  );
};

const MARK = [3, 6, 9, 12, 2, 5, 8, 11, 1, 4, 7, 10, 0];
const RX = 1440, RY = 480, RR = 215;
const SolCycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const step = Math.max(8, Math.round((scene.lines[2].frames * 0.5) / 12));
  const t0 = a(2, 0.04);
  const jumpAt = (k: number) => (k === 0 ? a(1, 0.5) : t0 + (k - 1) * step);
  const cur = MARK.reduce((acc, _, k) => (f >= jumpAt(k) ? k : acc), -1);
  const doneAt = t0 + 12 * step;
  return (
    <>
      <Win to={a(3, 0)}>
        <Clock13 spots={() => ({ st: 'off' })} />
        <Lit13 set={[2, 5, 9]} start={0} end={doneAt + 14} />
        <Lit13 set={[1, 4, 8]} start={doneAt + 6} />
        <ArcArrow cx={CX} cy={CY} r={CR + 62} a0={ang(0.3)} a1={ang(0.3) + 2 * Math.PI * 0.97} start={a(0, 0.2)} end={a(1, 0.3)} dur={50} />
        <Label x={1380} y={300} start={a(0, 0.3)} end={a(1, 0.3)} size={64} color={VIO} weight={900}>13 shifts: back home</Label>
        <Eq x={RX} y={760} start={doneAt + 10} tex={col(OK, T`1+4+8=13\ \checkmark`)} size={64} center />

        <Clock n={13} cx={RX} cy={RY} R={RR} start={a(1, 0.2)} spots={(i) => {
          if (f < a(1, 0.2)) return null;
          const vis = MARK.findIndex((m, k) => m === i && f >= jumpAt(k));
          if (vis < 0) return { st: 'off' };
          return vis === cur ? { st: 'vio', s: 1 + 0.18 * (1 - ease(f, jumpAt(vis), 10)) } : { st: 'vioSoft' };
        }} />
        <Label x={RX} y={RY - RR - 110} start={a(1, 0.2)} size={48} color={VIO} weight={900}>remainder of the sum</Label>
        <Eq x={RX} y={RY - 62} start={a(1, 0.55)} end={t0} tex={T`16\equiv3`} size={64} center />
        <Eq x={RX} y={RY - 40} start={t0} tex={col(VIO, T`+3`)} size={72} center />
      </Win>
      <Win from={a(3, 0)} to={a(5, 0)}>
        <Eq x={960} y={230} start={a(3, 0.2)} tex={T`j\text{ jumps of }k:\ \ j\times k=13,\,26,\,39,\dots?`} size={64} center />
        <Eq x={960} y={420} start={a(4, 0.1)} tex={col(VIO, T`13\text{ is prime}`)} size={80} center />
        <Eq x={960} y={560} start={a(4, 0.45)} tex={T`1\le k\le12\ \Rightarrow\ \text{only }j=13`} size={64} center />
      </Win>
      <Win from={a(5, 0)}>
        {MARK.map((m, k) => {
          const [x, y] = spotPos(k, 13, 560, 470, 270);
          const z = m === 0;
          const t = a(5, 0.05 + k * 0.02);
          return <Spot key={k} x={x} y={y} n={m} size={88} st={z && f > a(5, 0.7) ? 'ok' : 'vioSoft'} s={pop(f, t) * (z && f > a(5, 0.7) ? 1.2 : 1)} o={ease(f, t, 6)} />;
        })}
        <Label x={560} y={445} start={a(5, 0.2)} size={52} color={GREY}>one cycle</Label>
        <Label x={1380} y={300} start={a(5, 0.3)} size={72} weight={900}>13 subsets</Label>
        <Label x={1380} y={430} start={a(5, 0.6)} size={64} weight={900} color={OK}>exactly 1 with remainder 0</Label>
      </Win>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const X = 1010;
  return (
    <>
      <Clock13 spots={() => ({ st: 'off' })} />
      <Lit13 set={range(13)} start={a(0, 0.3)} />
      <Eq x={X} y={125} start={a(0, 0.5)} tex={T`2^{13}=8192`} size={64} />
      <Chip x={X} y={215} start={a(1, 0.3)} color={VIO} soft size={50}>{'\u2205'}</Chip>
      <Chip x={X + 150} y={215} start={a(1, 0.4)} color={VIO} soft size={50}>{'{0,\u2026,12}'}</Chip>
      <Label x={X + 590} y={218} start={a(1, 0.6)} size={52} color={VIO} weight={900}>{'\u21BB'} stay put</Label>
      <Eq x={X} y={310} start={a(2, 0.15)} tex={T`8192-2=8190`} size={60} />
      <Eq x={X} y={395} start={a(2, 0.5)} tex={T`8190\div13=630\text{ cycles}`} size={60} />
      <Eq x={X} y={475} start={a(3, 0.3)} tex={col(OK, T`630\text{ with remainder }0`)} size={60} />
      <Eq x={X} y={550} start={a(4, 0.15)} tex={T`\varnothing:\ \text{sum }0\ \checkmark`} size={56} />
      <Eq x={X} y={620} start={a(4, 0.45)} tex={T`0+1+\cdots+12=78=6\times13\ \checkmark`} size={48} />
      <Box x={1380} y={760} w={560} h={110} tex={T`630+2=632`} start={a(5, 0.3)} color={GRN} size={64} />
    </>
  );
};

const SolHalve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 1);
  return (
    <>
      <Win to={a(1, 0)}>
        <Chip x={640} y={170} start={a(0, 0.1)} color={VIO} soft center size={60}>{'{2, 11}'}</Chip>
        <Chip x={1300} y={170} start={a(0, 0.25)} color={VIO} soft center size={60}>{'{0, 2, 11}'}</Chip>
        <Eq x={640} y={285} start={a(0, 0.4)} tex={T`2+11=13`} size={60} center />
        <Eq x={1300} y={285} start={a(0, 0.5)} tex={T`0+2+11=13`} size={60} center />
        <Brace x1={470} x2={1470} y={380} color={OK} start={a(0, 0.55)} />
        <Label x={960} y={440} start={a(0, 0.65)} size={60} color={OK} weight={900}>same sum</Label>
        <Sticky x={960} y={560} start={a(0, 0.3)} done={a(0, 0.8)} w={620}>undo the zero</Sticky>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <EqSplit x={960} y={190} center parts={[[T`632\div2=`, a(1, 0.05)], [col(OK, '316'), a(1, 0.78)]]} size={130} />
        <ChoiceRow y={480} start={(i) => a(1, 0.05 + i * 0.04)} hit={hit} />
        <Confetti x={960} y={330} start={hit} seed={7} />
      </Win>
      <Chime start={hit} />
      <Win from={a(2, 0)}>
        <Eq x={960} y={140} start={a(2, 0.1)} tex={T`630\div2=315`} size={80} center />
        <Bins y={300} start={a(2, 0.05)} vals={range(13).map((i) => (i === 0 ? '316' : '315'))} st={(i) => (i === 0 ? 'ok' : 'grey')} />
        <Label x={960} y={700} start={a(2, 0.4)} size={52} color={GREY}>remainder 0 has the extra one</Label>
      </Win>
    </>
  );
};

// -- Solution 2
const LX = (k: number) => 145 + 54 * k;
const COUNTS = [1, 0, 6, 16, 39, 60, 72, 60, 39, 16, 6, 0, 1];
const Ladder: React.FC<{ show: (k: number) => number | null; hl?: { k: number; at: number }; sizeOf?: number }> = ({ show, hl }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={300} y1={LX(0) - 24} x2={300} y2={LX(12) + 24} stroke={PAGE_BG} strokeWidth={10} strokeLinecap="round" />
        <line x1={560} y1={LX(0) - 24} x2={560} y2={LX(12) + 24} stroke={PAGE_BG} strokeWidth={10} strokeLinecap="round" />
        {range(13).map((k) => <line key={k} x1={300} y1={LX(k)} x2={560} y2={LX(k)} stroke={PAGE_BG} strokeWidth={8} />)}
      </svg>
      {range(13).map((k) => {
        const s = show(k);
        const shown = s !== null && f >= s;
        const h = hl && hl.k === k && f >= hl.at;
        const pl = h ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - hl!.at) / 24)) : 1;
        return (
          <Frag key={k}>
            <div style={{ position: 'absolute', left: 40, top: LX(k) - 28, width: 215, textAlign: 'right', fontSize: 48, fontWeight: 900, color: GREY, lineHeight: '56px', whiteSpace: 'nowrap' }}>size {k}</div>
            <div style={{ position: 'absolute', left: 595, top: LX(k) - 25, width: 130, height: 54, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${h ? OK : shown ? GRN : PAGE_BG}`, background: h ? OK : '#fff', color: h ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${shown ? pop(f, s!) * pl : 1})`, lineHeight: 1 }}>{shown ? COUNTS[k] : ''}</div>
          </Frag>
        );
      })}
    </>
  );
};

const Sol2Rule: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Ladder show={() => null} />
      <Eq x={800} y={115} start={a(1, 0.15)} tex={T`\dbinom{13}{k}\text{ ways}`} size={64} />
      <Eq x={800} y={305} start={a(1, 0.55)} tex={T`\text{one in }13\text{ has remainder }0`} size={56} />
      <Box x={1300} y={445} w={860} h={84} tex={T`\text{skip }0:\ \text{size }k\text{ from }1..12`} start={a(2, 0.15)} color={VIO} size={48} />
      <Box x={1300} y={540} w={860} h={84} tex={T`\text{use }0:\ \text{size }k{-}1\text{ from }1..12`} start={a(2, 0.4)} color={GRN} size={48} />
      <Eq x={800} y={612} start={a(3, 0.1)} tex={T`a_k=\text{good subsets of }1..12\text{ of size }k`} size={48} color={GREY} />
      <Box x={1260} y={752} w={920} h={170} tex={T`a_k+a_{k-1}=\dbinom{13}{k}\div13`} start={a(3, 0.45)} color={GRN} size={56} />
    </>
  );
};

const ROWS: { k: number; tex: string; l: number; t: number }[] = [
  { k: 0, tex: T`\text{just }\varnothing`, l: 0, t: 0.1 },
  { k: 1, tex: T`13\div13=1,\ 1-1=0`, l: 0, t: 0.55 },
  { k: 2, tex: T`78\div13=6,\ 6-0=6`, l: 1, t: 0.2 },
  { k: 3, tex: T`286\div13=22,\ 22-6=16`, l: 2, t: 0.1 },
  { k: 4, tex: T`715\div13=55,\ 55-16=39`, l: 2, t: 0.55 },
  { k: 5, tex: T`1287\div13=99,\ 99-39=60`, l: 3, t: 0.1 },
  { k: 6, tex: T`1716\div13=132,\ 132-60=72`, l: 3, t: 0.55 },
];
const Sol2Climb: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const ts = ROWS.map((r) => a(r.l, r.t));
  const PX = 1600, PY = 470, PR = 190;
  return (
    <>
      <Ladder show={(k) => (k <= 6 ? ts[k] + 20 : null)} />
      {ROWS.map((r) => <Eq key={r.k} x={760} y={LX(r.k) - 34} start={ts[r.k]} tex={r.tex} size={48} />)}
      <Win from={a(1, 0.3)} to={a(2, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {range(6).map((j) => {
            const [x1, y1] = spotPos(j + 1, 13, PX, PY, PR), [x2, y2] = spotPos(12 - j, 13, PX, PY, PR);
            return <ChordLine key={j} x1={x1} y1={y1} x2={x2} y2={y2} start={a(1, 0.6 + j * 0.06)} />;
          })}
        </svg>

        <Clock n={13} cx={PX} cy={PY} R={PR} size={80} spots={(i) => ({ st: 'off' })} start={a(1, 0.3)} />
      </Win>
    </>
  );
};
const ChordLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={OK} strokeWidth={9} strokeLinecap="round" />;
};

const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tm = (k: number) => a(1, 0.1 + (5 - k) * 0.11); // k = 0..5 ; mirror rung 12-k fills
  return (
    <>
      <Ladder show={(k) => (k <= 6 ? 0 : tm(12 - k) + 12)} hl={{ k: 2, at: a(3, 0.45) }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(6).map((k) => {
          const b = 40 + (5 - k) * 36;
          const p = ease(f, tm(k), 16);
          return <path key={k} d={`M 730 ${LX(k)} C ${730 + b} ${LX(k)} ${730 + b} ${LX(12 - k)} 730 ${LX(12 - k)}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
      </svg>
      <Eq x={1000} y={140} start={a(0, 0.3)} tex={T`1+2+\cdots+12=78=6\times13`} size={48} />
      <Eq x={1000} y={250} start={a(1, 0.55)} tex={T`\{1,12\}\ \leftrightarrow\ \text{the other }10`} size={52} />
      <Eq x={930} y={400} start={a(2, 0.3)} tex={T`2\times(1+0+6+16+39+60)=244`} size={48} />
      <Eq x={1000} y={500} start={a(2, 0.65)} tex={col(OK, T`244+72=316\ \checkmark`)} size={64} />
      <Label x={1300} y={640} start={a(3, 0.5)} size={56} color={OK} weight={900}>6 good pairs</Label>
      <Eq x={1300} y={725} start={a(3, 0.6)} tex={T`1{+}12,\ 2{+}11,\ \dots,\ 6{+}7`} size={48} center color={GREY} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; head: string; big: string; strike?: boolean; hc?: string }> = ({ x, y, w, h, start, end = INF, head, big, strike = false, hc = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${hc}`, borderRadius: 30, overflow: 'hidden', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ background: hc, color: '#fff', fontSize: 48, fontWeight: 900, padding: '8px 0', textAlign: 'center' }}>{head}</div>
      <div style={{ textAlign: 'center', fontSize: 130, fontWeight: 900, color: hc, lineHeight: 1.3, position: 'relative' }}>
        {big}
        {strike && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h}><line x1={w * 0.25} y1={150} x2={w * 0.25 + (w * 0.5) * ease(f, start + 12, 12)} y2={20} stroke={RED} strokeWidth={14} strokeLinecap="round" /></svg>}
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win to={a(2, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={a(0, 0.05)} head="Choice B" big="315" />
        <Eq x={1260} y={170} start={a(0, 0.35)} tex={T`316-1=315`} size={72} />
        <Label x={1260} y={270} start={a(0, 0.55)} size={52} color={RED} weight={900} center={false}>left out the empty set</Label>
        <Eq x={1110} y={480} start={a(1, 0.15)} tex={T`4096\div13\approx315.08`} size={64} />
        <Eq x={1110} y={580} start={a(1, 0.5)} tex={col(RED, T`\text{rounded down: }315`)} size={64} />
        <Label x={960} y={730} start={a(1, 0.8)} size={72} weight={900} color={GREY}>close {'\u2260'} equal</Label>
      </Win>
      <Win from={a(2, 0)} to={a(4, 0)}>
        <Bins y={250} start={a(2, 0.05)} vals={range(13).map((i) => (i === 0 ? '316' : '315'))} st={(i) => (i === 0 ? 'ok' : 'grey')} />
        <Eq x={960} y={640} start={a(3, 0.15)} tex={T`4096-12\times315=316`} size={72} center />
        <Eq x={960} y={740} start={a(3, 0.6)} tex={T`316+12\times315=4096`} size={52} center color={GREY} />
      </Win>
      <Win from={a(4, 0)}>
        {[['A', '312', 420], ['D', '320', 960], ['E', '328', 1500]].map(([h, v, x], i) => (
          <Frag key={h as string}>
            <TrapCard x={x as number} y={200} w={440} h={250} start={a(4, 0.05 + i * 0.12)} head={`Choice ${h}`} big={v as string} />
            <Label x={x as number} y={470} start={a(4, 0.3 + i * 0.12)} size={110} color={RED} weight={900}>{'\u2717'}</Label>
          </Frag>
        ))}
        <Label x={960} y={650} start={a(4, 0.45)} size={64} color={GREY} weight={900}>guesses near the even split</Label>
        <Label x={960} y={740} start={a(4, 0.6)} size={56} color={RED} weight={900}>they don't fit</Label>
      </Win>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Clock n={7} cx={CX} cy={CY} R={250} start={a(0, 0.1)} spots={() => ({ st: 'off' })} />
      <Card x={1000} y={200} w={840} h={530} start={a(0, 0.05)} color={VIO} />
      <div style={{ position: 'absolute', left: 1040, top: 230, width: 760, fontSize: 56, fontWeight: 800, lineHeight: 1.3, opacity: ease(useCurrentFrame(), a(0, 0.1), 12) }}>
        Take the numbers <Tex tex={T`1,2,\dots,6`} size={56} />.<br /><span style={{ opacity: ease(useCurrentFrame(), a(1, 0.05), 12) }}>How many subsets, including the <Mark on={a(1, 0.4)}>empty set</Mark>, have a sum that is a <Mark on={a(1, 0.8)}>multiple of 7</Mark>?</span>
      </div>
    </>
  );
};

const GRID: { lab: string; sets: string[] }[] = [
  { lab: '', sets: ['\u2205'] },
  { lab: '3 pairs', sets: ['{1, 6}', '{2, 5}', '{3, 4}'] },
  { lab: '2 triples', sets: ['{1, 2, 4}', '{3, 5, 6}'] },
  { lab: '3 groups of 4', sets: ['{1, 2, 5, 6}', '{1, 3, 4, 6}', '{2, 3, 4, 5}'] },
  { lab: 'all six', sets: ['{1, 2, 3, 4, 5, 6}'] },
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 2);
  return (
    <>
      <Win to={a(3, 0)}>
        <Clock n={7} cx={CX} cy={CY} R={250} start={0} spots={() => ({ st: 'off' })} />
        <Dots set={range(7)} n={7} cx={CX} cy={CY} R={250} start={a(0, 0.1)} />
        <Eq x={1060} y={190} start={a(0, 0.3)} tex={T`2^7=128`} size={72} />
        <Eq x={1060} y={300} start={a(0, 0.7)} tex={T`128-2=126`} size={72} />
        <Eq x={1060} y={430} start={a(1, 0.1)} tex={T`126\div7=18`} size={72} />
        <Eq x={1060} y={540} start={a(1, 0.6)} tex={T`18+2=20`} size={72} />
        <Box x={1360} y={720} w={560} h={130} tex={col(OK, T`20\div2=10`)} start={a(2, 0.5)} color={OK} size={80} />
        <Confetti x={1360} y={700} start={hit} seed={11} />
      </Win>
      <Chime start={hit} />
      <Win from={a(3, 0)}>
        {GRID.map((g, r) => {
          const y = 130 + r * 105;
          return (
            <Frag key={r}>
              <Label x={200} y={y + 4} start={a(3, 0.05 + r * 0.12)} size={48} color={GREY} weight={900} center={false}>{g.lab}</Label>
              {g.sets.map((s, i) => {
                const x = 520 + [0, 250, 530][i] + (g.sets.length === 3 && i === 1 ? 0 : 0);
                return <Chip key={i} x={720 + i * 340} y={y} start={a(3, 0.1 + r * 0.12 + i * 0.04)} color={VIO} soft size={48}>{s}</Chip>;
              })}
            </Frag>
          );
        })}
        <Eq x={720} y={690} start={a(3, 0.7)} tex={T`1+3+2+3+1=10`} size={64} />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win to={a(1, 0)}>
        <Clock13 spots={() => ({ st: 'off' })} />
        <Lit13 set={[2, 5, 9]} start={a(0, 0.05)} slide={a(0, 0.3)} />
        <Card x={1000} y={170} w={860} h={430} start={a(0, 0.1)} color={VIO} />
        <div style={{ position: 'absolute', left: 1030, top: 200, width: 800, textAlign: 'center', ...fadeUp(f, a(0, 0.15)) }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: VIO, letterSpacing: 2 }}>KEY IDEA</div>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.2, marginTop: 20 }}>Shift around a <span style={{ color: VIO }}>prime</span> clock.</div>
          <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25, marginTop: 24, opacity: ease(f, a(0, 0.5), 12) }}>
            <span style={{ color: GRN }}>Each cycle hits every remainder once.</span>
          </div>
        </div>
      </Win>
      <Win from={a(1, 0)}>
        <Chip x={620} y={230} start={a(1, 0.1)} color={VIO} soft center size={72}>{'\u2205'}</Chip>
        <Chip x={1180} y={230} start={a(1, 0.2)} color={VIO} soft center size={72}>{'{0,\u2026,12}'}</Chip>
        <Label x={900} y={400} start={a(1, 0.35)} size={72} weight={900} color={VIO}>{'\u21BB'} stay put</Label>
        <Label x={900} y={540} start={a(1, 0.6)} w={1500} size={64} weight={900} color={OK}>the extra for the remainder-0 pile</Label>
      </Win>
      <SignOff start={a(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-clock': SolClock,
  'sol1-shift': SolShift,
  'sol1-cycle': SolCycle,
  'sol1-count': SolCount,
  'sol1-halve': SolHalve,
  'sol2-rule': Sol2Rule,
  'sol2-climb': Sol2Climb,
  'sol2-mirror': Sol2Mirror,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 13-spot clock with {2,5,9} lit and a shift arrow. No answer, no choices.
export const Thumb: React.FC = () => {
  const c = 320, R = 245, r = 44;
  const lit = [2, 5, 9];
  const p = (i: number): P => spotPos(i, 13, c, c, R);
  const ar = 170, a0 = ang(1.2), a1 = ang(4.3);
  const [sx, sy] = [c + ar * Math.sin(a0), c - ar * Math.cos(a0)];
  const [ex, ey] = [c + ar * Math.sin(a1), c - ar * Math.cos(a1)];
  const tx = Math.cos(a1), ty = Math.sin(a1);
  const hd = (s: number) => { const cs = Math.cos(s), sn = Math.sin(s); return `${ex - 44 * (tx * cs - ty * sn)} ${ey - 44 * (tx * sn + ty * cs)}`; };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="a"><span style={{ color: RED }}>315</span>?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <circle cx={c} cy={c} r={R} fill="none" stroke="#dde1ec" strokeWidth={10} />
        {range(13).map((i) => {
          const [x, y] = p(i);
          const on = lit.includes(i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={on ? GRN : '#fff'} stroke={on ? GRN : '#c9cfdd'} strokeWidth={6} />
              <text x={x} y={y + 17} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={50} fill={on ? '#fff' : '#333'}>{i}</text>
            </g>
          );
        })}
        <path d={`M ${sx} ${sy} A ${ar} ${ar} 0 0 1 ${ex} ${ey}`} fill="none" stroke={VIO} strokeWidth={18} strokeLinecap="round" />
        <path d={`M ${hd(0.55)} L ${ex} ${ey} L ${hd(-0.55)}`} fill="none" stroke={VIO} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
