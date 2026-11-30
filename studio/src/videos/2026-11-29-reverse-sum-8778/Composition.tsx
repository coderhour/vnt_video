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

export const SLUG = '2026-11-29-reverse-sum-8778';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // outer pair
const OK = C.green;
const VIO = C.violet; // inner pair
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

// ---------- the addition board ----------
const TW = 140, PITCH = 156, ROWP = 160, SUMY = 336, BH = 476, BW = 4 * PITCH - 16;
const TOPC = [GRN, VIO, VIO, GRN];
const geo = (cx: number, y: number, sc: number) => ({
  left: cx - (BW * sc) / 2,
  right: cx + (BW * sc) / 2,
  col: (i: number) => cx - (BW * sc) / 2 + (i * PITCH + TW / 2) * sc,
  row: (r: number) => y + ([0, ROWP, SUMY][r] + TW / 2) * sc,
  top: (r: number) => y + [0, ROWP, SUMY][r] * sc,
  bottom: y + BH * sc,
  t: TW * sc,
});
type Hl = { c: number; r?: number; s: number; e?: number; color?: string };

const Board: React.FC<{
  cx: number; y: number; sc?: number; start?: number; end?: number; revAt?: number; sumAt?: number | number[]; sum?: string;
  q?: boolean; cols?: Hl[]; tiles?: Hl[]; ghost?: Hl & { d: string }; plain?: boolean;
}> = ({ cx, y, sc = 1, start = 0, end = INF, revAt = -999, sumAt = INF, sum = '8778', q = false, cols = [], tiles = [], ghost, plain = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const W0 = BW;
  const revP = ease(f, revAt, 26);
  const drop = ease(f, revAt, 12), swap = ease(f, revAt + 10, 16);
  const sumStarts = Array.isArray(sumAt) ? sumAt : [0, 1, 2, 3].map(() => sumAt);
  const lineAt = Math.min(...sumStarts, revAt + 24);
  return (
    <div style={{ position: 'absolute', left: cx - (W0 * sc) / 2, top: y, width: W0, height: BH, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {cols.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={k} style={{ position: 'absolute', left: h.c * PITCH - 12, top: -14, width: TW + 24, height: BH + 28, boxSizing: 'border-box', border: `7px solid ${h.color ?? AMB}`, borderRadius: 30, background: 'rgba(245,159,10,0.10)', opacity: ease(f, h.s, 8) }} />
      ))}
      {[0, 1, 2, 3].map((i) => {
        const p = pop(f, start + i * 4);
        return (
          <div key={'t' + i} style={{ position: 'absolute', left: i * PITCH, top: 0, width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: ease(f, start + i * 4, 6), transform: `scale(${Math.min(1, p)})`, boxShadow: q ? `0 0 ${10 + 12 * Math.sin(f / 6 + i)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)' }}>
            {q ? <span style={{ color: '#fff', fontSize: 110, fontWeight: 900 }}>?</span> : plain ? null : Array.from({ length: i + 1 }, (_, d) => <span key={d} style={{ width: 16, height: 16, borderRadius: 8, background: '#fff', opacity: 0.9 }} />)}
          </div>
        );
      })}
      {f >= revAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: -92, top: ROWP + 10, fontSize: 110, fontWeight: 900, color: C.muted, opacity: revP }}>+</div>
          {[0, 1, 2, 3].map((i) => {
            const toCol = 3 - i;
            const lx = i * PITCH + (toCol - i) * PITCH * swap;
            const ty = ROWP * drop;
            return (
              <div key={'r' + i} style={{ position: 'absolute', left: lx, top: ty, width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: Math.min(1, revP * 3) * (revP < 1 ? 0.92 : 1), boxShadow: q ? `0 0 ${10 + 12 * Math.sin(f / 6 + i + 2)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)' }}>
                {q ? <span style={{ color: '#fff', fontSize: 110, fontWeight: 900 }}>?</span> : plain ? null : Array.from({ length: i + 1 }, (_, d) => <span key={d} style={{ width: 16, height: 16, borderRadius: 8, background: '#fff', opacity: 0.9 }} />)}
              </div>
            );
          })}
        </>
      )}
      {f >= lineAt - 2 && f >= revAt + 12 && (
        <div style={{ position: 'absolute', left: -100, top: ROWP + TW + 8, width: (W0 + 100) * ease(f, Math.max(lineAt - 2, revAt + 12), 14), height: 8, borderRadius: 4, background: C.ink }} />
      )}
      {[0, 1, 2, 3].map((i) =>
        f >= sumStarts[i] ? (
          <div key={'s' + i} style={{ position: 'absolute', left: i * PITCH, top: SUMY, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: C.ink, opacity: ease(f, sumStarts[i], 8), transform: `scale(${0.8 + 0.2 * ease(f, sumStarts[i], 10)})` }}>
            {sum[i]}
          </div>
        ) : null,
      )}
      {ghost && f >= ghost.s && f < (ghost.e ?? INF) && (
        <div style={{ position: 'absolute', left: ghost.c * PITCH, top: SUMY + TW + 24, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: RED, opacity: 0.8 * ease(f, ghost.s, 8), border: `6px dashed ${RED}`, borderRadius: 24, boxSizing: 'border-box' }}>
          {ghost.d}
        </div>
      )}
      {tiles.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'h' + k} style={{ position: 'absolute', left: h.c * PITCH - 8, top: [0, ROWP, SUMY][h.r ?? 0] - 8, width: TW + 16, height: TW + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? AMB}`, borderRadius: 30, opacity: ease(f, h.s, 8) }} />
      ))}
    </div>
  );
};

// ---------- question card and the answer chips ----------
const QTEXT = 'How many four-digit numbers with ones digit not 0 give 8778 when added to the number formed by reversing their digits?';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many {mk(m1, 'four-digit numbers with ones digit not 0')} give {mk(m3, '8778')} when added to the number formed by {mk(m2, 'reversing their digits')}?
    </div>
  );
};
const CHOICES = ['48', '49', '56', '63', '64'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const many = wf(scene, 0, 'how many');
  return (
    <>
      <Board cx={760} y={215} sc={1} q revAt={-999} sumAt={0} />
      <div style={{ position: 'absolute', left: 1230, top: 410, opacity: ease(f, many, 10), transform: `scale(${0.9 + 0.1 * ease(f, many, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = [wf(scene, 3, 'forty eight'), wf(scene, 3, 'forty nine'), wf(scene, 3, 'fifty six'), wf(scene, 3, 'sixty three'), wf(scene, 3, 'sixty four')];
  return (
    <>
      <Board cx={760 + 800 * k} y={215 - 40 * k} sc={1 - 0.4 * k} start={-100} revAt={-999} sumAt={-1} q={k < 0.5} />
      <QCard y={160} w={1300} sz={56} start={14} m1={wf(scene, 1, 'four digit number')} m2={wf(scene, 2, 'reversing its digits')} m3={wf(scene, 2, 'eight thousand')} />
      <ChoiceRow x={60} y={520} size={56} pulses={pulses} start={14} />
    </>
  );
};

// ---------- asked ----------
const DigTile: React.FC<{ x: number; y: number; d: string; color: string; start: number }> = ({ x, y, d, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: 20, background: color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start))})` }}>{d}</div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const becomes = wf(scene, 0, 'becomes');
  const seq = [wf(scene, 0, 'one two three four'), wf(scene, 0, 'one two three four', 1), wf(scene, 0, 'one two three four', 2), wf(scene, 0, 'one two three four', 3)];
  const rev = [wf(scene, 0, 'four three two one'), wf(scene, 0, 'four three two one', 1), wf(scene, 0, 'four three two one', 2), wf(scene, 0, 'four three two one', 3)];
  const g = geo(1450, 500, 0.6);
  const L2 = at(scene, 1);
  const real = wf(scene, 1, 'real four digit');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={355} size={48} />
      {/* L1: 1234 -> 4321 */}
      {[0, 1, 2, 3].map((i) => <DigTile key={'a' + i} x={100 + i * 110} y={560} d={String(i + 1)} color={TOPC[i]} start={seq[i]} />)}
      <Label x={640} y={575} center={false} size={64} color={C.muted} start={becomes}>→</Label>
      {[0, 1, 2, 3].map((i) => <DigTile key={'b' + i} x={730 + i * 110} y={560} d={String(4 - i)} color={TOPC[3 - i]} start={rev[i]} />)}
      {/* L2: the ones digit */}
      <Board cx={1450} y={500} sc={0.6} start={L2 - 4} revAt={L2 + 2}
        tiles={[{ c: 3, r: 0, s: wf(scene, 1, "can't be zero"), color: RED }, { c: 0, r: 1, s: real, color: OK }]} />
      <Chip x={g.col(3) - 20} y={g.top(0) - 80} start={wf(scene, 1, "can't be zero")} color={RED} size={52}>≠ 0</Chip>
      <Chip x={g.left - 20} y={g.top(1) + g.t + 34} start={real} color={OK} soft size={48}>real number</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={510} size={48} />
    <Board cx={1560} y={150} sc={0.45} start={-100} revAt={-999} sumAt={-1} plain />
    <Countdown scene={scene} seconds={5} x={1600} y={650} tick={TICK} />
  </>
);

// ---------- solution 1: column by column ----------
const BX = 480, BY = 215, BS = 1;
const RXX = 1180;
const SolBoard: React.FC<{ start?: number; revAt?: number; sumAt?: number | number[]; cols?: Hl[]; tiles?: Hl[]; ghost?: Hl & { d: string }; sum?: string }> = (p) => (
  <Board cx={BX} y={BY} sc={BS} start={-100} {...p} />
);
const SG = geo(BX, BY, BS);

const Outer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const o1 = wf(scene, 1, 'the outer pair', 1), i1 = wf(scene, 1, 'the inner pair', 1);
  const oc = wf(scene, 1, 'outer pair'), ic = wf(scene, 1, 'inner pair');
  void o1; void i1;
  const stack = wf(scene, 0, 'its reverse');
  const add = wf(scene, 0, 'and add');
  const tiles: Hl[] = [
    { c: 0, r: 0, s: oc, e: ic - 4, color: AMB }, { c: 3, r: 0, s: oc, e: ic - 4, color: AMB },
    { c: 1, r: 0, s: ic, e: L3, color: AMB }, { c: 2, r: 0, s: ic, e: L3, color: AMB },
    { c: 3, r: 0, s: L3 + 4, e: L4, color: AMB }, { c: 0, r: 1, s: wf(scene, 2, 'on top of the first', 3), e: L4, color: AMB },
    { c: 3, r: 2, s: wf(scene, 3, 'ends in'), color: AMB },
  ];
  const ones = wf(scene, 2, 'ones column');
  const thou = wf(scene, 4, 'thousands column');
  const tooBig = wf(scene, 4, 'too big');
  const final = wf(scene, 4, 'adds to eight', 2);
  const RY = 300;
  return (
    <>
      <SolBoard start={-2} revAt={stack} sumAt={add}
        cols={[{ c: 3, s: ones, e: L4 }, { c: 0, s: thou }]}
        tiles={tiles} />
      <Chip x={850} y={250} start={oc} color={GRN} size={52}>outer pair</Chip>
      <Chip x={850} y={335} start={ic} color={VIO} size={52}>inner pair</Chip>
      <Label x={SG.col(3)} y={SG.bottom + 14} start={ones} end={L4} size={52} color={AMB}>ones</Label>
      <Label x={SG.col(0)} y={SG.bottom + 14} start={thou} size={52} color={AMB}>thousands</Label>
      {/* L4: outer pair = 8 or 18 (fixed x so the strike and box can sit on a piece) */}
      <Eq x={RXX} y={RY} start={wf(scene, 3, 'outer pair')} tex={T`\text{outer pair} =`} size={56} />
      <Eq x={RXX + 385} y={RY} start={wf(scene, 3, 'adds to eight')} tex="8" size={56} />
      <Eq x={RXX + 470} y={RY} start={wf(scene, 3, 'eighteen')} tex={T`\text{or } 18`} size={56} />
      <Strike x={RXX + 460} y={RY + 36} w={190} start={tooBig + 6} />
      <Box x={RXX + 367} y={RY - 8} w={76} h={90} start={final} />
      {/* L5 */}
      <Eq x={RXX} y={RY + 110} start={wf(scene, 4, 'nine plus nine')} tex={T`9 + 9 =`} size={56} />
      <Eq x={RXX + 230} y={RY + 110} start={wf(scene, 4, 'eighteen')} tex="18" size={56} />
      <Eq x={RXX} y={RY + 220} start={wf(scene, 4, 'eighteen thousand', 1)} tex={T`18000 > 8778`} size={56} />
      <Chip x={RXX} y={RY + 320} start={tooBig} color={RED} size={52}>too big</Chip>
      <Chip x={RXX + 280} y={RY + 320} start={final} color={OK} size={52} soft>outer pair = 8</Chip>
      <div style={{ display: 'none' }}>{L2 + L5}</div>
    </>
  );
};

const Inner: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const RY = 300;
  const tens = 0;
  const sev = wf(scene, 0, 'seven or seventeen');
  const carry = wf(scene, 1, 'one carries');
  const out = wf(scene, 2, 'seventeen is out');
  const thouAt = wf(scene, 3, 'thousands column');
  const checks = wf(scene, 3, 'checks out');
  return (
    <>
      <SolBoard sumAt={-1} revAt={-999}
        cols={[{ c: 2, s: tens, e: L2 }, { c: 1, s: L2, e: L3 }, { c: 1, s: L3, e: L4 }]}
        tiles={[{ c: 2, r: 2, s: wf(scene, 0, 'tens column'), e: L2, color: AMB }, { c: 1, r: 2, s: wf(scene, 2, 'a seven there'), e: L4 - 20, color: OK }, { c: 0, r: 2, s: thouAt, color: OK }]}
        ghost={{ c: 1, d: '8', s: wf(scene, 2, 'an eight'), e: out + 40 }} />
      {/* L1 */}
      <Label x={SG.col(3)} y={SG.bottom + 14} start={wf(scene, 0, 'no carry')} end={L2} size={52} color={MET}>no carry</Label>
      <Eq x={RXX} y={RY} start={wf(scene, 0, 'inner pair')} tex={T`\text{inner pair} =`} size={56} />
      <Eq x={RXX + 385} y={RY} start={wf(scene, 0, 'seven or seventeen')} tex="7" size={56} />
      <Eq x={RXX + 470} y={RY} start={wf(scene, 0, 'seventeen')} tex={T`\text{or } 17`} size={56} />
      {/* L2 */}
      <Chip x={SG.col(1) - 36} y={SG.top(0) - 100} start={carry} end={L3} color={AMB} size={56}>1</Chip>
      <Eq x={RXX} y={RY + 110} start={wf(scene, 1, 'seventeen plus one')} tex={T`17 + 1 =`} size={56} />
      <Eq x={RXX + 270} y={RY + 110} start={wf(scene, 1, 'is eighteen', 1)} tex="18" size={56} />
      {/* L3 */}
      <Chip x={RXX} y={RY + 230} start={wf(scene, 2, 'an eight')} color={RED} soft size={52}>8 ≠ 7 ✗</Chip>
      <Strike x={RXX + 460} y={RY + 36} w={190} start={out} />
      {/* L4 */}
      <Box x={RXX + 367} y={RY - 8} w={76} h={90} start={wf(scene, 4 - 1, 'adds to seven')} />
      <Label x={SG.col(0)} y={SG.bottom + 14} start={thouAt} end={checks} size={52} color={MET}>no carry</Label>
      <Box x={SG.left - 24} y={SG.top(2) - 14} w={SG.right - SG.left + 48} h={SG.t + 28} start={checks} />
      <Chip x={SG.right + 40} y={SG.top(2) + 20} start={checks} color={OK} size={64}>✓</Chip>
    </>
  );
};

// ---------- solution 1: counting ----------
const LX = 100, RX2 = 1160, LY = 255;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const outer = pairs(8, 1, 7); // 1+7 .. 7+1
  const inner = pairs(7, 0, 7); // 0+7 .. 7+0
  const t2 = wf(scene, 1, 'two and six');
  const o0 = wf(scene, 1, 'one and seven');
  const oEnd = wf(scene, 1, 'seven and one');
  const oStarts = [o0, ...spread(6, t2, oEnd)];
  const i0 = wf(scene, 2, 'zero and seven', 0, 0, 0);
  const i1 = wf(scene, 2, 'seven and zero');
  const iStarts = spread(8, i0, i1);
  const g = wf(scene, 4, 'choice');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Label x={LX} y={165} center={false} size={56} color={GRN} start={0}>outer pair: 8</Label>
      <Chip x={LX + 460} y={158} start={wf(scene, 0, 'neither digit')} color={RED} soft size={48}>no zeros</Chip>
      <PairList x={LX} y={LY} pairs={outer} starts={oStarts} color={GRN} />
      <Chip x={LX + 290} y={LY + 3} start={wf(scene, 1, 'seven pairs')} color={GRN} soft size={52}>7 pairs</Chip>
      <Label x={RX2} y={165} center={false} size={56} color={VIO} start={wf(scene, 2, 'the inner pair')}>inner pair: 7</Label>
      <Chip x={RX2 + 440} y={158} start={wf(scene, 2, 'zero is fine')} color={OK} soft size={48}>0 is fine</Chip>
      <PairList x={RX2} y={LY} pairs={inner} starts={iStarts} color={VIO} />
      <Chip x={RX2 + 290} y={LY + 3} start={wf(scene, 2, 'eight pairs')} color={VIO} soft size={52}>8 pairs</Chip>
      <EqSplit x={700} y={420} size={76} parts={[[T`7 \times 8 =`, wf(scene, 3, 'seven times eight')], [T`56`, wf(scene, 4, 'fifty six')]]} lastColor={OK} />
      <ChoiceRow x={190} y={775} size={56} start={g - 8} greenAt={g} />
      <Confetti x={870} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: place value ----------
const S2X = 380, S2Y = 220, S2S = 0.6;
const S2G = geo(S2X, S2Y, S2S);
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const W1 = wf(scene, 0, 'a thousand');
  const W2 = wf(scene, 0, 'just one');
  const X0 = 100;
  const big = wf(scene, 2, 'the sum');
  return (
    <>
      <Board cx={S2X} y={S2Y} sc={S2S} start={-100} revAt={-999} sumAt={wf(scene, 3, 'ends in eight', 2)} plain
        tiles={[{ c: 0, r: 0, s: W1, e: L5, color: AMB }, { c: 3, r: 1, s: W2, e: L5, color: AMB }, { c: 3, r: 2, s: wf(scene, 3, 'ends in eight'), e: L5, color: AMB }]} />
      <Chip x={S2G.col(0) - 90} y={S2G.top(0) - 84} start={W1} end={L6} color={AMB} size={52}>× 1000</Chip>
      <Chip x={S2G.right + 30} y={S2G.row(1) - 40} start={W2} end={L6} color={AMB} size={52}>× 1</Chip>
      <Win from={0} to={L5}>
        <Eq x={790} y={200} start={wf(scene, 1, 'outer digit')} tex={T`\text{outer digit: } 1000 + 1 = 1001 \text{ times}`} size={56} />
      </Win>
      <Eq x={790} y={290} start={wf(scene, 1, 'inner digit')} end={L5} tex={T`\text{inner digit: } 110 \text{ times}`} size={56} />
      <Eq x={100} y={520} start={big} end={L5} tex={T`\text{sum} = 1001 \times`} size={60} />
      <Eq x={550} y={520} start={wf(scene, 2, 'outer total')} end={L5} tex={gc(T`\text{outer total}`)} size={60} />
      <Eq x={920} y={520} start={wf(scene, 2, 'plus')} end={L5} tex={T`+ 110 \times`} size={60} />
      <Eq x={1170} y={520} start={wf(scene, 2, 'inner total')} end={L5} tex={vc(T`\text{inner total}`)} size={60} />
      <Chip x={930} y={620} start={wf(scene, 3, 'ends in zero')} end={L5} color={AMB} soft size={52}>ends in 0</Chip>
      <Chip x={1280} y={620} start={wf(scene, 3, 'eighteen')} end={L5} color={RED} soft size={52}>18 → too big</Chip>
      <Eq x={X0} y={700} start={wf(scene, 3, "so it's")} end={L5} tex={gc(T`\text{outer total} = 8`)} size={60} />
      {/* L5 */}
      <EqSplit x={100} y={520} end={L6} parts={[[T`8778 - 1001 \times 8 =`, wf(scene, 4, 'take away')], [T`8778 - 8008 =`, wf(scene, 4, 'eight thousand eight')], [T`770`, wf(scene, 4, 'seven hundred seventy')]]} />
      <EqSplit x={100} y={620} end={L6} parts={[[T`770 =`, wf(scene, 4, 'is left')], [T`110 \times 7`, wf(scene, 4, 'one hundred ten')]]} />
      <Eq x={100} y={720} start={wf(scene, 4, 'ten times seven')} end={L6} tex={vc(T`\text{inner total} = 7`)} size={60} />
      <Box x={76} y={704} w={670} h={112} start={wf(scene, 4, 'ten times seven')} end={L6} />
      {/* L6 */}
      <Chip x={960} y={560} center start={L6} color={VIO} size={52}>When to use it</Chip>
      <Label x={960} y={650} start={wf(scene, 5, 'any time')} size={52} weight={900}>A number meets its own reverse</Label>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 300;
const CPOS = [[50, 150], [990, 150], [50, 470], [990, 470]];
const TrapHead: React.FC<{ x: number; y: number; start: number; val: string; strike?: number; dimAt?: number }> = ({ x, y, start, val, strike = INF, dimAt = INF }) => (
  <>
    <Chip x={x + 28} y={y + 24} start={start} color={RED} size={56}>{val}</Chip>
    <Strike x={x + 20} y={y + 58} w={180} start={strike} end={dimAt} color={C.ink} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [E, B, A, D] = CPOS;
  const dim = (k: number) => L(k);
  const zero = wf(scene, 1, 'bans zero');
  return (
    <>
      {/* E 64 */}
      <Card x={E[0]} y={E[1]} w={CW} h={CH} start={wf(scene, 0, 'sixty four')} dimAt={dim(2)} dim={0.45} />
      <Win from={wf(scene, 0, 'sixty four')} dimAt={dim(2)}>
        <TrapHead x={E[0]} y={E[1]} start={wf(scene, 0, 'sixty four')} val="E 64" strike={zero} />
        <Chip x={E[0] + 28} y={E[1] + 120} start={wf(scene, 0, 'letting the last digit')} color={GRN} soft size={48}>outer pairs</Chip>
        <Chip x={E[0] + 360} y={E[1] + 120} start={wf(scene, 0, 'eight and zero')} color={RED} size={48}>8 + 0</Chip>
        <Strike x={E[0] + 350} y={E[1] + 156} w={170} start={zero + 8} color={C.ink} />
        <Strike x={E[0] + 28} y={E[1] + 232} w={290} start={zero} color={C.ink} />
        <EqSplit x={E[0] + 28} y={E[1] + 195} size={56} parts={[[T`8 \times 8 =`, wf(scene, 1, 'eight outer pairs')], [T`64`, wf(scene, 1, 'is sixty four')]]} />
        <Label x={E[0] + 470} y={E[1] + 25} center={false} size={48} color={RED} start={zero}>ones digit ≠ 0</Label>
      </Win>
      {/* B 49 */}
      <Card x={B[0]} y={B[1]} w={CW} h={CH} start={wf(scene, 2, 'forty nine')} dimAt={dim(4)} dim={0.45} />
      <Win from={wf(scene, 2, 'forty nine')} dimAt={dim(4)}>
        <TrapHead x={B[0]} y={B[1]} start={wf(scene, 2, 'forty nine')} val="B 49" strike={wf(scene, 3, 'is fine')} />
        <Chip x={B[0] + 28} y={B[1] + 120} start={wf(scene, 2, 'inner pair zero')} color={VIO} soft size={48}>inner pairs</Chip>
        <PairChip x={B[0] + 400} y={B[1] + 114} a={0} b={7} start={wf(scene, 2, 'zero and seven')} color={VIO} ghost />
        <EqSplit x={B[0] + 28} y={B[1] + 195} size={56} end={dim(3)} parts={[[T`7 \times 7 =`, wf(scene, 2, 'seven times seven')], [T`49`, wf(scene, 2, 'seven times seven', 2)]]} />
      </Win>
      <Win from={wf(scene, 3, 'a middle zero')} dimAt={dim(4)}>
        <Eq x={B[0] + 28} y={B[1] + 190} start={wf(scene, 3, 'one thousand seventy seven')} tex={T`1077 + 7701 = 8778`} size={56} color={OK} />
        <Chip x={B[0] + 700} y={B[1] + 20} start={wf(scene, 3, 'is fine')} color={OK} size={52}>✓</Chip>
      </Win>
      {/* A 48 */}
      <Card x={A[0]} y={A[1]} w={CW} h={CH} start={wf(scene, 4, 'forty eight')} dimAt={dim(6)} dim={0.45} />
      <Win from={wf(scene, 4, 'forty eight')} dimAt={dim(6)}>
        <TrapHead x={A[0]} y={A[1]} start={wf(scene, 4, 'forty eight')} val="A 48" strike={wf(scene, 5, 'is fine')} />
        <Chip x={A[0] + 28} y={A[1] + 120} start={wf(scene, 4, 'outer digits')} color={GRN} soft size={48}>outer pairs</Chip>
        <PairChip x={A[0] + 400} y={A[1] + 114} a={4} b={4} start={wf(scene, 5, 'four and four')} color={GRN} ghost />
        <EqSplit x={A[0] + 28} y={A[1] + 195} size={56} end={dim(5)} parts={[[T`6 \times 8 =`, wf(scene, 4, 'six pairs')], [T`48`, wf(scene, 4, 'times eight')]]} />
        <Eq x={A[0] + 28} y={A[1] + 190} start={wf(scene, 5, 'four thousand seventy four')} tex={T`4074 + 4704 = 8778`} size={56} color={OK} />
        <Chip x={A[0] + 700} y={A[1] + 20} start={wf(scene, 5, 'is fine')} color={OK} size={52}>✓</Chip>
      </Win>
      {/* D 63 */}
      <Card x={D[0]} y={D[1]} w={CW} h={CH} start={wf(scene, 6, 'sixty three')} />
      <Win from={wf(scene, 6, 'sixty three')}>
        <TrapHead x={D[0]} y={D[1]} start={wf(scene, 6, 'sixty three')} val="D 63" strike={wf(scene, 7, 'not nine')} />
        <Chip x={D[0] + 28} y={D[1] + 120} start={wf(scene, 6, 'nine options')} color={RED} soft size={48}>adds to 8: 9 options</Chip>
        <Strike x={D[0] + 20} y={D[1] + 156} w={560} start={wf(scene, 7, 'not nine')} />
        <Chip x={D[0] + 400} y={D[1] + 195} start={wf(scene, 7, 'eight options')} color={OK} soft size={48}>7 → 8 options</Chip>
        <Strike x={D[0] + 28} y={D[1] + 232} w={290} start={wf(scene, 7, 'not nine')} color={C.ink} />
        <EqSplit x={D[0] + 28} y={D[1] + 195} size={56} parts={[[T`7 \times 9 =`, wf(scene, 7, 'seven times nine')], [T`63`, wf(scene, 7, 'is sixty three')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VG = geo(760, 230, 0.9);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 1, 'six thousand');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Board cx={760} y={230} sc={0.9} start={0} revAt={wf(scene, 0, 'its reverse')} sumAt={q} sum="6325" plain />
      <Chip x={1100} y={180} start={wf(scene, 0, 'ones digit not zero')} color={RED} soft size={52}>ones digit ≠ 0</Chip>
      <div style={{ position: 'absolute', left: 1100, top: 270, opacity: ease(f, wf(scene, 1, 'how many'), 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={760} y={230} sc={0.9} start={-100} revAt={-999} sumAt={-1} sum="6325" plain />
    <Chip x={1100} y={180} start={0} color={RED} soft size={52}>ones digit ≠ 0</Chip>
    <div style={{ position: 'absolute', left: 1100, top: 270, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900 }}>How many?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={650} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const L5 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const VX = 380, VY = 190, VS = 0.6;
  const VGG = geo(VX, VY, VS);
  const outerStarts = spread(4, wf(scene, 3, 'one and four'), wf(scene, 3, 'four and one'));
  const innerStarts = spread(7, wf(scene, 2, 'three and nine'), wf(scene, 2, 'nine and three'));
  return (
    <>
      <Win from={0} to={L3}>
        <Board cx={VX} y={VY} sc={VS} start={-100} revAt={-999} sumAt={-1} sum="6325" plain
          tiles={[{ c: 3, r: 2, s: wf(scene, 0, 'ends in five'), color: AMB }]} />
        <Eq x={700} y={200} start={wf(scene, 0, 'outer pair')} tex={T`\text{outer pair} = 5`} size={56} />
        <Eq x={700} y={300} start={wf(scene, 0, 'fifteen')} tex={T`15`} size={56} color={RED} />
        <Chip x={880} y={290} start={wf(scene, 0, 'way too big')} color={RED} soft size={48}>too big</Chip>
        <Eq x={100} y={520} start={wf(scene, 1, 'take away')} tex={T`6325 - 1001 \times 5 =`} size={56} />
        <Eq x={760} y={520} start={wf(scene, 1, 'five thousand five')} tex={T`6325 - 5005 =`} size={56} />
        <Eq x={1300} y={520} start={wf(scene, 1, 'three hundred twenty')} tex={T`1320`} size={56} />
        <Eq x={100} y={630} start={wf(scene, 1, 'is left')} tex={T`1320 =`} size={56} />
        <Eq x={330} y={630} start={wf(scene, 1, 'one hundred ten')} tex={T`110 \times 12`} size={56} />
      </Win>
      <Win from={L3}>
        <Label x={LX} y={165} center={false} size={56} color={VIO} start={L3}>inner pair: 12</Label>
        <PairList x={LX + 0} y={LY} pairs={pairs(12, 3, 9)} starts={innerStarts} color={VIO} />
        <Chip x={LX + 290} y={LY + 3} start={wf(scene, 2, 'seven pairs')} color={VIO} soft size={52}>7 pairs</Chip>
      </Win>
      <Win from={at(scene, 3)}>
        <Label x={RX2} y={165} center={false} size={56} color={GRN} start={at(scene, 3)}>outer pair: 5</Label>
        <Chip x={RX2 + 400} y={158} start={wf(scene, 3, 'no zeros')} color={RED} soft size={48}>no zeros</Chip>
        <PairList x={RX2} y={LY} pairs={pairs(5, 1, 4)} starts={outerStarts} color={GRN} />
        <Chip x={RX2 + 290} y={LY + 3} start={wf(scene, 3, 'four pairs')} color={GRN} soft size={52}>4 pairs</Chip>
      </Win>
      <EqSplit x={620} y={420} size={76} parts={[[T`4 \times 7 =`, wf(scene, 4, 'four outer pairs')], [T`28`, wf(scene, 5, 'twenty eight')]]} lastColor={OK} end={INF} />
      <Chip x={870} y={560} center start={wf(scene, 5, 'twenty eight')} color={OK} size={64}>28 numbers</Chip>
      <Confetti x={870} y={640} start={end} seed={9} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{VGG.t + L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={165} start={0} size={60} weight={900}>Number + its reverse</Label>
      <Label x={960} y={245} start={wf(scene, 0, 'team up')} size={56} weight={800} color={GRN}>the digits team up in pairs</Label>
      <Board cx={960} y={340} sc={0.75} start={-100} revAt={-999} sumAt={-1} plain />
      <Chip x={960} y={725} center start={wf(scene, 1, 'fixed total')} end={INF} color={VIO} soft size={56}>fixed total → count pairs → multiply</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy reversing!" />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-outer': Outer,
  'sol1-inner': Inner,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the addition board with "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: string | number) => (
    <div key={k} style={{ width: 108, height: 108, borderRadius: 20, background: c, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Forwards +', <span key="u" style={{ color: RED }}>Backwards?</span>]}>
      <div style={{ position: 'relative', width: 580, height: 600, paddingLeft: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 14 }}>{TOPC.map((c, i) => tile(c, i))}</div>
        <div style={{ fontSize: 80, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        <div style={{ display: 'flex', gap: 14 }}>{[...TOPC].reverse().map((c, i) => tile(c, i))}</div>
        <div style={{ width: 540, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: 14, color: C.ink, lineHeight: 1 }}>8778</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
