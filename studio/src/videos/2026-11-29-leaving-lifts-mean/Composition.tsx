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

export const SLUG = '2026-11-29-leaving-lifts-mean';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word (or run of words, space separated; hyphenated numbers are one word) in line i; nth = which occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const N: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GRN, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const GN = gc('n');
const VX = vc('x');

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.82, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Equation terms that appear at `show` and (optionally) fade out at `fade` (cancelled terms). */
const Terms: React.FC<{ x: number; y: number; terms: [string, number, number?][]; size?: number; end?: number }> = ({ x, y, terms, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < terms[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center' }}>
      {terms.map(([t, s, fd], i) => {
        const gone = fd === undefined ? 0 : ease(f, fd, 12);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) * (1 - 0.8 * gone), transform: `translateY(${(1 - ease(f, s, 10)) * 14 - gone * 22}px)` }}>
            <Tex tex={t} size={size} color={C.ink} />
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: w ? 'center' : undefined, lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** The latest of `items` whose frame has come (a label or badge that changes as the line goes on). */
const Swap: React.FC<{ x: number; y: number; items: [React.ReactNode, number][]; size?: number; box?: boolean; center?: boolean; color?: string; end?: number }> = ({
  x, y, items, size = 52, box = false, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  const cur = [...items].reverse().find(([, t]) => f >= t);
  if (!cur || f >= end) return null;
  const p = ease(f, cur[1], 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${0.94 + 0.06 * p})`, opacity: p * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color,
      ...(box ? { background: C.card, border: `4px solid ${C.line}`, borderRadius: 999, padding: '4px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' } : {}) }}>
      {cur[0]}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: [number, number][] }> = ({ x, y, w, h, start, end = INF, color = RED, dim = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dimAt(f, dim) }} />;
};

/** Opacity 1 while voiced, 0.35 otherwise: `dim` lists the [from, to) frame windows in which the thing is voiced. */
const dimAt = (f: number, voiced: [number, number][]) => {
  if (voiced.length === 0) return 1;
  let o = 0.35;
  for (const [a, b] of voiced) o = Math.max(o, ease(f, a, 8) * (1 - ease(f, b - 6, 6)) * 0.65 + 0.35);
  return Math.min(1, o);
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: [number, number][]; children: React.ReactNode }> = ({ from = 0, to = INF, dim = [], children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dimAt(f, dim);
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

// ---------- the hidden list: 4 cards, "...", 1 card (the size is never drawn) ----------
const CW = 110, CH = 140, CG = 14, DW = 80;
const CX = [0, CW + CG, 2 * (CW + CG), 3 * (CW + CG), 4 * (CW + CG) + DW + CG]; // card x offsets (index 4 = the last card)
const DOTS_X = 4 * (CW + CG);
const LIST_W = CX[4] + CW; // 700

type Lift = { i: number; at: number; away?: boolean; purple?: boolean; rise?: number; slotAt?: number };
const HList: React.FC<{ cx: number; y: number; scale?: number; tint?: boolean; lift?: Lift; plus?: { text: string; at: number; out?: number }; qmark?: number; start?: number; end?: number }> = ({
  cx, y, scale = 1, tint = false, lift, plus, qmark, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bg = tint ? 'rgba(60,131,246,0.12)' : NEU;
  const bd = tint ? BLU : '#cfd4e2';
  const box = (x: number, content: React.ReactNode, extra: React.CSSProperties = {}) => (
    <div style={{ position: 'absolute', left: x, top: 0, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, background: bg, border: `6px solid ${bd}`, color: C.ink, ...extra }}>{content}</div>
  );
  const lp = lift ? ease(f, lift.at, 24) : 0;
  const rise = lift?.rise ?? 190;
  return (
    <div style={{ position: 'absolute', left: cx - (LIST_W * scale) / 2, top: y, width: LIST_W, height: CH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CX.map((x, k) => {
        if (lift && lift.i === k) {
          return (
            <div key={k}>
              {box(x, '', { background: 'transparent', border: `5px dashed ${bd}`, opacity: lp > 0.2 ? 1 : 0 })}
              {lift.slotAt !== undefined && f >= lift.slotAt && (
                <div style={{ position: 'absolute', left: x, top: 0, width: CW, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: VIO, fontStyle: 'italic', opacity: ease(f, lift.slotAt, 8) }}>x ?</div>
              )}
              {box(x, lift.purple && f >= lift.at ? <span style={{ fontStyle: 'italic' }}>x</span> : '?', {
                color: lift.purple && f >= lift.at ? VIO : C.ink, background: lift.purple && f >= lift.at ? VT : bg, border: `6px solid ${lift.purple && f >= lift.at ? VIO : bd}`,
                transform: `translate(${lift.away ? 70 * lp : 0}px, ${-rise * lp}px) rotate(${lift.away ? 10 * lp : 0}deg)`, opacity: lift.away ? 1 - lp : 1, boxShadow: lp > 0 ? '0 14px 24px rgba(30,40,80,0.18)' : 'none',
              })}
            </div>
          );
        }
        return <div key={k}>{box(x, '?')}</div>;
      })}
      <div style={{ position: 'absolute', left: DOTS_X, top: 0, width: DW, height: CH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: C.muted }}>…</div>
      {plus && f >= plus.at && (plus.out === undefined || f < plus.out + 10) && (
        <div style={{ position: 'absolute', left: LIST_W + CG, top: 0, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, background: '#fff', border: `6px solid ${GRN}`, color: GRN,
          transform: `scale(${pop(f, plus.at)}) translateY(${plus.out !== undefined ? -140 * ease(f, plus.out, 10) : 0}px)`, opacity: plus.out !== undefined ? 1 - ease(f, plus.out, 10) : 1 }}>
          {plus.text}
        </div>
      )}
      {qmark !== undefined && f >= qmark && (
        <div style={{ position: 'absolute', left: DOTS_X, top: -110, width: DW, textAlign: 'center', fontSize: 96, fontWeight: 900, color: VIO, transform: `scale(${pop(f, qmark)})` }}>?</div>
      )}
    </div>
  );
};

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: [number, number, number, number] }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of numbers has {mk(m[0], 'mean 20')}. {mk(m[1], 'If 50 is added to the list, the mean goes up by 2')}. {mk(m[2], <>If instead one number <V>x</V> is removed from the original list, the mean goes up by 1</>)}. {mk(m[3], <>What is <V>x</V>?</>)}
    </div>
  );
};
const CHOICES = ['6', '7', '14', '19', '21'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = wd(scene, 0, 'out');
  const up = wd(scene, 0, 'up');
  const which = wd(scene, 0, 'which');
  return (
    <>
      <HList cx={760} y={330} lift={{ i: 1, at: out, away: true, slotAt: which }} />
      <div style={{ position: 'absolute', left: 1170, top: 350, opacity: 1, fontSize: 64, fontWeight: 900, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '6px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', gap: 18, alignItems: 'center', whiteSpace: 'nowrap' }}>
        <span>mean = 20</span>
        <span style={{ color: OK, fontSize: 80, lineHeight: 1, display: 'inline-block', width: f >= up ? 'auto' : 0, overflow: 'hidden', opacity: ease(f, up, 8), transform: `translateY(${(1 - ease(f, up, 12)) * 20}px)` }}>↑</span>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['six', 'seven', 'fourteen', 'nineteen', 'twenty-one'].map((w) => wd(scene, 4, w));
  return (
    <>
      <HList cx={760 - 200 * k} y={330 - 180 * k} scale={1 - 0.4 * k} />
      <div style={{ position: 'absolute', left: 760 - 200 * k + 350 * (1 - 0.4 * k) + 40, top: 350 - 190 * k + 0, fontSize: 64 - 12 * k, fontWeight: 900, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 30px', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>mean = 20 <span style={{ color: OK }}>↑</span></div>
      <QCard y={290} w={1800} sz={52} m={[wd(scene, 1, 'mean'), wd(scene, 2, 'fifty'), wd(scene, 3, 'instead'), wd(scene, 4, 'what')]} />
      <ChoiceRow x={120} y={640} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={385} size={48} />
      <EqSplit x={100} y={520} size={68} parts={[[W('total ='), wd(scene, 0, 'total', 1)], [W('mean ×'), wd(scene, 0, 'mean', 1)], [W('how many'), wd(scene, 0, 'how')]]} />
      <EqSplit x={100} y={630} size={68} parts={[[W('how many? unknown'), wd(scene, 1, 'how')]]} />
      <EqSplit x={100} y={740} size={68} parts={[[W('Goal:'), wd(scene, 1, 'just')], [<V key="x">x</V>, wd(scene, 1, 'x')]]} />
      <HList cx={1380} y={650} scale={0.8} qmark={wd(scene, 1, 'how')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={505} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: totals ----------
const SMALL = { cx: 820, y: 170, scale: 0.6 };
const BADGE_X = SMALL.cx + 350 * SMALL.scale + 100;

const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  return (
    <>
      <HList {...SMALL} plus={{ text: '50', at: w(1, 'fifty') }} />
      <Swap x={BADGE_X} y={SMALL.y + 6} box items={[['mean = 20', 0], ['mean = 22', w(1, 'twenty-two')]]} />
      <Swap x={SMALL.cx} y={SMALL.y + 94} center size={52} items={[[<><N>n</N> numbers</>, w(0, 'n')], [<><N>n</N> + 1 numbers</>, w(1, 'n')], [<><N>14</N> numbers</>, w(6, 'fourteen')]]} />
      {/* L1-L3 */}
      <EqSplit x={100} y={335} parts={[[T`\text{total} =`, w(0, 'total')], [T`20 \times`, w(0, 'twenty')], [GN, w(0, 'n', 1)]]} />
      <EqSplit x={100} y={430} parts={[[T`\text{new total} =`, w(2, 'new')], [T`22 \times`, w(2, 'twenty-two')], [T`(${GN} + 1)`, w(2, 'n')]]} />
      <EqSplit x={100} y={525} parts={[[T`\text{new total} =`, w(3, 'same')], [T`20${GN}`, w(3, 'twenty')], [T`+ 50`, w(3, 'plus', 1)]]} />
      {/* L5-L6 */}
      <Terms x={100} y={640} terms={[[T`20${GN}`, w(4, 'twenty'), w(5, 'n', 0, 10)], [T`+ 50`, w(4, 'plus')], [T`=`, w(4, 'equals')], [T`22${GN}`, w(4, 'twenty-two')], [T`+ 22`, w(4, 'plus', 1), w(5, 'twenty-two', 0, 10)]]} />
      <Chip x={900} y={640} start={w(5, 'twenty')} color={VIO} soft size={52}><Tex tex={T`- 20${GN}`} size={52} color={VIO} /></Chip>
      <Chip x={1170} y={640} start={w(5, 'twenty-two')} color={VIO} soft size={52}><Tex tex={T`- 22`} size={52} color={VIO} /></Chip>
      <Terms x={100} y={722} terms={[[T`50 - 22`, w(5, 'twenty-eight') - 10], [T`=`, w(5, 'twenty-eight') - 10], [T`22${GN} - 20${GN}`, w(5, 'twenty-eight') - 10]]} />
      <EqSplit x={100} y={802} parts={[[T`28`, w(5, 'twenty-eight')], [T`=`, w(5, 'equals')], [T`2${GN}`, w(5, 'two')]]} />
      {/* L7-L8 */}
      <EqSplit x={1000} y={335} size={80} parts={[[T`${GN} =`, w(6, 'n')], [T`14`, w(6, 'fourteen')]]} lastColor={GRN} />
      <EqSplit x={1000} y={455} parts={[[T`\text{total} =`, w(7, 'total')], [T`20 \times`, w(7, 'twenty')], [T`14 =`, w(7, 'fourteen')], [T`280`, w(7, 'two')]]} />
    </>
  );
};

const Remove: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L6 = at(scene, 5);
  const end = lineEnd(scene, 4);
  const NX0 = 300, NX1 = 1620;
  const px = (v: number) => NX0 + (v / 25) * (NX1 - NX0);
  const f = useCurrentFrame();
  const nl = ease(f, L6, 20);
  return (
    <>
      <HList {...SMALL} plus={{ text: '50', at: 0, out: w(0, 'original') }} lift={{ i: 2, at: w(0, 'remove'), purple: true, rise: 100 }} />
      <Swap x={BADGE_X} y={SMALL.y + 6} box items={[['mean = 22', 0], ['mean = 20', w(0, 'original')], ['mean = 20 + 1 = 21', w(1, 'twenty')]]} />
      <Swap x={SMALL.cx} y={SMALL.y + 94} center size={52} items={[[<><N>14</N> numbers</>, 0], [<><N>13</N> numbers left</>, w(0, 'thirteen')]]} />
      <Win from={0} to={L6}>
        <EqSplit x={100} y={335} parts={[[T`13 \times`, w(1, 'thirteen')], [T`21 =`, w(1, 'twenty-one', 1)], [T`273`, w(1, 'two hundred seventy-three')]]} />
        <EqSplit x={100} y={425} parts={[[W('total dropped:'), w(2, 'dropped')], [T`280`, w(2, 'two hundred eighty')], [T`\searrow`, w(2, 'to')], [T`273`, w(2, 'two hundred seventy-three')]]} />
        <EqSplit x={100} y={520} parts={[[T`${VX} =`, w(3, 'x')], [T`280 - 273`, w(3, 'equals')], [<span key="s" style={{ fontSize: 100, color: OK, fontWeight: 900 }}>= 7</span>, w(4, 'seven')]]} />
        <Badge x={1550} y={570} value="7" start={w(4, 'choice')} />
        <Confetti x={1550} y={570} start={w(4, 'choice')} seed={7} />
      </Win>
      <ChoiceRow x={100} y={715} size={54} greenAt={w(4, 'choice')} />
      <Chime start={end} />
      {/* L6: where 7 sits against the mean */}
      {f >= L6 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L6, 10) }}>
          <div style={{ position: 'absolute', left: NX0, top: 500 - 4, width: (NX1 - NX0) * nl, height: 8, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: px(7) - 17, top: 500 - 17, width: 34, height: 34, borderRadius: '50%', background: OK, transform: `scale(${pop(f, w(5, 'seven'))})` }} />
          <Label x={px(7)} y={520} start={w(5, 'seven')} size={56} color={OK} weight={900}>7</Label>
          <div style={{ position: 'absolute', left: px(20) - 17, top: 500 - 17, width: 34, height: 34, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, w(5, 'twenty'))})` }} />
          <Label x={px(20)} y={520} start={w(5, 'twenty')} size={56} color={VIO} weight={900}>20 = mean</Label>
          <Label x={(px(7) + px(20)) / 2} y={420} start={w(5, 'below')} size={56} weight={900}>below the mean</Label>
          <Label x={960} y={630} start={w(5, 'lift')} size={60} weight={900} color={GRN}>removing it lifts the average ✓</Label>
        </div>
      )}
    </>
  );
};

// ---------- solution 2: share out the extra ----------
const BX0 = 200, SLOT = 84, BW = 64, BASE = 790, K = 12, XSX = 1410;
const bx = (i: number) => BX0 + i * SLOT;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const OLD_VIS = [0, 1, 2, 3, 13];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L8 = at(scene, 7), L9 = at(scene, 8);
  const bar = (key: string, x: number, h: number, color: string, opacity = 1, wd_ = BW, dy = 0) => (
    <div key={key} style={{ position: 'absolute', left: x, top: BASE - h + dy, width: wd_, height: h, boxSizing: 'border-box', borderRadius: '10px 10px 0 0', background: color, opacity }} />
  );
  const block = (key: string, x: number, y: number, h: number, color: string, opacity = 1) => (
    <div key={key} style={{ position: 'absolute', left: x, top: y, width: BW, height: h, boxSizing: 'border-box', borderRadius: 4, background: color, border: '2px solid #fff', opacity }} />
  );
  // level line: 20 -> 22 during L2 'afterwards'; back to 20 at L5
  const lvlP = ease(f, L2 + 122, 40);
  const lvl = f >= L5 ? 20 : lerp(20, 22, lvlP);
  const lineY = BASE - lvl * K;
  // 50 bar
  const fiftyH = 50 * K * ease(f, L2, 22);
  const cutP = ease(f, L3 + 26, 12);
  const upperOp = (1 - ease(f, L3 + 100, 20)) * (f >= L3 + 26 ? 1 : 1);
  // old bars
  const barX = (i: number) => bx(i);
  const newT = (i: number) => L4 + 130 + (i - 4) * 6;
  const shown = (i: number) => (OLD_VIS.includes(i) ? 1 : ease(f, newT(i), 6));
  const xp = ease(f, w(4, 'x') + 0, 28);
  const hx = f >= L6 ? lerp(20, 7, ease(f, L6, 14)) * K : 20 * K;
  const xxPos = lerp(barX(1), XSX + 23, xp);
  const xArc = -150 * Math.sin(Math.PI * xp);
  const isX = f >= L5;
  const blocks2 = [0, 1, 2, 3, 13];
  const plus1 = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const dotsEnd = newT(4);
  return (
    <>
      <Win from={0} to={L8}>
        <div style={{ position: 'absolute', left: 180, top: BASE, width: 1380, height: 4, background: MET, borderRadius: 2 }} />
        {Array.from({ length: 14 }, (_, i) => {
          if (isX && i === 1) return null;
          const op = shown(i);
          if (op <= 0) return null;
          const h = 20 * K;
          return (
            <div key={`b${i}`} style={{ opacity: f >= L5 ? 1 : op }}>
              {bar(`bar${i}`, barX(i), h, GRN, 1)}
            </div>
          );
        })}
        {f < dotsEnd && f < L5 && <Label x={bx(8) + BW / 2} y={BASE - 20 * K / 2 - 60} start={0} size={90} color={C.muted} weight={900}>…</Label>}
        {f >= L5 && f < newT(4) + 400 && null}
        {/* x's bar: shrinks, then is pulled out to the right */}
        {isX && bar('xbar', xxPos, hx, VIO, 1, BW, xArc)}
        {isX && <Label x={xxPos + BW / 2} y={BASE - hx - 70 + xArc} start={L5 + 14} size={56} color={VIO} weight={900}><V>x</V></Label>}
        {/* the 50 bar */}
        {f >= L2 && f < L5 + 8 && (
          <div style={{ opacity: 1 - ease(f, L5, 8) }}>
            {bar('fifty', XSX, Math.min(fiftyH, 22 * K), VIO, 1, 110)}
            {fiftyH > 22 * K && <div style={{ position: 'absolute', left: XSX, top: BASE - fiftyH, width: 110, height: fiftyH - 22 * K, boxSizing: 'border-box', background: f >= L3 + 26 ? VT : VIO, border: f >= L3 + 26 ? `4px dashed ${VIO}` : 'none', borderRadius: '10px 10px 0 0', opacity: f >= L3 + 26 ? upperOp : 1 }} />}
            <Label x={XSX + 55} y={BASE - 50 * K - 70} start={w(1, 'fifty')} end={w(2, 'hands')} size={56} color={VIO} weight={900}>50</Label>
          </div>
        )}
        {/* level line and its label */}
        {f >= 0 && f < L5 + 0 && <div style={{ position: 'absolute', left: 190, top: lineY - 2, width: 1350, height: 0, borderTop: `4px dashed ${AMB}`, opacity: ease(f, 0, 10) }} />}
        {f >= L5 && <div style={{ position: 'absolute', left: 190, top: BASE - 20 * K - 2, width: 1350, height: 0, borderTop: `4px dashed ${AMB}` }} />}
        <Swap x={110} y={lineY - 34} center items={[['20', w(1, 'twenty')]]} end={L2 + 122} color={AMB} />
        <Swap x={110} y={BASE - 22 * K - 34} center items={[['22', w(1, 'twenty-two')]]} end={L5} color={AMB} />
        <Swap x={110} y={BASE - 20 * K - 34} center items={[['20', L5]]} color={AMB} />
        {f >= w(4, 'twenty-one') && <div style={{ position: 'absolute', left: 190, top: BASE - 21 * K - 2, width: 1350, height: 0, borderTop: `4px dashed ${GRN}`, opacity: 1 - ease(f, L6, 10) }} />}
        <Swap x={110} y={BASE - 21 * K - 74} center items={[['21', w(4, 'twenty-one')]]} end={L6} color={GRN} />
        {/* +2 blocks hop onto the five drawn bars (L3), then sit on all 14 (L4) */}
        {f >= L3 + 93 && f < L5 + 6 && (
          <div style={{ opacity: 1 - ease(f, L5, 6) }}>
            {blocks2.map((i, k) => {
              const t0 = L3 + 93 + k * 6;
              if (f < t0) return null;
              const p = ease(f, t0, 16);
              const x = lerp(XSX + 23, barX(i), p);
              const y = lerp(BASE - 26 * K, BASE - 20 * K - 2 * K, p) - 70 * Math.sin(Math.PI * p);
              return block(`p2${i}`, x, y, 2 * K, AMB);
            })}
            {Array.from({ length: 9 }, (_, j) => j + 4).map((i) => {
              if (f < newT(i)) return null;
              return block(`n2${i}`, barX(i), BASE - 22 * K, 2 * K, AMB, ease(f, newT(i), 6));
            })}
          </div>
        )}
        {/* +1 blocks on the 13 bars that stay (L5), then they slide to fill x's gap (L6) */}
        {plus1.map((i, k) => {
          const t0 = L5 + 82 + k * 4;
          if (f < t0) return null;
          const tm = L6 + 7 + k * 4;
          const p = ease(f, tm, 16);
          const x = lerp(barX(i), XSX + 23, p);
          const y0 = BASE - 21 * K;
          const y1 = BASE - 7 * K - (k + 1) * K;
          const y = lerp(y0, y1, p) - 60 * Math.sin(Math.PI * p);
          return block(`p1${i}`, x, f < tm ? y0 : y, K, OK, f < tm ? ease(f, t0, 6) : 1);
        })}
        {/* labels */}
        <Label x={960} y={150} start={w(0, 'fair')} end={L2} size={60} weight={900}>fair share: everyone gets the same</Label>
        <Label x={XSX + 140} y={BASE - 22 * K - 60} center={false} start={w(2, 'twenty-two')} end={L4} size={50} weight={900} color={VIO}>keeps 22</Label>
        <Label x={200} y={160} center={false} start={w(2, 'two')} end={L4} size={60} weight={900} color={AMB}>+2 each</Label>
        <EqSplit x={200} y={150} end={L5} parts={[[T`50 - 22 =`, w(3, 'fifty')], [T`28`, w(3, 'twenty-eight')]]} />
        <EqSplit x={200} y={245} end={L5} parts={[[T`28 \div 2 =`, w(3, 'two')], [T`14`, w(3, 'fourteen')], [W('original numbers'), w(3, 'original')]]} />
        <Label x={200} y={160} center={false} start={w(4, 'thirteen')} end={L6} size={56} weight={900}><N>13</N> numbers left</Label>
        <Label x={XSX + 100} y={BASE - 20 * K - 14} center={false} start={w(5, 'thirteen')} size={50} weight={900} color={GRN}>13 extra</Label>
        <EqSplit x={200} y={155} parts={[[<span key="a"><V>x</V> sat</span>, w(5, 'x', 1)], [W('13 below the mean'), w(5, 'thirteen', 2)]]} />
        <EqSplit x={200} y={265} size={72} parts={[[T`20 - 13 =`, w(6, 'twenty')], [T`7`, w(6, 'seven')]]} lastColor={OK} />
        <Chip x={880} y={278} start={w(6, 'same')} color={OK} size={56}>same answer!</Chip>
      </Win>
      <Chip x={960} y={300} center start={L8} color={GRN} size={64}>When to use it</Chip>
      <Label x={960} y={430} start={L9} w={1750} size={60} weight={900}>One number joins or leaves? Check its gap from the mean</Label>
    </>
  );
};

// ---------- traps ----------
const TRAP_W = 900, TRAP_H = 358;
const TPOS = [[60, 120], [960, 120], [60, 482], [960, 482]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const Ls = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const END = scene.frames + 10;
  const voiced: [number, number][][] = [[[Ls[0], Ls[1]]], [[Ls[1], Ls[3]]], [[Ls[3], Ls[4]]], [[Ls[4], END]]];
  const heads = ['21', '19', '14', '6'];
  const [p1, p2, p3, p4] = TPOS;
  // meter (card 2)
  const mx0 = p2[0] + 90, mw = 600; // 20 at mx0, 21 at mx0 + mw
  const nudge = (1 / 13) * mw * ease(f, w(2, 'one'), 14);
  // card 4 mini bars
  const barsT = (i: number) => w(4, 'fourteen') + i * 3;
  const xl = ease(f, w(5, 'left'), 14);
  return (
    <>
      {TPOS.map(([x, y], k) => (
        <Card key={k} x={x} y={y} w={TRAP_W} h={TRAP_H} start={Ls[[0, 1, 3, 4][k]]} dim={voiced[k]} />
      ))}
      {TPOS.map(([x, y], k) => (
        <Win key={`h${k}`} from={Ls[[0, 1, 3, 4][k]]} dim={voiced[k]}>
          <div style={{ position: 'absolute', left: x + 30, top: y + 16, fontSize: 96, fontWeight: 900, color: RED }}>{heads[k]}</div>
        </Win>
      ))}
      {/* card 1: 21 */}
      <Win from={Ls[0]} dim={voiced[0]}>
        <EqSplit x={p1[0] + 200} y={p1[1] + 34} parts={[[T`20 + 1 = 21`, w(0, 'mean')]]} />
        <Label x={p1[0] + 30} y={p1[1] + 170} center={false} start={w(0, 'new')} size={52} weight={800} color={C.ink}>the new mean, not <V>x</V></Label>
        <Strike x={p1[0] + 22} y={p1[1] + 66} w={150} start={w(0, 'not')} />
      </Win>
      {/* card 2: 19 */}
      <Win from={Ls[1]} dim={voiced[1]}>
        <EqSplit x={p2[0] + 200} y={p2[1] + 34} parts={[[T`20 - 1 = 19`, w(1, 'so')]]} />
        <Label x={p2[0] + 30} y={p2[1] + 140} center={false} start={w(1, 'so')} end={Ls[2]} size={52} weight={800}><V>x</V> one below the mean?</Label>
        {/* meter */}
        <div style={{ position: 'absolute', left: mx0, top: p2[1] + 262, width: mw + 60, height: 8, borderRadius: 4, background: MET, opacity: ease(f, w(2, 'lifts') - 6, 8) }} />
        <div style={{ position: 'absolute', left: mx0 - 14 + nudge, top: p2[1] + 248, width: 36, height: 36, borderRadius: '50%', background: GRN, opacity: ease(f, w(2, 'lifts') - 6, 8) }} />
        <Label x={mx0 + 4} y={p2[1] + 292} start={w(2, 'lifts') - 6} size={48} weight={900}>20</Label>
        <EqSplit x={p2[0] + 730} y={p2[1] + 150} size={60} parts={[[T`+\dfrac{1}{13}`, w(2, 'one')]]} />
        <div style={{ position: 'absolute', left: mx0 + mw - 3, top: p2[1] + 236, width: 6, height: 60, borderRadius: 3, background: MET, opacity: ease(f, w(2, 'not'), 8) * 0.8 }} />
        <Label x={mx0 + mw} y={p2[1] + 292} start={w(2, 'not')} size={48} weight={900} color={C.muted}>21</Label>
        <Strike x={p2[0] + 22} y={p2[1] + 66} w={150} start={w(2, 'not')} />
      </Win>
      {/* card 3: 14 */}
      <Win from={Ls[3]} dim={voiced[2]}>
        <Label x={p3[0] + 200} y={p3[1] + 40} center={false} start={w(3, 'how')} size={56} weight={800}>= how many numbers</Label>
        <Chip x={p3[0] + 30} y={p3[1] + 170} start={w(3, 'great')} color={OK} size={54}>good step!</Chip>
        <Chip x={p3[0] + 430} y={p3[1] + 170} start={w(3, 'isn\'t')} color={RED} soft size={60}>≠ <span style={{ fontStyle: 'italic' }}>x</span></Chip>
      </Win>
      {/* card 4: 6 */}
      <Win from={Ls[4]} dim={voiced[3]}>
        <EqSplit x={p4[0] + 200} y={p4[1] + 34} parts={[[T`20 - 14 = 6`, w(4, 'twenty')]]} />
        <Strike x={p4[0] + 200} y={p4[1] + 70} w={430} start={w(5, 'left')} />
        {Array.from({ length: 14 }, (_, i) => {
          if (f < barsT(i)) return null;
          const isXb = i === 1;
          const gone = isXb ? xl : 0;
          const bxp = p4[0] + 30 + i * 38;
          return (
            <div key={i} style={{ opacity: (1 - gone) * ease(f, barsT(i), 6) }}>
              <div style={{ position: 'absolute', left: bxp, top: p4[1] + 200 + 80 * gone * -1, width: 30, height: 90, background: isXb && f >= w(5, 'x') ? VIO : GRN, borderRadius: '6px 6px 0 0', transform: `translateY(${-90 * gone}px)` }} />
              <div style={{ position: 'absolute', left: bxp, top: p4[1] + 184 - 90 * gone, width: 30, height: 16, background: AMB, borderRadius: 3 }} />
            </div>
          );
        })}
        <Label x={p4[0] + 600} y={p4[1] + 190} center={false} w={280} start={w(5, 'thirteen')} size={52} weight={900} color={GRN}>13 stay, +1 each</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VSMALL = { cx: 760, y: 320 };
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <HList cx={VSMALL.cx} y={VSMALL.y} tint plus={{ text: '49', at: w(0, 'forty-nine'), out: L2 }} lift={{ i: 2, at: w(1, 'removed'), purple: true, rise: 150, slotAt: w(1, 'which') }} />
      <Swap x={1260} y={VSMALL.y + 30} box size={60} items={[['mean = 25', w(0, 'twenty-five')]]} />
      <Chip x={100} y={600} start={w(0, 'forty-nine')} color={GRN} size={56}>+ 49</Chip>
      <Chip x={340} y={600} start={w(0, 'three')} color={VIO} soft size={56}>mean ↑ 3</Chip>
      <Chip x={100} y={715} start={w(1, 'removed')} color={GRN} size={56}>remove one</Chip>
      <Chip x={540} y={715} start={w(1, 'two')} color={VIO} soft size={56}>mean ↑ 2</Chip>
      <Label x={1000} y={730} center={false} start={w(1, 'which')} size={64} weight={900} color={VIO}>Which number left?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <HList cx={460} y={290} scale={0.8} tint />
    <Swap x={800} y={310} box size={56} items={[['mean = 25', 0]]} />
    <Label x={100} y={470} center={false} start={0} size={56} weight={800}>Add 49: mean up by 3</Label>
    <Label x={100} y={565} center={false} start={0} size={56} weight={800}>Remove one: mean up by 2</Label>
    <Label x={100} y={670} center={false} start={0} size={64} weight={900} color={VIO}>Which number left?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  return (
    <>
      {/* L1-L2: left column */}
      <EqSplit x={100} y={150} parts={[[T`25 + 3 =`, w(0, 'twenty-eight') - 4], [T`28`, w(0, 'twenty-eight')]]} />
      <Chip x={620} y={158} start={w(0, 'new')} color={VIO} soft size={50}>new mean</Chip>
      <EqSplit x={100} y={245} parts={[[T`49 - 28 =`, w(0, 'twenty-one') - 8], [T`21`, w(0, 'twenty-one')]]} />
      <Chip x={620} y={253} start={w(0, 'share', 1)} color={GRN} soft size={50}>to share</Chip>
      <EqSplit x={100} y={355} parts={[[T`21 \div 3 =`, w(1, 'three')], [T`7`, w(1, 'seven')], [W('old numbers'), w(1, 'old')]]} />
      <EqSplit x={100} y={450} parts={[[T`7 \times 25 =`, w(1, 'seven', 1)], [T`175`, w(1, 'one hundred seventy-five')]]} />
      {/* L3-L5: right column */}
      <EqSplit x={1000} y={150} parts={[[W('6 left, each'), w(2, 'six')], [T`+ 2`, w(2, 'two')]]} />
      <EqSplit x={1000} y={245} parts={[[T`6 \times 2 =`, w(2, 'that\'s')], [T`12`, w(2, 'twelve')], [W('extra'), w(2, 'extra')]]} />
      <EqSplit x={1000} y={355} end={L5} parts={[[T`25 - 12 =`, w(3, 'twelve')], [<span key="q" style={{ display: 'inline-block', border: `4px dashed ${VIO}`, borderRadius: 14, padding: '0 20px', color: VIO, fontWeight: 900 }}>?</span>, w(3, 'below')]]} />
      <EqSplit x={1000} y={355} parts={[[T`25 - 12 =`, L5], [T`13`, L5]]} lastColor={OK} />
      <Badge x={1500} y={660} value="13" start={L5} />
      <Confetti x={1500} y={660} start={L5} seed={13} />
      <Chime start={end} />
      {/* L6: check */}
      <EqSplit x={100} y={600} parts={[[T`6 \times 27 =`, w(5, 'twenty-seven')], [T`162`, w(5, 'one hundred sixty-two')]]} />
      <EqSplit x={100} y={695} parts={[[T`175 - 162 =`, w(5, 'one hundred seventy-five')], [T`13`, w(5, 'thirteen')], [<span key="c" style={{ color: OK, fontWeight: 900 }}>✓</span>, w(5, 'thirteen', 0, 6)]]} lastColor={OK} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'trick')} end={L2} size={74} weight={900}>A mean is a total in disguise</Label>
      <Chip x={960} y={400} center start={wd(scene, 0, 'total', 1)} end={L2} color={GRN} soft size={64}><Tex tex={T`\text{total} = \text{mean} \times \text{count}`} size={64} color={GRN} /></Chip>
      <Label x={960} y={260} start={wd(scene, 1, 'find')} end={L3 + 400} size={74} weight={900} color={GRN}>Find the count first</Label>
      <Label x={960} y={400} start={wd(scene, 1, 'change')} end={L3 + 400} w={1700} size={60} weight={800}>the change in the total is the number that joined or left</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy averaging!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-remove': Remove,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the hidden list with one number lifted out. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Removed…', 'Yet', <span key="u" style={{ color: RED }}>Higher?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 50, top: 270, display: 'flex', gap: 8, alignItems: 'center' }}>
        {['?', '', '?', '?', '…', '?'].map((t, i) => (
          <div key={i} style={{ width: t === '…' ? 60 : 90, height: 130, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: t === '…' || t === '' ? 'transparent' : NEU, color: t === '…' ? C.muted : C.ink, border: t === '…' ? 'none' : t === '' ? '5px dashed #cfd4e2' : '6px solid #cfd4e2' }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 150, top: 70, width: 90, height: 130, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, fontStyle: 'italic', background: VT, color: VIO, border: `6px solid ${VIO}`, transform: 'rotate(10deg)', boxShadow: '0 16px 24px rgba(30,40,80,0.2)' }}>x</div>
      <div style={{ position: 'absolute', left: 130, top: 440, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 34px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>
        mean 20 <span style={{ color: OK, fontSize: 84, lineHeight: 1 }}>↑</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
