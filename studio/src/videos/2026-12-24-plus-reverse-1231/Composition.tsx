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

export const SLUG = '2026-12-24-plus-reverse-1231';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // middle digit
const OK = C.green;
const VIO = C.violet; // outer digits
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

// ---------- the addition board: 3-digit number + its reverse, 4 sum columns ----------
const TW = 140, PITCH = 156, ROWP = 160, SUMY = 336, BH = 476, BW = 4 * PITCH - 16;
const TOPC = ['', VIO, GRN, VIO]; // columns 1..3 hold the number; column 0 is only the sum's thousands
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
const D3 = [1, 2, 3];

const Board: React.FC<{
  cx: number; y: number; sc?: number; start?: number; end?: number; revAt?: number; sumAt?: number;
  sum?: string; q?: boolean; cols?: Hl[]; tiles?: Hl[]; ghost?: Hl & { d: string };
}> = ({ cx, y, sc = 1, start = 0, end = INF, revAt = -999, sumAt = INF, sum = '1231', q = false, cols = [], tiles = [], ghost }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const W0 = BW;
  const revP = ease(f, revAt, 26);
  const drop = ease(f, revAt, 12), swap = ease(f, revAt + 10, 16);
  const lineAt = Math.min(sumAt, revAt + 24);
  // one shape per digit place, so the swap shows without suggesting a digit
  const mark = (i: number) => <span style={{ color: '#fff', fontSize: 76, lineHeight: 1 }}>{['', '★', '●', '▲'][i]}</span>;
  return (
    <div style={{ position: 'absolute', left: cx - (W0 * sc) / 2, top: y, width: W0, height: BH, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {cols.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={k} style={{ position: 'absolute', left: h.c * PITCH - 12, top: -14, width: TW + 24, height: BH + 28, boxSizing: 'border-box', border: `7px solid ${h.color ?? AMB}`, borderRadius: 30, background: 'rgba(245,159,10,0.10)', opacity: ease(f, h.s, 8) }} />
      ))}
      {D3.map((i) => {
        const p = pop(f, start + i * 4);
        return (
          <div key={'t' + i} style={{ position: 'absolute', left: i * PITCH, top: 0, width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: ease(f, start + i * 4, 6), transform: `scale(${Math.min(1, p)})`, boxShadow: q ? `0 0 ${10 + 12 * Math.sin(f / 6 + i)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)' }}>
            {q ? <span style={{ color: '#fff', fontSize: 110, fontWeight: 900 }}>?</span> : mark(i)}
          </div>
        );
      })}
      {f >= revAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: -92, top: ROWP + 10, fontSize: 110, fontWeight: 900, color: C.muted, opacity: revP }}>+</div>
          {D3.map((i) => {
            const toCol = 4 - i;
            const lx = i * PITCH + (toCol - i) * PITCH * swap;
            const ty = ROWP * drop;
            return (
              <div key={'r' + i} style={{ position: 'absolute', left: lx, top: ty, width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: Math.min(1, revP * 3) * (revP < 1 ? 0.92 : 1), boxShadow: q ? `0 0 ${10 + 12 * Math.sin(f / 6 + i + 2)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)' }}>
                {q ? <span style={{ color: '#fff', fontSize: 110, fontWeight: 900 }}>?</span> : mark(i)}
              </div>
            );
          })}
        </>
      )}
      {f >= lineAt - 2 && f >= revAt + 12 && (
        <div style={{ position: 'absolute', left: -100, top: ROWP + TW + 8, width: (W0 + 100) * ease(f, Math.max(lineAt - 2, revAt + 12), 14), height: 8, borderRadius: 4, background: C.ink }} />
      )}
      {[0, 1, 2, 3].map((i) =>
        f >= sumAt ? (
          <div key={'s' + i} style={{ position: 'absolute', left: i * PITCH, top: SUMY, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: C.ink, opacity: ease(f, sumAt, 8), transform: `scale(${0.8 + 0.2 * ease(f, sumAt, 10)})` }}>
            {sum[i]}
          </div>
        ) : null,
      )}
      {ghost && f >= ghost.s && f < (ghost.e ?? INF) && (
        <div style={{ position: 'absolute', left: ghost.c * PITCH, top: SUMY + TW + 8, width: TW, height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: RED, opacity: 0.8 * ease(f, ghost.s, 8), border: `6px dashed ${RED}`, borderRadius: 24, boxSizing: 'border-box' }}>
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
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number; target?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0, target = '1231' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many {mk(m1, 'three-digit numbers')} give {mk(m3, target)} when added to the number formed by {mk(m2, 'reversing their digits')}?
    </div>
  );
};
const CHOICES = ['6', '7', '8', '9', '16'];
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

// ---------- pair chips, digit tiles ----------
const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; color: string; end?: number }> = ({ x, y, a, b, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), background: color, color: '#fff', borderRadius: 18, padding: '0 22px', height: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>
      {a} + {b}
    </div>
  );
};
const PP = 100;
const PairList: React.FC<{ x: number; y: number; pairs: [number, number][]; starts: number[]; color: string; end?: number }> = ({ x, y, pairs, starts, color, end = INF }) => (
  <>
    {pairs.map(([a, b], k) => <PairChip key={k} x={x} y={y + k * PP} a={a} b={b} start={starts[k]} color={color} end={end} />)}
  </>
);
/** Start frames for n chips: first at t0, last at t1, even in between. */
const spread = (n: number, t0: number, t1: number) => Array.from({ length: n }, (_, k) => Math.round(t0 + ((t1 - t0) * k) / Math.max(1, n - 1)));

const DigTile: React.FC<{ x: number; y: number; d: string; color: string; start: number; end?: number }> = ({ x, y, d, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: 20, background: color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start))})` }}>{d}</div>
  );
};
/** Two rows of digit tiles: first digits lo..hi (top) over the last digits that complete the outer total (bottom). */
const DigitRows: React.FC<{ x: number; y: number; first: number[]; last: number[]; starts: number[]; rowGap?: number; lx?: number }> = ({ x, y, first, last, starts, rowGap = 150, lx = 100 }) => (
  <>
    <Label x={lx} y={y + 20} center={false} size={52} color={VIO} start={starts[0]}>first digit</Label>
    <Label x={lx} y={y + rowGap + 20} center={false} size={52} color={VIO} start={starts[0]}>last digit</Label>
    {first.map((d, i) => <DigTile key={'f' + i} x={x + i * 110} y={y} d={String(d)} color={VIO} start={starts[i]} />)}
    {last.map((d, i) => <DigTile key={'l' + i} x={x + i * 110} y={y + rowGap} d={String(d)} color={VIO} start={starts[i]} />)}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board cx={760} y={215} sc={1} q revAt={-999} sumAt={wf(scene, 0, 'one thousand')} />
    <Chip x={1180} y={410} start={wf(scene, 0, 'mirror image')} color={C.muted} soft size={80}>mirror image</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = [wf(scene, 3, 'six'), wf(scene, 3, 'seven'), wf(scene, 3, 'eight'), wf(scene, 3, 'nine'), wf(scene, 3, 'sixteen')];
  return (
    <>
      <Board cx={760 + 890 * k} y={215 - 40 * k} sc={1 - 0.4 * k} start={-100} revAt={-999} sumAt={-1} q={k < 0.5} />
      <QCard y={160} w={1300} sz={56} start={14} m1={wf(scene, 1, 'three digit number')} m2={wf(scene, 1, 'reverse the digits')} m3={wf(scene, 2, 'one thousand')} />
      <ChoiceRow x={60} y={520} size={56} pulses={pulses} start={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const becomes = wf(scene, 0, 'becomes');
  const a0 = wf(scene, 0, 'one hundred twenty three');
  const b0 = wf(scene, 0, 'three hundred twenty one');
  const need = wf(scene, 1, 'we need');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={355} size={48} />
      {[0, 1, 2].map((i) => <DigTile key={'a' + i} x={100 + i * 110} y={520} d={String(i + 1)} color={TOPC[i + 1]} start={a0 + i * 8} />)}
      <Label x={470} y={535} center={false} size={64} color={C.muted} start={becomes}>→</Label>
      {[0, 1, 2].map((i) => <DigTile key={'b' + i} x={590 + i * 110} y={520} d={String(3 - i)} color={TOPC[3 - i]} start={b0 + i * 8} />)}
      <EqSplit x={100} y={670} size={64} parts={[[T`123 + 321 =`, wf(scene, 1, 'add to')], [T`444`, wf(scene, 1, 'four hundred')]]} />
      <Board cx={1600} y={390} sc={0.7} start={-100} revAt={-999} sumAt={-1} />
      <Chip x={760} y={670} start={need} color={VIO} soft size={56}>we need 1231</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={510} size={48} />
    <Board cx={1600} y={140} sc={0.42} start={-100} revAt={-999} sumAt={-1} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: column by column ----------
const BX = 480, BY = 235, BS = 1;
const RXX = 1000, RY = 260;
const SolBoard: React.FC<{ revAt?: number; sumAt?: number; cols?: Hl[]; tiles?: Hl[]; ghost?: Hl & { d: string } }> = (p) => (
  <Board cx={BX} y={BY} sc={BS} start={-100} {...p} />
);
const SG = geo(BX, BY, BS);

const Outer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const stack = wf(scene, 0, 'its reverse');
  const add = wf(scene, 0, 'and add');
  const ones = wf(scene, 1, 'ones column');
  const hund = wf(scene, 1, 'hundreds column');
  const oc = wf(scene, 1, 'outer pair');
  const tiles: Hl[] = [
    { c: 1, r: 0, s: oc, e: L3, color: AMB }, { c: 3, r: 0, s: oc, e: L3, color: AMB },
    { c: 3, r: 2, s: wf(scene, 2, 'ends in'), e: L4, color: AMB },
  ];
  const small = wf(scene, 3, 'too small');
  const eleven = wf(scene, 3, 'adds to eleven', 2);
  return (
    <>
      <SolBoard revAt={stack} sumAt={add} cols={[{ c: 3, s: ones, e: L3 }, { c: 1, s: hund, e: L3 }]} tiles={tiles} />
      <Chip x={850} y={250} start={oc} end={L3} color={VIO} size={52}>outer pair</Chip>
      <Label x={SG.col(3)} y={SG.bottom + 14} start={ones} end={L3} size={52} color={AMB}>ones</Label>
      <Label x={SG.col(1)} y={SG.bottom + 14} start={hund} end={L3} size={52} color={AMB}>hundreds</Label>
      {/* L3: the outer pair is 1 or 11 */}
      <Eq x={RXX} y={RY} start={wf(scene, 2, 'outer pair')} tex={T`\text{outer pair} =`} size={56} />
      <Eq x={RXX + 385} y={RY} start={wf(scene, 2, 'adds to one', 2)} tex="1" size={56} />
      <Eq x={RXX + 470} y={RY} start={wf(scene, 2, 'eleven')} tex={T`\text{or } 11`} size={56} />
      {/* L4: 1 is too small, so 11 */}
      <Eq x={RXX} y={RY + 110} start={wf(scene, 3, 'three hundred')} tex={T`\text{sum} < 300`} size={56} />
      <Chip x={RXX + 400} y={RY + 110} start={small} color={RED} soft size={52}>too small</Chip>
      <Strike x={RXX + 375} y={RY + 38} w={70} start={small + 6} />
      <Eq x={RXX} y={RY + 220} start={eleven} tex={T`\text{outer pair} = 11`} size={56} color={OK} />
      <Box x={RXX - 24} y={RY + 208} w={500} h={96} start={eleven} />
    </>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = wf(scene, 2, 'ends in two'), L5 = at(scene, 4);
  const carry = wf(scene, 0, 'carries a one', 2);
  const endsIn3 = wf(scene, 1, 'end in three');
  const one = wf(scene, 2, 'middle digit one', 2);
  const six = wf(scene, 2, 'or six');
  const short = wf(scene, 3, 'one hundred short');
  const sum1131 = wf(scene, 3, 'one hundred thirty one');
  const fits = wf(scene, 4, 'carries');
  return (
    <>
      <SolBoard sumAt={-1} revAt={-999}
        cols={[{ c: 3, s: 0, e: L2 }, { c: 2, s: L2, e: L3 }]}
        tiles={[
          { c: 3, r: 2, s: wf(scene, 0, 'one in'), e: L2, color: AMB },
          { c: 2, r: 2, s: endsIn3, e: L3, color: AMB },
          { c: 2, r: 2, s: wf(scene, 4, 'three stays'), color: OK },
        ]}
        ghost={{ c: 1, d: '1', s: sum1131, e: wf(scene, 4, 'twelve plus one') }} />
      <Eq x={RXX} y={RY + 300} end={L3} start={0} tex={T`\text{outer pair} = 11`} size={56} color={OK} />
      {/* L1 */}
      <Eq x={RXX} y={RY} start={wf(scene, 0, 'leaves a one', 2)} end={L3} tex={T`\text{write } 1`} size={56} />
      <Eq x={RXX} y={RY + 90} start={carry} end={L3} tex={T`\text{carry } 1`} size={56} />
      <Chip x={SG.col(2) - 36} y={SG.top(0) - 100} start={carry} end={L3} color={AMB} size={56}>1</Chip>
      {/* L2 */}
      <Eq x={RXX} y={RY + 200} start={wf(scene, 1, 'middle digit')} end={L3} tex={T`2 \times \text{middle} + 1`} size={56} />
      <Chip x={RXX + 470} y={RY + 200} start={endsIn3} end={L3} color={AMB} soft size={52}>ends in 3</Chip>
      {/* L3 */}
      <Eq x={RXX} y={RY} start={L3} tex={T`2 \times \text{middle} = \ldots 2`} size={56} />
      <Eq x={RXX} y={RY + 100} start={wf(scene, 2, 'makes the middle')} tex={T`\text{middle} =`} size={56} />
      <Eq x={RXX + 290} y={RY + 100} start={one} tex="1" size={56} />
      <Eq x={RXX + 370} y={RY + 100} start={six} tex={T`\text{or } 6`} size={56} />
      {/* L4: the middle 1 */}
      <Strike x={RXX + 282} y={RY + 138} w={50} start={short} />
      <Eq x={RXX} y={RY + 230} start={sum1131} tex="1131" size={56} color={RED} />
      <Chip x={RXX + 220} y={RY + 230} start={short} color={RED} soft size={52}>100 short</Chip>
      {/* L5: the middle 6 */}
      <Chip x={SG.col(1) - 36} y={SG.top(0) - 100} start={wf(scene, 4, 'one carries')} color={AMB} size={56}>1</Chip>
      <EqSplit x={RXX} y={RY + 330} size={56} parts={[[T`12 + 1 =`, wf(scene, 4, 'twelve plus one')], [T`13`, wf(scene, 4, 'thirteen')]]} lastColor={OK} />
      <EqSplit x={RXX} y={RY + 420} size={56} parts={[[T`11 + 1 =`, wf(scene, 4, 'one carries')], [T`12`, fits]]} lastColor={OK} />
      <Box x={SG.left - 24} y={SG.top(2) - 14} w={SG.right - SG.left + 48} h={SG.t + 28} start={fits} />
      <Chip x={SG.right + 40} y={SG.top(2) + 20} start={fits} color={OK} size={64}>✓</Chip>
    </>
  );
};

// ---------- solution 1: counting ----------
const LX = 100, LY = 255;
const Count: SceneComponent = ({ scene }) => {
  const prs: [number, number][] = [[2, 9], [3, 8], [4, 7], [5, 6]];
  const starts = [wf(scene, 2, 'two and nine'), wf(scene, 2, 'three and eight'), wf(scene, 2, 'four and seven'), wf(scene, 2, 'five and six')];
  const g = wf(scene, 4, 'numbers');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Label x={LX} y={165} center={false} size={56} color={VIO} start={wf(scene, 0, 'eleven')}>outer pair: 11</Label>
      <DigTile x={1000} y={165} d="?" color={VIO} start={0} />
      <DigTile x={1110} y={165} d="6" color={GRN} start={wf(scene, 0, 'always six', 1)} />
      <DigTile x={1220} y={165} d="?" color={VIO} start={0} />
      {/* L2: smallest digit */}
      <EqSplit x={1000} y={300} size={56} parts={[[T`11 - 9 =`, wf(scene, 1, 'eleven minus nine')], [T`2`, wf(scene, 1, 'is two', 1)]]} lastColor={OK} />
      <Chip x={1000} y={400} start={wf(scene, 1, 'smaller than two')} color={AMB} soft size={52}>no digit below 2</Chip>
      {/* L3: the pairs */}
      <PairList x={LX} y={LY} pairs={prs} starts={starts} color={VIO} />
      {/* L4: both ways */}
      <Chip x={LX + 250} y={LY - 9} start={wf(scene, 3, 'two hundred sixty nine')} color={VIO} soft size={48}>269</Chip>
      <Chip x={LX + 430} y={LY - 9} start={wf(scene, 3, 'nine hundred sixty two')} color={VIO} soft size={48}>962</Chip>
      <Chip x={LX + 250} y={LY + PP - 9} start={wf(scene, 3, 'two ways')} color={MET} soft size={48}>2 ways</Chip>
      <Chip x={LX + 250} y={LY + 2 * PP - 9} start={wf(scene, 3, 'two ways')} color={MET} soft size={48}>2 ways</Chip>
      <Chip x={LX + 250} y={LY + 3 * PP - 9} start={wf(scene, 3, 'two ways')} color={MET} soft size={48}>2 ways</Chip>
      <Chip x={LX} y={LY + 4 * PP + 6} start={wf(scene, 3, 'four pairs')} color={VIO} size={52}>4 pairs</Chip>
      <EqSplit x={400} y={LY + 4 * PP + 4} size={76} parts={[[T`4 \times 2 =`, wf(scene, 3, 'four pairs')], [T`8`, wf(scene, 4, 'eight')]]} lastColor={OK} />
      <ChoiceRow x={920} y={650} size={56} start={g - 8} greenAt={g} />
      <Confetti x={1360} y={690} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: place value ----------
const S2X = 380, S2Y = 220, S2S = 0.6;
const S2G = geo(S2X, S2Y, S2S);
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const W1 = wf(scene, 0, 'a hundred');
  const W2 = wf(scene, 0, 'just one');
  const ds = spread(8, wf(scene, 5, 'two to nine'), wf(scene, 5, 'two to nine', 2));
  return (
    <>
      <Win from={0} to={L5}>
        <Board cx={S2X} y={S2Y} sc={S2S} start={-100} revAt={-999} sumAt={-1}
          tiles={[{ c: 1, r: 0, s: W1, e: L5, color: AMB }, { c: 3, r: 1, s: W2, e: L5, color: AMB }]} />
        <Chip x={S2G.col(1) - 80} y={S2G.top(0) - 84} start={W1} end={L5} color={AMB} size={52}>× 100</Chip>
        <Chip x={S2G.right + 30} y={S2G.row(1) - 40} start={W2} end={L5} color={AMB} size={52}>× 1</Chip>
      </Win>
      {/* L2 */}
      <EqSplit x={790} y={200} end={L5} size={56} parts={[[T`\text{outer digit: }`, wf(scene, 1, 'each outer digit')], [T`100 + 1 =`, wf(scene, 1, 'one hundred one')], [T`101 \text{ times}`, wf(scene, 1, 'times')]]} />
      <EqSplit x={790} y={290} end={L5} size={56} parts={[[T`\text{middle digit: }`, wf(scene, 1, 'middle digit')], [T`10 + 10 =`, wf(scene, 1, 'ten times')], [T`20 \text{ times}`, wf(scene, 1, 'twenty')]]} />
      {/* L3 */}
      <EqSplit x={100} y={520} end={L5} size={60} parts={[[T`\text{sum} = 101 \times{}`, wf(scene, 2, 'one hundred one times')], [vc(T`\text{outer total}`), wf(scene, 2, 'outer total')], [T`{}+ 20 \times{}`, wf(scene, 2, 'plus')], [gc(T`\text{middle}`), wf(scene, 2, 'middle digit')]]} />
      {/* L4 */}
      <Chip x={100} y={620} start={wf(scene, 3, 'ends in zero')} end={L5} color={AMB} soft size={52}>20 × anything ends in 0</Chip>
      <Chip x={900} y={620} start={wf(scene, 3, 'only eleven')} end={L5} color={RED} soft size={52}>1 is too small</Chip>
      <EqSplit x={100} y={720} end={L5} size={60} parts={[[T`\text{outer total ends in } 1`, wf(scene, 3, 'ends in one', 2)], [T`\Rightarrow \text{outer total} = 11`, wf(scene, 3, 'only eleven', 1)]]} lastColor={OK} />
      {/* L5 */}
      <Eq x={100} y={400} start={L5} tex={T`\text{outer total} = 11`} color={OK} />
      <EqSplit x={100} y={500} size={60} parts={[[T`101 \times 11 =`, wf(scene, 4, 'one hundred one times eleven')], [T`1111`, wf(scene, 4, 'one thousand one hundred eleven')]]} />
      <EqSplit x={100} y={600} size={60} parts={[[T`1231 - 1111 =`, wf(scene, 4, 'that leaves')], [T`120`, wf(scene, 4, 'leaves one hundred twenty', 3)]]} />
      <EqSplit x={100} y={700} size={60} parts={[[T`120 = 20 \times{}`, wf(scene, 4, 'twenty times')], [gc('6'), wf(scene, 4, 'times six', 1)]]} />
      {/* L6 */}
      <Win from={L6}>
        <DigitRows x={980} y={170} lx={660} first={[2, 3, 4, 5, 6, 7, 8, 9]} last={[9, 8, 7, 6, 5, 4, 3, 2]} starts={ds} />
        <Eq x={1000} y={475} start={wf(scene, 5, 'middle is six')} tex={gc(T`\text{middle} = 6`)} size={60} />
      </Win>
      <Chip x={1420} y={475} start={wf(scene, 5, 'eight numbers')} color={OK} size={56}>8 numbers</Chip>
      {/* L7 */}
      <Chip x={1000} y={620} start={L7} color={VIO} size={52}>When to use it</Chip>
      <Label x={1000} y={720} center={false} start={wf(scene, 6, 'any time')} size={52} weight={900}>A number meets its own reverse</Label>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 345;
const CPOS = [[50, 130], [990, 130], [50, 490], [990, 490]];
const TrapHead: React.FC<{ x: number; y: number; start: number; val: string; strike?: number; dimAt?: number }> = ({ x, y, start, val, strike = INF, dimAt = INF }) => (
  <>
    <Chip x={x + 28} y={y + 24} start={start} color={RED} size={56}>{val}</Chip>
    <Strike x={x + 20} y={y + 62} w={175} start={strike} end={dimAt} color={C.ink} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [E, D, B, A] = CPOS;
  return (
    <>
      {/* E 16 */}
      <Card x={E[0]} y={E[1]} w={CW} h={CH} start={wf(scene, 0, 'sixteen')} dimAt={L(2)} dim={0.45} />
      <Win from={wf(scene, 0, 'sixteen')} dimAt={L(2)}>
        <TrapHead x={E[0]} y={E[1]} start={wf(scene, 0, 'sixteen')} val="E 16" strike={wf(scene, 1, 'always check')} />
        <Chip x={E[0] + 28} y={E[1] + 126} start={wf(scene, 0, 'middle digits')} color={RED} soft size={48}>middle 1</Chip>
        <Chip x={E[0] + 320} y={E[1] + 126} start={wf(scene, 0, 'one and six', 2)} color={GRN} soft size={48}>middle 6</Chip>
        <Strike x={E[0] + 20} y={E[1] + 164} w={280} start={wf(scene, 1, 'a middle one')} color={C.ink} />
        <Chip x={E[0] + 380} y={E[1] + 234} start={wf(scene, 1, 'one hundred short')} color={RED} soft size={48}>100 short</Chip>
        <EqSplit x={E[0] + 28} y={E[1] + 234} size={56} parts={[[T`8 + 8 =`, wf(scene, 0, 'eight plus eight')], [T`16`, wf(scene, 0, 'plus eight', 1)]]} />
      </Win>
      {/* D 9 */}
      <Card x={D[0]} y={D[1]} w={CW} h={CH} start={wf(scene, 2, 'nine')} dimAt={L(4)} dim={0.45} />
      <Win from={wf(scene, 2, 'nine')} dimAt={L(4)}>
        <TrapHead x={D[0]} y={D[1]} start={wf(scene, 2, 'nine')} val="D 9" strike={wf(scene, 3, 'not a digit')} />
        <Chip x={D[0] + 28} y={D[1] + 126} start={wf(scene, 2, 'one to nine')} color={RED} soft size={48}>first digit: 1 to 9</Chip>
        <Chip x={D[0] + 28} y={D[1] + 234} start={wf(scene, 3, 'last digit of ten')} color={RED} size={48}>first 1 → last 10 ✗</Chip>
      </Win>
      {/* B 7 */}
      <Card x={B[0]} y={B[1]} w={CW} h={CH} start={wf(scene, 4, 'seven')} dimAt={L(5)} dim={0.45} />
      <Win from={wf(scene, 4, 'seven')} dimAt={L(5)}>
        <TrapHead x={B[0]} y={B[1]} start={wf(scene, 4, 'seven')} val="B 7" strike={wf(scene, 4, 'not seven')} />
        <Chip x={B[0] + 28} y={B[1] + 126} start={wf(scene, 4, 'nine minus two')} color={RED} soft size={48}>just subtract: 9 − 2</Chip>
        <Chip x={B[0] + 28} y={B[1] + 234} start={wf(scene, 4, 'eight digits')} color={OK} soft size={48}>2 to 9: 8 digits</Chip>
      </Win>
      {/* A 6 */}
      <Card x={A[0]} y={A[1]} w={CW} h={CH} start={wf(scene, 5, 'six')} />
      <Win from={wf(scene, 5, 'six')}>
        <TrapHead x={A[0]} y={A[1]} start={wf(scene, 5, 'six')} val="A 6" strike={wf(scene, 5, 'does work')} />
        <Chip x={A[0] + 28} y={A[1] + 126} start={wf(scene, 5, 'left out two and nine')} color={RED} soft size={48}>left out 2 and 9</Chip>
        <Eq x={A[0] + 28} y={A[1] + 234} start={wf(scene, 5, 'two hundred sixty nine')} tex={T`269 + 962 = 1231`} size={56} color={OK} />
        <Chip x={A[0] + 700} y={A[1] + 20} start={wf(scene, 5, 'does work')} color={OK} size={52}>✓</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarStage: React.FC<{ stack?: number; ask?: number }> = ({ stack = -999, ask = -1 }) => (
  <>
    <Chip x={60} y={175} start={0} end={ask} color={VIO} size={56}>Your turn!</Chip>
    <Board cx={600} y={460} sc={0.78} start={stack < 0 ? -100 : 0} revAt={stack} sumAt={ask} sum="1453" />
    {ask < 0 ? <QCard w={1260} sz={48} y={160} target="1453" start={-100} /> : <Win from={ask}><QCard w={1260} sz={48} y={160} target="1453" start={ask} /></Win>}
  </>
);
const Variant: SceneComponent = ({ scene }) => <VarStage stack={wf(scene, 0, 'its reverse')} ask={wf(scene, 1, 'one thousand')} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarStage />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const small = wf(scene, 0, 'too small');
  const ds = spread(6, wf(scene, 3, 'four to nine'), wf(scene, 3, 'four to nine', 2));
  return (
    <>
      <Win from={0} to={L3}>
        <Board cx={380} y={190} sc={0.6} start={-100} revAt={-999} sumAt={-1} sum="1453"
          tiles={[{ c: 3, r: 2, s: wf(scene, 0, 'ends in three'), color: AMB }]} />
        <Eq x={700} y={200} start={wf(scene, 0, 'outer pair')} tex={T`\text{outer pair} =`} size={56} />
        <Eq x={1085} y={200} start={wf(scene, 0, 'adds to three', 2)} tex="3" size={56} />
        <Eq x={1170} y={200} start={wf(scene, 0, 'thirteen')} tex={T`\text{or } 13`} size={56} />
        <Strike x={1073} y={238} w={60} start={small} />
        <Chip x={1085} y={290} start={wf(scene, 0, 'too small')} color={RED} soft size={48}>too small</Chip>
      </Win>
      <Win from={0} to={L4}>
        <EqSplit x={100} y={520} size={60} parts={[[T`101 \times 13 =`, wf(scene, 1, 'one hundred one times thirteen')], [T`1313`, wf(scene, 1, 'one thousand three hundred thirteen')]]} />
        <EqSplit x={100} y={620} size={60} parts={[[T`1453 - 1313 =`, wf(scene, 1, 'that leaves')], [T`140`, wf(scene, 1, 'leaves one hundred forty', 3)]]} />
        <EqSplit x={100} y={720} size={60} parts={[[T`140 = 20 \times{}`, wf(scene, 1, 'twenty times')], [gc('7'), wf(scene, 1, 'times seven', 1)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <DigTile x={900} y={190} d="?" color={VIO} start={L3} />
        <DigTile x={1010} y={190} d="7" color={GRN} start={wf(scene, 2, 'is seven', 1)} />
        <DigTile x={1120} y={190} d="?" color={VIO} start={L3} />
        <Chip x={900} y={330} start={wf(scene, 2, 'biggest digit')} color={AMB} soft size={52}>biggest digit: 9</Chip>
        <EqSplit x={900} y={440} size={64} parts={[[T`13 - 9 =`, wf(scene, 2, 'thirteen minus nine')], [T`4`, wf(scene, 2, 'is four', 1)]]} lastColor={OK} />
      </Win>
      <Win from={L4}>
        <DigitRows x={420} y={230} first={[4, 5, 6, 7, 8, 9]} last={[9, 8, 7, 6, 5, 4]} starts={ds} />
        <EqSplit x={420} y={540} size={64} parts={[[T`13 - 9 =`, L4], [T`4`, L4]]} lastColor={OK} />
        <Badge x={1500} y={480} value="6" start={wf(scene, 4, 'six')} />
      </Win>
      <Confetti x={1500} y={480} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={165} start={0} size={60} weight={900}>A number and its reverse</Label>
    <Label x={960} y={245} start={wf(scene, 0, 'share an outer pair')} size={56} weight={800} color={VIO}>they share an outer pair</Label>
    <Board cx={960} y={340} sc={0.75} start={-100} revAt={-999} sumAt={-1} />
    <Chip x={960} y={725} center start={wf(scene, 0, 'fix its total')} color={VIO} soft size={56}>outer total → middle digit → count</Chip>
    <SignOff start={wf(scene, 1, 'see you soon')} text="See you soon!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-outer': Outer,
  'sol1-middle': Middle,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the number, its mirror and the target sum. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: string | number) => (
    <div key={k} style={{ width: 108, height: 108, borderRadius: 20, background: c, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Backwards', <span key="u" style={{ color: RED }}>Buddies?</span>]}>
      <div style={{ position: 'relative', width: 580, height: 600, paddingLeft: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 14 }}>{D3.map((i) => tile(TOPC[i], i))}</div>
        <div style={{ fontSize: 80, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        <div style={{ display: 'flex', gap: 14 }}>{[...D3].reverse().map((i) => tile(TOPC[i], i))}</div>
        <div style={{ width: 540, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: 14, color: C.ink, lineHeight: 1 }}>1231</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
