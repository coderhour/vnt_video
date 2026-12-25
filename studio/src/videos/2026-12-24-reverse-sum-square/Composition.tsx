import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-reverse-sum-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // outer digits
const OK = C.green;
const VIO = C.violet; // middle digit
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX piece at a fixed x (so a strike or box can sit on it). */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: boolean }> = ({ x, y, w, h, start, end = INF, color = OK, fill = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 18, background: fill ? 'rgba(33,196,93,0.10)' : 'transparent', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dimAt < INF ? 1 - (1 - dim) * ease(f, dimAt, 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (dimAt < INF ? 1 - 0.55 * ease(f, dimAt, 10) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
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

// ---------- the addition board: a three-digit number over its reverse ----------
const TW = 140, PITCH = 156, ROWP = 160, SUMY = 336, BH = 476, BW = 3 * PITCH - 16;
const TOPC = [GRN, VIO, GRN];
type Hl = { c: number; r?: number; s: number; e?: number; color?: string };

const Board: React.FC<{
  cx: number; y: number; sc?: number; start?: number; end?: number; digits?: string[]; revAt?: number; sumAt?: number; sum?: string;
  glow?: boolean; tiles?: Hl[]; noSum?: boolean;
}> = ({ cx, y, sc = 1, start = 0, end = INF, digits = ['?', '?', '?'], revAt = -999, sumAt = INF, sum = '', glow = false, tiles = [], noSum = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const revP = ease(f, revAt, 26);
  const drop = ease(f, revAt, 12), swap = ease(f, revAt + 10, 16);
  const tile = (i: number, left: number, top: number, o: number, sc2: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left, top, width: TW, height: TW, borderRadius: 24, background: TOPC[i], color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${sc2})`, boxShadow: glow ? `0 0 ${10 + 12 * Math.sin(f / 6 + i)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)' }}>
      {digits[i]}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: cx - (BW * sc) / 2, top: y, width: BW, height: BH, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {[0, 1, 2].map((i) => tile(i, i * PITCH, 0, ease(f, start + i * 4, 6), Math.min(1, pop(f, start + i * 4)), 't' + i))}
      {f >= revAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: -92, top: ROWP + 10, fontSize: 110, fontWeight: 900, color: C.muted, opacity: revP }}>+</div>
          {[0, 1, 2].map((i) => tile(i, i * PITCH + (2 - 2 * i) * PITCH * swap, ROWP * drop, Math.min(1, revP * 3), 1, 'r' + i))}
        </>
      )}
      {!noSum && f >= revAt + 12 && <div style={{ position: 'absolute', left: -100, top: ROWP + TW + 8, width: (BW + 100) * ease(f, revAt + 12, 14), height: 8, borderRadius: 4, background: C.ink }} />}
      {f >= sumAt &&
        sum.split('').map((d, k) => (
          <div key={'s' + k} style={{ position: 'absolute', left: (3 - sum.length + k) * PITCH, top: SUMY, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: C.ink, opacity: ease(f, sumAt, 8) }}>{d}</div>
        ))}
      {tiles.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'h' + k} style={{ position: 'absolute', left: h.c * PITCH - 8, top: [0, ROWP, SUMY][h.r ?? 0] - 8, width: TW + 16, height: TW + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? AMB}`, borderRadius: 30, opacity: ease(f, h.s, 8) }} />
      ))}
    </div>
  );
};

// ---------- question card and the answer chips ----------
/** Highlight of constant weight, so the card never re-wraps when a phrase is marked. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Hi on={on}>{children}</Hi>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many {mk(m1, 'three-digit numbers with ones digit not 0')} give {mk(m3, 'a perfect square')} when added to the number formed by {mk(m2, 'reversing their digits')}?
    </div>
  );
};
const CHOICES = ['7', '8', '11', '15', '16'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const RIGHT = 3;
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === RIGHT && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- pair chips and lists ----------
const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; color: string; end?: number; red?: boolean; ghost?: boolean }> = ({ x, y, a, b, start, color, end = INF, red = false, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (ghost ? 0.3 : 1), background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', borderRadius: 18, padding: '0 22px', height: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>
      {a} + {b}
    </div>
  );
};
const PP = 62;
const PairList: React.FC<{ x: number; y: number; pairs: [number, number][]; starts: number[]; color: string; end?: number; red?: boolean; ghost?: number[] }> = ({ x, y, pairs, starts, color, end = INF, red = false, ghost = [] }) => (
  <>
    {pairs.map(([a, b], k) => <PairChip key={k} x={x} y={y + k * PP} a={a} b={b} start={starts[k]} color={color} end={end} red={red} ghost={ghost.includes(k)} />)}
  </>
);
const pairs = (sum: number, lo: number, hi: number): [number, number][] => Array.from({ length: hi - lo + 1 }, (_, k) => [lo + k, sum - lo - k] as [number, number]);
/** Start frames for n chips: first at t0, last at t1, even in between. */
const spread = (n: number, t0: number, t1: number) => Array.from({ length: n }, (_, k) => Math.round(t0 + ((t1 - t0) * k) / Math.max(1, n - 1)));

const panel: React.CSSProperties = { position: 'absolute', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const sq = wf(scene, 0, 'perfect square');
  return (
    <>
      <Board cx={660} y={215} glow revAt={wf(scene, 0, 'flip')} />
      <Chip x={660} y={580} center start={sq} color={AMB} size={72}>perfect square?</Chip>
      <Win from={wf(scene, 0, 'add')}>
        <div style={{ position: 'absolute', left: 1130, top: 250, width: 520, height: 400, borderRadius: 30, border: `8px dashed ${AMB}`, boxSizing: 'border-box', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: AMB }}>?²</div>
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = ['seven', 'eight', 'eleven', 'fifteen', 'sixteen'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Board cx={660 + 970 * k} y={215 - 40 * k} sc={1 - 0.45 * k} start={-100} revAt={-999} glow={k < 0.5} />
      <QCard y={160} w={1360} sz={54} start={14} m1={wf(scene, 1, 'three digit number')} m2={wf(scene, 2, 'reversing its digits')} m3={wf(scene, 2, 'perfect square')} />
      <ChoiceRow x={60} y={540} size={56} pulses={pulses} start={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const n = wf(scene, 0, 'one hundred twenty five');
  const rv = wf(scene, 0, 'reversed');
  const sumAt = wf(scene, 1, 'six hundred forty six');
  const no = wf(scene, 1, 'not a perfect square');
  const out = wf(scene, 1, "doesn't count");
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={355} size={48} />
      <Board cx={760} y={478} sc={0.78} start={n} digits={['1', '2', '5']} revAt={rv} sumAt={sumAt} sum="646" />
      <Chip x={1120} y={520} start={n} color={GRN} soft size={56}>125</Chip>
      <Chip x={1120} y={645} start={wf(scene, 0, 'five hundred twenty one')} color={GRN} soft size={56}>reversed: 521</Chip>
      <Chip x={1120} y={752} start={no} color={RED} size={52}>not a square ✗</Chip>
      <Chip x={1450} y={520} start={out} color={RED} soft size={52}>doesn't count</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={520} size={56} />
    <Board cx={1590} y={150} sc={0.45} start={-100} revAt={-999} />
    <Countdown scene={scene} seconds={5} x={1600} y={585} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const LBX = 420, LBY = 270;
const Form: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const h100 = wf(scene, 0, 'one hundred times');
  const once = wf(scene, 0, 'once more');
  const last = wf(scene, 1, 'does the same');
  const total = wf(scene, 1, 'one hundred one');
  const ten = wf(scene, 2, 'ten times');
  const twenty = wf(scene, 2, 'twenty times');
  const col = (i: number) => LBX - BW / 2 + i * PITCH + TW / 2;
  return (
    <>
      <Board cx={LBX} y={LBY} start={-100} digits={['a', 'b', 'c']} revAt={-999} noSum
        tiles={[
          { c: 0, r: 0, s: h100, e: L2 }, { c: 2, r: 1, s: once, e: L2 },
          { c: 2, r: 0, s: last, e: L3 }, { c: 0, r: 1, s: last, e: L3 },
          { c: 1, r: 0, s: L3 + 4 }, { c: 1, r: 1, s: L3 + 4 },
        ]} />
      <Chip x={col(0)} y={LBY - 100} center start={h100} end={L3} color={AMB} size={56}>× 100</Chip>
      <Chip x={col(2)} y={LBY + 325} center start={once} end={L3} color={AMB} size={56}>× 1</Chip>
      <Chip x={col(2)} y={LBY - 100} center start={last} end={L3} color={AMB} size={56}>× 1</Chip>
      <Chip x={col(0)} y={LBY + 325} center start={last + 8} end={L3} color={AMB} size={56}>× 100</Chip>
      <Chip x={col(1)} y={LBY - 100} center start={ten} color={VIO} size={56}>× 10</Chip>
      <Chip x={col(1)} y={LBY + 325} center start={ten + 6} color={VIO} size={56}>× 10</Chip>
      <EqSplit x={850} y={210} size={60} parts={[[T`\text{first digit: } 100`, h100], [T`{}+ 1`, once]]} />
      <Eq x={850} y={320} start={last} tex={T`\text{last digit: } 1 + 100`} size={60} />
      <Eq x={850} y={430} start={ten} tex={T`\text{middle digit: } 10 + 10`} size={60} />
      <Eq x={850} y={600} start={total} tex={T`\text{sum} = 101 \times ${gc(T`\text{outer total}`)}`} size={60} />
      <Eq x={1030} y={710} start={twenty} tex={T`+\; 20 \times ${vc(T`\text{middle digit}`)}`} size={60} />
    </>
  );
};

const REMS = [1, 4, 9, 16, 5, 16, 9, 4, 1, 0];
const Twenty: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const l3 = [wf(scene, 2, 'one'), wf(scene, 2, 'four'), wf(scene, 2, 'nine'), wf(scene, 2, 'sixteen'), wf(scene, 2, 'five'), ...spread(5, wf(scene, 2, 'then'), wf(scene, 2, 'zero'))];
  const strip = wf(scene, 2, 'what remainders');
  const keep: Record<number, number> = { 4: wf(scene, 4, 'four'), 5: wf(scene, 4, 'five'), 9: wf(scene, 4, 'nine'), 16: wf(scene, 4, 'sixteen') };
  const line = wf(scene, 4, 'outer total goes');
  return (
    <>
      <Eq x={100} y={165} start={wf(scene, 0, 'one hundred one')} tex={T`101 = 5 \times 20 + 1`} size={64} />
      <Chip x={750} y={170} start={wf(scene, 1, 'same remainder')} color={GRN} soft size={48}>sum and outer total: same remainder ÷ 20</Chip>
      <Eq x={960} y={370} center start={0} end={strip} tex={T`\text{sum} = 101 \times ${gc(T`\text{outer total}`)} + 20 \times ${vc(T`\text{middle digit}`)}`} size={64} />
      <Eq x={960} y={510} center start={wf(scene, 1, 'the sum leaves')} end={strip} tex={T`= \text{(a multiple of 20)} + ${gc(T`\text{outer total}`)}`} size={64} />
      <Label x={160} y={275} center={false} size={52} color={C.muted} start={strip}>square, and its remainder after ÷ 20</Label>
      {REMS.map((r, i) => {
        const x = 156 + i * 162;
        return (
          <Win key={i} from={strip + i * 2}>
            <div style={{ position: 'absolute', left: x, top: 355, width: 150, height: 190, borderRadius: 22, background: '#fff', border: `5px solid ${f >= l3[i] ? GRN : C.line}`, boxSizing: 'border-box' }} />
            <Eq x={x + 75} y={368} center start={0} tex={T`${i + 1}^2`} size={56} />
            <Label x={x + 75} y={450} size={68} weight={900} color={GRN} start={l3[i]}>{r}</Label>
          </Win>
        );
      })}
      <Eq x={960} y={580} center start={L4 + 4} end={L5} tex={T`(k + 10)^2 = k^2 + 20k + 100`} size={60} />
      <Chip x={960} y={690} center start={wf(scene, 3, 'pattern repeats')} end={L5} color={AMB} soft size={56}>the pattern repeats</Chip>
      <Label x={960} y={590} start={line} size={56} weight={900}>outer total: 2 to 18</Label>
      {Array.from({ length: 17 }, (_, k) => k + 2).map((t, i) => {
        const on = t in keep && f >= keep[t];
        return (
          <Win key={t} from={line + i * 2}>
            <div style={{ position: 'absolute', left: 190 + i * 91, top: 700, width: 84, height: 84, borderRadius: 42, background: on ? OK : '#fff', color: on ? '#fff' : MET, border: `4px solid ${on ? OK : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{t}</div>
          </Win>
        );
      })}
    </>
  );
};

// ---------- solution 1: one row per outer total ----------
const SqChip: React.FC<{ x: number; y: number; n: number; r: number; start: number; hit?: boolean; hitAt?: number }> = ({ x, y, n, r, start, hit = false, hitAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = hit && f >= hitAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 225, height: 124, borderRadius: 22, background: on ? OK : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? OK : C.line}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.05, opacity: ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start))})` }}>
      <div style={{ fontSize: 56, fontWeight: 900 }}>{n}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: on ? '#fff' : MET }}>rem. {r}</div>
    </div>
  );
};
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const each = wf(scene, 0, 'test each one');
  const Y = (i: number) => 262 + i * 148;
  const row = (i: number) => {
    const l = i + 1;
    const t = [4, 5, 9, 16][i];
    const said = ['four', 'five', 'nine', 'sixteen'][i];
    return { l, t, at: wf(scene, l, `total of ${said}`) };
  };
  const R = [0, 1, 2, 3].map(row);
  const rng = [wf(scene, 1, 'four hundred four'), wf(scene, 2, 'five hundred five'), wf(scene, 3, 'nine hundred nine'), wf(scene, 4, 'reaches')];
  const top9 = wf(scene, 3, 'one thousand eighty nine');
  const cands: [number, number][][] = [[[441, 1], [484, 4], [529, 9], [576, 16]], [[529, 9], [576, 16], [625, 5], [676, 16]], [[961, 1], [1024, 4], [1089, 9]], [[1681, 1], [1764, 4]]];
  const others = [wf(scene, 1, 'only square'), wf(scene, 2, 'this time'), rng[2] + 20, wf(scene, 4, 'two squares')];
  const hitAt = [wf(scene, 1, 'four hundred eighty four'), wf(scene, 2, 'six hundred twenty five'), top9, INF];
  const hit = [484, 625, 1089, 0];
  const none = wf(scene, 4, 'no match');
  return (
    <>
      <Chip x={60} y={160} start={wf(scene, 0, 'anywhere')} color={VIO} soft size={52}>101 × outer total, plus 0 to 180</Chip>
      {R.map(({ t, at: a }, i) => (
        <Win key={t}>
          <Chip x={60} y={Y(i) + 22} start={each + i * 6} color={GRN} soft={f < a} size={52}>total {t}</Chip>
          <Label x={340} y={Y(i) + 28} center={false} size={56} start={rng[i]}>{101 * t} to {i === 2 ? (<RangeTop start={top9} v="1089" />) : 101 * t + 180}</Label>
          {cands[i].map(([n, r], k) => (
            <SqChip key={n} x={740 + k * 240} y={Y(i)} n={n} r={r} start={n === hit[i] ? hitAt[i] : others[i] + k * 4} hit={n === hit[i]} hitAt={hitAt[i]} />
          ))}
          <Chip x={1720} y={Y(i) + 20} start={i === 3 ? none : hitAt[i] + 6} color={i === 3 ? RED : OK} size={60}>{i === 3 ? '✗' : '✓'}</Chip>
        </Win>
      ))}
    </>
  );
};
const RangeTop: React.FC<{ start: number; v: string }> = ({ start, v }) => {
  const f = useCurrentFrame();
  return <span>{f >= start ? v : '…'}</span>;
};

// ---------- solution 1: counting ----------
const Count: SceneComponent = ({ scene }) => {
  const s4 = [wf(scene, 0, 'one and three'), wf(scene, 0, 'two and two'), wf(scene, 0, 'three and one')];
  const t5 = wf(scene, 1, 'total five'), p5 = wf(scene, 1, 'four pairs');
  const t9 = wf(scene, 1, 'total nine'), p9 = wf(scene, 1, 'eight pairs');
  const mid = wf(scene, 2, 'one middle digit');
  const d = wf(scene, 3, 'fifteen');
  const end = lineEnd(scene, 3);
  const nine = pairs(9, 1, 8);
  return (
    <>
      <Chip x={1608} y={145} start={wf(scene, 0, 'no zeros')} color={RED} soft size={48}>no zeros</Chip>
      <Label x={130} y={170} center={false} size={56} color={GRN} start={wf(scene, 0, 'total four')}>total 4</Label>
      <PairList x={140} y={245} pairs={pairs(4, 1, 3)} starts={s4} color={GRN} />
      <Chip x={380} y={245} start={wf(scene, 1, 'three pairs')} color={GRN} soft size={52}>3 pairs</Chip>
      <Label x={700} y={170} center={false} size={56} color={GRN} start={t5}>total 5</Label>
      <PairList x={710} y={245} pairs={pairs(5, 1, 4)} starts={spread(4, t5 + 8, p5)} color={GRN} />
      <Chip x={950} y={245} start={p5} color={GRN} soft size={52}>4 pairs</Chip>
      <Label x={1220} y={170} center={false} size={56} color={GRN} start={t9}>total 9</Label>
      <PairList x={1230} y={245} pairs={nine.slice(0, 4)} starts={spread(8, t9 + 8, p9).slice(0, 4)} color={GRN} />
      <PairList x={1430} y={245} pairs={nine.slice(4)} starts={spread(8, t9 + 8, p9).slice(4)} color={GRN} />
      <Chip x={1608} y={245} start={p9} color={GRN} soft size={52}>8 pairs</Chip>
      <Chip x={90} y={530} start={mid} color={VIO} soft size={48}>484 = 404 + 20 × 4</Chip>
      <Chip x={660} y={530} start={mid + 6} color={VIO} soft size={48}>625 = 505 + 20 × 6</Chip>
      <Chip x={1230} y={530} start={mid + 12} color={VIO} soft size={48}>1089 = 909 + 20 × 9</Chip>
      <EqSplit x={960} y={645} center size={72} parts={[[T`3`, wf(scene, 2, 'three plus')], [T`{}+ 4`, wf(scene, 2, 'plus four')], [T`{}+ 8`, wf(scene, 2, 'plus eight')], [T`{}={}`, wf(scene, 2, 'and get')], [T`15`, d]]} lastColor={OK} />
      <ChoiceRow x={520} y={765} size={56} start={d - 6} greenAt={d} />
      <Confetti x={960} y={600} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: last digits ----------
const Dot: React.FC<{ x: number; y: number; v: number; start: number; off?: number; win?: number }> = ({ x, y, v, start, off = INF, win = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const good = f >= win;
  const bad = f >= off;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 100, borderRadius: 24, background: good ? OK : '#fff', color: good ? '#fff' : bad ? MET : C.ink, border: `4px solid ${good ? OK : bad ? RED : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, start, 6) * (bad ? 0.65 : 1), transform: `scale(${Math.min(1, pop(f, start))})` }}>
      {v}
      {bad && <div style={{ position: 'absolute', left: 10, top: 42, width: 82, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-30deg)' }} />}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5) + 22; // the list stays until "15 again" has been up 2 s
  const digs = [wf(scene, 1, 'zero'), wf(scene, 1, 'one'), wf(scene, 1, 'four'), wf(scene, 1, 'five'), wf(scene, 1, 'six'), wf(scene, 1, 'nine')];
  const nineAt = wf(scene, 1, 'nine totals');
  const off: Record<number, number> = {
    10: wf(scene, 2, 'ten'), 11: wf(scene, 2, 'eleven'), 15: wf(scene, 2, 'fifteen'), 16: wf(scene, 2, 'sixteen'),
    6: wf(scene, 3, "isn't a multiple"), 14: wf(scene, 4, 'fails'),
  };
  const win = wf(scene, 4, 'are left');
  return (
    <>
      <Eq x={100} y={155} end={L6} start={wf(scene, 0, 'twenty times')} tex={T`\text{sum} = 101 \times ${gc(T`\text{outer total}`)} + 20 \times ${vc(T`\text{middle}`)}`} size={60} />
      <Chip x={1420} y={160} start={wf(scene, 0, 'ends in zero')} end={L6} color={VIO} soft size={48}>20 × … ends in 0</Chip>
      <Win to={L6}>
        <Chip x={100} y={262} start={wf(scene, 0, 'last digit')} color={GRN} soft size={48}>last digit of the square = last digit of the outer total</Chip>
        <Label x={100} y={380} center={false} size={52} color={C.muted} start={wf(scene, 1, 'squares only')}>squares end in</Label>
        {[0, 1, 4, 5, 6, 9].map((v, i) => <Dot key={v} x={500 + i * 130} y={362} v={v} start={digs[i]} />)}
        <Label x={100} y={505} center={false} size={52} color={C.muted} start={nineAt}>9 totals to test</Label>
        {[4, 5, 6, 9, 10, 11, 14, 15, 16].map((v, i) => (
          <Dot key={v} x={500 + i * 130} y={487} v={v} start={nineAt + i * 3} off={off[v] ?? INF} win={[4, 5, 9].includes(v) ? win : INF} />
        ))}
        {([[10, '1024, 1089, 1156', 'ten'], [11, '1156, 1225', 'eleven'], [15, '1521, 1600, 1681', 'fifteen'], [16, '1681, 1764', 'sixteen']] as const).map(([t, list, w], i) => (
          <Label key={t} x={i % 2 ? 1090 : 100} y={650 + (i >> 1) * 92} center={false} size={56} start={wf(scene, 2, w)} end={L4}><span style={{ color: RED }}>total {t}:</span> {list}</Label>
        ))}
        <Label x={100} y={654} center={false} size={56} start={L4 + 4}>total 6:</Label>
        <EqSplit x={420} y={648} size={60} parts={[[T`676 - 606`, wf(scene, 3, 'six hundred seventy six')], [T`{}= 70`, wf(scene, 3, 'seventy more')], [T`\text{, not a multiple of } 20`, off[6]]]} />
        <Label x={100} y={759} center={false} size={56} start={at(scene, 4)}>total 14:</Label>
        <EqSplit x={420} y={753} size={60} parts={[[T`1444 - 1414`, wf(scene, 4, 'needs')], [T`{}= 30`, wf(scene, 4, 'thirty')], [T`\text{, no}`, off[14]]]} />
        <Chip x={1350} y={745} start={wf(scene, 4, 'fifteen numbers')} color={OK} size={56}>15 again ✓</Chip>
      </Win>
      <Chip x={960} y={300} center start={L6 + 4} color={VIO} size={56}>When to use it</Chip>
      <Label x={960} y={450} start={wf(scene, 5, 'rather make a list')} size={64} weight={900}>You'd rather make a list</Label>
      <Label x={960} y={555} start={wf(scene, 5, 'than work')} size={56} color={C.muted}>than work with remainders</Label>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 335;
const CPOS = [[50, 140], [990, 140], [50, 500], [990, 500]];
const TrapCard: React.FC<{ i: number; start: number; dimAt?: number; val: string; strikeAt: number; children: React.ReactNode }> = ({ i, start, dimAt = INF, val, strikeAt, children }) => {
  const [x, y] = CPOS[i];
  return (
    <>
      <Card x={x} y={y} w={CW} h={CH} start={start} dimAt={dimAt} dim={0.45} />
      <Win from={start} dimAt={dimAt}>
        <div style={{ position: 'absolute', left: x, top: y }}>
          <Chip x={28} y={24} start={start} color={RED} size={56}>{val}</Chip>
          <Strike x={20} y={66} w={180} start={strikeAt} color={C.ink} />
          {children}
        </div>
      </Win>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const a = wf(scene, 0, 'seven');
  const b = wf(scene, 2, 'eight');
  const c = wf(scene, 3, 'eleven');
  const e = wf(scene, 4, 'sixteen');
  const aFix = wf(scene, 1, 'one hundred ninety eight');
  const bFix = wf(scene, 2, 'missing');
  const cFix = wf(scene, 3, 'one hundred sixty four');
  const eFix = wf(scene, 5, 'ends in zero');
  return (
    <>
      <TrapCard i={0} start={a} dimAt={L(2)} val="A 7" strikeAt={aFix}>
        <Chip x={240} y={28} start={wf(scene, 0, 'missed')} color={RED} soft size={48}>missed 1089</Chip>
        <Strike x={240} y={64} w={360} start={aFix} />
        <Eq x={36} y={135} start={wf(scene, 0, 'three plus four')} tex={T`3 + 4 = 7`} size={60} />
        <Label x={36} y={240} center={false} size={56} color={OK} start={aFix}>198 + 891 <span style={{ opacity: 1 }}><RangeTop start={wf(scene, 1, 'one thousand eighty nine')} v="= 1089 ✓" /></span></Label>
      </TrapCard>
      <TrapCard i={1} start={b} dimAt={L(3)} val="B 8" strikeAt={bFix}>
        <Chip x={240} y={28} start={wf(scene, 2, 'only')} color={RED} soft size={48}>only 1089</Chip>
        <Strike x={240} y={64} w={300} start={bFix} />
        <Label x={36} y={135} center={false} size={56} start={wf(scene, 2, 'one thousand eighty nine')}>1089: 8 pairs</Label>
        <Label x={36} y={240} center={false} size={56} color={OK} start={bFix}>+ the other two cases ✓</Label>
      </TrapCard>
      <TrapCard i={2} start={c} dimAt={L(4)} val="C 11" strikeAt={cFix}>
        <Chip x={260} y={28} start={wf(scene, 3, 'leaving out')} color={RED} soft size={48}>left out 625</Chip>
        <Strike x={260} y={64} w={340} start={cFix} />
        <Eq x={36} y={135} start={wf(scene, 3, 'six hundred twenty five')} tex={T`3 + 8 = 11`} size={60} />
        <Label x={36} y={240} center={false} size={56} color={OK} start={cFix}>164 + 461 = 625 ✓</Label>
      </TrapCard>
      <TrapCard i={3} start={e} val="E 16" strikeAt={eFix}>
        <Chip x={260} y={28} start={wf(scene, 4, 'ninth pair')} color={RED} soft size={48}>9th pair: 9 + 0</Chip>
        <Strike x={260} y={64} w={400} start={eFix} />
        <Eq x={36} y={135} start={wf(scene, 4, 'ninth pair') + 8} tex={T`3 + 4 + 9 = 16`} size={60} />
        <Label x={36} y={240} center={false} size={52} color={RED} start={wf(scene, 5, 'nine hundred ninety')}>990 ends in 0</Label>
        <Chip x={470} y={228} start={wf(scene, 5, 'eight pairs')} color={OK} soft size={52}>8 pairs ✓</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarBoard: React.FC<{ start: number; revAt: number; rules: number; cube: number; five: number; how: number }> = ({ start, revAt, rules, cube, five, how }) => (
  <>
    <Chip x={60} y={175} start={start} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={420} y={300} start={start} revAt={revAt} />
    <Chip x={780} y={250} start={rules} color={RED} soft size={56}>ones digit ≠ 0</Chip>
    <Chip x={780} y={380} start={cube} color={AMB} soft size={56}>sum = a perfect cube</Chip>
    <Eq x={810} y={500} start={five} tex={T`\text{like } 5 \times 5 \times 5`} size={60} />
    <Win from={how}>
      <div style={{ ...panel, left: 780, top: 620 }}>How many?</div>
    </Win>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <VarBoard start={0} revAt={wf(scene, 0, 'its reverse')} rules={wf(scene, 0, 'ones digit not zero')} cube={wf(scene, 1, 'perfect cube')} five={wf(scene, 1, 'five times')} how={wf(scene, 1, 'how many')} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarBoard start={-100} revAt={-999} rules={-100} cube={-100} five={-100} how={-100} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

const CUBES = [216, 343, 512, 729, 1000, 1331, 1728];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L7 = at(scene, 6);
  const seven = wf(scene, 0, 'seven cubes');
  const pick = wf(scene, 1, 'three hundred forty three');
  const works = wf(scene, 2, 'it works');
  const miss = wf(scene, 3, 'all miss');
  const two = wf(scene, 5, 'two');
  const end = lineEnd(scene, 5);
  const misses = [T`216 < 606`, T`512 - 202 = 310`, T`729 < 909`, T`1000 < 1010`, T`1331 - 1111 = 220`, T`1728 - 808 = 920,\;\; 1728 < 1818`];
  return (
    <>
      <Label x={60} y={160} center={false} size={52} color={C.muted} start={wf(scene, 0, 'more than')} end={L7}>sum: from 202 to 1998</Label>
      {CUBES.map((v, i) => {
        const hit = v === 343 && f >= pick;
        const ok = v === 343 && f >= works;
        const out = v !== 343 && f >= miss;
        return (
          <Win key={v} from={seven + i * 3} to={L7}>
            <div style={{ position: 'absolute', left: 70 + i * 256, top: 240, width: 230, height: 100, borderRadius: 24, background: ok ? OK : '#fff', color: ok ? '#fff' : out ? MET : C.ink, border: `5px solid ${ok ? OK : hit ? AMB : out ? RED : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{v}{ok ? ' ✓' : out ? ' ✗' : ''}</div>
          </Win>
        );
      })}
      <Win to={L5}>
        <Eq x={100} y={400} start={wf(scene, 1, 'outer total is three')} tex={T`\text{ends in } 3 \;\to\; ${gc(T`\text{outer total} = 3`)}`} size={60} />
        <Eq x={1090} y={400} start={wf(scene, 1, 'thirteen')} tex={T`101 \times 13 = 1313`} size={60} />
        <Chip x={1625} y={404} start={wf(scene, 1, 'too big')} color={RED} soft size={48}>too big</Chip>
        <EqSplit x={100} y={510} size={60} parts={[[T`343 - 303`, wf(scene, 2, 'take away')], [T`{}= 40`, wf(scene, 2, 'forty')], [T`\text{, a multiple of } 20 \;\checkmark`, wf(scene, 2, 'multiple of twenty')]]} />
        {misses.map((m, i) => <Eq key={m} x={i < 3 ? 130 : 760} y={608 + (i % 3) * 72} start={miss + i * 8} tex={m} size={58} />)}
        <Chip x={1420} y={640} start={wf(scene, 3, 'one hundred eighty')} color={RED} soft size={48}>more than 180</Chip>
      </Win>
      <Win from={L5} to={L7}>
        <Label x={960} y={420} start={wf(scene, 4, 'outer pairs')} size={60} weight={900} color={GRN}>outer pairs that add to 3</Label>
        <Eq x={960} y={520} center start={wf(scene, 4, 'add to three')} end={two} tex={T`{?} + {?} = 3`} size={72} />
        <Chip x={960} y={640} center start={wf(scene, 4, 'no zeros')} end={two} color={RED} soft size={52}>no zeros</Chip>
        <PairChip x={760} y={525} a={1} b={2} start={two} color={GRN} />
        <PairChip x={1030} y={525} a={2} b={1} start={two + 5} color={GRN} />
        <Chip x={960} y={735} center start={two} color={OK} size={64}>2 numbers</Chip>
      </Win>
      <Board cx={760} y={250} start={L7} digits={['1', '2', '2']} revAt={wf(scene, 6, 'plus')} sumAt={wf(scene, 6, 'three hundred forty three')} sum="343" />
      <PairChip x={1130} y={270} a={1} b={2} start={L7} color={GRN} />
      <PairChip x={1330} y={270} a={2} b={1} start={L7} color={GRN} />
      <Chip x={1120} y={360} start={L7} color={OK} size={64}>2 numbers</Chip>
      <Chip x={1120} y={600} start={wf(scene, 6, 'three hundred forty three') + 6} color={OK} size={64}>= 7 × 7 × 7 ✓</Chip>
      <Confetti x={960} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={175} start={0} size={60} weight={900}>Number + its reverse</Label>
    <Eq x={960} y={290} center start={wf(scene, 0, 'place value')} tex={T`101 \times ${gc(T`\text{outer total}`)} + 20 \times ${vc(T`\text{middle}`)}`} size={64} />
    <Chip x={960} y={420} center start={wf(scene, 0, 'only a few squares')} color={AMB} soft size={56}>only a few squares can fit</Chip>
    <Chip x={960} y={560} center start={wf(scene, 1, 'count')} color={VIO} soft size={56}>count pairs for each square → add the cases</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-form': Form,
  'sol1-twenty': Twenty,
  'sol1-test': Test,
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

// YouTube thumbnail (`<slug>-thumb`): "?" tiles over their reverse and "?²". No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: number) => (
    <div key={k} style={{ width: 132, height: 132, borderRadius: 24, background: c, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Flip, Add,', <span key="u" style={{ color: RED }}>Perfect?</span>]}>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 16 }}>{TOPC.map(tile)}</div>
        <div style={{ fontSize: 80, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        <div style={{ display: 'flex', gap: 16 }}>{TOPC.map(tile)}</div>
        <div style={{ width: 480, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ fontSize: 140, fontWeight: 900, color: C.ink, lineHeight: 1 }}>?²</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
