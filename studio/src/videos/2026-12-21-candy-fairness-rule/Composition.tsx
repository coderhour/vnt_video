import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-candy-fairness-rule';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = C.muted;
const CANDY = ['#f59f0a', '#ef4343', '#7b61ff', '#3c83f6', '#0cc281', '#ff7eb6'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the aligned WAV, words.json). */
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
/** Frames of a run of spoken words in order, optionally starting behind a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const BI = gc(T`\text{Bianca}`);

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Cross: React.FC<{ x: number; y: number; s?: number; start: number; end?: number }> = ({ x, y, s = 90, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={s} height={s} viewBox="0 0 90 90">
      <path d="M12 12 L78 78 M78 12 L12 78" stroke={RED} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

/** Bracket drawn next to a group: `down` = the legs point down (sits above the group), else up (sits below). */
const Bracket: React.FC<{ x0: number; x1: number; y: number; down?: boolean; color: string; start: number }> = ({ x0, x1, y, down = true, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = x1 - x0;
  return (
    <svg style={{ position: 'absolute', left: x0, top: y, opacity: ease(f, start, 10), overflow: 'visible' }} width={w} height={26}>
      <path d={down ? `M0 26 V4 H${w} V26` : `M0 0 V22 H${w} V0`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- candies and kid columns ----------
const Candy: React.FC<{ x: number; y: number; d: number; color: string; start: number }> = ({ x, y, d, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', transform: `scale(${Math.min(1.05, pop(f, start))})`, background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.75) 0, ${color} 42%)`, boxShadow: '0 3px 8px rgba(30,40,80,0.22)' }} />
  );
};
const Pile: React.FC<{ x: number; y: number; n?: number; cols?: number; d?: number; step?: number; start?: number; every?: number; same?: boolean; end?: number }> = ({
  x, y, n = 12, cols = 4, d = 70, step = 82, start = 0, every = 2, same = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => (
        <Candy key={i} x={x + (i % cols) * step} y={y + Math.floor(i / cols) * step} d={d} color={same ? CANDY[0] : CANDY[i % CANDY.length]} start={start + i * every} />
      ))}
    </div>
  );
};

type Kid = { n?: string | number; at?: number; color?: string; dots?: number; dotsAt?: number };
const KW = 190, KG = 22, KH = 230;
const kidX = (x: number, i: number) => x + i * (KW + KG);
const KidCols: React.FC<{ x: number; y: number; kids: Kid[]; labelsAt?: number; start?: number; end?: number; numSize?: number }> = ({ x, y, kids, labelsAt, start = -100, end = INF, numSize = 76 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const NAMES = ['Bianca', 'brother', 'sister'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {kids.map((k, i) => {
        const col = i === 0 ? GRN : VIO;
        const kat = k.at ?? -100;
        const d = 34;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: kidX(x, i), top: y, width: KW, height: KH, boxSizing: 'border-box', background: '#fff', border: `5px solid ${col}`, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }} />
            {k.n !== undefined && (
              <div style={{ position: 'absolute', left: kidX(x, i), top: y + 6, width: KW, textAlign: 'center', fontSize: numSize, fontWeight: 900, lineHeight: 1.15, color: k.color ?? C.ink, opacity: ease(f, kat, 8), transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, kat))})` }}>{k.n}</div>
            )}
            {Array.from({ length: k.dots ?? 0 }, (_, j) => (
              <Candy key={j} x={kidX(x, i) + (KW - (4 * (d + 6) - 6)) / 2 + (j % 4) * (d + 6)} y={y + 100 + Math.floor(j / 4) * (d + 6)} d={d} color={CANDY[j % CANDY.length]} start={(k.dotsAt ?? kat) + j * 2} />
            ))}
            {labelsAt !== undefined && (
              <div style={{ position: 'absolute', left: kidX(x, i), top: y + KH + 10, width: KW, textAlign: 'center', fontSize: 48, fontWeight: 800, color: col, opacity: ease(f, labelsAt, 10) }}>{NAMES[i]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three kids share 12 identical candies.')} {mk(m2, 'No kid gets more than the other two kids together.')} {mk(m3, 'A kid may get none.')} {mk(m4, 'In how many ways can the candies be shared?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number }> = ({ x = 60, y = 200, w, sz, m = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Three kids share {mk(m, '11')} identical candies. No kid gets more than the other two kids together. A kid may get none. How many ways?
    </div>
  );
};
const CHOICES = ['7', '19', '28', '49', '91'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number; pad?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 22, pad = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `6px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- bar chart (solution 2) ----------
const BX0 = 190, BSLOT = 125, BBASE = 670, BUNIT = 32, BW = 90;
const Bars: React.FC<{ rise: number[]; lab: number[]; red?: number[]; start?: number; title?: boolean }> = ({ rise, lab, red = [], start = 0, title = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: BX0 - 20, top: BBASE, width: 12 * BSLOT + BW + 40, height: 6, borderRadius: 3, background: MUT }} />
      {Array.from({ length: 13 }, (_, i) => {
        const v = 13 - i;
        const h = BUNIT * v * ease(f, rise[i], 16);
        const isRed = f >= (red[i] ?? INF);
        const col = isRed ? RED : GRN;
        const left = BX0 + i * BSLOT;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: BBASE - h, width: BW, height: h, borderRadius: '10px 10px 0 0', background: col }} />
            {f >= lab[i] && (
              <div style={{ position: 'absolute', left: left - 10, top: BBASE - BUNIT * v - 58, width: BW + 20, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, lab[i], 8), transform: `scale(${Math.min(1.1, pop(f, lab[i]))})` }}>{v}</div>
            )}
            <div style={{ position: 'absolute', left: left - 10, top: BBASE + 10, width: BW + 20, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>{i}</div>
          </div>
        );
      })}
      {title && <div style={{ position: 'absolute', left: BX0 + 6 * BSLOT + BW / 2, top: BBASE + 76, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: MUT, whiteSpace: 'nowrap' }}>Bianca's share</div>}
    </div>
  );
};
const NO_LAB = Array.from({ length: 13 }, () => INF);

// ---------- intro art (also fades out at the start of "question") ----------
const Art: React.FC<{ num: number; pill: number; q: number; fade?: boolean }> = ({ num, pill, q, fade = false }) => {
  const f = useCurrentFrame();
  const o = fade ? 1 - ease(f, 0, 18) : 1;
  const pulse = f >= q ? 1 + 0.1 * Math.sin((f - q) / 4) : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - o) * -30}px)` }}>
      <Pile x={802} y={150} d={70} step={82} start={fade ? -100 : 0} />
      <Label x={1240} y={170} center={false} size={72} weight={900} start={num}>12 candies</Label>
      <Chip x={1240} y={290} start={pill} color={VIO} soft size={56}>One fair rule</Chip>
      <div style={{ position: 'absolute', left: 1290, top: 400, width: 130, height: 130, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, opacity: ease(f, q, 8), transform: `scale(${pulse * Math.min(1, pop(f, q))})`, boxShadow: '0 8px 24px rgba(123,97,255,0.35)' }}>?</div>
      <KidCols x={643} y={470} kids={[{}, {}, {}]} labelsAt={fade ? -100 : 4} />
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => <Art num={wf(scene, 0, 'twelve')} pill={wf(scene, 0, 'one')} q={wf(scene, 0, 'write')} />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 4, 'seven nineteen twenty-eight forty-nine ninety-one');
  return (
    <>
      <Art num={-100} pill={-100} q={-100} fade />
      <QCard y={150} w={1800} sz={52} m1={wf(scene, 1, 'three kids')} m2={wf(scene, 2, 'no kid')} m3={wf(scene, 2, 'a kid may')} m4={wf(scene, 3, 'in how many ways')} />
      <ChoiceRow x={120} y={440} size={64} pulses={pulses} start={4} />
      <Pile x={504} y={620} n={12} cols={12} d={56} step={76} start={wf(scene, 1, 'twelve')} every={2} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = sq(scene, 1, 'five four three');
  const b = sq(scene, 1, 'three four five', 'same way as');
  const L2 = at(scene, 1);
  const x1 = 250, x2 = 1060;
  return (
    <>
      <QCard w={1800} sz={48} y={135} />
      <ChoiceRow x={60} y={395} size={48} start={0} />
      <Win from={0} to={L2}>
        <Pile x={200} y={520} n={12} cols={6} d={70} step={90} same start={wf(scene, 0, 'alike')} every={2} />
        <Chip x={880} y={600} start={wf(scene, 0, 'how many')} color={VIO} soft size={56}>only HOW MANY matters</Chip>
      </Win>
      <KidCols x={x1} y={515} kids={[{ n: 5, at: a[0] }, { n: 4, at: a[1] }, { n: 3, at: a[2] }]} labelsAt={L2 + 4} start={L2} />
      <Label x={940} y={585} start={wf(scene, 1, 'not')} size={110} weight={900} color={RED}>≠</Label>
      <KidCols x={x2} y={515} kids={[{ n: 3, at: b[0] }, { n: 4, at: b[1] }, { n: 5, at: b[2] }]} labelsAt={L2 + 4} start={L2} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={135} />
    <ChoiceRow x={60} y={460} size={48} start={0} pad={20} gap={16} />
    <Pile x={96} y={620} n={12} cols={12} d={56} step={76} same start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const X = 100, Y = 250;
  const cx = (i: number) => kidX(X, i) + KW / 2;
  const six = wf(scene, 2, 'six');
  return (
    <>
      <KidCols x={X} y={Y} kids={[{ n: '?', color: GRN, at: 4 }, {}, {}]} labelsAt={4} start={0} />
      <Bracket x0={kidX(X, 1)} x1={kidX(X, 2) + KW} y={Y - 36} color={VIO} start={wf(scene, 0, 'brother')} />
      <Label x={(cx(1) + cx(2)) / 2} y={Y - 106} start={wf(scene, 0, 'twelve minus')} size={56} color={VIO} weight={900}>12 − Bianca</Label>
      {/* L2 */}
      <EqSplit x={860} y={170} parts={[[BI, wf(scene, 1, "bianca's")], [T`\le`, wf(scene, 1, 'at')], [T`12`, wf(scene, 1, 'twelve')], [T`-`, wf(scene, 1, 'minus')], [BI, wf(scene, 1, "bianca's", 0, 0, 1)]]} />
      {/* L3 */}
      <EqSplit x={860} y={290} parts={[[T`2 \times`, wf(scene, 2, 'twice')], [BI, wf(scene, 2, 'share')], [T`\le`, wf(scene, 2, 'at')], [T`12`, wf(scene, 2, 'twelve')]]} />
      <Card x={830} y={395} w={470} h={110} start={wf(scene, 2, 'bianca')} color={GRN} />
      <EqSplit x={870} y={415} parts={[[BI, wf(scene, 2, 'bianca')], [T`\le`, wf(scene, 2, 'at', 0, 0, 1)], [T`6`, six]]} />
      <Chip x={cx(0)} y={Y + KH + 80} center start={six} color={GRN} soft size={52}>≤ 6</Chip>
      {/* L4 */}
      <Chip x={cx(1)} y={Y + KH + 80} center start={wf(scene, 3, 'brother')} color={VIO} soft size={52}>≤ 6</Chip>
      <Chip x={cx(2)} y={Y + KH + 80} center start={wf(scene, 3, 'sister')} color={VIO} soft size={52}>≤ 6</Chip>
      <Chip x={1100} y={650} center start={wf(scene, 3, 'nobody')} color={GRN} size={64}>Nobody gets more than 6</Chip>
    </>
  );
};

// ---------- solution 1: the case table ----------
const TX = 100, TY = 150, RH = 84;
const CW = [300, 460, 150];
const colX = (c: number) => TX + CW.slice(0, c).reduce((a, b) => a + b, 0);
const rowY = (k: number) => TY + 80 + k * RH;
const Cell: React.FC<{ c: number; k: number; start: number; color?: string; weight?: number; children: React.ReactNode }> = ({ c, k, start, color = C.ink, weight = 900, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: colX(c), top: rowY(k) + 6, width: CW[c], textAlign: 'center', fontSize: 56, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - p) * 12}px) scale(${0.85 + 0.15 * Math.min(1, pop(f, start))})` }}>{children}</div>
  );
};
const RowBg: React.FC<{ k: number; start: number; end?: number }> = ({ k, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: TX, top: rowY(k), width: CW[0] + CW[1] + CW[2], height: RH - 8, borderRadius: 18, background: '#fff', boxShadow: '0 3px 12px rgba(30,40,80,0.07)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const r0c2 = wf(scene, 1, 'six and six');
  const sumX = 1040;
  const t7 = sq(scene, 6, 'one two three seven');
  const all = wf(scene, 6, 'all the way');
  const rise = f >= L(6) ? ease(f, L(6), 10) : 0;
  const hdr = ease(f, 4, 10);
  return (
    <>
      {/* L1: header */}
      <div style={{ position: 'absolute', left: TX, top: TY, opacity: hdr, display: 'flex' }}>
        {['Bianca gets', 'brother, sister', 'ways'].map((t, c) => (
          <div key={c} style={{ width: CW[c], textAlign: 'center', fontSize: 48, fontWeight: 800, color: c === 0 ? GRN : c === 1 ? VIO : OK, borderBottom: `5px solid ${C.line}`, paddingBottom: 6 }}>{t}</div>
        ))}
      </div>
      {/* row 0 */}
      <RowBg k={0} start={wf(scene, 1, 'zero')} />
      <Cell c={0} k={0} start={wf(scene, 1, 'zero')} color={GRN}>0</Cell>
      <EqSplit x={colX(1) + 130} y={rowY(0) + 2} size={56} parts={[[T`6,`, r0c2], [T`6`, r0c2 + 11]]} />
      <Cell c={2} k={0} start={wf(scene, 1, 'one way')} color={OK}>1</Cell>
      {/* row 1 */}
      <RowBg k={1} start={wf(scene, 2, 'one')} />
      <Cell c={0} k={1} start={wf(scene, 2, 'one')} color={GRN}>1</Cell>
      <EqSplit x={colX(1) + 34} y={rowY(1) + 2} size={56} parts={[[T`6, 5`, wf(scene, 2, 'six and five')], [T`\cdot\ 5, 6`, wf(scene, 2, 'or five and six')]]} />
      <Cell c={2} k={1} start={wf(scene, 2, 'two ways')} color={OK}>2</Cell>
      {/* row 2 */}
      <RowBg k={2} start={wf(scene, 3, 'two')} />
      <Cell c={0} k={2} start={wf(scene, 3, 'two')} color={GRN}>2</Cell>
      <EqSplit x={colX(1) - 6} y={rowY(2) + 2} size={56} parts={[[T`6, 4`, wf(scene, 3, 'six and four')], [T`\cdot\ 5, 5`, wf(scene, 3, 'five and five')], [T`\cdot\ 4, 6`, wf(scene, 3, 'four and six')]]} />
      <Cell c={2} k={2} start={wf(scene, 3, 'three ways')} color={OK}>3</Cell>
      {/* L5: pattern strip, +1 arrows, the dots row */}
      <Label x={1180} y={150} center={false} size={48} color={MUT} start={wf(scene, 4, 'extra')}>brother's smallest share</Label>
      {[6, 5, 4].map((v, i) => {
        const s = [wf(scene, 4, 'extra'), wf(scene, 4, 'bianca'), wf(scene, 4, 'lowers')][i];
        return (
          <div key={v}>
            {i > 0 && <Label x={1180 + i * 150 - 22} y={214} start={s} size={80} color={MUT} center>→</Label>}
            <Chip x={1180 + i * 150} y={228} start={s} color={VIO} size={56}>{v}</Chip>
          </div>
        );
      })}
      <Label x={1130} y={rowY(1) + 12} center={false} size={48} color={MUT} start={wf(scene, 2, 'eleven')} end={L(6)}>11 left</Label>
      <Label x={1130} y={rowY(2) + 12} center={false} size={48} color={MUT} start={wf(scene, 3, 'ten')} end={L(6)}>10 left</Label>
      <Label x={1034} y={rowY(1) - 24} center={false} size={52} color={OK} weight={900} start={wf(scene, 4, 'one more way')}>+1</Label>
      <Label x={1034} y={rowY(2) - 24} center={false} size={52} color={OK} weight={900} start={wf(scene, 4, 'one more way', 1, 4)}>+1</Label>
      <Label x={TX + CW[0] + CW[1] / 2} y={rowY(4) - 6} start={wf(scene, 4, 'way')} end={L(6)} size={72} color={MUT}>⋮</Label>
      {/* row 6 */}
      <RowBg k={6} start={wf(scene, 5, 'six')} />
      <Cell c={0} k={6} start={wf(scene, 5, 'six')} color={GRN}>6</Cell>
      <EqSplit x={colX(1) + 12} y={rowY(6) + 2} size={56} parts={[[T`\text{brother}`, wf(scene, 5, 'brother')], [T`0`, wf(scene, 5, 'zero')], [T`\text{to}`, wf(scene, 5, 'to')], [T`6`, wf(scene, 5, 'six', 0, 0, 2)]]} />
      <Cell c={2} k={6} start={wf(scene, 5, 'seven')} color={OK}>7</Cell>
      {/* L7: the dots row expands, the ways column becomes the sum */}
      {[3, 4, 5].map((b, i) => {
        const s = all + i * 6;
        return (
          <div key={b}>
            <RowBg k={b} start={s} />
            <Cell c={0} k={b} start={s} color={GRN}>{b}</Cell>
            <Cell c={1} k={b} start={s} color={MUT}><Tex tex={T`\cdots`} size={56} color={MUT} /></Cell>
            <Cell c={2} k={b} start={s + 2} color={OK}>{b + 1}</Cell>
          </div>
        );
      })}
      <EqSplit x={sumX} y={500} size={64} parts={[[T`1`, t7[0]], [T`+ 2`, t7[1]], [T`+ 3`, t7[2]], [T`+ 4`, all], [T`+ 5`, all + 6], [T`+ 6`, all + 12], [T`+ 7`, t7[3]]]} />
      {/* L8 */}
      <EqSplit x={sumX} y={600} size={110} parts={[[T`= 28`, wf(scene, 7, 'twenty-eight')]]} lastColor={OK} />
      <ChoiceRow x={1020} y={760} size={48} start={wf(scene, 7, 'twenty-eight')} greenAt={wf(scene, 7, 'choice')} pad={20} gap={14} />
      <Chime start={lineEnd(scene, 7)} />
      {/* ways column highlight on L7 */}
      <div style={{ position: 'absolute', left: colX(2) + 6, top: rowY(0) - 4, width: CW[2] - 12, height: 7 * RH, borderRadius: 20, border: `5px solid ${OK}`, background: 'rgba(33,196,93,0.08)', opacity: rise }} />
    </>
  );
};

// ---------- solution 2: every split ----------
const RISE0 = Array.from({ length: 13 }, () => -100);
const All: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const th = wf(scene, 1, 'thirteen');
  const l3 = [wf(scene, 2, 'twelve', 0, 0, 0), wf(scene, 2, 'eleven')];
  const sweep = wf(scene, 2, 'down');
  const last = wf(scene, 2, 'one', 0, 0, 1);
  const rise = Array.from({ length: 13 }, (_, i) => (i === 0 ? th : i === 1 ? l3[0] : i === 2 ? l3[1] : sweep + (i - 3) * ((last - 14 - sweep) / 9)));
  const lab = NO_LAB.map((_, i) => (i === 0 ? th : i === 1 ? l3[0] : i === 2 ? l3[1] : i === 12 ? last : INF));
  return (
    <>
      <Bars rise={rise} lab={lab} title />
      <Label x={100} y={140} center={false} size={52} weight={900} start={4} end={L4}>every split, no rule</Label>
      <Label x={820} y={140} center={false} size={52} color={VIO} weight={800} start={wf(scene, 1, 'zero to twelve')} end={at(scene, 2)}>brother takes 0 to 12</Label>
      <EqSplit x={960} y={130} center size={64} parts={[[T`13`, wf(scene, 3, 'thirteen')], [T`+ 12`, wf(scene, 3, 'twelve')], [T`+ \cdots +`, wf(scene, 3, 'all the way')], [T`1`, wf(scene, 3, 'one')], [T`= 91`, wf(scene, 3, 'ninety-one')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 2: take away the greedy ones ----------
const Greedy: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const red = NO_LAB.map((_, i) => (i >= 7 ? wf(scene, 0, 'seven') + (i - 7) * 4 : INF));
  const cnt = sq(scene, 1, 'six five four three two one');
  const lab = NO_LAB.map((_, i) => (i < 3 ? -100 : i >= 7 ? cnt[i - 7] : INF));
  const X = 150, Y = 190;
  const cx = (i: number) => kidX(X, i) + KW / 2;
  const t3 = [L(2) + 4, wf(scene, 2, 'brother'), wf(scene, 2, 'sister')];
  return (
    <>
      <Win from={0} to={L(2)}>
        <Bars rise={RISE0} lab={lab} red={red} />
        <Bracket x0={BX0 + 7 * BSLOT} x1={BX0 + 12 * BSLOT + BW} y={BBASE + 72} down={false} color={RED} start={wf(scene, 0, 'or more')} />
        <Label x={BX0 + 7 * BSLOT + (5 * BSLOT + BW) / 2} y={BBASE + 98} size={48} color={RED} start={wf(scene, 0, 'or more')}>Bianca ≥ 7</Label>
        <EqSplit x={960} y={130} center size={60} parts={[[rc('6'), cnt[0]], [rc('+ 5'), cnt[1]], [rc('+ 4'), cnt[2]], [rc('+ 3'), cnt[3]], [rc('+ 2'), cnt[4]], [rc('+ 1'), cnt[5]], [rc('= 21'), wf(scene, 1, 'twenty-one')]]} />
      </Win>
      {/* L3: three kids, 21 each */}
      <KidCols x={X} y={Y} kids={[{ n: '≥ 7', color: RED, at: L(2) }, { n: '≥ 7', color: RED, at: wf(scene, 2, 'brother') }, { n: '≥ 7', color: RED, at: wf(scene, 2, 'sister') }]} labelsAt={L(2) + 4} start={L(2)} />
      {[0, 1, 2].map((i) => <Chip key={i} x={cx(i)} y={Y + KH + 80} center start={t3[i]} color={RED} size={56}>21</Chip>)}
      <EqSplit x={900} y={200} size={90} end={L(4)} parts={[[T`3 \times 21`, wf(scene, 2, 'three')], [rc('= 63'), wf(scene, 2, 'sixty-three')]]} />
      {/* L4 */}
      <EqSplit x={900} y={390} size={84} end={L(5)} parts={[[T`7 + 7`, wf(scene, 3, 'seven')], [T`= 14`, wf(scene, 3, 'fourteen')], [T`> 12`, wf(scene, 3, 'more than twelve')]]} />
      <Cross x={1650} y={385} start={wf(scene, 3, 'no')} end={L(5)} />
      <Label x={900} y={510} center={false} size={52} color={RED} start={wf(scene, 3, 'no')} end={L(5)}>two greedy kids? impossible</Label>
      {/* L5-L6 */}
      <EqSplit x={900} y={200} size={90} parts={[[T`91 - 63`, wf(scene, 4, 'ninety-one')], [T`= 28`, L(5)]]} lastColor={OK} end={INF} />
      <Chip x={900} y={360} start={wf(scene, 5, 'again')} color={OK} size={64}>C ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
      {/* L7 */}
      <Chip x={960} y={700} center start={wf(scene, 6, 'when the')} color={VIO} soft size={52}>pick it when the bad cases are easier to count</Chip>
    </>
  );
};

// ---------- traps ----------
const SETS = ['6, 6, 0', '6, 5, 1', '6, 4, 2', '6, 3, 3', '5, 5, 2', '5, 4, 3', '4, 4, 4'];
const ORDERS = ['6, 5, 1', '6, 1, 5', '5, 6, 1', '5, 1, 6', '1, 6, 5', '1, 5, 6'];
const SetChip: React.FC<{ x: number; y: number; start: number; hot?: number; amber?: boolean; children: string }> = ({ x, y, start, hot = INF, amber = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = f >= hot || amber;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.05, pop(f, start))})`, opacity: ease(f, start, 6), fontSize: 48, fontWeight: 800, padding: '4px 18px', borderRadius: 16, border: `4px solid ${h ? AMB : VIO}`, background: h ? 'rgba(245,159,10,0.14)' : '#fff', color: C.ink }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 130, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${RED}`, background: '#fff', textAlign: 'center', lineHeight: '100px', fontSize: 64, fontWeight: 900, transform: `scale(${Math.min(1.05, pop(f, start))})` }}>{children}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const ex = 60, ey = 130, dx = 980, ay = 495, bx = 1260;
  const ses = L(3) + wf(scene, 3, 'sets') - L(3);
  const six5one = wf(scene, 4, 'six five one');
  const orders = wf(scene, 4, 'six different orders');
  return (
    <>
      {/* L1: E */}
      <Card x={ex} y={ey} w={900} h={340} start={L(0)} />
      <Chip x={ex + 30} y={ey + 24} start={wf(scene, 0, 'ninety-one')} color={RED} size={56}>E · 91</Chip>
      <Label x={ex + 30} y={ey + 130} center={false} size={56} color={RED} start={wf(scene, 0, 'ignores')}>no rule</Label>
      <Box x={ex + 30} y={ey + 205} start={wf(scene, 0, 'twelve')}>12</Box>
      <Box x={ex + 180} y={ey + 205} start={wf(scene, 0, 'zero')}>0</Box>
      <Box x={ex + 330} y={ey + 205} start={wf(scene, 0, 'zero', 0, 0, 1)}>0</Box>
      <Cross x={ex + 510} y={ey + 195} s={110} start={wf(scene, 0, 'zero', 0, 10, 1)} />
      {/* L2-L3: D */}
      <Card x={dx} y={ey} w={880} h={340} start={L(1)} />
      <Chip x={dx + 30} y={ey + 24} start={wf(scene, 1, 'forty-nine')} color={RED} size={56}>D · 49</Chip>
      <Label x={dx + 260} y={ey + 34} center={false} size={52} color={RED} start={wf(scene, 1, 'only')}>only 2 of 3 kids</Label>
      <EqSplit x={dx + 30} y={ey + 166} size={60} parts={[[T`91`, wf(scene, 2, 'ninety-one')], [T`-`, wf(scene, 2, 'minus')], [T`2`, wf(scene, 2, 'two')], [T`\times`, wf(scene, 2, 'times')], [T`21`, wf(scene, 2, 'twenty-one')], [rc('= 49'), wf(scene, 2, 'forty-nine')]]} />
      <Chip x={dx + 30} y={ey + 245} start={wf(scene, 2, "bianca's")} color={RED} soft size={48}>Bianca's 21</Chip>
      <Label x={dx + 400} y={ey + 250} center={false} size={52} color={RED} start={wf(scene, 2, 'never')}>never removed</Label>
      {/* L4-L5: A */}
      <Card x={ex} y={ay} w={1180} h={355} start={L(3)} />
      <Chip x={ex + 30} y={ay + 24} start={wf(scene, 3, 'seven')} color={RED} size={56}>A · 7</Chip>
      {SETS.map((s, i) => (
        <SetChip key={s} x={ex + 280 + (i % 4) * 220} y={ay + 16 + Math.floor(i / 4) * 82} start={ses + i * 3} hot={i === 1 ? wf(scene, 3, 'six five one') : INF}>{s}</SetChip>
      ))}
      <Label x={ex + 30} y={ay + 240} center={false} size={52} color={RED} start={orders}>6 orders</Label>
      {ORDERS.map((s, i) => (
        <SetChip key={s} x={ex + 280 + (i % 3) * 220} y={ay + 184 + Math.floor(i / 3) * 82} start={six5one + (i === 0 ? 0 : 0) + (i > 0 ? orders - six5one + i * 5 : 0)} amber={i === 0}>{s}</SetChip>
      ))}
      {/* L6: B */}
      <Card x={bx} y={ay} w={600} h={355} start={L(5)} />
      <Chip x={bx + 30} y={ay + 24} start={wf(scene, 5, 'nineteen')} color={RED} size={56}>B · 19</Chip>
      <Label x={bx + 30} y={ay + 140} center={false} size={56} color={RED} start={wf(scene, 5, 'sets')}>sets only</Label>
      <Label x={bx + 30} y={ay + 220} center={false} size={56} color={RED} start={wf(scene, 5, 'forgot')}>no fair rule</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={56} y={170} m={wf(scene, 0, 'eleven')} />
    <Pile x={504} y={560} n={11} cols={11} d={60} step={80} start={wf(scene, 0, 'eleven')} every={2} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} />
    <Pile x={76} y={600} n={11} cols={11} d={56} step={76} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const x = 1000;
  const sums = sq(scene, 3, 'zero one two three four five');
  const rows = sq(scene, 2, 'two three four five', 'then');
  return (
    <>
      {/* L1 */}
      <EqSplit x={x} y={170} size={64} parts={[[T`2 \times`, wf(scene, 0, 'twice')], [T`\text{share}`, wf(scene, 0, 'share')], [T`\le`, wf(scene, 0, 'at')], [T`11`, wf(scene, 0, 'eleven')]]} />
      <Label x={x} y={265} center={false} size={52} color={MUT} start={wf(scene, 0, 'whole')}>in whole candies</Label>
      <EqSplit x={x} y={345} size={64} parts={[[T`\text{share}`, wf(scene, 0, 'kid')], [T`\le`, wf(scene, 0, 'at', 0, 0, 1)], [gc('5'), wf(scene, 0, 'five')]]} />
      {/* table */}
      <div style={{ position: 'absolute', left: TX, top: TY, display: 'flex', opacity: 1 }}>
        <TblHead start={L(1) + 2} />
      </div>
      <VRow k={0} c1={['0', wf(scene, 1, 'zero')]} c2={[[T`\text{can't reach}`, wf(scene, 1, 'reach')], [T`11`, wf(scene, 1, 'eleven')]]} c3={['0', wf(scene, 1, 'zero ways')]} />
      <VRow k={1} c1={['1', wf(scene, 2, 'one')]} c2={[[T`5,`, wf(scene, 2, 'five and five')], [T`5`, wf(scene, 2, 'five and five', 2)]]} c3={['1', wf(scene, 2, 'one way')]} />
      {[2, 3, 4, 5].map((v, i) => <VRow key={v} k={v} c1={[String(v), rows[i]]} c2={[]} c3={[String(v), rows[i]]} />)}
      {/* L4-L5 */}
      <EqSplit x={x} y={500} size={64} parts={[[T`0`, sums[0]], [T`+ 1`, sums[1]], [T`+ 2`, sums[2]], [T`+ 3`, sums[3]], [T`+ 4`, sums[4]], [T`+ 5`, sums[5]]]} />
      <EqSplit x={x} y={610} size={120} parts={[[T`= 15`, L(4)]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
const VW = [190, 460, 150];
const vcolX = (c: number) => TX + VW.slice(0, c).reduce((a, b) => a + b, 0);
const TblHead: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', opacity: ease(f, start, 10) }}>
      {['share', 'others', 'ways'].map((t, c) => (
        <div key={c} style={{ width: VW[c], textAlign: 'center', fontSize: 48, fontWeight: 800, color: c === 0 ? GRN : c === 1 ? VIO : OK, borderBottom: `5px solid ${C.line}`, paddingBottom: 6 }}>{t}</div>
      ))}
    </div>
  );
};
const VRow: React.FC<{ k: number; c1: [string, number]; c2: [string, number][]; c3: [string, number] }> = ({ k, c1, c2, c3 }) => {
  const f = useCurrentFrame();
  const y = TY + 80 + k * 80;
  const cell = (c: number, s: number, color: string, t: string) => (
    f >= s ? <div style={{ position: 'absolute', left: vcolX(c), top: y + 4, width: VW[c], textAlign: 'center', fontSize: 56, fontWeight: 900, color, opacity: ease(f, s, 8), transform: `scale(${0.85 + 0.15 * Math.min(1, pop(f, s))})` }}>{t}</div> : null
  );
  return (
    <>
      {f >= c1[1] && <div style={{ position: 'absolute', left: TX, top: y, width: VW[0] + VW[1] + VW[2], height: 72, borderRadius: 18, background: '#fff', boxShadow: '0 3px 12px rgba(30,40,80,0.07)', opacity: ease(f, c1[1], 8) }} />}
      {cell(0, c1[1], GRN, c1[0])}
      {c2.length > 0 && <EqSplit x={vcolX(1) + (c2.length === 2 && c2[0][0].startsWith('\\text') ? 24 : 150)} y={y + 4} size={56} parts={c2.map(([t, s]) => [t, s] as Part)} />}
      {cell(2, c3[1], OK, c3[0])}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'no more');
  const arrow = wf(scene, 0, 'means');
  const b = wf(scene, 0, 'no more', 0, 0, 1);
  const p1 = wf(scene, 1, 'count');
  const p2 = wf(scene, 1, 'take');
  return (
    <>
      <Chip x={960} y={170} center start={a} color={VIO} soft size={60}>no more than the other two together</Chip>
      <Label x={960} y={290} start={arrow} size={90} weight={900} color={MUT}>↓</Label>
      <Chip x={960} y={420} center start={b} color={GRN} size={64}>no more than half the candies</Chip>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center', gap: 36, opacity: 1 }}>
        {[[p1, "count by one kid's share"], [p2, 'take away the greedy cases']].map(([s, t], i) => (
          <div key={i} style={{ whiteSpace: 'nowrap', opacity: ease(f, s as number, 8), transform: `scale(${Math.min(1.05, pop(f, s as number))})`, background: '#fff', border: `4px solid ${i === 0 ? GRN : RED}`, color: i === 0 ? GRN : RED, borderRadius: 999, padding: '6px 26px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{t}</div>
        ))}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-count': Count,
  'sol2-all': All,
  'sol2-greedy': Greedy,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the pile of 12 over three kid columns with "?". No answer, no 6, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nobody', <span key="u" style={{ color: RED }}>Hogs It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Pile x={178} y={10} d={64} step={76} start={-100} />
      <KidCols x={23} y={290} kids={[{ n: '?', color: GRN }, { n: '?', color: VIO }, { n: '?', color: VIO }]} numSize={130} />
    </div>
  </ThumbFrame>
);
