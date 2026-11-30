import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-no-three-heads';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase (hyphenated numbers are one word, e.g. "twenty-four"). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (others skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
void rc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain text (ts px). */
const Pts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; ts?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, ts = 52, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ts, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-1deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: [number, number] }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`; optional dim window (opacity to .35 from `dimAt`). */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - 0.65 * ease(f, dimAt, 10));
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

// ---------- coin tiles ----------
const FACE: Record<string, { bg: string; fg: string; bd: string }> = {
  H: { bg: GRN, fg: '#fff', bd: GRN },
  T: { bg: VIO, fg: '#fff', bd: VIO },
  '?': { bg: '#fff', fg: '#aab1c3', bd: '#cfd4e2' },
  R: { bg: '#fff', fg: RED, bd: RED },
};
const Tile: React.FC<{ ch: string; x: number; y: number; size?: number; sy?: number; sc?: number; op?: number }> = ({ ch, x, y, size = 96, sy = 1, sc = 1, op = 1 }) => {
  const fc = FACE[ch === 'r' ? 'R' : ch];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: fc.bg, color: fc.fg, border: `${size >= 90 ? 5 : 4}px solid ${fc.bd}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.58), fontWeight: 900, transform: `scale(${sc}) scaleY(${sy})`, opacity: op, boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>
      {ch === 'r' ? 'H' : ch}
    </div>
  );
};
const rowW = (n: number, size: number, gap: number) => n * size + (n - 1) * gap;
/** Error-red outline around tiles a..b (inclusive) of a row. */
const RunBox: React.FC<{ x: number; y: number; a: number; b: number; size: number; gap: number; op?: number; dashed?: boolean }> = ({ x, y, a, b, size, gap, op = 1, dashed = false }) => (
  <div style={{ position: 'absolute', left: x + a * (size + gap) - 10, top: y - 10, width: rowW(b - a + 1, size, gap) + 20, height: size + 20, boxSizing: 'border-box', borderRadius: size * 0.28, border: `${dashed ? 4 : 7}px ${dashed ? 'dashed' : 'solid'} ${RED}`, opacity: op }} />
);
/** A row of tiles; each pops at its start frame (a number, or one per tile). */
const Tiles: React.FC<{ faces: string; x: number; y: number; size?: number; gap?: number; start?: number | number[]; end?: number; run?: [number, number]; runAt?: number }> = ({
  faces, x, y, size = 96, gap = 12, start = 0, end = INF, run, runAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const fo = 1 - ease(f, end - 7, 7);
  return (
    <>
      {faces.split('').map((ch, i) => {
        const s = Array.isArray(start) ? start[i] : start;
        if (f < s) return null;
        return <Tile key={i} ch={ch} x={x + i * (size + gap)} y={y} size={size} sc={Math.min(1, pop(f, s))} op={ease(f, s, 6) * fo} />;
      })}
      {run && f >= runAt && <RunBox x={x} y={y} a={run[0]} b={run[1]} size={size} gap={gap} op={ease(f, runAt, 8) * fo} />}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A coin is {mk(m1, 'flipped 8 times')} and the results are {mk(m2, 'written in order')}. How many of the possible lists {mk(m3, 'never have three heads in a row')}?
    </div>
  );
};
const QCardV: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Flip a coin 6 times. How many lists never have <span style={{ color: RED, fontWeight: 900 }}>FOUR</span> heads in a row?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const CHOICES = ['81', '128', '144', '149', '256'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const FACES8 = 'HTTHHTHT';
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 144, GP = 16;
  const x0 = 800 - rowW(8, SZ, GP) / 2;
  const run = wf(scene, 0, 'three heads');
  return (
    <>
      {range(8).map((i) => {
        const b = i * 8;
        const t = Math.min(1, Math.max(0, (f - b) / 24));
        const target = FACES8[i];
        const other = target === 'H' ? 'T' : 'H';
        let ch = target, sy = 1;
        if (f < b) ch = '?';
        else if (t < 1) {
          const ang = t * Math.PI * 4;
          ch = Math.floor(ang / Math.PI) % 2 === 0 ? target : other;
          sy = Math.max(0.08, Math.abs(Math.cos(ang)));
        }
        return <Tile key={i} ch={ch} x={x0 + i * (SZ + GP)} y={380} size={SZ} sy={sy} />;
      })}
      <Chip x={800} y={250} center start={wf(scene, 0, 'eight')} color={VIO} size={60}>8 coins</Chip>
      <Tiles faces="HHH" x={1500} y={430} size={96} run={[0, 2]} runAt={run} start={run} />
      <Label x={1656} y={270} center start={run + 6} size={110} color={RED} weight={900}>✕</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const SZ = 144, GP = 16, Wd = rowW(8, SZ, GP);
  const pulses = [wf(scene, 3, 'eighty-one'), wf(scene, 3, 'one hundred twenty-eight'), wf(scene, 3, 'one hundred forty-four'), wf(scene, 3, 'one hundred forty-nine'), wf(scene, 3, 'two hundred fifty-six')];
  return (
    <>
      <div style={{ position: 'absolute', left: 800 + 160 * k - Wd / 2, top: 380 - 230 * k, width: Wd, height: SZ, transformOrigin: '50% 0', transform: `scale(${1 - 0.4 * k})` }}>
        {FACES8.split('').map((ch, i) => <Tile key={i} ch={ch} x={i * (SZ + GP)} y={0} size={SZ} />)}
      </div>
      <QCard y={262} w={1800} sz={54} start={4} m1={wf(scene, 1, 'flipped')} m2={wf(scene, 1, 'written')} m3={wf(scene, 2, 'never')} />
      <ChoiceRow x={120} y={540} size={64} start={6} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eight = wf(scene, 0, 'eight', 0, 0);
  const two = wf(scene, 1, 'two heads');
  const three = wf(scene, 1, 'three heads');
  const SZ = 96, GP = 12;
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={340} size={48} gap={20} />
      <Pts x={80} y={450} parts={[[W('Each flip: H or T → a list of'), wf(scene, 0, 'each flip')], [W('8 letters'), eight]]} />
      <Tiles faces={FACES8} x={80} y={610} size={SZ} gap={GP} start={range(8).map((i) => eight + 4 + i * 3)} />
      {f >= eight && (
        <div style={{ position: 'absolute', left: 80, top: 722, width: rowW(8, SZ, GP), height: 26, boxSizing: 'border-box', borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}`, borderBottom: `6px solid ${C.ink}`, borderRadius: '0 0 14px 14px', opacity: ease(f, eight + 30, 10) }} />
      )}
      <Label x={80 + rowW(8, SZ, GP) / 2} y={752} center start={eight + 34} size={60} weight={900}>8</Label>
      <Label x={1100} y={450} start={two - 4} size={52} color={MUT}>What we know</Label>
      <Tiles faces="HH" x={1100} y={540} size={SZ} gap={GP} start={two} />
      <Label x={1340} y={565} start={two + 14} size={56} color={OK} weight={900}>✓ fine</Label>
      <Tiles faces="HHH" x={1100} y={690} size={SZ} gap={GP} start={three} run={[0, 2]} runAt={three + 12} />
      <Label x={1470} y={715} start={three + 22} size={56} color={RED} weight={900}>✕ out</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={410} size={48} gap={18} />
    <Tiles faces="????????" x={60} y={560} size={96} gap={12} start={6} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardV w={1240} sz={48} y={150} />
    <Tiles faces="??????" x={60} y={380} size={96} gap={12} start={6} />
    <Tiles faces="HHHH" x={60} y={540} size={96} gap={12} start={10} run={[0, 3]} runAt={14} />
    <Label x={520} y={560} start={14} size={72} color={RED} weight={900}>✕</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- table machinery ----------
const COL = { fl: 160, t: 380, h: 660, hh: 980, tot: 1300 };
const rowTop = (k: number) => 215 + (k - 1) * 58;
const rowCy = (k: number) => rowTop(k) + 29;
const Head: React.FC<{ cx: number; faces: string; start: number; y?: number }> = ({ cx, faces, start, y = 125 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = faces.length;
  const w = 40 + n * 72 + (n - 1) * 6;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: 72, opacity: p, transform: `translateY(${(1 - p) * -12}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: -6, fontSize: 56, fontWeight: 900, color: MUT }}>…</div>
      {faces.split('').map((ch, i) => <Tile key={i} ch={ch} x={40 + i * 78} y={0} size={72} />)}
    </div>
  );
};
const HeadText: React.FC<{ cx: number; text: string; start: number; y?: number }> = ({ cx, text, start, y = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return <div style={{ position: 'absolute', left: cx - 160, width: 320, textAlign: 'center', top: y, fontSize: 52, fontWeight: 900, color: MUT, opacity: p }}>{text}</div>;
};
const Cell: React.FC<{ cx: number; k: number; text: string | number; at: number; from?: [number, number]; color?: string; weight?: number; scale?: number }> = ({ cx, k, text, at: a, from, color = C.ink, weight = 900, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, 14);
  const x = from ? from[0] + (cx - from[0]) * p : cx;
  const y = from ? from[1] + (rowCy(k) - from[1]) * p : rowCy(k);
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 29, width: 180, height: 58, lineHeight: '58px', textAlign: 'center', fontSize: 54, fontWeight: weight, color, opacity: from ? 0.3 + 0.7 * p : ease(f, a, 6), transform: `scale(${scale})` }}>{text}</div>
  );
};
const Band: React.FC<{ k: number; x1: number; x2: number; start: number; color?: string; solid?: boolean }> = ({ k, x1, x2, start, color = 'rgba(123,97,255,0.07)', solid = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x1, top: rowTop(k) + 2, width: x2 - x1, height: 54, boxSizing: 'border-box', borderRadius: 16, background: solid ? 'transparent' : color, border: solid ? `5px solid ${color}` : 'none', opacity: ease(f, start, 8) }} />;
};

type RowT = { fl: number; c: number[]; t: number };
/** One table row: flips label, cells sliding in from the row above (…T from the total, others from the left neighbour). */
const TRow: React.FC<{ k: number; cols: number[]; vals: number[]; tot: number | string; tm: RowT; totColor?: string; slide?: boolean }> = ({ k, cols, vals, tot, tm, totColor = C.ink, slide = true }) => {
  const prevTotX = cols[cols.length - 1];
  return (
    <>
      <Band k={k} x1={80} x2={prevTotX + 160} start={tm.fl} />
      <Cell cx={COL.fl} k={k} text={k} at={tm.fl} color={MUT} />
      {vals.map((v, j) => (
        <Cell key={j} cx={cols[j]} k={k} text={v} at={tm.c[j]} from={k > 1 && slide ? [j === 0 ? prevTotX : cols[j - 1], rowCy(k - 1)] : undefined} color={C.ink} />
      ))}
      <Cell cx={prevTotX} k={k} text={tot} at={tm.t} color={totColor} />
    </>
  );
};

// ---------- sol1: columns ----------
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color: string; start: number; label?: string; lt?: number }> = ({ a, b, color, start, label, lt = 0.3 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const x2 = a[0] + (b[0] - a[0]) * p, y2 = a[1] + (b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 26;
  const pts = [[x2, y2], [x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)], [x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)]].map((q) => q.join(',')).join(' ');
  const lx = a[0] + (b[0] - a[0]) * lt, ly = a[1] + (b[1] - a[1]) * lt;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={a[0]} y1={a[1]} x2={x2} y2={y2} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={pts} fill={color} />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: lx, top: ly - 30, transform: 'translateX(-50%)', background: '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '0 16px', fontSize: 48, lineHeight: '54px', fontWeight: 900, color, opacity: ease(f, start + 8, 8), whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};
const LEGEND: [string, string, string][] = [['+T', 'all → …T', GRN], ['+H', '…T → …H', VIO], ['+H', '…H → …HH', VIO], ['+H', '…HH → ✕', RED]];
const Legend: React.FC<{ ats: number[] }> = ({ ats }) => {
  const f = useCurrentFrame();
  return (
    <>
      {LEGEND.map(([a, b, c], i) => (
        <div key={i} style={{ position: 'absolute', left: 1490, top: 135 + i * 66, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, ats[i], 10), transform: `translateX(${(1 - ease(f, ats[i], 10)) * 20}px)` }}>
          <span style={{ color: c, fontWeight: 900 }}>{a}</span> {b}
        </div>
      ))}
    </>
  );
};
const BoxRow: React.FC<{ y: number; start: number; label: string; dim?: boolean }> = ({ y, start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const items: [number, string][] = [[COL.t, '…T'], [COL.h, '…H'], [COL.hh, '…HH']];
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: y + 12, fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, start, 10) }}>{label}</div>
      {items.map(([cx, t], i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 110, top: y, width: 220, height: 80, boxSizing: 'border-box', borderRadius: 20, border: `4px dashed #b5bccd`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: MUT, opacity: ease(f, start + i * 3, 10) }}>{t}</div>
      ))}
    </>
  );
};
const Sol1Columns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const eight = wf(scene, 0, 'eight');
  const sh = wf(scene, 0, 'start short');
  const z = wf(scene, 1, 'zero heads'), o = wf(scene, 1, 'one head'), t2 = wf(scene, 1, 'two heads');
  const k = ease(f, sh, 20);
  const Y1 = 310, Y2 = 560;
  const a1 = wf(scene, 2, 'tails fits'), a2 = wf(scene, 2, 'any good'), a3 = wf(scene, 2, 'the tails column');
  const h1 = wf(scene, 3, 'heads after a tails'), h2 = wf(scene, 3, 'heads after one head');
  const th = wf(scene, 4, 'that\'s three');
  const out = wf(scene, 4, 'thrown out');
  return (
    <>
      <Win from={0} to={L2}>
        {range(8).map((i) => {
          if (f < eight + i * 3) return null;
          const x0 = 960 - rowW(8, 96, 12) / 2;
          const xi = x0 + i * 108;
          const x = xi + (912 - xi) * k;
          return <Tile key={i} ch={FACES8[i]} x={x} y={430} size={96} sc={Math.min(1, pop(f, eight + i * 3))} op={i === 0 ? 1 : 1 - k} />;
        })}
        <Chip x={960} y={300} center start={sh} color={GRN} size={60}>Start short, grow the lists</Chip>
      </Win>
      <Head cx={COL.t} faces="T" start={z} />
      <Head cx={COL.h} faces="H" start={o} />
      <Head cx={COL.hh} faces="HH" start={t2} />
      <HeadText cx={COL.tot} text="Total" start={t2 + 26} />
      <HeadText cx={COL.t} text="streak 0" start={z + 6} y={205} />
      <HeadText cx={COL.h} text="streak 1" start={o + 6} y={205} />
      <HeadText cx={COL.hh} text="streak 2" start={t2 + 6} y={205} />
      <Win from={L3}>
        <BoxRow y={Y1} start={L3} label="now" />
        <BoxRow y={Y2} start={L3 + 6} label="next" />
        {[COL.t, COL.h, COL.hh].map((cx, i) => (
          <Arrow key={i} a={[cx, Y1 + 80]} b={[350 + i * 70, Y2]} color={GRN} start={[a1, a2, a3][i]} label="+T" lt={0.25} />
        ))}
        <Arrow a={[470, Y1 + 80]} b={[640, Y2]} color={VIO} start={h1} label="+H" lt={0.8} />
        <Arrow a={[770, Y1 + 80]} b={[940, Y2]} color={VIO} start={h2} label="+H" lt={0.8} />
        <Arrow a={[1040, Y1 + 80]} b={[1180, 530]} color={RED} start={th} />
        <Label x={1200} y={540} start={th + 14} size={96} color={RED} weight={900}>✕</Label>
        <Label x={900} y={670} start={out - 8} size={52} color={RED}>HHH: thrown out</Label>
      </Win>
      <Legend ats={[a1, h1, h2, th]} />
    </>
  );
};

// ---------- sol1: table ----------
const ROWS = [[1, 1, 0], [2, 1, 1], [4, 2, 1], [7, 4, 2], [13, 7, 4], [24, 13, 7], [44, 24, 13], [81, 44, 24]];
const TOTS = [2, 4, 7, 13, 24, 44, 81, 149];
const COLS3 = [COL.t, COL.h, COL.hh, COL.tot];
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5), L7 = at(scene, 6);
  const end6 = lineEnd(scene, 5);
  const rows: RowT[] = [];
  const mk3 = (line: number, fl: number, words: string, after?: string) => {
    const q = sq(scene, line, words, after);
    rows.push({ fl, c: [q[0], q[1], q[2]], t: q[3] });
  };
  mk3(0, wf(scene, 0, 'one flip'), 'one one zero two', 'gives');
  mk3(0, wf(scene, 0, 'two flips'), 'two one one four', 'give');
  mk3(1, wf(scene, 1, 'three flips'), 'four two one seven', 'three flips');
  mk3(2, wf(scene, 2, 'four flips'), 'seven four two thirteen', 'four flips');
  mk3(2, wf(scene, 2, 'five flips'), 'thirteen seven four twenty-four', 'five flips');
  mk3(3, wf(scene, 3, 'six flips'), 'twenty-four thirteen seven forty-four', 'six flips');
  mk3(3, wf(scene, 3, 'seven flips'), 'forty-four twenty-four thirteen eighty-one', 'seven flips');
  const q8 = sq(scene, 4, 'eighty-one forty-four twenty-four', 'eight');
  const add = wf(scene, 4, 'add');
  rows.push({ fl: wf(scene, 4, 'number eight', 1), c: q8, t: add });
  const only = wf(scene, 1, 'only heads');
  const sev = sq(scene, 6, 'seven four two', 'like');
  const fl4 = wf(scene, 6, 'four flips');
  const g149 = wf(scene, 5, 'forty-nine');
  return (
    <>
      <HeadText cx={COL.fl} text="flips" start={0} />
      <Head cx={COL.t} faces="T" start={0} />
      <Head cx={COL.h} faces="H" start={0} />
      <Head cx={COL.hh} faces="HH" start={0} />
      <HeadText cx={COL.tot} text="Total" start={0} />
      <Legend ats={[0, 0, 0, 0]} />
      {ROWS.map((r, i) => (
        <TRow key={i} k={i + 1} cols={COLS3} vals={r} tot={i === 7 ? (f >= g149 ? 149 : '?') : TOTS[i]} tm={rows[i]} totColor={i === 7 && f >= g149 ? OK : C.ink} />
      ))}
      {f >= g149 && f < g149 + 40 && (
        <div style={{ position: 'absolute', left: COL.tot - 130, top: rowTop(8) - 14, width: 260, height: 86, borderRadius: 24, border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.12)', opacity: 1 - ease(f, g149 + 20, 20), transform: `scale(${1 + 0.25 * (1 - ease(f, g149, 24))})` }} />
      )}
      <Band k={8} x1={COL.tot - 130} x2={COL.tot + 130} start={g149} color={OK} solid />
      {/* L2: only HHH is gone */}
      <Label x={1490} y={440} start={only} end={at(scene, 2)} size={48} color={RED}>only HHH is gone</Label>
      <Tiles faces="HHH" x={1490} y={520} size={72} gap={10} start={only + 8} end={at(scene, 2)} run={[0, 2]} runAt={only + 12} />
      {/* L5: 81 + 44 + 24 */}
      <Pts x={1480} y={440} end={L6} parts={[[T`81 + 44 + 24`, add]]} size={54} />
      {/* answer */}
      <ChoiceRow x={80} y={725} size={48} gap={18} greenAt={wf(scene, 5, 'choice')} />
      <Confetti x={COL.tot} y={rowCy(8)} start={end6} seed={4} />
      <Chime start={end6} />
      {/* L7: the shortcut */}
      <Band k={4} x1={80} x2={COL.tot + 160} start={fl4} color={AMB} solid />
      {[3, 2, 1].map((k, i) => <Band key={k} k={k} x1={COL.tot - 90} x2={COL.tot + 90} start={sev[i]} color={AMB} solid />)}
      {f >= L7 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, sev[0], 10) }}>
          <path d={`M ${COL.tot + 92} ${rowCy(1)} H 1462 V ${rowCy(4)} H ${COL.tot + 100}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={`${COL.tot + 98},${rowCy(4)} ${COL.tot + 124},${rowCy(4) - 14} ${COL.tot + 124},${rowCy(4) + 14}`} fill={AMB} />
        </svg>
      )}
      <Label x={1490} y={420} start={fl4} size={48} color={AMB}>from 4 flips on</Label>
      <Pts x={1490} y={500} parts={[[T`7`, sev[0]], [T`{} + 4`, sev[1]], [T`{} + 2`, sev[2]], [T`= 13`, sev[2] + 10]]} size={56} gap={4} />
    </>
  );
};

// ---------- sol2: tails and slots ----------
const SW = 88, WW = 64, SH = 176, TS = 72;
const stripW = (n: number) => (n + 1) * SW + n * WW;
type Hd = { s: number; k: number; at: number; to?: number; red?: boolean; ghost?: boolean };
const hs = (specs: [number, number][], at0: number, step = 6, to?: number): Hd[] => specs.map(([s, k], i) => ({ s, k, at: at0 + i * step, to }));
const SlotStrip: React.FC<{ walls: number; cx: number; y?: number; ws: number; ss: number; heads?: Hd[] }> = ({ walls, cx, y = 190, ws, ss, heads = [] }) => {
  const f = useCurrentFrame();
  const left = cx - stripW(walls) / 2;
  const sx = (i: number) => left + i * (SW + WW);
  return (
    <>
      {range(walls + 1).map((i) => f >= ss + i * 3 && (
        <div key={`s${i}`} style={{ position: 'absolute', left: sx(i), top: y, width: SW, height: SH, boxSizing: 'border-box', borderRadius: 16, border: '4px dashed #b5bccd', background: 'rgba(255,255,255,0.7)', opacity: ease(f, ss + i * 3, 8) }} />
      ))}
      {range(walls).map((i) => f >= ws + i * 3 && (
        <div key={`w${i}`} style={{ position: 'absolute', left: sx(i) + SW, top: y, width: WW, height: SH, borderRadius: 14, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, ws + i * 3, 8), transform: `scaleY(${0.4 + 0.6 * pop(f, ws + i * 3)})`, transformOrigin: '50% 100%' }}>T</div>
      ))}
      {heads.map((h, i) => {
        if (f < h.at || (h.to !== undefined && f >= h.to)) return null;
        const p = ease(f, h.at, 10);
        const ty = (1 - p) * -70;
        const xs = sx(h.s) + (SW - TS) / 2;
        const ys = y + SH - 8 - TS - h.k * (TS + 8);
        return <Tile key={i} ch={h.red ? 'r' : 'H'} x={xs} y={ys + ty} size={TS} op={(h.ghost ? 0.3 : 1) * p} />;
      })}
    </>
  );
};
const TALLY: [number, number][] = [[8, 1], [7, 8], [6, 28], [5, 50], [4, 45], [3, 16], [2, 1], [1, 0]];
const Tally: React.FC<{ ats: number[]; hot: number[] }> = ({ ats, hot }) => {
  const f = useCurrentFrame();
  const first = Math.min(...ats);
  return (
    <>
      <Label x={1470} y={125} start={first} size={48} color={MUT}>tails: lists</Label>
      {TALLY.map(([t, v], i) => f >= ats[i] && (
        <div key={i} style={{ position: 'absolute', left: 1460, top: 195 + i * 62, width: 330, height: 58, boxSizing: 'border-box', borderRadius: 16, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
          background: f >= hot[i] ? 'rgba(245,159,10,0.22)' : '#fff', border: `4px solid ${f >= hot[i] ? AMB : '#e3e6ee'}`, opacity: ease(f, ats[i], 8), transform: `translateX(${(1 - ease(f, ats[i], 10)) * 30}px)` }}>
          <span>{t}</span><span style={{ color: VIO }}>T</span><span>:</span><span style={{ color: v === 0 ? RED : C.ink }}>{v}</span>
        </div>
      ))}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const CX = 740;
  const ROW1 = 410, ROW2 = 485, EQ = 570;
  // L0
  const holds = w(0, 'holds');
  const two0 = w(0, 'two heads');
  const h0: Hd[] = [...hs([[1, 0], [1, 1], [2, 0], [4, 0], [4, 1], [5, 0]], holds, 6), { s: 1, k: 2, at: two0, red: true }];
  // L1
  const picks = w(1, 'picks');
  const hop = range(8).map((i) => picks + i * 6);
  const h1: Hd[] = range(8).map((i) => ({ s: i, k: 0, at: hop[i], to: i === 7 ? undefined : hop[i + 1] }));
  const ghosts: Hd[] = range(7).map((i) => ({ s: i, k: 0, at: hop[i + 1], ghost: true }));
  const sum = sq(scene, 12, 'one eight twenty-eight fifty forty-five sixteen one');
  const sumTex = [T`1`, T`{} + 8`, T`{} + 28`, T`{} + 50`, T`{} + 45`, T`{} + 16`, T`{} + 1`];
  const hot = [sum[0], sum[1], sum[2], sum[3], sum[4], sum[5], sum[6], INF];
  // L2-L3: six tails
  const d2 = w(2, 'twenty-one'), s2 = w(3, 'seven'), e2 = w(3, 'twenty-eight');
  // L4-L5: five tails
  const d3 = w(4, 'twenty'), p3 = w(5, 'a pair'), s3 = w(5, 'thirty'), e3 = w(5, 'fifty');
  // L6-L8: four tails
  const d4 = w(6, 'five ways'), p4 = w(7, 'a pair'), s4 = w(7, 'thirty'), tp = w(8, 'two pairs');
  const d5 = w(8, 'ten'), e5 = w(8, 'forty-five');
  // L9-L10: three tails
  const p6 = w(9, 'two pairs'), q6 = w(10, 'a pair'), tw = w(9, 'twelve'), e6 = w(10, 'sixteen');
  // L11: two tails, then one tail
  const each = w(11, 'two in each'), one7 = w(11, 'one tail'), sev7 = w(11, 'seven heads'), atall = w(11, 'at all');
  return (
    <>
      <Tally ats={[w(1, 'one list', 0, 6), w(1, 'eight lists', 0, 8), w(3, 'twenty-eight', 0, 10), w(5, 'fifty', 0, 6), w(8, 'forty-five', 0, 8), w(10, 'sixteen', 0, 6), w(11, 'just one', 0, 10), w(11, 'at all', 0, 4)]} hot={hot} />
      {/* L0: five walls, six slots */}
      <Win from={0} to={L(1)}>
        <SlotStrip walls={5} cx={CX} ws={w(0, 'tails')} ss={w(0, 'slot')} heads={h0} />
        <Chip x={CX} y={420} center start={two0} color={RED} soft size={56}>at most 2 per slot</Chip>
        <Label x={566} y={112} start={two0 + 8} size={72} color={RED} weight={900}>✕</Label>
      </Win>
      {/* L1: eight tails, then seven tails and one head */}
      <Win from={L(1)} to={L(2)}>
        <Win from={0} to={w(1, 'seven tails')}>
          <SlotStrip walls={8} cx={CX} ws={L(1)} ss={L(1) + 10} />
        </Win>
        <Win from={w(1, 'seven tails')}>
          <SlotStrip walls={7} cx={CX} ws={w(1, 'seven tails')} ss={w(1, 'seven tails', 1)} heads={[...h1, ...ghosts]} />
          <Chip x={CX} y={420} center start={w(1, 'eight lists')} color={GRN} size={56}>8 ways</Chip>
        </Win>
        <Chip x={CX} y={420} center start={w(1, 'one list', 0, 4)} end={w(1, 'seven tails')} color={GRN} soft size={56}>1 way</Chip>
      </Win>
      {/* L2-L3: six tails, two heads */}
      <Win from={L(2)} to={L(4)}>
        <SlotStrip walls={6} cx={CX} ws={L(2)} ss={w(2, 'seven slots')} heads={[...hs([[1, 0], [4, 0]], w(2, 'two heads'), 6, w(3, 'one slot')), ...hs([[2, 0], [2, 1]], w(3, 'one slot'), 6)]} />
        <Pts x={100} y={ROW1} parts={[[W('2 different slots:'), w(2, 'two different')], [T`7 \times 6 \div 2 =`, w(2, 'seven', 0, 0, 1)], [W('21'), d2], [W('ways'), d2]]} />
        <Pts x={100} y={ROW2} parts={[[W('both in 1 slot:'), w(3, 'both')], [W('7'), s2], [W('ways'), s2]]} />
        <Pts x={100} y={EQ} parts={[[T`21 + 7 =`, e2 - 8], [T`28`, e2]]} lastColor={OK} size={64} />
      </Win>
      {/* L4-L5: five tails, three heads */}
      <Win from={L(4)} to={L(6)}>
        <SlotStrip walls={5} cx={CX} ws={L(4)} ss={w(4, 'six slots')} heads={[...hs([[0, 0], [2, 0], [4, 0]], w(4, 'three different'), 6, p3), ...hs([[1, 0], [1, 1], [4, 0]], p3, 6)]} />
        <Pts x={100} y={ROW1} parts={[[W('3 different slots:'), w(4, 'three different')], [T`6 \times 5 \times 4 \div 6 =`, w(4, 'six times')], [W('20'), d3], [W('ways'), d3]]} />
        <Pts x={100} y={ROW2} parts={[[W('a pair + a single:'), p3], [T`6 \times 5 =`, w(5, 'six places')], [W('30'), s3], [W('ways'), s3]]} />
        <Pts x={100} y={EQ} parts={[[T`20 + 30 =`, s3 + 8], [T`50`, e3]]} lastColor={OK} size={64} />
      </Win>
      {/* L6-L8: four tails, four heads */}
      <Win from={L(6)} to={L(9)}>
        <SlotStrip walls={4} cx={CX} ws={L(6)} ss={w(6, 'five slots')} heads={[...hs([[0, 0], [1, 0], [2, 0], [3, 0]], w(6, 'four singles'), 5, p4), ...hs([[0, 0], [0, 1], [2, 0], [4, 0]], p4, 5, tp), ...hs([[1, 0], [1, 1], [3, 0], [3, 1]], tp, 5)]} />
        <Pts x={100} y={ROW1} parts={[[W('4 singles: 1 slot left empty:'), w(6, 'four singles')], [W('5'), d4], [W('ways'), d4]]} />
        <Pts x={100} y={ROW2} parts={[[W('a pair +'), p4], [W('2 singles:'), w(7, 'two singles')], [T`5 \times 6 =`, w(7, 'five slots')], [W('30'), s4], [W('ways'), s4]]} />
        <Pts x={100} y={EQ - 20} parts={[[W('2 pairs:'), tp], [T`5 \times 4 \div 2 =`, w(8, 'five times')], [W('10'), d5], [W('ways'), d5]]} />
        <Pts x={100} y={EQ + 60} parts={[[T`5 + 30 + 10 =`, e5 - 10], [T`45`, e5]]} lastColor={OK} size={64} />
      </Win>
      {/* L9-L10: three tails, five heads */}
      <Win from={L(9)} to={L(11)}>
        <SlotStrip walls={3} cx={CX} ws={L(9)} ss={w(9, 'four slots')} heads={[...hs([[0, 0], [0, 1], [1, 0], [1, 1], [3, 0]], p6, 5, q6), ...hs([[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]], q6, 5)]} />
        <Pts x={100} y={ROW1} parts={[[W('2 pairs + a single:'), p6], [T`4 \times 3 =`, w(9, 'four picks')], [W('12'), tw], [W('ways'), tw]]} />
        <Pts x={100} y={ROW2} parts={[[W('a pair + 3 singles:'), q6], [W('4 places ='), w(10, 'four places')], [W('4 ways'), w(10, 'four places', 0, 6)]]} />
        <Pts x={100} y={EQ} parts={[[T`12 + 4 =`, e6 - 8], [T`16`, e6]]} lastColor={OK} size={64} />
      </Win>
      {/* L11: two tails, then one tail */}
      <Win from={L(11)} to={L(12)}>
        <Win from={0} to={one7}>
          <SlotStrip walls={2} cx={CX} ws={L(11)} ss={w(11, 'three slots')} heads={hs([[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], each, 5)} />
        </Win>
        <Win from={one7}>
          <SlotStrip walls={1} cx={CX} ws={one7} ss={one7 + 4} heads={hs([[0, 0], [0, 1], [1, 0], [1, 1]], one7 + 8, 4)} />
          {range(3).map((i) => <TileAt key={i} x={CX + 200 + i * 84} y={290} at={sev7 + i * 5} />)}
          <Label x={CX + 200} y={380} start={w(11, 'fit')} size={52} color={RED}>no room</Label>
        </Win>
        <Chip x={CX} y={420} center start={w(11, 'just one')} end={one7} color={GRN} size={56}>1 list</Chip>
        <Chip x={CX} y={500} center start={atall} color={RED} size={56}>0 lists</Chip>
      </Win>
      {/* L8-L9: add up */}
      <Win from={L(12)} to={L(14)}>
        <Pts x={100} y={330} size={68} gap={4} parts={sumTex.map((t, i): Part => [t, sum[i]])} />
        <Pts x={100} y={450} size={96} parts={[[T`= 149`, at(scene, 13, 0)]]} lastColor={OK} />
      </Win>
      {/* L10: when to use it */}
      <Win from={L(14)}>
        <Chip x={100} y={200} start={L(14) + 4} color={VIO} size={60}>When to use it</Chip>
        <Label x={100} y={340} start={w(14, 'quick check')} size={60}>a quick check on short lists</Label>
        <Label x={100} y={450} start={w(14, 'long ones')} size={60} color={GRN}>long lists → the table</Label>
      </Win>
    </>
  );
};
const TileAt: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <Tile ch="r" x={x} y={y} size={TS} op={ease(f, a, 8)} />;
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; color?: string; dimAt?: number; head?: React.ReactNode; children?: React.ReactNode }> = ({ x, y, w, h, at: a, color = RED, dimAt = INF, head, children }) => (
  <Win from={a} dimAt={dimAt}>
    <Card x={x} y={y} w={w} h={h} start={a} color={color} />
    {head && <div style={{ position: 'absolute', left: x + 28, top: y + 20 }}>{head}</div>}
    {children}
  </Win>
);
const HeadChip: React.FC<{ l: string; v: string; color?: string }> = ({ l, v, color = RED }) => (
  <div style={{ display: 'inline-flex', gap: 14, background: color, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900 }}><span>{l}</span><span>{v}</span></div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const X1 = 80, X2 = 1000, Y1 = 135, Y2 = 495, CW = 840, CH = 340;
  // L6: the HHH start positions
  const SZ = 96, GP = 12, TX = 130, TY = 340;
  const steps = [w(5, 'later', 0, 0), w(5, 'later', 0, 17), w(5, 'later', 0, 34), w(5, 'later', 0, 51), w(5, 'later', 0, 68)];
  const st = steps.filter((s) => f >= s).length;
  const s0 = 1 + st; // 1-based start flip of the HHH run
  const faces = range(8).map((i) => (st === 0 ? (i < 3 ? 'H' : '?') : i === s0 - 2 ? 'T' : i >= s0 - 1 && i <= s0 + 1 ? 'H' : '?')).join('');
  const b = sq(scene, 6, 'heads heads heads tails heads heads heads tails', 'like');
  const sixteen = w(5, 'sixteen'), twelve = w(5, 'twelve');
  return (
    <>
      {/* L1-L4: four cards */}
      <Win from={0} to={L(4)}>
        <TCard x={X1} y={Y1} w={CW} h={CH} at={0} dimAt={L(1)} head={<HeadChip l="E" v="256" />}>
          <Pts x={X1 + 30} y={Y1 + 100} parts={[[T`2 \times 2 \times \cdots \times 2`, w(0, 'two to')]]} size={56} />
          <Pts x={X1 + 30} y={Y1 + 175} parts={[[T`= 2^8 =`, w(0, 'eighth')], [T`256`, w(0, 'eighth', 0, 6)]]} size={60} />
          <Chip x={X1 + 30} y={Y1 + 255} start={w(0, 'ignores')} color={RED} soft size={48}>ignores the rule</Chip>
        </TCard>
        <TCard x={X2} y={Y1} w={CW} h={CH} at={L(1)} dimAt={L(2)} head={<HeadChip l="A" v="81" />}>
          <Pts x={X2 + 30} y={Y1 + 100} parts={[[W('7 flips: 81'), w(1, 'seven flips')]]} />
          <Pts x={X2 + 30} y={Y1 + 170} parts={[[W('8 flips: ?'), w(1, 'not eight')]]} color={MUT} />
          <Chip x={X2 + 30} y={Y1 + 255} start={w(1, 'early')} color={RED} soft size={48}>one row early</Chip>
        </TCard>
        <TCard x={X1} y={Y2} w={CW} h={CH} at={L(2)} dimAt={L(3)} head={<HeadChip l="B" v="128" />}>
          <Pts x={X1 + 30} y={Y2 + 110} parts={[[T`256 \div 2 =`, w(2, 'two hundred fifty-six')], [T`128`, w(2, 'two hundred fifty-six', 0, 8)]]} size={64} />
          <Chip x={X1 + 30} y={Y2 + 255} start={w(2, 'guessed')} color={RED} soft size={48}>guess: half are out?</Chip>
        </TCard>
        <TCard x={X2} y={Y2} w={CW} h={CH} at={L(3)} color={OK} head={<HeadChip l="the real count" v="" color={OK} />}>
          <Pts x={X2 + 30} y={Y2 + 100} parts={[[W('good lists:'), w(3, 'found')], [W('149'), w(3, 'forty-nine')]]} lastColor={OK} />
          <Pts x={X2 + 30} y={Y2 + 190} parts={[[T`256 - 149 =`, w(3, 'only')], [T`107`, w(3, 'seven')], [W('bad'), w(3, 'bad')]]} lastColor={RED} size={60} />
        </TCard>
      </Win>
      {/* L5-L8: the 144 story */}
      <Win from={L(4)}>
        <Card x={80} y={135} w={1760} h={700} start={L(4)} />
        <div style={{ position: 'absolute', left: 110, top: 155 }}><HeadChip l="C" v="144" /></div>
        <Pts x={420} y={165} parts={[[W('count the bad lists'), w(4, 'counted')], [W('by where HHH starts'), w(4, 'by where')]]} />
        <Win from={w(4, 'where')} to={L(6)}>
          <Tiles faces={faces} x={TX} y={TY} size={SZ} gap={GP} />
          {range(st).map((i) => <RunBox key={i} x={TX} y={TY} a={i} b={i + 2} size={SZ} gap={GP} dashed op={0.4} />)}
          <RunBox x={TX} y={TY} a={s0 - 1} b={s0 + 1} size={SZ} gap={GP} />
        </Win>
        <Win from={L(5)} to={L(6)}>
          <Pts x={1060} y={330} parts={[[T`2^5 =`, w(5, 'thirty-two', 0, -6)], [T`32`, w(5, 'thirty-two')]]} size={64} />
          <Pts x={1060} y={430} parts={[[T`2^4 =`, sixteen - 6], [T`16`, sixteen], [W('each'), w(5, 'each')]]} size={64} />
          <Pts x={1060} y={530} parts={[[T`5 \times 16`, w(5, 'five')]]} size={64} />
          <Pts x={1060} y={630} parts={[[T`32 + 5 \times 16 =`, twelve - 6], [T`112`, twelve]]} size={64} lastColor={C.ink} />
        </Win>
        <Win from={L(6)}>
          <Tiles faces="HHHTHHHT" x={TX} y={TY} size={SZ} gap={GP} start={b} />
          <RunBox x={TX} y={TY} a={0} b={2} size={SZ} gap={GP} op={1} />
          <Label x={TX} y={TY + 118} start={b[2]} size={48} color={RED}>first HHH</Label>
          <RunBox x={TX} y={TY} a={4} b={6} size={SZ} gap={GP} op={f >= b[6] ? 1 : 0} />
          <Label x={TX + 4 * (SZ + GP)} y={TY + 118} start={b[6]} size={48} color={RED}>second HHH</Label>
          <Chip x={1100} y={350} start={b[7]} color={RED} size={56}>counted twice</Chip>
        </Win>
        <Pts x={130} y={700} parts={[[T`256 - 112 =`, twelve + 18], [T`144`, twelve + 26]]} size={64} />
        <Strike x={120} y={735} w={540} start={w(7, 'not')} />
        <Win from={L(7)}>
          <Pts x={130} y={540} parts={[[T`112 - 5 =`, w(7, 'five')], [T`107`, w(7, 'seven')], [W('bad lists'), w(7, 'bad')]]} size={72} lastColor={RED} />
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const six = wf(scene, 0, 'six'), four = wf(scene, 0, 'four heads'), how = wf(scene, 0, 'how many');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCardV y={250} w={1800} sz={52} start={wf(scene, 0, 'flip')} />
      <Tiles faces="??????" x={80} y={500} size={120} gap={14} start={six} />
      <Tiles faces="HHHH" x={1180} y={520} size={96} gap={12} start={four} run={[0, 3]} runAt={four + 6} />
      <Label x={1690} y={520} start={four + 14} size={96} color={RED} weight={900}>✕</Label>
      <Chip x={540} y={690} center start={how} color={GRN} size={64}>How many lists?</Chip>
    </>
  );
};

// ---------- variant answer ----------
const COL4 = [360, 600, 870, 1200, 1520];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 5);
  const hd = [w(0, 'tails'), w(0, 'one head'), w(0, 'two heads'), w(0, 'three heads')];
  const tot12 = sq(scene, 1, 'two four eight fifteen', 'give');
  const lab = w(1, 'flips');
  const only = w(1, 'only');
  const r4s = sq(scene, 2, 'eight four two one', 'give');
  const r4 = (j: number) => r4s[j];
  const q5 = sq(scene, 3, 'fifteen eight four two twenty-nine');
  const q6 = sq(scene, 4, 'twenty-nine fifteen eight four');
  const add = w(4, 'add');
  const rows: [number, RowT][] = [
    [1, { fl: lab, c: [INF, INF, INF, INF], t: tot12[0] }],
    [2, { fl: lab + 3, c: [INF, INF, INF, INF], t: tot12[1] }],
    [3, { fl: lab + 6, c: [INF, INF, INF, INF], t: tot12[2] }],
    [4, { fl: lab + 9, c: [r4(0), r4(1), r4(2), r4(3)], t: tot12[3] }],
    [5, { fl: w(3, 'five'), c: [q5[0], q5[1], q5[2], q5[3]], t: q5[4] }],
    [6, { fl: w(4, 'six'), c: [q6[0], q6[1], q6[2], q6[3]], t: add }],
  ];
  const r4v = [8, 4, 2, 1];
  const vals: number[][] = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], r4v, [15, 8, 4, 2], [29, 15, 8, 4]];
  const tots: (number | string)[] = [2, 4, 8, 15, 29, f >= L5 ? 56 : '?'];
  return (
    <>
      <HeadText cx={COL.fl} text="flips" start={0} />
      <Head cx={COL4[0]} faces="T" start={hd[0]} />
      <Head cx={COL4[1]} faces="H" start={hd[1]} />
      <Head cx={COL4[2]} faces="HH" start={hd[2]} />
      <Head cx={COL4[3]} faces="HHH" start={hd[3]} />
      <HeadText cx={COL4[4]} text="Total" start={hd[3] + 24} />
      <Chip x={80} y={720} start={w(0, 'four')} end={w(0, 'ending')} color={VIO} soft size={52}>4 columns</Chip>
      {rows.map(([k, tm]) => (
        <TRow key={k} k={k} cols={COL4} vals={k === 4 ? vals[3] : k === 5 ? vals[4] : k === 6 ? vals[5] : [0, 0, 0, 0]} tot={tots[k - 1]} tm={{ ...tm, c: k <= 3 ? [INF, INF, INF, INF] : tm.c }} slide={k !== 4} totColor={k === 6 && f >= L5 ? OK : C.ink} />
      ))}
      <Label x={80} y={620} start={only - 4} size={52}>At 4 flips, only</Label>
      <Tiles faces="HHHH" x={540} y={606} size={72} gap={10} start={only} run={[0, 3]} runAt={only + 10} />
      <Label x={900} y={620} start={w(1, 'is out')} size={52} color={RED}>is out</Label>
      <Badge x={1500} y={740} value="56" start={L5} />
      <Label x={1650} y={705} start={L5 + 8} size={64} color={OK} weight={900}>lists</Label>
      <Confetti x={1500} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} center start={wf(scene, 0, 'sort')} end={L2} size={72} weight={900}>Sort the good lists by how they end</Label>
      <Chip x={960} y={400} center start={wf(scene, 0, 'then grow')} end={L2} color={GRN} size={64}>→ grow them one flip at a time</Chip>
      <Label x={960} y={220} center start={wf(scene, 1, 'with three')} end={L3 + 400} size={72} weight={900} color={GRN}>3 heads banned</Label>
      <Label x={960} y={340} center start={wf(scene, 1, 'from four')} end={L3 + 400} size={64} weight={800}>from 4 flips on:</Label>
      <Pts x={960} y={460} center parts={[[W('each total = sum of the'), wf(scene, 1, 'each')], [W('3'), wf(scene, 1, 'three', 0, 0, 1)], [W('before it'), wf(scene, 1, 'before')]]} ts={64} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy flipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-columns': Sol1Columns,
  'sol1-table': Sol1Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): eight coins and a banned HHH. No answer, no table, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="h" style={{ color: RED }}>HHH</span>, 'Banned?']}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {FACES8.split('').map((ch, i) => (
        <Tile key={i} ch={ch} x={(i % 4) * 160} y={Math.floor(i / 4) * 150} size={140} />
      ))}
      {[0, 1, 2].map((i) => <Tile key={i} ch="H" x={20 + i * 122} y={390} size={110} />)}
      <RunBox x={20} y={390} a={0} b={2} size={110} gap={12} />
      <div style={{ position: 'absolute', left: 430, top: 340, fontSize: 190, fontWeight: 900, color: RED, lineHeight: 1 }}>✕</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
