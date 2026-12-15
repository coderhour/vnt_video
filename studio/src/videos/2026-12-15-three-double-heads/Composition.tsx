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

export const SLUG = '2026-12-15-three-double-heads';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8a91a0';
const TGREY = '#e5e7eb';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (words.json, whisper-aligned). `skip` = word index inside the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const W = (t: string) => <span>{t}</span>;

// ---------- generic building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX (size >= 56), nodes are text (>= 52 px). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const ts = Math.max(52, size * 0.86);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ts, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, opacity: 1 - ease(f, end - 7, 7) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "doubles = heads − blocks", top-right, stays for all of Solution 1. `words` = frames for doubles / heads / blocks. */
const RuleCard: React.FC<{ words?: [number, number, number]; x?: number; y?: number }> = ({ words = [0, 0, 0], x = 1130, y = 130 }) => {
  const f = useCurrentFrame();
  if (f < words[0]) return null;
  const sp = (s: string, st: number) => <span style={{ opacity: ease(f, st, 8) }}>{s}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, words[0], 8) }}>
      {sp('doubles', words[0])}{sp(' = heads', words[1])}{sp(' − blocks', words[2])}
    </div>
  );
};

// ---------- the coin strip ----------
const Tile: React.FC<{ ch: string; x: number; y: number; size: number; bg?: string; fg?: string; op?: number; sc?: number; ring?: string }> = ({ ch, x, y, size, bg, fg, op = 1, sc = 1, ring }) => {
  const isH = ch === 'H';
  const isQ = ch === '?';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: bg ?? (isH ? GRN : isQ ? '#fff' : TGREY), color: fg ?? (isH ? '#fff' : isQ ? MET : C.ink),
      border: ring ? `6px solid ${ring}` : isQ ? '5px dashed #cfd4e2' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.56), fontWeight: 900, opacity: op, transform: `scale(${sc})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {ch}
    </div>
  );
};
const txl = (i: number, x: number, size: number, gap: number) => x + i * (size + gap);
const txc = (i: number, x: number, size: number, gap: number) => x + i * (size + gap) + size / 2;

const CoinRow: React.FC<{ s: string; x: number; y: number; size?: number; gap?: number; start?: number; ts?: number[]; end?: number; tint?: Record<number, [string, number]>; ring?: Record<number, [string, number]> }> = ({
  s, x, y, size = 110, gap = 14, start = 0, ts, end = INF, tint = {}, ring = {},
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {s.split('').map((ch, i) => {
        const st = ts?.[i] ?? start;
        if (f < st) return null;
        const t = tint[i];
        const r = ring[i];
        return <Tile key={i} ch={ch} x={txl(i, x, size, gap)} y={y} size={size} bg={t && f >= t[1] ? t[0] : undefined} ring={r && f >= r[1] ? r[0] : undefined} op={ease(f, st, 8) * (1 - ease(f, end - 7, 7))} sc={0.85 + 0.15 * ease(f, st, 10)} />;
      })}
    </>
  );
};

/** Purple arcs over adjacent pairs (pair i = tiles i and i+1). */
const Arcs: React.FC<{ x: number; y: number; size?: number; gap?: number; pairs: [number, number, string?][]; end?: number }> = ({ x, y, size = 110, gap = 14, pairs, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const h = size * 0.55;
  const ext = size * 0.1;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {pairs.map(([i, st, col], k) => {
        const p = ease(f, st, 14);
        if (p <= 0.001) return null;
        const x1 = txc(i, x, size, gap) - ext;
        const x2 = txc(i + 1, x, size, gap) + ext;
        const base = y - 8;
        return <path key={k} d={`M ${x1} ${base} Q ${(x1 + x2) / 2} ${base - 2 * h} ${x2} ${base}`} fill="none" stroke={col ?? VIO} strokeWidth={Math.max(8, size * 0.08)} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
    </svg>
  );
};

/** Dashed vertical cut marks in the spot after tile i. */
const Spots: React.FC<{ x: number; y: number; size?: number; gap?: number; spots: [number, number, string?][]; end?: number }> = ({ x, y, size = 90, gap = 14, spots, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {spots.map(([i, st, col], k) => {
        const p = ease(f, st, 12);
        if (p <= 0.001) return null;
        const cx = txl(i + 1, x, size, gap) - gap / 2;
        const h = (size + 50) * p;
        return <div key={k} style={{ position: 'absolute', left: cx - 4, top: y - 25, width: 0, height: h, borderLeft: `8px dashed ${col ?? VIO}`, opacity: 1 - ease(f, end - 7, 7) }} />;
      })}
    </>
  );
};

const Caret: React.FC<{ cx: number; y: number; start: number; color?: string; op?: number; end?: number }> = ({ cx, y, start, color = AMB, op = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={44} height={38} viewBox="0 0 44 38" style={{ position: 'absolute', left: cx - 22, top: y, opacity: ease(f, start, 8) * op * (1 - ease(f, end - 7, 7)), transform: `scale(${0.7 + 0.3 * ease(f, start, 10)})` }}>
      <path d="M22 3 L41 35 L3 35 Z" fill={color} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};
/** Carets in the n+1 gaps around a row of n tiles. */
const Carets: React.FC<{ n: number; x: number; y: number; size?: number; gap?: number; starts: number[]; colors?: Record<number, [string, number]>; end?: number }> = ({ n, x, y, size = 90, gap = 14, starts, colors = {}, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n + 1 }, (_, k) => {
        const c = colors[k];
        return <Caret key={k} cx={x + k * (size + gap) - gap / 2} y={y + size + 8} start={starts[k]} color={c && f >= c[1] ? c[0] : AMB} end={end} />;
      })}
    </>
  );
};

const BlockBox: React.FC<{ x: number; y: number; size?: number; gap?: number; i: number; j: number; start: number; end?: number; color?: string }> = ({ x, y, size = 110, gap = 14, i, j, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = (j - i + 1) * size + (j - i) * gap + 24;
  return <div style={{ position: 'absolute', left: txl(i, x, size, gap) - 12, top: y - 12, width: w, height: size + 24, boxSizing: 'border-box', borderRadius: size * 0.3, border: `7px solid ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})` }} />;
};

// ---------- choices ----------
const CHOICES = ['47', '84', '120', '187', '404'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A coin is {mk(m1, 'flipped 10 times and the results are written in order')} as a string of H&apos;s and T&apos;s. How many of the <Tex tex={T`2^{10}`} size={sz} /> strings have {mk(m2, 'exactly 3 places where an H is immediately followed by another H')}? (In HHHT, there are 2 such places.)
    </div>
  );
};

// ---------- a table of cases ----------
const COLX = { heads: 250, blocks: 520, strings: 820 };
const RY = (k: number) => 330 + k * 90;
const Cell: React.FC<{ col: keyof typeof COLX; k: number; start: number; color?: string; end?: number; children: React.ReactNode }> = ({ col, k, start, color = C.ink, end = INF, children }) => (
  <Label x={COLX[col]} y={RY(k)} start={start} end={end} size={64} weight={900} color={color}>{children}</Label>
);
const Heads: React.FC<{ start?: number; strings?: boolean }> = ({ start = 0, strings = false }) => (
  <>
    <Label x={COLX.heads} y={250} start={start} size={48} color={MET}>heads</Label>
    <Label x={COLX.blocks} y={250} start={start} size={48} color={MET}>blocks</Label>
    {strings && <Label x={COLX.strings} y={250} start={start} size={48} color={MET}>strings</Label>}
  </>
);
const CASES: [number, number][] = [[4, 1], [5, 2], [6, 3], [7, 4]];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'three');
  const a2 = wf(scene, 0, 'double');
  const a3 = wf(scene, 0, 'heads', 0, 0, 1);
  const right = wf(scene, 0, 'checked');
  const n = (f >= a1 ? 1 : 0) + (f >= a2 ? 1 : 0) + (f >= a3 ? 1 : 0);
  return (
    <>
      <Chip x={120} y={190} start={wf(scene, 0, 'domenico')} color={VIO} soft size={52}>Domenico</Chip>
      <div style={{ position: 'absolute', left: 120, top: 280, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 28, padding: '10px 36px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, wf(scene, 0, 'four'), 8) }}>
        4 heads<span style={{ opacity: ease(f, a1, 8) }}> → 3 doubles</span>
      </div>
      <CoinRow s="HHHH" x={633} y={520} size={150} gap={18} start={0} />
      <Arcs x={633} y={520} size={150} gap={18} pairs={[[0, a1], [1, a2], [2, a3]]} />
      {f >= a1 && <div style={{ position: 'absolute', left: 1330, top: 520, fontSize: 120, fontWeight: 900, color: VIO }}>×{n}</div>}
      <Chip x={1620} y={545} start={right} color={OK} size={72}>✓</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'forty-seven'), wf(scene, 3, 'eighty-four'), wf(scene, 3, 'one', 0, 0, 0), wf(scene, 3, 'one', 0, 0, 1), wf(scene, 3, 'four', 0, 0, 1)];
  const sx = lerp(633, 120, k), sy = lerp(520, 690, k), ss = lerp(150, 90, k), sg = lerp(18, 11, k);
  return (
    <>
      <QCard w={1800} sz={50} m1={wf(scene, 1, 'flipped')} m2={wf(scene, 2, 'exactly')} />
      <ChoiceRow x={60} y={520} size={54} pulses={pulses} start={14} />
      <CoinRow s="HHHH" x={sx} y={sy} size={ss} gap={sg} start={0} />
      <Arcs x={sx} y={sy} size={ss} gap={sg} pairs={[[0, 0], [1, 0], [2, 0]]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 300, Y = 430, S = 150, G = 18;
  const dbl = wf(scene, 0, 'double');
  const two = wf(scene, 0, 'two');
  return (
    <>
      <Win from={0} to={L2}>
        <CoinRow s="HHHT" x={X} y={Y} size={S} gap={G} start={0} />
        <Arcs x={X} y={Y} size={S} gap={G} pairs={[[0, dbl], [1, two]]} />
        <Label x={txc(0.5, X, S, G)} y={Y - 175} start={dbl + 6} size={52} color={VIO}>double</Label>
        <Parts x={1100} y={450} parts={[[W('2 doubles'), wf(scene, 0, 'doubles')]]} color={VIO} />
      </Win>
      <Win from={L2} to={INF}>
        <CoinRow s="HHHH" x={X} y={Y} size={S} gap={G} start={L2} />
        <Arcs x={X} y={Y} size={S} gap={G} pairs={[[0, wf(scene, 1, 'hold')], [1, wf(scene, 1, 'hold', 0, 7)], [2, wf(scene, 1, 'hold', 0, 14)]]} />
        <Parts x={1100} y={450} parts={[[W('3 doubles'), wf(scene, 1, 'three')]]} color={VIO} />
        <Chip x={960} y={730} center start={wf(scene, 1, 'exactly')} color={GRN} soft size={56}>exactly 3 doubles</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ----- solution 1: the rule -----
const Rule: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const X = 347, Y = 380, S = 110, G = 14;
  const X5 = 632;
  return (
    <>
      <Win from={0} to={L2}>
        <CoinRow s="THHHTTHHTH" x={X} y={Y} size={S} gap={G} start={0} />
        <BlockBox x={X} y={Y} size={S} gap={G} i={1} j={3} start={wf(scene, 0, 'run')} />
        <BlockBox x={X} y={Y} size={S} gap={G} i={6} j={7} start={wf(scene, 0, 'tails')} />
        <BlockBox x={X} y={Y} size={S} gap={G} i={9} j={9} start={wf(scene, 0, 'end')} />
        <Label x={txc(2, X, S, G)} y={Y + 140} start={wf(scene, 0, 'block')} size={56} color="#7b61ff">blocks</Label>
      </Win>
      <Win from={L2} to={L3 + 110}>
        <CoinRow s="HHHHH" x={X5} y={330} size={120} gap={14} start={L2} />
        <Arcs x={X5} y={330} size={120} gap={14} pairs={[[0, wf(scene, 1, 'holds')], [1, wf(scene, 1, 'holds', 0, 9)], [2, wf(scene, 1, 'holds', 0, 18)], [3, wf(scene, 1, 'holds', 0, 27)]]} />
        <Parts x={960} y={560} center parts={[[W('5 heads'), wf(scene, 1, 'five')], [W('→ 4 doubles'), wf(scene, 1, 'four')]]} />
        <Chip x={960} y={680} center start={wf(scene, 1, 'always')} color={AMB} soft size={52}>always 1 fewer</Chip>
      </Win>
      <RuleCard words={[wf(scene, 2, 'doubles'), wf(scene, 2, 'heads'), wf(scene, 2, 'blocks')]} />
      <Win from={L3} to={INF}>
        <CoinRow s="THHHTTHHTH" x={447} y={620} size={90} gap={14} start={L3} />
        <BlockBox x={447} y={620} size={90} gap={14} i={1} j={3} start={L3} />
        <BlockBox x={447} y={620} size={90} gap={14} i={6} j={7} start={L3} />
        <BlockBox x={447} y={620} size={90} gap={14} i={9} j={9} start={L3} />
        <Arcs x={447} y={620} size={90} gap={14} pairs={[[1, wf(scene, 2, 'need', 1)], [2, wf(scene, 2, 'need', 1, 8)], [6, wf(scene, 2, 'need', 1, 16)]]} />
      </Win>
      <Parts x={960} y={470} center size={64} parts={[[W('heads − blocks ='), wf(scene, 2, 'need', 1)], [W('3'), wf(scene, 2, 'three')]]} lastColor={GRN} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const pairs: [number, number][] = [
    [wf(scene, 0, 'four heads'), wf(scene, 0, 'in one', 1)],
    [wf(scene, 0, 'five'), wf(scene, 0, 'in two', 1)],
    [wf(scene, 0, 'six'), wf(scene, 0, 'in three', 1)],
    [wf(scene, 0, 'seven'), wf(scene, 0, 'in four', 1)],
  ];
  const noteY = RY(4);
  return (
    <>
      <RuleCard />
      <Heads />
      {CASES.map(([h, b], k) => (
        <div key={k}>
          <Cell col="heads" k={k} start={pairs[k][0]}>{h}</Cell>
          <Cell col="blocks" k={k} start={pairs[k][1]}>{b}</Cell>
        </div>
      ))}
      <Cell col="heads" k={4} start={wf(scene, 1, 'eight')} color={RED}>8</Cell>
      <Cell col="blocks" k={4} start={wf(scene, 1, 'five', 0, 0, 0)} color={RED}>5</Cell>
      <Parts x={640} y={noteY + 4} color={RED} parts={[[W('5 blocks'), wf(scene, 1, 'five')], [W('need 4 tails'), wf(scene, 1, 'need')], [W('· only 2 tails'), wf(scene, 1, 'only')]]} />
      <Label x={960} y={noteY + 68} start={wf(scene, 1, 'left')} size={52} color={RED}>more heads → even fewer tails</Label>
      <Strike x={170} y={noteY + 36} w={1480} start={wf(scene, 1, "that's")} />
    </>
  );
};

const Jobs: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 657, Y = 360, S = 110, G = 14;
  const cut = wf(scene, 0, 'split');
  return (
    <>
      <RuleCard />
      <Win from={0} to={L2}>
        <Chip x={960} y={232} center start={wf(scene, 0, 'first')} color={VIO} size={56}>Job 1: split the heads</Chip>
        <CoinRow s="HHHHH" x={X} y={Y} size={S} gap={G} start={0} />
        <Spots x={X} y={Y} size={S} gap={G} spots={[[1, cut]]} />
        <BlockBox x={X} y={Y} size={S} gap={G} i={0} j={1} start={wf(scene, 0, 'blocks')} />
        <BlockBox x={X} y={Y} size={S} gap={G} i={2} j={4} start={wf(scene, 0, 'blocks', 0, 6)} />
      </Win>
      <Win from={L2} to={INF}>
        <Chip x={960} y={232} center start={L2} color={VIO} size={56}>Job 2: drop blocks in the gaps</Chip>
        <FillRow nT={4} x0={544} y={500} size={80} gap={14} starts={[wf(scene, 1, 'gaps')]} carets={wf(scene, 1, 'gaps')}
          blocks={[{ slot: 1, s: 'HH', hx: 640, appear: wf(scene, 1, 'blocks'), start: wf(scene, 1, 'one') }, { slot: 3, s: 'HHH', hx: 1000, appear: wf(scene, 1, 'blocks'), start: wf(scene, 1, 'one', 0, 12) }]} />
        <Label x={960} y={680} start={wf(scene, 1, 'one')} size={56} color={GRN}>one block per gap</Label>
      </Win>
    </>
  );
};

type BlockSpec = { slot: number; s: string; hx: number; appear: number; start: number };
/** Row of T tiles; H blocks hover above, then drop into the gaps (tiles to the right slide over). */
const FillRow: React.FC<{ nT: number; x0: number; y: number; size: number; gap: number; blocks: BlockSpec[]; carets: number; starts?: number[] }> = ({ nT, x0, y, size, gap, blocks, carets }) => {
  const f = useCurrentFrame();
  const bw = (s: string) => s.length * size + (s.length - 1) * gap;
  const pr = blocks.map((b) => ease(f, b.start, 18));
  const shiftBefore = (slotLimit: number, inclusive: boolean) => blocks.reduce((acc, b, i) => ((inclusive ? b.slot <= slotLimit : b.slot < slotLimit) ? acc + pr[i] * (bw(b.s) + gap) : acc), 0);
  const tileX = (i: number) => x0 + i * (size + gap) + shiftBefore(i, true);
  const slotX = (k: number) => x0 + k * (size + gap) + shiftBefore(k, false);
  return (
    <>
      {Array.from({ length: nT }, (_, i) => <Tile key={i} ch="T" x={tileX(i)} y={y} size={size} />)}
      {Array.from({ length: nT + 1 }, (_, k) => {
        const occ = blocks.reduce((a, b, i) => (b.slot === k ? Math.max(a, pr[i]) : a), 0);
        const cx = (k < nT ? tileX(k) : tileX(nT - 1) + size + gap) - gap / 2;
        return <Caret key={k} cx={cx} y={y + size + 8} start={carets + k * 3} op={1 - occ} />;
      })}
      {blocks.map((b, i) => {
        if (f < b.appear) return null;
        const p = pr[i];
        const bx = lerp(b.hx, slotX(b.slot), p);
        const by = lerp(y - 170, y, p);
        const vis = ease(f, b.appear, 8);
        const len = b.s.length;
        return (
          <div key={i} style={{ opacity: vis }}>
            {b.s.split('').map((ch, j) => <Tile key={j} ch={ch} x={bx + j * (size + gap)} y={by} size={size} />)}
            <div style={{ position: 'absolute', left: bx - 12, top: by - 12, width: bw(b.s) + 24, height: size + 24, boxSizing: 'border-box', borderRadius: size * 0.3, border: `7px solid ${VIO}` }} />
            <span style={{ display: 'none' }}>{len}</span>
          </div>
        );
      })}
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const size = 80, gap = 14, y = 400, nT = 6, bw = 4 * size + 3 * gap;
  const x0 = (1920 - (nT * size + (nT - 1) * gap + gap + bw)) / 2;
  const t0 = wf(scene, 0, 'six');
  const land0 = wf(scene, 0, 'leave', 0, 6);
  const land = (k: number) => land0 + k * 9;
  const s = [0, 1, 2, 3, 4, 5].reduce((a, k) => a + ease(f, land(k) + 1, 8), 0);
  const cnt = [0, 1, 2, 3, 4, 5, 6].filter((k) => f >= land(k)).length;
  const tileX = (i: number) => x0 + i * (size + gap) + (bw + gap) * (1 - Math.min(1, Math.max(0, s - i)));
  const tileY = (i: number) => (s - i > 0 && s - i < 1 ? y - Math.sin(Math.PI * (s - i)) * 130 : y);
  const bx = x0 + s * (size + gap);
  return (
    <>
      <RuleCard />
      {f >= wf(scene, 0, 'four') && (
        <div style={{ opacity: ease(f, wf(scene, 0, 'four'), 8) }}>
          {'HHHH'.split('').map((ch, j) => <Tile key={j} ch={ch} x={bx + j * (size + gap)} y={y} size={size} />)}
          <div style={{ position: 'absolute', left: bx - 12, top: y - 12, width: bw + 24, height: size + 24, boxSizing: 'border-box', borderRadius: size * 0.3, border: `7px solid ${VIO}` }} />
        </div>
      )}
      {Array.from({ length: nT }, (_, i) => f >= t0 && <Tile key={i} ch="T" x={tileX(i)} y={tileY(i)} size={size} op={ease(f, t0 + i * 2, 8)} />)}
      {Array.from({ length: nT + 1 }, (_, k) => {
        const cx = (k < nT ? tileX(k) : x0 + nT * (size + gap)) - gap / 2;
        return <Caret key={k} cx={cx} y={y + size + 8} start={wf(scene, 0, 'leave') + k * 2} op={Math.min(1, Math.abs(s - k))} />;
      })}
      {f >= land0 && (
        <div style={{ position: 'absolute', left: x0, top: y + size + 64, display: 'flex', gap: 22 }}>
          {Array.from({ length: 7 }, (_, k) => <div key={k} style={{ width: 28, height: 28, borderRadius: '50%', background: f >= land(k) ? VIO : '#dfe3ee' }} />)}
        </div>
      )}
      {f >= land0 && <div style={{ position: 'absolute', left: x0 + nT * (size + gap) + bw + 40, top: y - 6, fontSize: 90, fontWeight: 900, color: VIO }}>×{cnt}</div>}
      <Parts x={960} y={640} center size={64} parts={[[W('7 gaps'), wf(scene, 0, 'seven')], [W('→ 7 strings'), wf(scene, 0, 'seven', 0, 0, 1)]]} lastColor={GRN} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 140, Y = 300, S = 90, G = 14;
  const sp = wf(scene, 0, 'four', 0, 0, 0);
  const w4 = wf(scene, 0, 'four', 0, 0, 1);
  const splits = ['H | HHHH', 'HH | HHH', 'HHH | HH', 'HHHH | H'];
  return (
    <>
      <RuleCard />
      <Win from={0} to={L2}>
        <CoinRow s="HHHHH" x={X} y={Y} size={S} gap={G} start={0} />
        <Spots x={X} y={Y} size={S} gap={G} spots={[0, 1, 2, 3].map((i) => [i, sp + i * 7] as [number, number])} />
        <Parts x={730} y={310} parts={[[W('5 heads'), wf(scene, 0, 'five')], [W('· 2 blocks'), wf(scene, 0, 'two')]]} />
        {splits.map((t, i) => <Chip key={i} x={X} y={440 + i * 96} start={w4 + i * 8} color={VIO} soft size={52}>{t}</Chip>)}
        <Label x={640} y={560} start={w4 + 4} size={64} color={GRN} center={false}>4 splits</Label>
      </Win>
      <Win from={L2} to={INF}>
        <CoinRow s="TTTTT" x={X} y={Y} size={S} gap={G} start={L2} />
        <Carets n={5} x={X} y={Y} size={S} gap={G} starts={[0, 1, 2, 3, 4, 5].map((k) => wf(scene, 1, 'six', 0, k * 4))} />
        <Parts x={X} y={450} parts={[[W('5 tails'), wf(scene, 1, 'five')], [W('→ 6 gaps'), wf(scene, 1, 'six')]]} />
        <Chip x={X} y={560} start={L2 + 8} color={VIO} soft size={52}>4 splits</Chip>
        <Parts x={900} y={300} parts={[[T`\dfrac{6 \times 5}{2}`, wf(scene, 1, 'six', 0, 0, 1)], [T`= 15`, wf(scene, 1, 'fifteen')]]} lastColor={GRN} />
        <Parts x={900} y={480} parts={[[T`4 \times 15 =`, wf(scene, 1, "that's")], [T`60`, wf(scene, 1, 'sixty')]]} lastColor={GRN} />
      </Win>
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 140, Y = 300, S = 90, G = 14;
  const sp = wf(scene, 0, 'five', 0, 0, 0);
  const pick = wf(scene, 0, 'pick');
  return (
    <>
      <RuleCard />
      <Win from={0} to={L2}>
        <CoinRow s="HHHHHH" x={X} y={Y} size={S} gap={G} start={0} />
        <Spots x={X} y={Y} size={S} gap={G} spots={[
          [0, sp], [1, sp + 6, undefined], [2, sp + 12], [3, sp + 18], [4, sp + 24],
        ]} />
        <Spots x={X} y={Y} size={S} gap={G} spots={[[1, pick + 4, AMB], [3, pick + 12, AMB]]} />
        <Parts x={820} y={310} parts={[[W('6 heads'), wf(scene, 0, 'six')], [W('· 3 blocks'), wf(scene, 0, 'three')]]} />
        <Parts x={900} y={450} parts={[[T`\dfrac{5 \times 4}{2}`, wf(scene, 0, 'five', 0, 0, 1)], [T`= 10`, wf(scene, 0, 'ten')], [W('splits'), wf(scene, 0, 'splits')]]} lastColor={GRN} />
      </Win>
      <Win from={L2} to={INF}>
        <CoinRow s="TTTT" x={X} y={Y} size={S} gap={G} start={L2} />
        <Carets n={4} x={X} y={Y} size={S} gap={G} starts={[0, 1, 2, 3, 4].map((k) => wf(scene, 1, 'five', 0, k * 3))}
          colors={{ 0: [OK, wf(scene, 1, 'picking')], 2: [OK, wf(scene, 1, 'picking', 0, 10)], 4: [OK, wf(scene, 1, 'picking', 0, 20)], 1: [MET, wf(scene, 1, 'leaving')], 3: [MET, wf(scene, 1, 'leaving', 0, 12)] }} />
        <Parts x={X} y={540} parts={[[W('4 tails'), wf(scene, 1, 'four')], [W('→ 5 gaps'), wf(scene, 1, 'five', 0, 0, 0)]]} />
        <Label x={341} y={470} start={wf(scene, 1, 'out')} size={48} color={MET}>2 left out</Label>
        <Parts x={900} y={300} parts={[[W('10 ways'), wf(scene, 1, 'ten')]]} lastColor={GRN} />
        <Parts x={900} y={450} parts={[[T`10 \times 10 =`, wf(scene, 1, 'times')], [T`100`, wf(scene, 1, 'hundred')]]} lastColor={GRN} />
      </Win>
    </>
  );
};

const Seven: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const X = 140, Y = 300, S = 80, G = 14;
  const sp = wf(scene, 0, 'six', 0, 0, 0);
  const pick = wf(scene, 0, 'pick');
  const b0 = wf(scene, 1, 'fill');
  return (
    <>
      <RuleCard />
      <Win from={0} to={L2}>
        <CoinRow s="HHHHHHH" x={X} y={Y} size={S} gap={G} start={0} />
        <Spots x={X} y={Y} size={S} gap={G} spots={[0, 1, 2, 3, 4, 5].map((i) => [i, sp + i * 5] as [number, number])} />
        <Spots x={X} y={Y} size={S} gap={G} spots={[[0, pick + 4, AMB], [2, pick + 10, AMB], [4, pick + 16, AMB]]} />
        <Parts x={860} y={310} parts={[[W('7 heads'), wf(scene, 0, 'seven')], [W('· 4 blocks'), wf(scene, 0, 'four')]]} />
        <Parts x={900} y={450} parts={[[T`\dfrac{6 \times 5 \times 4}{6}`, wf(scene, 0, 'six', 0, 0, 1)], [T`= 20`, wf(scene, 0, 'twenty')]]} lastColor={GRN} />
      </Win>
      <Win from={L2} to={INF}>
        <Parts x={960} y={230} center parts={[[W('3 tails'), wf(scene, 1, 'three')], [W('→ 4 gaps'), wf(scene, 1, 'four')]]} />
        <FillRow nT={3} x0={497} y={400} size={80} gap={14} carets={wf(scene, 1, 'four', 0, 6)}
          blocks={[
            { slot: 0, s: 'HH', hx: 420, appear: wf(scene, 1, 'blocks'), start: b0 },
            { slot: 1, s: 'H', hx: 780, appear: wf(scene, 1, 'blocks'), start: b0 + 7 },
            { slot: 2, s: 'HHH', hx: 1000, appear: wf(scene, 1, 'blocks'), start: b0 + 14 },
            { slot: 3, s: 'H', hx: 1400, appear: wf(scene, 1, 'blocks'), start: b0 + 21 },
          ]} />
        <Parts x={960} y={640} center size={64} parts={[[W('20'), wf(scene, 1, 'twenty')], [W('strings'), wf(scene, 1, 'strings')]]} lastColor={GRN} />
      </Win>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const s7 = wf(scene, 0, 'seven'), s60 = wf(scene, 0, 'sixty'), s100 = wf(scene, 0, 'hundred'), s20 = wf(scene, 0, 'twenty');
  const end = lineEnd(scene, 1);
  const st = [s7, s60, s100, s20];
  const vals = [7, 60, 100, 20];
  return (
    <>
      <RuleCard />
      <Heads strings />
      {CASES.map(([h, b], k) => (
        <div key={k}>
          <Cell col="heads" k={k} start={0}>{h}</Cell>
          <Cell col="blocks" k={k} start={0}>{b}</Cell>
          <Cell col="strings" k={k} start={st[k]} color={GRN}>{vals[k]}</Cell>
        </div>
      ))}
      <Parts x={1050} y={330} size={72} parts={[[T`7`, s7], [T`+ 60`, s60], [T`+ 100`, s100], [T`+ 20`, s20]]} />
      <Parts x={1050} y={470} size={120} parts={[[T`= 187`, L2 + 8]]} lastColor={OK} />
      <ChoiceRow x={100} y={760} size={50} greenAt={wf(scene, 1, 'd')} />
      <Confetti x={1450} y={560} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ----- solution 2 -----
const EX = [2, 3, 7]; // the second head of each double
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const size = 110, gap = 14, y0 = 420;
  const str = 'THHHTTHHTH';
  const tl = L2 + 2; // lift
  const tc = wf(scene, 1, 'shrinks');
  const th = [wf(scene, 2, 'share'), wf(scene, 2, 'out'), wf(scene, 2, 'three', 0, 0, 0)].map((v, k) => v + 6 + k * 2);
  const pres = EX.map((_, j) => (f < tc ? 1 : f < th[j] ? 1 - ease(f, tc, 18) : ease(f, th[j], 14)));
  const lift = EX.map((_, j) => ease(f, tl + j * 3, 14) * (1 - ease(f, th[j], 14)));
  const presentOf = (i: number) => (EX.includes(i) ? pres[EX.indexOf(i)] : 1);
  const li = (i: number) => str.split('').slice(0, i).reduce((a, _, j) => a + presentOf(j), 0);
  const total = str.split('').reduce((a, _, j) => a + presentOf(j), 0);
  const x0 = (1920 - (total * (size + gap) - gap)) / 2;
  const posX = (i: number) => x0 + li(i) * (size + gap);
  const hover = (j: number) => 960 + (j - 1) * 140 - size / 2;
  const tx = (i: number) => {
    const j = EX.indexOf(i);
    return j < 0 ? posX(i) : lerp(posX(i), hover(j), lift[j]);
  };
  const ty = (i: number) => {
    const j = EX.indexOf(i);
    if (j < 0) return y0;
    return y0 - 190 * lift[j] - 70 * Math.sin(Math.PI * ease(f, th[j], 14));
  };
  const ex0 = wf(scene, 0, 'extra');
  const lone = [1, 6, 9];
  const hopEnd = th[2] + 14;
  const origX = (i: number) => (1920 - (10 * (size + gap) - gap)) / 2 + i * (size + gap);
  return (
    <>
      <Win from={0} to={INF}>
        {str.split('').map((ch, i) => {
          const isEx = EX.includes(i);
          const tint = isEx && f >= wf(scene, 0, 'second', 0, 10 + EX.indexOf(i) * 4, 1) ? AMB : undefined;
          return <Tile key={i} ch={ch} x={tx(i)} y={ty(i)} size={size} bg={tint} />;
        })}
        {(
          <Arcs x={origX(0)} y={y0} size={size} gap={gap} end={tl}
            pairs={[[1, wf(scene, 0, 'every')], [2, wf(scene, 0, 'every', 0, 8)], [6, wf(scene, 0, 'every', 0, 16)]]} />
        )}
        {EX.map((i, j) => <Label key={i} x={origX(i) + size / 2} y={y0 + size + 24 + (j === 1 ? 58 : 0)} start={ex0 + j * 4} end={tl} size={48} color={AMB}>extra</Label>)}
        <Label x={1230} y={225} start={wf(scene, 1, 'three')} end={th[0]} size={52} color={AMB} center={false}>3 extras</Label>
        {lone.map((i) => <Label key={i} x={posX(i) + size / 2} y={y0 + size + 24} start={wf(scene, 1, 'lone')} end={th[0]} size={48} color={GRN}>lone</Label>)}
        <Arcs x={origX(0)} y={y0} size={size} gap={gap} pairs={[[1, hopEnd], [2, hopEnd + 6], [6, hopEnd + 12]]} />
      </Win>
      <Parts x={960} y={640} center size={64} parts={[[W('10 flips'), wf(scene, 1, 'ten')], [W('→ 7 flips'), wf(scene, 1, 'seven')]]} end={L3 + 30} />
      <Label x={960} y={640} start={wf(scene, 2, 'no')} end={th[0]} size={56} color={GRN}>no two heads touch</Label>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const colX = { lone: 250, places: 540, shares: 830, strings: 1120 };
  const ry = (k: number) => 360 + k * 100;
  const pul = (s: number) => 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)));
  const Cl: React.FC<{ c: keyof typeof colX; k: number; s: number; p?: number; color?: string; children: React.ReactNode }> = ({ c, k, s, p, color = C.ink, children }) => (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${p === undefined ? 1 : pul(p)})`, transformOrigin: `${colX[c]}px ${ry(k) + 40}px` }}>
      <Label x={colX[c]} y={ry(k)} start={s} size={64} weight={900} color={p !== undefined && f >= p ? VIO : color}>{children}</Label>
    </div>
  );
  // the single lone head sliding through 7 spots (line 1)
  const sx = 1262, sy = 300, ss = 76, sg = 10;
  const land = (k: number) => wf(scene, 0, 'seven', 0, 4) + k * 11;
  const slot = [0, 1, 2, 3, 4, 5].reduce((a, k) => a + ease(f, land(k) + 1, 9), 0);
  const cnt = [0, 1, 2, 3, 4, 5, 6].filter((k) => f >= land(k)).length;
  const chips = ['3 + 0', '2 + 1', '1 + 2', '0 + 3'];
  const cs = [wf(scene, 1, 'three', 0, 0, 1), wf(scene, 1, 'two', 0, 0, 1), wf(scene, 1, 'one', 0, 0, 1), wf(scene, 1, 'zero', 0, 0, 1)];
  const strip7 = 'HTHTHTH';
  return (
    <>
      <Win from={0} to={L5}>
        <Label x={colX.lone} y={230} start={0} size={48} color={MET}>lone heads</Label>
        <Label x={colX.places} y={230} start={0} size={48} color={MET}>places</Label>
        <Label x={colX.shares} y={230} start={0} size={48} color={MET}>shares</Label>
        <Label x={colX.strings} y={230} start={0} size={48} color={MET}>strings</Label>
        <Label x={colX.places} y={285} start={wf(scene, 3, 'gap')} size={48} color="#7b61ff">= gap picks</Label>
        <Label x={colX.shares} y={285} start={wf(scene, 3, 'splits')} size={48} color="#7b61ff">= splits</Label>
        <Cl c="lone" k={0} s={wf(scene, 0, 'one')}>1</Cl>
        <Cl c="places" k={0} s={wf(scene, 0, 'seven')}>7</Cl>
        <Cl c="shares" k={0} s={wf(scene, 0, 'all')}>1</Cl>
        <Cl c="strings" k={0} s={wf(scene, 0, 'seven', 0, 0, 1)} color={GRN}>7</Cl>
        <Cl c="lone" k={1} s={wf(scene, 1, 'two')}>2</Cl>
        <Cl c="shares" k={1} s={wf(scene, 1, 'four')} p={wf(scene, 3, 'shares')}>4</Cl>
        <Cl c="places" k={1} s={wf(scene, 2, 'fifteen')} p={wf(scene, 3, 'places')}>15</Cl>
        <Cl c="strings" k={1} s={wf(scene, 2, 'sixty')} color={GRN}>60</Cl>
        <Cl c="lone" k={2} s={wf(scene, 2, 'three')}>3</Cl>
        <Cl c="places" k={2} s={wf(scene, 2, 'ten')} p={wf(scene, 3, 'places')}>10</Cl>
        <Cl c="shares" k={2} s={wf(scene, 2, 'ten', 0, 0, 1)} p={wf(scene, 3, 'shares')}>10</Cl>
        <Cl c="strings" k={2} s={wf(scene, 2, 'hundred')} color={GRN}>100</Cl>
        <Cl c="lone" k={3} s={wf(scene, 4, 'four')}>4</Cl>
        <Cl c="places" k={3} s={wf(scene, 4, 'one', 0, 0, 0)}>1</Cl>
        <Cl c="shares" k={3} s={wf(scene, 4, 'twenty')}>20</Cl>
        <Cl c="strings" k={3} s={wf(scene, 4, 'same')} color={GRN}>20</Cl>
        <Label x={1430} y={ry(3) + 8} start={wf(scene, 4, 'total')} size={52} color={OK} center={false}>same total!</Label>
      </Win>
      {/* right panel, line 1: one lone head through seven spots */}
      <Win from={0} to={L1}>
        {Array.from({ length: 7 }, (_, i) => <Tile key={i} ch={i === Math.round(slot) ? 'H' : 'T'} x={sx + i * (ss + sg)} y={sy} size={ss} op={ease(f, wf(scene, 0, 'seven') - 4 + i, 6)} />)}
        <Label x={sx + 280} y={sy + 150} start={wf(scene, 0, 'seven') + 40} size={72} color={VIO}>×{cnt}</Label>
        <Chip x={sx} y={sy + 270} start={wf(scene, 0, 'all')} color={AMB} size={52}>all 3 extras</Chip>
      </Win>
      {/* line 2: sharing three extras between two heads */}
      <Win from={L1} to={L2}>
        <Label x={1262} y={190} start={wf(scene, 1, 'share')} size={50} center={false}>2 heads share 3 extras</Label>
        {chips.map((c, i) => <Chip key={i} x={1300} y={270 + i * 100} start={cs[i]} color={VIO} soft size={56}>{c}</Chip>)}
        <Label x={1330} y={690} start={wf(scene, 1, 'four')} size={64} color={GRN} center={false}>4 ways</Label>
      </Win>
      <Win from={L4} to={L5}>
        {strip7.split('').map((ch, i) => <Tile key={i} ch={ch} x={sx + i * (ss + sg)} y={330} size={ss} op={ease(f, wf(scene, 4, 'fit') + i * 3, 8)} />)}
      </Win>
      <Win from={L5} to={INF}>
        <Chip x={960} y={260} center start={L5 + 4} color={VIO} size={60}>When to use it</Chip>
        <Label x={960} y={400} start={wf(scene, 5, 'when')} size={64} weight={900} w={1500}>A pattern overlaps itself?</Label>
        <Parts x={960} y={520} center size={64} parts={[[W('squash the overlap,'), wf(scene, 5, 'squash')], [W('count,'), wf(scene, 5, 'count')], [W('grow it back'), wf(scene, 5, 'grow')]]} color={GRN} />
      </Win>
    </>
  );
};

// ----- traps -----
const TRAPS: [string, string][] = [['B', '84'], ['E', '404'], ['C', '120'], ['A', '47']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const act = (i: number) => (i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : 3);
  const cur = [0, 1, 2, 3, 4, 5, 6].filter((i) => f >= L(i)).length - 1;
  const a = act(Math.max(0, cur));
  const chipX = [60, 400, 780, 1160];
  const TX = 140, TY = 380, TS = 84, TG = 14;
  const picks = [wf(scene, 0, 'three', 0, 4), wf(scene, 0, 'three', 0, 14), wf(scene, 0, 'three', 0, 24)];
  return (
    <>
      {TRAPS.map(([l, v], k) => (
        <div key={k} style={{ position: 'absolute', left: chipX[k], top: 150, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 22, padding: '4px 26px', fontSize: 52, fontWeight: 900, opacity: k === a ? 1 : 0.35, transform: `scale(${k === a ? 1 : 0.94})` }}>
          {l} · {v} ✗
        </div>
      ))}
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1800, height: 580, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${RED}`, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {/* B: three of nine neighbor places */}
      <Win from={0} to={wf(scene, 1, 'some')}>
        <CoinRow s="??????????" x={TX} y={TY} size={TS} gap={TG} start={0} />
        {Array.from({ length: 9 }, (_, i) => {
          const pickIdx = [0, 1, 2].indexOf(i);
          const on = pickIdx >= 0 && f >= picks[pickIdx];
          return <div key={i} style={{ position: 'absolute', left: txl(i + 1, TX, TS, TG) - TG / 2 - (on ? 20 : 12), top: TY + TS + 22, width: on ? 40 : 24, height: on ? 40 : 24, borderRadius: '50%', background: on ? VIO : '#cfd4e2', opacity: ease(f, wf(scene, 0, 'nine'), 8) }} />;
        })}
        <Parts x={TX} y={600} size={64} color={RED} parts={[[W('3 of'), wf(scene, 0, 'three')], [W('9 places'), wf(scene, 0, 'nine')], [W('→ 84'), wf(scene, 0, 'doubles')]]} />
      </Win>
      <Win from={wf(scene, 1, 'some')} to={L(2)}>
        <CoinRow s="HHHHT?????" x={TX} y={330} size={70} gap={12} start={wf(scene, 1, 'some')} />
        <Arcs x={TX} y={330} size={70} gap={12} pairs={[[0, wf(scene, 1, 'some')], [1, wf(scene, 1, 'some', 0, 6)], [2, wf(scene, 1, 'some', 0, 12)]]} />
        <Label x={1080} y={340} start={wf(scene, 1, 'many')} size={56} color={GRN} center={false}>many ways</Label>
        <CoinRow s="HHHHH?????" x={TX} y={560} size={70} gap={12} start={wf(scene, 1, 'some', 0, 0, 1)} />
        <Arcs x={TX} y={560} size={70} gap={12} pairs={[[0, wf(scene, 1, "can't")], [1, wf(scene, 1, "can't", 0, 6)], [3, wf(scene, 1, "can't", 0, 12)], [2, wf(scene, 1, 'filled'), RED]]} />
        <Label x={1080} y={570} start={wf(scene, 1, 'filled')} size={56} color={RED} center={false}>impossible</Label>
      </Win>
      {/* E: at least three */}
      <Win from={L(2)} to={INF}>
        <Parts x={TX} y={290} size={64} color={RED} parts={[[W('404'), wf(scene, 2, 'four')], [W('= at least'), wf(scene, 2, 'at')], [W('3 doubles'), wf(scene, 2, 'three')]]} end={L(4)} />
        {[['3', OK, wf(scene, 2, 'three')], ['4', RED, wf(scene, 2, 'four', 0, 0, 2)], ['5', RED, wf(scene, 2, 'more')], ['…', RED, wf(scene, 2, 'sneak')]].map(([t, c, s], i) => (
          <Chip key={i} x={TX + i * 150} y={420} start={s as number} end={L(4)} color={c as string} size={64}>{t}</Chip>
        ))}
        <Parts x={TX} y={580} size={60} color={RED} parts={[[W('exactly 4 doubles:'), wf(scene, 3, 'four')], [W('116'), wf(scene, 3, 'sixteen')], [W('extra strings'), wf(scene, 3, 'extra')]]} end={L(4)} />
      </Win>
      {/* C: three of all ten flips */}
      <Win from={L(4)} to={L(6)}>
        <CoinRow s="??????????" x={TX} y={TY} size={TS} gap={TG} start={L(4)}
          ring={{ 1: [VIO, wf(scene, 4, 'three')], 4: [VIO, wf(scene, 4, 'three', 0, 8)], 8: [VIO, wf(scene, 4, 'three', 0, 16)] }} />
        <Parts x={TX} y={600} size={64} color={RED} parts={[[W('3 of'), wf(scene, 4, 'three')], [W('10 flips'), wf(scene, 4, 'ten')], [W('→ 120'), wf(scene, 4, 'flips')]]} end={L(5)} />
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: 'absolute', left: txl(i + 1, TX, TS, TG) - TG / 2 - 20, top: TY + TS + 22, width: 40, height: 40, borderRadius: '50%', background: VIO, opacity: ease(f, wf(scene, 5, 'nine') + i * 3, 8) }} />)}
        <Label x={txl(9, TX, TS, TG) + TS + 70} y={TY + 14} start={wf(scene, 5, 'next', 0, 0, 0)} size={64} color={MET}>✕</Label>
        <Label x={TX + 20} y={600} start={wf(scene, 5, 'nine')} size={56} color={GRN} center={false}>9 flips have a next flip</Label>
        <Label x={TX + 20} y={690} start={wf(scene, 5, 'rest')} size={56} color={AMB} center={false}>the rest still needs counting</Label>
      </Win>
      {/* A: too few */}
      <Win from={L(6)} to={INF}>
        <Parts x={960} y={340} center size={110} color={RED} parts={[[T`47`, wf(scene, 6, 'forty-seven')], [T`< 60`, wf(scene, 6, 'sixty')]]} />
        <Chip x={960} y={560} center start={wf(scene, 6, 'five-heads')} color={VIO} soft size={56}>the 5-heads case alone</Chip>
      </Win>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const e = wf(scene, 0, 'eight');
  return (
    <>
      <CoinRow s="????????" x={511} y={470} size={100} gap={14} ts={Array.from({ length: 8 }, (_, i) => e + i * 3)} />
      <Parts x={960} y={200} center size={72} parts={[[W('8 flips'), e]]} />
      <Parts x={960} y={310} center size={72} parts={[[W('exactly 3 doubles'), wf(scene, 0, 'exactly')]]} color={VIO} />
      <Label x={960} y={650} start={wf(scene, 0, 'how')} size={72} weight={900} color={GRN}>how many strings?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 60, fontWeight: 800, lineHeight: 1.35 }}>
      8 flips · exactly 3 doubles · how many strings?
    </div>
    <CoinRow s="????????" x={100} y={520} size={80} gap={12} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const WX = 870;
  return (
    <>
      <RuleCard words={[w(0, 'heads'), w(0, 'heads'), w(0, 'blocks')]} />
      <Label x={COLX.heads} y={210} start={0} size={48} color={MET}>heads</Label>
      <Label x={COLX.blocks} y={210} start={0} size={48} color={MET}>blocks</Label>
      <Label x={730} y={210} start={0} size={48} color={MET}>strings</Label>
      {/* table */}
      {([[4, 1, 'four', 'one'], [5, 2, 'five', 'two'], [6, 3, 'six', 'three'], [7, 4, 'seven', 'four']] as [number, number, string, string][]).map(([h, b, hw, bw], k) => {
        const i = k;
        const hs = k === 0 ? w(0, 'four') : w(i, hw);
        const bs = k === 0 ? w(0, 'one') : k === 3 ? w(3, 'four', 0, 0, 0) : w(i, bw, 0, 0, 0);
        const red = k === 3;
        const y = 270 + k * 120;
        return (
          <div key={k}>
            <Label x={COLX.heads} y={y} start={hs} size={64} weight={900} color={red ? RED : C.ink}>{h}</Label>
            <Label x={COLX.blocks} y={y} start={bs} size={64} weight={900} color={red ? RED : C.ink}>{b}</Label>
          </div>
        );
      })}
      <Label x={730} y={270} start={w(0, 'five', 0, 0, 1)} size={64} weight={900} color={GRN}>5</Label>
      <Label x={730} y={390} start={w(1, "that's", 0, 6)} size={64} weight={900} color={GRN}>24</Label>
      <Label x={730} y={510} start={w(2, 'strings', 0, -8)} size={64} weight={900} color={GRN}>10</Label>
      <Strike x={150} y={270 + 3 * 120 + 34} w={700} start={w(3, 'but')} />
      {/* workings: one case at a time */}
      <Win from={0} to={L(1)}>
        <Parts x={WX} y={270} parts={[[W('4 tails'), w(0, 'four', 0, 0, 1)], [W('→ 5 gaps'), w(0, 'five')]]} />
        <Parts x={WX} y={380} parts={[[W('5 strings'), w(0, 'strings')]]} lastColor={GRN} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Parts x={WX} y={250} parts={[[W('4 splits'), w(1, 'four')]]} />
        <Parts x={WX} y={340} parts={[[W('3 tails'), w(1, 'three')], [W('→ 4 gaps'), w(1, 'four', 0, 0, 1)]]} />
        <Parts x={WX} y={430} parts={[[T`\dfrac{4 \times 3}{2}`, w(1, 'pick')], [T`= 6`, w(1, 'six')]]} />
        <Parts x={WX} y={600} parts={[[T`4 \times 6 =`, w(1, "that's")], [T`24`, w(1, 'twenty-four')]]} lastColor={GRN} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Parts x={WX} y={270} parts={[[W('10 splits'), w(2, 'ten')]]} />
        <Parts x={WX} y={380} parts={[[W('2 tails'), w(2, 'two')], [W('→ 3 gaps'), w(2, 'gaps')]]} />
        <Parts x={WX} y={490} parts={[[W('10 strings'), w(2, 'strings')]]} lastColor={GRN} />
      </Win>
      <Win from={L(3)} to={INF}>
        <Parts x={WX} y={270} color={RED} parts={[[W('7 heads,'), w(3, 'seven')], [W('4 blocks'), w(3, 'four')], [W('need 3 tails'), w(3, 'need')]]} />
        <Parts x={WX} y={360} color={RED} parts={[[W('only 1 left'), w(3, 'one')]]} />
        <Parts x={WX} y={520} size={72} parts={[[T`5`, w(3, 'five')], [T`+ 24`, w(3, 'twenty-four')], [T`+ 10`, w(3, 'ten')], [T`= 39`, L(4)]]} lastColor={OK} />
        <Badge x={1650} y={560} value="39" start={end} />
        <Confetti x={1650} y={560} start={end} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const X = 682, Y = 640, S = 100, G = 14;
  const o = wf(scene, 0, 'overlaps');
  return (
    <>
      <Label x={960} y={190} start={o} size={72} weight={900} color={VIO}>Overlapping pattern?</Label>
      <Label x={960} y={290} start={wf(scene, 0, 'count')} size={66} weight={900}>Count blocks:</Label>
      <Parts x={960} y={390} center size={72} parts={[[W('doubles'), wf(scene, 0, 'doubles')], [W('= heads'), wf(scene, 0, 'heads')], [W('− blocks'), wf(scene, 0, 'blocks')]]} color={GRN} />
      <CoinRow s="HHHHH" x={X} y={Y} size={S} gap={G} start={0} />
      <Arcs x={X} y={Y} size={S} gap={G} pairs={[[0, o], [1, o + 8], [2, o + 16], [3, o + 24]]} />
      <SignOff start={at(scene, 1, 0.1)} text="Keep flipping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-cases': Cases,
  'sol1-jobs': Jobs,
  'sol1-four': Four,
  'sol1-five': Five,
  'sol1-six': Six,
  'sol1-seven': Seven,
  'sol1-total': Total,
  sol2: Sol2,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the coin strip with its purple arcs and a "?" badge. No answer, no choices.
export const Thumb: React.FC = () => {
  const rows = ['THHHT', 'THHTH'];
  const S = 112, G = 12;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spot Every', <span key="u" style={{ color: RED }}>HH</span>]}>
      <div style={{ position: 'relative', width: 640, height: 520 }}>
        {rows.map((r, k) => (
          <div key={k} style={{ position: 'absolute', left: 0, top: 40 + k * 230, width: 640, height: 190 }}>
            {r.split('').map((ch, i) => <Tile key={i} ch={ch} x={i * (S + G)} y={70} size={S} />)}
            <svg width={640} height={190} style={{ position: 'absolute', left: 0, top: 0 }}>
              {(k === 0 ? [1, 2] : [1]).map((i) => {
                const x1 = i * (S + G) + S / 2 - 12, x2 = (i + 1) * (S + G) + S / 2 + 12;
                return <path key={i} d={`M ${x1} 62 Q ${(x1 + x2) / 2} -22 ${x2} 62`} fill="none" stroke={VIO} strokeWidth={13} strokeLinecap="round" />;
              })}
            </svg>
          </div>
        ))}
        <div style={{ position: 'absolute', right: 0, top: 0, width: 104, height: 104, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
