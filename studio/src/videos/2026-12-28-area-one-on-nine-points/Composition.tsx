import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-area-one-on-nine-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;

// ---------- grid mapping ----------
const mapG = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + u * p[0], oy + u * p[1]];
const G = mapG(420, 200, 200); // 3×3 board: dots at x 420/620/820, y 200/400/600
const D3: Pt[] = [0, 1, 2].flatMap((y) => [0, 1, 2].map((x): Pt => [x, y]));
const pts = (a: Pt[], m = G) => a.map(m);

// ---------- SVG pieces ----------
const Hash: React.FC<{ op: number }> = ({ op }) => (
  <g stroke="#333" strokeWidth={6} strokeLinecap="round" opacity={op}>
    <line x1={520} y1={120} x2={520} y2={680} />
    <line x1={720} y1={120} x2={720} y2={680} />
    <line x1={340} y1={300} x2={900} y2={300} />
    <line x1={340} y1={500} x2={900} y2={500} />
  </g>
);
type Glow = { pts: Pt[]; start: number; color: string; end?: number };
/** The dots (r 14), optional glow rings. `start` = pop-in frame for the whole set. */
const BoardDots: React.FC<{ map?: (p: Pt) => Pt; dots?: Pt[]; r?: number; glows?: Glow[]; start?: number }> = ({ map = G, dots = D3, r = 14, glows = [], start }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {dots.map((d, i) => {
        const [x, y] = map(d);
        const s = start === undefined ? 1 : pop(f, start + i * 2);
        return <circle key={i} cx={x} cy={y} r={r * Math.min(1, s)} fill="#333" />;
      })}
      {glows.map((g, k) => {
        const o = ease(f, g.start, 8) * (1 - (g.end === undefined ? 0 : ease(f, g.end - 6, 6)));
        return o <= 0 ? null : (
          <g key={k} opacity={o}>
            {g.pts.map((d, i) => {
              const [x, y] = map(d);
              return <circle key={i} cx={x} cy={y} r={30} fill={g.color} fillOpacity={0.2} stroke={g.color} strokeWidth={7} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Thick bar a→b that draws itself on. */
const Bar: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; width?: number; dur?: number; dashed?: boolean }> = ({ a, b, start, end = INF, color = GRN, width = 12, dur = 12, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '4 20' : undefined} opacity={1 - ease(f, end - 7, 7)} />
  );
};

/** One triangle/box that draws side by side from `start` (grid pts), fading out at `end`. */
const Shape: React.FC<{ g: Pt[]; map?: (p: Pt) => Pt; start: number; end?: number; color: string; width?: number; fill?: string; fo?: number; dashed?: boolean; dur?: number; op?: number }> = ({
  g, map = G, start, end = INF, color, width = 8, fill, fo = 0.18, dashed = false, dur = 16, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Poly pts={g.map(map)} progress={ease(f, start, dur)} color={color} width={width} fill={fill} fillOpacity={fo} dashed={dashed} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

/** Slide ONE shape through its spots: the newest is bold, earlier ones stay as faint ghosts. `bars` = optional shelf per shape. */
const Spots: React.FC<{ shapes: Pt[][]; starts: number[]; color: string; map?: (p: Pt) => Pt; ends?: number[]; bars?: ([Pt, Pt] | null)[]; barColor?: string; fill?: string; width?: number }> = ({
  shapes, starts, color, map = G, ends = [], bars = [], barColor = GRN, fill, width = 8,
}) => {
  const f = useCurrentFrame();
  let cur = -1;
  starts.forEach((s, i) => { if (f >= s && (ends[i] === undefined || f < ends[i])) cur = i; });
  return (
    <g>
      {shapes.map((sh, i) => {
        if (f < starts[i]) return null;
        const e = ends[i] ?? INF;
        if (f >= e) return null;
        const isCur = i === cur;
        const fade = 1 - ease(f, e - 7, 7);
        const bar = bars[i];
        return (
          <g key={i} opacity={fade}>
            <Poly pts={sh.map(map)} progress={ease(f, starts[i], 14)} color={color} width={isCur ? width : width - 3} fill={fill ?? color} fillOpacity={isCur ? 0.2 : 0.05} opacity={isCur ? 1 : 0.32} />
            {bar && (
              <g opacity={isCur ? 1 : 0.35}>
                <line x1={map(bar[0])[0]} y1={map(bar[0])[1]} x2={map(bar[1])[0]} y2={map(bar[1])[1]} stroke={barColor} strokeWidth={12} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Cross: React.FC<{ at: Pt; start: number; op?: number }> = ({ at: p, start, op = 1 }) => {
  const f = useCurrentFrame();
  const s = Math.min(1, pop(f, start));
  if (f < start || op <= 0) return null;
  const k = 24 * s;
  return (
    <g stroke={OK} strokeWidth={13} strokeLinecap="round" opacity={op}>
      <line x1={p[0] - k} y1={p[1] - k} x2={p[0] + k} y2={p[1] + k} />
      <line x1={p[0] + k} y1={p[1] - k} x2={p[0] - k} y2={p[1] + k} />
    </g>
  );
};

/** A faint gate for a whole SVG group. */
const GW: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

type MiniShape = { g: Pt[]; color: string; dashed?: boolean; op?: number; from?: number };
/** Small 3×3 board (origin ox, oy, unit u) with a few triangles. */
const MiniBoard: React.FC<{ ox: number; oy: number; u: number; shapes?: MiniShape[]; picks?: Pt[]; pickFrom?: number; dots?: Pt[]; dotR?: number; start?: number; end?: number; hash?: boolean }> = ({
  ox, oy, u, shapes = [], picks = [], pickFrom = 0, dots = D3, dotR = 9, start = 0, end = INF, hash = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mapG(ox, oy, u);
  const hl = (u * 3) / 2 - u / 2;
  void hl;
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {hash && <g stroke="#333" strokeWidth={3} strokeLinecap="round" opacity={0.15}>
        <line x1={ox + u / 2} y1={oy - u / 2} x2={ox + u / 2} y2={oy + 2.5 * u} />
        <line x1={ox + 1.5 * u} y1={oy - u / 2} x2={ox + 1.5 * u} y2={oy + 2.5 * u} />
        <line x1={ox - u / 2} y1={oy + u / 2} x2={ox + 2.5 * u} y2={oy + u / 2} />
        <line x1={ox - u / 2} y1={oy + 1.5 * u} x2={ox + 2.5 * u} y2={oy + 1.5 * u} />
      </g>}
      {dots.map((d, i) => <circle key={i} cx={m(d)[0]} cy={m(d)[1]} r={dotR} fill="#333" />)}
      {picks.map((d, i) => f >= pickFrom && <circle key={`p${i}`} cx={m(d)[0]} cy={m(d)[1]} r={dotR + 6} fill={BLU} fillOpacity={0.25} stroke={BLU} strokeWidth={4} />)}
      {shapes.map((s, i) => (f < (s.from ?? 0) ? null : <Poly key={i} pts={s.g.map(m)} progress={ease(f, s.from ?? 0, 14)} color={s.color} width={6} fill={s.color} fillOpacity={0.18} dashed={s.dashed} opacity={s.op ?? 1} />))}
    </g>
  );
};

// ---------- HTML pieces ----------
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; boxed?: string }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, boxed,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(boxed ? { border: `6px solid ${boxed}`, borderRadius: 24, padding: '8px 28px', marginLeft: -34, marginTop: -14, background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `${dashed ? '4px dashed' : '4px solid'} ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** ×n counter: counts the shapes started so far (capped at `cap`). */
const Counter: React.FC<{ x: number; y: number; starts: number[]; color: string; cap?: number; end?: number; size?: number; value?: number }> = ({ x, y, starts, color, cap = 99, end = INF, size = 96, value }) => {
  const f = useCurrentFrame();
  const n = Math.min(cap, starts.filter((s) => f >= s).length);
  if (n === 0 || f >= end) return null;
  const last = Math.max(...starts.filter((s) => f >= s));
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', transform: `scale(${1 + 0.18 * Math.max(0, 1 - (f - last) / 8)})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>×{value ?? n}</div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; mk?: number; v?: boolean; st?: number }> = ({ x, y, w, sz = 48, mk = INF, v = false, st = 0 }) => {
  const f = useCurrentFrame();
  const n = v ? '2' : '1';
  const hot = mk >= INF ? <span>area exactly <b>{n}</b></span> : <Mark on={mk}>area exactly <b>{n}</b></Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, st, 8) }}>
      {v ? <>Same <b>9</b> dots. How many triangles have {hot}?</> : <>The <b>9</b> points of a <b>3×3</b> square grid are shown, with neighbouring points <b>1</b> apart. How many triangles with all three corners among these points have {hot}?</>}
    </div>
  );
};

const CHOICES = ['16', '24', '28', '32', '36'];
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = 100, y = 740, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const SAGE_TRI: Pt[] = [[0, 0], [0, 2], [1, 2]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0, off = 0) => wf(scene, 0, p, sk, off);
  return (
    <>
      <Stage>
        <Hash op={0.4} />
        <BoardDots />
        <Cross at={G([0, 0])} start={w('links')} />
        <Cross at={G([0, 2])} start={w('three')} />
        <Cross at={G([1, 2])} start={w('crosses')} />
        <Shape g={SAGE_TRI} start={w('tic-tac-toe')} color={OK} fill={OK} dur={34} width={9} />
      </Stage>
      <Chip x={60} y={150} start={0} color={C.ink} soft size={52}>Sage</Chip>
      <Chip x={960} y={360} start={w('area')} color={BLU} soft size={64}>area = 1 ?</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const pulses = [w(2, 'sixteen'), w(2, 'twenty-four'), w(2, 'twenty-eight'), w(2, 'thirty-two'), w(2, 'thirty-six')];
  return (
    <>
      <Stage>
        <Hash op={0.4 - 0.25 * k} />
        <BoardDots />
        {k < 1 && (
          <g opacity={1 - k}>
            <Cross at={G([0, 0])} start={-10} />
            <Cross at={G([0, 2])} start={-10} />
            <Cross at={G([1, 2])} start={-10} />
            <Poly pts={pts(SAGE_TRI)} color={OK} fill={OK} fillOpacity={0.18} width={9} />
          </g>
        )}
        <GW from={w(0, 'unit')}>
          <g stroke="#333" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 420 172 L 420 158 L 620 158 L 620 172" />
            <path d="M 372 200 L 358 200 L 358 400 L 372 400" />
          </g>
        </GW>
      </Stage>
      {k < 1 && <Chip x={60} y={150} start={0} color={C.ink} soft size={52} end={20}>Sage</Chip>}
      <Label x={520} y={96} start={w(0, 'unit')} size={52} weight={900}>1</Label>
      <Label x={312} y={246} start={w(0, 'unit')} size={52} weight={900}>1</Label>
      <QCard x={1000} y={130} w={880} sz={48} mk={w(1, 'area exactly one')} />
      <ChoiceRow pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const line = w(0, 'on one line');
  const tri = w(0, 'triangle');
  const tilt = w(0, 'tilted ones');
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        <BoardDots glows={[{ pts: [[0, 1], [1, 1], [2, 1]], start: line, color: RED, end: tri - 6 }]} />
        <Shape g={[[0, 0], [1, 0], [1, 1]]} start={tri} end={tilt - 6} color={BLU} fill={BLU} dur={20} />
        <Shape g={[[0, 0], [2, 1], [1, 2]]} start={tilt - 6} end={L2} color={BLU} fill={BLU} dur={20} />
      </Stage>
      <Label x={1000} y={560} center={false} start={line} end={tri - 6} color={RED} weight={900}>✗ on one line</Label>
      <Label x={1000} y={560} center={false} start={tri} end={tilt} color={OK} weight={900}>✓ triangle</Label>
      <Label x={1000} y={560} center={false} start={tilt} end={L2} color={BLU} weight={900}>tilted ones count</Label>
      <QCard x={1000} y={130} w={880} sz={48} mk={0} st={-10} />
      <EqSplit x={1000} y={560} end={INF} parts={[[<span key="a">Keep: area =</span>, w(1, 'keep')], [<span key="b" style={{ color: GRN }}>1 square unit</span>, w(1, 'one')]]} size={72} />
      <ChoiceRow />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1800} sz={48} />
    <Stage>
      <MiniBoard ox={1000} oy={440} u={100} dotR={11} />
    </Stage>
    <ChoiceRow x={60} y={700} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.88)', transformOrigin: '1560px 800px' }}>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </div>
  </>
);

// ----- solution 1 -----
const LEG_BOX: Pt[] = [[0, 0], [2, 0], [2, 1], [0, 1]];
const Legs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const diag1 = w(1, 'cut');
  const half = w(1, 'diagonal');
  const diag2 = w(2, 'diagonals');
  const flashes = [w(2, 'four'), w(2, 'four', 0, 9), w(2, 'four', 0, 18), w(2, 'four', 0, 27)];
  const HALVES: Pt[][] = [[[0, 0], [0, 1], [2, 1]], [[0, 0], [2, 0], [2, 1]], [[0, 0], [2, 0], [0, 1]], [[2, 0], [2, 1], [0, 1]]];
  const boxOp = ease(f, w(1, 'one by two'), 12) * (1 - ease(f, L4 - 6, 6));
  const spots: Pt[][] = [[[0, 0], [2, 0], [2, 1], [0, 1]], [[0, 1], [2, 1], [2, 2], [0, 2]], [[0, 0], [1, 0], [1, 2], [0, 2]], [[1, 0], [2, 0], [2, 2], [1, 2]]];
  const starts = [w(3, 'lying'), w(3, 'boxes'), w(3, 'standing'), w(3, 'standing boxes', 1)];
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        <rect x={420} y={200} width={400} height={200} fill={GRN} fillOpacity={0.1 * boxOp} stroke={GRN} strokeOpacity={0.5 * boxOp} strokeWidth={5} />
        <BoardDots />
        <GW from={L2} to={L4}>
          <Poly pts={pts(HALVES[0])} progress={ease(f, half, 20)} color={GRN} fill={GRN} fillOpacity={0.3} width={8} />
        </GW>
        <Bar a={G([0, 0])} b={G([2, 1])} start={diag1} end={L4} color={GRN} width={7} dur={18} />
        <Bar a={G([2, 0])} b={G([0, 1])} start={diag2} end={L4} color={GRN} width={7} dur={18} />
        {HALVES.map((h, i) => {
          const t = f - flashes[i];
          const o = t < 0 || t > 18 ? 0 : 1 - t / 18;
          return o > 0 ? <Poly key={i} pts={pts(h)} color={GRN} width={9} fill={GRN} fillOpacity={0.2} opacity={o} /> : null;
        })}
        <Spots shapes={spots} starts={starts} color={GRN} />
      </Stage>
      <Label x={380} y={218} start={w(1, 'legs one', 1)} end={L3} size={56} color={GRN} weight={900}>1</Label>
      <Label x={620} y={416} start={w(1, 'and two', 1)} end={L3} size={56} color={GRN} weight={900}>2</Label>
      {/* L1 rows */}
      <EqSplit x={1000} y={190} end={L2} parts={[[T`\text{Area} =`, w(0, 'area')], [T`\dfrac{1}{2}`, w(0, 'one over')], [T`\times \text{base}`, w(0, 'base')], [T`\times \text{height}`, w(0, 'height')]]} />
      <EqSplit x={1000} y={420} end={L3} boxed={GRN} parts={[[T`\text{base}`, w(0, 'base', 0, 0, 1)], [T`\times \text{height} =`, w(0, 'times height', 0, 0, 1)], [T`2`, w(0, 'two', 0, 0, 1)]]} />
      {/* L2 */}
      <EqSplit x={1000} y={200} end={L3 + 20} lastColor={OK} parts={[[T`\dfrac{1}{2} \times`, w(1, 'legs')], [T`1`, w(1, 'legs one', 1)], [T`\times 2`, w(1, 'and two', 1)], [T`= 1`, w(1, 'area one', 1)]]} />
      {/* L3 */}
      <Label x={1000} y={120} center={false} start={w(2, 'two')} end={L4} size={60} weight={900}>2 diagonals</Label>
      <Counter x={1000} y={290} starts={flashes} color={GRN} end={L4} />
      {/* L4 */}
      <Label x={1000} y={190} center={false} start={w(3, 'two')} end={INF} size={56}>2 lying</Label>
      <Label x={1000} y={265} center={false} start={w(3, 'two', 0, 0, 1)} end={INF} size={56}>2 standing</Label>
      <EqSplit x={1000} y={370} lastColor={OK} parts={[[T`4`, w(3, 'four')], [T`\times 4`, w(3, 'times four')], [T`= 16`, w(3, 'sixteen')]]} size={72} />
      <Chip x={1000} y={510} start={w(3, 'sixteen')} color={GRN} size={56}>Family 1: 16</Chip>
    </>
  );
};

const ROOF: Pt[] = [[0, 0], [2, 0], [1, 1]];
const ROOFS: Pt[][] = [
  [[0, 0], [2, 0], [1, 1]], // top row, tip down
  [[0, 2], [2, 2], [1, 1]], // bottom row, tip up
  [[0, 1], [2, 1], [1, 0]], // middle row, tip up
  [[0, 1], [2, 1], [1, 2]], // middle row, tip down
  [[0, 0], [0, 2], [1, 1]], // left column, tip right
  [[2, 0], [2, 2], [1, 1]], // right column, tip left
  [[1, 0], [1, 2], [0, 1]], // middle column, tip left
  [[1, 0], [1, 2], [2, 1]], // middle column, tip right
];
const Roofs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const starts = [w(2, 'top'), w(2, 'bottom'), w(2, 'middle'), w(2, 'two'), w(2, 'columns'), w(2, 'columns', 0, 12), w(2, 'columns', 0, 24), w(2, 'columns', 0, 36)];
  void f;
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        <BoardDots />
        <GW from={0} to={L3}>
          <Shape g={ROOF} start={w(0, 'roof')} color={VIO} fill={VIO} dur={30} width={9} />
          <Bar a={G([1, 1])} b={G([1, 0])} start={w(1, 'height')} color={VIO} width={6} dur={12} dashed />
        </GW>
        <GW from={L3}>
          <Spots shapes={ROOFS} starts={starts} color={VIO} />
        </GW>
      </Stage>
      <Label x={620} y={128} start={w(0, 'is two')} end={L3} size={56} color={VIO} weight={900}>2</Label>
      <Label x={650} y={218} center={false} start={w(1, 'height one', 1)} end={L3} size={56} color={VIO} weight={900}>1</Label>
      <EqSplit x={1000} y={200} end={L3} lastColor={OK} parts={[[T`\dfrac{1}{2}`, w(1, 'one over')], [T`\times 2`, w(1, 'times two')], [T`\times 1`, w(1, 'times one')], [T`= 1`, w(1, 'is one')]]} />
      <Counter x={1000} y={190} starts={starts.slice(0, 4)} cap={4} color={VIO} end={w(2, 'eight')} />
      <Label x={1000} y={320} center={false} start={w(2, 'two')} size={56}>rows 1 + 2 + 1</Label>
      <Label x={1000} y={400} center={false} start={w(2, 'four')} size={56}>columns +4</Label>
      <Counter x={1000} y={190} starts={[w(2, 'eight')]} color={VIO} size={110} value={8} />
      <Chip x={1000} y={520} start={w(2, 'eight')} color={VIO} size={56}>Family 2: 8</Chip>
    </>
  );
};

const SKINNY: Pt[][] = [
  [[0, 0], [1, 0], [2, 2]], [[0, 0], [0, 1], [2, 2]], [[2, 2], [2, 1], [0, 0]], [[2, 2], [1, 2], [0, 0]],
  [[2, 0], [0, 2], [1, 0]], [[2, 0], [0, 2], [2, 1]], [[0, 2], [2, 0], [0, 1]], [[0, 2], [2, 0], [1, 2]],
];
const Skinny: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const starts = [w(2, 'two such'), w(2, 'two such', 0, 18), w(2, 'two such', 0, 36), w(2, 'four'), w(2, 'diagonal', 0, 0, 1), w(2, 'diagonal', 0, 12, 1), w(2, 'diagonal', 0, 24, 1), w(2, 'diagonal', 0, 36, 1)];
  const ends = starts.map((_, i) => (i < 4 ? starts[4] - 2 : INF));
  void ends;
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        <BoardDots glows={[{ pts: [[1, 0]], start: w(1, 'right next'), color: AMB, end: L3 }]} />
        <Bar a={G([0, 0])} b={G([2, 2])} start={w(0, 'runs')} color={AMB} width={16} dur={50} />
        <GW from={L2} to={L3}>
          <Shape g={[[0, 0], [1, 0], [2, 2]]} start={w(1, 'one end')} color={AMB} fill={AMB} dur={20} width={9} />
          <Bar a={G([1, 0])} b={G([2, 0])} start={w(1, 'height')} color={AMB} width={5} dur={10} dashed />
          <Bar a={G([2, 0])} b={G([2, 2])} start={w(1, 'height')} color={AMB} width={5} dur={14} dashed />
        </GW>
        <GW from={L3}>
          <Bar a={G([2, 0])} b={G([0, 2])} start={w(2, 'diagonal', 0, 0, 1)} color={AMB} width={14} dur={14} />
          <Spots shapes={SKINNY} starts={starts} color={AMB} />
        </GW>
      </Stage>
      <Label x={520} y={122} start={w(1, 'base one')} end={L3} size={56} color={AMB} weight={900}>1</Label>
      <Label x={868} y={366} center={false} start={w(1, 'height two', 1)} end={L3} size={56} color={AMB} weight={900}>2</Label>
      <EqSplit x={1000} y={200} end={L3} lastColor={OK} parts={[[T`\dfrac{1}{2} \times`, w(1, 'base')], [T`1`, w(1, 'base one', 1)], [T`\times 2`, w(1, 'height two', 1)], [T`= 1`, w(1, 'area one', 1)]]} />
      <Counter x={1000} y={190} starts={starts.slice(0, 4)} cap={4} color={AMB} end={w(2, 'eight')} />
      <EqSplit x={1000} y={380} lastColor={OK} parts={[[T`4`, w(2, 'four')], [T`\times 2`, w(2, 'per diagonal', 1)], [T`= 8`, w(2, 'eight')]]} size={72} />
      <Chip x={1000} y={520} start={w(2, 'eight')} color={AMB} size={56}>Family 3: 8</Chip>
    </>
  );
};

const Pillw: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <span style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 100, fontWeight: 900 }}>{children}</span>
);
const Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={960} y={250} center size={90} parts={[
        [<Pillw key="a" c={GRN}>16</Pillw>, w(0, 'sixteen')],
        [<span key="p1" style={{ fontSize: 100 }}>+</span>, w(0, 'plus')],
        [<Pillw key="b" c={VIO}>8</Pillw>, w(0, 'eight')],
        [<span key="p2" style={{ fontSize: 100 }}>+</span>, w(0, 'plus', 0, 0, 1)],
        [<Pillw key="c" c={AMB}>8</Pillw>, w(0, 'eight', 0, 0, 1)],
      ]} />
      <EqSplit x={960} y={430} center size={130} parts={[[T`= 32`, wf(scene, 1, 'thirty-two')]]} lastColor={OK} />
      <ChoiceRow greenAt={L2} />
      <Confetti x={1660} y={430} start={L2} seed={32} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ----- solution 2 -----
const NoShelf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const SAMPLE: Pt[] = [[0, 0], [2, 0], [0, 1]];
  const PERMS: [number, number, number][] = [[0, 1, 2], [2, 1, 0], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1]];
  const cell = (k: number) => ({ ox: 1010 + (k % 3) * 270, oy: 220 + Math.floor(k / 3) * 250 });
  const drawn = w(2, 'four triangles', 0, 0);
  const t6 = w(2, 'six');
  const BOX = [[0, 0], [2, 0], [2, 2], [0, 2]] as Pt[];
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        {/* L1: shelf bars on a sample triangle */}
        <GW from={0} to={L2}>
          <Poly pts={pts(SAMPLE)} color={BLU} width={6} fill={BLU} fillOpacity={0.12} progress={ease(f, w(0, 'miss'), 20)} />
        </GW>
        <Bar a={G([0, 0])} b={G([2, 0])} start={w(0, 'level')} end={L2} width={12} />
        <Bar a={G([0, 0])} b={G([0, 1])} start={w(0, 'upright')} end={L2} width={12} />
        {/* L2: one dot per row and column */}
        <GW from={L2} to={L3}>
          {[0, 1, 2].map((r) => (
            <rect key={`r${r}`} x={340} y={200 + 200 * r - 60} width={580} height={120} rx={20} fill={BLU} fillOpacity={0.12 * ease(f, w(1, 'rows') + r * 6, 8)} />
          ))}
          {[0, 1, 2].map((c) => (
            <rect key={`c${c}`} x={420 + 200 * c - 60} y={120} width={120} height={560} rx={20} fill={VIO} fillOpacity={0.12 * ease(f, w(1, 'columns') + c * 6, 8)} />
          ))}
        </GW>
        <BoardDots glows={[{ pts: [[0, 0], [1, 2], [2, 1]], start: w(1, 'three dots'), color: BLU, end: L3 }]} />
        {/* L4: big no-shelf triangle in the 2×2 box */}
        <GW from={L4}>
          <Poly pts={pts(BOX)} color="#8a91a0" width={6} progress={ease(f, w(3, 'two by two'), 20)} />
          <Poly pts={pts([[0, 0], [0, 2], [1, 2]])} color="#8a91a0" fill="#8a91a0" fillOpacity={0.3} width={4} progress={ease(f, w(3, 'minus'), 16)} />
          <Poly pts={pts([[0, 0], [2, 0], [2, 1]])} color="#8a91a0" fill="#8a91a0" fillOpacity={0.3} width={4} progress={ease(f, w(3, 'minus', 0, 8), 16)} />
          <Poly pts={pts([[1, 2], [2, 2], [2, 1]])} color="#8a91a0" fill="#8a91a0" fillOpacity={0.3} width={4} progress={ease(f, w(3, 'minus', 0, 16), 16)} />
          <Poly pts={pts([[0, 0], [1, 2], [2, 1]])} color={RED} fill={RED} fillOpacity={0.12} width={9} progress={ease(f, w(3, 'each'), 24)} />
        </GW>
        <GW from={L3} to={L4}>
          {PERMS.map((p, k) => {
            const { ox, oy } = cell(k);
            const dd: Pt[] = p.map((c, r): Pt => [c, r]);
            const diag = k < 2;
            return (
              <MiniBoard key={k} ox={ox} oy={oy} u={70} dotR={7} start={t6 + k * 5} picks={dd} pickFrom={t6 + k * 5}
                shapes={diag ? [] : [{ g: dd, color: BLU, from: drawn + (k - 2) * 8 }]} />
            );
          })}
        </GW>
      </Stage>
      <Label x={620} y={128} start={w(0, 'shelf')} end={L2} size={56} color={GRN} weight={900}>shelf</Label>
      <Chip x={1000} y={330} start={w(0, 'does every')} end={L2} color={VIO} soft size={56}>Every triangle?</Chip>
      <Label x={1000} y={200} center={false} start={w(1, 'three')} end={L3} size={60} weight={900}>3 dots</Label>
      <Label x={1000} y={290} center={false} start={w(1, 'rows')} end={L3} size={56} color={BLU}>different rows</Label>
      <Label x={1000} y={370} center={false} start={w(1, 'columns')} end={L3} size={56} color={VIO}>different columns</Label>
      <Label x={1010} y={108} center={false} start={t6} end={L4} size={56} weight={900}>6 ways</Label>
      {[0, 1].map((k) => (
        <Label key={k} x={cell(k).ox + 105} y={cell(k).oy + 160} start={w(2, 'straight') + k * 6} end={L4} size={48} color={RED} weight={900}>flat ✗</Label>
      ))}
      <Chip x={1010} y={690} start={drawn + 24} end={L4} color={BLU} soft size={52}>4 triangles</Chip>
      <EqSplit x={1000} y={200} parts={[[T`1 + \dfrac{1}{2} + 1 =`, w(3, 'minus')], [T`\dfrac{5}{2}`, w(3, 'five')]]} />
      <EqSplit x={1000} y={420} lastColor={RED} parts={[[T`4 - \dfrac{5}{2} =`, w(3, 'four minus')], [T`\dfrac{3}{2}`, w(3, 'three over')]]} />
      <Label x={487} y={410} start={w(3, 'minus', 0, 16)} size={56} center weight={900} color="#5b6270">1</Label>
      <Label x={770} y={222} start={w(3, 'minus', 0, 16)} size={56} center weight={900} color="#5b6270">1</Label>
      <div style={{ position: 'absolute', left: 836, top: 512, opacity: ease(f, w(3, 'minus', 0, 16), 8) }}><Tex tex={T`\dfrac{1}{2}`} size={56} color="#5b6270" /></div>
    </>
  );
};

const Level: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const third = [0, 1, 2];
  const top: Pt[][] = third.map((x) => [[0, 0], [2, 0], [x, 1]]);
  const bot: Pt[][] = third.map((x) => [[0, 2], [2, 2], [x, 1]]);
  const midU: Pt[][] = third.map((x) => [[0, 1], [2, 1], [x, 0]]);
  const midD: Pt[][] = third.map((x) => [[0, 1], [2, 1], [x, 2]]);
  const shapes3 = [...top, ...bot, ...midU, ...midD];
  const st = [w(2, 'three dots'), w(2, 'dots'), w(2, 'below'), w(2, 'bottom', 0, 12), w(2, 'bottom', 0, 22), w(2, 'above'), w(2, 'middle'), w(2, 'middle', 0, 10), w(2, 'middle', 0, 20), w(2, 'plus', 0, 0), w(2, 'plus', 0, 7), w(2, 'plus', 0, 14)];
  const fix = [st[0], st[1], st[2], st[3], st[4], st[5], st[6], st[7], st[8], w(2, 'plus', 0, 4), w(2, 'plus', 0, 12), w(2, 'plus', 0, 20)];
  const gEnd = [fix[3] - 2, fix[6] - 2, fix[9] - 2, L3 + 400];
  const ends = [gEnd[0], gEnd[0], gEnd[0], gEnd[1], gEnd[1], gEnd[1], gEnd[2], gEnd[2], gEnd[2], L4 - 4, L4 - 4, L4 - 4];
  const bars: ([Pt, Pt] | null)[] = [
    ...third.map((): [Pt, Pt] => [[0, 0], [2, 0]]),
    ...third.map((): [Pt, Pt] => [[0, 2], [2, 2]]),
    ...third.map((): [Pt, Pt] => [[0, 1], [2, 1]]),
    ...third.map((): [Pt, Pt] => [[0, 1], [2, 1]]),
  ];
  // L4: short shelves (length 1) with a far-row dot
  const sh: Pt[][] = [0, 1, 2].map((x) => [[0, 0], [1, 0], [x, 2]]);
  const barsS = sh.map((): [Pt, Pt] => [[0, 0], [1, 0]]);
  const s4 = [w(3, 'three dots'), w(3, 'dots'), w(3, 'across')];
  void ends;
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        <BoardDots glows={[
          { pts: [[0, 1], [1, 1], [2, 1]], start: w(1, 'third'), color: GRN, end: L3 },
          { pts: [[0, 2], [1, 2], [2, 2]], start: w(3, 'three dots'), color: GRN },
        ]} />
        <GW from={0} to={L3}>
          <Bar a={G([0, 0])} b={G([2, 0])} start={w(1, 'shelf')} end={L3} width={12} />
        </GW>
        <GW from={L3} to={L4}>
          <Spots shapes={shapes3} starts={fix} ends={ends} bars={bars} color={BLU} fill={BLU} width={7} />
        </GW>
        <GW from={L4}>
          {[[0, 0, 1, 0], [1, 0, 2, 0], [0, 2, 1, 2], [1, 2, 2, 2]].map(([a, b, c, d], i) => (
            <Bar key={i} a={G([a, b])} b={G([c, d])} start={w(3, 'top and bottom') + i * 4} width={12} dur={10} />
          ))}
          <Spots shapes={sh} starts={s4} color={BLU} fill={BLU} bars={barsS} width={7} />
        </GW>
      </Stage>
      <EqSplit x={1000} y={170} end={w(0, "let's count")} parts={[[T`\dfrac{3}{2}`, 0], [<span key="x" style={{ background: RED, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 56, fontWeight: 900 }}>≠ 1</span>, w(0, 'not one')]]} size={80} />
      <Label x={1000} y={150} center={false} start={w(0, 'level shelves')} size={66} weight={900} color={GRN}>Level shelves</Label>
      <Chip x={1000} y={260} start={w(1, 'height one')} end={L3} color={GRN} soft size={52}>height 1</Chip>
      <EqSplit x={1000} y={250} parts={[[T`3`, w(2, 'three')], [T`+ 3`, w(2, 'three', 0, 0, 1)], [T`+ 3`, w(2, 'three', 0, 0, 2)], [T`+ 3`, w(2, 'three', 0, 0, 3)], [T`= 12`, w(2, 'twelve')]]} size={64} lastColor={OK} />
      <Label x={1000} y={340} center={false} start={w(3, 'of one')} size={52}>shelf length 1</Label>
      <Label x={1000} y={410} center={false} start={w(3, 'height two')} size={52}>height 2</Label>
      <EqSplit x={1000} y={520} lastColor={OK} parts={[[T`2 \times`, w(3, 'rows')], [T`2 \times`, w(3, 'two each')], [T`3`, w(3, 'three')], [T`= 12`, w(3, 'twelve')]]} size={72} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Upright: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const rot = ease(f, w(0, 'turn'), 40) * 90;
  const end4 = lineEnd(scene, 3);
  const SMP: Pt[] = [[0, 0], [2, 0], [1, 1]];
  const RT: Pt[] = [[0, 0], [2, 0], [2, 1]];
  const abs = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(i, p, sk, off, nth);
  return (
    <>
      <Stage>
        <g transform={`rotate(${rot} 620 400)`}>
          <Hash op={0.15} />
          <GW from={0} to={L2}>
            <Poly pts={pts(SMP)} color={BLU} width={8} fill={BLU} fillOpacity={0.14} />
            <Bar a={G([0, 0])} b={G([2, 0])} start={0} width={14} dur={1} color={rot > 45 ? VIO : GRN} />
          </GW>
          <BoardDots />
        </g>
        <GW from={L2} to={L3}>
          <Shape g={RT} start={abs(1, 'sixteen')} color={OK} fill={OK} dur={20} width={9} />
          <Bar a={G([0, 0])} b={G([2, 0])} start={abs(1, 'level')} width={14} />
          <Bar a={G([2, 0])} b={G([2, 1])} start={abs(1, 'upright')} width={14} color={VIO} />
        </GW>
      </Stage>
      <Label x={1000} y={150} center={false} start={abs(0, 'level shelf')} end={L2} size={56} color={GRN} weight={900}>level</Label>
      <EqSplit x={1000} y={220} end={L2} lastColor={OK} parts={[[T`12 + 12 =`, 0], [T`24`, abs(0, 'twenty-four')]]} size={72} />
      <Label x={1000} y={340} center={false} start={abs(0, 'upright shelves')} end={L2} size={56} color={VIO} weight={900}>upright</Label>
      <EqSplit x={1000} y={410} end={L2} lastColor={OK} parts={[[T`24`, abs(0, 'twenty-four', 0, 0, 1)]]} size={72} />
      <Chip x={1000} y={180} start={abs(1, 'sixteen')} end={L3} color={GRN} size={56}>16 with legs 1 and 2</Chip>
      <Label x={1000} y={300} center={false} start={abs(1, 'both')} end={L3} size={56} weight={900}>both kinds</Label>
      <Label x={1000} y={380} center={false} start={abs(1, 'counted')} end={L3} size={56} weight={900} color={RED}>counted twice</Label>
      <EqSplit x={1000} y={200} lastColor={OK} size={72} parts={[
        [T`24`, abs(2, 'twenty-four')],
        [T`+ 24`, abs(2, 'twenty-four', 0, 0, 1)],
        [T`- 16`, abs(2, 'sixteen')],
        [T`= 32`, abs(3, 'thirty-two')],
      ]} />
      <ChoiceRow greenAt={abs(3, 'thirty-two')} />
      <Chime start={end4} />
      <Chip x={1000} y={380} start={abs(4, 'pick')} color={GRN} soft size={56}>Families</Chip>
      <Chip x={1380} y={380} start={abs(4, 'pick', 0, 6)} color={VIO} size={56}>Shelves ✓</Chip>
      <Label x={1000} y={510} center={false} start={abs(4, 'too many')} size={56} weight={900} color={VIO}>too many shapes? use me</Label>
    </>
  );
};

// ----- traps -----
const R1: Pt[] = [[0, 0], [2, 0], [2, 1]];
const R2: Pt[] = [[0, 2], [2, 2], [1, 1]];
const R3: Pt[] = [[2, 0], [2, 1], [0, 2]];
const R4: Pt[] = [[0, 0], [0, 2], [1, 1]];
const NS: Pt[] = [[0, 0], [1, 2], [2, 1]];
const NOSHELF: Pt[][] = [[[0, 0], [2, 1], [1, 2]], [[1, 0], [0, 1], [2, 2]], [[1, 0], [2, 1], [0, 2]], [[2, 0], [0, 1], [1, 2]]];

const FamChip: React.FC<{ x: number; y: number; start: number; color: string; off?: boolean; children: React.ReactNode; end: number }> = ({ x, y, start, color, off, children, end }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} soft={off} dashed={off} size={52}>{children}</Chip>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const E = [S[1], S[2], S[3], S[4], INF];
  const X = 700;
  void f;
  const head = (k: number, letter: string, val: string, a: number) => (
    <Label x={X} y={150} center={false} start={a} end={E[k]} size={110} weight={900} color={RED}>{letter}&nbsp;&nbsp;{val}</Label>
  );
  return (
    <>
      <Card x={120} y={130} w={1680} h={570} start={0} end={S[4]} />
      <Stage>
        {/* A */}
        <MiniBoard ox={250} oy={230} u={150} start={0} end={E[0]} shapes={[{ g: R1, color: GRN, from: w(0, 'family') }, { g: R2, color: VIO, dashed: true, op: 0.5, from: w(0, 'family') }, { g: R3, color: AMB, dashed: true, op: 0.5, from: w(0, 'family') }]} />
        {/* B */}
        <MiniBoard ox={250} oy={230} u={150} start={S[1]} end={E[1]} shapes={[{ g: R1, color: GRN, from: S[1] }, { g: R2, color: VIO, from: S[1] }, { g: R3, color: AMB, dashed: true, op: 0.55, from: w(1, 'eight') }]} />
        {/* C */}
        <MiniBoard ox={250} oy={230} u={150} start={S[2]} end={E[2]} shapes={[{ g: R1, color: GRN, from: S[2] }, { g: R2, color: VIO, from: S[2] }, { g: R3, color: AMB, from: S[2] }, { g: R4, color: VIO, dashed: true, op: 0.7, from: w(2, 'sideways') }]} />
        {/* E */}
        <MiniBoard ox={250} oy={230} u={150} start={S[3]} end={E[3]} shapes={[{ g: R1, color: GRN, op: 0.3, from: S[3] }, { g: R2, color: VIO, op: 0.3, from: S[3] }, { g: R3, color: AMB, op: 0.3, from: S[3] }, { g: NS, color: RED, from: w(3, 'four') }]} />
        {/* L5: the four no-shelf triangles */}
        {NOSHELF.map((t, k) => (
          <MiniBoard key={k} ox={230 + k * 420} oy={250} u={110} dotR={9} start={S[4] + k * 6} shapes={[{ g: t, color: RED, from: S[4] + k * 6 }]} />
        ))}
      </Stage>
      {/* A */}
      {head(0, 'A', '16', w(0, 'sixteen'))}
      <FamChip x={X} y={330} start={w(0, 'family one')} end={E[0]} color={GRN}>right</FamChip>
      <FamChip x={X + 240} y={330} start={w(0, 'family one')} end={E[0]} color={VIO} off>roofs</FamChip>
      <FamChip x={X + 500} y={330} start={w(0, 'family one')} end={E[0]} color={AMB} off>skinny</FamChip>
      <Label x={X} y={460} center={false} start={w(0, 'legs')} end={E[0]} size={56}>legs 1 and 2</Label>
      {/* B */}
      {head(1, 'B', '24', w(1, 'twenty-four'))}
      <FamChip x={X} y={330} start={S[1] + 10} end={E[1]} color={GRN}>right</FamChip>
      <FamChip x={X + 240} y={330} start={S[1] + 10} end={E[1]} color={VIO}>roofs</FamChip>
      <FamChip x={X + 500} y={330} start={S[1] + 10} end={E[1]} color={AMB} off>skinny</FamChip>
      <Strike x={X + 515} y={358} w={190} start={w(1, 'eight')} end={E[1]} />
      <Label x={X} y={460} center={false} start={w(1, 'eight')} end={E[1]} size={56} color={AMB} weight={900}>8 left out</Label>
      {/* C */}
      {head(2, 'C', '28', w(2, 'twenty-eight'))}
      <FamChip x={X} y={330} start={S[2] + 10} end={E[2]} color={GRN}>right</FamChip>
      <FamChip x={X + 240} y={330} start={S[2] + 10} end={E[2]} color={VIO}>roofs</FamChip>
      <FamChip x={X + 500} y={330} start={S[2] + 10} end={E[2]} color={AMB}>skinny</FamChip>
      <EqSplit x={X} y={450} end={E[2]} lastColor={RED} parts={[[T`32 - 4 =`, w(2, 'four')], [T`28`, w(2, 'four', 0, 12)]]} />
      {/* E */}
      {head(3, 'E', '36', w(3, 'thirty-six'))}
      <FamChip x={X} y={330} start={S[3] + 10} end={E[3]} color={GRN}>right</FamChip>
      <FamChip x={X + 240} y={330} start={S[3] + 10} end={E[3]} color={VIO}>roofs</FamChip>
      <FamChip x={X + 500} y={330} start={S[3] + 10} end={E[3]} color={AMB}>skinny</FamChip>
      <FamChip x={X + 790} y={330} start={w(3, 'no shelf')} end={E[3]} color={RED}>no shelf</FamChip>
      <EqSplit x={X} y={450} end={E[3]} lastColor={RED} parts={[[T`32 + 4 =`, w(3, 'four')], [T`36`, w(3, 'four', 0, 12)]]} />
      {/* L5 */}
      <Label x={960} y={116} start={S[4]} size={60} weight={900} color={RED}>The four with no shelf</Label>
      {NOSHELF.map((_, k) => (
        <div key={k} style={{ position: 'absolute', left: 340 + k * 420, top: 530, transform: 'translateX(-50%)', opacity: ease(f, w(4, 'three over') + k * 5, 8) }}>
          <Tex tex={T`\dfrac{3}{2}`} size={72} color={RED} />
        </div>
      ))}
      <ChoiceRow greenAt={0} />
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1);
  return (
    <>
      <Stage>
        <Hash op={0.15} />
        <BoardDots />
      </Stage>
      <Label x={620} y={700} start={w(0, 'same')} size={56} weight={900}>Same 9 dots</Label>
      <Chip x={1000} y={560} start={w(0, 'exactly', 1)} color={BLU} soft size={64}>area = 2</Chip>
      <QCard x={1000} y={130} w={880} sz={48} mk={w(1, 'area exactly two')} v st={L1} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1800} sz={48} mk={0} v />
    <Stage>
      <MiniBoard ox={1000} oy={440} u={100} dotR={11} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const CORNER_TRIS: { g: Pt[]; lv: [Pt, Pt]; up: [Pt, Pt] }[] = [
  { g: [[0, 0], [2, 0], [0, 2]], lv: [[0, 0], [2, 0]], up: [[0, 0], [0, 2]] },
  { g: [[0, 0], [2, 0], [2, 2]], lv: [[0, 0], [2, 0]], up: [[2, 0], [2, 2]] },
  { g: [[2, 0], [2, 2], [0, 2]], lv: [[0, 2], [2, 2]], up: [[2, 0], [2, 2]] },
  { g: [[0, 0], [0, 2], [2, 2]], lv: [[0, 2], [2, 2]], up: [[0, 0], [0, 2]] },
];

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const cols = [0, 1, 2];
  const lvShapes: Pt[][] = [...cols.map((x): Pt[] => [[0, 0], [2, 0], [x, 2]]), ...cols.map((x): Pt[] => [[0, 2], [2, 2], [x, 0]])];
  const lvBars = lvShapes.map((_, i): [Pt, Pt] => (i < 3 ? [[0, 0], [2, 0]] : [[0, 2], [2, 2]]));
  const lvStarts = [w(2, 'three dots'), w(2, 'two rows'), w(2, 'down'), w(2, 'bottom'), w(2, 'works'), w(2, 'same way')];
  const turn = w(3, 'turn');
  const rot = ease(f, turn, 40) * 90;
  const sample = Math.max(w(3, 'upright'), turn + 40);
  const cs = [w(4, 'four'), w(4, 'triangles'), w(4, 'both'), w(4, 'shelf')];
  return (
    <>
      <Stage>
        {/* L0: the area-3/2 triangle has no shelf */}
        <MiniBoard ox={1100} oy={450} u={130} dotR={12} start={w(0, 'no shelf')} end={L1} shapes={[{ g: NS, color: RED, from: w(0, 'no shelf') }]} />
        <g transform={`rotate(${rot} 620 400)`}>
          <Hash op={0.15} />
          <BoardDots glows={[
            { pts: [[0, 2], [1, 2], [2, 2]], start: lvStarts[0], color: GRN, end: lvStarts[3] },
            { pts: [[0, 0], [1, 0], [2, 0]], start: lvStarts[3], color: GRN, end: L3 },
          ]} />
          <Bar a={G([0, 1])} b={G([2, 1])} start={w(3, 'middle')} end={turn} color={RED} width={12} />
        </g>
        {/* L1: shelf of 2 (level) */}
        <Bar a={G([0, 0])} b={G([2, 0])} start={w(1, 'shelf')} end={L2} width={12} />
        <GW from={L2} to={L3}>
          <Spots shapes={lvShapes} starts={lvStarts} bars={lvBars} color={BLU} fill={BLU} width={7} />
        </GW>
        {/* L3: after the turn, one upright triangle with its shelf */}
        <GW from={sample} to={L4}>
          <Shape g={[[0, 0], [0, 2], [2, 1]]} start={sample} color={BLU} fill={BLU} dur={18} width={8} />
          <Bar a={G([0, 0])} b={G([0, 2])} start={sample} color={VIO} width={12} />
        </GW>
        {/* L4: four corner triangles, each with a level and an upright shelf */}
        {CORNER_TRIS.map((t, i) => (
          <React.Fragment key={i}>
            <Shape g={t.g} start={cs[i]} end={cs[i + 1] ?? L5} color={BLU} fill={BLU} dur={16} width={8} />
            <Bar a={G(t.lv[0])} b={G(t.lv[1])} start={cs[i] + 4} end={cs[i + 1] ?? L5} width={12} dur={10} />
            <Bar a={G(t.up[0])} b={G(t.up[1])} start={cs[i] + 8} end={cs[i + 1] ?? L5} color={VIO} width={12} dur={10} />
          </React.Fragment>
        ))}
      </Stage>
      {/* L0 */}
      <EqSplit x={1000} y={130} end={L1} parts={[[<span key="n">no shelf:</span>, w(0, 'no shelf')], [T`\dfrac{3}{2}`, w(0, 'three over')], [<span key="x" style={{ color: RED }}>✗</span>, w(0, 'so')]]} size={72} />
      <Chip x={1430} y={540} start={w(0, 'needs')} end={L1} color={GRN} size={56}>needs a shelf</Chip>
      {/* L1 */}
      <EqSplit x={1000} y={150} end={L2} parts={[[T`\text{base} \times \text{height} =`, w(1, 'base')], [T`4`, w(1, 'four')]]} size={72} />
      <Chip x={1000} y={330} start={w(1, 'shelf')} end={L2} color={GRN} size={56}>shelf 2</Chip>
      <Chip x={1000} y={450} start={w(1, 'height', 0, 0, 1)} end={L2} color={VIO} size={56}>height 2</Chip>
      {/* L2-L4 */}
      <Counter x={1000} y={130} starts={lvStarts} cap={6} color={BLU} end={w(2, 'six')} size={110} />
      <Label x={1000} y={140} center={false} start={w(2, 'six')} end={L5} size={64} weight={900} color={GRN}>level: 6</Label>
      <Label x={1000} y={330} center={false} start={w(3, 'middle')} end={L4} size={56} weight={900} color={RED}>height only 1 ✗</Label>
      <Label x={1000} y={230} center={false} start={w(3, 'six')} end={L5} size={64} weight={900} color={VIO}>upright: 6</Label>
      <Counter x={1000} y={330} starts={cs} color={BLU} end={L5} />
      <Label x={1000} y={440} center={false} start={w(4, 'counted')} end={L5} size={56} weight={900} color={RED}>counted twice</Label>
      {/* L5-L6 */}
      <EqSplit x={1000} y={580} lastColor={OK} size={72} parts={[
        [T`6`, w(5, 'six')],
        [T`+ 6`, w(5, 'plus')],
        [T`- 4`, w(5, 'minus')],
        [T`= 8`, w(6, 'eight')],
      ]} />
      <Confetti x={1700} y={450} start={L6} seed={8} />
      <Badge x={1600} y={330} value="8" start={L6} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={960} y={230} center size={72} parts={[
        [<span key="a" style={{ color: GRN }}>Area 1</span>, w(0, 'area')],
        [T`\rightarrow`, w(0, 'means')],
        [T`\text{base} \times \text{height} =`, w(0, 'base')],
        [T`2`, w(0, 'is two', 1)],
      ]} />
      <Label x={960} y={400} start={w(0, 'sort')} size={64} weight={900} color={VIO}>Sort by shape or by shelf,</Label>
      <Label x={960} y={500} start={w(0, 'fix')} size={64} weight={900}>fix double counts</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-legs': Legs,
  'sol1-roofs': Roofs,
  'sol1-skinny': Skinny,
  'sol1-total': Total,
  'sol2-noshelf': NoShelf,
  'sol2-level': Level,
  'sol2-upright': Upright,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the 9 dots with ONE purple roof. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Miss', <span key="t" style={{ color: RED }}>None?</span>]}>
    <svg width={620} height={620} viewBox="320 100 600 600">
      <g stroke="#333" strokeWidth={14} strokeLinecap="round" opacity={0.3}>
        <line x1={520} y1={120} x2={520} y2={680} />
        <line x1={720} y1={120} x2={720} y2={680} />
        <line x1={340} y1={300} x2={900} y2={300} />
        <line x1={340} y1={500} x2={900} y2={500} />
      </g>
      <Poly pts={[G([0, 0]), G([2, 0]), G([1, 1])]} color={VIO} width={20} fill={VIO} fillOpacity={0.3} />
      {D3.map((d, i) => <circle key={i} cx={G(d)[0]} cy={G(d)[1]} r={24} fill="#333" />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
