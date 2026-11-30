import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-distinct-digits-by-3';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** words.json tokens with hyphenated words ("eighty-four") split into their parts, so phrases match "eighty four". */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) {
    const parts = w.split('-');
    parts.forEach((p, k) => out.push([p, fr + k * 12]));
  }
  return out;
};

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
// ---------- digit cards, bins, rows ----------
const TEAL = '#0cc281';
const PUR = '#7b61ff';
const AM = '#f59e0b';
const GCOL = [TEAL, PUR, AM];
const GSOFT = ['rgba(12,194,129,0.12)', 'rgba(123,97,255,0.12)', 'rgba(245,158,11,0.14)'];
const GREY = '#d5d9e4';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type TileP = { x: number; y: number; d: string | number; s?: number; fill?: string; color?: string; rot?: number; op?: number; border?: string; dashed?: boolean };
/** A playing-card tile (120x160 at s=1), top-left at x,y (already scaled). */
const Tile: React.FC<TileP> = ({ x, y, d, s = 1, fill = NEU, color = C.ink, rot = 0, op = 1, border, dashed = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 120 * s, height: 160 * s, boxSizing: 'border-box', borderRadius: 20 * s, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 78 * s, fontWeight: 900, background: dashed ? 'transparent' : fill, color, opacity: op, transform: `rotate(${rot}deg)`,
    border: `${Math.max(3, 6 * s)}px ${dashed ? 'dashed' : 'solid'} ${border ?? (fill === NEU ? '#cfd4e2' : fill)}`, boxShadow: dashed ? 'none' : '0 4px 12px rgba(30,40,80,0.12)' }}>
    {d}
  </div>
);
const gTile = (d: number, p: Omit<TileP, 'd' | 'fill' | 'color'>) => <Tile d={d} fill={GCOL[d % 3]} color="#fff" {...p} />;

const Num: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 90, color = C.ink, weight = 900, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) translateY(${(1 - p) * 14}px) scale(${0.9 + 0.1 * pop(f, start)})`, opacity: p * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1 }}>{children}</div>
  );
};

const Dot: React.FC<{ x: number; y: number; g: number; start: number; end?: number; size?: number; text?: string }> = ({ x, y, g, start, end = INF, size = 72, text }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: GCOL[g], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.66), fontWeight: 900,
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{text ?? g}</div>
  );
};

const BIN_X = [260, 750, 1240];
const BIN_W = 420;
const DIGS = [[3, 6, 9], [1, 4, 7], [2, 5, 8]];
const Tray: React.FC<{ g: number; y: number; h: number; start: number; labelAt?: number; dimAt?: number }> = ({ g, y, h, start, labelAt = INF, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = 1 - 0.6 * ease(f, dimAt, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: BIN_X[g], top: y, width: BIN_W, height: h, boxSizing: 'border-box', borderRadius: 30, background: GSOFT[g], border: `6px solid ${GCOL[g]}`, opacity: ease(f, start, 10) * dim, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }} />
      <div style={{ position: 'absolute', left: BIN_X[g], top: y - 66, width: BIN_W, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GCOL[g], opacity: ease(f, labelAt, 8) * dim, whiteSpace: 'nowrap' }}>remainder {g}</div>
    </>
  );
};
const slotPos = (g: number, k: number, trayY: number): [number, number] => [BIN_X[g] + 52 + k * 110, trayY + 30];

/** Mini bins (top band): the nine cards in their three groups. `dim[d] = [from, to]` greys a card. */
const MiniBins: React.FC<{ y?: number; start?: number; end?: number; dim?: Record<number, [number, number]>; hot?: Record<number, number> }> = ({ y = 130, start = 0, end = INF, dim = {}, hot = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const CX = [670, 960, 1250];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].map((g) => (
        <div key={g}>
          <div style={{ position: 'absolute', left: CX[g] - 130, top: y, width: 260, height: 118, boxSizing: 'border-box', borderRadius: 22, background: GSOFT[g], border: `5px solid ${GCOL[g]}` }} />
          {DIGS[g].map((d, k) => {
            const dm = dim[d];
            const dimmed = dm && f >= dm[0] && f < dm[1];
            const h = hot[d] !== undefined && f >= hot[d];
            return <Tile key={d} x={CX[g] - 130 + 14 + k * 80} y={y + 11} d={d} s={0.6} fill={dimmed ? GREY : GCOL[g]} color="#fff" border={h ? C.ink : undefined} op={dimmed ? 0.55 : 1} />;
          })}
        </div>
      ))}
    </div>
  );
};
const MINI_CX = [670, 960, 1250];

// ---------- the question card and the choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; max?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, max = 9, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Mia picks {mk(m1, `three different digits from 1 to ${max}`)} and arranges them to make a {mk(m2, 'three-digit number')}. How many different three-digit numbers {mk(m3, 'divisible by 3')} can she make?
    </div>
  );
};
const mk = (on: number, text: string) => (on >= INF ? <span>{text}</span> : <Mark on={on}>{text}</Mark>);
const CHOICES = ['30', '84', '90', '168', '180'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: Math.round(size * 0.62), color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Frame helper for the k-th occurrence. */
const nth = (s: Scene, i: number, phrase: string, n: number, off = 0) => wf(s, i, phrase, 0, off, n);

const NineRow: React.FC<{ n?: number; x: number; y: number; s: number; gap?: number }> = ({ n = 9, x, y, s, gap = 10 }) => (
  <>{Array.from({ length: n }, (_, i) => <Tile key={i} x={x + i * (120 * s + gap)} y={y} d={i + 1} s={s} />)}</>
);

const OkMark: React.FC<{ x: number; y: number; start: number; end?: number; bad?: boolean; size?: number }> = ({ x, y, start, end = INF, bad = false, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: bad ? RED : OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.7), fontWeight: 900, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{bad ? '✗' : '✓'}</div>
  );
};

// ---------- intro ----------
const IX0 = 364; // flat row: 9 tiles, 120 wide, gap 14
const ix = (i: number) => IX0 + i * 134;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = wf(scene, 0, 'multiple');
  const lift = interpolate(f, [55, 75, 145, 165], [0, -56, -56, 0], clamp);
  const swap = interpolate(f, [82, 106, 116, 140], [0, 1, 1, 0], clamp);
  const jig = (i: number) => {
    // cards 1 (index 0), 5 (index 4), 7 (index 6) lift; 5 and 7 swap places and back
    if (i === 0) return { dx: 0, dy: lift };
    if (i === 4) return { dx: swap * (ix(6) - ix(4)), dy: lift };
    if (i === 6) return { dx: swap * (ix(4) - ix(6)), dy: lift };
    return { dx: 0, dy: 0 };
  };
  return (
    <>
      <Chip x={364} y={180} start={0} color={VIO} size={60}>Mia</Chip>
      {Array.from({ length: 9 }, (_, i) => {
        const j = jig(i);
        const lifted = (i === 0 || i === 4 || i === 6) && lift < -2;
        return <Tile key={i} x={ix(i) + j.dx} y={400 + ((i - 4) * (i - 4)) * 3 + j.dy} d={i + 1} rot={(i - 4) * 2.2} border={lifted ? VIO : undefined} op={ease(f, i * 2, 8)} />;
      })}
      <div style={{ position: 'absolute', left: 1420, top: 150, opacity: ease(f, chipAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, chipAt, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 3 ?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = lerp(1, 0.62, k);
  const x0 = lerp(IX0, 960 - (9 * 120 * 0.62 + 8 * 8) / 2, k);
  const gap = lerp(14, 8, k);
  const pulses = [wf(scene, 3, 'thirty'), wf(scene, 3, 'eighty four'), wf(scene, 3, 'ninety'), wf(scene, 3, 'sixty eight', 0, -20), nth(scene, 3, 'one hundred', 1)];
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <Tile key={i} x={x0 + i * (120 * s + gap)} y={lerp(400 + (i - 4) * (i - 4) * 3, 130, k)} d={i + 1} s={s} rot={lerp((i - 4) * 2.2, 0, k)} />
      ))}
      <QCard y={235} w={1800} sz={50} m1={wf(scene, 1, 'three different digits')} m2={wf(scene, 2, 'three digit number')} m3={wf(scene, 2, 'divisible by')} />
      <ChoiceRow x={140} y={610} size={60} start={22} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zero = wf(scene, 0, 'zero');
  const rep = wf(scene, 0, 'repeats');
  const mult = wf(scene, 0, 'multiple');
  return (
    <>
      <NineRow x={60} y={200} s={0.8} gap={10} />
      <div style={{ opacity: ease(f, zero, 8) }}><Tile x={1030} y={200} d={0} s={0.8} dashed color={RED} border={RED} /></div>
      <Strike x={1020} y={268} w={118} start={zero + 8} />
      <Label x={1180} y={165} center={false} size={50} color={C.muted} start={0}>What we know</Label>
      <Chip x={1180} y={240} start={zero} color={RED} soft size={56}>no 0</Chip>
      <Chip x={1180} y={340} start={rep} color={VIO} soft size={56}>no repeats</Chip>
      <Chip x={1180} y={440} start={mult} color={GRN} soft size={56}>multiple of 3</Chip>
      <Chip x={60} y={470} start={wf(scene, 1, 'test for three')} color={GRN} soft size={56}>Test for 3: add the digits</Chip>
      <Chip x={60} y={580} start={wf(scene, 1, 'total')} color={GRN} soft size={52}>total a multiple of 3 → so is the number</Chip>
      <ChoiceRow x={60} y={720} size={52} start={4} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={540} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sort by remainder ----------
const SRC_X = (d: number) => 542 + (d - 1) * 94; // source row, s = 0.7 (84 wide)
const SRC_Y = 130;
const TRAY_Y = 370;
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const sorted = wf(scene, 0, 'sort');
  const t: Record<number, number> = {};
  [3, 6, 9].forEach((d, i) => { t[d] = sq(scene, 1, 'three six nine')[i]; });
  [1, 4, 7].forEach((d, i) => { t[d] = sq(scene, 1, 'one four seven', 'zero')[i]; });
  [2, 5, 8].forEach((d, i) => { t[d] = sq(scene, 2, 'two five eight')[i]; });
  const labelAt = [nth(scene, 1, 'remainder', 0), nth(scene, 1, 'remainder', 1), wf(scene, 2, 'remainder')];
  const badgeAt = wf(scene, 3, 'remainders are');
  return (
    <>
      {[0, 1, 2].map((g) => <Tray key={g} g={g} y={TRAY_Y} h={260} start={sorted + g * 6} labelAt={labelAt[g] - 4} />)}
      {Array.from({ length: 9 }, (_, i) => i + 1).map((d) => {
        const g = d % 3;
        const k = DIGS[g].indexOf(d);
        const [tx, ty] = slotPos(g, k, TRAY_Y);
        const sx = SRC_X(d);
        const a = t[d] - 2;
        const p = ease(f, a, 16);
        const appear = ease(f, wf(scene, 0, 'digits') + (d - 1) * 2, 8);
        const landed = p >= 0.75;
        return (
          <div key={d}>
            {/* ghost slot in the source row */}
            <div style={{ position: 'absolute', left: sx, top: SRC_Y, width: 84, height: 112, boxSizing: 'border-box', borderRadius: 14, border: '3px dashed #cfd4e2', opacity: appear * ease(f, a, 6) }} />
            <Tile x={lerp(sx, tx, p)} y={lerp(SRC_Y, ty, p)} d={d} s={lerp(0.7, 0.8, p)} fill={landed ? GCOL[g] : NEU} color={landed ? '#fff' : C.ink} op={appear} />
            <Dot x={tx + 10} y={ty + 132} g={g} size={76} start={badgeAt + (d - 1) * 4} />
          </div>
        );
      })}
      <Chip x={960} y={700} center start={wf(scene, 0, 'divided by')} end={L3} color={C.blue} soft size={56}>÷ 3 → remainder</Chip>
      <Chip x={960} y={700} center start={wf(scene, 2, 'three groups')} end={L4} color={C.ink} soft size={56}>3 groups × 3 digits</Chip>
      <Label x={960} y={705} start={wf(scene, 3, 'which remainder')} size={54} weight={900}>which remainder mixes → total a multiple of 3?</Label>
    </>
  );
};

// ---------- sol1-mixes ----------
const MixRow: React.FC<{ y: number; gs: [number, number, number]; t: [number, number, number, number]; sum: number; ok?: boolean; markAt: number; bad?: boolean }> = ({ y, gs, t, sum, markAt, bad = false }) => {
  const xs = [300, 480, 660];
  return (
    <>
      {xs.map((x, i) => <Dot key={i} x={x} y={y} g={gs[i]} start={t[i]} />)}
      {[426, 606].map((x, i) => <Num key={x} x={x} y={y - 2} start={t[i + 1] - 6} size={64} color={C.muted}>+</Num>)}
      <Num x={790} y={y - 2} start={t[3] - 8} size={64} color={C.muted}>=</Num>
      <Num x={870} y={y - 8} start={t[3]} size={80} color={bad ? RED : OK}>{sum}</Num>
      <OkMark x={950} y={y + 2} start={markAt} bad={bad} />
    </>
  );
};
const OTH: [string, number][] = [['0+0+1=', 1], ['0+0+2=', 2], ['1+1+0=', 2], ['1+1+2=', 4], ['2+2+0=', 4], ['2+2+1=', 5]];
const Mixes: SceneComponent = ({ scene }) => {
  const w = (i: number, words: string, after?: string) => sq(scene, i, words, after);
  const r1 = w(0, 'zero zero zero zero', 'group');
  const r2 = w(1, 'one one one three', 'group');
  const r3 = w(2, 'two two two six', 'group');
  const r4 = w(3, 'zero one two three', 'group');
  const tot = sq(scene, 4, 'one two two four four five', 'total');
  return (
    <>
      <MiniBins />
      <MixRow y={290} gs={[0, 0, 0]} t={[r1[0], r1[1], r1[2], r1[3]]} sum={0} markAt={wf(scene, 0, 'works')} />
      <MixRow y={395} gs={[1, 1, 1]} t={[r2[0], r2[1], r2[2], r2[3]]} sum={3} markAt={wf(scene, 1, 'works')} />
      <MixRow y={500} gs={[2, 2, 2]} t={[r3[0], r3[1], r3[2], r3[3]]} sum={6} markAt={wf(scene, 2, 'also')} />
      <Label x={1110} y={480} center={false} size={50} color={OK} start={wf(scene, 2, 'multiple of three')}>multiple of 3</Label>
      <MixRow y={605} gs={[0, 1, 2]} t={[r4[0], r4[1], r4[2], r4[3]]} sum={3} markAt={wf(scene, 3, 'yes')} />
      <Label x={1080} y={548} center={false} size={50} color={RED} start={wf(scene, 3, 'any other')}>every other mix fails</Label>
      {OTH.map(([t, sum], i) => {
        const cx = 1080 + (i % 2) * 400, cy = 625 + Math.floor(i / 2) * 76;
        return (
          <div key={i}>
            <Num x={cx + 125} y={cy} start={tot[i] - 6} size={52} color={C.muted}>{t}</Num>
            <Num x={cx + 280} y={cy} start={tot[i]} size={56} color={RED}>{sum}</Num>
            <OkMark x={cx + 315} y={cy + 4} start={tot[i] + 6} bad size={52} />
          </div>
        );
      })}
    </>
  );
};

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const ans = wf(scene, 5, 'eighty');
  const setTxt = ['3, 6, 9', '1, 4, 7', '2, 5, 8'];
  const cx = MINI_CX;
  const oneGroup = wf(scene, 0, 'one group');
  const w2 = [nth(scene, 1, 'three', 0), nth(scene, 1, 'three', 1), nth(scene, 1, 'three', 2)];
  const orders = ['123', '132', '213', '231', '312', '321'];
  const o0 = wf(scene, 3, 'six orders');
  return (
    <>
      <MiniBins />
      {/* L1-L2: the three whole groups as sets */}
      <Win from={0} to={L3}>
        {[0, 1, 2].map((g) => (
          <Chip key={g} x={cx[g]} y={310} center start={oneGroup + g * 14} color={GCOL[g]} soft size={52}>{`{${setTxt[g]}}`}</Chip>
        ))}
      </Win>
      <Win from={0} to={L2}>
        {[0, 1, 2].map((g) => <Label key={g} x={cx[g]} y={405} start={wf(scene, 0, 'one set') + g * 8} size={52} color={GCOL[g]} weight={900}>1 set</Label>)}
        <Label x={960} y={520} start={wf(scene, 0, 'three sets', 0, -6)} size={80} weight={900}>3 sets</Label>
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        {[0, 1, 2].map((g) => (
          <div key={g}>
            <Label x={cx[g]} y={385} start={w2[g] - 6} size={60} color={GCOL[g]} weight={900}>↓</Label>
            <Num x={cx[g]} y={470} start={w2[g]} size={96} color={GCOL[g]}>3</Num>
          </div>
        ))}
        <Num x={815} y={474} start={nth(scene, 1, 'times', 0)} size={80} color={C.muted}>×</Num>
        <Num x={1105} y={474} start={nth(scene, 1, 'times', 1)} size={80} color={C.muted}>×</Num>
        <Num x={960} y={620} start={wf(scene, 1, 'twenty seven') - 8} size={96} color={OK}>= 27 sets</Num>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Num x={380} y={330} start={wf(scene, 2, 'three')} size={100}>3</Num>
        <Num x={640} y={330} start={wf(scene, 2, 'plus')} size={100} color={C.muted}>+</Num>
        <Num x={900} y={330} start={wf(scene, 2, 'twenty seven')} size={100}>27</Num>
        <Num x={1160} y={330} start={wf(scene, 2, 'is')} size={100} color={C.muted}>=</Num>
        <Num x={1470} y={330} start={wf(scene, 2, 'thirty')} size={100} color={OK}>30 sets</Num>
        <Label x={380} y={470} start={wf(scene, 2, 'three')} w={400} size={48} color={C.muted}>all from one group</Label>
        <Label x={900} y={470} start={wf(scene, 2, 'twenty seven')} w={400} size={48} color={C.muted}>one from each group</Label>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        {[1, 2, 3].map((d, i) => <Dot key={d} x={120 + i * 92} y={310} g={d % 3} text={String(d)} start={4 + i * 3} />)}
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 120 + i * 280, top: 440, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 24, border: '5px dashed #b9bfd1', opacity: ease(f, L4 + 4, 8) }} />)}
        <Num x={185} y={455} start={wf(scene, 3, 'three')} size={90}>3</Num>
        <Num x={465} y={455} start={wf(scene, 3, 'two')} size={90}>2</Num>
        <Num x={745} y={455} start={wf(scene, 3, 'one')} size={90}>1</Num>
        <Num x={325} y={460} start={nth(scene, 3, 'times', 0)} size={80} color={C.muted}>×</Num>
        <Num x={605} y={460} start={nth(scene, 3, 'times', 1)} size={80} color={C.muted}>×</Num>
        <Num x={1015} y={455} start={wf(scene, 3, 'six')} size={80} color={OK}>= 6 orders</Num>
        {orders.map((o, i) => <Chip key={o} x={1280 + (i % 3) * 190} y={300 + Math.floor(i / 3) * 90} start={o0 + i * 5} color={VIO} soft size={52}>{o}</Chip>)}
        <Chip x={1280} y={500} start={wf(scene, 3, 'same digit total')} color={AM} soft size={50}>same digit total</Chip>
      </Win>
      {/* L5-L6 */}
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={300} center size={90} parts={[[T`30 \text{ sets}`, wf(scene, 4, 'thirty')], [T`\times 6 \text{ orders}`, wf(scene, 4, 'six')]]} />
        <Num x={760} y={455} start={wf(scene, 4, 'thirty times')} size={110}>30 × 6 =</Num>
        <Num x={1180} y={440} start={wf(scene, 4, 'is') - 4} end={ans} size={130} color={C.muted}>?</Num>
        <Confetti x={1560} y={470} start={end} seed={7} />
        <Num x={1230} y={440} start={ans} size={140} color={OK}>180</Num>
        <ChoiceRow x={140} y={700} size={60} greenAt={ans} start={L5} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: build it digit by digit ----------
const SLC = [250, 440, 630];
const Slot: React.FC<{ k: number; start: number; hot?: boolean; end?: number }> = ({ k, start, hot = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: SLC[k] - 80, top: 440, width: 160, height: 200, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${hot ? AM : '#b9bfd1'}`, background: hot ? 'rgba(245,158,11,0.10)' : 'transparent', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const SlotCard: React.FC<{ k: number; d: number; start: number }> = ({ k, d, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ opacity: ease(f, start, 6), transform: `scale(${0.6 + 0.4 * Math.min(1, pop(f, start))})`, transformOrigin: `${SLC[k]}px 540px` }}>{gTile(d, { x: SLC[k] - 60, y: 460 })}</div>;
};
const SlotDot: React.FC<{ k: number; g: number; start: number }> = ({ k, g, start }) => <Dot x={SLC[k] - 38} y={346} g={g} size={76} start={start} />;

const Sol2: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L2 = L(1), L4 = L(3), L5 = L(4), L6 = L(5), L9 = L(8);
  const mix1 = sq(scene, 2, 'one one one', 'need a third one');
  const dimAt = wf(scene, 2, 'good mix');
  const fan = sq(scene, 5, 'three six nine');
  return (
    <>
      <MiniBins dim={{ 1: [dimAt, L5], 4: [dimAt, L5] }} />
      <Win from={0} to={L9}>
        <Slot k={0} start={wf(scene, 0, 'one digit')} />
        <Slot k={1} start={wf(scene, 0, 'at a time')} />
        <Slot k={2} start={wf(scene, 0, 'last digit')} hot />
        <Label x={SLC[2]} y={665} start={wf(scene, 0, 'fix')} end={L2} size={50} color={AM}>fixes the total</Label>
        {/* case one */}
        <Win from={L2} to={L5}>
          <Chip x={100} y={252} start={wf(scene, 1, 'case one')} color={C.blue} size={56}>Case 1</Chip>
          <SlotCard k={0} d={1} start={wf(scene, 1, 'like one', 1)} />
          <SlotCard k={1} d={4} start={wf(scene, 1, 'and four', 1)} />
          <SlotDot k={0} g={1} start={wf(scene, 1, 'like one', 1) + 4} />
          <SlotDot k={1} g={1} start={wf(scene, 1, 'and four', 1) + 4} />
          <SlotDot k={2} g={1} start={mix1[2]} />
          <SlotCard k={2} d={7} start={wf(scene, 2, 'seven')} />
          <Label x={(SLC[0] + SLC[1]) / 2} y={665} start={wf(scene, 1, 'same group')} end={L4} size={50} color={PUR}>same group</Label>
          <Label x={SLC[2]} y={665} start={wf(scene, 2, 'one choice')} size={50} color={OK}>1 choice</Label>
        </Win>
        {/* case two */}
        <Win from={L5} to={INF}>
          <Chip x={100} y={252} start={wf(scene, 4, 'case two')} color={C.blue} size={56}>Case 2</Chip>
          <SlotCard k={0} d={1} start={wf(scene, 4, 'like one', 1)} />
          <SlotCard k={1} d={2} start={wf(scene, 4, 'and two', 1)} />
          <SlotDot k={0} g={1} start={wf(scene, 4, 'like one', 1) + 4} />
          <SlotDot k={1} g={2} start={wf(scene, 4, 'and two', 1) + 4} />
          <SlotDot k={2} g={0} start={wf(scene, 5, 'third group')} />
          <Label x={(SLC[0] + SLC[1]) / 2} y={665} start={wf(scene, 4, 'different groups')} end={L6} size={50} color={AM}>different groups</Label>
          {[3, 6, 9].map((d, k) => gTile(d, { x: 485 + k * 100, y: 690, s: 0.75, op: ease(fr, fan[k], 6) }))}
          <Label x={790} y={725} center={false} start={fan[2] + 4} size={52} color={OK}>3 choices</Label>
        </Win>
        {/* counting rows */}
        <Label x={1050} y={270} center={false} start={wf(scene, 1, 'case one')} size={50} color={C.muted}>Case 1</Label>
        <EqSplit x={1050} y={330} size={64} parts={[['9', wf(scene, 3, 'nine')], [T`\times 2`, wf(scene, 3, 'two')], [T`= 18 \text{ pairs}`, wf(scene, 3, 'eighteen')]]} />
        <EqSplit x={1050} y={415} size={64} parts={[[T`18 \times 1`, wf(scene, 3, 'one')], [T`= 18 \text{ numbers}`, nth(scene, 3, 'eighteen', 1)]]} />
        <Label x={1050} y={520} center={false} start={wf(scene, 4, 'case two')} size={50} color={C.muted}>Case 2</Label>
        <EqSplit x={1050} y={580} size={64} parts={[['9', wf(scene, 6, 'nine')], [T`\times 6`, wf(scene, 6, 'six')], [T`= 54 \text{ pairs}`, wf(scene, 6, 'fifty four', 1)]]} />
        <EqSplit x={1050} y={665} size={64} parts={[[T`54 \times 3`, wf(scene, 6, 'times')], [T`= 162 \text{ numbers}`, wf(scene, 6, 'sixty two', 1)]]} />
        <EqSplit x={1050} y={755} size={72} parts={[[T`18 +`, wf(scene, 7, 'eighteen')], ['162', wf(scene, 7, 'sixty two', 1)], [T`= 180`, wf(scene, 7, 'eighty')]]} lastColor={OK} />
        <OkMark x={1620} y={767} start={wf(scene, 7, 'again')} />
      </Win>
      <Win from={L9} to={INF}>
        <Label x={960} y={330} start={wf(scene, 8, 'when')} size={72} weight={900}>When to use it</Label>
        <Chip x={960} y={460} center start={wf(scene, 8, 'count numbers')} color={TEAL} soft size={60}>count numbers directly, not sets × orders</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Grp: React.FC<{ start: number; b: number; children: React.ReactNode }> = ({ start, b, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - 0.65 * ease(f, b, 10)) }}>{children}</div>;
};
const TW_ = 900, TH_ = 345;
const CARDS: [number, number][] = [[40, 130], [980, 130], [40, 490], [980, 490]];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [a0, a1, a2, a3] = CARDS;
  const row = (c: [number, number], r: number) => c[1] + [108, 184, 272][r];
  const ex = (c: [number, number]) => c[0] + 30;
  const ns = wf(scene, 6, 'one in three');
  const m168 = sq(scene, 5, 'nine eight seven four', 'shortcut');
  return (
    <>
      {/* 30 */}
      <Grp start={0} b={L(2)}>
        <Card x={a0[0]} y={a0[1]} w={TW_} h={TH_} start={0} />
        <Chip x={ex(a0)} y={a0[1] + 18} start={wf(scene, 0, 'thirty')} color={RED} size={60}>30</Chip>
        <EqSplit x={ex(a0)} y={row(a0, 0)} size={60} parts={[[T`3 + 27 =`, wf(scene, 0, 'digit')], [T`30 \text{ sets}`, wf(scene, 0, 'sets')]]} />
        <Chip x={ex(a0)} y={row(a0, 1)} start={wf(scene, 1, 'one two three')} color={VIO} soft size={52}>123</Chip>
        <Chip x={ex(a0) + 190} y={row(a0, 1)} start={wf(scene, 1, 'three two one')} color={VIO} soft size={52}>321</Chip>
        <Num x={ex(a0) + 520} y={row(a0, 1) - 4} start={wf(scene, 1, 'six')} size={72} color={RED}>× 6</Num>
        <Label x={ex(a0)} y={row(a0, 2)} center={false} size={50} color={RED} start={wf(scene, 1, 'different numbers')}>different numbers!</Label>
      </Grp>
      {/* 84 */}
      <Grp start={L(2)} b={L(4)}>
        <Card x={a1[0]} y={a1[1]} w={TW_} h={TH_} start={L(2)} />
        <Chip x={ex(a1)} y={a1[1] + 18} start={wf(scene, 2, 'eighty four')} color={RED} size={60}>84</Chip>
        <EqSplit x={ex(a1)} y={row(a1, 0)} size={56} parts={[['9', wf(scene, 2, 'nine')], [T`\times 8`, wf(scene, 2, 'eight')], [T`\times 7`, wf(scene, 2, 'seven')], [T`\div 6`, wf(scene, 2, 'over six', 1)], [T`= 84`, wf(scene, 2, 'over six', 1, 8)]]} />
        <Label x={ex(a1) + 560} y={a1[1] + 24} center={false} size={50} color={C.muted} start={wf(scene, 2, 'every set')}>every set</Label>
        <Chip x={ex(a1)} y={row(a1, 1)} start={wf(scene, 3, 'one two four')} color={VIO} soft size={52}>{'{1, 2, 4}'}</Chip>
        <EqSplit x={ex(a1) + 290} y={row(a1, 1) + 2} size={56} parts={[[T`\textcolor{#ef4343}{1 + 2 + 4 =}`, wf(scene, 3, 'totals')], [T`\textcolor{#ef4343}{7}`, wf(scene, 3, 'seven')]]} />
        <OkMark x={ex(a1) + 770} y={row(a1, 1) + 4} start={wf(scene, 3, 'fails')} bad />
        <Label x={ex(a1)} y={row(a1, 2)} center={false} size={50} color={RED} start={wf(scene, 3, 'fails')}>not a multiple of 3</Label>
      </Grp>
      {/* 90 */}
      <Grp start={L(4)} b={L(5)}>
        <Card x={a2[0]} y={a2[1]} w={TW_} h={TH_} start={L(4)} />
        <Chip x={ex(a2)} y={a2[1] + 18} start={wf(scene, 4, 'ninety')} color={RED} size={60}>90</Chip>
        <EqSplit x={ex(a2)} y={row(a2, 0)} size={60} parts={[['30', wf(scene, 4, 'thirty')], [T`\times 3`, nth(scene, 4, 'three', 1)], [T`= 90`, nth(scene, 4, 'three', 1, 8)]]} />
        <OkMark x={ex(a2) + 400} y={row(a2, 0) + 4} start={wf(scene, 4, 'but')} bad />
        <Label x={ex(a2) + 480} y={row(a2, 0) + 8} center={false} size={50} color={RED} start={wf(scene, 4, 'but')}>only 3 orders?</Label>
        <EqSplit x={ex(a2)} y={row(a2, 1) + 10} size={60} color={OK} parts={[[T`3 \times 2 \times 1 =`, nth(scene, 4, 'three', 2)], [T`6 \text{ orders}`, wf(scene, 4, 'six orders')]]} lastColor={OK} />
      </Grp>
      {/* 168 */}
      <Grp start={L(5)} b={INF}>
        <Card x={a3[0]} y={a3[1]} w={TW_} h={TH_} start={L(5)} />
        <Chip x={ex(a3)} y={a3[1] + 18} start={wf(scene, 5, 'sixty eight')} color={RED} size={60}>168</Chip>
        <EqSplit x={ex(a3)} y={row(a3, 0)} size={56} parts={[['9', m168[0]], [T`\times 8`, m168[1]], [T`\times 7`, m168[2]], [T`= 504 \text{ numbers}`, m168[3]]]} />
        <EqSplit x={ex(a3)} y={row(a3, 1)} size={60} parts={[[T`504 \div 3 =`, wf(scene, 6, 'third')], [<span key="s" style={{ fontSize: 62 }}>168</span>, wf(scene, 6, 'sixty eight')]]} />
        <Strike x={ex(a3) - 6} y={a3[1] + 18 + 38} w={150} start={ns} />
        <Label x={ex(a3) + 560} y={row(a3, 1) + 4} center={false} size={56} color={OK} start={wf(scene, 6, 'more')}>↑ more</Label>
        <Label x={ex(a3)} y={row(a3, 2)} center={false} size={48} color={AM} start={ns}>1 in 3 only if digits may repeat</Label>
      </Grp>
      <span style={{ display: 'none' }}>{L(0)}</span>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 1, 'divisible');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <NineRow n={8} x={150} y={330} s={1} gap={14} />
      <div style={{ position: 'absolute', left: 1360, top: 340, opacity: ease(f, q, 10), transform: `scale(${0.9 + 0.1 * ease(f, q, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 3 ?</div>
      <Chip x={640} y={590} center start={wf(scene, 0, 'same rules')} color={VIO} soft size={54}>no repeats</Chip>
      <Chip x={1350} y={590} center start={wf(scene, 1, 'how many')} color={GRN} size={54}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={260} w={1240} sz={48} max={8} />
    <NineRow n={8} x={60} y={600} s={0.7} gap={10} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VTRAY_Y = 330;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const ans = wf(scene, 4, 'twenty');
  const t0 = wf(scene, 0, 'regroup');
  const dimAt = wf(scene, 1, 'give a set');
  const tt: Record<number, number> = {
    3: wf(scene, 0, 'three'), 6: wf(scene, 0, 'six'),
  };
  sq(scene, 0, 'one four seven', 'six').forEach((v, i) => { tt[[1, 4, 7][i]] = v; });
  sq(scene, 0, 'two five eight', 'seven').forEach((v, i) => { tt[[2, 5, 8][i]] = v; });
  const tagAt = [wf(scene, 1, 'only two'), wf(scene, 1, 'one set'), wf(scene, 1, 'one set', 0, 14)];
  const tagTxt = ['only 2: no set', '1 set', '1 set'];
  return (
    <>
      {[0, 1, 2].map((g) => <Tray key={g} g={g} y={VTRAY_Y} h={210} start={t0 + g * 4} labelAt={[wf(scene, 0, 'leave zero', 1), wf(scene, 0, 'leave one', 1), wf(scene, 0, 'leave two', 1)][g] - 4} dimAt={g === 0 ? dimAt : INF} />)}
      <div style={{ opacity: ease(f, t0 + 8, 8) * (1 - 0.6 * ease(f, dimAt, 10)) }}>
        {(() => { const [x, y] = slotPos(0, 2, VTRAY_Y); return <Tile x={x} y={y} d="" s={0.8} dashed color={TEAL} border={TEAL} />; })()}
      </div>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => {
        const g = d % 3;
        const k = DIGS[g].indexOf(d);
        const [x, y] = slotPos(g, k, VTRAY_Y);
        const dim = g === 0 ? 1 - 0.6 * ease(f, dimAt, 10) : 1;
        return <div key={d} style={{ opacity: ease(f, tt[d], 6) * dim, transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, tt[d]))})`, transformOrigin: `${x + 48}px ${y + 64}px` }}>{gTile(d, { x, y, s: 0.8 })}</div>;
      })}
      {[0, 1, 2].map((g) => <Label key={g} x={BIN_X[g] + 210} y={565} start={tagAt[g]} size={52} color={g === 0 ? RED : GCOL[g]} weight={900}>{tagTxt[g]}</Label>)}
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={650} center size={72} parts={[['2', wf(scene, 2, 'two')], [T`\times 3`, nth(scene, 2, 'three', 0)], [T`\times 3`, nth(scene, 2, 'three', 1)], [T`= 18 \text{ sets}`, wf(scene, 2, 'eighteen')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={960} y={630} center size={72} parts={[[T`2 + 18 =`, wf(scene, 3, 'two')], [T`20 \text{ sets}`, wf(scene, 3, 'twenty')]]} />
        <EqSplit x={800} y={735} center size={72} parts={[[T`20 \times 6 =`, wf(scene, 3, 'six')]]} />
        <Num x={1070} y={720} start={wf(scene, 3, "that's")} end={ans} size={100} color={C.muted}>?</Num>
        <Confetti x={1620} y={820} start={end} seed={5} />
        <Num x={1100} y={715} start={ans} size={110} color={OK}>120</Num>
        <Chip x={1620} y={725} center start={end} color={OK} size={60}>120 numbers</Chip>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={260} y={200} w={1400} h={500} start={0} color={TEAL} />
        <Label x={960} y={250} start={wf(scene, 0, 'sort')} size={76} weight={900}>Sort by remainder first</Label>
        <Label x={960} y={370} start={wf(scene, 0, 'only a few')} size={60} weight={800} color={C.muted}>only a few mixes work</Label>
        {[0, 1, 2].map((g) => <Dot key={g} x={780 + g * 140} y={520} g={g} size={100} start={wf(scene, 0, 'remainder', 0, 0, 1) + g * 8} />)}
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Card x={260} y={200} w={1400} h={500} start={L2} color={VIO} />
        <Label x={960} y={250} start={wf(scene, 1, 'count')} size={76} weight={900} color={TEAL}>Count the sets for each mix</Label>
        <Chip x={960} y={400} center start={wf(scene, 1, 'multiply')} color={VIO} soft size={64}>× the orders</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Deal yourself three cards!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-groups': Groups,
  'sol1-mixes': Mixes,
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

// YouTube thumbnail (`<slug>-thumb`): three fanned digit cards over the faint row 1-9 and a "÷ 3" badge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span key="r" style={{ color: RED }}>Repeats</span>, 'Allowed!']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, height: 560 }}>
        {Array.from({ length: 9 }, (_, i) => <Tile key={i} x={i * 73} y={440} d={i + 1} s={0.5} op={0.45} />)}
      </div>
      {[7, 2, 5].map((d, i) => <Tile key={d} x={50 + i * 175} y={110 + (i === 1 ? -20 : 10)} d={d} s={1.35} fill="#fff" color={VIO} border={VIO} rot={(i - 1) * 11} />)}
      <div style={{ position: 'absolute', left: 400, top: 0, background: AMB, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 90, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(5deg)' }}>÷ 3</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
