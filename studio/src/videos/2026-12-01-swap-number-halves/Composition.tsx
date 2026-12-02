import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-swap-number-halves';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // back half
const VIO = C.violet; // front half
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of word `w` (lowercase, hyphens kept) in line i; `nth` picks a repeat; `off` shifts it. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (col: string, s: string | number) => T`\textcolor{${col}}{${s}}`;
const FR = tc('#7b61ff', T`\text{front}`);
const BK = tc('#0cc281', T`\text{back}`);
const gc = (s: string | number) => tc('#0cc281', s);
const vc = (s: string | number) => tc('#7b61ff', s);
const rc = (s: string | number) => tc('#ef4343', s);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a number shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; dim?: [number, number] }> = ({
  x, y, parts, size = 60, center = true, color = C.ink, end = INF, dim,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const o = dim ? 1 - ease(f, dim[0], 10) * (1 - dim[1]) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dim?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, dim = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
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

// ---------- the half-strip: [front][back], front = purple, back = teal ----------
const TW = 130, TH = 160, TG = 8, PG = 40;
const PW = 2 * TW + TG; // pair width
const SW = 2 * PW + PG; // strip width
const DX = PW + PG;
const HalfStrip: React.FC<{
  cx: number; y: number; scale?: number; start?: number; end?: number; opaque?: boolean;
  front: [string, string]; back: [string, string]; swaps?: number[];
  labels?: number; fadeLead?: number; redLead?: number;
}> = ({ cx, y, scale = 1, start = 0, end = INF, opaque = false, front, back, swaps = [], labels, fadeLead, redLead }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = swaps.reduce((a, s) => a + ease(f, s, 22), 0);
  const n = Math.floor(t + 1e-6);
  const fr = t - n;
  const pos = n % 2 === 0 ? fr : 1 - fr; // 0 = front on the left, 1 = front on the right
  const arc = Math.sin(Math.PI * fr) * 70;
  const fx = pos * DX, bx = DX - fx;
  const left = cx - (SW * scale) / 2;
  const op = opaque ? 1 : ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const backFirst = pos > 0.5;
  const pair = (txt: [string, string], bg: string, bd: string, x: number, dy: number, isBack: boolean) => (
    <div style={{ position: 'absolute', left: x, top: dy, display: 'flex', gap: TG }}>
      {txt.map((c, i) => {
        const lead = i === 0 && ((isBack && backFirst) || (!isBack && !backFirst));
        const o = lead && fadeLead !== undefined ? 1 - ease(f, fadeLead, 12) : 1;
        const red = lead && redLead !== undefined && f >= redLead;
        return (
          <div key={i} style={{ width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, background: red ? '#fff' : bg, border: `6px solid ${red ? RED : bd}`, color: red ? RED : C.ink, opacity: o,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 900 }}>{c}</div>
        );
      })}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left, top: y, width: SW, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: op }}>
        {pair(front, VT, VIO, fx, -arc, false)}
        {pair(back, GT, GRN, bx, arc, true)}
      </div>
      {labels !== undefined && (
        <>
          <Label x={left + (fx + PW / 2) * scale} y={y + (TH - arc) * scale + 10} start={labels} size={48} color={VIO}>front half</Label>
          <Label x={left + (bx + PW / 2) * scale} y={y + (TH + arc) * scale + 10} start={labels} size={48} color={GRN}>back half</Label>
        </>
      )}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      Ella {mk(m1, 'swaps the first two digits of a four-digit number with its last two digits')}, so {mk(m2, <><Tex tex="3812" size={sz} /> becomes <Tex tex="1238" size={sz} /></>)}. Her number is {mk(m3, <><Tex tex="2475" size={sz} /> more than the new number</>)}, and {mk(m4, 'the new number also has four digits')}. How many numbers could she start with?
    </div>
  );
};
const CHOICES = ['64', '65', '74', '75', '90'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Interval bar between x0 and x1; `redTo` = share (0..1) of the bar from the left painted red. */
const Bar: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; color?: string; redTo?: number; redFrom?: number }> = ({ x0, x1, y, start, end = INF, color = GRN, redTo = 0, redFrom = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  const w = (x1 - x0) * p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: w, height: 40, borderRadius: 20, background: color }} />
      {redTo > 0 && <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * redTo * p, height: 40, borderRadius: '20px 0 0 20px', background: RED }} />}
      {redFrom < 1 && <div style={{ position: 'absolute', left: x0 + (x1 - x0) * redFrom, top: y, width: (x1 - x0) * (1 - redFrom) * p, height: 40, borderRadius: '0 20px 20px 0', background: RED }} />}
    </div>
  );
};

// ---------- intro ----------
const GuessPill: React.FC<{ y: number; start: number; lit?: number; size?: number; row?: boolean }> = ({ y, start, lit = INF, size = 56, row = false }) => {
  const f = useCurrentFrame();
  const g = f >= lit;
  return (
    <>
      <Chip x={row ? 640 : 960} y={y} center start={start} color={VIO} size={size}>More than 70, or fewer?</Chip>
      <Chip x={row ? 1170 : 800} y={row ? y : y + 100} center start={start + 14} color={C.muted} soft size={64}>More</Chip>
      <Chip x={row ? 1450 : 1120} y={row ? y : y + 100} center start={start + 20} color={g ? OK : C.muted} soft={!g} size={64}>Fewer</Chip>
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <HalfStrip cx={960} y={190} scale={1.15} front={['3', '8']} back={['1', '2']} swaps={[wd(scene, 0, 'swaps'), wd(scene, 0, 'swaps', 0, 60)]} labels={6} />
    <GuessPill y={560} start={wd(scene, 0, 'guess')} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 5, 'sixty-four'), wd(scene, 5, 'sixty-five'), wd(scene, 5, 'seventy-four'), wd(scene, 5, 'seventy-five'), wd(scene, 5, 'ninety')];
  return (
    <>
      <HalfStrip cx={960} y={190 - 85 * k} scale={1.15 - 0.55 * k} front={['3', '8']} back={['1', '2']} swaps={[wd(scene, 2, 'becomes')]} opaque />
      <QCard y={250} w={1800} sz={50} m1={wd(scene, 1, 'swaps')} m2={wd(scene, 2, 'becomes')} m3={wd(scene, 3, 'two')} m4={wd(scene, 4, 'new')} />
      <ChoiceRow x={120} y={690} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wd(scene, 1, 'zero');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={455} size={48} />
      <Eq x={60} y={590} start={wd(scene, 0, 'swap')} center={false} tex={T`\text{Ella's number} - \text{new number} = 2475`} size={58} />
      <Chip x={60} y={680} start={wd(scene, 1, 'start')} color={RED} soft size={50}>new number can't start with 0</Chip>
      <div style={{ position: 'absolute', left: 1120, top: 675, opacity: ease(useCurrentFrame(), zero, 8) }}>
        <div style={{ position: 'relative', width: 80, height: 90, borderRadius: 16, background: '#e8eaf1', border: '5px solid #cfd4e2', color: C.muted, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>0
          <div style={{ position: 'absolute', right: -62, top: -14, fontSize: 80, fontWeight: 900, color: RED }}>✗</div>
        </div>
      </div>
      <Label x={60} y={762} start={wd(scene, 1, 'every')} center={false} size={56} color={GRN} weight={900}>Find every starting number</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={48} />
    <HalfStrip cx={1230} y={650} scale={0.5} front={['3', '8']} back={['1', '2']} opaque />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: halves ----------
const Halves: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L8 = at(scene, 7);
  const w = (i: number, x: string, n = 0, o = 0) => wd(scene, i, x, n, o);
  return (
    <>
      <HalfStrip cx={960} y={105} scale={0.8} front={['3', '8']} back={['1', '2']} swaps={[w(2, 'swap')]} labels={w(0, 'front')} end={L8} />
      {/* L2 / L3 */}
      <EqSplit x={960} y={340} end={L4} parts={[[T`3812 =`, w(1, 'three')], [vc(38), w(1, 'thirty-eight')], [T`\text{hundreds}`, w(1, 'hundreds')], [T`+ ${gc(12)}`, w(1, 'plus')]]} />
      <EqSplit x={960} y={430} end={L4} parts={[[T`1238 =`, w(2, 'thousand')], [gc(12), w(2, 'twelve')], [T`\text{hundreds}`, w(2, 'hundreds')], [T`+ ${vc(38)}`, w(2, 'plus')]]} />
      {/* L4 / L5 */}
      <EqSplit x={960} y={340} end={L8} parts={[[T`\text{Ella's number} =`, w(3, 'ella\'s')], [T`100 \times`, w(3, 'one')], [FR, w(3, 'front')], [T`+`, w(3, 'plus')], [BK, w(3, 'back')]]} />
      <EqSplit x={960} y={430} end={L8} parts={[[T`\text{new number} =`, w(4, 'new')], [T`100 \times`, w(4, 'one')], [BK, w(4, 'back')], [T`+`, w(4, 'plus')], [FR, w(4, 'front')]]} />
      {/* L6 */}
      <Eq x={960} y={520} start={at(scene, 5)} end={L8} size={56} tex={T`\text{difference} = (100 \times ${FR} + ${BK}) - (100 \times ${BK} + ${FR})`} />
      <EqSplit x={960} y={610} end={L8} parts={[[T`\text{difference} = 99 \times`, w(5, 'ninety-nine')], [FR, w(5, 'front')], [T`{} - 99 \times`, w(5, 'minus')], [BK, w(5, 'back')]]} />
      {/* L7 */}
      <Card x={400} y={695} w={1120} h={120} start={w(6, 'gap')} end={L8} color={GRN} />
      <EqSplit x={960} y={715} end={L8} size={64} parts={[[T`\text{gap} =`, w(6, 'gap')], [T`99 \times (`, w(6, 'ninety-nine')], [FR, w(6, 'difference')], [T`-`, w(6, 'difference', 0, 6)], [BK, w(6, 'difference', 0, 12)], [T`)`, w(6, 'difference', 0, 14)]]} />
      {/* L8 */}
      <EqSplit x={960} y={290} parts={[[T`${vc(38)} - ${gc(12)} =`, w(7, 'thirty-eight')], [T`26`, w(7, 'twenty-six')]]} />
      <EqSplit x={960} y={390} parts={[[T`99 \times 26 =`, w(7, 'ninety-nine')], [T`2574`, w(7, 'two')]]} />
      <EqSplit x={960} y={520} size={64} parts={[[T`3812 - 1238 = 2574`, w(7, 'two', 0, 18)], [T`\checkmark`, w(7, 'two', 0, 32)]]} color={C.ink} />
      <HalfStrip cx={960} y={640} scale={0.5} front={['3', '8']} back={['1', '2']} start={L8} opaque={false} />
    </>
  );
};

// ---------- solution 1: counting ----------
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const w = (i: number, x: string, n = 0, o = 0) => wd(scene, i, x, n, o);
  const end = lineEnd(scene, 6);
  const BX0 = 420, BX1 = 1500, BY = 395;
  return (
    <>
      <HalfStrip cx={960} y={100} scale={0.7} front={['3', '8']} back={['1', '2']} swaps={[w(2, 'starts')]} end={L7} />
      <Label x={680} y={140} start={w(2, 'starts', 0, 22)} end={L7} size={52} color={GRN} weight={900}>
        {'≠ 0'}
      </Label>
      {/* L1 */}
      <EqSplit x={960} y={340} end={L2} parts={[[T`2475 \div 99 =`, w(0, 'divide')], [T`25`, w(0, 'twenty-five')]]} />
      <EqSplit x={960} y={430} end={L2} parts={[[T`99 \times`, w(0, 'ninety-nine', 1)], [T`25`, w(0, 'twenty-five', 1)], [T`= 2475`, w(0, 'exactly')]]} />
      {/* L2 stays on top */}
      <EqSplit x={960} y={235} end={L7} parts={[[FR, w(1, 'front')], [T`=`, w(1, 'is')], [BK, w(1, 'back')], [T`{} + 25`, w(1, 'plus')]]} />
      {/* L3 / L4 */}
      <EqSplit x={960} y={340} end={L4} parts={[[BK, w(2, 'back', 1)], [T`\ge 10`, w(2, 'ten')]]} />
      <EqSplit x={960} y={430} end={L4} parts={[[FR, w(3, 'front')], [T`\le 99`, w(3, 'ninety-nine')]]} />
      <EqSplit x={960} y={520} end={L4} parts={[[BK, w(3, 'twenty-five', 0, 20)], [T`\le 99`, w(3, 'ninety-nine', 1)], [T`{} - 25`, w(3, 'twenty-five')]]} />
      <EqSplit x={960} y={610} end={L4} parts={[[BK, w(3, 'seventy-four', 0, -6)], [T`\le 74`, w(3, 'seventy-four')]]} />
      {/* L5 / L6 / L7 */}
      <Win from={L4} to={L7}>
        <Label x={960} y={318} start={w(4, 'back')} size={52} color={GRN} weight={900}>back half</Label>
        <Bar x0={BX0} x1={BX1} y={BY} start={w(4, 'back')} />
        <Label x={BX0} y={BY + 52} start={w(4, 'ten')} size={52} weight={900}>10</Label>
        <Label x={BX1} y={BY + 52} start={w(4, 'seventy-four')} size={52} weight={900}>74</Label>
        <EqSplit x={960} y={560} parts={[[T`74 - 10 =`, w(4, 'seventy-four', 1)], [T`64`, w(4, 'sixty-four')]]} />
        <Chip x={BX0 - 30} y={315} start={w(5, 'one')} color={VIO} size={56}>+1</Chip>
        <Label x={BX0 - 30} y={BY + 105} start={w(5, 'counts')} size={52} color={VIO} center={false}>10 counts too</Label>
        <EqSplit x={960} y={640} parts={[[T`64 + 1 =`, w(5, 'add')], [T`65`, L6]]} />
      </Win>
      <ChoiceRow x={150} y={735} size={56} start={L6} greenAt={L6 + 6} end={L7} />
      <Win from={L6} to={L7}>
        <Confetti x={1650} y={620} start={L6 + 6} seed={3} />
        <Badge x={1650} y={620} value="65" start={L6 + 6} />
      </Win>
      <Chime start={end} />
      {/* L8 */}
      <Win from={L7} to={INF}>
        <HalfStrip cx={520} y={300} scale={0.8} front={['3', '5']} back={['1', '0']} swaps={[lineEnd(scene, 7) - 20]} start={L7} />
        <HalfStrip cx={1400} y={300} scale={0.8} front={['9', '9']} back={['7', '4']} swaps={[lineEnd(scene, 7) - 20]} start={L7} />
        <Chip x={520} y={520} center start={w(7, 'three', 0, 55)} color={OK} size={80}>{'✓'}</Chip>
        <Chip x={1400} y={520} center start={w(7, 'nine', 0, 36)} color={OK} size={80}>{'✓'}</Chip>
      </Win>
    </>
  );
};

// ---------- solution 2: slide the gap ----------
const NL_X0 = 140, NL_X1 = 1780, NL_Y = 400;
const nx = (v: number) => NL_X0 + ((v - 10) / 89) * (NL_X1 - NL_X0);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const w = (i: number, x: string, n = 0, o = 0) => wd(scene, i, x, n, o);
  const drawAt = w(0, 'line');
  const p = ease(f, drawAt, 22);
  const rulerAt = w(1, 'always');
  const slideAt = w(2, 'last', 0, -8);
  const step = Math.min(64, Math.max(0, Math.floor((f - slideAt) * 1.5)));
  const a = 10 + step;
  const ruler = f >= rulerAt;
  const lab = (v: number, s: number, col = C.ink, e = INF) => (
    <div key={v} style={{ position: 'absolute', left: nx(v) - 60, top: NL_Y + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, s, 8) * (1 - ease(f, e, 6)) }}>{v}</div>
  );
  const dot = (v: number, col: string) => (
    <div style={{ position: 'absolute', left: nx(v) - 22, top: NL_Y - 22, width: 44, height: 44, borderRadius: '50%', background: col, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${pop(f, rulerAt)})`, boxShadow: '0 3px 10px rgba(30,40,80,0.3)' }} />
  );
  const sh = ease(f, w(3, 'top'), 14);
  return (
    <>
      <Win from={0} to={L5}>
        <div style={{ position: 'absolute', left: NL_X0, top: NL_Y - 4, width: (NL_X1 - NL_X0) * p, height: 8, borderRadius: 4, background: MET }} />
        {Array.from({ length: 90 }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: nx(10 + k) - 2, top: NL_Y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: nx(10 + k) - NL_X0 <= (NL_X1 - NL_X0) * p ? 1 : 0 }} />
        ))}
        {lab(10, w(0, 'ten'))}
        {lab(99, w(0, 'ninety-nine'))}
        <Chip x={960} y={220} center start={w(0, 'ninety')} color={GRN} size={64}>90 numbers</Chip>
        {/* ruler */}
        {ruler && (
          <>
            <div style={{ position: 'absolute', left: nx(a), top: NL_Y - 8, width: nx(a + 25) - nx(a), height: 16, borderRadius: 8, background: `linear-gradient(90deg, ${GRN}, ${VIO})`, opacity: ease(f, rulerAt, 8) }} />
            {dot(a, GRN)}
            {dot(a + 25, VIO)}
            <div style={{ position: 'absolute', left: (nx(a) + nx(a + 25)) / 2 - 60, top: NL_Y - 120, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, w(1, 'twenty-five'), 8) }}>25</div>
          </>
        )}
        {lab(35, w(2, 'thirty-five'), VIO, slideAt)}
        {lab(74, w(2, 'seventy-four'), GRN)}
        {lab(99, w(2, 'ninety-nine'), VIO)}
        {/* L4: shade */}
        <div style={{ position: 'absolute', left: nx(75) - 8, top: NL_Y - 60, width: nx(99) - nx(75) + 16, height: 120, borderRadius: 14, background: 'rgba(138,145,160,0.28)', opacity: sh }} />
        <Label x={(nx(75) + nx(99)) / 2} y={NL_Y + 100} start={w(3, 'top')} size={50} color={C.muted} weight={900}>can't be a back half</Label>
        <EqSplit x={960} y={560} parts={[[T`90`, w(3, 'ninety')], [T`{} - 25`, w(3, 'twenty-five', 1)], [T`= 65`, w(3, 'sixty-five')]]} />
        <GuessPill row y={680} start={w(3, 'sixty-five', 0, 14)} lit={w(3, 'fewer')} />
      </Win>
      {/* L5 */}
      <Card x={260} y={200} w={1400} h={470} start={L5} color={VIO} />
      <Label x={960} y={240} start={L5 + 10} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={370} start={w(4, 'two')} size={60} weight={900} color={VIO}>Two numbers a fixed gap apart,</Label>
      <Label x={960} y={470} start={w(4, 'inside')} size={60} weight={900} color={VIO}>inside a range</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const w = (i: number, x: string, n = 0, o = 0) => wd(scene, i, x, n, o);
  const lit = (idx: number) => {
    // choice order in the list: A 64, C 74, D 75, E 90
    const act = f < L3 ? 2 : f < L4 ? 0 : f < L5 ? 1 : 3;
    return idx === act ? 1 : 0.3;
  };
  const items: [string, string, number][] = [['A', '64', w(2, 'sixty-four')], ['C', '74', w(3, 'seventy-four')], ['D', '75', w(0, 'seventy-five')], ['E', '90', w(4, 'ninety')]];
  const BX0 = 640, BX1 = 1740;
  const swapAt = w(1, 'swap');
  return (
    <>
      {items.map(([l, v, s], i) => (
        <Chip key={l} x={80} y={185 + i * 150} start={s} color={RED} size={60} dim={lit(i)}>{l} {v}</Chip>
      ))}
      <Card x={560} y={160} w={1300} h={660} start={0} />
      {/* D 75 */}
      <Win from={0} to={L2}>
        <Bar x0={BX0} x1={BX1} y={330} start={w(0, 'zero')} redTo={10 / 75} />
        <Label x={BX0} y={390} start={w(0, 'zero', 0, 4)} size={52} weight={900}>0</Label>
        <Label x={BX1} y={390} start={w(0, 'seventy-four')} size={52} weight={900}>74</Label>
        <Chip x={1190} y={510} center start={w(0, 'seventy-four', 0, 14)} color={RED} size={60}>75 numbers</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <HalfStrip cx={1190} y={290} scale={0.9} front={['3', '0']} back={['0', '5']} swaps={[swapAt]} fadeLead={w(1, 'five', 1, -4)} start={L2} />
        <Chip x={1190} y={560} center start={w(1, 'three', 1)} color={RED} size={60}>3 digits</Chip>
      </Win>
      {/* A 64 */}
      <Win from={L3} to={L4}>
        <EqSplit x={1190} y={330} parts={[[T`74`, w(2, 'seventy-four')], [T`{} - 10`, w(2, 'ten')], [T`= 64`, w(2, 'ten', 0, 12)]]} />
        <Chip x={1190} y={470} center start={w(2, 'forgot')} color={RED} size={60}>forgot + 1</Chip>
      </Win>
      {/* C 74 */}
      <Win from={L4} to={L5}>
        <Bar x0={BX0} x1={BX1} y={280} start={w(3, 'started')} redTo={9 / 74} />
        <Label x={BX0} y={340} start={w(3, 'one')} size={52} weight={900}>1</Label>
        <Label x={BX1} y={340} start={w(3, 'started')} size={52} weight={900}>74</Label>
        <HalfStrip cx={1190} y={470} scale={0.8} front={['2', '8']} back={['0', '3']} swaps={[w(3, 'zero', 0, -8)]} redLead={w(3, 'zero', 0, 16)} start={L4} />
      </Win>
      {/* E 90 */}
      <Bar x0={BX0} x1={BX1} y={280} start={w(4, 'counted')} end={INF} redFrom={65 / 89} />
      <Label x={BX0} y={340} start={w(4, 'ten', 0)} size={52} weight={900}>10</Label>
      <Label x={BX1} y={340} start={w(4, 'ninety-nine')} size={52} weight={900}>99</Label>
      <EqSplit x={1190} y={500} parts={[[T`${gc(80)} + 25 =`, w(5, 'eighty')], [rc(105), w(5, 'one')]]} />
      <Chip x={1190} y={620} center start={w(5, 'that\'s')} color={RED} size={56}>3 digits, not a half</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; sz: number; w: number; m?: number }> = ({ y, sz, w, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      Same swap. Ella's number is {mk(m, <><Tex tex="3168" size={sz} /> more than the new number</>)}, and the new number has four digits. How many numbers could she start with?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <HalfStrip cx={1450} y={170} scale={0.55} front={['3', '8']} back={['1', '2']} opaque />
    <VCard y={330} sz={56} w={1800} m={wd(scene, 0, 'three')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard y={290} sz={50} w={1240} />
    <HalfStrip cx={1230} y={650} scale={0.5} front={['3', '8']} back={['1', '2']} opaque />
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, x: string, n = 0, o = 0) => wd(scene, i, x, n, o);
  return (
    <>
      <EqSplit x={100} y={290} center={false} parts={[[T`99 \times`, w(0, 'ninety-nine', 1)], [T`32`, w(0, 'thirty-two')], [T`= 3168`, w(0, 'three')]]} />
      <EqSplit x={100} y={380} center={false} parts={[[FR, w(1, 'front')], [T`=`, w(1, 'is')], [BK, w(1, 'back')], [T`{} + 32`, w(1, 'plus')]]} />
      <EqSplit x={100} y={470} center={false} parts={[[BK, w(2, 'back')], [T`\ge 10`, w(2, 'ten')]]} />
      <EqSplit x={100} y={560} center={false} parts={[[BK, w(2, 'back', 0, 20)], [T`\le 99`, w(2, 'ninety-nine')], [T`{} - 32`, w(2, 'thirty-two')]]} />
      <EqSplit x={100} y={650} center={false} parts={[[BK, w(2, 'sixty-seven', 0, -6)], [T`\le 67`, w(2, 'sixty-seven')]]} />
      <EqSplit x={1000} y={290} center={false} parts={[[T`67`, w(3, 'sixty-seven')], [T`{} - 10`, w(3, 'ten')], [T`= 57`, w(3, 'fifty-seven')]]} />
      <Chip x={1135} y={205} start={w(3, 'one')} color={VIO} size={56}>+1</Chip>
      <EqSplit x={1000} y={390} center={false} parts={[[T`57 + 1 =`, w(3, 'add')], [T`58`, at(scene, 4)]]} />
      <Chip x={1280} y={520} center start={at(scene, 4)} color={OK} size={88}>58 numbers</Chip>
      <Confetti x={1280} y={640} start={at(scene, 4)} seed={9} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, x: string, n = 0, o = 0) => wd(scene, i, x, n, o);
  return (
    <>
      <Label x={960} y={230} start={w(0, 'swapping')} end={L2} size={70} weight={900}>Swap two halves</Label>
      <Label x={960} y={330} start={w(0, 'changes')} end={L2} size={60} weight={800} color={C.muted}>the number changes by</Label>
      <Eq x={960} y={440} start={w(0, 'ninety-nine')} end={L2} size={76} tex={T`99 \times (${FR} - ${BK})`} />
      <Label x={960} y={290} start={w(1, 'count')} end={L3 + 400} size={68} weight={900} color={GRN}>Count the back halves that fit</Label>
      <Label x={960} y={400} start={w(1, 'include')} end={L3 + 400} size={68} weight={900} color={VIO}>and include both ends</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Until the next swap!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-halves': Halves,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the half-strip with swap arrows and the drop. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['More Than', <span key="u" style={{ color: RED }}>70?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <marker id="ah1" markerUnits="userSpaceOnUse" markerWidth="40" markerHeight="40" refX="30" refY="20" orient="auto"><path d="M0,0 L40,20 L0,40 z" fill={VIO} /></marker>
          <marker id="ah2" markerUnits="userSpaceOnUse" markerWidth="40" markerHeight="40" refX="30" refY="20" orient="auto"><path d="M0,0 L40,20 L0,40 z" fill={GRN} /></marker>
        </defs>
        <path d="M 176 140 C 200 20, 460 20, 484 130" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" markerEnd="url(#ah1)" />
        <path d="M 484 360 C 460 480, 200 480, 176 370" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" markerEnd="url(#ah2)" />
      </svg>
      <HalfStrip cx={330} y={170} scale={1.0} front={['3', '8']} back={['1', '2']} opaque />
      <div style={{ position: 'absolute', left: 330, top: 500, transform: 'translateX(-50%) rotate(-3deg)', background: AMB, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{'−'} 2475</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
