import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-marble-each-color';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: trap cards / crosses / LOSE only
const MET = '#8d9ab3';
const RM = '#ef4343'; // red marble
const RMD = '#b82a2a';
const GM = '#0cc281'; // green marble
const GMD = '#08915f';
const BM = '#3b82f6'; // blue marble
const BMD = '#1f55c4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.split('-')) out.push([p, f]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json); `skip` = index of the word inside the phrase. */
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
/** Frame of the LAST word of a phrase (a fraction shows when its denominator is said). */
const wl = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => wf(s, i, phrase, toks(phrase).length - 1, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const fr = (n: string | number, d: string | number) => T`\dfrac{${n}}{${d}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={i ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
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

/** Inline text that only appears when its word is spoken (its space is kept). */
const Rv: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at: a, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8), color, fontWeight: color ? 900 : undefined }}>{children}</span>;
};

// ---------- marbles, bag, slots ----------
type MC = 'r' | 'b' | 'g' | 'n';
const COLS: Record<MC, [string, string]> = { r: [RM, RMD], b: [BM, BMD], g: [GM, GMD], n: ['#b9c0d0', '#8d9ab3'] };
const Marble: React.FC<{ x: number; y: number; r?: number; color: MC; start?: number; end?: number; ghost?: boolean; scale?: number; dy?: number; label?: string; labelAt?: number; lsize?: number; op?: number }> = ({
  x, y, r = 40, color, start = -1, end = INF, ghost = false, scale = 1, dy = 0, label, labelAt = -1, lsize = 48, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [c, d] = COLS[color];
  const p = start < 0 ? 1 : Math.min(1.1, pop(f, start));
  const o = start < 0 ? 1 : ease(f, start, 5);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r + dy, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${p * scale})`, opacity: o * op * (1 - ease(f, end - 6, 6)),
      background: ghost ? 'transparent' : `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 26%), radial-gradient(circle at 50% 50%, ${c} 50%, ${d} 100%)`,
      border: ghost ? `6px dashed ${c}` : 'none', boxShadow: ghost ? 'none' : '0 3px 8px rgba(30,40,80,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {label !== undefined && <span style={{ fontSize: lsize, fontWeight: 900, color: ghost ? d : '#fff', lineHeight: 1, opacity: ease(f, labelAt < 0 ? -99 : labelAt, 6), textShadow: ghost ? 'none' : '0 2px 4px rgba(0,0,0,0.3)' }}>{label}</span>}
    </div>
  );
};

/** Rows of 3, 4, 3 and 2 marbles, so every letter is readable and the colours can be counted. */
const BAG_POS: [number, number][] = [[-95, -95], [0, -100], [95, -95], [-138, 0], [-46, -4], [46, -4], [138, 0], [-95, 95], [0, 92], [95, 95], [-46, 186], [46, 186]];
const COL12: MC[] = ['g', 'r', 'b', 'g', 'b', 'g', 'r', 'b', 'g', 'b', 'g', 'r']; // 3 R, 4 B, 5 G
const COL10: MC[] = ['g', 'r', 'b', 'g', 'b', 'g', 'r', 'b', 'g', 'g']; // 2 R, 3 B, 5 G
const Bag: React.FC<{ cx: number; cy: number; s?: number; cols?: MC[]; pulse?: Partial<Record<MC, number>>; appear?: Partial<Record<MC, number>> }> = ({ cx, cy, s = 1, cols = COL12, pulse = {}, appear }) => {
  const f = useCurrentFrame();
  const pls = (a: number) => 1 + 0.28 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 22)));
  const seen: Partial<Record<MC, number>> = {};
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      <svg style={{ position: 'absolute', left: -200, top: -260 }} width={400} height={520} viewBox="-200 -260 400 520">
        <path d="M -62 -250 C -50 -205 -195 -160 -190 45 C -186 190 -110 252 0 252 C 110 252 186 190 190 45 C 195 -160 50 -205 62 -250 Z" fill="#ead9b6" stroke="#b79a60" strokeWidth={8} />
        <path d="M -68 -236 Q 0 -200 68 -236" fill="none" stroke="#b79a60" strokeWidth={10} strokeLinecap="round" />
        <path d="M -66 -252 L 66 -252" stroke="#b79a60" strokeWidth={14} strokeLinecap="round" />
      </svg>
      {cols.map((c, i) => {
        const k = seen[c] ?? 0;
        seen[c] = k + 1;
        const st = appear && appear[c] !== undefined ? (appear[c] as number) + k * 6 : -1;
        return <Marble key={i} x={BAG_POS[i][0]} y={BAG_POS[i][1]} r={44} color={c} start={st} label={LET[c]} lsize={52} scale={pulse[c] === undefined ? 1 : pls(pulse[c] as number)} />;
      })}
    </div>
  );
};

const CELL = 112;
/** Three slots (cell centres at cx-pitch, cx, cx+pitch). */
const slotX = (i: number, cx: number, pitch: number) => cx + (i - 1) * pitch;
const SlotRow: React.FC<{ cx: number; y: number; pitch: number; start?: number; end?: number }> = ({ cx, y, pitch, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: slotX(i, cx, pitch) - CELL / 2, top: y, width: CELL, height: CELL, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: '5px solid #cfd4e2' }} />
      ))}
    </div>
  );
};
const L3: MC[] = ['r', 'b', 'g'];
const LET: Record<MC, string> = { r: 'R', b: 'B', g: 'G', n: '?' };
/** A row of three small marbles (an order of colours). */
const Trio: React.FC<{ x: number; y: number; cols: MC[]; start: number; end?: number; r?: number; op?: number }> = ({ x, y, cols, start, end = INF, r = 34, op = 1 }) => (
  <>{cols.map((c, k) => <Marble key={k} x={x + k * (2 * r + 10)} y={y} r={r} color={c} start={start} end={end} op={op} label={LET[c]} />)}</>
);
const ORDERS: MC[][] = [['r', 'b', 'g'], ['r', 'g', 'b'], ['b', 'r', 'g'], ['b', 'g', 'r'], ['g', 'r', 'b'], ['g', 'b', 'r']];

// ---------- question card + choices ----------
const CH: [string, string][] = [['1', '22'], ['1', '11'], ['5', '24'], ['3', '11'], ['1', '3']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: (number | undefined)[]; greenAt?: number; start?: number; end?: number; bad?: Record<number, [number, number]>; gap?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, bad = {}, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const pv = pulses[i];
        const p = pv === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pv) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const b = bad[i] && f >= bad[i][0] && f < bad[i][1];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : b ? '#fdecec' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : b ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '10px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={fr(n, d)} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const QBox: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode }> = ({ x, y, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><b style={{ fontWeight: 800 }}>{children}</b></Mark>);
const Q_TEXT = 'A bag has 3 red, 4 blue and 5 green marbles. Three marbles are drawn at random without replacement. What is the probability that one marble of each color is drawn?';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const d = wf(scene, 0, 'three draws');
  const c = wf(scene, 0, 'three colors');
  return (
    <>
      <Bag cx={330} cy={470} />
      {[0, 1, 2].map((k) => <Marble key={k} x={760 + k * 200} y={400} r={64} color="n" start={d + k * 10} label="?" lsize={72} labelAt={d + k * 10} />)}
      {[0, 1, 2].map((k) => <Marble key={k} x={760 + k * 200} y={650} r={60} color={L3[k]} ghost start={c + k * 10} label={LET[L3[k]]} lsize={64} />)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'one over twenty two'), wf(scene, 4, 'one over eleven'), wf(scene, 4, 'five over twenty four'), wf(scene, 4, 'three over eleven'), wf(scene, 4, 'one over three')];
  const out = wf(scene, 2, 'without replacement');
  const one = wf(scene, 3, 'one marble of each color');
  return (
    <>
      <Bag cx={330 - 115 * k} cy={470 - 70 * k} s={1 - 0.05 * k} pulse={{ r: wf(scene, 1, 'three red'), b: wf(scene, 1, 'four blue'), g: wf(scene, 1, 'five green') }} />
      <QBox x={430} y={150} w={1430} sz={48}>
        A bag has {mk(wf(scene, 1, 'three red'), '3 red')}, {mk(wf(scene, 1, 'four blue'), '4 blue')} and {mk(wf(scene, 1, 'five green'), '5 green')} marbles. Three marbles are drawn{' '}
        {mk(wf(scene, 2, 'at random'), 'at random')} {mk(out, 'without replacement')}. What is the probability that{' '}
        {mk(one, 'one marble of each color is drawn')}?
      </QBox>
      <SlotRow cx={760} y={420} pitch={160} start={wf(scene, 2, 'three marbles')} />
      <Label x={1010} y={450} center={false} start={out} end={at(scene, 3)} size={56} weight={900} color={VIO}>stays out</Label>
      {[0, 1, 2].map((i) => <Marble key={i} x={slotX(i, 760, 160)} y={476} r={42} color={L3[i]} ghost start={one + i * 8} label={LET[L3[i]]} />)}
      <Eq x={1010} y={425} start={wf(scene, 3, 'probability')} tex={T`P = \,?`} size={72} color={VIO} />
      <ChoiceRow x={440} y={600} size={60} pulses={pulses} gap={26} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 0, 'twelve');
  const out = wf(scene, 0, 'stays out');
  const one = wf(scene, 1, 'one red');
  return (
    <>
      <QBox x={430} y={140} w={1430} sz={52}>Chance of one of each color in 3 draws?</QBox>
      <Bag cx={215} cy={400} s={0.95} />
      <EqSplit x={1145} y={275} center size={64} parts={[[T`\textcolor{#ef4343}{3}+\textcolor{#3b82f6}{4}+\textcolor{#0cc281}{5}`, tw - 6], [T`= 12`, tw]]} />
      <SlotRow cx={760} y={410} pitch={170} start={wf(scene, 0, 'comes out')} />
      <Label x={1010} y={438} center={false} start={out} end={at(scene, 1)} size={56} weight={900} color={VIO}>stays out</Label>
      {[0, 1, 2].map((i) => <Marble key={i} x={slotX(i, 760, 170)} y={466} r={46} color={L3[i]} start={wf(scene, 1, ['one red', 'one blue', 'one green'][i]) } label={LET[L3[i]]} labelAt={wf(scene, 1, ['one red', 'one blue', 'one green'][i])} />)}
      <Label x={1010} y={438} center={false} start={one} size={56} weight={900} color={OK}>goal</Label>
      <ChoiceRow x={440} y={630} size={52} gap={26} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBox x={430} y={150} w={930} sz={48}>{Q_TEXT}</QBox>
    <Bag cx={215} cy={400} s={0.95} />
    <ChoiceRow x={430} y={600} size={56} gap={10} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the groups ----------
const Total: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const cols: MC[] = ['r', 'r', 'r', 'b', 'b', 'b', 'b', 'g', 'g', 'g', 'g', 'g'];
  const tw = wf(scene, 0, 'twelve');
  const diff = wf(scene, 0, 'different');
  const tri = wf(scene, 2, 'three marbles');
  return (
    <>
      {cols.map((c, i) => <Marble key={i} x={355 + i * 110} y={290} r={46} color={c} start={tw + i * 3} label={String(i + 1)} labelAt={diff + i * 3} />)}
      {([['red', 465, RMD], ['blue', 850, BMD], ['green', 1345, GMD]] as const).map(([t, x, c]) => <Label key={t} x={x} y={341} start={tw + 10} size={50} color={c}>{t}</Label>)}
      <EqSplit x={960} y={425} center size={64} parts={[[T`12`, wf(scene, 1, 'twelve')], [T`\times 11`, wf(scene, 1, 'eleven')], [T`\times 10`, wf(scene, 1, 'ten')], [T`= 1320`, wl(scene, 1, 'three hundred twenty')]]} lastColor={GRN} />
      {ORDERS.map((o, k) => <Trio key={k} x={206 + k * 270} y={570} cols={o} start={tri + k * 8} />)}
      <EqSplit x={960} y={635} center size={60} parts={[[T`3`, wf(scene, 2, 'three times')], [T`\times 2`, wf(scene, 2, 'times two')], [T`\times 1`, wf(scene, 2, 'times one')], [T`= 6`, wf(scene, 2, 'six orders')]]} />
      <EqSplit x={960} y={740} center size={60} parts={[[T`1320`, wf(scene, 3, 'divide')], [T`\div 6`, wf(scene, 3, 'six')], [T`= 220`, wl(scene, 3, 'two hundred twenty')]]} lastColor={GRN} />
    </>
  );
};

const CX = [500, 900, 1300];
const my = (j: number) => 190 + j * 98;
const Good: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const n = [3, 4, 5];
  const st = [wf(scene, 0, 'pick a red'), wf(scene, 1, 'pick a blue'), wf(scene, 1, 'pick a green')];
  const ways = [wf(scene, 0, 'three ways'), wf(scene, 1, 'four ways'), wf(scene, 1, 'five ways')];
  const combos = [[0, 0, 0], [1, 2, 3], [2, 3, 4], [0, 1, 2], [1, 0, 4], [2, 2, 1]];
  const s0 = wf(scene, 2, 'any red');
  const per = Math.max(8, Math.floor((wf(scene, 2, 'three times') - s0 - 6) / combos.length));
  const ci = Math.floor((f - s0) / per);
  const cur = f >= s0 && ci >= 0 && ci < combos.length ? combos[ci] : null;
  const end = lineEnd(scene, 4);
  return (
    <>
      <Win from={0} to={L(3)}>
        {cur && (
          <>
            <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
              <polyline points={cur.map((j, k) => `${CX[k]},${my(j)}`).join(' ')} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {cur.map((j, k) => <div key={k} style={{ position: 'absolute', left: CX[k] - 54, top: my(j) - 54, width: 108, height: 108, borderRadius: '50%', border: `8px solid ${VIO}`, boxSizing: 'border-box' }} />)}
          </>
        )}
        {n.map((c, k) => [...Array(c)].map((_, j) => (
          <Marble key={`${k}-${j}`} x={CX[k]} y={my(j)} r={44} color={L3[k]} start={st[k] + j * 6} label={LET[L3[k]]} />
        )))}
        <Label x={1640} y={320} start={0} size={52} weight={900} color={VIO}>220 groups</Label>
        <Label x={1640} y={385} start={0} size={52} weight={900} color={VIO}>in all</Label>
        {n.map((c, k) => <Label key={k} x={CX[k]} y={638} start={ways[k]} size={64} weight={900} color={[RMD, BMD, GMD][k]}>{c} ways</Label>)}
        <EqSplit x={900} y={735} center size={64} parts={[[T`3`, wf(scene, 2, 'three times')], [T`\times 4`, wf(scene, 2, 'four times')], [T`\times 5`, wf(scene, 2, 'five is')], [T`= 60`, wf(scene, 2, 'sixty')]]} lastColor={GRN} />
      </Win>
      <Eq x={960} y={150} center start={L(3)} tex={T`3 \times 4 \times 5 = 60`} size={64} />
      <EqSplit x={960} y={285} center size={100} parts={[[fr(60, 220), wl(scene, 3, 'two hundred twenty')], [T`= ${fr(T`60 \div 20`, T`220 \div 20`)}`, wf(scene, 3, 'by twenty')], [T`= ${fr(3, 11)}`, L(4)]]} lastColor={OK} />
      <ChoiceRow x={465} y={590} size={60} start={L(4) + 6} greenAt={wf(scene, 4, 'choice d')} gap={26} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one draw at a time ----------
const S2X = (i: number) => slotX(i, 960, 220);
const S2Y = 230;
const Draw: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const mc = (i: number, order: MC[], t: number[]) => <Marble key={i} x={S2X(i)} y={S2Y + CELL / 2} r={46} color={order[i]} start={t[i]} label={LET[order[i]]} labelAt={t[i]} />;
  const fracs = (nums: string[], dens: string[], t: number[], color: string[]) =>
    nums.map((nu, i) => <Eq key={i} x={S2X(i)} y={S2Y + CELL + 30} center start={t[i]} tex={fr(nu, dens[i])} size={72} color={color[i]} />);
  const times = (a: number, b: number) => [a, b].map((t, i) => <Eq key={i} x={(S2X(i) + S2X(i + 1)) / 2} y={S2Y + CELL + 78} center start={t} tex={T`\times`} size={64} />);
  // the trade-places demo: tops (5 green, 4 blue, 3 red) swap over the fixed bottoms 12, 11, 10, neighbours only; the one going right hops over the other
  const tr = wf(scene, 6, 'trade places');
  const seq = [[0, 1, 2], [1, 0, 2], [2, 0, 1], [2, 1, 0]];
  const step = (k: number) => ease(f, tr + (k - 1) * 30, 22);
  const hop = (k: number) => Math.sin(Math.PI * step(k));
  const lift = (v: number) => 120 * [1, 2, 3].reduce((m, k) => (seq[k][v] > seq[k - 1][v] ? Math.max(m, hop(k)) : m), 0);
  const crossing = Math.max(hop(1), hop(2), hop(3));
  const pos = (v: number) => {
    let a = 0;
    for (let k = 1; k < seq.length; k++) a += step(k) * (seq[k][v] - seq[k - 1][v]);
    return S2X(seq[0][v] + a);
  };
  const tops: [string, string][] = [['5', GMD], ['4', BMD], ['3', RMD]];
  const bots = ['12', '11', '10'];
  const six = wf(scene, 8, 'six orders');
  return (
    <>
      <Win from={0} to={L(4)}>
        <SlotRow cx={960} y={S2Y} pitch={220} start={0} />
        {[0, 1, 2].map((i) => mc(i, L3, [wf(scene, 1, 'red'), wf(scene, 1, 'blue'), wf(scene, 1, 'green')]))}
        {fracs(['3', '4', '5'], ['12', '11', '10'], [wl(scene, 1, 'three over twelve'), wl(scene, 2, 'four over eleven'), wl(scene, 2, 'five over ten')], [RMD, BMD, GMD])}
        {times(wf(scene, 3, 'multiply'), wf(scene, 3, 'multiply', 0, 4))}
        <EqSplit x={960} y={600} center size={72} parts={[[fr(60, 1320), wl(scene, 3, 'one thousand three hundred twenty')], [T`= ${fr(1, 22)}`, wl(scene, 3, 'one over twenty two')]]} lastColor={GRN} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={960} y={250} center size={72} parts={[[T`3`, wf(scene, 4, 'three choices')], [T`\times 2`, wf(scene, 4, 'then two')], [T`\times 1`, wf(scene, 4, 'then one')], [T`= 6`, wf(scene, 4, 'six orders')]]} lastColor={GRN} />
        {ORDERS.map((o, k) => <Trio key={k} x={240 + k * 270} y={470} cols={o} start={k === 0 ? 0 : wf(scene, 4, 'other orders') + k * 12} />)}
        <Label x={240 + 76} y={560} start={0} size={52} weight={900} color={VIO}>red, blue, green</Label>
        <Eq x={240 + 76} y={648} center start={0} tex={fr(1, 22)} size={64} color={VIO} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <SlotRow cx={960} y={S2Y} pitch={220} start={0} />
        {[0, 1, 2].map((i) => mc(i, ['g', 'b', 'r'], [wf(scene, 5, 'green'), wf(scene, 5, 'blue'), wf(scene, 5, 'red')]))}
        {fracs(['5', '4', '3'], ['12', '11', '10'], [wl(scene, 5, 'five over twelve'), wl(scene, 5, 'four over eleven'), wl(scene, 5, 'three over ten')], [GMD, BMD, RMD])}
        {times(wf(scene, 5, 'times', 0, 0, 0), wf(scene, 5, 'times', 0, 0, 1))}
      </Win>
      <Win from={L(6)} to={L(7)}>
        {tops.map(([t, c], v) => <Label key={v} x={pos(v)} y={250 - lift(v)} start={0} size={96} weight={900} color={c}>{t}</Label>)}
        <div style={{ position: 'absolute', left: S2X(0) - 90, top: 372, width: 2 * 220 + 180, height: 10, borderRadius: 5, background: C.ink }} />
        {bots.map((b, i) => <Label key={i} x={S2X(i)} y={400} start={0} size={96} weight={900}>{b}</Label>)}
        {[0, 1].map((i) => <Label key={i} x={(S2X(i) + S2X(i + 1)) / 2} y={265} start={0} size={72} weight={900} color={MET}><span style={{ opacity: 1 - crossing }}>×</span></Label>)}
        {[0, 1].map((i) => <Label key={i} x={(S2X(i) + S2X(i + 1)) / 2} y={415} start={0} size={72} weight={900} color={MET}>×</Label>)}
        <Label x={960} y={560} start={wf(scene, 6, 'same chance')} size={64} weight={900} color={VIO}>the same chance for every order</Label>
      </Win>
      <Win from={L(7)} to={INF}>
        <EqSplit x={960} y={290} center size={84} parts={[[T`6`, wf(scene, 7, 'six times')], [T`\times ${fr(1, 22)}`, wl(scene, 7, 'one over twenty two')], [T`= ${fr(6, 22)}`, wl(scene, 7, 'six over twenty two')], [T`= ${fr(3, 11)}`, wl(scene, 7, 'three over eleven')]]} lastColor={OK} />
        <Chip x={960} y={560} center start={six} color={VIO} soft size={56}>remember: 6 orders</Chip>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const bad = { 0: [0, L(1)], 2: [L(1), L(3)], 4: [L(3), L(6)], 1: [L(6), INF] } as Record<number, [number, number]>;
  const cx = 150;
  const bar = (k: number, v: number, label: string, col: string, s: number) => {
    const h = v * 2;
    return (
      <Win key={k} from={s} to={INF}>
        <div style={{ position: 'absolute', left: 700 + k * 300 - 100, top: 720 - h, width: 200, height: h, background: col, borderRadius: '12px 12px 0 0' }} />
        <Label x={700 + k * 300} y={720 - h - 74} start={0} size={64} weight={900} color={col}>{v}</Label>
        <Label x={700 + k * 300} y={735} start={0} size={48} weight={800}>{label}</Label>
      </Win>
    );
  };
  return (
    <>
      <ChoiceRow x={100} y={134} size={52} bad={bad} gap={26} />
      <Card x={100} y={300} w={1720} h={526} start={0} />
      {/* A: one order only */}
      <Eq x={cx} y={370} start={wl(scene, 0, 'one over twenty two')} end={L(1)} tex={fr(1, 22)} size={88} color={RED} />
      {ORDERS.map((o, k) => <Trio key={k} x={560 + (k % 3) * 360} y={430 + Math.floor(k / 3) * 100} cols={o} start={wf(scene, 0, 'only one order')} end={L(1)} op={k === 0 ? 1 : 0.22} />)}
      <Label x={526} y={610} center={false} start={wf(scene, 0, 'like red')} end={L(1)} size={58} weight={900} color={RED}>only one order counted</Label>
      {/* C: put back */}
      <EqSplit x={cx} y={370} end={L(3)} parts={[[fr(5, 24), wl(scene, 1, 'five over twenty four')], [T`= ${fr(T`6 \times 3 \times 4 \times 5`, T`12 \times 12 \times 12`)}`, wf(scene, 2, 'twelve')]]} color={RED} size={76} />
      <Label x={cx} y={590} center={false} start={wf(scene, 2, 'twelve')} end={L(3)} size={50}>6 orders, 3 × 4 × 5 ways each</Label>
      {/* 11 left in the bag: one red is out and on its way back */}
      <Win from={wf(scene, 1, 'put')} to={L(3)}><Bag cx={1610} cy={563} s={0.93} cols={COL12.slice(0, 11)} /></Win>
      <Marble x={1190} y={440} r={44} color="r" label="R" start={wf(scene, 1, 'put')} end={L(3)} />
      <Label x={1260} y={384} center={false} start={wf(scene, 1, 'back')} end={L(3)} size={90} weight={900} color={MET}>→</Label>
      <Strike x={1248} y={452} w={120} start={wf(scene, 2, 'but here')} end={L(3)} rot={-8} />
      <Chip x={cx} y={700} start={wf(scene, 2, 'but here')} end={L(3)} color={RED} soft size={52}>the marbles stay out</Chip>
      {/* E: one, two, three colors */}
      <Eq x={cx} y={370} start={wl(scene, 3, 'one over three')} end={L(6)} tex={fr(1, 3)} size={88} color={RED} />
      <Win from={wf(scene, 3, 'one two and three colors')} to={L(4)}>
        <Chip x={560} y={470} center start={wf(scene, 3, 'one two and three colors')} color={MET} soft size={52}>1 color</Chip>
        <Chip x={960} y={470} center start={wf(scene, 3, 'two and')} color={MET} soft size={52}>2 colors</Chip>
        <Chip x={1360} y={470} center start={wf(scene, 3, 'three colors')} color={MET} soft size={52}>3 colors</Chip>
        <Chip x={960} y={612} center start={wf(scene, 3, 'equally likely')} color={RED} soft size={56}>1 out of 3 each?</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={960} y={390} center size={72} parts={[[T`1`, wf(scene, 4, 'one group')], [T`+ 4`, wf(scene, 4, 'four are')], [T`+ 10`, wf(scene, 4, 'ten are')], [T`= 15`, wf(scene, 4, 'fifteen')]]} lastColor={RED} />
        {(['r', 'b', 'g'] as MC[]).map((c, k) => <Trio key={k} x={500 + k * 440 - 78} y={575} cols={[c, c, c]} start={wf(scene, 4, ['all red', 'all blue', 'all green'][k])} />)}
        {['all 3 reds', 'leave out 1 of 4', '5 × 4 × 3 ÷ 6'].map((t, k) => <Label key={t} x={500 + k * 440} y={640} start={wf(scene, 4, ['all red', 'all blue', 'all green'][k])} size={50} color={[RMD, BMD, GMD][k]}>{t}</Label>)}
      </Win>
      <Win from={L(5)} to={L(6)}>
        {bar(0, 15, '1 color', MET, 0)}
        {bar(2, 60, '3 colors', GRN, wf(scene, 5, 'sixty'))}
        {bar(1, 145, '2 colors', VIO, wl(scene, 5, 'one hundred forty five'))}
        <Label x={1440} y={520} center={false} start={wf(scene, 5, 'other')} size={50} color={VIO}>220 − 15 − 60</Label>
        <Label x={1440} y={585} center={false} start={wl(scene, 5, 'one hundred forty five')} size={50} color={VIO}>= 145</Label>
        <Chip x={1440} y={390} start={wf(scene, 5, 'not equal')} color={RED} size={54}>Not equal!</Chip>
      </Win>
      {/* B: only twenty groups */}
      <EqSplit x={cx} y={370} color={RED} size={80} parts={[[fr(1, 11), wl(scene, 6, 'one over eleven')], [T`= ${fr(20, 220)}`, wf(scene, 6, 'twenty groups')]]} />
      <Label x={cx} y={615} center={false} start={wf(scene, 6, 'twenty groups')} size={54} weight={900} color={RED}>only 20 groups</Label>
      <Marble x={655} y={585} r={44} color="r" label="R" start={wf(scene, 6, 'one red')} />
      {[0, 1, 2, 3].map((k) => <Marble key={k} x={790} y={465 + k * 85} r={34} color="b" label="B" start={wf(scene, 6, 'four times five') + k * 3} />)}
      {[0, 1, 2, 3, 4].map((k) => <Marble key={k} x={885 + k * 85} y={375} r={34} color="g" label="G" start={wf(scene, 6, 'times five') + k * 3} />)}
      {[0, 1, 2, 3].map((row) => [0, 1, 2, 3, 4].map((c) => (
        <Label key={`${row}-${c}`} x={885 + c * 85} y={435 + row * 85} start={wf(scene, 6, 'five or') + row * 5 + c} size={50} weight={900} color={VIO}>✓</Label>
      )))}
      <EqSplit x={1350} y={540} end={L(7)} size={64} parts={[[T`4`, wf(scene, 6, 'four times five')], [T`\times 5`, wf(scene, 6, 'five or')], [T`= 20`, wl(scene, 6, 'or twenty')]]} />
      <Marble x={655} y={480} r={44} color="r" label="R" start={wf(scene, 7, 'three reds')} />
      <Marble x={655} y={690} r={44} color="r" label="R" start={wf(scene, 7, 'three reds', 0, 8)} />
      <EqSplit x={1350} y={540} size={64} parts={[[T`20`, L(7)], [T`\times 3`, wf(scene, 7, 'three reds')], [T`= 60`, wf(scene, 7, 'choose')]]} />
    </>
  );
};

// ---------- variant ----------
const V_TEXT = 'A bag has 2 red, 3 blue and 5 green marbles. Three marbles are drawn at random without replacement. What is the probability of getting one marble of each color?';
const Variant: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'two red');
  const three = wf(scene, 0, 'three blue');
  const five = wf(scene, 0, 'five green');
  const out = wf(scene, 1, 'without replacement');
  const one = wf(scene, 2, 'one marble of each color');
  return (
    <>
      <Bag cx={215} cy={400} s={0.95} cols={COL10} appear={{ r: two, b: three, g: five }} />
      <QBox x={430} y={150} w={1430} sz={48}>
        A bag has <Rv at={two}>2 red</Rv>, <Rv at={three}>3 blue</Rv> and <Rv at={five}>5 green</Rv> marbles.{' '}
        Three marbles are drawn at random without replacement. What is the probability of getting one marble of each color?
      </QBox>
      <SlotRow cx={760} y={470} pitch={160} start={wf(scene, 1, 'three marbles')} />
      <Label x={1010} y={500} center={false} start={out} end={at(scene, 2)} size={56} weight={900} color={VIO}>stays out</Label>
      {[0, 1, 2].map((i) => <Marble key={i} x={slotX(i, 760, 160)} y={526} r={42} color={L3[i]} ghost start={one + i * 8} label={LET[L3[i]]} />)}
      <Eq x={1010} y={475} start={wf(scene, 2, 'probability')} tex={T`P = \,?`} size={72} color={VIO} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QBox x={430} y={150} w={930} sz={48}>{V_TEXT}</QBox>
    <Bag cx={215} cy={400} s={0.95} cols={COL10} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={960} y={170} center size={68} parts={[[T`10`, wf(scene, 0, 'ten times')], [T`\times 9`, wf(scene, 0, 'nine times')], [T`\times 8`, wf(scene, 0, 'eight')], [T`\div 6`, wf(scene, 0, 'six')], [T`= 120`, wl(scene, 0, 'one hundred twenty')]]} lastColor={GRN} />
    <EqSplit x={960} y={330} center size={68} parts={[[T`2`, wf(scene, 1, 'two times')], [T`\times 3`, wf(scene, 1, 'three times')], [T`\times 5`, wf(scene, 1, 'five is')], [T`= 30`, wf(scene, 1, 'thirty')]]} lastColor={GRN} />
    <EqSplit x={960} y={490} center size={104} parts={[[fr(30, 120), wl(scene, 2, 'one hundred twenty')], [T`= ${fr(T`30 \div 30`, T`120 \div 30`)}`, wf(scene, 2, 'simplifies')], [T`= ${fr(1, 4)}`, wf(scene, 3, 'one over four')]]} lastColor={OK} />
    <Chime start={lineEnd(scene, 3)} />
  </>
);

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Win from={0} to={wf(scene, 2, 'grab') + 8}>
      <Label x={960} y={190} start={wf(scene, 0, 'groups you want')} size={72} weight={900} color={OK}>groups you want</Label>
      <div style={{ position: 'absolute', left: 560, top: 300, width: 800, height: 10, borderRadius: 5, background: C.ink }} />
      <Label x={960} y={330} start={wf(scene, 0, 'all the groups')} size={72} weight={900} color={VIO}>all groups</Label>
      <Label x={960} y={540} start={wf(scene, 1, 'one marble')} size={68} weight={900}>one at a time: count every order</Label>
    </Win>
    <SignOff start={wf(scene, 2, 'grab')} text="Happy drawing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-good': Good,
  sol2: Draw,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bag and three empty colour rings with a "?" in the middle. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One of', <span key="u" style={{ color: VIO }}>Each?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {[0, 1, 2].map((k) => <Marble key={k} x={110 + k * 220} y={130} r={84} color={L3[k]} ghost label={['R', '?', 'G'][k]} lsize={110} />)}
      <Bag cx={330} cy={420} s={0.72} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
