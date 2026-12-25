import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ab-words-no-triples';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const GREY = '#8d9ab3';
const LC: Record<string, string> = { A: '#0cc281', B: '#7b61ff' };
const CHOICES = [13, 24, 26, 32, 64];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'ok' | 'bad'; size?: number }> = ({ x, y, start, end = INF, kind, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'ok' ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, overflow: 'visible' }} width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={28} fill={col} />
      {kind === 'ok' ? <path d="M15 31 L26 42 L46 19" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M19 19 L41 41 M41 19 L19 41" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />}
    </svg>
  );
};

// ---------- letter tiles ----------
const Tile: React.FC<{ x: number; y: number; size: number; ch: string; style?: React.CSSProperties }> = ({ x, y, size, ch, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: LC[ch], color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(30,40,80,0.18)', ...style }}>{ch}</div>
);
const Slot: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, border: `6px dashed ${GREY}`, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }} />;
};
const Slots: React.FC<{ cx: number; y: number; size: number; start: number; end?: number; step?: number }> = ({ cx, y, size, start, end, step = 4 }) => {
  const gap = size * 0.14, w = 6 * size + 5 * gap;
  return <>{[0, 1, 2, 3, 4, 5].map((i) => <Slot key={i} x={cx - w / 2 + i * (size + gap)} y={y} size={size} start={start + i * step} end={end} />)}</>;
};

/** A word of tiles. `blocks` = block id per tile; `spread` (0..1) pulls blocks apart. `shift`: per-tile {dy, op}. `box`: tiles [a, b] to outline. */
const Word: React.FC<{
  word: string; cx: number; y: number; size?: number; start?: number; end?: number; blocks?: number[]; spread?: number;
  shift?: (i: number) => { dy: number; op: number }; box?: [number, number, string?]; swap?: number; sizes?: boolean;
}> = ({ word, cx, y, size = 110, start = 0, end = INF, blocks, spread = 0, shift, box, swap = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = size * 0.12, extra = size * 0.5;
  const bl = blocks ?? word.split('').map((_, i) => i);
  const px0 = (i: number) => i * (size + gap);
  let acc = 0;
  const px1 = bl.map((b, i) => { if (i > 0 && b !== bl[i - 1]) acc += extra; const p = i * (size + gap) + acc; return p; });
  const tot = (n: number) => n * (size + gap) - gap + (bl[n - 1] !== undefined ? acc * spread : 0);
  const left = cx - tot(word.length) / 2;
  const px = (i: number) => left + lerp(px0(i), px1[i], spread);
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const flip = (c: string) => (swap >= 0.5 ? (c === 'A' ? 'B' : 'A') : c);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {word.split('').map((c, i) => {
        const s = shift ? shift(i) : { dy: 0, op: 1 };
        return <Tile key={i} x={px(i)} y={y + s.dy} size={size} ch={flip(c)} style={{ opacity: s.op }} />;
      })}
      {box && (
        <div style={{ position: 'absolute', left: px(box[0]) - 12, top: y - 12, width: px(box[1]) + size - px(box[0]) + 24, height: size + 24, boxSizing: 'border-box', border: `6px solid ${box[2] ?? '#f5a524'}`, borderRadius: 24 }} />
      )}
    </div>
  );
};
const wordWidth = (n: number, size: number) => n * (size + size * 0.12) - size * 0.12;

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[]; variant?: boolean }> = ({ x, y, w, size, marks = [], variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3, color: C.ink, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, 0, 12) }}>
      {variant ? (
        <>Six letters again, only A and B. Three in a row is fine, but four in a row is not. How many such words are there?</>
      ) : (
        <>A <Mark on={marks[0] ?? INF}>6-letter</Mark> word uses only the letters <Mark on={marks[1] ?? INF}>A and B</Mark>, and <Mark on={marks[2] ?? INF}>never has the same letter three times in a row</Mark>. How many such words are there?</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; green?: number; greenStart?: number }> = ({ x, y, size = 60, start = 4, pulses = [], green, greenStart = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30 }}>
      {CHOICES.map((v, i) => {
        const hot = pulses[i] !== undefined ? 1 - ease(f, pulses[i] + 6, 14) : 0;
        const isG = green === i && f >= greenStart;
        return (
          <div key={v} style={{ opacity: ease(f, start + i * 4, 8), transform: `scale(${(0.7 + 0.3 * pop(f, start + i * 4)) * (1 + (pulses[i] !== undefined && f >= pulses[i] ? 0.12 * hot : 0))})`, minWidth: size * 2, textAlign: 'center', boxSizing: 'border-box',
            background: isG ? OK : '#fff', color: isG ? '#fff' : C.ink, border: `4px solid ${isG ? OK : '#d9def0'}`, borderRadius: 24, padding: '8px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{v}</div>
        );
      })}
    </div>
  );
};

// ---------- table of good-word counts ----------
const COLX = (i: number) => 520 + i * 215; // centre of column i (0..5)
const Table: React.FC<{ fills: Record<number, [string, number]>; y?: number; hot?: number[]; qCell?: number; qStart?: number }> = ({ fills, y = 130, hot = [], qCell, qStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={60} y={y + 14} start={0} center={false} size={48} color={GREY}>letters</Label>
      <Label x={60} y={y + 134} start={0} center={false} size={48} color={GREY}>good words</Label>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: COLX(i) - 95, top: y, width: 190, height: 80, borderRadius: 18, background: '#eef0fa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: COLX(i) - 95, top: y + 110, width: 190, height: 100, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${hot.includes(i) ? '#f5a524' : '#d9def0'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink }}>
            {fills[i] && f >= fills[i][1] ? <span style={{ display: 'inline-block', transform: `scale(${pop(f, fills[i][1])})`, color: i === 5 ? OK : C.ink }}>{fills[i][0]}</span>
              : qCell === i && f >= qStart ? <span style={{ color: GREY }}>?</span> : null}
          </div>
        </div>
      ))}
    </>
  );
};
/** Arrows from cells `from` into cell `to` of the table (drawn above the row). */
const CellArrows: React.FC<{ from: number[]; to: number; start: number; end?: number; y?: number; label?: string }> = ({ from, to, start, end = INF, y = 130, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bot = y + 216;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
      {from.map((c, k) => {
        const x1 = COLX(c), x2 = COLX(to) + (c < to ? -30 + 30 * (k / Math.max(1, from.length - 1)) * 2 : 0);
        const p = ease(f, start + k * 6, 14);
        const lift = 60 + (to - c) * 14;
        return <path key={c} d={`M ${x1} ${bot} C ${x1} ${bot + lift}, ${x2} ${bot + lift}, ${x2} ${bot + 4}`} fill="none" stroke="#f5a524" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
          </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.5);
  const SZ = 230;
  return (
    <>
      <Tile x={640} y={170} size={SZ} ch="A" style={{ transform: `scale(${pop(f, 4)})` }} />
      <Tile x={1050} y={170} size={SZ} ch="B" style={{ transform: `scale(${pop(f, 12)})` }} />
      <Slots cx={960} y={560} size={140} start={s0} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = CHOICES.map((_, i) => at(scene, 3, 0.1 + i * 0.16));
  return (
    <>
      <QCard x={60} y={120} w={1800} size={54} marks={[at(scene, 1, 0.55), at(scene, 1, 0.75), at(scene, 2, 0.1)]} />
      <ChoiceRow x={150} y={560} size={64} start={at(scene, 0, 0.5)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const SZ = 130, cx = 860;
  const bx = cx - wordWidth(6, SZ) / 2 + 1 * (SZ * 1.12);
  return (
    <>
      <Word word="AABABB" cx={cx} y={170} size={SZ} start={at(scene, 0, 0.35)} />
      <Mk x={cx + wordWidth(6, SZ) / 2 + 60} y={190} start={at(scene, 0, 0.8)} kind="ok" />
      <Word word="ABBBAA" cx={cx} y={500} size={SZ} start={L1 + 4} />
      {f >= at(scene, 1, 0.45) && (
        <div style={{ position: 'absolute', left: bx - 8, top: 500 + SZ + 18, width: 3 * SZ * 1.12 - SZ * 0.12 + 16, height: 28, boxSizing: 'border-box', borderLeft: `8px solid ${RED}`, borderRight: `8px solid ${RED}`, borderBottom: `8px solid ${RED}`, borderRadius: '0 0 18px 18px', opacity: ease(f, at(scene, 1, 0.45), 8) }} />
      )}
      <Label x={bx + (3 * SZ * 1.12 - SZ * 0.12) / 2} y={500 + SZ + 56} start={at(scene, 1, 0.5)} size={52} color={RED}>three B's in a row</Label>
      <Mk x={cx + wordWidth(6, SZ) / 2 + 60} y={520} start={at(scene, 1, 0.8)} kind="bad" />
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1240} size={48} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const Sol1Start: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const w1 = ['A', 'B'], w2 = ['AA', 'AB', 'BA', 'BB'];
  const Mini: React.FC<{ w: string; x: number; y: number; start: number }> = ({ w, x, y, start }) => {
    const f = useCurrentFrame();
    return <div style={{ opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>{w.split('').map((c, i) => <Tile key={i} x={x - (w.length * 70 - 6) / 2 + i * 70} y={y} size={64} ch={c} />)}</div>;
  };
  return (
    <>
      <Table fills={{ 0: ['2', at(scene, 1, 0.2)], 1: ['4', at(scene, 1, 0.62)] }} />
      {w1.map((w, i) => <Mini key={w} w={w} x={COLX(0)} y={400 + i * 100} start={L1 + 6 + i * 10} />)}
      {w2.map((w, i) => <Mini key={w} w={w} x={COLX(1)} y={400 + i * 100} start={at(scene, 1, 0.55 + i * 0.1)} />)}
    </>
  );
};

const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const SZ = 120, cx = 960, y = 500;
  const slide = (from: number, back: number, idx: number[]) => (i: number) => {
    const k = idx.includes(i) ? ease(f, from, 12) * (1 - ease(f, back, 12)) : 0;
    return { dy: -130 * k, op: 1 - 0.65 * k };
  };
  const bx = (n: number) => cx - wordWidth(5, SZ) / 2 + n * SZ * 1.12;
  const cut = (n: number, a: number, b: number) => (
    <div style={{ position: 'absolute', left: bx(n) - SZ * 0.06 - 3, top: y - 20, width: 6, height: SZ + 40, background: GREY, borderRadius: 3, opacity: ease(f, a, 8) * (1 - ease(f, b, 8)) }} />
  );
  return (
    <>
      <Table fills={{ 0: ['2', 0], 1: ['4', 0] }} qCell={2} qStart={0} hot={f >= L(5) ? [0, 1] : []} />
      <Win to={L(1)}>
        <Word word="AABABB" cx={cx} y={y} size={SZ} box={[4, 5]} />
        <Label x={cx} y={y + SZ + 40} start={at(scene, 0, 0.4)} size={52} color="#c98400">the last block: a single, or part of a double</Label>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Word word="AABAB" cx={cx} y={y} size={SZ} shift={slide(at(scene, 1, 0.45), at(scene, 2, 0.5), [4])} />
        {cut(4, L(1) + 4, L(3))}
        <Label x={bx(2)} y={y + SZ + 40} start={at(scene, 1, 0.55)} end={at(scene, 2, 0.5)} size={52} color={OK}>still a good word</Label>
        <Label x={cx} y={y + SZ + 90} start={at(scene, 2, 0.35)} size={52} color={LC.B}>always the other letter</Label>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Word word="ABABB" cx={cx} y={y} size={SZ} shift={slide(at(scene, 3, 0.45), at(scene, 4, 0.5), [3, 4])} />
        {cut(3, L(3) + 4, L(5))}
        <Label x={bx(1.5)} y={y + SZ + 40} start={at(scene, 3, 0.55)} end={at(scene, 4, 0.5)} size={52} color={OK}>still a good word</Label>
        <Label x={cx} y={y + SZ + 90} start={at(scene, 4, 0.35)} size={52} color={LC.A}>two of the other letter</Label>
      </Win>
      <CellArrows from={[0, 1]} to={2} start={L(5) + 4} />
      <Chip x={960} y={600} center start={at(scene, 5, 0.3)} color={C.violet} size={64}>next = last + the one before</Chip>
    </>
  );
};

const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = at(scene, 3, 0.85);
  const strike = (x: number, w: string, start: number) => (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
      {w.split('').map((c, i) => <Tile key={i} x={x + i * 92} y={560} size={84} ch={c} style={{ opacity: 0.9 }} />)}
      <div style={{ position: 'absolute', left: x - 8, top: 560 + 38, width: w.length * 92 + 8, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-14deg)' }} />
    </div>
  );
  return (
    <>
      <Table fills={{ 0: ['2', 0], 1: ['4', 0], 2: ['6', at(scene, 0, 0.45)], 3: ['10', at(scene, 1, 0.3)], 4: ['16', at(scene, 1, 0.75)], 5: ['26', end] }} qCell={5} qStart={L(2) + 20} />
      <Win to={L(1)}>
        <Eq x={960} y={400} start={at(scene, 0, 0.2)} tex={T`4 + 2 = 6`} size={96} />
        <Eq x={760} y={560} start={at(scene, 0, 0.55)} tex={T`8 - 2 = 6`} size={64} color={GREY} />
        {strike(1000, 'AAA', at(scene, 0, 0.6))}{strike(1330, 'BBB', at(scene, 0, 0.7))}
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={960} y={380} start={at(scene, 1, 0.1)} tex={T`6 + 4 = 10`} size={96} />
        <Eq x={960} y={540} start={at(scene, 1, 0.55)} tex={T`10 + 6 = 16`} size={96} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={960} y={440} start={L(2) + 14} tex={T`16 + 10 = ?`} size={110} />
      </Win>
      <Win from={L(3)}>
        <Eq x={960} y={440} start={end} tex={T`16 + 10 = ${gc(26)}`} size={110} />
      </Win>
      <ChoiceRow x={150} y={730} size={52} start={0} green={2} greenStart={end} />
      <Confetti x={COLX(5)} y={250} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

const BLOCKS_A = [0, 0, 1, 2, 3, 3];
const Sol2Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const SZ = 130, cx = 960, y = 150;
  const sp = ease(f, at(scene, 0, 0.35), 30);
  const flip = ease(f, at(scene, 2, 0.6), 12);
  const left = cx - (wordWidth(6, SZ) + SZ * 0.5 * 3) / 2;
  const bcx = (b: number) => left + [0, 2, 3, 4][b] * SZ * 1.12 + b * SZ * 0.5 + ([2, 1, 1, 2][b] * SZ * 1.12 - SZ * 0.12) / 2;
  const sizes = [2, 1, 1, 2];
  const start = f < at(scene, 2, 0.55) ? 'A' : 'B';
  return (
    <>
      <Word word="AABABB" cx={cx} y={y} size={SZ} blocks={BLOCKS_A} spread={sp} swap={flip} />
      {[0, 1, 2].map((k) => {
        const x = left + [2, 3, 4][k] * SZ * 1.12 + k * SZ * 0.5 - SZ * 0.06 + (SZ * 0.5 - 0) * 0.5 - SZ * 0.06;
        return <div key={k} style={{ position: 'absolute', left: x - 3, top: y - 30, width: 6, height: SZ + 60, background: RED, borderRadius: 3, opacity: ease(f, at(scene, 0, 0.45) + k * 6, 8) * sp }} />;
      })}
      {sizes.map((s, b) => (
        <Chip key={b} x={bcx(b)} y={y + SZ + 40} center start={L(1) + 6 + b * 10} color={GREY} size={64}>{s}</Chip>
      ))}
      <Label x={cx} y={y + SZ + 150} start={L(1) + 50} end={L(2)} size={48} color={GREY}>the letters take turns</Label>
      <div style={{ position: 'absolute', left: cx - 400, top: 500, width: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: ease(f, L(2), 10) }}>
        <span style={{ fontSize: 52, fontWeight: 800 }}>first letter:</span>
        {['A', 'B'].map((c) => <Tile key={c} x={0} y={0} size={96} ch={c} style={{ position: 'relative', opacity: start === c ? 1 : 0.28, transform: `scale(${start === c ? 1.12 : 0.9})` }} />)}
      </div>
      <Eq x={cx} y={640} start={L(3) + 10} tex={T`2 + 1 + 1 + 2 = 6`} size={96} />
    </>
  );
};

const Bar: React.FC<{ x: number; y: number; long: boolean; color?: string; op?: number }> = ({ x, y, long, color = '#aab4cf', op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: long ? 152 : 70, height: 70, borderRadius: 16, background: color, opacity: op }} />
);
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X0 = 120, ROW = [150, 280, 410, 540];
  const place = (seq: boolean[], idx: number) => X0 + seq.slice(0, idx).reduce((a, l) => a + (l ? 152 : 70) + 12, 0);
  const seqOf = (k: number, long: number) => Array.from({ length: 4 + (long - 0) }, (_, i) => i === k);
  void seqOf;
  const row0 = [false, false, false, false, false, false];
  const row3 = [true, true, true];
  const kStep = Math.min(4, Math.floor(Math.max(0, f - at(scene, 1, 0.3)) / 14));
  const row1 = [0, 1, 2, 3, 4].map((i) => i === kStep);
  const sw = ease(f, at(scene, 3, 0.2), 24);
  const row2 = [true, false, true, false];
  const xr2 = [0, 1, 2, 3].map((i) => place(row2, i));
  const doneSwap = f >= at(scene, 3, 0.6);
  const show = (rowIdx: number, start: number, seq: boolean[], xs?: number[], colors?: string[]) => (
    <Win from={start}>
      {seq.map((lg, i) => <Bar key={i} x={xs ? xs[i] : place(seq, i)} y={ROW[rowIdx]} long={lg} color={colors ? colors[i] : undefined} />)}
    </Win>
  );
  const colors2 = doneSwap || f < at(scene, 3, 0.1) ? undefined : [C.violet, '#aab4cf', '#f5a524', '#aab4cf'];
  const xr2s = [lerp(xr2[0], xr2[2], sw), xr2[1], lerp(xr2[2], xr2[0], sw), xr2[3]];
  const tx = 700;
  return (
    <>
      {show(0, 0, row0)}
      {show(1, at(scene, 1, 0.05), row1)}
      {show(2, at(scene, 2, 0.1), row2, xr2s, colors2)}
      {show(3, at(scene, 0, 0.55), row3)}
      <Eq x={tx} y={ROW[0] + 2} center={false} start={at(scene, 0, 0.3)} tex={T`1\text{ pattern}`} size={56} />
      <Eq x={tx} y={ROW[3] + 2} center={false} start={at(scene, 0, 0.75)} tex={T`1\text{ pattern}`} size={56} />
      <Eq x={tx} y={ROW[1] + 2} center={false} start={at(scene, 1, 0.8)} tex={T`5\text{ places}`} size={56} />
      <Eq x={tx} y={ROW[2] + 2} center={false} start={at(scene, 2, 0.55)} tex={T`4 \times 3 \div 2`} size={56} end={at(scene, 3, 0.7)} />
      <Eq x={tx} y={ROW[2] + 2} center={false} start={at(scene, 3, 0.7)} tex={T`6\text{ patterns}`} size={56} />
      {f >= at(scene, 3, 0.55) && f < L(4) && <Label x={tx + 360} y={ROW[2] + 8} center={false} start={at(scene, 3, 0.55)} size={44} color={GREY}>swap: nothing changes</Label>}
      <Eq x={1040} y={200} center={false} start={L(4) + 10} tex={T`1 + 5 + 6 + 1 = 13`} size={72} />
      <Label x={1040} y={330} center={false} start={at(scene, 4, 0.5)} size={48} color={GREY}>starts with</Label>
      <Tile x={1310} y={310} size={72} ch="A" style={{ opacity: ease(f, at(scene, 4, 0.5), 8) }} />
      <Label x={1400} y={330} center={false} start={at(scene, 4, 0.55)} size={48} color={GREY}>or</Label>
      <Tile x={1480} y={310} size={72} ch="B" style={{ opacity: ease(f, at(scene, 4, 0.55), 8) }} />
      <Eq x={1040} y={520} center={false} start={L(5) + 10} tex={T`2 \times 13 = ${gc(26)}`} size={96} />
      <Chime start={at(scene, 5, 0.5)} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y = [130, 260, 390, 520];
  const val = (i: number, v: number) => <Chip x={90} y={Y[i]} start={L(i) + 4} color={RED} size={60} soft>{v}</Chip>;
  return (
    <>
      {val(0, 13)}<Label x={420} y={Y[0] + 8} center={false} start={at(scene, 0, 0.55)} size={52} color={GREY}>the first letter?</Label>
      {val(1, 64)}<Eq x={420} y={Y[1] + 4} center={false} start={at(scene, 1, 0.45)} tex={T`2 \times 2 \times 2 \times 2 \times 2 \times 2 = 64`} size={60} />
      {val(2, 32)}<Eq x={420} y={Y[2] + 4} center={false} start={at(scene, 2, 0.5)} tex={T`64 \div 2 = 32`} size={60} />
      <Label x={950} y={Y[2] + 8} center={false} start={at(scene, 2, 0.7)} size={48} color={GREY}>just a guess</Label>
      {val(3, 24)}<Eq x={420} y={Y[3] + 4} center={false} start={at(scene, 3, 0.45)} tex={T`26 - 2 = 24`} size={60} />
      {f >= at(scene, 3, 0.65) && (
        <div style={{ opacity: ease(f, at(scene, 3, 0.65), 10) }}>
          {[0, 1, 2].map((i) => <Bar key={i} x={950 + i * 164} y={Y[3] + 4} long color="#d3d8e8" />)}
          <div style={{ position: 'absolute', left: 940, top: Y[3] + 35, width: 492, height: 8, background: RED, borderRadius: 4 }} />
        </div>
      )}
      <Word word="AABBAA" cx={520} y={680} size={96} start={L(4) + 4} />
      <Mk x={850} y={690} start={at(scene, 4, 0.5)} kind="ok" size={80} />
      <Word word="BBAABB" cx={1330} y={680} size={96} start={at(scene, 4, 0.6)} />
      <Mk x={1660} y={690} start={at(scene, 4, 0.8)} kind="ok" size={80} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const SZ = 120;
  return (
    <>
      <QCard x={60} y={130} w={1800} size={52} variant />
      <Slots cx={960} y={360} size={140} start={at(scene, 0, 0.3)} />
      <Word word="AAA" cx={600} y={600} size={SZ} start={at(scene, 0, 0.55)} />
      <Mk x={820} y={620} start={at(scene, 0, 0.7)} kind="ok" />
      <Word word="AAAA" cx={1340} y={600} size={SZ} start={at(scene, 0, 0.8)} />
      <Mk x={1640} y={620} start={at(scene, 1, 0.1)} kind="bad" />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} size={48} variant />
    <Slots cx={680} y={500} size={100} start={4} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = at(scene, 4, 0.85);
  return (
    <>
      <Table fills={{ 0: ['2', at(scene, 1, 0.3)], 1: ['4', at(scene, 1, 0.55)], 2: ['8', at(scene, 1, 0.8)], 3: ['14', at(scene, 2, 0.35)], 4: ['26', at(scene, 2, 0.85)], 5: ['48', end] }} qCell={5} qStart={L(3) + 20} hot={[]} />
      <CellArrows from={[0, 1, 2]} to={3} start={at(scene, 0, 0.5)} end={L(1)} />
      <Chip x={960} y={600} center start={at(scene, 0, 0.3)} end={L(1)} color={C.violet} size={60}>next = the last three added</Chip>
      <Eq x={800} y={400} start={at(scene, 2, 0.3)} tex={T`8 + 4 + 2 = 14`} size={80} />
      <Eq x={800} y={520} start={at(scene, 2, 0.8)} tex={T`14 + 8 + 4 = 26`} size={80} />
      <Eq x={800} y={660} start={L(3) + 10} tex={T`26 + 14 + 8 = ?`} size={80} end={end} />
      <Eq x={800} y={660} start={end} tex={T`26 + 14 + 8 = ${gc(48)}`} size={80} />
      <Confetti x={1560} y={600} start={end} seed={9} />
      <Badge x={1560} y={600} value="48" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const sp = ease(f, at(scene, 0, 0.2), 30);
  return (
    <>
      <Win to={L(2)}>
        <Word word="AABABB" cx={960} y={200} size={140} blocks={BLOCKS_A} spread={sp} />
        <Label x={960} y={430} start={at(scene, 0, 0.5)} size={60} color={C.violet}>blocks that take turns</Label>
      </Win>
      <Chip x={600} y={560} center start={L(1) + 8} color={GRN} size={60}>block patterns</Chip>
      <Label x={960} y={565} start={L(1) + 24} size={72}>×</Label>
      <Chip x={1330} y={560} center start={L(1) + 34} color={C.violet} size={60}>2 first letters</Chip>
      <SignOff start={at(scene, 2, 0.6)} text="Keep the pattern going!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-start': Sol1Start,
  'sol1-rule': Sol1Rule,
  'sol1-table': Sol1Table,
  'sol2-blocks': Sol2Blocks,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: tiles A and B above six empty slots, a small AAA struck in red. No counts, no cuts. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spell Them', <span key="a" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Tile x={130} y={50} size={170} ch="A" />
      <Tile x={340} y={50} size={170} ch="B" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 6 + i * 104, top: 290, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 20, border: `7px dashed ${GREY}` }} />
      ))}
      <div style={{ position: 'absolute', left: 130, top: 440, display: 'flex', gap: 10, alignItems: 'center' }}>
        {['A', 'A', 'A'].map((c, i) => <div key={i} style={{ width: 110, height: 110, borderRadius: 20, background: LC[c], color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</div>)}
      </div>
      <div style={{ position: 'absolute', left: 115, top: 492, width: 400, height: 10, background: RED, borderRadius: 5, transform: 'rotate(-14deg)' }} />
    </div>
  </ThumbFrame>
);
