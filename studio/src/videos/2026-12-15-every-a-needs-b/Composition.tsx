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

export const SLUG = '2026-12-15-every-a-needs-b';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const GREY = '#8d9ab3';
const LC: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f5a524' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (whisper-aligned word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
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

const lt = (c: string) => T`\textcolor{${LC[c]}}{\mathbf{${c}}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const LL: React.FC<{ c: string }> = ({ c }) => <span style={{ color: LC[c], fontWeight: 900 }}>{c}</span>;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * dim;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 90 : value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- letter tiles ----------
const Tile: React.FC<{ x: number; y: number; size: number; ch: string; ring?: string; style?: React.CSSProperties }> = ({ x, y, size, ch, ring, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: LC[ch], color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring ? `0 0 0 6px ${ring}` : '0 3px 8px rgba(30,40,80,0.18)', ...style }}>{ch}</div>
);

type Arc = { a: number; b: number; color: string; start: number; end?: number; below?: boolean };
const Crown: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <svg style={{ position: 'absolute', left: x - w / 2, top: y, overflow: 'visible' }} width={w} height={w * 0.7} viewBox="0 0 40 28">
    <path d="M2 24 L5 6 L14 15 L20 2 L26 15 L35 6 L38 24 Z" fill="#ffb703" stroke="#c98400" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** A word of tiles. `groups` (a team id per tile) + `spread` (0..1) pulls the word apart into teams; arcs draw A->B / C->B arrows. */
const WordT: React.FC<{
  word: string; cx: number; y: number; size?: number; groups?: number[]; spread?: number; arcs?: Arc[];
  crowns?: number; outlines?: number; start?: number; end?: number; hot?: Record<number, number>;
}> = ({ word, cx, y, size = 100, groups, spread = 0, arcs = [], crowns = INF, outlines = INF, start = 0, end = INF, hot = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = word.length;
  const g0 = size * 0.1;
  const tg = size * 0.45;
  const pos0 = word.split('').map((_, i) => i * (size + g0));
  const tot0 = n * size + (n - 1) * g0;
  const gr = groups ?? word.split('').map((_, i) => i);
  let xx = 0;
  const pos1 = gr.map((g, i) => {
    if (i > 0) xx += g === gr[i - 1] ? 2 : tg;
    const p = xx;
    xx += size;
    return p;
  });
  const tot1 = xx;
  const l0 = cx - tot0 / 2;
  const l1 = cx - tot1 / 2;
  const px = (i: number) => lerp(l0 + pos0[i], l1 + pos1[i], spread);
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const gids = Array.from(new Set(gr));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {outlines < INF && gids.map((g) => {
        const idx = gr.map((v, i) => (v === g ? i : -1)).filter((i) => i >= 0);
        const x0 = px(idx[0]) - 10;
        const x1 = px(idx[idx.length - 1]) + size + 10;
        return <div key={g} style={{ position: 'absolute', left: x0, top: y - 12, width: x1 - x0, height: size + 24, boxSizing: 'border-box', border: `${Math.max(4, size * 0.05)}px solid ${VIO}`, borderRadius: size * 0.28, background: 'rgba(123,97,255,0.07)', opacity: ease(f, outlines, 14) * spread }} />;
      })}
      {word.split('').map((ch, i) => {
        const h = hot[i] !== undefined && f >= hot[i];
        return <Tile key={i} x={px(i)} y={y} size={size} ch={ch} ring={h ? '#ffb703' : undefined} />;
      })}
      {crowns < INF && word.split('').map((ch, i) => ch === 'B' ? (
        <div key={i} style={{ opacity: ease(f, crowns, 8), transform: `scale(${pop(f, crowns + i)})` }}>
          <Crown x={px(i) + size / 2} y={y - size * 0.42} w={size * 0.5} />
        </div>
      ) : null)}
      {spread < 0.5 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            {Object.values(LC).map((c) => (
              <marker key={c} id={`ah${c.slice(1)}`} markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill={c} />
              </marker>
            ))}
            <marker id="ahgrey" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 Z" fill={GREY} /></marker>
          </defs>
          {arcs.map((a, k) => {
            if (f < a.start || f >= (a.end ?? INF)) return null;
            const xa = l0 + pos0[a.a] + size / 2;
            const xb = l0 + pos0[a.b] + size / 2;
            const ya = a.below ? y + size + 4 : y - 4;
            const cy = a.below ? y + size + size * 0.85 : y - size * 0.85;
            const id = a.color === GREY ? 'ahgrey' : `ah${a.color.slice(1)}`;
            const sx = xa + (xb > xa ? size * 0.12 : -size * 0.12);
            const ex = xb + (xb > xa ? -size * 0.14 : size * 0.14);
            const p = ease(f, a.start, 14);
            return <path key={k} d={`M${sx},${ya} Q${(sx + ex) / 2},${cy} ${ex},${ya}`} fill="none" stroke={a.color} strokeWidth={Math.max(4, size * 0.05)} strokeLinecap="round" markerEnd={`url(#${id})`} opacity={p * (1 - spread * 2)} strokeDasharray="1000" strokeDashoffset={(1 - p) * 1000} />;
          })}
        </svg>
      )}
    </div>
  );
};

/** A white card holding hugging tiles (a "piece"). */
const PCard: React.FC<{ x: number; y: number; letters: string; size?: number; start: number; end?: number; color?: string; dim?: number; tag?: string }> = ({ x, y, letters, size = 80, start, end = INF, color = VIO, dim = 1, tag }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = letters.length * size + (letters.length - 1) * 2 + 36;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size + 36, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, (end ?? INF) - 7, 7)) * dim }}>
      {letters.split('').map((ch, i) => <Tile key={i} x={14 + i * (size + 2)} y={14} size={size} ch={ch} />)}
      {tag && <div style={{ position: 'absolute', left: 0, right: 0, top: size + 44, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{tag}</div>}
    </div>
  );
};
const pcw = (letters: string, size = 80) => letters.length * size + (letters.length - 1) * 2 + 36;

/** Small row of tiles with no card, e.g. a word. */
const Mini: React.FC<{ x: number; y: number; word: string; size?: number; start: number; end?: number; mark?: 'ok' | 'bad' }> = ({ x, y, word, size = 64, start, end = INF, mark }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = word.length * (size + 4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      {word.split('').map((ch, i) => <Tile key={i} x={i * (size + 4)} y={0} size={size} ch={ch} />)}
      {mark && <div style={{ position: 'absolute', left: w + 14, top: -4, fontSize: size * 0.95, fontWeight: 900, color: mark === 'ok' ? OK : RED, lineHeight: 1 }}>{mark === 'ok' ? '✓' : '✗'}</div>}
    </div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; start: number; end?: number; w?: number }> = ({ x1, y1, x2, y2, color = AMB, start, end = INF, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const hl = 26;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, (end === INF ? 1e8 : end) - 7, 7), overflow: 'visible' }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.9 && <path d={`M${x2},${y2} L${x2 - hl * Math.cos(ang - 0.45)},${y2 - hl * Math.sin(ang - 0.45)} L${x2 - hl * Math.cos(ang + 0.45)},${y2 - hl * Math.sin(ang + 0.45)} Z`} fill={color} />}
    </svg>
  );
};

// ---------- question card and the choice row (values only: A, B, C are the puzzle's letters) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A word of {mk(m1, <Tex tex="10" size={sz} />)} {mk(m1, 'letters')} is made from {mk(m2, <>the letters <LL c="A" />, <LL c="B" /> and <LL c="C" /></>)}.{' '}
      {mk(m3, <>Every <LL c="A" /> must be immediately followed by a <LL c="B" /></>)}, and {mk(m4, <>every <LL c="C" /> must come immediately after a <LL c="B" /></>)}. {mk(m5, 'How many such words are there?')}
    </div>
  );
};
const CHOICES = ['595', '683', '1024', '1278', '2745'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const WORD10 = 'BABBCBBABB';
const TEAMS = [0, 1, 1, 2, 2, 3, 4, 5, 5, 6];
const arcsAll = (a0: number, c0: number): Arc[] => [
  { a: 1, b: 2, color: LC.A, start: a0 }, { a: 7, b: 8, color: LC.A, start: a0 },
  { a: 4, b: 3, color: LC.C, start: c0, below: true },
];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = sq(scene, 0, 'six')[0];
  const qm = wf(scene, 0, 'trust');
  return (
    <>
      <WordT word={WORD10} cx={960} y={540} size={120} arcs={[
        { a: 1, b: 2, color: GREY, start: 2 }, { a: 7, b: 8, color: GREY, start: 2 }, { a: 3, b: 4, color: GREY, start: 2, below: true },
      ]} />
      <div style={{ position: 'absolute', left: 1240, top: 150, width: 560, boxSizing: 'border-box', background: '#ffe98a', borderRadius: 14, padding: '18px 28px 26px', transform: 'rotate(3deg)', boxShadow: '0 12px 30px rgba(30,40,80,0.18)', opacity: ease(f, 0, 8), fontWeight: 800, fontSize: 52, color: '#5a4300' }}>
        Lorna:
        <div style={{ fontSize: 120, lineHeight: 1.05, fontWeight: 900, opacity: ease(f, num, 8), transform: `scale(${0.8 + 0.2 * pop(f, num)})`, transformOrigin: '0 50%' }}>683</div>
        <div style={{ opacity: ease(f, num, 8) }}>words</div>
      </div>
      <Chip x={1760} y={330} start={qm} color={RED} size={110} center><span style={{ padding: '0 14px' }}>?</span></Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'five'), wf(scene, 4, 'six'), wf(scene, 4, 'one', 0, 0, 0), wf(scene, 4, 'one', 0, 0, 1), wf(scene, 4, 'or two')];
  return (
    <>
      <WordT word={WORD10} cx={960} y={lerp(540, 150, k)} size={lerp(120, 72, k)} arcs={[
        { a: 1, b: 2, color: LC.A, start: wf(scene, 2, 'followed') }, { a: 7, b: 8, color: LC.A, start: wf(scene, 2, 'followed') },
        { a: 3, b: 4, color: LC.C, start: wf(scene, 3, 'after'), below: true },
      ]} />
      <QCard y={270} w={1800} sz={50} x={60} m1={sq(scene, 1, 'ten-letter')[0]} m2={wf(scene, 1, 'letters a b and c', 1, -6)} m3={wf(scene, 2, 'every a')} m4={wf(scene, 3, 'every c')} m5={wf(scene, 3, 'how many')} />
      <ChoiceRow x={150} y={600} size={60} pulses={pulses} gap={34} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const bs = sq(scene, 0, 'ten');
  const tenRow = 'BBBBBBBBBB'.split('');
  return (
    <>
      <QCard w={900} sz={48} y={140} x={50} />
      <ChoiceRow x={50} y={620} size={48} gap={12} />
      <Label x={1010} y={130} center={false} size={58} weight={900} color={GRN} start={0}>What we know</Label>
      <Label x={1010} y={215} center={false} w={850} size={48} start={wf(scene, 0, 'letters can repeat')}>Letters may repeat; not all three are needed.</Label>
      {tenRow.map((ch, i) => <Mini key={i} x={1010 + i * 72} y={400} word={ch} size={64} start={bs[0] + i * 3} end={INF} />)}
      <Chip x={1010} y={490} start={wf(scene, 0, 'counts')} color={OK} size={52}>✓ valid</Chip>
      <Win from={L1 - 6}>
        <div style={{ position: 'absolute', left: 1000, top: 380, width: 880, height: 460, background: C.bg }} />
      </Win>
      <Mini x={1010} y={420} word="BABBC" size={72} start={wf(scene, 1, 'b a b b c', 0, -4)} mark={f >= wf(scene, 1, 'passes') ? 'ok' : undefined} />
      <Mini x={1010} y={555} word="CB" size={72} start={wf(scene, 1, 'but c b')} mark={f >= wf(scene, 1, 'but c b', 0, 14) ? 'bad' : undefined} />
      <Label x={1290} y={567} center={false} size={48} color={RED} start={wf(scene, 1, 'but c b', 0, 22)}>no B before C</Label>
      <Mini x={1010} y={690} word="BA" size={72} start={wf(scene, 1, 'and b a')} mark={f >= wf(scene, 1, 'and b a', 0, 14) ? 'bad' : undefined} />
      <Label x={1290} y={702} center={false} size={48} color={RED} start={wf(scene, 1, 'and b a', 0, 24)}>no B after A</Label>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} x={60} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-teams ----------
const Teams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sp = ease(f, wf(scene, 1, 'belongs'), 40);
  const crowns = wf(scene, 1, 'captain');
  // captain center demo (L3)
  const cap = [wf(scene, 2, 'in front'), wf(scene, 2, 'behind'), wf(scene, 2, 'both'), wf(scene, 2, 'neither')];
  const st = f < cap[0] ? 0 : f < cap[1] ? 1 : f < cap[2] ? 2 : f < cap[3] ? 3 : 4;
  const aOn = st === 1 || st === 3;
  const cOn = st === 2 || st === 3;
  const SZ = 150;
  const seat = (x: number, ch: string, on: boolean) => on
    ? <Tile x={x} y={380} size={SZ} ch={ch} />
    : <div style={{ position: 'absolute', left: x, top: 380, width: SZ, height: SZ, boxSizing: 'border-box', borderRadius: '50%', border: `6px dashed ${LC[ch]}`, color: LC[ch], fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}?</div>;
  const labels = ['', 'A in front', 'C behind', 'both', 'neither'];
  const pcs = [['B', 'B alone', sq(scene, 3, 'alone')[0] - 30], ['AB', 'A B', wf(scene, 3, 'a b', 0, -4)], ['BC', 'B C', wf(scene, 3, 'b c', 0, -4)], ['ABC', 'A B C', wf(scene, 3, 'a b c', 0, -4, 0)]] as const;
  const cardX = [170, 510, 960, 1370];
  const lens = [wf(scene, 3, 'one'), sq(scene, 3, 'two', 'one')[0], sq(scene, 3, 'two two')[1], wf(scene, 3, 'three')];
  return (
    <>
      <Win to={L3}>
        <WordT word={WORD10} cx={960} y={300} size={110} groups={TEAMS} spread={sp}
          arcs={arcsAll(wf(scene, 0, 'right after', 0, -10), wf(scene, 0, 'right before', 0, -10))}
          crowns={crowns} outlines={wf(scene, 1, 'team')} />
        <Label x={960} y={470} size={52} color={GREY} start={wf(scene, 0, 'every a')} end={L2}>each A points to its B; each C points to its B</Label>
        <Label x={960} y={500} size={52} color={VIO} start={wf(scene, 1, 'captain')} end={L3}>captain</Label>
      </Win>
      <Win from={L3} to={L4}>
        {seat(960 - SZ / 2 - SZ - 30, 'A', aOn)}
        <Tile x={960 - SZ / 2} y={380} size={SZ} ch="B" />
        <Crown x={960} y={330} w={80} />
        {seat(960 + SZ / 2 + 30, 'C', cOn)}
        <Label x={960} y={600} size={60} color={VIO} start={cap[0] - 4}>{labels[st]}</Label>
      </Win>
      <Win from={L4} to={L5 + 60}>
        <Label x={960} y={170} size={60} weight={900} color={VIO} start={sq(scene, 3, 'four')[0]}>4 pieces</Label>
        {pcs.map(([l, , s], i) => (
          <PCard key={l} x={cardX[i]} y={300} letters={l} size={110} start={s} />
        ))}
        {[1, 2, 2, 3].map((n, i) => (
          <Chip key={i} x={cardX[i] + pcw(pcs[i][0], 110) / 2} y={470} center start={lens[i]} color={GRN} soft size={56}>{n}</Chip>
        ))}
      </Win>
      <Win from={L5 + 60}>
        <WordT word={WORD10} cx={960} y={300} size={110} groups={TEAMS} spread={1} outlines={0} crowns={0} />
        <Label x={960} y={500} size={60} weight={900} color={VIO} start={wf(scene, 4, 'exactly')}>one way only</Label>
      </Win>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const first = wf(scene, 0, 'first piece');
  const slots = Array.from({ length: 8 }, (_, i) => i);
  const rows: [string[], number, string, number][] = [
    [['B'], 430, T`f(n-1)`, wf(scene, 1, 'n minus one')],
    [['AB', 'BC'], 550, T`f(n-2)`, wf(scene, 1, 'n minus two')],
    [['ABC'], 670, T`f(n-3)`, wf(scene, 1, 'n minus three')],
  ];
  const cardStarts = [[wf(scene, 1, 'first piece')], [sq(scene, 1, 'a b', 'leaves')[0] - 4, wf(scene, 1, 'b c', 0, -4)], [wf(scene, 1, 'a b c', 0, -4)]];
  // rule row items (fixed widths so the 2 sits at a known x)
  const items: [string, number, number, string?][] = [
    [T`f(n)=`, 330, wf(scene, 2, 'f of n equals')], [T`f(n-1)`, 330, wf(scene, 2, 'f of n minus one')], [T`+`, 90, wf(scene, 2, 'plus two', 0, 0)],
    [T`2`, 90, wf(scene, 2, 'plus two', 1)], [T`f(n-2)`, 330, wf(scene, 2, 'f of n minus two', 0, 0)], [T`+`, 90, wf(scene, 2, 'plus f', 0, 0)], [T`f(n-3)`, 330, wf(scene, 2, 'f of n minus three')],
  ];
  const left = 960 - 1590 / 2;
  const x2 = left + 330 + 330 + 90 + 45;
  const glow = f >= L3 ? 0.5 + 0.5 * Math.sin((f - L3) / 5) : 0;
  const dim = f >= L3 ? 0.25 : 1;
  const pitch = (arr: number[]) => arr;
  void pitch;
  let acc = left;
  return (
    <>
      <Win from={wf(scene, 0, 'f of n')} to={L2}>
        <Eq x={160} y={130} start={wf(scene, 0, 'f of n')} tex={T`f(n)\;=`} size={72} />
        <Label x={520} y={140} center={false} size={56} start={wf(scene, 0, 'good words')} weight={800}>good words with <i>n</i> letters</Label>
        {slots.map((i) => (
          <div key={i} style={{ position: 'absolute', left: 160 + i * 104, top: 240, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${f >= first && i === 0 ? AMB : '#c3c9d8'}`, background: f >= first && i === 0 ? 'rgba(245,165,36,0.22)' : 'transparent', opacity: ease(f, wf(scene, 0, 'with n letters', 0, -10) + i * 2, 8) }} />
        ))}
        <Label x={160 + 4 * 104 - 7} y={340} size={60} weight={900} start={wf(scene, 0, 'with n letters')}><i>n</i> slots</Label>
        <Label x={205} y={335} size={52} color={AMB} start={first}>first</Label>
      </Win>
      {rows.map(([cards, y, res, rs], r) => (
        <Win key={r} from={cardStarts[r][0]} dim={r === 1 ? 1 : dim}>
          {cards.map((c, j) => (
            <PCard key={c} x={j === 0 ? 160 : 160 + pcw('AB', 70) + 70} y={y} letters={c} size={70} start={cardStarts[r][j]} color={r === 1 && f >= L3 ? AMB : VIO} />
          ))}
          {r === 1 && <Label x={160 + pcw('AB', 70) + 35} y={y + 22} size={48} start={cardStarts[1][1]}>or</Label>}
          <Eq x={780} y={y + 4} start={rs} tex={T`\to\;${res}`} size={64} color={r === 1 ? C.ink : C.ink} />
        </Win>
      ))}
      <Win from={L2 - 2}>
        <div style={{ position: 'absolute', left: left, top: 150, display: 'flex', alignItems: 'center' }}>
          {items.map(([tex, w, s], i) => {
            const isTwo = i === 3;
            acc += w;
            return (
              <div key={i} style={{ width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
                <Tex tex={isTwo && f >= L3 ? T`\textcolor{#f5a524}{2}` : tex} size={isTwo && f >= L3 ? 90 : 72} />
              </div>
            );
          })}
        </div>
        {f >= L3 && <div style={{ position: 'absolute', left: x2 - 56, top: 150, width: 112, height: 112, borderRadius: '50%', boxShadow: `0 0 ${20 + 24 * glow}px ${AMB}`, border: `5px solid ${AMB}` }} />}
      </Win>
      <Arrow x1={x2} y1={268} x2={236} y2={540} start={L3 + 6} />
      <Arrow x1={x2} y1={268} x2={500} y2={540} start={L3 + 12} />
      <Label x={960} y={780} size={52} color={AMB} start={L3 + 20} weight={900}>two pieces of length two: A B and B C</Label>
    </>
  );
};

// ---------- the table (f values) ----------
const FV: [number, number][] = [[0, 1], [1, 1], [2, 3], [3, 6], [4, 13], [5, 28], [6, 60], [7, 129], [8, 277], [9, 595], [10, 1278]];
const FTable: React.FC<{ starts: Record<number, number>; hotRow?: number; hot2?: Record<number, number> }> = ({ starts, hotRow }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FV.map(([n, v]) => {
        const s = starts[n];
        if (s === undefined || f < s) return null;
        const col = n < 6 ? 0 : 1;
        const row = n < 6 ? n : n - 6;
        const x = 110 + col * 430;
        const y = 170 + row * 84;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
            {hotRow === n && <div style={{ position: 'absolute', left: -14, top: -4, width: 370, height: 76, borderRadius: 38, border: `5px solid ${AMB}`, background: 'rgba(245,165,36,0.12)' }} />}
            <Tex tex={`f(${n})=${n === 10 ? gc(v) : v}`} size={56} />
          </div>
        );
      })}
    </>
  );
};

// ---------- sol1-start ----------
const Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const s0 = wf(scene, 0, 'f of zero');
  const s1 = wf(scene, 0, 'so f of one');
  const s2 = wf(scene, 1, 'so f of two');
  const s3 = wf(scene, 2, 'six');
  const six = wf(scene, 2, 'list them');
  const words = ['BBB', 'ABB', 'BAB', 'BBC', 'BCB', 'ABC'];
  return (
    <>
      <Label x={110} y={108} center={false} size={48} color={GREY} start={0}>words with n letters</Label>
      <FTable starts={{ 0: s0, 1: s1, 2: s2, 3: s3 }} />
      <Label x={450} y={190} center={false} size={48} color={GREY} start={wf(scene, 0, 'empty word')} end={L1}>empty word</Label>
      <Mini x={450} y={262} word="B" size={64} start={wf(scene, 0, 'must be b')} end={L1} />
      <Win from={L1 - 4} to={L2}>
        <Mini x={1000} y={200} word="BB" size={80} start={sq(scene, 1, 'b')[0]} />
        <Mini x={1240} y={200} word="AB" size={80} start={wf(scene, 1, 'a b')} />
        <Mini x={1480} y={200} word="BC" size={80} start={wf(scene, 1, 'b c')} />
        <Chip x={1240} y={360} center start={wf(scene, 1, 'that\'s three')} color={GRN} size={56}>3 words</Chip>
      </Win>
      <Win from={L2 - 4}>
        <Eq x={960} y={150} center start={L2 + 4} tex={T`f(2)+2f(1)+f(0)`} size={56} color={GREY} />
        <EqSplit x={960} y={250} center parts={[[T`3`, wf(scene, 2, 'three', 0, 0, 1)], [T`+\;2`, wf(scene, 2, 'plus two')], [T`+\;1`, wf(scene, 2, 'plus one')], [T`=\;6`, six - 38]]} size={66} />
        {words.map((w, i) => <Mini key={w} x={1000 + (i % 3) * 270} y={370 + Math.floor(i / 3) * 105} word={w} size={80} start={six + i * 7} />)}
        <Chip x={1440} y={610} center start={sq(scene, 2, 'six', 'exactly')[0]} color={OK} size={60}>✓ 6 words</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-run ----------
const Run: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const ans = wf(scene, 3, 'one thousand');
  const r0 = sq(scene, 0, 'six six one thirteen');
  const r1 = sq(scene, 0, 'thirteen twelve three twenty-eight', 'is thirteen');
  const tf = (k: string) => wf(scene, 1, k);
  const starts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: r0[3], 5: r1[3], 6: tf('sixty'), 7: tf('twenty-nine'), 8: tf('seventy-seven'), 9: tf('ninety-five'), 10: ans };
  const ten = wf(scene, 2, 'ten');
  const plus = sq(scene, 2, 'plus plus');
  return (
    <>
      <FTable starts={starts} hotRow={f >= L2 && f < ans ? 9 : undefined} />
      <Win to={L1}>
        <Eq x={960} y={110} center start={r0[0] - 4} tex={T`f(3)+2f(2)+f(1)`} size={56} color={GREY} />
        <EqSplit x={960} y={190} parts={[[T`6`, r0[0]], [T`+\;6`, r0[1]], [T`+\;1`, r0[2]], [T`=\;13`, r0[3]]]} size={64} />
        <Eq x={960} y={300} center start={r1[0] - 24} tex={T`f(4)+2f(3)+f(2)`} size={56} color={GREY} />
        <EqSplit x={960} y={380} parts={[[T`13`, r1[0] - 20], [T`+\;12`, r1[1]], [T`+\;3`, r1[2]], [T`=\;28`, r1[3]]]} size={64} />
      </Win>
      <Win from={L2 - 4}>
        <Eq x={930} y={170} start={ten} tex={T`f(10)=`} size={64} />
        <EqSplit x={930} y={260} parts={[[T`595`, sq(scene, 2, 'five', 'ten')[0]], [T`+\;554`, plus[0] - 12], [T`+\;129`, plus[1] - 12], [T`=`, wf(scene, 2, "that's")]]} size={64} />
        <div style={{ position: 'absolute', left: 1655, top: 262, width: 180, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${GREY}`, opacity: ease(f, wf(scene, 2, "that's"), 8), display: f >= ans ? 'none' : 'block' }} />
        <Label x={1300} y={390} size={52} color={GREY} start={plus[0] + 6}>{'554 = 2 × 277'}</Label>
      </Win>
      <Eq x={1650} y={246} start={ans} tex={gc(1278)} size={72} />
      <ChoiceRow x={930} y={640} size={48} gap={12} start={ans} greenAt={ans} />
      <Confetti x={1560} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2: seats around the B's ----------
const SS = 76, SG = 8;
const Seats: React.FC<{ nB: number; x0: number; y: number; bStart: number; seatStart: number; fills?: Record<number, number>; unfills?: Record<number, number>; end?: number; hotSlots?: number[]; hotAt?: number }> = ({
  nB, x0, y, bStart, seatStart, fills = {}, unfills = {}, end = INF, hotSlots = [], hotAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < bStart || f >= end) return null;
  const slots = Array.from({ length: nB * 3 }, (_, k) => k);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, bStart, 8) * (1 - ease(f, end - 7, 7)) }}>
      {slots.map((k) => {
        const x = x0 + k * (SS + SG);
        const kind = k % 3 === 1 ? 'B' : k % 3 === 0 ? 'A' : 'C';
        if (kind === 'B') return <Tile key={k} x={x} y={y} size={SS} ch="B" />;
        const filled = fills[k] !== undefined && f >= fills[k] && !(unfills[k] !== undefined && f >= unfills[k]);
        const o = ease(f, seatStart + (k % 3 === 0 ? 0 : 6), 8);
        const hot = hotSlots.includes(k) && f >= hotAt;
        if (filled) return <Tile key={k} x={x} y={y} size={SS} ch={kind} style={{ borderRadius: '50%', transform: `scale(${pop(f, fills[k])})` }} />;
        return <div key={k} style={{ position: 'absolute', left: x, top: y, width: SS, height: SS, boxSizing: 'border-box', borderRadius: '50%', border: `${hot ? 7 : 5}px dashed ${hot ? AMB : LC[kind]}`, color: LC[kind], fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, background: hot ? 'rgba(245,165,36,0.15)' : 'transparent' }}>{kind}</div>;
      })}
    </div>
  );
};
const rowW = (nB: number) => nB * 3 * (SS + SG) - SG;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const end5 = lineEnd(scene, 5);
  const x1 = 960 - rowW(1) / 2;
  const x5 = 960 - rowW(5) / 2;
  const x3 = 90;
  // example fill for 5 of 10 seats in the 5-B row (slot indexes: A0 B1 C2 A3 B4 C5 ...)
  const fl = sq(scene, 2, 'five', 'more');
  const fills5: Record<number, number> = { 0: fl[0] + 2, 5: fl[0] + 8, 6: fl[0] + 14, 8: fl[0] + 20, 14: fl[0] + 26 };
  const seatsAt = sq(scene, 0, 'seats')[0];
  const tbl = wf(scene, 3, 'four bs'.replace('bs', 'b\'s'), 0, 0, 0);
  void tbl;
  const t4 = sq(scene, 3, 'four six eight twenty-eight', 'so we need at least four');
  const rowsN: [number, string, string, number | null][] = [[4, '8', '6', null], [5, '10', '5', null]];
  void rowsN;
  const tx = [1010, 1170, 1350, 1580];
  const ty = (n: number) => 224 + (n - 4) * 66;
  const cnt: Record<number, string> = { 4: '28', 5: '252', 6: '495', 7: '364', 8: '120', 9: '18', 10: '1' };
  const cs = sq(scene, 4, 'four three one twenty eighteen one'.replace('four', 'four').replace(' one twenty', ' one twenty'));
  void cs;
  const w4 = WS(scene, 4);
  const tt = (k: string, nth = 0) => scene.lines[4].from + w4.filter((w) => w[0] === k)[nth][1];
  const cStart: Record<number, number> = { 6: tt('four'), 7: tt('three'), 8: tt('twenty') - 14, 9: tt('eighteen'), 10: tt('one', 1) };
  const nStart: Record<number, number> = { 6: tt('six'), 7: tt('six') + 10, 8: tt('six') + 20, 9: tt('six') + 28, 10: tt('ten') };
  const tableIn = t4[0];
  const sumParts = ['28', '252', '495', '364', '120', '18', '1'];
  const sumS = sumParts.map((_, i) => L5 + 4 + i * 6);
  return (
    <>
      {/* L1 + L2: one B with two seats */}
      <Seats nB={1} x0={x1} y={330} bStart={wf(scene, 0, 'letter b', 1) - 10} seatStart={seatsAt - 8} end={L2 - 2}
        fills={{ 0: wf(scene, 1, 'fill') + 4, 2: wf(scene, 1, 'fill') + 12 }} unfills={{ 0: L2 - 30, 2: L2 - 30 }} />
      <Chip x={960} y={470} center start={wf(scene, 0, 'two empty')} end={L1} color={GRN} soft size={56}>2 seats per B</Chip>
      <Label x={x1 - 20} y={440} size={48} color={LC.A} start={wf(scene, 1, 'before')} end={L2 - 2}>just before</Label>
      <Label x={x1 + rowW(1) + 20} y={440} size={48} color={LC.C} start={wf(scene, 1, 'after')} end={L2 - 2}>just after</Label>
      <Win from={wf(scene, 1, 'fill') + 16} to={L2 - 2}>
        <Seats nB={2} x0={960 - rowW(2) / 2} y={620} bStart={0} seatStart={0} hotSlots={[2, 3]} hotAt={0} />
        <Label x={960} y={725} size={48} color={GREY} start={0}>between two B's: C seat, then A seat</Label>
      </Win>
      {/* L3: five B's */}
      <Seats nB={5} x0={x5} y={300} bStart={wf(scene, 2, 'with five')} seatStart={wf(scene, 2, 'ten seats')} end={L3 - 2} fills={fills5} />
      <Label x={960} y={420} size={52} color={GREY} start={wf(scene, 2, 'ten seats')} end={L3 - 2}>5 B's, 10 seats</Label>
      <Label x={960} y={540} size={64} start={wf(scene, 2, 'choose five')} end={L3 - 2} weight={900}>choose 5 of 10 =</Label>
      <Eq x={960} y={640} center start={sq(scene, 2, 'two')[0] - 4} end={L3 - 2} tex={gc(252)} size={110} />
      {/* L4: three B's, then the table */}
      <Win from={L3 - 2} to={L5}>
        <Seats nB={3} x0={x3} y={300} bStart={0} seatStart={0} hotSlots={[]} />
        <Label x={x3 + rowW(3) / 2} y={400} size={52} color={GREY} start={wf(scene, 3, 'six seats')}>6 seats</Label>
        <Label x={x3 + rowW(3) / 2} y={500} size={56} color={RED} weight={900} start={wf(scene, 3, 'seven letters')}>need 7 letters ✗</Label>
      </Win>
      <Win from={tableIn - 4}>
        {['B\'s', 'seats', 'choose', 'count'].map((h, i) => <div key={h} style={{ position: 'absolute', left: tx[i], top: 150, fontSize: 48, fontWeight: 800, color: GREY, whiteSpace: 'nowrap', opacity: ease(f, tableIn, 8) }}>{h}</div>)}
        {([[4, '8', '6', t4[0], t4[2], t4[1], t4[3]], [5, '10', '5', L3 + 2, L3 + 2, L3 + 2, L3 + 2]] as [number, string, string, number, number, number, number][]).map(([n, seats, choose, a, b, c, d]) => (
          <div key={n} style={{ position: 'absolute', left: 0, top: ty(n), fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ position: 'absolute', left: tx[0], opacity: ease(f, a, 8) }}>{n}</span>
            <span style={{ position: 'absolute', left: tx[1], opacity: ease(f, b, 8) }}>{seats}</span>
            <span style={{ position: 'absolute', left: tx[2], opacity: ease(f, c, 8) }}>{choose}</span>
            <span style={{ position: 'absolute', left: tx[3], opacity: ease(f, d, 8), color: n === 5 ? C.ink : OK }}>{cnt[n]}</span>
          </div>
        ))}
        {[6, 7, 8, 9, 10].map((n) => (
          <div key={n} style={{ position: 'absolute', left: 0, top: ty(n), fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ position: 'absolute', left: tx[0], opacity: ease(f, nStart[n], 8) }}>{n}</span>
            <span style={{ position: 'absolute', left: tx[1], fontSize: 48, color: GREY, opacity: ease(f, cStart[n], 8) }}>{2 * n}</span>
            <span style={{ position: 'absolute', left: tx[2], fontSize: 48, color: GREY, opacity: ease(f, cStart[n], 8) }}>{10 - n}</span>
            <span style={{ position: 'absolute', left: tx[3], opacity: ease(f, cStart[n], 8) }}>{cnt[n]}</span>
          </div>
        ))}
      </Win>
      {/* L6: the sum */}
      <Win from={L5 - 2}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 735, display: 'flex', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', alignItems: 'center' }}>
          {sumParts.map((p, i) => (
            <span key={i} style={{ fontSize: 64, fontWeight: 900, opacity: ease(f, sumS[i], 8), display: 'inline-flex', gap: 14 }}>
              {i > 0 && <span style={{ color: GREY }}>+</span>}{p}
            </span>
          ))}
          <span style={{ fontSize: 64, fontWeight: 900, color: OK, opacity: ease(f, wf(scene, 5, 'one thousand'), 8), transform: `scale(${0.9 + 0.1 * pop(f, wf(scene, 5, 'one thousand'))})`, display: 'inline-flex', gap: 14 }}>
            <span style={{ color: C.ink }}>=</span>1278
          </span>
        </div>
      </Win>
      <Win from={L6}>
        <Label x={100} y={190} center={false} size={52} color={VIO} weight={900} start={wf(scene, 6, 'use this')}>When to use it</Label>
        <Chip x={100} y={280} start={wf(scene, 6, 'one letter')} color={VIO} soft size={52}>One letter is the anchor</Chip>
        <Chip x={100} y={390} start={wf(scene, 6, 'for all')} color={VIO} soft size={52}>for all the others</Chip>
      </Win>
      <Chime start={end5} />
    </>
  );
};

// ---------- traps ----------
const SlotStrip: React.FC<{ n: number; filled: number; x: number; y: number; start: number; extraRed?: boolean; size?: number }> = ({ n, filled, x, y, start, extraRed, size = 86 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const red = extraRed && i === n - 1;
        const emptyRed = !extraRed && i === n - 1;
        const on = i < filled && !red && !emptyRed;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (size + 12), top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: 16, border: `5px ${on ? 'solid' : 'dashed'} ${on ? VIO : red || emptyRed ? RED : '#c3c9d8'}`, background: on ? 'rgba(123,97,255,0.18)' : red || emptyRed ? 'rgba(239,67,67,0.12)' : 'transparent', opacity: ease(f, start + i * 2, 8) }} />
        );
      })}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = [L1, L2, L3, L4, INF];
  const chipS = [sq(scene, 0, 'six')[0] - 8, L2, L3 + 4, L4];
  const vals = ['683', '595', '2745', '1024'];
  const active = f < L2 ? 0 : f < L3 ? 1 : f < L4 ? 2 : 3;
  const ruleParts = (full: boolean) => full
    ? [T`f(n)=f(n-1)+2f(n-2)`, T`+f(n-3)`]
    : [T`f(n)=f(n-1)+2f(n-2)`];
  void ruleParts;
  const drops = wf(scene, 1, 'drops');
  const tenth = wf(scene, 4, 'tenth');
  const choose = sq(scene, 4, 'every spot just two free choices'.replace('spot', 'spot'));
  void end;
  return (
    <>
      {vals.map((v, i) => (
        <Chip key={v} x={140 + i * 440} y={150} start={chipS[i]} color={RED} soft size={64}>
          <span style={{ opacity: active === i ? 1 : 0.3 }}>{v}</span>
        </Chip>
      ))}
      <Card x={60} y={260} w={1800} h={570} start={chipS[0]} />
      {/* 683 */}
      <Win from={chipS[0]} to={L2} >
        <div style={{ position: 'absolute', left: 110, top: 300, width: 300, boxSizing: 'border-box', background: '#ffe98a', borderRadius: 12, padding: '14px 22px 18px', transform: 'rotate(-3deg)', boxShadow: '0 10px 24px rgba(30,40,80,0.16)', fontWeight: 800, fontSize: 48, color: '#5a4300', opacity: ease(f, chipS[0], 8) }}>
          Lorna:<div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1.1 }}>683</div>
        </div>
        <PCard x={470} y={310} letters="B" size={90} start={wf(scene, 0, 'then', 0, -30)} />
        <PCard x={470 + pcw('B', 90) + 30} y={310} letters="AB" size={90} start={wf(scene, 0, 'then a b', 1, 0)} />
        <PCard x={470 + pcw('B', 90) + pcw('AB', 90) + 60} y={310} letters="BC" size={90} start={wf(scene, 0, 'then b c', 1, 0)} />
        <PCard x={470 + pcw('B', 90) + pcw('AB', 90) * 2 + 90} y={310} letters="ABC" size={90} start={wf(scene, 1, 'a b c', 0, -4)} color={RED} tag="missing" />
        <Label x={110} y={540} center={false} size={52} color={GREY} start={wf(scene, 1, 'her rule', 0, -4)}>Lorna's rule</Label>
        <Eq x={560} y={530} start={wf(scene, 1, 'her rule', 0, -4)} tex={T`f(n-1)+2f(n-2)`} size={64} />
        <Label x={110} y={690} center={false} size={52} color={GREY} start={wf(scene, 1, 'her rule', 0, -4)}>Full rule</Label>
        <Eq x={560} y={680} start={wf(scene, 1, 'her rule', 0, -4)} tex={T`f(n-1)+2f(n-2)`} size={64} />
        <Eq x={1310} y={680} start={drops} tex={rc(T`+f(n-3)`)} size={64} />
        <div style={{ position: 'absolute', left: 1290, top: 668, width: 390, height: 104, boxSizing: 'border-box', borderRadius: 52, border: `6px solid ${RED}`, opacity: ease(f, drops + 8, 8) }} />
      </Win>
      <Win from={L2}>
        <Win from={L2} to={L3}>
          <Eq x={960} y={300} center start={wf(scene, 2, 'nine letters', 0, 0)} tex={T`f(9)=595`} size={90} />
          <SlotStrip n={10} filled={9} x={960 - 5 * 98 + 6} y={470} start={wf(scene, 2, 'stop', 0, -6)} />
          <Label x={960} y={600} size={56} color={RED} weight={900} start={wf(scene, 2, 'early')}>one step early</Label>
          <Label x={960} y={680} size={52} color={GREY} start={wf(scene, 2, 'nine letters')}>9 letters filled</Label>
        </Win>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={300} center start={wf(scene, 3, 'eleven')} tex={T`f(11)=2745`} size={90} />
        <SlotStrip n={11} filled={10} x={960 - 5.5 * 98 + 6} y={470} start={wf(scene, 3, 'eleven')} extraRed />
        <Label x={960} y={600} size={56} color={RED} weight={900} start={wf(scene, 3, 'too far')}>one step too far</Label>
      </Win>
      <Win from={L4}>
        <Eq x={960} y={290} center start={tenth - 6} tex={T`2^{10}=1024`} size={90} />
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 960 - 5 * 160 + 6 + i * 160, top: 460, width: 148, height: 100, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${VIO}`, color: VIO, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, choose[1] - 16 + i * 4, 8) }}>2?</div>
        ))}
        <Label x={960} y={600} size={52} color={RED} weight={900} start={choose[3] - 8}>2 choices at every spot?</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A word of <Tex tex="8" size={sz} /> letters uses only the letters <LL c="A" />, <LL c="B" /> and <LL c="C" />.{' '}
      {mk(m1, <>Every <LL c="A" /> must be immediately followed by a <LL c="B" /></>)}, and {mk(m2, <>every <LL c="C" /> must be immediately followed by an <LL c="A" /></>)}. How many such words are there?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
    <VCard y={280} w={1800} sz={58} m1={wf(scene, 0, 'every a')} m2={wf(scene, 1, 'every c')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={250} w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const pc = sq(scene, 0, 'b a b c a b', 'pieces are');
  const HV: [number, number][] = [[0, 1], [1, 1], [2, 2], [3, 4], [4, 7], [5, 13], [6, 24], [7, 44], [8, 81]];
  const ws2 = sq(scene, 2, 'one one two four seven thirteen twenty-four');
  const hs: Record<number, number> = { 0: ws2[0], 1: ws2[1], 2: ws2[2], 3: ws2[3], 4: ws2[4], 5: ws2[5], 6: ws2[6], 7: wf(scene, 3, 'forty-four'.replace('-', '-')) , 8: wf(scene, 3, 'eight letters') };
  const forty = sq(scene, 3, 'forty-four')[0];
  hs[7] = forty;
  const cardX = [380, 740, 1130];
  const lenS = sq(scene, 1, 'one two three', 'length');
  return (
    <>
      <Win to={L2}>
        {([['C', 560, wf(scene, 0, 'each c')], ['A', 800, wf(scene, 0, 'needs an', 1)], ['B', 1040, wf(scene, 0, 'needs a b', 2)]] as [string, number, number][]).map(([c, x, st]) => (
          <Tile key={c} x={x} y={170} size={100} ch={c} style={{ opacity: ease(f, st, 8) }} />
        ))}
        <Arrow x1={670} y1={220} x2={790} y2={220} color={LC.C} start={wf(scene, 0, 'needs an')} w={9} />
        <Arrow x1={910} y1={220} x2={1030} y2={220} color={LC.A} start={wf(scene, 0, 'needs a b', 0, 0)} w={9} />
        <PCard x={cardX[0]} y={400} letters="B" size={110} start={pc[0] - 20} />
        <PCard x={cardX[1]} y={400} letters="AB" size={110} start={wf(scene, 0, 'then a b')} />
        <PCard x={cardX[2]} y={400} letters="CAB" size={110} start={wf(scene, 0, 'then c a b')} />
        {[1, 2, 3].map((n, i) => (
          <Chip key={n} x={cardX[i] + pcw(['B', 'AB', 'CAB'][i], 110) / 2} y={580} center start={lenS[i]} color={GRN} soft size={56}>{n}</Chip>
        ))}
        <Eq x={960} y={700} center start={wf(scene, 1, 'each count')} tex={T`h(n)=h(n-1)+h(n-2)+h(n-3)`} size={64} />
      </Win>
      <Win from={L2 - 4}>
        {HV.map(([n, v]) => {
          const s = hs[n];
          if (s === undefined || f < s) return null;
          const col = n < 5 ? 0 : 1;
          const row = n < 5 ? n : n - 5;
          const isLast = n === 8;
          return (
            <div key={n} style={{ position: 'absolute', left: 150 + col * 470, top: 160 + row * 96, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
              {isLast ? null : <Tex tex={`h(${n})=${v}`} size={64} />}
            </div>
          );
        })}
        <Mini x={1250} y={250} word="BB" size={90} start={sq(scene, 2, 'b b')[0] - 4} end={L3} />
        <Mini x={1250} y={380} word="AB" size={90} start={sq(scene, 2, 'a b', 'or')[0] - 4} end={L3} />
        {f >= hs[8] && (
          <div style={{ position: 'absolute', left: 620, top: 160 + 3 * 96, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, hs[8], 8) }}>
            <Tex tex={T`h(8)=`} size={64} />
            {f < L4 ? <div style={{ width: 170, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${GREY}` }} /> : <span style={{ transform: `scale(${pop(f, L4)})`, display: 'inline-block' }}><Tex tex={gc(81)} size={92} /></span>}
          </div>
        )}
        <Confetti x={1450} y={560} start={end} seed={7} />
        <Badge x={1450} y={560} value="81" start={end} />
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
      <Label x={960} y={260} start={wf(scene, 0, 'the big idea')} end={L2} size={74} weight={900}>Letters stuck to a neighbor?</Label>
      <Chip x={960} y={420} center start={wf(scene, 0, 'count pieces')} end={L2} color={GRN} size={74}>Count pieces, not letters.</Chip>
      <Chip x={960} y={220} center start={wf(scene, 1, 'find')} end={L3 + 400} color={VIO} soft size={60}>1. Find the pieces</Chip>
      <Chip x={960} y={360} center start={wf(scene, 1, 'sort')} end={L3 + 400} color={VIO} soft size={60}>2. Sort by the first piece</Chip>
      <Chip x={960} y={500} center start={wf(scene, 1, 'and let')} end={L3 + 400} color={GRN} size={60}>3. Build up from small counts</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Until next puzzle time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-teams': Teams,
  'sol1-rule': Rule,
  'sol1-start': Start,
  'sol1-run': Run,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the tile word with its arrows. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Is', <span key="u" style={{ color: RED }}>683</span>, 'Right?']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <WordT word="BABBC" cx={330} y={110} size={108} start={-20} arcs={[
        { a: 1, b: 2, color: LC.A, start: -20 }, { a: 3, b: 4, color: LC.C, start: -20, below: true },
      ]} />
      <WordT word="BBABB" cx={330} y={380} size={108} start={-20} arcs={[{ a: 2, b: 3, color: LC.A, start: -20 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
