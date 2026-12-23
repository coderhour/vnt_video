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

export const SLUG = '2026-12-21-gcf-plus-lcm-fifty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NEG = -999; // "already there" (static redraws of a table in the next scene)
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Hyphenated words ("forty-nine") count as two tokens on the same frame. */
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([t, f]) => t.split('-').filter(Boolean).map((p) => [p, f] as [string, number]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const w = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frames of a run of spoken words in order, starting behind the phrase `after`. */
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
  return toks(words).map((x) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== x) k++;
    if (k >= ws.length) throw new Error(`word "${x}" not found in line ${i} of ${s.id}`);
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Text that is invisible (but keeps its width) until `at`. */
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 6) }}>{children}</span>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A table cell / small text: fades in at `start`, optional strike at `strike`, colour change at `colorAt`, dim at `dim`. */
const Cell: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; color2?: string; colorAt?: number; size?: number; strike?: number; dim?: number; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color = C.ink, color2, colorAt = INF, size = 52, strike, dim = INF, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.2, color: f >= colorAt && color2 ? color2 : color,
      opacity: p * (1 - 0.6 * ease(f, dim, 10)) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - p) * 12}px)` }}>
      <span style={{ position: 'relative', display: 'inline-block', borderBottom: dashed ? `4px dashed ${color}` : undefined }}>
        {children}
        {strike !== undefined && <span style={{ position: 'absolute', left: -6, top: '54%', height: 8, width: `calc(${sp * 100}% + 12px)`, borderRadius: 4, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
      </span>
    </div>
  );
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round count marker. */
const Dot: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 76, height: 76, borderRadius: '50%', background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{children}</div>;
};

// ---------- Lydia's whiteboard ----------
type BT = { gcf: number; plus: number; lcm: number; eq: number; n: number; cards: number; wig: number; lab: number };
const BT0: BT = { gcf: NEG, plus: NEG, lcm: NEG, eq: NEG, n: NEG, cards: NEG, wig: INF, lab: NEG };
const Board: React.FC<{ x: number; y: number; scale?: number; n: number; t?: BT; sticky?: number; labels?: boolean; start?: number }> = ({ x, y, scale = 1, n, t = BT0, sticky = 0, labels = false, start = 0 }) => {
  const f = useCurrentFrame();
  const wig = f >= t.wig && f < t.wig + 90 ? Math.sin((f - t.wig) / 3.2) * 5 * (1 - ease(f, t.wig + 60, 30)) : 0;
  const part = (s: number, children: React.ReactNode, color: string) => (
    <span style={{ color, opacity: ease(f, s, 8), display: 'inline-block', transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{children}</span>
  );
  const card = (i: number) => (
    <div style={{ width: 190, height: 210, boxSizing: 'border-box', borderRadius: 24, background: 'rgba(123,97,255,0.14)', border: `7px solid ${VIO}`, color: VIO, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${i ? -wig : wig}deg)`, position: 'relative' }}>
      ?
      {labels && <span style={{ position: 'absolute', top: 214, fontSize: 64, fontStyle: 'italic', opacity: ease(f, t.lab, 10) }}>{i ? 'b' : 'a'}</span>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1100, height: 520, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: '10px solid #cfd4e2', borderRadius: 34, boxShadow: '0 10px 40px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 48, display: 'flex', justifyContent: 'center', gap: 34, fontSize: 120, fontWeight: 900, transform: 'rotate(-1deg)', whiteSpace: 'nowrap' }}>
        {part(t.gcf, 'GCF', GRN)}{part(t.plus, '+', C.ink)}{part(t.lcm, 'LCM', BLU)}{part(t.eq, '=', C.ink)}{part(t.n, String(n), C.ink)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: labels ? 212 : 240, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, opacity: ease(f, t.cards, 10), transform: `translateY(${(1 - ease(f, t.cards, 12)) * 20}px)` }}>
        {card(0)}
        <span style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>&lt;</span>
        {card(1)}
      </div>
      {sticky > 0 && (
        <div style={{ position: 'absolute', left: -30, top: -76, background: '#ffe98a', padding: '10px 30px', fontSize: 56, fontWeight: 900, borderRadius: 8, transform: 'rotate(-5deg)', boxShadow: '0 8px 20px rgba(30,40,80,0.18)', opacity: sticky * ease(f, start, 10) }}>Lydia's clue</div>
      )}
    </div>
  );
};

// ---------- question card and the choice row ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many pairs of positive integers {mk(m1, <><V>a</V> &lt; <V>b</V></>)} have {mk(m2, 'greatest common factor plus least common multiple')} equal to {mk(m3, '50')}?
    </div>
  );
};
const CH = ['3', '4', '5', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', gap: 12, alignItems: 'baseline' }}>
            <span style={{ fontSize: 48, color: green || red ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const bt: BT = { gcf: w(scene, 0, 'gcf'), plus: w(scene, 0, 'plus'), lcm: w(scene, 0, 'lcm'), eq: w(scene, 0, 'equals'), n: w(scene, 0, 'fifty'), cards: w(scene, 0, 'how'), wig: w(scene, 0, 'how many pairs'), lab: NEG };
  return <Board x={410} y={230} n={50} t={bt} sticky={1} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 28);
  const pulses = [w(scene, 3, 'three'), w(scene, 3, 'four'), w(scene, 3, 'five'), w(scene, 3, 'six'), w(scene, 3, 'eight')];
  return (
    <>
      <Board x={410 + (1380 - 410) * k} y={230 + (160 - 230) * k} scale={1 - 0.55 * k} n={50} sticky={1 - k} />
      <QCard y={160} w={1290} sz={52} start={12} m1={w(scene, 1, 'different')} m2={w(scene, 2, 'greatest')} m3={w(scene, 2, 'fifty')} />
      <ChoiceRow x={60} y={460} size={60} pulses={pulses} start={12} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = (p: string, sk = 0) => w(scene, 1, p, sk);
  const card = (n: string, x: number, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 650, width: 110, height: 120, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: '6px solid #cfd4e2', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{n}</div>
  );
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={335} size={52} />
      <Chip x={60} y={450} start={w(scene, 0, 'gcf')} color={GRN} soft>GCF = biggest shared factor</Chip>
      <Chip x={60} y={540} start={w(scene, 0, 'lcm')} color={BLU} soft>LCM = first number on both times tables</Chip>
      {card('4', 60, l2('four'))}
      {card('6', 190, l2('six'))}
      <Cell x={350} y={668} start={l2('gcf')} color={GRN} size={56}>GCF 2</Cell>
      <Cell x={620} y={668} start={l2('lcm')} color={BLU} size={56}>LCM 12</Cell>
      <EqSplit x={960} y={665} size={68} parts={[[T`2 + 12 =`, l2("that's")], [T`14`, l2('fourteen')]]} />
      <Cell x={1420} y={668} start={l2('far')} color={MET} size={60}>≠ 50</Cell>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={420} size={52} />
    <Board x={60} y={560} scale={0.5} n={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={100} y={165} start={L(0, 'g', 0, 0, 0)} color={GRN} soft size={52}>g = GCF</Chip>
      <EqSplit x={100} y={265} parts={[[T`${vc('a')} =`, L(0, 'smaller')], [gc('g'), L(0, 'is g', 1)], [T`\cdot ${vc('x')}`, L(0, 'times x', 1)]]} />
      <EqSplit x={100} y={365} parts={[[T`${vc('b')} =`, L(0, 'bigger')], [gc('g'), L(0, 'is g', 1, 0, 1)], [T`\cdot ${vc('y')}`, L(0, 'times y', 1)]]} />
      <EqSplit x={100} y={475} parts={[[T`${vc('x')} < ${vc('y')}`, L(1, 'less than y', 2)]]} />
      <Chip x={340} y={475} start={L(1, 'share')} color={VIO} soft>no shared factor</Chip>
      <EqSplit x={100} y={590} parts={[[T`\mathrm{LCM} =`, L(2, 'lcm')], [gc('g'), L(2, 'is g', 1)], [T`\cdot ${vc('x')}`, L(2, 'times x', 1)], [T`\cdot ${vc('y')}`, L(2, 'times y', 1)]]} />
      <EqSplit x={100} y={705} end={L(3, 'times') + 1}
        parts={[[gc('g'), L(2, 'says g', 1)], [T`\cdot ${vc('xy')}`, L(2, 'times x y', 1)], [T`\;+\; ${gc('g')}`, L(2, 'plus')], [T`\;=`, L(2, 'equals')], [T`50`, L(2, 'fifty')]]} />
      <EqSplit x={100} y={705}
        parts={[[gc('g'), L(3, 'g', 0, 0, 1)], [ac('(') + vc('xy') + ac('+ 1)'), L(3, 'x y')], [T`\;=`, L(3, 'is fifty')], [T`50`, L(3, 'is fifty', 1)]]} />
      <Chip x={820} y={700} start={L(3, 'go')} color={GRN} soft size={52}>g goes into <Late at={L(3, 'into fifty', 1)}>50</Late></Chip>
    </>
  );
};

// ---------- the g-ladder (sol1) ----------
const GX = 100, XX = 250, FX = 400, AX = 980;
const LTOP = 300, LP = 88, LHEAD = 228;
const ry = (i: number) => LTOP + i * LP;
/** The g-ladder for 50. `scene` = the sol1-table scene (cues from its words); null = everything already there (static redraw). */
const Ladder50: React.FC<{ scene: Scene | null }> = ({ scene }) => {
  const q = (i: number, p: string, sk = 0, off = 0, nth = 0) => (scene ? w(scene, i, p, sk, off, nth) : NEG);
  const gStart = [q(0, 'one'), q(0, 'two'), q(0, 'five'), q(0, 'ten'), q(0, 'twenty five'), q(0, 'fifty')];
  const rowOn = [q(1, 'if'), q(2, 'if'), q(5, 'if'), q(6, 'if'), q(7, 'if'), q(7, 'if', 0, 0, 1)];
  const out = q(7, 'both are out');
  const hd = q(0, 'factors');
  const dim = (i: number) => (i >= 4 ? out : INF);
  const fs = 52;
  return (
    <>
      <Cell x={GX} y={LHEAD} start={hd} color={MET} size={48}>g</Cell>
      <Cell x={XX} y={LHEAD} start={hd} color={MET} size={48}>xy</Cell>
      <Cell x={FX} y={LHEAD} start={hd} color={MET} size={48}>factor pairs</Cell>
      <Cell x={AX} y={LHEAD} start={hd} color={MET} size={48}>(a, b)</Cell>
      {[1, 2, 5, 10, 25, 50].map((g, i) => (
        <Cell key={g} x={GX} y={ry(i)} start={gStart[i]} color={MET} color2={GRN} colorAt={rowOn[i]} size={fs} dim={dim(i)}>{g}</Cell>
      ))}
      {/* g = 1 */}
      <Cell x={XX} y={ry(0)} start={q(1, 'forty nine')} size={fs}>49</Cell>
      <Cell x={FX} y={ry(0)} start={q(1, "it's one", 1)} color={OK} size={fs}>1·49</Cell>
      <Cell x={546} y={ry(0)} start={q(1, 'seven times seven', 2)} strike={q(1, 'fails')} color={RED} size={fs}>7·7</Cell>
      <Cell x={690} y={ry(0)} start={q(1, 'fails')} color={RED} size={48}>x = y</Cell>
      <Cell x={AX} y={ry(0)} start={q(1, 'and forty nine', 2)} color={OK} size={fs}>(1, 49)</Cell>
      {/* g = 2 */}
      <Cell x={XX} y={ry(1)} start={q(2, 'twenty four')} size={fs}>24</Cell>
      <Cell x={FX} y={ry(1)} start={q(2, 'by twenty four', 1)} size={fs}>1·24</Cell>
      <Cell x={546} y={ry(1)} start={q(2, 'two by twelve', 2)} strike={q(3, 'share')} color2={RED} colorAt={q(3, 'share')} size={fs}>2·12</Cell>
      <Cell x={692} y={ry(1)} start={q(2, 'three by eight', 2)} size={fs}>3·8</Cell>
      <Cell x={813} y={ry(1)} start={q(2, 'four by six', 2)} strike={q(3, 'four')} color2={RED} colorAt={q(3, 'four')} size={fs}>4·6</Cell>
      <Cell x={AX} y={ry(1)} start={q(4, 'forty eight', 1)} color={OK} size={fs}>(2, 48)</Cell>
      <Cell x={1210} y={ry(1)} start={q(4, 'sixteen')} color={OK} size={fs}>(6, 16)</Cell>
      <Cell x={AX} y={ry(1)} start={q(3, 'a two', 1)} end={q(4, 'two')} color={RED} size={48}>share 2</Cell>
      {/* g = 5 */}
      <Cell x={XX} y={ry(2)} start={q(5, 'nine')} size={fs}>9</Cell>
      <Cell x={FX} y={ry(2)} start={q(5, "it's")} color={OK} size={fs}>1·9</Cell>
      <Cell x={546} y={ry(2)} start={q(5, 'three times three', 2)} strike={q(5, 'fails')} color={RED} size={fs}>3·3</Cell>
      <Cell x={690} y={ry(2)} start={q(5, 'fails')} color={RED} size={48}>x = y</Cell>
      <Cell x={AX} y={ry(2)} start={q(5, 'and forty five', 2)} color={OK} size={fs}>(5, 45)</Cell>
      {/* g = 10 */}
      <Cell x={XX} y={ry(3)} start={q(6, 'four')} size={fs}>4</Cell>
      <Cell x={FX} y={ry(3)} start={q(6, "it's")} color={OK} size={fs}>1·4</Cell>
      <Cell x={546} y={ry(3)} start={q(6, 'two times two', 2)} strike={q(6, 'fails')} color={RED} size={fs}>2·2</Cell>
      <Cell x={690} y={ry(3)} start={q(6, 'fails')} color={RED} size={48}>x = y</Cell>
      <Cell x={AX} y={ry(3)} start={q(6, 'and forty', 1)} color={OK} size={fs}>(10, 40)</Cell>
      {/* g = 25, 50 */}
      <Cell x={XX} y={ry(4)} start={q(7, 'one')} size={fs} dim={dim(4)}>1</Cell>
      <Cell x={AX} y={ry(4)} start={q(7, 'twenty five', 0, 0, 1)} strike={out} color={MET} size={fs} dim={dim(4)}>(25, 25)</Cell>
      <Cell x={1210} y={ry(4)} start={out} color={RED} size={48} dim={dim(4)}>a = b</Cell>
      <Cell x={XX} y={ry(5)} start={q(7, 'zero')} strike={out} color={MET} size={fs} dim={dim(5)}>0</Cell>
      <Cell x={FX} y={ry(5)} start={out} color={RED} size={48} dim={dim(5)}>xy can't be 0</Cell>
      {scene && (
        <Chip x={1440} y={ry(1) - 6} start={q(4, 'gcf two', 1)} end={q(5, 'three times three')} color={GRN} soft size={48}>
          GCF 2, <Late at={q(4, 'lcm forty', 1)}><span style={{ color: BLU }}>LCM 48</span></Late>
        </Chip>
      )}
    </>
  );
};

const Table: SceneComponent = ({ scene }) => <Ladder50 scene={scene} />;

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const cs = [w(scene, 0, 'one'), w(scene, 0, 'two'), w(scene, 0, 'one', 0, 0, 1), w(scene, 0, 'one', 0, 0, 2)];
  const counts = [1, 2, 1, 1];
  const five = at(scene, 1, 0.05);
  return (
    <>
      <ChoiceRow x={60} y={135} size={52} greenAt={w(scene, 2, 'c')} />
      <Ladder50 scene={null} />
      {counts.map((c, i) => <Dot key={i} x={1470} y={ry(i) - 4} start={cs[i]} color={GRN}>{c}</Dot>)}
      <EqSplit x={960} y={ry(5) - 2} size={64} parts={[[T`1`, cs[0]], [T`\;+\; 2`, cs[1]], [T`\;+\; 1`, cs[2]], [T`\;+\; 1`, cs[3]]]} />
      <Label x={1560} y={ry(5) - 40} start={five} center={false} size={130} color={OK} weight={900}>= 5</Label>
      <Confetti x={1640} y={ry(5) + 10} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: prime blocks ----------
const R2 = (k: number) => 318 + k * 82;
type TileSpec = { t: string; c: string; wd?: number };
const TILE: Record<string, TileSpec> = { '49': { t: '49', c: AMB, wd: 112 }, '8': { t: '8', c: GRN }, '3': { t: '3', c: VIO }, '9': { t: '9', c: VIO }, '4': { t: '4', c: GRN } };
const Tile: React.FC<{ k: string; x: number; y: number; start: number; end?: number; ring?: number; ghost?: boolean; red?: boolean; label?: string }> = ({ k, x, y, start, end = INF, ring = INF, ghost = false, red = false, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = TILE[k];
  const col = red ? RED : s.c;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s.wd ?? 76, height: 76, boxSizing: 'border-box', borderRadius: 16, background: ghost ? '#fff' : col, border: ghost ? `5px dashed ${col}` : f >= ring ? `6px solid ${C.ink}` : 'none', color: ghost ? col : '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: ghost ? 'none' : '0 4px 10px rgba(30,40,80,0.18)' }}>
      {label ?? s.t}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const rows = [[1, 49], [2, 48], [5, 45], [10, 40]];
  const gAt = [L(1, 'gcf one', 1), L(1, 'two gives'), L(2, 'five gives'), L(2, 'ten gives')];
  const lAt = [L(1, 'forty nine'), L(1, 'forty eight'), L(2, 'forty five', 1), L(2, 'gives forty', 1, 0, 1)];
  const pairs = [L(5, 'one pair', 1), L(5, 'one pair', 1), L(5, 'one pair', 1)];
  const brk = sq(scene, 3, 'break into prime blocks');
  const v = [L(3, 'forty nine'), L(3, 'twenty four'), L(3, 'nine and four'), L(3, 'nine and four', 2)];
  const tileX = 950;
  const bigX = 1600, smX = 1300, cardY = 330;
  // L5: tile [4] slides to the big card; ghost 2 on the small card
  const slide = L(4, 'goes', 0, 4);
  const sp = ease(f, slide, 22);
  const fromX = tileX, fromY = R2(3) - 8;
  const toX = bigX + 92, toY = cardY + 90;
  const ghostAt = L(4, 'a two'), badAt = L(4, 'would');
  const l6 = at(scene, 5), l7 = at(scene, 6);
  const clearAt = l6 + 45;
  const t8 = L(6, 'eight'), t3 = L(6, 'and three', 1), opt2 = L(6, 'three', 0, 0, 1);
  const a8 = L(7, 'forty eight', 1), a16 = L(7, 'sixteen');
  const cards = (
    <>
      <Label x={smX + 130} y={262} start={L(4, 'number')} size={48} color={VIO}>smaller</Label>
      <Label x={bigX + 130} y={262} start={L(4, 'number')} size={48} color={VIO}>bigger</Label>
      {[smX, bigX].map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx, top: cardY, width: 260, height: 210, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 0, 10) }} />
      ))}
    </>
  );
  return (
    <>
      <Chip x={100} y={150} start={L(0, 'gcf')} color={GRN} soft size={52}>GCF goes into {f >= L(0, 'fifty') ? <span style={{ color: C.ink }}>50</span> : <span style={{ color: BLU }}>LCM</span>}</Chip>
      {/* L2: GCF | LCM = 50 - GCF */}
      <Cell x={100} y={238} start={L(1, 'lcm')} color={GRN} size={48}>GCF</Cell>
      <Cell x={250} y={238} start={L(1, 'lcm')} color={BLU} size={48}>LCM</Cell>
      <EqSplit x={660} y={140} size={56} parts={[[T`\mathrm{LCM} =`, L(1, 'lcm')], [T`50`, L(1, 'fifty')], [T`\;-\; \mathrm{GCF}`, L(1, 'minus')]]} />
      {rows.map(([g, l], k) => (
        <div key={k}>
          <Cell x={100} y={R2(k)} start={gAt[k]} color={GRN}>{g}</Cell>
          <Cell x={250} y={R2(k)} start={lAt[k]} color={BLU}>{l}</Cell>
        </div>
      ))}
      <Cell x={100} y={R2(4)} start={L(2, 'twenty five')} strike={L(2, 'twenty five', 0, 12, 1)} color={MET}>25</Cell>
      <Cell x={250} y={R2(4)} start={L(2, 'twenty five', 0, 0, 1)} strike={L(2, 'twenty five', 0, 12, 1)} color={MET}>25</Cell>
      <Cell x={420} y={R2(4) + 4} start={L(2, 'both')} color={RED} size={48}>both 25</Cell>
      {/* L4: LCM / GCF and prime blocks */}
      <Cell x={830} y={238} start={L(3, 'divide')} color={MET} size={48}>LCM ÷ GCF</Cell>
      {[49, 24, 9, 4].map((n, k) => <Cell key={k} x={830} y={R2(k)} start={v[k]}>{n}</Cell>)}
      <Tile k="49" x={tileX} y={R2(0) - 8} start={brk[0]} ring={l6} />
      <Tile k="8" x={tileX} y={R2(1) - 8} start={brk[1]} ring={t8} />
      <Tile k="3" x={tileX + 90} y={R2(1) - 8} start={brk[1] + 5} ring={t3} />
      <Tile k="9" x={tileX} y={R2(2) - 8} start={brk[2]} ring={l6 + 43} />
      <Tile k="4" x={tileX} y={R2(3) - 8} start={brk[3]} ring={l6 + 62} />
      {/* L5: two number cards, a block goes whole to one of them */}
      <Win from={L(4, 'each')}>{cards}</Win>
      <Tile k="4" x={fromX + (toX - fromX) * sp} y={fromY + (toY - fromY) * sp} start={slide} end={clearAt} />
      <Tile k="3" x={smX + 92} y={cardY + 90} start={ghostAt} end={clearAt} ghost red={f >= badAt} label="2" />
      <Label x={1580} y={cardY + 238} start={badAt} end={clearAt} size={48} color={RED}>GCF would be bigger ✗</Label>
      {/* L6: single blocks */}
      {[0, 2, 3].map((k, j) => <Chip key={k} x={1070} y={R2(k) - 4} start={pairs[j]} color={OK} soft size={48}>1 pair</Chip>)}
      {/* L7: [8][3] go to one number or split */}
      <Tile k="8" x={bigX + 40} y={cardY + 90} start={t8} />
      <Tile k="3" x={bigX + 140} y={cardY + 90} start={t3} end={opt2} />
      <Tile k="3" x={smX + 92} y={cardY + 90} start={opt2} end={a8} />
      <Tile k="3" x={bigX + 140} y={cardY + 90} start={a8} end={a16} />
      <Tile k="3" x={smX + 92} y={cardY + 90} start={a16} />
      <Label x={smX + 130} y={cardY + 70} start={L(6, 'no block')} end={opt2} size={48} color={MET}>no block</Label>
      {/* L8: the pairs */}
      <Chip x={1300} y={600} start={a8} color={OK} soft size={56}>(2, 48)</Chip>
      <Chip x={1600} y={600} start={a16} color={OK} soft size={56}>(6, 16)</Chip>
      <EqSplit x={1300} y={705} size={64} parts={[[T`1, 2, 1, 1`, sq(scene, 7, 'one two one one', 'sixteen')[0]], [T`\;=`, L(7, 'five')], [T`5`, L(7, 'five')]]} lastColor={OK} />
      {/* L9 */}
      <Chip x={100} y={745} start={L(8, 'when', 0, 0, 1)} color={VIO} size={52}>Pick it when the LCM factors fast</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const l3 = at(scene, 2), l4 = at(scene, 3), l5 = at(scene, 4);
  const reds = { 0: L(0, 'choice'), 1: L(2, 'choice'), 3: L(3, 'choice'), 4: L(4, 'choice') };
  const pr = (a: number, b: number, x: number, y: number, s: number, color = C.ink, ex: Partial<{ strike: number; dashed: boolean }> = {}) => (
    <Cell x={x} y={y} start={s} color={color} size={64} {...ex}>({a}, {b})</Cell>
  );
  const dB = sq(scene, 2, 'small always went into big');
  return (
    <>
      <ChoiceRow x={60} y={135} size={52} reds={reds} />
      {/* A */}
      <Win from={L(0, 'multiplied')} to={l3 + 60}>
        <EqSplit x={100} y={310} size={68} parts={[[T`\mathrm{GCF} \;+`, L(0, 'multiplied')], [T`${vc('a')} \times ${vc('b')}`, L(0, 'numbers')], [T`\; = \; 50`, L(0, 'numbers')]]} lastColor={RED} />
        <Cell x={480} y={250} start={L(0, 'lcm')} color={MET} size={48} strike={L(0, 'lcm', 0, 8)}>LCM</Cell>
        {pr(1, 49, 100, 450, L(1, 'forty nine'))}
        {pr(2, 24, 440, 450, L(1, 'twenty four'))}
        {pr(6, 8, 780, 450, L(1, 'and eight', 1))}
        <EqSplit x={1130} y={455} size={64} parts={[[T`3`, L(1, 'fit')], [W('pairs'), L(1, 'fit')]]} lastColor={RED} />
        <Chip x={1130} y={560} start={L(1, 'wrong')} color={RED} size={52}>wrong rule</Chip>
      </Win>
      {/* B */}
      <Win from={L(2, 'small')} to={l4 + 60}>
        <Chip x={100} y={280} start={L(2, 'small')} color={RED} soft size={52}>small goes into big</Chip>
        {pr(1, 49, 100, 420, dB[1])}
        {pr(2, 48, 440, 420, dB[2])}
        {pr(5, 45, 780, 420, dB[3])}
        {pr(10, 40, 1120, 420, dB[4])}
        <Cell x={1500} y={422} start={L(2, 'six and sixteen', 2)} color={RED} size={64} dashed>(6, 16)</Cell>
        <Label x={1600} y={520} start={L(2, 'hide')} size={52} color={RED}>hides!</Label>
      </Win>
      {/* D */}
      <Win from={L(3, 'numbers')} to={l5 + 60}>
        {[[1, 49], [2, 48], [5, 45], [10, 40], [6, 16]].map(([a, b], i) => <Cell key={i} x={100 + i * 340} y={290} start={L(3, 'numbers')} size={64}>({a}, {b})</Cell>)}
        {pr(25, 25, 100, 420, L(3, 'twenty five'), RED, { dashed: true })}
        <Cell x={520} y={430} start={L(3, 'equal')} color={RED} size={52}>a = b not allowed</Cell>
        <EqSplit x={100} y={550} size={72} parts={[[T`6`, L(3, 'twenty five', 0, 0, 1)], [W('pairs'), L(3, 'twenty five', 0, 0, 1)]]} lastColor={RED} />
      </Win>
      {/* E */}
      <Win from={L(4, 'kept')} to={INF}>
        <EqSplit x={100} y={290} size={68} parts={[[T`6`, L(4, 'pair')], [W('pairs'), L(4, 'pair')], [T`\;+\; ${vc('x')}, ${vc('y')}`, L(4, 'x', 0, 0, 0)], [W('share a factor'), L(4, 'share')]]} lastColor={RED} />
        {pr(4, 24, 100, 430, L(5, 'four and twenty four', 3))}
        {pr(8, 12, 440, 430, L(5, 'eight and twelve', 2))}
        <EqSplit x={1130} y={430} size={64} parts={[[T`6 + 2 =`, L(5, 'six plus two')], [T`8`, L(5, 'is eight', 1)]]} lastColor={RED} />
        <Cell x={470} y={545} start={L(6, 'gcf four')} color={GRN} size={56}>GCF 4</Cell>
        <Cell x={730} y={545} start={L(6, 'lcm twenty four', 2)} color={BLU} size={56}>LCM 24</Cell>
        <EqSplit x={100} y={650} size={72} parts={[[T`4 + 24 =`, L(6, 'only')], [T`28`, L(6, 'twenty eight', 1)]]} />
        <Chip x={620} y={655} start={L(6, 'only')} color={RED} size={56}>≠ 50</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VBT = (scene: Scene): BT => ({ gcf: w(scene, 0, 'gcf'), plus: w(scene, 0, 'plus'), lcm: w(scene, 0, 'lcm'), eq: w(scene, 0, 'equal'), n: w(scene, 0, 'forty six'), cards: w(scene, 0, 'pairs'), wig: INF, lab: w(scene, 0, 'different') });
const Variant: SceneComponent = ({ scene }) => <Board x={410} y={200} n={46} t={VBT(scene)} labels />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 60, fontWeight: 800, lineHeight: 1.35 }}>
      <span style={{ color: GRN }}>GCF</span> + <span style={{ color: BLU }}>LCM</span> = 46, <V>a</V> &lt; <V>b</V>. How many pairs?
    </div>
    <Board x={60} y={470} scale={0.5} n={46} labels />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const V0 = 300, VP = 92, VH = 232;
  const vy = (i: number) => V0 + i * VP;
  const out = L(3, 'zero');
  return (
    <>
      <EqSplit x={100} y={140} size={60} parts={[[T`46 =`, L(0, 'forty six')], [T`2 \times 23`, L(0, 'two times twenty three', 2)]]} />
      <Cell x={GX} y={VH} start={L(0, 'g')} color={MET} size={48}>g</Cell>
      <Cell x={XX} y={VH} start={L(1, 'g')} color={MET} size={48}>xy</Cell>
      <Cell x={FX} y={VH} start={L(1, 'g')} color={MET} size={48}>factor pairs</Cell>
      <Cell x={AX} y={VH} start={L(1, 'g')} color={MET} size={48}>(a, b)</Cell>
      <Cell x={GX} y={vy(0)} start={L(0, 'one', 0, 0, 0)} color={GRN}>1</Cell>
      <Cell x={GX} y={vy(1)} start={L(0, 'two', 0, 0, 1)} color={GRN}>2</Cell>
      <Cell x={GX} y={vy(2)} start={L(0, 'twenty three', 0, 0, 1)} color={GRN} dim={out}>23</Cell>
      <Cell x={GX} y={vy(3)} start={L(0, 'forty six', 0, 0, 1)} color={GRN} dim={out}>46</Cell>
      {/* g = 1 */}
      <Cell x={XX} y={vy(0)} start={L(1, 'forty five')}>45</Cell>
      <Cell x={FX} y={vy(0)} start={L(1, 'by forty five', 1)} color={OK}>1·45</Cell>
      <Cell x={AX} y={vy(0)} start={L(1, 'by forty five', 1)} color={OK}>(1, 45)</Cell>
      <Cell x={600} y={vy(0)} start={L(1, 'by nine', 1)} color={OK}>5·9</Cell>
      <Cell x={AX + 250} y={vy(0)} start={L(1, 'by nine', 1)} color={OK}>(5, 9)</Cell>
      <Cell x={780} y={vy(0)} start={L(1, 'fifteen')} color={RED} strike={L(1, 'share')}>3·15</Cell>
      <Cell x={730} y={VH} start={L(1, 'a three', 1)} color={RED} size={48}>share 3</Cell>
      {/* g = 2 */}
      <Cell x={XX} y={vy(1)} start={L(2, 'twenty two')}>22</Cell>
      <Cell x={FX} y={vy(1)} start={L(2, 'forty four', 1)} color={OK}>1·22</Cell>
      <Cell x={AX} y={vy(1)} start={L(2, 'forty four', 1)} color={OK}>(2, 44)</Cell>
      <Cell x={600} y={vy(1)} start={L(2, 'twenty two', 1, 0, 1)} color={OK}>2·11</Cell>
      <Cell x={AX + 250} y={vy(1)} start={L(2, 'twenty two', 1, 0, 1)} color={OK}>(4, 22)</Cell>
      {/* g = 23, 46 */}
      <Cell x={AX} y={vy(2)} start={L(3, 'equal')} color={MET} strike={out} dim={out}>(23, 23)</Cell>
      <Cell x={AX + 250} y={vy(2)} start={L(3, 'equal')} color={RED} size={48} dim={out}>a = b</Cell>
      <Cell x={XX} y={vy(3)} start={out} color={MET} strike={out + 14} dim={out + 14}>0</Cell>
      <Cell x={FX} y={vy(3)} start={out + 14} color={RED} size={48} dim={out + 14}>xy can't be 0</Cell>
      <Dot x={1700} y={vy(0) - 4} start={L(4, 'two')} color={GRN}>2</Dot>
      <Dot x={1700} y={vy(1) - 4} start={L(4, 'two', 0, 0, 1)} color={GRN}>2</Dot>
      <Confetti x={1650} y={650} start={end} seed={7} />
      <Badge x={1650} y={650} value="4" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, sk = 0, off = 0, nth = 0) => w(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={960} y={200} center size={90} parts={[[T`${vc('a')} = ${gc('g')} \cdot ${vc('x')}`, L(0, 'times')]]} />
      <EqSplit x={960} y={330} center size={90} parts={[[T`${vc('b')} = ${gc('g')} \cdot ${vc('y')}`, L(0, 'partner')]]} />
      <Chip x={960} y={520} center start={L(0, 'go')} color={GRN} size={64}>g goes into the total</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Stump a friend with your own clue!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-table': Table,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Lydia's whiteboard clue and two "?" cards. No answer, no choices, no pairs.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lydia’s', <span key="u" style={{ color: RED }}>Clue</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520, boxSizing: 'border-box', background: '#fff', border: '10px solid #cfd4e2', borderRadius: 34, boxShadow: '0 10px 40px rgba(30,40,80,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}><span style={{ color: GRN }}>GCF</span> + <span style={{ color: BLU }}>LCM</span></div>
      <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1 }}>= 50</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 14 }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {i === 1 && <span style={{ fontSize: 80, fontWeight: 900 }}>&lt;</span>}
            <div style={{ width: 110, height: 124, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, color: VIO, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void pop;
