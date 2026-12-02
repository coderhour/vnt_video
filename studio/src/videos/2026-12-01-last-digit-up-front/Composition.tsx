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

export const SLUG = '2026-12-01-last-digit-up-front';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase (consecutive words) in line i; `nth` picks a later occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const F_ = vc('F');
const L_ = gc('L');
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; radius?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, radius = 999, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: radius, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? (w ? `-${w / 2}px` : '-50%') : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "F = front digits, L = last digit", top-left under the chapter pill. */
const Legend: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Label x={60} y={116} center={false} start={start} end={end} size={48} weight={700} color={C.muted}>
    <span style={{ color: VIO, fontWeight: 900 }}>F</span> = front digits, <span style={{ color: GRN, fontWeight: 900 }}>L</span> = last digit
  </Label>
);

// ---------- the digit hop ----------
const TW = 150, TH = 170, TG = 12;
/** Tiles: all but the last are purple F tiles, the last is the teal L tile. The L tile arcs over to the front at `hopAt`. */
const Hop: React.FC<{ cx: number; y: number; faces: string[]; scale?: number; start?: number; end?: number; faceAt?: number; hopAt?: number; arrowAt?: number; fAt?: number; lAt?: number; grey?: boolean; fLabel?: string }> = ({
  cx, y, faces, scale = 1, start = 0, end = INF, faceAt = 0, hopAt = INF, arrowAt = INF, fAt = INF, lAt = INF, grey = false, fLabel = 'F',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = faces.length;
  const step = TW + TG;
  const Wd = n * TW + (n - 1) * TG;
  const p = ease(f, hopAt, 26);
  const slot = (i: number) => (i === n - 1 ? (n - 1) * (1 - p) * step : (i + p) * step);
  const lx = (n - 1) * step + TW / 2;
  const arrowP = ease(f, arrowAt, 18);
  const fw = (n - 1) * TW + (n - 2) * TG;
  const fs = 56 / scale;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={Wd} height={TH}>
        <g opacity={arrowP * (1 - 0.6 * ease(f, hopAt + 26, 10))}>
          <path d={`M ${lx} -14 C ${lx} -210 ${TW / 2} -210 ${TW / 2} -46`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrowP} />
          <polygon points={`${TW / 2 - 24},-52 ${TW / 2 + 24},-52 ${TW / 2},-8`} fill={GRN} opacity={arrowP > 0.95 ? 1 : 0} />
        </g>
      </svg>
      {faces.map((t, i) => {
        const isL = i === n - 1;
        const greyNow = grey && p < 0.5;
        const col = greyNow ? MET : isL ? GRN : VIO;
        const lift = isL ? -Math.sin(Math.PI * p) * 130 : 0;
        const q = t === '?' || t === '';
        return (
          <div key={i} style={{ position: 'absolute', left: slot(i), top: lift, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
            background: greyNow ? NEU : isL ? GT : VT, color: col, border: `6px solid ${greyNow ? '#cfd4e2' : col}`, fontStyle: q ? 'italic' : 'normal', zIndex: isL ? 2 : 1 }}>
            {f >= faceAt ? t : ''}
          </div>
        );
      })}
      {n > 2 && (
        <>
          <div style={{ position: 'absolute', left: slot(0), top: TH + 10, width: fw, height: 24, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderTop: 'none', borderRadius: '0 0 16px 16px', opacity: ease(f, fAt, 10) }} />
          <div style={{ position: 'absolute', left: slot(0), top: TH + 42, width: fw, textAlign: 'center', fontSize: fs, fontWeight: 900, color: VIO, opacity: ease(f, fAt, 10) }}>{fLabel}</div>
        </>
      )}
      <div style={{ position: 'absolute', left: slot(n - 1), top: TH + 10, width: TW, height: 24, boxSizing: 'border-box', border: `7px solid ${GRN}`, borderTop: 'none', borderRadius: '0 0 16px 16px', opacity: ease(f, lAt, 10) }} />
      <div style={{ position: 'absolute', left: slot(n - 1), top: TH + 42, width: TW, textAlign: 'center', fontSize: fs, fontWeight: 900, color: GRN, opacity: ease(f, lAt, 10) }}>L</div>
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Moving the ones digit of 385 to the front gives 538. For how many {mk(m1, 'three-digit numbers with ones digit not 0')} does moving the ones digit to the front give a number {mk(m2, <>exactly <Tex tex={T`\dfrac{4}{3}`} size={sz} /> as large</>)}?
    </div>
  );
};
const CHOICES = ['1', '7', '8', '9', '10'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LETTERS[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={160} start={wd(scene, 0, 'arjun')} size={56} color={VIO}>Arjun</Label>
    <Hop cx={960} y={450} faces={['?', '?', '?']} arrowAt={wd(scene, 0, 'last')} hopAt={wd(scene, 0, 'up')} />
    <Chip x={960} y={710} center start={wd(scene, 0, 'third')} color={GRN} size={76}>+ a third</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'seven', 'eight', 'nine', 'ten'].map((w) => wd(scene, 4, w));
  return (
    <>
      <QCard y={140} w={1800} sz={48} m1={wd(scene, 2, 'three-digit')} m2={wd(scene, 3, 'exactly')} />
      <Hop cx={960} y={540} scale={0.7} faces={['3', '8', '5']} start={wd(scene, 1, 'three hundred eighty-five')} hopAt={wd(scene, 1, 'and')} arrowAt={wd(scene, 1, 'to the front')} />
      <ChoiceRow x={90} y={730} size={58} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={160} start={0} size={64} weight={900}>What we know</Label>
    <EqSplit x={100} y={290} size={64} parts={[[T`\dfrac{4}{3}\text{ as large:}`, 0], [T`\text{new} = \text{old} + \text{a third of old}`, wd(scene, 0, 'new')]]} />
    <Chip x={100} y={500} start={wd(scene, 1, 'counting')} color={GRN} soft size={60}>Count the numbers</Chip>
    <Chip x={100} y={640} start={wd(scene, 1, 'a three-digit')} color={VIO} soft size={60}>First digit is not 0</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={52} gap={14} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const Split: SceneComponent = ({ scene }) => {
  return (
    <>
      <Legend start={wd(scene, 0, 'f')} />
      <Hop cx={1180} y={240} scale={0.8} faces={['3', '8', '5']} faceAt={wd(scene, 1, 'three hundred eighty-five')} fAt={wd(scene, 0, 'f')} lAt={wd(scene, 0, 'l')} hopAt={wd(scene, 2, 'l')} arrowAt={wd(scene, 2, 'after')} />
      {/* L2 */}
      <EqSplit x={100} y={520} parts={[[T`\text{old} =`, wd(scene, 1, 'old')], [T`10${F_}`, wd(scene, 1, 'ten')], [T`+ ${L_}`, wd(scene, 1, 'plus')]]} />
      <EqSplit x={100} y={620} parts={[[T`385 =`, wd(scene, 1, 'three hundred eighty-five')], [T`10 \times`, wd(scene, 1, 'ten', 1)], [vc(38), wd(scene, 1, 'thirty-eight')], [T`+`, wd(scene, 1, 'plus', 1)], [gc(5), wd(scene, 1, 'five')]]} />
      {/* L3 */}
      <EqSplit x={100} y={740} end={INF} parts={[[T`\text{new} =`, wd(scene, 2, 'new')], [T`100${L_}`, wd(scene, 2, 'one hundred')], [T`+ ${F_}`, wd(scene, 2, 'plus')]]} />
      <Label x={1180} y={500} start={wd(scene, 2, 'hundreds')} size={52} color={GRN}>L is in the hundreds place</Label>
    </>
  );
};

// ---------- solution 1: the equation ----------
type Term = [string, number?];
/** One row of terms; a term with a 2nd value fades out (ghosted) from that frame. */
const Terms: React.FC<{ x: number; y: number; start: number; size?: number; items: Term[]; center?: boolean }> = ({ x, y, start, size = 60, items, center = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: ease(f, start, 8) }}>
      {items.map(([t, g], i) => {
        const gh = g === undefined ? 0 : ease(f, g, 10);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: 1 - 0.8 * gh, transform: `scale(${1 - 0.15 * gh})`, filter: gh > 0.5 ? 'grayscale(1)' : 'none' }}>
            <Tex tex={t} size={size} color={C.ink} />
          </span>
        );
      })}
    </div>
  );
};

const Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const ahaAt = wd(scene, 3, 'so');
  const aha = pop(f, ahaAt);
  return (
    <>
      <Legend start={0} />
      <Win from={0} to={L4}>
        <EqSplit x={100} y={190} parts={[[T`\text{new} = \dfrac{4}{3}\,\text{old}`, 0]]} />
        <EqSplit x={100} y={320} parts={[[T`3 \times \text{new}`, wd(scene, 0, 'three')], [T`= 4 \times \text{old}`, wd(scene, 0, 'four', 1)]]} />
        <EqSplit x={100} y={415} size={56} parts={[[T`3 \times \text{new} =`, wd(scene, 1, 'three')], [T`300${L_}`, wd(scene, 1, 'three hundred')], [T`+ 3${F_}`, wd(scene, 1, 'three', 1)]]} />
        <EqSplit x={100} y={505} size={56} parts={[[T`4 \times \text{old} =`, wd(scene, 1, 'and')], [T`40${F_}`, wd(scene, 1, 'forty')], [T`+ 4${L_}`, wd(scene, 1, 'plus', 1)]]} />
        <Terms x={100} y={598} start={wd(scene, 1, 'on the other')} items={[[T`300${L_}`], [T`+ 3${F_}`, wd(scene, 2, 'three')], ['=', undefined], [T`40${F_}`], [T`+ 4${L_}`, wd(scene, 2, 'four')]]} />
        <EqSplit x={100} y={705} size={76} parts={[[T`296${L_}`, wd(scene, 2, 'two hundred ninety-six')], [T`= 37${F_}`, wd(scene, 2, 'thirty-seven')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={100} y={190} size={72} parts={[[T`296${L_} = 37${F_}`, L4]]} />
        <EqSplit x={100} y={330} size={72} parts={[[T`296 =`, wd(scene, 3, 'two hundred ninety-six')], [T`8 \times`, wd(scene, 3, 'eight')], [T`37`, wd(scene, 3, 'thirty-seven')]]} />
        <div style={{ position: 'absolute', left: 540, top: 500, width: 840, height: 170, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderRadius: 34, background: '#fff', boxShadow: '0 8px 28px rgba(123,97,255,0.2)', opacity: ease(f, ahaAt, 8), transform: `scale(${Math.min(1.1, aha)})` }} />
        <EqSplit x={960} y={528} center size={104} parts={[[T`${F_} =`, wd(scene, 3, 'f')], [T`8${L_}`, wd(scene, 3, 'eight', 1)]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the list ----------
const RY = (k: number) => 258 + k * 66;
const CX = [170, 400, 690, 1010];
const Cell: React.FC<{ col: number; y: number; start: number; color?: string; strike?: number; children: React.ReactNode }> = ({ col, y, start, color = C.ink, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: CX[col] - 150, top: y, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: 90, top: 30, width: 120 * ease(f, strike, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const nums = [243, 324, 405, 486, 567, 648, 729];
  const say = ['two hundred forty-three', 'three hundred twenty-four', 'four hundred five', 'four hundred eighty-six', 'five hundred sixty-seven', 'six hundred forty-eight', 'seven hundred twenty-nine'];
  const end = lineEnd(scene, 4);
  const bk = ease(f, wd(scene, 3, 'two'), 16);
  return (
    <>
      <Legend start={0} />
      <div style={{ opacity: ease(f, 0, 10) }}>
        {['L', 'F = 8L', 'number', 'after the move'].map((h, i) => (
          <div key={i} style={{ position: 'absolute', left: CX[i] - 170, top: 188, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 800, color: i === 0 ? GRN : i === 1 ? VIO : C.muted, whiteSpace: 'nowrap' }}>{h}</div>
        ))}
      </div>
      {/* row L = 1 */}
      <Cell col={0} y={RY(0)} start={wd(scene, 0, 'one')} color={GRN}>1</Cell>
      <Cell col={1} y={RY(0)} start={wd(scene, 0, 'eight')} color={VIO}>8</Cell>
      <Cell col={2} y={RY(0)} start={wd(scene, 0, 'eighty-one')} strike={wd(scene, 0, "isn't")}>81</Cell>
      <Label x={1190} y={RY(0) + 2} center={false} size={48} color={RED} start={wd(scene, 0, "isn't")} end={L4}>not three-digit</Label>
      {/* row L = 2 */}
      <Cell col={0} y={RY(1)} start={wd(scene, 1, 'two')} color={GRN}>2</Cell>
      <Cell col={1} y={RY(1)} start={wd(scene, 1, 'sixteen')} color={VIO}>16</Cell>
      <Cell col={2} y={RY(1)} start={wd(scene, 1, 'one hundred sixty-two')}>162</Cell>
      <Cell col={3} y={RY(1)} start={wd(scene, 1, 'two hundred sixteen')} color={OK}>216</Cell>
      <Label x={1270} y={RY(1) + 2} center={false} size={48} color={OK} start={wd(scene, 1, 'third')} end={L4}>a third bigger</Label>
      <Label x={1170} y={RY(1) + 2} center={false} size={52} color={OK} start={wd(scene, 1, 'works')} end={L4}>✓</Label>
      {/* rows L = 3 … 9 */}
      {nums.map((n, k) => {
        const s = wd(scene, 2, say[k]);
        return (
          <div key={n}>
            <Cell col={0} y={RY(2 + k)} start={s} color={GRN}>{3 + k}</Cell>
            <Cell col={1} y={RY(2 + k)} start={s} color={VIO}>{8 * (3 + k)}</Cell>
            <Cell col={2} y={RY(2 + k)} start={s}>{n}</Cell>
          </div>
        );
      })}
      {/* L4: bracket over L = 2 … 9 */}
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 1240, top: RY(1) + 6, width: 28, height: Math.max(16, (RY(8) + 56 - (RY(1) + 6)) * bk), boxSizing: 'border-box', border: `8px solid ${GRN}`, borderLeft: 'none', borderRadius: '0 14px 14px 0' }} />
      </Win>
      <Label x={1300} y={500} center={false} start={wd(scene, 3, 'nine') - 4} end={L5} size={64} color={GRN} weight={900}>L = 2 … 9</Label>
      {/* L5 */}
      <ChoiceRow x={880} y={735} size={50} gap={12} start={L5} greenAt={end} />
      <Confetti x={1580} y={330} start={end} seed={7} />
      <Badge x={1580} y={330} value="8" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const sd = wd(scene, 2, 'zero eighty-one');
  const tile = (d: string, bad: boolean, x: number, y: number, s: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 76, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, border: `5px solid ${bad ? RED : VIO}`, color: bad ? RED : C.ink, background: '#fff', opacity: ease(f, s, 8) }}>{d}</div>
  );
  return (
    <>
      <Legend start={0} />
      <Win from={0} to={L4}>
        <EqSplit x={100} y={225} parts={[[`${F_} =`, wd(scene, 0, 'f')], [T`8${L_}`, wd(scene, 0, 'eight')]]} />
        <EqSplit x={100} y={320} parts={[[T`\text{number} =`, wd(scene, 0, 'the number')], [T`80${L_}`, wd(scene, 0, 'eighty')], [T`+ ${L_}`, wd(scene, 0, 'plus')]]} />
        <EqSplit x={100} y={410} parts={[[T`\text{number} =`, wd(scene, 0, 'which')], [T`81${L_}`, wd(scene, 0, 'eighty-one')]]} />
        <EqSplit x={1000} y={320} parts={[[T`\text{new} =`, wd(scene, 1, 'new')], [T`100${L_}`, wd(scene, 1, 'one hundred')], [T`+ 8${L_}`, wd(scene, 1, 'plus')]]} />
        <EqSplit x={1000} y={410} parts={[[T`\text{new} =`, wd(scene, 1, 'which')], [T`108${L_}`, wd(scene, 1, 'one hundred eight')]]} />
        {/* L3: the seed pair */}
        <Chip x={100} y={560} start={wd(scene, 2, 'one')} color={GRN} soft size={56}>L = 1</Chip>
        <Hop cx={1180} y={640} scale={0.8} faces={['0', '8', '1']} start={sd} hopAt={wd(scene, 2, 'becomes')} arrowAt={wd(scene, 2, 'becomes') - 10} grey />
        <Label x={100} y={670} center={false} start={sd} size={72} color={MET} weight={900}>081</Label>
        <Label x={290} y={670} center={false} start={wd(scene, 2, 'one hundred eight')} size={72} color={OK} weight={900}>→ 108</Label>
        <Label x={560} y={688} center={false} start={wd(scene, 2, 'seed')} size={52} color={VIO}>the seed pair</Label>
      </Win>
      <Win from={L4} to={L6}>
        <EqSplit x={100} y={225} parts={[[T`\times 2:`, wd(scene, 3, 'times')], [T`162`, wd(scene, 3, 'one hundred sixty-two')], [T`\to\ 216`, wd(scene, 3, 'two hundred sixteen')]]} />
        <EqSplit x={100} y={335} parts={[[T`\times 9:`, wd(scene, 3, 'times', 1)], [T`729`, wd(scene, 3, 'seven hundred twenty-nine')], [T`\to\ 972`, wd(scene, 3, 'nine hundred seventy-two')]]} />
        {/* L5 */}
        <EqSplit x={100} y={470} parts={[[T`\times 10:`, wd(scene, 4, 'times')], [T`810`, wd(scene, 4, 'eight hundred ten')]]} />
        {tile('8', false, 560, 475, wd(scene, 4, 'eight hundred ten'))}
        {tile('1', false, 634, 475, wd(scene, 4, 'eight hundred ten'))}
        {tile('0', true, 708, 475, wd(scene, 4, 'eight hundred ten'))}
        <Label x={820} y={470} center={false} size={52} color={RED} start={wd(scene, 4, 'zero')}>ends in 0</Label>
        <Chip x={100} y={620} start={wd(scene, 4, 'two')} color={GRN} size={60}>only × 2 … × 9 work</Chip>
      </Win>
      {/* L6 */}
      <Card x={200} y={240} w={1520} h={430} start={L6} color={VIO} />
      <Label x={960} y={275} start={L6 + 6} size={64} weight={900} color={VIO}>When to use it</Label>
      <Label x={960} y={395} start={wd(scene, 5, 'one rule')} size={58} weight={900} w={1380}>One rule links the digits</Label>
      <Label x={960} y={500} start={wd(scene, 5, 'find')} size={58} weight={900} color={GRN} w={1380}>find the smallest case, then scale up</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 4), L4 = at(scene, 5);
  const hdr = (txt: string, s: number, e: number) => <Chip x={150} y={190} start={s} end={e} color={RED} soft size={60}>{txt}</Chip>;
  const zeroAt = wd(scene, 3, 'zero');
  const oneAt = wd(scene, 3, 'one');
  const roll = [162, 243, 324, 405, 486, 567, 648, 729];
  const rs = (i: number) => (i === 7 ? wd(scene, 6, 'seven hundred twenty-nine') : wd(scene, 6, 'pattern') + i * 9);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('Choice D: 9', wd(scene, 0, 'nine'), L2)}
      {hdr('Choice E: 10', wd(scene, 2, 'ten'), L3)}
      {hdr('Choice B: 7', wd(scene, 4, 'seven'), L4)}
      {hdr('Choice A: 1', wd(scene, 5, 'one'), INF)}
      {/* D */}
      <Hop cx={560} y={330} scale={0.8} faces={['0', '8', '1']} start={wd(scene, 0, 'letting')} fAt={wd(scene, 0, 'zero')} lAt={wd(scene, 0, 'letting')} fLabel="F = 08" end={L2} />
      <EqSplit x={150} y={640} end={L2} parts={[[T`081 =`, wd(scene, 1, 'zero eight one')], [T`81`, wd(scene, 1, 'eighty-one')]]} />
      <Chip x={820} y={645} start={wd(scene, 1, 'two-digit')} end={L2} color={RED} soft size={52}>two-digit</Chip>
      <Strike x={140} y={232} w={430} start={wd(scene, 1, "doesn't")} end={L2} />
      {/* E */}
      {Array.from({ length: 10 }, (_, i) => {
        const s = wd(scene, 2, 'all') + i * 3;
        const bad = i === 0 && f >= zeroAt;
        return f >= s && f < L3 ? (
          <div key={i} style={{ position: 'absolute', left: 150 + i * 84, top: 340, width: 72, height: 72, borderRadius: '50%', boxSizing: 'border-box', background: bad ? '#fff' : GRN, border: bad ? `6px solid ${RED}` : 'none', color: bad ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: 1 - ease(f, L3 - 7, 7) }}>{i}</div>
        ) : null;
      })}
      <Label x={1030} y={345} center={false} size={56} weight={900} start={wd(scene, 2, 'ten', 1)} end={L3}>→ 10 values</Label>
      <Label x={150} y={430} center={false} size={52} color={RED} start={zeroAt} end={L3}>L can't be 0</Label>
      <Label x={150} y={500} center={false} size={52} color={RED} start={oneAt} end={L3}>L = 1 fails</Label>
      <Strike x={236} y={376} w={84} start={oneAt} end={L3} />
      <Strike x={142} y={376} w={84} start={zeroAt} end={L3} />
      <Strike x={140} y={232} w={430} start={wd(scene, 3, 'but')} end={L3} />
      {/* B */}
      <Label x={150} y={310} center={false} size={52} color={C.muted} start={wd(scene, 4, 'from')} end={L4}><span style={{ color: GRN, fontWeight: 900 }}>L</span> runs from 2 to 9</Label>
      <EqSplit x={150} y={410} end={L4} parts={[[T`9 - 2 =`, wd(scene, 4, 'nine')], [rc('7'), wd(scene, 4, 'two')]]} />
      <Strike x={140} y={232} w={330} start={wd(scene, 4, 'counting')} end={L4} />
      <EqSplit x={150} y={530} end={L4} parts={[[T`9 - 2 + 1 =`, wd(scene, 4, 'counting')], [T`8`, wd(scene, 4, 'eight')]]} lastColor={OK} />
      <Label x={880} y={540} center={false} size={52} color={OK} start={wd(scene, 4, 'both')} end={L4}>count both ends</Label>
      {/* A */}
      <Chip x={150} y={350} start={wd(scene, 5, 'one hundred sixty-two')} color={VIO} soft size={56}>162</Chip>
      <Label x={150} y={480} center={false} size={52} color={RED} start={wd(scene, 5, 'stopped')} end={L4 + 400}>stopped here</Label>
      <Strike x={140} y={232} w={330} start={wd(scene, 5, 'stopped')} />
      {roll.slice(1).map((n, i) => (
        <Chip key={n} x={150 + (i + 1) * 205} y={350} start={rs(i + 1)} color={i === 6 ? OK : VIO} soft size={56}>{n}</Chip>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Hop cx={700} y={330} scale={0.9} faces={['?', '?', '?', '?']} start={wd(scene, 0, 'four-digit')} fAt={wd(scene, 0, 'four-digit')} lAt={wd(scene, 0, 'ones')} arrowAt={wd(scene, 1, 'move')} hopAt={wd(scene, 1, 'front')} />
    <Chip x={400} y={640} center start={wd(scene, 0, 'four-digit')} color={VIO} soft size={56}>4-digit number</Chip>
    <Chip x={1060} y={640} center start={wd(scene, 0, "isn't")} color={GRN} soft size={56}>ones digit ≠ 0</Chip>
    <Chip x={1560} y={400} center radius={44} start={wd(scene, 1, 'seven over four')} color={AMB} size={88}><Tex tex={T`\times \dfrac{7}{4}`} size={88} color="#fff" /></Chip>
    <Chip x={1560} y={640} center start={wd(scene, 2, 'how')} color={GRN} size={64}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Hop cx={560} y={330} scale={0.8} faces={['?', '?', '?', '?']} fAt={0} lAt={0} hopAt={-100} />
    <Chip x={900} y={390} radius={40} start={0} color={AMB} size={72}><Tex tex={T`\times \dfrac{7}{4}`} size={72} color="#fff" /></Chip>
    <Label x={60} y={620} center={false} size={52} start={0} w={1250}>4-digit numbers, ones digit ≠ 0</Label>
    <Chip x={60} y={720} start={0} color={GRN} size={56}>How many?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 8);
  const end = lineEnd(scene, 9);
  const evens = ['two', 'four', 'six', 'eight'].map((w) => wd(scene, 7, w));
  const nums = ['1212', '2424', '3636', '4848'];
  const says = [wd(scene, 8, 'twelve', 1), wd(scene, 8, 'twenty-four', 1), wd(scene, 8, 'thirty-six', 1), wd(scene, 8, 'forty-eight', 1)];
  return (
    <>
      <Legend start={0} />
      <Win from={0} to={L4}>
        <EqSplit x={100} y={225} parts={[[T`\text{old} =`, wd(scene, 0, 'old')], [T`10${F_}`, wd(scene, 0, 'ten')], [T`+ ${L_}`, wd(scene, 0, 'plus')]]} />
        <EqSplit x={100} y={320} parts={[[T`\text{new} =`, wd(scene, 0, 'new')], [T`1000${L_}`, wd(scene, 0, 'one thousand')], [T`+ ${F_}`, wd(scene, 0, 'plus', 1)]]} />
        <Label x={1000} y={230} center={false} size={52} color={VIO} start={wd(scene, 0, 'three')}>F has 3 digits</Label>
        <EqSplit x={100} y={440} size={56} parts={[[T`4 \times \text{new}`, wd(scene, 1, 'four')], [T`= 7 \times \text{old}`, wd(scene, 1, 'seven')]]} />
        <EqSplit x={100} y={535} size={56} parts={[[T`4000${L_}`, wd(scene, 1, 'four thousand')], [T`+ 4${F_}`, wd(scene, 1, 'plus')], [T`= 70${F_}`, wd(scene, 1, 'seventy')], [T`+ 7${L_}`, wd(scene, 1, 'plus', 1)]]} />
        <EqSplit x={100} y={650} size={64} parts={[[T`3993${L_}`, wd(scene, 2, 'three thousand nine hundred ninety-three')], [T`= 66${F_}`, wd(scene, 2, 'sixty-six')]]} />
      </Win>
      <Win from={L4} to={L7}>
        <EqSplit x={100} y={225} size={64} parts={[[T`3993${L_} = 66${F_}`, L4]]} />
        <EqSplit x={100} y={350} size={64} parts={[[T`3993 = 33 \times 121`, wd(scene, 3, 'three thousand nine hundred ninety-three', 0, 0)]]} />
        <EqSplit x={100} y={450} size={64} parts={[[T`66 = 33 \times 2`, wd(scene, 4, 'sixty-six')]]} />
        <Chip x={800} y={590} start={wd(scene, 5, 'thirty-three')} color={AMB} size={60}>÷ 33</Chip>
        <EqSplit x={100} y={580} size={76} parts={[[T`121${L_}`, wd(scene, 5, 'one hundred twenty-one')], [T`= 2${F_}`, wd(scene, 5, 'two')]]} lastColor={OK} />
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={100} y={225} size={72} parts={[[T`${F_} =`, wd(scene, 6, 'f')], [T`\dfrac{121${L_}}{2}`, wd(scene, 6, 'one hundred twenty-one')]]} />
        <Label x={100} y={400} center={false} size={56} start={wd(scene, 6, 'whole')} color={VIO}>F is a whole number</Label>
        <Label x={1400} y={250} center={false} size={56} start={wd(scene, 7, 'odd')} color={MET} weight={900}>121 is odd</Label>
        <Label x={100} y={560} center={false} size={56} start={wd(scene, 7, 'even')} color={GRN}>L must be even:</Label>
        {['2', '4', '6', '8'].map((d, i) => (
          <Chip key={d} x={560 + i * 130} y={560} start={evens[i]} color={GRN} size={56}>{d}</Chip>
        ))}
      </Win>
      <Win from={L8} to={INF}>
        {nums.map((n, i) => (
          <Chip key={n} x={100 + i * 430} y={290} start={says[i]} color={VIO} soft size={84}>{n}</Chip>
        ))}
      </Win>
      <Chip x={960} y={640} center start={wd(scene, 9, 'four')} color={OK} size={100}>4 numbers</Chip>
      <Confetti x={960} y={700} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} start={wd(scene, 0, 'write')} end={L2} size={66} weight={900} w={1500}>Write the number by place value,</Label>
      <Label x={960} y={290} start={wd(scene, 0, 'before')} end={L2} size={66} weight={900} w={1500} color={GRN}>before and after the move</Label>
      <Hop cx={960} y={560} scale={0.8} faces={['', '', '']} start={wd(scene, 0, 'write')} end={L2} fAt={wd(scene, 0, 'number')} lAt={wd(scene, 0, 'number')} arrowAt={wd(scene, 0, 'place')} hopAt={wd(scene, 0, 'before')} />
      <Label x={960} y={190} start={wd(scene, 1, 'ratio')} end={L3} size={66} weight={900} w={1500}>The ratio becomes one rule</Label>
      <Label x={960} y={290} start={wd(scene, 1, 'linking')} end={L3} size={66} weight={900} w={1500} color={VIO}>linking the digits:</Label>
      <EqSplit x={960} y={450} center size={140} end={L3} parts={[[T`${F_} =`, wd(scene, 1, 'front')], [T`8${L_}`, wd(scene, 1, 'eight')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep those digits moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-equation': Equation,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 385 -> 538 digit hop and a "x 4/3 ?" badge. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (d: string, k: 'f' | 'l') => (
    <div key={d + k} style={{ width: 130, height: 150, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, background: k === 'l' ? GT : VT, color: k === 'l' ? GRN : VIO, border: `7px solid ${k === 'l' ? GRN : VIO}` }}>{d}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['A Third', <span key="u" style={{ color: VIO }}>Bigger?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
        <div style={{ display: 'flex', gap: 14 }}>{[tile('3', 'f'), tile('8', 'f'), tile('5', 'l')]}</div>
        <svg width={420} height={112} viewBox="0 0 420 112" style={{ marginTop: 4 }}>
          <path d="M 358 4 C 358 110 62 -4 62 76" fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
          <polygon points="36,70 88,70 62,108" fill={GRN} />
        </svg>
        <div style={{ display: 'flex', gap: 14 }}>{[tile('5', 'l'), tile('3', 'f'), tile('8', 'f')]}</div>
        <div style={{ marginTop: 34, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>
          <span>× 4/3 ?</span>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
