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

export const SLUG = '2026-11-29-corner-cut-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GHOST = '#9aa3b5';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). Compound words keep their hyphen. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the grid ----------
type G = { x: number; y: number; s: number; cols: number; rows: number };
const gx = (g: G, i: number) => g.x + g.s * i; // column line i
const gy = (g: G, j: number) => g.y - g.s * j; // row line j, counted from the bottom
const MAIN: G = { x: 140, y: 760, s: 120, cols: 4, rows: 4 };
const GI: G = { x: 680, y: 770, s: 140, cols: 4, rows: 4 };
const GQ: G = { x: 200, y: 750, s: 140, cols: 4, rows: 4 };
const GV: G = { x: 360, y: 700, s: 110, cols: 5, rows: 4 };
const inL = (c: number, r: number) => !(c >= 2 && r >= 2); // the missing block: columns 2+ and rows 2+
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const op = (f: number, start: number, end = INF) => ease(f, start, 8) * (1 - ease(f, end - 6, 6));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** The L: white cells with grid lines. `at(c, r)` = frame each cell appears (default `start`). The missing block is never drawn. */
const Shape: React.FC<{ g: G; start?: number; end?: number; at?: (c: number, r: number) => number }> = ({ g, start = 0, end = INF, at: cellAt }) => {
  const f = useCurrentFrame();
  const cells: React.ReactNode[] = [];
  for (let c = 0; c < g.cols; c++) {
    for (let r = 0; r < g.rows; r++) {
      if (!inL(c, r)) continue;
      cells.push(<rect key={`${c}-${r}`} x={gx(g, c)} y={gy(g, r + 1)} width={g.s} height={g.s} fill="#fff" stroke="#333" strokeWidth={3} opacity={op(f, cellAt ? cellAt(c, r) : start, end)} />);
    }
  }
  return <Svg>{cells}</Svg>;
};

/** A rectangle snapped to grid lines: columns a..b, rows c..d (line numbers). */
const Rc: React.FC<{ g: G; r: number[]; color: string; fill?: number; w?: number; dash?: string; start?: number; end?: number; a?: number }> = ({
  g, r, color, fill = 0.2, w = 6, dash, start = 0, end = INF, a = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [x0, x1, y0, y1] = r;
  return (
    <Svg>
      <rect x={gx(g, x0)} y={gy(g, y1)} width={(x1 - x0) * g.s} height={(y1 - y0) * g.s} fill={fill > 0 ? color : 'none'} fillOpacity={fill} stroke={w > 0 ? color : 'none'} strokeWidth={w} strokeDasharray={dash} opacity={op(f, start, end) * a} />
    </Svg>
  );
};

/** A glowing grid line from line-crossing (i1, j1) to (i2, j2). */
const Ln: React.FC<{ g: G; p: number[]; color: string; start: number; end?: number; w?: number }> = ({ g, p, color, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <Svg>
      <line x1={gx(g, p[0])} y1={gy(g, p[1])} x2={gx(g, p[2])} y2={gy(g, p[3])} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op(f, start, end) * 0.9} />
    </Svg>
  );
};

/** One rectangle stepping through grid positions (items = [rect, frame]); earlier positions stay as faint ghosts. */
const Steps: React.FC<{ g: G; items: [number[], number][]; color: string; end?: number }> = ({ g, items, color, end = INF }) => {
  const f = useCurrentFrame();
  const shown = items.filter(([, t]) => f >= t);
  return (
    <>
      {shown.map(([r, t], k) => {
        const last = k === shown.length - 1;
        return <Rc key={k} g={g} r={r} color={color} start={t} end={end} a={last ? 1 : 0.3} fill={last ? 0.25 : 0.06} w={last ? 7 : 3} />;
      })}
    </>
  );
};

/** A "×n" counter that goes up at each frame in `times`. */
const Counter: React.FC<{ x: number; y: number; times: number[]; end?: number; color?: string }> = ({ x, y, times, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  const n = times.filter((t) => f >= t).length;
  if (n === 0 || f >= end) return null;
  const t = times[n - 1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, t))})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), background: color, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900 }}>×{n}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 96, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The L-shape is a {mk(m1, '4 by 4 grid')} with a {mk(m2, '2 by 2 block')} removed from one corner, as shown. How many {mk(m3, 'rectangles of any size')} are in the figure? {mk(m4, '(A square counts as a rectangle.)')}
    </div>
  );
};
const CHOICES = ['30', '42', '51', '60', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sn = wf(scene, 0, 'corner');
  const hm = wf(scene, 0, 'rectangles');
  const lift = ease(f, sn + 8, 22);
  const go = ease(f, sn, 6) * (1 - ease(f, sn + 18, 14));
  return (
    <>
      <Shape g={GI} />
      <Svg>
        <rect x={gx(GI, 2) + lift * 70} y={gy(GI, 4) - lift * 70} width={2 * GI.s} height={2 * GI.s} fill={GHOST} fillOpacity={0.2} stroke={GHOST} strokeWidth={4} strokeDasharray="12 8" opacity={go} />
      </Svg>
      <Rc g={GI} r={[0, 1, 1, 3]} color={GRN} start={hm} end={hm + 34} />
      <Rc g={GI} r={[1, 3, 0, 1]} color={GRN} start={hm + 34} end={hm + 68} />
      <Chip x={1330} y={330} start={wf(scene, 0, 'many')} color={GRN} size={72}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { ...GI, x: lerp(GI.x, GQ.x, k), y: lerp(GI.y, GQ.y, k) };
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const pulses = [w(3, 'thirty'), w(3, 'forty-two'), w(3, 'fifty-one'), w(3, 'sixty'), w(3, 'one')];
  return (
    <>
      <Shape g={g} />
      <Rc g={GQ} r={[0, 4, 0, 4]} color={GHOST} fill={0} w={5} dash="14 10" start={w(1, 'four')} end={w(1, 'four') + 60} />
      <Rc g={GQ} r={[2, 4, 2, 4]} color={GHOST} fill={0.15} w={5} dash="14 10" start={w(1, 'two')} end={w(1, 'two') + 60} />
      <QCard x={900} y={140} w={960} sz={48} m1={w(1, 'four')} m2={w(1, 'two')} m3={w(2, 'rectangles')} m4={w(2, 'square')} />
      <ChoiceRow x={900} y={640} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'tiny');
  const t2 = wf(scene, 0, 'long');
  const t3 = wf(scene, 0, 'big');
  const L2 = at(scene, 1);
  const none = wf(scene, 1, 'none');
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[1, 2, 1, 2]} color={GRN} start={t1} end={t2} />
      <Rc g={MAIN} r={[0, 1, 0, 3]} color={GRN} start={t2} end={t3} />
      <Rc g={MAIN} r={[0, 4, 0, 2]} color={GRN} start={t3} end={L2} />
      <Chip x={800} y={330} start={wf(scene, 0, 'lines')} end={L2} color={GRN} soft size={52}>sides run along grid lines</Chip>
      <Rc g={MAIN} r={[1, 3, 1, 3]} color={RED} start={none} />
      <Rc g={MAIN} r={[2, 3, 2, 3]} color={RED} fill={0.3} w={5} dash="10 8" start={wf(scene, 1, 'missing')} />
      <Mk x={gx(MAIN, 2)} y={gy(MAIN, 2)} start={wf(scene, 1, 'missing')} size={110}>✗</Mk>
      <Chip x={800} y={330} start={wf(scene, 1, 'must')} color={RED} soft size={52}>every square must be in the L</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={52} />
    <Shape g={{ x: 520, y: 835, s: 60, cols: 4, rows: 4 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two arms ----------
const Arms: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const bot = wf(scene, 0, 'bottom');
  const left = wf(scene, 0, 'left');
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 4, 0, 2]} color={GRN} fill={0.25} w={0} start={bot} />
      <Rc g={MAIN} r={[0, 2, 0, 4]} color={VIO} fill={0.25} w={0} start={left} />
      <Label x={380} y={775} start={bot} color={GRN} weight={900}>bottom arm</Label>
      <Label x={650} y={625} center={false} start={wf(scene, 0, 'rows')} color={GRN} weight={900}>2 rows</Label>
      <div style={{ position: 'absolute', left: 80, top: 520, transform: 'translate(-50%, -50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, left, 10) }}>left arm</div>
      <Label x={260} y={205} start={wf(scene, 0, 'columns')} color={VIO} weight={900}>2 columns</Label>
      {/* L2: a tall rectangle cannot widen into the missing block */}
      <Rc g={MAIN} r={[0, 2, 1, 4]} color={VIO} fill={0.1} start={wf(scene, 1, 'reaches')} end={L3} />
      <Rc g={MAIN} r={[0, 3, 1, 4]} color={RED} fill={0.05} w={5} dash="10 8" start={wf(scene, 1, 'missing')} end={wf(scene, 1, 'missing') + 30} />
      <Rc g={MAIN} r={[2, 3, 2, 4]} color={RED} fill={0.35} w={0} start={wf(scene, 1, 'missing')} end={wf(scene, 1, 'missing') + 30} />
      <Chip x={800} y={300} start={wf(scene, 1, 'reaches')} end={L3} color={VIO} soft size={52}>reaches up → left arm</Chip>
      {/* L3 */}
      <Rc g={MAIN} r={[1, 4, 0, 2]} color={GRN} fill={0.1} start={wf(scene, 2, 'stays')} />
      <Chip x={800} y={300} start={wf(scene, 2, 'stays')} color={GRN} soft size={52}>otherwise → bottom arm</Chip>
      <Chip x={800} y={420} start={wf(scene, 2, 'every')} color={AMB} size={56}>every rectangle fits in an arm</Chip>
    </>
  );
};

// ---------- solution 1: count one arm ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const a0 = w(0, 'across'), v0 = w(0, 'up-and-down');
  const h1 = w(1, 'across'), v2 = w(2, 'up-and-down');
  const turn = ease(f, w(5, 'turned'), 26);
  const tf = w(5, 'turned') + 34;
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 4, 0, 2]} color={GRN} fill={0.22} w={0} start={0} />
      <Rc g={MAIN} r={[0, 2, 0, 4]} color={VIO} fill={0.08} w={0} start={0} end={tf} />
      <Rc g={MAIN} r={[0, 2, 0, 4]} color={VIO} fill={0.22} w={0} start={tf} />
      {/* L1: one rectangle, two across lines and two up-and-down lines */}
      <Rc g={MAIN} r={[1, 3, 0, 2]} color={C.ink} fill={0.06} w={5} start={w(0, 'each')} end={L1} />
      <Ln g={MAIN} p={[1, 2, 3, 2]} color={AMB} start={a0} end={L1} />
      <Ln g={MAIN} p={[1, 0, 3, 0]} color={AMB} start={a0 + 10} end={L1} />
      <Ln g={MAIN} p={[1, 0, 1, 2]} color={VIO} start={v0} end={L1} />
      <Ln g={MAIN} p={[3, 0, 3, 2]} color={VIO} start={v0 + 10} end={L1} />
      <Chip x={800} y={250} start={a0} end={L1} color={AMB} soft size={52}>2 across lines</Chip>
      <Chip x={800} y={350} start={v0} end={L1} color={VIO} soft size={52}>2 up-and-down lines</Chip>
      {/* L2 */}
      {[0, 1, 2].map((j) => <Ln key={j} g={MAIN} p={[0, j, 4, j]} color={AMB} start={h1 + j * 16} end={L2} />)}
      {[[760, 640, 640], [640, 520, 660], [760, 520, 690]].map(([ya, yb, bx], k) => (
        <Svg key={`pr${k}`}>
          <path d={`M ${bx - 12} ${ya - 6} H ${bx} V ${yb + 6} H ${bx - 12}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={op(f, w(1, "that's") + k * 12, L2)} />
        </Svg>
      ))}
      <Chip x={800} y={230} start={w(1, 'pick')} color={C.ink} soft size={52} end={L4}>pick 2</Chip>
      <EqSplit x={800} y={330} end={L4} parts={[[T`3 \text{ lines} \to`, w(1, 'three')], [T`3 \text{ pairs}`, w(1, "that's")]]} />
      {/* L3 */}
      {[0, 1, 2, 3, 4].map((i) => <Ln key={i} g={MAIN} p={[i, 0, i, 2]} color={VIO} start={v2 + i * 12} end={at(scene, 3)} />)}
      <EqSplit x={800} y={430} end={L4} parts={[[T`5 \times 4 =`, w(2, 'five', 0, 0, 1)], [T`20`, w(2, 'twenty')]]} />
      {[0, 1, 2, 3, 4].map((i) => <Label key={`n${i}`} x={gx(MAIN, i)} y={772} start={v2 + i * 12} end={L4}>{i + 1}</Label>)}
      {/* L4 */}
      <EqSplit x={800} y={530} end={L4} parts={[[T`20 \div 2 =`, w(3, 'each')], [T`10 \text{ pairs}`, w(3, 'ten')]]} />
      <EqSplit x={800} y={640} end={L4} size={56} parts={[[T`\{1\text{st}, 3\text{rd}\} = \{3\text{rd}, 1\text{st}\}`, w(3, 'twice')]]} />
      {/* L5 */}
      <EqSplit x={800} y={280} size={96} parts={[[T`3 \times 10 =`, w(4, 'three')], [T`30`, w(4, 'thirty')]]} lastColor={GRN} />
      <Chip x={800} y={460} start={w(4, 'bottom')} color={GRN} size={60}>bottom arm: 30</Chip>
      {/* L6: the arm turns onto the left arm */}
      <Svg>
        <rect x={-240} y={-120} width={480} height={240} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="14 8" transform={`translate(${lerp(380, 260, turn)} ${lerp(640, 520, turn)}) rotate(${-90 * turn})`} opacity={f >= w(5, 'turned') - 1 ? 1 - ease(f, tf, 14) : 0} />
      </Svg>
      <Chip x={800} y={580} start={w(5, 'thirty')} color={VIO} size={60}>left arm: 30</Chip>
    </>
  );
};

// ---------- solution 1: the overlap ----------
const Overlap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const shared = w(0, 'share');
  return (
    <>
      <Shape g={MAIN} />
      <Rc g={MAIN} r={[0, 4, 0, 2]} color={GRN} fill={0.22} w={0} />
      <Rc g={MAIN} r={[0, 2, 0, 4]} color={VIO} fill={0.22} w={0} />
      <Rc g={MAIN} r={[0, 2, 0, 2]} color={AMB} fill={0} w={8} start={shared} />
      <Label x={260} y={778} start={w(0, 'two')} color={AMB} weight={900}>shared 2 × 2 block</Label>
      {/* L1 */}
      <EqSplit x={800} y={240} end={L3} size={72} parts={[[T`30 + 30 =`, w(0, 'thirty')], [T`60`, w(0, 'sixty')], [ac('?'), w(0, 'wait')]]} />
      {/* L2 */}
      <Rc g={MAIN} r={[0, 1, 0, 2]} color={C.ink} fill={0.08} w={5} start={w(1, 'rectangle')} end={L2} />
      <Chip x={800} y={400} start={w(1, 'inside')} end={L2} color={GRN} soft size={52}>in the bottom arm's 30</Chip>
      <Chip x={800} y={500} start={w(1, 'both')} end={L2} color={VIO} soft size={52}>in the left arm's 30</Chip>
      <Chip x={800} y={600} start={w(1, 'twice')} end={L2} color={AMB} size={64}>×2</Chip>
      {/* L3 */}
      {[0, 1, 2].map((j) => <Ln key={`h${j}`} g={MAIN} p={[0, j, 2, j]} color={AMB} start={w(2, 'across') + j * 12} end={L3} />)}
      {[0, 1, 2].map((i) => <Ln key={`v${i}`} g={MAIN} p={[i, 0, i, 2]} color={VIO} start={w(2, 'up') + i * 12} end={L3} />)}
      <EqSplit x={800} y={400} size={72} parts={[[T`3 \times 3 =`, w(2, 'times')], [ac('9'), w(2, 'nine')]]} />
      {/* L4 */}
      <EqSplit x={800} y={240} end={L4} size={72} parts={[[T`30 + 30 - {}`, w(3, 'thirty')], [T`9`, w(3, 'nine', 0, 0, 1)], [ac('= ?'), w(3, 'gives')]]} />
      {/* L5 */}
      <EqSplit x={800} y={240} size={96} parts={[[T`30 + 30 - 9 =`, L4], [T`51`, w(4, 'fifty-one')]]} lastColor={OK} />
      <ChoiceRow x={860} y={750} size={48} greenAt={end} />
      <Confetti x={1560} y={440} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: short and tall ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const c5 = w(5, 'three', 0, 0, 0);
  const s5 = [Math.max(L5 + 6, c5 - 56), Math.max(L5 + 12, c5 - 28), c5];
  const c6 = w(6, 'four');
  const s6 = [Math.max(L6 + 4, c6 - 66), Math.max(L6 + 8, c6 - 44), Math.max(L6 + 12, c6 - 22), c6];
  return (
    <>
      <Shape g={MAIN} />
      {/* L1: the two piles */}
      <Card x={800} y={160} w={480} h={210} start={w(0, 'short')} color={GRN} />
      <Card x={1340} y={160} w={480} h={210} start={w(0, 'tall')} color={VIO} />
      <Label x={1040} y={172} start={w(0, 'short')} size={52} weight={900} color={GRN}>SHORT</Label>
      <Label x={1580} y={172} start={w(0, 'tall')} size={52} weight={900} color={VIO}>TALL</Label>
      {/* L2 */}
      <Rc g={MAIN} r={[0, 4, 0, 2]} color={GRN} fill={0.25} w={0} start={w(1, 'short')} end={L2} />
      <Label x={380} y={775} start={w(1, 'bottom')} end={L2} color={GRN} weight={900}>bottom 2 rows</Label>
      <Label x={1040} y={240} start={w(1, 'thirty')} size={110} weight={900} color={GRN}>30</Label>
      {/* L3 */}
      <Rc g={MAIN} r={[0, 2, 2, 4]} color={VIO} fill={0.25} w={0} start={w(2, 'tall')} />
      <Rc g={MAIN} r={[1, 2, 1, 4]} color={VIO} fill={0.15} w={6} start={w(2, 'reach')} end={L3} />
      <Rc g={MAIN} r={[0, 2, 0, 4]} color={VIO} fill={0} w={5} dash="12 8" start={w(2, 'left')} end={L4} />
      <Label x={260} y={205} start={w(2, 'left')} end={L4} color={VIO} weight={900}>left 2 columns</Label>
      {/* L4 */}
      {[0, 1, 2].map((i) => <Ln key={i} g={MAIN} p={[i, 0, i, 4]} color={VIO} start={w(3, 'three') + i * 14} end={L4} />)}
      <EqSplit x={800} y={430} end={L8} parts={[[T`3 \text{ lines} \to`, w(3, 'three')], [T`3 \text{ pairs}`, w(3, 'pairs')]]} />
      {/* L5 */}
      <Ln g={MAIN} p={[0, 3, 2, 3]} color={AMB} start={w(4, 'top', 0, 0, 1)} end={L6} />
      <Ln g={MAIN} p={[0, 4, 2, 4]} color={AMB} start={w(4, 'top', 0, 10, 1)} end={L7} />
      <Label x={410} y={305} center={false} start={w(4, 'edge')} end={L7} color={AMB} weight={900}>top edge</Label>
      {/* L6 */}
      <Steps g={MAIN} items={[[[0, 1, 0, 3], s5[0]], [[0, 1, 1, 3], s5[1]], [[0, 1, 2, 3], s5[2]]]} color={VIO} end={L6} />
      <Counter x={1500} y={415} times={s5} end={L6} />
      {/* L7 */}
      <Steps g={MAIN} items={[[[0, 1, 0, 4], s6[0]], [[0, 1, 1, 4], s6[1]], [[0, 1, 2, 4], s6[2]], [[0, 1, 3, 4], s6[3]]]} color={VIO} end={L7} />
      <Counter x={1500} y={415} times={s6} end={L7} />
      <EqSplit x={800} y={530} end={L8} parts={[[T`3 + 4 =`, w(6, 'seven', 0, -20)], [T`7`, w(6, 'seven')]]} />
      <EqSplit x={800} y={620} end={L8} parts={[[T`7 \times 3 =`, w(6, 'times')], [T`21`, w(6, 'twenty-one')]]} lastColor={VIO} />
      <Label x={1580} y={240} start={w(6, 'twenty-one')} size={110} weight={900} color={VIO}>21</Label>
      {/* L8 */}
      <EqSplit x={800} y={715} end={L8} size={72} parts={[[T`30 + 21 =`, w(7, 'thirty')], [T`51`, w(7, 'fifty-one')]]} lastColor={OK} />
      {/* L9 */}
      <Card x={800} y={430} w={1050} h={250} start={L8} color={VIO} />
      <Label x={840} y={455} center={false} start={w(8, 'piles')} size={60} weight={900}>one clean split</Label>
      <Label x={840} y={565} center={false} start={w(8, 'subtract')} size={60} weight={900} color={GRN}>→ no subtracting</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const hdr = (val: string, letter: string, s: number, e: number) => (
    <Chip x={830} y={190} start={s} end={e} color={RED} size={60}>{letter} {val}</Chip>
  );
  const redAt = w(4, 'once', 0, 0, 0);
  const row3 = f >= redAt ? T`60 - 9 - ${rc('9')} = 42` : T`60 - 9 - 9 = 42`;
  return (
    <>
      <Shape g={MAIN} />
      {/* L1: 30 */}
      <Card x={800} y={170} w={1060} h={300} start={0} end={L2} />
      {hdr('30', 'A', w(0, 'thirty'), L2)}
      <Rc g={MAIN} r={[0, 4, 0, 2]} color={GRN} fill={0.2} w={8} start={w(0, 'bottom')} end={L2} />
      <EqSplit x={830} y={290} end={L2} size={64} parts={[[T`30 =`, w(0, 'thirty')], [W('bottom 2 rows only'), w(0, 'bottom')]]} />
      <Rc g={MAIN} r={[0, 1, 0, 4]} color={GRN} fill={0.3} w={8} start={w(1, 'tall')} end={L2} />
      <Label x={400} y={320} center={false} start={w(1, 'missed')} end={L2} size={52} weight={900} color={RED}>missed!</Label>
      <Chip x={830} y={355} start={w(1, 'twenty-one')} end={L2} color={RED} soft size={52}>21 missed</Chip>
      <Strike x={825} y={325} w={640} start={w(1, 'missed')} end={L2} />
      {/* L3: 60 */}
      <Card x={800} y={170} w={1060} h={300} start={L2} end={L3} />
      {hdr('60', 'D', w(2, 'sixty'), L3)}
      <Rc g={MAIN} r={[0, 2, 0, 2]} color={AMB} fill={0.3} w={8} start={w(2, 'never')} end={L3} />
      <Label x={260} y={778} start={w(2, 'never')} end={L3} color={AMB} weight={900}>counted twice</Label>
      <EqSplit x={830} y={290} end={L3} size={64} parts={[[T`30 + 30 =`, w(2, 'adding')], [T`60`, w(2, 'overlap')]]} />
      <Strike x={825} y={325} w={460} start={w(2, 'overlap')} end={L3} />
      {/* L4-L5: 42 */}
      <Card x={800} y={170} w={1060} h={300} start={L3} end={L5} />
      {hdr('42', 'B', w(3, 'forty-two'), L5)}
      <EqSplit x={830} y={290} end={L5} size={64} parts={[[row3, w(3, 'sixty')]]} />
      <Rc g={MAIN} r={[0, 2, 0, 2]} color={AMB} fill={0.15} w={8} start={w(4, 'those')} end={L5} />
      <Mk x={gx(MAIN, 1)} y={gy(MAIN, 1)} start={w(4, 'counted')} end={w(4, 'once')} size={80} color={AMB}>×2</Mk>
      <Mk x={gx(MAIN, 1)} y={gy(MAIN, 1)} start={w(4, 'once')} end={L5} size={80} color={OK}>×1</Mk>
      <Strike x={825} y={325} w={520} start={w(4, 'leaves')} end={L5} />
      {/* L6-L7: 100 */}
      <Card x={800} y={170} w={1060} h={505} start={L5} />
      {hdr('100', 'E', w(5, 'one'), INF)}
      <Rc g={MAIN} r={[2, 4, 2, 4]} color={GHOST} fill={0.12} w={5} dash="14 10" start={w(5, 'full')} />
      <Rc g={MAIN} r={[0, 4, 0, 4]} color={RED} fill={0} w={6} dash="14 10" start={w(5, 'full')} />
      <EqSplit x={830} y={290} size={64} parts={[[T`100 =`, w(5, 'counts')], [W('whole 4 by 4 grid'), w(5, 'four')]]} />
      <EqSplit x={830} y={385} size={64} parts={[[T`10 \times 10 =`, w(5, 'times')], [T`100`, w(5, 'pairs', 0, 0, 1)]]} />
      <Rc g={MAIN} r={[1, 3, 1, 3]} color={RED} fill={0.25} w={7} start={w(6, 'cover')} />
      <EqSplit x={830} y={470} size={64} parts={[[rc('49'), w(6, 'forty-nine')], [W('cover a missing square'), w(6, 'cover')]]} />
      <EqSplit x={830} y={555} size={64} parts={[[T`100 - 49 =`, w(6, 'one')], [T`51`, w(6, 'fifty-one')]]} lastColor={OK} />
      <Strike x={825} y={325} w={720} start={w(6, 'one')} />
    </>
  );
};

// ---------- variant ----------
const vAt = (t1: number, t2: number) => (c: number, r: number) => (r < 2 ? t1 + c * 4 : t2 + (r - 2) * 5 + c * 3);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const t1 = w(0, 'bottom');
  const t2 = w(1, 'left');
  return (
    <>
      <Chip x={1000} y={180} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Shape g={GV} at={vAt(t1, t2)} />
      <Label x={940} y={540} center={false} start={w(0, 'two')} size={52} color={GRN} weight={900}>2 rows</Label>
      <Label x={635} y={725} start={w(0, 'five')} size={52} color={GRN} weight={900}>5 wide</Label>
      <Label x={470} y={190} start={w(1, 'two')} size={52} color={VIO} weight={900}>2 columns</Label>
      <Label x={250} y={445} start={w(1, 'four')} size={52} color={VIO} weight={900}>4 tall</Label>
      <Chip x={1000} y={300} start={w(1, 'how')} color={GRN} size={64}>How many rectangles?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Shape g={GV} />
    <Label x={940} y={540} center={false} start={0} size={52} color={GRN} weight={900}>2 rows</Label>
    <Label x={635} y={725} start={0} size={52} color={GRN} weight={900}>5 wide</Label>
    <Label x={470} y={190} start={0} size={52} color={VIO} weight={900}>2 columns</Label>
    <Label x={250} y={445} start={0} size={52} color={VIO} weight={900}>4 tall</Label>
    <Chip x={1000} y={190} start={0} color={GRN} size={56}>How many rectangles?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const k = ease(f, 0, 24);
  const g: G = { ...GV, x: lerp(GV.x, 120, k), s: lerp(GV.s, 90, k) };
  const end = lineEnd(scene, 7);
  const L7 = at(scene, 7);
  const GX = 720, PX = 1300;
  return (
    <>
      <Shape g={g} />
      <Rc g={g} r={[0, 5, 0, 2]} color={GRN} fill={0.25} w={0} start={w(0, 'bottom')} />
      <Rc g={g} r={[0, 2, 0, 4]} color={VIO} fill={0.25} w={0} start={w(3, 'left')} />
      {/* L1-L3: bottom arm */}
      <Label x={GX} y={165} center={false} start={w(0, 'bottom')} color={GRN} weight={900}>bottom arm</Label>
      {[0, 1, 2].map((j) => <Ln key={j} g={g} p={[0, j, 5, j]} color={AMB} start={w(0, 'across') + j * 14} end={at(scene, 1)} />)}
      <EqSplit x={GX} y={245} parts={[[T`3 \text{ lines} \to`, w(0, 'three')], [T`3 \text{ pairs}`, w(0, 'three', 0, 0, 1)]]} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Ln key={i} g={g} p={[i, 0, i, 2]} color={VIO} start={w(1, 'up-and-down') + i * 10} end={at(scene, 2)} />)}
      <EqSplit x={GX} y={335} size={60} parts={[[T`6 \times 5 \div 2 =`, w(1, 'six', 0, 0, 1)], [T`15`, w(1, 'fifteen')]]} />
      <EqSplit x={GX} y={450} size={76} parts={[[T`3 \times 15 =`, w(2, 'three')], [T`45`, w(2, 'forty-five')]]} lastColor={GRN} />
      {/* L4-L5: left arm */}
      <Label x={PX} y={165} center={false} start={w(3, 'left')} color={VIO} weight={900}>left arm</Label>
      {[0, 1, 2, 3, 4].map((j) => <Ln key={j} g={g} p={[0, j, 2, j]} color={AMB} start={w(3, 'across') + j * 10} end={at(scene, 4)} />)}
      <EqSplit x={PX} y={245} parts={[[T`5 \text{ lines} \to`, w(3, 'five')], [T`10 \text{ pairs}`, w(3, 'ten')]]} />
      {[0, 1, 2].map((i) => <Ln key={i} g={g} p={[i, 0, i, 4]} color={VIO} start={w(3, 'up-and-down') + i * 14} end={at(scene, 4)} />)}
      <EqSplit x={PX} y={335} parts={[[T`3 \text{ lines} \to`, w(3, 'three')], [T`3`, w(3, 'three', 0, 0, 1)]]} />
      <EqSplit x={PX} y={450} size={76} parts={[[T`10 \times 3 =`, w(4, 'ten')], [T`30`, w(4, 'thirty')]]} lastColor={VIO} />
      {/* L6: the shared block */}
      <Rc g={g} r={[0, 2, 0, 2]} color={AMB} fill={0} w={8} start={w(5, 'shared')} />
      <Label x={210} y={575} start={w(5, 'nine')} size={72} weight={900} color={AMB}>9</Label>
      {/* L7-L8 */}
      <EqSplit x={GX} y={570} end={L7} size={80} parts={[[T`45 + 30 - {}`, w(6, 'forty-five')], [T`9`, w(6, 'nine')], [ac('= ?'), w(6, 'is')]]} />
      <EqSplit x={GX} y={570} size={90} parts={[[T`45 + 30 - 9 =`, L7], [T`66`, w(7, 'sixty-six')]]} lastColor={OK} />
      <Confetti x={1560} y={640} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const gr: G = { x: 240, y: 640, s: 100, cols: 4, rows: 4 };
  return (
    <>
      <Shape g={gr} />
      <Rc g={gr} r={[0, 4, 0, 2]} color={GRN} fill={0.25} w={0} start={wf(scene, 0, 'split')} />
      <Rc g={gr} r={[0, 2, 0, 4]} color={VIO} fill={0.25} w={0} start={wf(scene, 0, 'split')} />
      <Rc g={gr} r={[0, 2, 0, 2]} color={AMB} fill={0} w={8} start={wf(scene, 1, 'overlap')} />
      <Label x={760} y={250} center={false} w={1050} start={wf(scene, 0, 'split')} end={L2} size={64} weight={900}>Split the shape into parts you can count.</Label>
      <Chip x={760} y={480} start={wf(scene, 0, 'add')} end={L2} color={GRN} size={64}>Add them up.</Chip>
      <Label x={760} y={250} center={false} w={1050} start={wf(scene, 1, 'if')} size={64} weight={900} color={AMB}>Parts overlap?</Label>
      <Chip x={760} y={380} start={wf(scene, 1, 'take')} color={AMB} size={64}>Take the overlap away ONCE</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun cutting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-arms': Arms,
  'sol1-count': Count,
  'sol1-overlap': Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the L with a green and a purple rectangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 110;
  const cells: React.ReactNode[] = [];
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) if (inL(c, r)) cells.push(<rect key={`${c}-${r}`} x={c * s} y={(3 - r) * s} width={s} height={s} fill="#fff" stroke="#333" strokeWidth={5} />);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Corner Gone.', <span key="u" style={{ color: RED }}>Now?</span>]}>
      <svg width={460} height={460} viewBox="-10 -10 460 460">
        <rect x={2 * s} y={0} width={2 * s} height={2 * s} fill="none" stroke={GHOST} strokeWidth={5} strokeDasharray="14 10" />
        {cells}
        <rect x={0} y={s} width={2 * s} height={3 * s} fill={GRN} fillOpacity={0.28} stroke={GRN} strokeWidth={10} />
        <rect x={3 * s} y={3 * s} width={s} height={s} fill={VIO} fillOpacity={0.35} stroke={VIO} strokeWidth={10} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
