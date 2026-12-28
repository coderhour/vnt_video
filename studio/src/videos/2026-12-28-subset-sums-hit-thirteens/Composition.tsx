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
import WORDS from './words.json';

export const SLUG = '2026-12-28-subset-sums-hit-thirteens';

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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase is not spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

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
        const dt = R + 62 + 34 * Math.abs(Math.sin(ang));
        const [tx, ty] = [cx + dt * Math.sin(ang), cy - dt * Math.cos(ang)];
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

const CHOICES = ['316', '320', '630', '632', '4096'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hit?: number; size?: number; flashAt?: (i: number) => number }> = ({ y, start, hit, size = 60, flashAt }) => {
  const f = useCurrentFrame();
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <>
      {CHOICES.map((c, i) => {
        const s = start(i);
        if (f < s) return null;
        const p = pop(f, s);
        const fa = flashAt ? flashAt(i) : s;
        const flash = f >= fa ? 1 - ease(f, fa + 8, 36) : 0;
        const win = hit !== undefined && f >= hit;
        const right = win && i === 0;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: right ? OK : '#fff', color: right ? '#fff' : C.ink,
            border: `6px solid ${right ? OK : flash > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, opacity: win && !right ? 0.4 : 1, transform: `scale(${p * (1 + 0.12 * flash + (right ? 0.1 * pop(f, hit!) : 0))})`, boxShadow: flash > 0.05 ? `0 0 0 ${8 * flash}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: right ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}
            {right && <span>{'\u2713'}</span>}
          </div>
        );
      })}
    </>
  );
};

/** n remainder bins. vals[i] = text inside (null = empty). */
const Bins: React.FC<{ y: number; start: number; end?: number; vals: (string | null)[]; st: (i: number) => 'ok' | 'grey' | 'empty'; h?: number; n?: number }> = ({ y, start, end = INF, vals, st, h = 220, n = 13 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(n).map((i) => {
        const x = 960 + (i - (n - 1) / 2) * 134;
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
  const six = wf(scene, 0, 'six');
  const wrong = wf(scene, 0, 'wrong');
  const strike = ease(f, wrong, 14);
  return (
    <>
      <Clock13 spots={(i) => (i === 0 ? null : { st: 'off' })} />
      <Lit13 set={[2, 5, 9]} start={0} slide={wf(scene, 0, "here's")} />
      <Label x={1360} y={190} start={4} size={64} color={GREY}>the tempting answer</Label>
      <div style={{ position: 'absolute', left: 1360 - 250, top: 270, width: 500, textAlign: 'center', fontSize: 230, fontWeight: 900, color: RED, lineHeight: 1, opacity: ease(f, six, 10) }}>
        632
        {f < wrong && <span style={{ fontSize: 150 }}>?</span>}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={500} height={240}>
          {strike > 0 && <line x1={20} y1={190} x2={20 + 460 * strike} y2={190 - 140 * strike} stroke={RED} strokeWidth={16} strokeLinecap="round" />}
        </svg>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const rd = [wf(scene, 1, 'a'), wf(scene, 1, 'b'), wf(scene, 1, 'c'), wf(scene, 2, 'd'), wf(scene, 2, 'e')];
  return (
    <>
      {rowOf(12, 170).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} size={86} />)}
      <Label x={960} y={290} start={-10} w={1640} size={64} weight={800}>
        How many subsets of <Tex tex={T`\{1,2,3,\dots,12\}`} size={64} />, including the <Mark on={wf(scene, 0, 'empty')}>empty set</Mark>, have a sum that is a <Mark on={wf(scene, 0, 'multiple')}>multiple of 13</Mark>?
      </Label>
      <ChoiceRow y={600} start={() => -10} flashAt={(i) => rd[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tp = rowOf(12, 330);
  const inn = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1];
  const t315 = wf(scene, 2, 'three hundred fifteen');
  return (
    <>
      <Win to={a(1, 0)}>
        {tp.map(([x, y], i) => {
          const t = wf(scene, 0, 'in') + i * 3;
          const flip = ease(f, t, 10);
          const on = inn[i] && f >= t + 8;
          return (
            <Frag key={i}>
              <Tile x={x} y={y} n={i + 1} col={on ? VIO : undefined} solid={!!on} o={0.35 + 0.65 * flip} />
              <div style={{ position: 'absolute', left: x - 50, top: y + 70, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900, color: on ? VIO : GREY, opacity: flip }}>{on ? 'in' : 'out'}</div>
            </Frag>
          );
        })}
        <EqSplit x={960} y={540} center parts={[[T`2\times2\times\cdots\times2=2^{12}=`, wf(scene, 0, 'two')], [T`4096`, wf(scene, 0, 'four')]]} size={76} />
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Eq x={960} y={150} start={a(1, 0)} tex={T`2^{12}=4096`} size={70} center color={GREY} />
        <EqSplit x={960} y={280} center parts={[[T`13,`, wf(scene, 1, 'thirteen')], [T`26,`, wf(scene, 1, 'twenty six')], [T`39,\ \dots`, wf(scene, 1, 'thirty nine')]]} size={90} />
        <EqSplit x={960} y={470} center parts={[['\\{\\ \\}', wf(scene, 1, 'empty')], [T`\to`, wf(scene, 1, 'sum')], [tile(OK, 'sum 0'), wf(scene, 1, 'zero')], [col(OK, T`\checkmark\ \text{counts}`), wf(scene, 1, 'counts')]]} size={72} />
      </Win>
      <Win from={a(2, 0)}>
        <EqSplit x={960} y={100} center parts={[[T`4096\div13\approx`, wf(scene, 2, 'split')], [T`315`, t315]]} size={64} />
        <Label x={960} y={215} start={t315} size={80} color={RED} weight={900}>{'\u2248'} 315 each{f >= wf(scene, 2, 'but') ? '?' : ''}</Label>
        <Bins y={340} start={a(2, 0.02)} vals={range(13).map(() => null)} st={() => 'empty'} />
        <Label x={960} y={780} start={a(2, 0.15)} size={48} color={GREY}>13 piles, one for each remainder</Label>
      </Win>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; q: React.ReactNode; tiles: number; choices: boolean }> = ({ scene, q, tiles, choices }) => (
  <>
    <Label x={960} y={choices ? 140 : 118} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    {choices && <ChoiceRow y={225} start={() => -10} size={52} />}
    {!choices && rowOf(tiles, 255, 130).map(([x, y], i) => <Tile key={i} x={x} y={y} n={i + 1} size={100} />)}
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} q={<>Subsets of <Tex tex={T`\{1,\dots,12\}`} size={52} /> (with the empty set): sum a multiple of 13?</>} tiles={12} choices />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} q={<>Subsets of <Tex tex={T`\{1,\dots,10\}`} size={52} /> (with the empty set): sum a multiple of 11?</>} tiles={10} choices={false} />;

// -- Solution 1
const SolClock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tz = wf(scene, 1, 'zero');
  return (
    <>
      <Clock13
        start={a(0, 0.05)}
        spots={(i) => {
          if (i === 0) return null;
          const t = a(0, 0.2 + i * 0.05);
          return { st: 'off', o: ease(f, t, 8), s: pop(f, t) };
        }}
      />
      {f >= tz && <Spot x={CX} y={CY - CR} n={0} st="ok" s={pop(f, tz)} o={ease(f, tz, 14)} />}
      <Box x={1440} y={220} w={720} h={120} tex={T`\text{set}=\{0,1,2,\dots,12\}`} start={wf(scene, 1, 'add')} color={VIO} size={52} />
      <Box x={1440} y={420} w={720} h={110} tex={T`+\,0\ \text{never changes a sum}`} start={wf(scene, 2, 'zero')} color={GRN} size={52} />
      <Sticky x={1440} y={560} start={wf(scene, 2, 'take')}>undo it at the end</Sticky>
    </>
  );
};

const SolShift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const slide = wf(scene, 1, 'shift');
  const showA = wf(scene, 3, 'wraps'); // keep the +3 on screen for 2 s
  return (
    <>
      <Clock13 spots={() => ({ st: 'off' })} />
      {range(13).map((i) => <ArcArrow key={i} cx={CX} cy={CY} r={CR - 75} a0={ang(i + 0.15)} a1={ang(i + 0.85)} start={wf(scene, 0, 'moving') + i} end={a(1, 0)} w={8} />)}
      <Label x={1380} y={300} start={wf(scene, 0, 'shift')} end={a(1, 0)} size={64} color={VIO} weight={900}>shift: one step clockwise</Label>
      <Lit13 set={[2, 5, 9]} start={wf(scene, 1, 'two')} end={showA} slide={slide} tags={f > wf(scene, 2, 'moved')} />
      <EqSplit x={1010} y={190} parts={[[T`\{2,5,9\}`, wf(scene, 1, 'two')], [T`\to`, slide], [T`\{3,6,10\}`, wf(scene, 1, 'three')]]} size={64} end={showA} />
      <EqSplit x={1010} y={340} parts={[[T`2+5+9=`, wf(scene, 2, 'sum')], [T`16`, wf(scene, 2, 'sixteen')]]} size={64} end={showA} />
      <Label x={1130} y={430} start={wf(scene, 2, 'so')} end={showA} size={64} color={VIO} weight={900} center={false}>{'\u2193'} +3</Label>
      <EqSplit x={1010} y={530} parts={[[T`3+6+10=`, wf(scene, 2, 'now')], [T`19`, wf(scene, 2, 'nineteen')]]} size={64} end={showA} />
      <Win from={showA} to={a(4, 0)}>
        <Lit13 set={[12]} start={showA} slide={wf(scene, 3, 'around')} dur={26} col="on" />
        <Eq x={1300} y={230} start={wf(scene, 3, 'wraps')} tex={T`12\to0`} size={80} center />
        <Eq x={1300} y={350} start={wf(scene, 3, 'thirteen')} tex={col(VIO, T`\text{think }13`)} size={64} center />
        <Eq x={1300} y={470} start={wf(scene, 3, 'remainders')} tex={T`13\equiv0`} size={80} center />
      </Win>
      <Win from={a(4, 0)}>
        <Card x={1000} y={170} w={860} h={500} start={a(4, 0.05)} color={VIO} />
        <div style={{ position: 'absolute', left: 1000, top: 200, width: 860, textAlign: 'center', ...fadeUp(f, wf(scene, 4, 'k')) }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 2 }}>THE RULE</div>
          <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.25, marginTop: 14 }}>
            <Tex tex={T`k`} size={72} /> numbers
          </div>
          <div style={{ fontSize: 100, fontWeight: 900, color: VIO, lineHeight: 1 }}>{'\u21D2'}</div>
        </div>
        <div style={{ position: 'absolute', left: 1000, top: 460, width: 860, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.25, padding: '0 20px', boxSizing: 'border-box', ...fadeUp(f, wf(scene, 4, 'each')) }}>
          each shift adds <span style={{ color: VIO }}>k</span> to the remainder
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
  const tOur = wf(scene, 1, 'adds');
  const t0 = wf(scene, 2, 'lands');
  const tTw = wf(scene, 2, 'twelfth');
  const step = (tTw - t0) / 11; // jump 12 (to remainder 0) lands on "twelfth"
  const jumpAt = (k: number) => (k === 0 ? wf(scene, 1, 'three') : Math.round(t0 + (k - 1) * step));
  const cur = MARK.reduce((acc, _, k) => (f >= jumpAt(k) ? k : acc), -1);
  const tRing = wf(scene, 5, 'different');
  const tZero = wf(scene, 5, 'remainder');
  const tJ = wf(scene, 3, 'thirteen'); // keeps 1 + 4 + 8 = 13 up for 2 s
  return (
    <>
      <Win to={tJ}>
        <Clock13 spots={() => ({ st: 'off' })} />
        <Lit13 set={[2, 5, 9].map((x) => (x + Math.max(cur, 0)) % 13)} start={0} />
        <ArcArrow cx={CX} cy={CY} r={CR + 62} a0={ang(2)} a1={ang(2) + 2 * Math.PI * 0.97} start={wf(scene, 0, 'shift')} end={tOur} dur={50} />
        <Label x={1380} y={300} start={wf(scene, 0, 'thirteen')} end={tOur} size={64} color={VIO} weight={900}>13 shifts: back home</Label>
        <EqSplit x={RX} y={735} center parts={[[col(OK, T`1+4+8=`), wf(scene, 2, 'sum')], [col(OK, T`13\ \checkmark`), wf(scene, 2, 'thirteen', 0, 0, 1)]]} size={64} />

        <Clock n={13} cx={RX} cy={RY} R={RR} start={tOur} spots={(i) => {
          if (f < tOur) return null;
          const vis = MARK.findIndex((m, k) => m === i && f >= jumpAt(k));
          if (vis < 0) return { st: 'off' };
          return vis === cur ? { st: 'vio', s: 1 + 0.18 * (1 - ease(f, jumpAt(vis), 10)) } : { st: 'vioSoft' };
        }} />
        <Label x={RX} y={RY - RR - 110} start={tOur} size={48} color={VIO} weight={900}>remainder of the sum</Label>
        <Eq x={RX} y={RY - 62} start={jumpAt(0)} end={t0} tex={T`16\equiv3`} size={64} center />
        <Eq x={RX} y={RY - 40} start={t0} tex={col(VIO, T`+3`)} size={72} center />
      </Win>
      <Win from={tJ} to={a(5, 0)}>
        <Eq x={960} y={230} start={wf(scene, 3, 'jumps')} tex={T`j\text{ jumps of }k:\ \ j\times k=13,\,26,\,39,\dots?`} size={64} center />
        <Eq x={960} y={420} start={wf(scene, 4, 'prime')} tex={col(VIO, T`13\text{ is prime}`)} size={80} center />
        <Eq x={960} y={560} start={wf(scene, 4, 'size')} tex={T`1\le k\le12\ \Rightarrow\ \text{only }j=13`} size={64} center />
      </Win>
      <Win from={a(5, 0)}>
        {MARK.map((m, k) => {
          const [x, y] = spotPos(k, 13, 560, 470, 270);
          const z = m === 0;
          const t = tRing + k * 3;
          const ok = z && f > tZero;
          return <Spot key={k} x={x} y={y} n={m} size={88} st={ok ? 'ok' : 'vioSoft'} s={pop(f, t) * (ok ? 1.2 : 1)} o={ease(f, t, 6)} />;
        })}
        <Label x={560} y={412} w={360} start={wf(scene, 5, 'subsets')} size={48} color={GREY}>remainders in one cycle</Label>
        <Label x={1380} y={300} start={wf(scene, 5, 'thirteen')} size={72} weight={900}>13 subsets</Label>
        <Label x={1380} y={430} start={wf(scene, 5, 'exactly')} size={64} weight={900} color={OK}>exactly 1 with remainder 0</Label>
      </Win>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const X = 1010;
  return (
    <>
      <Clock13 spots={() => ({ st: 'off' })} />
      <Lit13 set={range(13)} start={wf(scene, 0, 'zero')} />
      <EqSplit x={X} y={125} parts={[[T`2^{13}=`, wf(scene, 0, 'thirteenth')], [T`8192`, wf(scene, 0, 'eight')]]} size={64} />
      <Chip x={X} y={215} start={wf(scene, 1, 'empty')} color={VIO} soft size={50}>{'\u2205'}</Chip>
      <Chip x={X + 150} y={215} start={wf(scene, 1, 'full')} color={VIO} soft size={50}>{'{0,\u2026,12}'}</Chip>
      <Label x={X + 590} y={218} start={wf(scene, 1, 'move')} size={52} color={VIO} weight={900}>{'\u21BB'} stay put</Label>
      <Eq x={X} y={310} start={wf(scene, 2, 'other')} tex={T`8192-2=8190`} size={60} />
      <Eq x={X} y={395} start={wf(scene, 2, 'six hundred thirty')} tex={T`8190\div13=630\text{ cycles}`} size={60} />
      <Eq x={X} y={475} start={wf(scene, 3, 'six hundred thirty')} tex={col(OK, T`630\text{ with remainder }0`)} size={60} />
      <Eq x={X} y={550} start={wf(scene, 4, 'empty')} tex={T`\varnothing:\ \text{sum }0\ \checkmark`} size={56} />
      <Eq x={X} y={620} start={wf(scene, 4, 'seventy eight')} tex={T`0+1+\cdots+12=78=6\times13\ \checkmark`} size={48} />
      <Box x={1380} y={735} w={560} h={100} tex={T`630+2=632`} start={wf(scene, 5, 'six')} color={GRN} size={64} />
      <Label x={1380} y={795} start={wf(scene, 5, 'six')} size={48} color={GREY}>for {'{0, \u2026, 12}'}</Label>
    </>
  );
};

const SolHalve: SceneComponent = ({ scene }) => {
  const hit = lineEnd(scene, 1);
  const tWith = wf(scene, 0, 'twice');
  const tWithout = wf(scene, 0, 'good');
  const tSame = wf(scene, 0, 'with');
  const tNext = wf(scene, 2, 'six', 0, 6); // the ticked chip stays 2 s
  const t315 = wf(scene, 2, 'three hundred fifteen');
  const f = useCurrentFrame();
  const fill = f >= t315;
  return (
    <>
      <Win to={wf(scene, 1, 'six')}>
        <Chip x={1300} y={170} start={tWith} color={VIO} soft center size={60}>{'{0, 2, 11}'}</Chip>
        <Chip x={640} y={170} start={tWithout} color={VIO} soft center size={60}>{'{2, 11}'}</Chip>
        <Eq x={1300} y={285} start={tWith + 8} tex={T`0+2+11=13`} size={60} center />
        <Eq x={640} y={285} start={tWithout + 15} tex={T`2+11=13`} size={60} center />
        <Brace x1={470} x2={1470} y={380} color={OK} start={tSame} />
        <Label x={960} y={440} start={tSame} size={60} color={OK} weight={900}>same sum</Label>
        <Sticky x={960} y={560} start={wf(scene, 0, 'undo')} done={wf(scene, 0, 'without')} w={620}>undo the zero</Sticky>
      </Win>
      <Win from={wf(scene, 1, 'six')} to={tNext}>
        <EqSplit x={960} y={190} center parts={[[T`632\div2=`, wf(scene, 1, 'six')], [col(OK, '316'), wf(scene, 1, 'sixteen')]]} size={130} />
        <ChoiceRow y={480} start={(i) => wf(scene, 1, 'two') + i * 3} hit={hit} />
        <Confetti x={960} y={330} start={hit} seed={7} />
      </Win>
      <Chime start={hit} />
      <Win from={tNext}>
        <EqSplit x={960} y={140} parts={[[T`630\div2=`, tNext], [T`315`, t315]]} size={80} center />
        <Bins y={300} start={tNext} vals={range(13).map((i) => (fill ? (i === 0 ? '316' : '315') : null))} st={(i) => (!fill ? 'empty' : i === 0 ? 'ok' : 'grey')} />
        <Label x={960} y={700} start={t315 + 20} size={52} color={GREY}>remainder 0 has the extra one</Label>
      </Win>
    </>
  );
};

// -- Solution 2
const LX = (k: number) => 145 + 54 * k;
const COUNTS = [1, 0, 6, 16, 39, 60, 72, 60, 39, 16, 6, 0, 1];
const Ladder: React.FC<{ show: (k: number) => number | null; hl?: { k: number; at: number } }> = ({ show, hl }) => {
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
        const pl = h ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - hl.at) / 24)) : 1;
        return (
          <Frag key={k}>
            <div style={{ position: 'absolute', left: 40, top: LX(k) - 28, width: 215, textAlign: 'right', fontSize: 48, fontWeight: 900, color: GREY, lineHeight: '56px', whiteSpace: 'nowrap' }}>size {k}</div>
            <div style={{ position: 'absolute', left: 595, top: LX(k) - 25, width: 130, height: 54, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${h ? OK : shown ? GRN : PAGE_BG}`, background: h ? OK : '#fff', color: h ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${shown ? pop(f, s) * pl : 1})`, lineHeight: 1 }}>{shown ? COUNTS[k] : ''}</div>
          </Frag>
        );
      })}
    </>
  );
};

const Sol2Rule: SceneComponent = ({ scene }) => (
  <>
    <Ladder show={() => null} />
    <Eq x={800} y={75} start={wf(scene, 1, 'thirteen')} tex={T`\dbinom{13}{k}\text{ ways}`} size={56} />
    <Eq x={1200} y={98} start={wf(scene, 1, 'one')} tex={T`\dfrac{1}{13}\text{ of them good}`} size={56} />
    <Eq x={1200} y={245} start={wf(scene, 1, 'remainder')} tex={T`(k=1\text{ to }12)`} size={48} color={GREY} />
    <Box x={1300} y={375} w={860} h={84} tex={T`\text{skip }0:\ \text{size }k\text{ from }1..12`} start={wf(scene, 2, 'skip')} color={VIO} size={48} />
    <Box x={1300} y={475} w={860} h={84} tex={T`\text{use }0:\ \text{size }k{-}1\text{ from }1..12`} start={wf(scene, 2, 'use')} color={GRN} size={48} />
    <Eq x={800} y={545} start={wf(scene, 3, 'good')} tex={T`a_k=\text{good subsets of }1..12\text{ of size }k`} size={48} color={GREY} />
    <Box x={1300} y={730} w={860} h={190} tex={T`a_k+a_{k-1}=\dfrac{1}{13}\dbinom{13}{k}`} start={wf(scene, 3, 'make')} color={GRN} size={56} />
  </>
);

const ChordLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={OK} strokeWidth={9} strokeLinecap="round" />;
};

const Sol2Climb: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  // per rung: the equation parts (each at its spoken word) and the frame its count fills in
  const ROWS: { parts: Part[]; fill: number }[] = [
    { parts: [[T`\text{just }\varnothing`, wf(scene, 0, 'empty')]], fill: wf(scene, 0, 'one') },
    { parts: [[T`13\div13=1,`, wf(scene, 0, 'thirteen')], [T`1-1=`, wf(scene, 0, 'minus')], [T`0`, wf(scene, 0, 'leaves')]], fill: wf(scene, 0, 'leaves') },
    { parts: [[T`78\div13=6,`, wf(scene, 1, 'seventy')], [T`6-0=`, wf(scene, 1, 'minus')], [T`6`, wf(scene, 1, 'six', 0, 0, 1)]], fill: wf(scene, 1, 'six', 0, 0, 1) },
    { parts: [[T`286\div13=22,`, wf(scene, 2, 'twenty')], [T`22-6=`, wf(scene, 2, 'minus')], [T`16`, wf(scene, 2, 'sixteen')]], fill: wf(scene, 2, 'sixteen') },
    { parts: [[T`715\div13=55,`, wf(scene, 2, 'fifty')], [T`55-16=`, wf(scene, 2, 'minus', 0, 0, 1)], [T`39`, wf(scene, 2, 'thirty nine')]], fill: wf(scene, 2, 'thirty nine') },
    { parts: [[T`1287\div13=99,`, wf(scene, 3, 'ninety')], [T`99-39=`, wf(scene, 3, 'minus')], [T`60`, wf(scene, 3, 'sixty')]], fill: wf(scene, 3, 'sixty') },
    { parts: [[T`1716\div13=132,`, wf(scene, 3, 'hundred')], [T`132-60=`, wf(scene, 3, 'minus', 0, 0, 1)], [T`72`, wf(scene, 3, 'seventy two')]], fill: wf(scene, 3, 'seventy two') },
  ];
  const PX = 1670, PY = 470, PR = 170;
  const tPairs = wf(scene, 1, 'those');
  return (
    <>
      <Ladder show={(k) => (k <= 6 ? ROWS[k].fill : null)} />
      {ROWS.map((r, k) => <EqSplit key={k} x={760} y={LX(k) - 34} parts={r.parts} size={48} />)}
      <Eq x={760} y={530} start={wf(scene, 1, 'seventy')} tex={T`\dbinom{13}{2}=\dfrac{13\times12}{2}=78`} size={48} color={GREY} />
      <Eq x={760} y={690} start={wf(scene, 2, 'twenty')} tex={T`\dbinom{13}{3}=\dfrac{13\times12\times11}{3\times2}=286`} size={48} color={GREY} />
      <Win from={tPairs} to={a(3, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {range(6).map((j) => {
            const [x1, y1] = spotPos(j + 1, 13, PX, PY, PR), [x2, y2] = spotPos(12 - j, 13, PX, PY, PR);
            return <ChordLine key={j} x1={x1} y1={y1} x2={x2} y2={y2} start={tPairs + 6 + j * 5} />;
          })}
        </svg>
        <Clock n={13} cx={PX} cy={PY} R={PR} size={76} spots={(i) => (i === 0 ? null : { st: 'off' })} start={tPairs} />
      </Win>
    </>
  );
};

const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = wf(scene, 1, 'good');
  const tm = (k: number) => base + (5 - k) * 9; // k = 0..5 ; mirror rung 12-k fills
  const tPairs = wf(scene, 3, 'pairs');
  return (
    <>
      <Ladder show={(k) => (k <= 6 ? 0 : tm(12 - k) + 12)} hl={{ k: 2, at: wf(scene, 3, 'good') }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(6).map((k) => {
          const b = 40 + (5 - k) * 36;
          const p = ease(f, tm(k), 16);
          return <path key={k} d={`M 730 ${LX(k)} C ${730 + b} ${LX(k)} ${730 + b} ${LX(12 - k)} 730 ${LX(12 - k)}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
      </svg>
      <EqSplit x={1000} y={140} parts={[[T`1+2+\cdots+12=`, wf(scene, 0, 'one')], [T`78`, wf(scene, 0, 'seventy eight')], [T`=6\times13`, wf(scene, 0, 'multiple')]]} size={48} />
      <Eq x={1000} y={250} start={wf(scene, 1, 'leaves')} tex={T`\{1,12\}\ \leftrightarrow\ \text{the other }10`} size={52} />
      <EqSplit x={930} y={400} parts={[[T`2\times(1+0+6+16+39+60)`, wf(scene, 2, 'sizes')], [T`=244`, wf(scene, 2, 'two hundred forty four')]]} size={48} />
      <EqSplit x={1000} y={500} parts={[[T`244+72=`, wf(scene, 2, 'add')], [col(OK, T`316\ \checkmark`), wf(scene, 2, 'three hundred sixteen')]]} size={64} />
      <Label x={1300} y={640} start={tPairs} size={56} color={OK} weight={900}>6 good pairs</Label>
      <Eq x={1300} y={725} start={tPairs + 10} tex={T`1{+}12,\ 2{+}11,\ \dots,\ 6{+}7`} size={48} center color={GREY} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; head: string; big: string; hc?: string }> = ({ x, y, w, h, start, end = INF, head, big, hc = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${hc}`, borderRadius: 30, overflow: 'hidden', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ background: hc, color: '#fff', fontSize: 48, fontWeight: 900, padding: '8px 0', textAlign: 'center' }}>{head}</div>
      <div style={{ textAlign: 'center', fontSize: 130, fontWeight: 900, color: hc, lineHeight: 1.3 }}>{big}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t316 = wf(scene, 4, 'three hundred sixteen');
  const t315 = wf(scene, 4, 'three hundred fifteen');
  const bins = (i: number) => (i === 0 ? f >= t316 : f >= t315);
  return (
    <>
      <Win to={a(1, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 0, 'six')} head="Choice D" big="632" />
        <Chip x={1160} y={170} start={wf(scene, 0, 'forgot')} color={VIO} soft center size={60}>{'{2, 11}'}</Chip>
        <Chip x={1560} y={170} start={wf(scene, 0, 'forgot')} color={VIO} soft center size={60}>{'{0, 2, 11}'}</Chip>
        <Label x={1360} y={300} start={wf(scene, 0, 'to')} size={56} color={RED} weight={900}>both counted</Label>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 1, 'six')} head="Choice C" big="630" />
        <Eq x={900} y={170} start={wf(scene, 1, 'also')} tex={T`632-2=630`} size={64} />
        <Chip x={1100} y={300} start={wf(scene, 1, 'empty')} color={VIO} soft center size={60}>{'\u2205'}</Chip>
        <Chip x={1500} y={300} start={wf(scene, 1, 'full')} color={VIO} soft center size={60}>{'{0,\u2026,12}'}</Chip>
        <Label x={1300} y={420} start={wf(scene, 1, 'empty')} size={56} color={RED} weight={900}>dropped too</Label>
      </Win>
      <Win from={a(2, 0)} to={a(3, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 2, 'three')} head="Choice B" big="320" />
        <Eq x={900} y={170} start={wf(scene, 2, 'if')} tex={T`4096\div13\approx315.08`} size={64} />
        <Eq x={900} y={290} start={wf(scene, 2, 'rounded')} tex={col(RED, T`\text{nearest ten: }320`)} size={64} />
        <Label x={960} y={520} start={wf(scene, 2, 'even')} size={72} weight={900} color={GREY}>close {'\u2260'} equal</Label>
      </Win>
      <Win from={a(3, 0)} to={a(4, 0)}>
        <TrapCard x={480} y={160} w={560} h={250} start={wf(scene, 3, 'four')} head="Choice E" big="4096" />
        <Eq x={900} y={170} start={wf(scene, 3, 'counted')} tex={T`4096=2^{12}`} size={72} />
        <Label x={1300} y={300} start={wf(scene, 3, 'counted')} size={60} color={RED} weight={900}>every subset</Label>
        <Label x={1300} y={390} start={wf(scene, 3, 'subset')} size={56} color={RED} weight={900}>{'\u2717'} whatever its sum</Label>
      </Win>
      <Win from={a(4, 0)}>
        <Bins y={250} start={a(4, 0.02)} vals={range(13).map((i) => (bins(i) ? (i === 0 ? '316' : '315') : null))} st={(i) => (!bins(i) ? 'empty' : i === 0 ? 'ok' : 'grey')} />
        <EqSplit x={960} y={640} center parts={[[T`316+12\times315=`, wf(scene, 4, 'make')], [col(OK, T`4096\ \checkmark`), wf(scene, 4, 'four')]]} size={72} />
      </Win>
    </>
  );
};

const VX = 560, VY = 430, VR = 280;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Clock n={11} cx={VX} cy={VY} R={VR} start={a(0, 0.1)} spots={(i) => (i === 0 ? null : { st: 'off' })} />
      <Card x={1000} y={200} w={840} h={370} start={a(0, 0.05)} color={VIO} />
      <div style={{ position: 'absolute', left: 1040, top: 230, width: 760, fontSize: 56, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, a(0, 0.1), 12) }}>
        How many subsets of <Tex tex={T`\{1,2,\dots,10\}`} size={56} />, including the <Mark on={wf(scene, 0, 'empty')}>empty set</Mark>, have a sum that is a <Mark on={wf(scene, 0, 'multiple')}>multiple of 11</Mark>?
      </div>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = lineEnd(scene, 2);
  const tz = wf(scene, 0, 'zero');
  const t94 = wf(scene, 3, 'ninety four');
  const t93 = wf(scene, 3, 'ninety three');
  const [zx, zy] = spotPos(0, 11, VX, VY, VR);
  return (
    <>
      <Win to={t94}>
        <Clock n={11} cx={VX} cy={VY} R={VR} start={0} spots={(i) => (i === 0 ? null : { st: 'off' })} />
        {f >= tz && <Spot x={zx} y={zy} n={0} st="ok" s={pop(f, tz)} o={ease(f, tz, 14)} />}
        <EqSplit x={1000} y={160} parts={[[T`2^{11}=`, wf(scene, 0, 'eleven')], [T`2048`, wf(scene, 0, 'two thousand forty eight')]]} size={72} />
        <EqSplit x={1000} y={260} parts={[[T`2048-2=`, wf(scene, 0, 'leave')], [T`2046`, wf(scene, 0, 'two thousand forty six')]]} size={72} />
        <Eq x={1000} y={360} start={wf(scene, 1, 'one hundred eighty six')} tex={T`2046\div11=186`} size={72} />
        <EqSplit x={1000} y={460} parts={[[T`186+2=`, wf(scene, 1, 'add')], [T`188`, wf(scene, 1, 'one hundred eighty eight')]]} size={72} />
        <Eq x={1000} y={565} start={wf(scene, 1, 'leftovers')} tex={T`0+1+\cdots+10=55=5\times11\ \checkmark`} size={48} color={GREY} />
        <EqSplit x={1340} y={650} center parts={[[T`188\div2=`, wf(scene, 2, 'divide')], [col(OK, '94'), wf(scene, 2, 'ninety four')]]} size={80} />
        <Confetti x={1700} y={690} start={hit} seed={11} />
      </Win>
      <Chime start={hit} />
      <Win from={t94}>
        <Bins n={11} y={250} start={t94} vals={range(11).map((i) => (i === 0 ? (f >= t94 ? '94' : null) : f >= t93 ? '93' : null))} st={(i) => (i === 0 ? (f >= t94 ? 'ok' : 'empty') : f >= t93 ? 'grey' : 'empty')} />
        <EqSplit x={960} y={640} center parts={[[T`94+10\times93=`, wf(scene, 3, 'plus')], [T`1024`, wf(scene, 3, 'one thousand twenty four')], [col(OK, T`=2^{10}\ \checkmark`), wf(scene, 3, 'every')]]} size={64} />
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
        <Lit13 set={[2, 5, 9]} start={0} slide={wf(scene, 0, 'step')} />
        <Card x={1000} y={170} w={860} h={480} start={wf(scene, 0, 'prime')} color={VIO} />
        <div style={{ position: 'absolute', left: 1030, top: 200, width: 800, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'prime')) }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 2 }}>KEY IDEA</div>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.2, marginTop: 20 }}>Shift around a <span style={{ color: VIO }}>prime</span> clock.</div>
          <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25, marginTop: 24, opacity: ease(f, wf(scene, 0, 'each'), 12) }}>
            <span style={{ color: GRN }}>Each cycle hits every remainder once.</span>
          </div>
        </div>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        <Chip x={740} y={230} start={wf(scene, 1, 'empty')} color={VIO} soft center size={72}>{'\u2205'}</Chip>
        <Chip x={1180} y={230} start={wf(scene, 1, 'full')} color={VIO} soft center size={72}>{'{0,\u2026,12}'}</Chip>
        <Label x={960} y={400} start={wf(scene, 1, 'stay')} size={72} weight={900} color={VIO}>{'\u21BB'} stay put</Label>
        <Label x={960} y={540} start={wf(scene, 1, 'give')} w={1500} size={64} weight={900} color={OK}>the extra for the remainder-0 pile</Label>
      </Win>
      <SignOff start={a(2, 0.1)} text="Happy solving!" />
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

// YouTube thumbnail (`<slug>-thumb`): twelve number tiles, 3 + 4 + 6 lit. No clock, no zero, no answer, no choices.
export const Thumb: React.FC = () => {
  const s = 92, g = 10, x0 = (640 - (6 * s + 5 * g)) / 2;
  const lit = [3, 4, 6];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Count the', <span key="a"><span style={{ color: RED }}>13s</span></span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        {range(12).map((i) => {
          const n = i + 1, x = x0 + (i % 6) * (s + g), y = 110 + Math.floor(i / 6) * (s + g + 12);
          const on = lit.includes(n);
          return (
            <g key={n}>
              <rect x={x} y={y} width={s} height={s} rx={18} fill={on ? OK : '#fff'} stroke={on ? OK : '#c9cfdd'} strokeWidth={6} />
              <text x={x + s / 2} y={y + s / 2 + 20} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={58} fill={on ? '#fff' : '#333'}>{n}</text>
            </g>
          );
        })}
        <rect x={150} y={400} width={340} height={96} rx={48} fill={VIO} />
        <text x={320} y={467} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={60} fill="#fff">3 + 4 + 6</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
