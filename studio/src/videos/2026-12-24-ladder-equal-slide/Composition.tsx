import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ladder-equal-slide';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const GRN = C.primary; // the slide d, and the two ends of the ladder
const VIO = C.violet; // the ladder
const RED = C.red;
const INK = C.ink;
const BLU = '#2f7df0'; // ground side
const ORG = '#ee7a0b'; // wall side
const GREY = '#6b7385';
const blu = (s: string) => T`\textcolor{#2f7df0}{${s}}`;
const org = (s: string) => T`\textcolor{#ee7a0b}{${s}}`;
const FD = blu('7 + d');
const TD = org('24 - d');

/** Scene-relative frame of a spoken phrase in line i (words.json; hyphenated words are split). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 → 1 → 0 bump that starts at `s`. */
const bump = (f: number, s: number, d = 30) => (f > s && f < s + d ? Math.sin((Math.PI * (f - s)) / d) : 0);

// ---------- text blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string }> = ({ x, y, parts, size = 60, color = INK }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1]))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), marginLeft: i > 0 && t.startsWith('{}') ? -12 : 0 }}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 50, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start = -99, size = 52, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) }}>{children}</div>;
};
/** Hard-cut window: no fade, so consecutive panels never blink. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 105, top: y - 105, width: 210, height: 210, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>;
};

// ---------- the ladder ----------
const GY = 712; // ground line
type Txt = { t: string; o?: number; c?: string; p?: number };
type Slide = { top: [number, number]; foot: [number, number]; t?: Txt; tf?: Txt; o?: number; pt?: number; pf?: number };
type FigProps = {
  x?: number; y?: number; foot: number; top: number; // px from the corner
  lad?: Txt; gnd?: Txt; wall?: Txt; slide?: Slide; ghost?: [number, number, number?]; sq?: number; hiW?: number; hiG?: number; hiL?: number; far?: number; s?: number; dim?: number;
};
const Tx: React.FC<{ x: number; y: number; v?: Txt; s: number; c: string; a?: 'start' | 'middle' | 'end' }> = ({ x, y, v, s, c, a = 'middle' }) =>
  v && (v.o ?? 1) > 0 ? <text x={x} y={y} textAnchor={a} dominantBaseline="central" fontSize={s * (1 + 0.3 * (v.p ?? 0))} fontWeight={900} fill={v.c ?? c} opacity={v.o ?? 1}>{v.t}</text> : null;
const Arrow: React.FC<{ x: number; y: number; len: number; down?: boolean; o: number; p: number }> = ({ x, y, len, down, o, p }) =>
  o > 0 && len > 4 ? (
    <g transform={`translate(${x} ${y}) rotate(${down ? 90 : 0})`} opacity={o}>
      <line x1={0} y1={0} x2={Math.max(0, len - 20)} y2={0} stroke={GRN} strokeWidth={9 + 6 * p} strokeLinecap="round" />
      <polygon points={`${len},0 ${len - 26},${-16 - 5 * p} ${len - 26},${16 + 5 * p}`} fill={GRN} />
    </g>
  ) : null;
/** Wall on the left, ground below, the ladder between them. The slide arrows run outside the triangle. */
const FigG: React.FC<FigProps> = ({ x = 330, y = GY, foot, top, lad, gnd, wall, slide, ghost, sq = 0, hiW = 0, hiG = 0, hiL = 0, far, s = 56, dim = 0 }) => {
  const L = Math.hypot(foot, top);
  const right = x + (far ?? Math.max(foot, slide?.foot[1] ?? 0) + 60);
  const high = Math.max(top, slide?.top[0] ?? 0, ghost?.[1] ?? 0) + 24;
  const n = [top / L, -foot / L];
  const so = slide?.o ?? 1;
  return (
    <>
      <rect x={x - 24} y={y - high} width={24} height={high + 22} fill="#cfd4e2" />
      <rect x={x - 24} y={y} width={right - x + 24} height={22} fill="#cfd4e2" />
      <path d={`M ${x} ${y - high} V ${y} H ${right}`} fill="none" stroke={INK} strokeWidth={7} />
      {sq > 0 && <path d={`M ${x} ${y - 36} H ${x + 36} V ${y}`} fill="none" stroke={INK} strokeWidth={5} opacity={sq} />}
      {hiW > 0 && <line x1={x} y1={y} x2={x} y2={y - top} stroke={ORG} strokeWidth={16} strokeLinecap="round" opacity={hiW} />}
      {hiG > 0 && <line x1={x} y1={y} x2={x + foot} y2={y} stroke={BLU} strokeWidth={16} strokeLinecap="round" opacity={hiG} />}
      {ghost && <line x1={x} y1={y - ghost[1]} x2={x + ghost[0]} y2={y} stroke="#9aa3b8" strokeWidth={8} strokeDasharray="18 14" opacity={ghost[2] ?? 1} />}
      <line x1={x} y1={y - top} x2={x + foot} y2={y} stroke={VIO} strokeWidth={14 + 8 * hiL} strokeLinecap="round" />
      <circle cx={x} cy={y - top} r={15} fill={GRN} />
      <circle cx={x + foot} cy={y} r={15} fill={GRN} />
      {slide && <>
        <Arrow x={x - 50} y={y - slide.top[0]} len={slide.top[0] - slide.top[1]} down o={so} p={slide.pt ?? 0} />
        <Arrow x={x + slide.foot[0]} y={y + 48} len={slide.foot[1] - slide.foot[0]} o={so} p={slide.pf ?? 0} />
        <Tx x={x - 78} y={y - (slide.top[0] + slide.top[1]) / 2} v={slide.t && { ...slide.t, o: so * (slide.t.o ?? 1), p: slide.pt }} s={s} c={GRN} a="end" />
        <Tx x={x + slide.foot[1] + 20} y={y + 50} v={(slide.tf ?? slide.t) && { ...(slide.tf ?? slide.t)!, o: so * ((slide.tf ?? slide.t)!.o ?? 1), p: slide.pf }} s={s} c={GRN} a="start" />
      </>}
      {dim > 0 && <path d={`M ${x + 4} ${y + 34} V ${y + 62} M ${x + 4} ${y + 48} H ${x + dim} M ${x + dim} ${y + 34} V ${y + 62}`} stroke={RED} strokeWidth={6} fill="none" />}
      <Tx x={x + foot / 2 + n[0] * s * 1.18} y={y - top / 2 + n[1] * s * 1.18} v={lad} s={s} c={VIO} />
      <Tx x={x + (dim || foot) / 2} y={y + (slide || dim ? 92 : 58)} v={gnd} s={s} c={BLU} />
      <Tx x={x - 40} y={y - top / 2} v={wall} s={s} c={ORG} a="end" />
    </>
  );
};
const Fig: React.FC<FigProps> = (p) => <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}><FigG {...p} /></svg>;
/** Foot position (px) of a ladder of fixed length when its top is `top` px up. */
const footOf = (len: number, top: number) => Math.sqrt(Math.max(0, len * len - top * top));

// Before each pause the figure is off-scale (px, see verify.py).
const OFF = { foot: 300, top: 540, arrow: 90 };
const VOFF = { foot: 330, top: 520, arrow: 80 };
const offFig = (o: typeof OFF, k = 1): Pick<FigProps, 'foot' | 'top' | 'slide'> => ({
  foot: o.foot * k, top: o.top * k, slide: { top: [o.top * k, (o.top - o.arrow) * k], foot: [o.foot * k, (o.foot + o.arrow) * k], t: { t: '?' } },
});
const Tag: React.FC<{ x: number; y: number }> = ({ x, y }) => <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 700, fontStyle: 'italic', lineHeight: 1.15, color: GREY, whiteSpace: 'nowrap' }}>Not drawn<br />to scale</div>;
// True scale: 23 px = 1 ft.
const U = 23;
const LEN = 25 * U;

// ---------- question card and choices ----------
const cardStyle = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.35 });
const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF] }) => (
  <div style={cardStyle(x, y, w)}>
    A {mk(m[0], '25-foot ladder')} leans on a wall with its foot {mk(m[1], '7 feet')} from the wall. The ladder slips: its top slides down the wall, and its foot slides away from the wall by {mk(m[2], 'exactly the same distance')}. {mk(m[3], 'How far did the top slide down, in feet?')}
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF] }) => (
  <div style={cardStyle(x, y, w)}>
    A {mk(m[0], '37-foot ladder')} leans on a wall with its foot {mk(m[1], '12 feet')} from the wall. It slips: the top slides down and the foot slides away by {mk(m[2], 'the same distance')}. {mk(m[3], 'How far?')}
  </div>
);
const VAL = ['4', '7', '8', '17', '24'];
/** Chips have a fixed width, so a ✓ never moves the row. `hot`: [choice, from, to] = red while its trap is on screen. */
const Choices: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, w = 1000, pulses, greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {VAL.map((v, i) => {
        const p = pulses ? bump(f, pulses[i], 26) : 0;
        const green = i === 3 && f >= greenAt;
        const red = hot.some(([c, a, b]) => c === i && f >= a && f < b);
        const on = green || red;
        return (
          <div key={v} style={{ width: 190, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? OK : red ? RED : C.card, color: on ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: on ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSlip = wf(scene, 0, 'slips');
  const len = Math.hypot(OFF.foot, OFF.top);
  const wob = (s: number) => (f > s ? Math.max(0, 1 - (f - s) / 36) * Math.abs(Math.sin((f - s) / 4)) * 9 : 0);
  const top = OFF.top - wob(6) - wob(tSlip);
  return (
    <>
      <Fig x={520} foot={footOf(len, top)} top={top} far={480} />
      <Label x={1080} y={360} start={wf(scene, 0, 'then')} size={110}>How far will<br />it slide?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t25 = wf(scene, 1, 'twenty five foot'), t7 = wf(scene, 2, 'seven'), tS = wf(scene, 3, 'exactly'), tQ = wf(scene, 4, 'how far');
  const p = bump(f, wf(scene, 3, 'slides')) + bump(f, tS, 40);
  const o = offFig(OFF);
  return (
    <>
      <Fig {...o} lad={{ t: '25', p: bump(f, t25) }} gnd={{ t: '7', p: bump(f, t7) }} slide={{ ...o.slide!, pt: p, pf: bump(f, wf(scene, 3, 'slides', 1)) + bump(f, tS, 40) }} />
      <Tag x={600} y={190} />
      <QCard x={860} y={130} w={1000} m={[t25, t7, tS, tQ]} />
      <Choices x={860} y={640} pulses={['four', 'seven', 'eight', 'seventeen', 'twenty'].map((w) => wf(scene, 4, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = offFig(OFF);
  return (
    <>
      <Fig {...o} lad={{ t: '25', p: bump(f, wf(scene, 0, 'twenty'), 40) }} hiL={bump(f, wf(scene, 0, 'length'), 50)} gnd={{ t: '7' }}
        slide={{ ...o.slide!, pt: bump(f, wf(scene, 1, 'slide')) + bump(f, wf(scene, 1, 'top')), pf: bump(f, wf(scene, 1, 'slide')) + bump(f, wf(scene, 1, 'foot'), 24) }} />
      <Tag x={600} y={190} />
      <QCard x={860} y={125} w={1000} />
      <Choices x={860} y={580} />
      <Label x={870} y={682} start={wf(scene, 0, 'before')} size={50} color={VIO}>Ladder: 25 feet, before and after</Label>
      <Label x={870} y={756} start={wf(scene, 1, 'same number')} size={50} color="#079a66">Top’s slide = foot’s slide</Label>
    </>
  );
};

/** Pause layout: card on top; figure, choices and countdown below. */
const Pause: SceneComponent = ({ scene }) => {
  const v = scene.id === 'try2';
  const o = offFig(v ? VOFF : OFF, 0.62);
  return (
    <>
      {v ? <VCard x={60} y={125} w={1800} /> : <QCard x={60} y={125} w={1800} />}
      <Fig {...o} y={722} lad={{ t: v ? '37' : '25' }} gnd={{ t: v ? '12' : '7' }} />
      {v ? <Tag x={640} y={480} /> : <><Choices x={700} y={430} w={620} /><Tag x={700} y={640} /></>}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1600px 610px' }}>
        <Countdown scene={scene} seconds={5} x={1600} y={610} tick={TICK} />
      </div>
    </>
  );
};

const Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 24);
  const tW = wf(scene, 0, 'wall'), tG = wf(scene, 0, 'ground'), tL = wf(scene, 0, 'ladder'), t24 = wf(scene, 3, 'twenty four', 2);
  const hi = (s: number) => ease(f, s, 8) * (1 - ease(f, at(scene, 1), 10));
  return (
    <>
      <Fig foot={lerp(OFF.foot, 7 * U, m)} top={lerp(OFF.top, 24 * U, m)} far={400} lad={{ t: '25', p: bump(f, wf(scene, 1, 'twenty')) }} gnd={{ t: '7', p: bump(f, wf(scene, 1, 'seven')) }}
        wall={{ t: '24', o: ease(f, t24, 8), p: bump(f, t24) }} sq={ease(f, wf(scene, 0, 'right'), 8)} hiW={Math.max(hi(tW), ease(f, wf(scene, 1, 'high'), 8))} hiG={hi(tG)} hiL={hi(tL)} />
      <div style={cardStyle(820, 130, 1040)}>How far did the top slide down?</div>
      <Eq x={820} y={270} size={54} parts={[[org(T`\text{wall}^2`), tW], [T`+\;` + blu(T`\text{ground}^2`), tG], [T`= \textcolor{#7b61ff}{\text{ladder}^2}`, tL]]} />
      <Eq x={820} y={400} parts={[[org(T`\text{height}^2`), wf(scene, 1, 'height')], [T`= 25^2`, wf(scene, 1, 'twenty')], [T`{}- 7^2`, wf(scene, 1, 'minus')]]} />
      <Eq x={820} y={520} parts={[[T`625`, wf(scene, 2, 'six hundred')], [T`{}- 49`, wf(scene, 2, 'forty')], [T`= 576`, wf(scene, 2, 'five hundred')]]} />
      <Eq x={820} y={640} parts={[[T`24 \times 24`, wf(scene, 3, 'twenty')], [T`= 576`, wf(scene, 3, 'five hundred')]]} />
      <Label x={820} y={755} start={t24} size={56} color={ORG}>Top: 24 feet up</Label>
    </>
  );
};

/** The slide at true scale (u px = 1 ft): the ladder keeps its length, and at g = 1 both arrows are equal (only then do they get their d). */
const slid = (u: number, g = 1): Pick<FigProps, 'foot' | 'top' | 'ghost' | 'slide'> => {
  const top = lerp(24, 7, g) * u, foot = footOf(25 * u, top);
  return { foot, top, ghost: [7 * u, 24 * u, g], slide: { top: [24 * u, top], foot: [7 * u, foot], t: { t: 'd', o: Math.max(0, 10 * g - 9) }, o: g } };
};
const Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tD = wf(scene, 0, 'd'), tF = wf(scene, 0, 'seven'), tT = wf(scene, 0, 'twenty'), tSq = wf(scene, 1, 'squares');
  const g = ease(f, tD, 36);
  const s = slid(U, g);
  return (
    <>
      <Fig {...s} slide={f < tD ? undefined : s.slide} far={lerp(400, 620, g)} sq={1} lad={{ t: '25', p: bump(f, wf(scene, 1, 'twenty')) }}
        gnd={f < tD ? { t: '7' } : { t: '7 + d', o: ease(f, tF, 8) }} wall={f < tD ? { t: '24' } : { t: '24 − d', o: ease(f, tT, 8) }} />
      <Win to={tSq}>
        <Eq x={1000} y={170} size={72} parts={[[T`\text{slide} =`, 0], [T`\textcolor{#0cc281}{d}`, tD]]} />
        <Eq x={1000} y={330} size={66} parts={[[T`\text{foot: }`, wf(scene, 0, 'foot')], [FD, tF]]} />
        <Eq x={1000} y={470} size={66} parts={[[T`\text{top: }`, wf(scene, 0, 'top')], [TD, tT]]} />
      </Win>
      <Eq x={1000} y={160} size={60} parts={[[T`(${FD})^2 + (${TD})^2`, tSq], [T`= 625`, wf(scene, 1, 'six hundred')]]} />
      <Eq x={1000} y={330} size={60} parts={[[T`(${FD})^2`, wf(scene, 2, 'seven')], [T`= 49`, wf(scene, 2, 'forty')], [T`{}+ 14d`, wf(scene, 2, 'plus', 1)], [T`{}+ d^2`, wf(scene, 2, 'plus', 2)]]} />
      <Eq x={1070} y={435} size={48} color={GREY} parts={[[T`7d + 7d = 14d`, wf(scene, 2, 'fourteen')]]} />
      <Eq x={1000} y={570} size={60} parts={[[T`(${TD})^2`, wf(scene, 3, 'twenty')], [T`= 576`, wf(scene, 3, 'five hundred')], [T`{}- 48d`, wf(scene, 3, 'minus', 1)], [T`{}+ d^2`, wf(scene, 3, 'plus')]]} />
      <Eq x={1070} y={675} size={48} color={GREY} parts={[[T`-24d - 24d = -48d`, wf(scene, 3, 'forty')]]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const cut = wf(scene, 0, 'all'), rest = wf(scene, 1, 'rest'), t2 = wf(scene, 1, 'two'), t34 = wf(scene, 1, 'minus');
  const mv = wf(scene, 2, 'move');
  const cell = (x: number, y: number, tex: string, s = -99) => <Eq x={x} y={y} size={56} parts={[[tex, s]]} />;
  const glow = (x: number, y: number, w: number, h: number, c: string, s: number, to = INF) => f >= s && f < to && <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: c, opacity: ease(f, s, 8) }} />;
  const strike = (x: number, w: number) => f >= cut && <div style={{ position: 'absolute', left: x, top: 367, width: w * ease(f, cut, 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-14deg)', transformOrigin: '50% 50%' }} />;
  return (
    <>
      <Confetti x={1600} y={690} start={L5} seed={17} />
      {glow(478, 136, 150, 162, 'rgba(245,159,10,0.25)', wf(scene, 0, 'forty'), rest)}
      {glow(640, 136, 416, 278, 'rgba(123,97,255,0.15)', rest)}
      {cell(120, 140, T`(${FD})^2`)}{cell(420, 140, '=')}{cell(490, 140, '49')}{cell(655, 140, '{}+ 14d')}{cell(862, 140, '{}+ d^2')}
      {cell(120, 225, T`(${TD})^2`)}{cell(420, 225, '=')}{cell(490, 225, '576')}{cell(655, 225, '{}- 48d')}{cell(862, 225, '{}+ d^2')}
      <div style={{ position: 'absolute', left: 110, top: 312, width: 930, height: 6, borderRadius: 3, background: INK }} />
      {cell(120, 330, '625')}{cell(420, 330, '=')}{cell(490, 330, '625', wf(scene, 0, 'six hundred'))}{cell(655, 330, '{}- 34d', t34)}{cell(862, 330, '{}+ 2d^2', t2)}
      {strike(112, 122)}{strike(482, 122)}
      <Chip x={1070} y={330} start={wf(scene, 1, 'zero')} color={VIO} size={48}>rest = 0</Chip>
      <Eq x={120} y={445} parts={[[T`2d^2`, t2], [T`{}- 34d`, t34], [T`= 0`, wf(scene, 1, 'd', 1)]]} />
      <Eq x={120} y={545} parts={[[T`2d \times d`, wf(scene, 2, 'two')], [T`=`, wf(scene, 2, 'equals')], [T`34 \times d`, wf(scene, 2, 'thirty')]]} />
      <Chip x={700} y={548} start={wf(scene, 2, 'so')} color={GRN} soft size={48}>d is not 0: it moved</Chip>
      <Eq x={120} y={645} parts={[[T`2d`, wf(scene, 3, 'two')], [T`= 34`, wf(scene, 3, 'thirty')]]} />
      <Chip x={700} y={648} start={wf(scene, 3, 'divide')} color={INK} soft size={48}>divide by d</Chip>
      <Win from={L5}><Choices x={120} y={752} greenAt={wf(scene, 4, 'choice')} /></Win>
      <Fig x={1480} y={480} {...slid(13.5)} far={370} lad={{ t: '25' }} slide={{ ...slid(13.5).slide!, pt: bump(f, mv, 40), pf: bump(f, mv, 40) }} />
      <Badge x={1600} y={690} value="17" start={L5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

/** Two bars, foot side and top side, that always add to 31. Keys: [frame, foot side, label, label]. */
const Bars: React.FC<{ x: number; y: number; keys: [number, number, string, string][]; lab: [number, number] }> = ({ x, y, keys, lab }) => {
  const f = useCurrentFrame();
  const u = 28;
  let a = keys[0][1], k = keys[0];
  for (const c of keys.slice(1)) if (f >= c[0]) { a = lerp(a, c[1], ease(f, c[0], 24)); if (f >= c[0] + 8) k = c; } // label changes mid-move
  const bar = (l: number, w: number, c: string, t: string, o: number) => <div style={{ position: 'absolute', left: l, top: y, width: w - 6, height: 92, borderRadius: 16, background: c, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}><span style={{ opacity: o }}>{t}</span></div>;
  return <>{bar(x, a * u, BLU, k[2], ease(f, lab[0], 6))}{bar(x + a * u, (31 - a) * u, ORG, k[3], ease(f, lab[1], 6))}</>;
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 1000;
  const L4 = at(scene, 3), tSw = wf(scene, 5, 'swapped'), tGo = wf(scene, 5, 'moved');
  const m = ease(f, tGo, 44);
  const top = lerp(24, 7, m) * U, foot = footOf(LEN, top);
  const t24 = wf(scene, 5, 'twenty'), t7 = wf(scene, 5, 'seven'), t17 = wf(scene, 6, 'seventeen');
  const s1 = wf(scene, 0, 'seven'), s2 = wf(scene, 0, 'twenty');
  const p1 = wf(scene, 3, 'numbers'), p2 = wf(scene, 3, 'farther'), p3 = wf(scene, 3, 'more');
  const glow = f >= wf(scene, 4, 'six hundred');
  return (
    <>
      <Fig foot={foot} top={top} far={630} sq={1} lad={{ t: '25' }} ghost={f >= tGo ? [7 * U, 24 * U] : undefined}
        gnd={f < tGo ? { t: '7', p: bump(f, s1) } : { t: '24', o: ease(f, t24, 8), p: bump(f, t24) }} wall={f < tGo ? { t: '24', p: bump(f, s2) } : { t: '7', o: ease(f, t7, 8), p: bump(f, t7) }}
        hiW={f < tGo ? ease(f, s2, 8) : ease(f, t7, 8)} hiG={f < tGo ? ease(f, s1, 8) : ease(f, t24, 8)}
        slide={f >= tGo ? { top: [24 * U, top], foot: [7 * U, foot], t: { t: '17', o: ease(f, t17, 8) } } : undefined} />
      <Label x={X} y={128} size={48} color={GREY}>
        <span style={{ color: BLU }}>foot side</span> and <span style={{ color: ORG }}>top side</span>
      </Label>
      <Bars x={X} y={200} lab={[s1, s2]} keys={[[0, 7, '7', '24'], [wf(scene, 1, 'gains'), 11.5, '7 + d', '24 − d'], [p1, 15, '15', '16'], [p2, 11, '11', '20'], [p3, 7, '7', '24'], [tSw, 24, '24', '7']]} />
      <Win to={L4}>
        <Label x={X} y={332} start={wf(scene, 1, 'before')} size={48} color={GREY}>before</Label>
        <Eq x={1180} y={328} size={50} parts={[[blu('7') + '+' + org('24'), wf(scene, 1, 'before')], ['= 31', wf(scene, 1, 'thirty')]]} />
        <Label x={X} y={424} start={wf(scene, 1, 'after')} size={48} color={GREY}>after</Label>
        <Eq x={1180} y={420} size={50} parts={[[T`(${FD}) + (${TD})`, wf(scene, 1, 'after')], ['= 31', wf(scene, 1, 'thirty')]]} />
        <Label x={X} y={564} start={wf(scene, 2, 'before')} size={48} color={GREY}>before</Label>
        <Eq x={1180} y={560} size={50} parts={[[blu('7^2') + '+' + org('24^2'), wf(scene, 2, 'before')], ['= 625', wf(scene, 2, 'six hundred')]]} />
        <Label x={X} y={656} start={wf(scene, 2, 'after')} size={48} color={GREY}>after</Label>
        <Eq x={1180} y={652} size={50} parts={[[T`(${FD})^2 + (${TD})^2`, wf(scene, 2, 'after')], ['= 625', wf(scene, 2, 'six hundred')]]} />
      </Win>
      <Win from={L4} to={tSw}>
        <Label x={X} y={320} size={52}>Same sum, 31:</Label>
        {glow && <div style={{ position: 'absolute', left: X - 20, top: 592, width: 620, height: 92, borderRadius: 20, background: 'rgba(33,196,93,0.20)', border: `4px solid ${OK}`, boxSizing: 'border-box' }} />}
        {([['15', '16', '481', p1, 410], ['11', '20', '521', p2, 505], ['7', '24', '625', p3, 600]] as [string, string, string, number, number][]).map(([a, b, r, s, y]) => <Eq key={a} x={X} y={y} parts={[[blu(`${a}^2`) + '+' + org(`${b}^2`), s], [`= ${r}`, s + 10]]} />)}
        <Label x={X} y={725} start={p3} size={52} color={VIO}>
          {f >= wf(scene, 4, 'after') ? 'After the slip: 7 and 24 again' : f >= at(scene, 4) ? 'Just one gap gives 625' : 'Farther apart, bigger total'}
        </Label>
      </Win>
      <Win from={tSw}>
        <Chip x={X} y={330} start={tSw} color={GRN} size={56}>They swapped!</Chip>
        <Eq x={X} y={445} parts={[[T`\text{foot: }` + blu('7'), t24 - 14], [T`\to ` + blu('24'), t24]]} />
        <Eq x={1465} y={445} parts={[[T`\text{top: }` + org('24'), t7 - 14], [T`\to ` + org('7'), t7]]} />
        <Eq x={X} y={560} size={68} parts={[['24', at(scene, 6)], ['{}- 7', wf(scene, 6, 'minus')], [T`= \textcolor{#079a66}{17}`, t17]]} />
        <Label x={X} y={698} start={wf(scene, 7, 'when')} size={50}><span style={{ color: VIO }}>Pick it when</span> one side grows</Label>
        <Label x={X} y={764} start={wf(scene, 7, 'exactly')} size={50}>by exactly what the other loses.</Label>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 880;
  const toB = wf(scene, 2, 'b'), toE = wf(scene, 3, 'e');
  // A and C: the top 24 -> 20, so the foot goes 7 -> 15
  const m = ease(f, wf(scene, 0, 'slides'), 40), tA = lerp(24, 20, m) * U, fA = footOf(LEN, tA);
  const t4 = wf(scene, 0, 'four', 1), t20 = wf(scene, 0, 'twenty'), t15 = wf(scene, 1, 'fifteen', 1), t8 = wf(scene, 1, 'eight'), tNo = wf(scene, 1, 'not');
  const moved = f >= wf(scene, 0, 'slides');
  // E: the top slides all the way to the ground
  const tE = wf(scene, 3, 'slide'), q = ease(f, tE, 30), top = lerp(24, 0, q) * U, t31 = wf(scene, 3, 'thirty'), can = wf(scene, 4, "can't");
  return (
    <>
      <Win to={toB}>
        <Fig foot={fA} top={tA} far={470} sq={1} lad={{ t: '25' }} ghost={moved ? [7 * U, 24 * U] : undefined} gnd={moved ? { t: '15', o: ease(f, t15, 8) } : { t: '7' }} wall={moved ? { t: '20', o: ease(f, t20, 8) } : { t: '24' }}
          slide={moved ? { top: [24 * U, tA], foot: [7 * U, fA], t: { t: '4', o: ease(f, t4, 8), c: RED }, tf: { t: '8', o: ease(f, t8, 8), c: RED }, pf: bump(f, t8) } : undefined} />
        <Label x={X} y={290} start={wf(scene, 0, 'say')} size={56}>If the top slides <span style={{ color: RED, opacity: ease(f, t4, 6) }}>4 feet</span></Label>
        <Eq x={X} y={410} parts={[[blu('15^2'), at(scene, 1)], ['{}+' + org('20^2'), wf(scene, 1, 'plus')], ['= 625', wf(scene, 1, 'six hundred')]]} />
        <Eq x={X} y={530} parts={[[T`\text{foot slides }15 - 7 = \textcolor{#ef4343}{8}`, t8]]} />
        <Chip x={X} y={665} start={tNo} color={RED} size={56}>✗ 8 is not 4</Chip>
      </Win>
      <Win from={toB} to={toE}>
        <Fig foot={7 * U} top={24 * U} far={470} sq={1} lad={{ t: '25' }} gnd={{ t: '7', p: bump(f, wf(scene, 2, 'seven'), 40) }} wall={{ t: '24' }} hiG={1} />
        <Label x={X} y={330} start={toB} size={60}><span style={{ color: BLU }}>7</span> = where the foot started</Label>
        <Chip x={X} y={470} start={wf(scene, 2, "that's")} color={RED} size={56}>✗ a place, not a slide</Chip>
      </Win>
      <Win from={toE}>
        <Fig foot={footOf(LEN, top)} top={top} far={31 * U + 40} sq={1 - q} lad={{ t: '25' }} ghost={f >= tE ? [7 * U, 24 * U] : undefined} hiW={f < tE ? 1 : 0} wall={f < tE ? { t: '24', p: bump(f, wf(scene, 3, 'twenty'), 40) } : undefined}
          gnd={f < tE ? { t: '7' } : { t: '31', o: ease(f, t31, 8), c: RED }} dim={f >= t31 ? 31 * U : 0} />
        {f >= t31 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><line x1={330 + LEN} y1={GY} x2={330 + 31 * U} y2={GY} stroke={RED} strokeWidth={12} strokeDasharray="14 12" /></svg>}
        <Label x={X} y={290} start={toE} size={60}><span style={{ color: ORG }}>24</span> = how high the top started</Label>
        <Eq x={X} y={410} parts={[[T`\text{foot: }7 + 24 = 31`, t31]]} />
        <Chip x={X} y={530} start={can} color={RED} size={56}>✗ the ladder is only 25</Chip>
      </Win>
      <Choices x={X - 20} y={140} hot={[[0, wf(scene, 0, 'four'), toB], [2, wf(scene, 0, 'eight'), toB], [1, toB, toE], [4, toE, INF]]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = offFig(VOFF);
  const t37 = wf(scene, 0, 'thirty'), t12 = wf(scene, 0, 'twelve'), tS = wf(scene, 1, 'same'), tH = wf(scene, 1, 'how');
  return (
    <>
      <Fig {...o} lad={{ t: '37', p: bump(f, t37) }} gnd={{ t: '12', p: bump(f, t12) }} slide={{ ...o.slide!, pt: bump(f, wf(scene, 1, 'top')) + bump(f, tS, 36), pf: bump(f, wf(scene, 1, 'foot')) + bump(f, tS, 36) }} />
      <Tag x={620} y={190} />
      <Chip x={900} y={150} start={-30} color={GRN} size={60}>Your turn!</Chip>
      <VCard x={900} y={290} w={960} m={[t37, t12, tS, tH]} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = 16, X = 1010, L5 = at(scene, 4);
  const m0 = ease(f, 0, 24), tGo = wf(scene, 2, 'after'), m = ease(f, tGo, 44), going = f >= tGo;
  const t35 = wf(scene, 2, 'thirty'), tSw = wf(scene, 2, 'swap'), t12 = wf(scene, 3, 'twelve');
  const top = going ? lerp(35, 12, m) * u : lerp(VOFF.top, 35 * u, m0);
  const foot = going ? footOf(37 * u, top) : lerp(VOFF.foot, 12 * u, m0);
  return (
    <>
      <Confetti x={1600} y={690} start={L5} seed={23} />
      <Fig foot={foot} top={top} far={620} sq={m0} lad={{ t: '37', p: bump(f, 2) }} ghost={going ? [12 * u, 35 * u] : undefined}
        gnd={going ? { t: '35', o: ease(f, tSw, 8), p: bump(f, tSw) } : { t: '12', p: bump(f, wf(scene, 0, 'twelve')) }} wall={going ? { t: '12', o: ease(f, t12, 8), p: bump(f, t12) } : { t: '35', o: ease(f, t35, 8), p: bump(f, t35) }}
        slide={going ? { top: [35 * u, top], foot: [12 * u, foot], t: { t: '23', o: ease(f, L5, 8) } } : undefined} />
      <Eq x={X} y={150} parts={[['37^2', 0], ['= 1369', wf(scene, 0, 'one thousand')]]} />
      <Eq x={X} y={250} parts={[['12^2', wf(scene, 0, 'twelve')], ['= 144', wf(scene, 0, 'one hundred')]]} />
      <Eq x={X} y={370} parts={[['1369 - 144', wf(scene, 1, 'take')], ['= 1225', wf(scene, 1, 'one thousand')]]} />
      <Eq x={X} y={470} parts={[[T`35 \times 35 = 1225`, wf(scene, 1, 'thirty')]]} />
      <Eq x={X} y={640} size={72} parts={[['35', wf(scene, 3, 'thirty')], ['{}- 12', wf(scene, 3, 'twelve', 1)], ['=', L5]]} />
      <Badge x={1600} y={690} value="23" start={L5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tGo = wf(scene, 1, 'after'), m = ease(f, tGo, 34), top = lerp(24, 7, m) * U, foot = footOf(LEN, top), after = f >= tGo + 34;
  const s = slid(U);
  return (
    <>
      <Win to={L2}>
        <Fig {...s} far={630} sq={1} lad={{ t: '25' }} slide={{ ...s.slide!, pt: bump(f, wf(scene, 0, 'top')), pf: bump(f, wf(scene, 0, 'foot')) }} />
      </Win>
      <Win from={L2}>
        <Fig foot={foot} top={top} far={630} sq={1} lad={{ t: '25' }} ghost={f >= tGo ? [7 * U, 24 * U] : undefined} hiW={1} hiG={1}
          gnd={after ? { t: '24' } : f < tGo ? { t: '7' } : undefined} wall={after ? { t: '7' } : f < tGo ? { t: '24' } : undefined} />
      </Win>
      <Label x={1000} y={200} size={68}>One name for</Label>
      <Label x={1000} y={285} size={68}>both slides: <span style={{ color: GRN }}>d</span></Label>
      <Label x={1000} y={450} start={wf(scene, 1, 'pythagoras')} size={60} color={VIO}>Pythagoras before</Label>
      <Label x={1000} y={525} start={wf(scene, 1, 'pythagoras')} size={60} color={VIO}>and after</Label>
      <Chip x={1000} y={660} start={wf(scene, 1, 'check')} color={GRN} size={56}>Did the two sides swap?</Chip>
      <SignOff start={at(scene, 2)} text="Next time you see a ladder, look for its triangle." />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-start': Start, 'sol1-eq': Equation, 'sol1-solve': Solve,
  sol2: Swap, traps: Traps, variant: Variant, try2: Pause, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumbnail: the off-scale start position and the two matching "?" arrows. No 24, no end position. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Slide', <span key="t" style={{ color: RED }}>Twice?</span>]}>
    <svg width={640} height={660} viewBox="172 116 660 722">
      <FigG {...offFig(OFF)} lad={{ t: '25' }} gnd={{ t: '7' }} s={76} />
    </svg>
  </ThumbFrame>
);
