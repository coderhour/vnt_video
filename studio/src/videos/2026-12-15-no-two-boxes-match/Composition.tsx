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

export const SLUG = '2026-12-15-no-two-boxes-match';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const EDGE: Record<string, string> = { [C.primary]: '#079a65', [C.violet]: '#5b43dd', [C.amber]: '#c97f00', [C.blue]: '#2a66cc', [C.red]: '#c42a2a', '#c5cad6': '#9aa3b8' };

type Words = Record<string, [string, number][]>;
const tk = (s: string) => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const CACHE: Record<string, [string, number][]> = {};
/** Word timings of line i, hyphenated words split ("forty-four" -> forty, four). */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!CACHE[key]) CACHE[key] = ((WORDS as unknown as Words)[key]).flatMap(([w, f]) => tk(w).map((t) => [t, f] as [string, number]));
  return CACHE[key];
};
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tk(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tk(after);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tk(words).map((w) => {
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
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.82, fontWeight: 800, color: C.ink }}>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- balls and boxes ----------
const Ball: React.FC<{ x: number; y: number; r?: number; color?: string; o?: number; sc?: number }> = ({ x, y, r = 18, color = GRN, o = 1, sc = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: color, border: `${Math.max(2, r / 6)}px solid ${EDGE[color] ?? color}`, opacity: o, transform: `scale(${sc})` }} />
);

type BoxesProps = { n?: number; cx: number; top: number; scale?: number; bw?: number; bh?: number; gap?: number; counts?: number[]; labels?: number; red?: number[]; o?: number; start?: number; end?: number };
const boxLeft = (i: number, cx: number, n: number, bw: number, gap: number) => cx - (n * bw + (n - 1) * gap) / 2 + i * (bw + gap);
/** Open-top boxes in a row with their balls (4 per row, 40 px pitch) and optional "Box k" labels (48 px when scale is 1). */
const Boxes: React.FC<BoxesProps> = ({ n = 4, cx, top, scale = 1, bw = 180, bh = 300, gap = 60, counts = [], labels = 0, red = [], o = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const Wd = n * bw + (n - 1) * gap;
  const cols = Math.max(1, Math.floor((bw - 12) / 40));
  const x0 = (bw - cols * 40) / 2 + 20;
  return (
    <div style={{ position: 'absolute', left: cx - Wd / 2, top, width: Wd, height: bh + 70, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: o * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: i * (bw + gap), top: 0, width: bw, height: bh, boxSizing: 'border-box', border: `8px solid ${red.includes(i) ? RED : MET}`, borderTop: 'none', borderRadius: '0 0 20px 20px', background: 'rgba(255,255,255,0.7)' }} />
          {Array.from({ length: counts[i] ?? 0 }, (_, k) => (
            <Ball key={k} x={i * (bw + gap) + x0 + (k % cols) * 40} y={bh - 32 - Math.floor(k / cols) * 40} />
          ))}
          {labels > 0 && <div style={{ position: 'absolute', left: i * (bw + gap), top: bh + 8, width: bw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink, opacity: labels }}>Box {i + 1}</div>}
        </div>
      ))}
    </div>
  );
};

/** Dots-only picture of a split: one column of dots per part, bottom-left at (x, y). */
const DotPic: React.FC<{ x: number; y: number; cols: number[]; start: number; color?: string; end?: number }> = ({ x, y, cols, start, color = GRN, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = 22, G = 8, R = 9;
  const mh = Math.max(...cols);
  const w = cols.length * P + (cols.length - 1) * G;
  return (
    <div style={{ position: 'absolute', left: x, top: y - mh * P - 6, width: w, height: mh * P + 6, transformOrigin: '50% 100%', transform: `scale(${Math.min(1.05, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {cols.map((h, c) =>
        Array.from({ length: h }, (_, r) => (
          <div key={`${c}-${r}`} style={{ position: 'absolute', left: c * (P + G) + (P - 2 * R) / 2, top: (mh - 1 - r) * P + 2, width: 2 * R, height: 2 * R, borderRadius: '50%', background: color, border: `2px solid ${EDGE[color] ?? color}`, boxSizing: 'border-box' }} />
        )),
      )}
      <div style={{ position: 'absolute', left: -4, top: mh * P + 2, width: w + 8, height: 4, borderRadius: 2, background: '#c5cad6' }} />
    </div>
  );
};

const Count: React.FC<{ x: number; y: number; v: string | number; start: number; end?: number; color?: string }> = ({ x, y, v, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 40, top: y, width: 80, height: 80, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{v}</div>
  );
};

/** A pill holding a list of counts ("1, 2, 12"). `hot` = [start, end] frames with an amber ring while it is read out. */
const SetChip: React.FC<{ x: number; y: number; start: number; text: string; color?: string; hot?: [number, number]; end?: number }> = ({ x, y, start, text, color = GRN, hot, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = hot && f >= hot[0] && f < hot[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transformOrigin: '0 50%', transform: `translateX(${(1 - ease(f, start, 10)) * 40}px) scale(${h ? 1.06 : 1})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${h ? AMB : color}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In how many ways can {mk(m1, '15 identical balls')} be put into {mk(m2, '4 different boxes')} so that {mk(m3, 'no two boxes hold the same number of balls')}? {mk(m4, '(A box may be empty.)')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, '10 identical balls')}, {mk(m2, '3 different boxes')}. {mk(m3, 'No two boxes hold the same number')}; a box may be empty. How many ways?
    </div>
  );
};
const CH: [string, string][] = [['A', '18'], ['B', '144'], ['C', '288'], ['D', '432'], ['E', '816']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {l} {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const IB = { n: 4, cx: 960, top: 380, bw: 180, bh: 300, gap: 60 };
const HEAP: [number, number][] = [[200, 330], [240, 330], [280, 330], [320, 330], [220, 294], [260, 294], [300, 294], [240, 258], [280, 258], [260, 222]];
const FLY = [7, 8, 4, 6]; // heap balls that go to boxes 1..4
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drops = sq(scene, 0, 'one ball in every box');
  const trap = wf(scene, 0, 'trap');
  const st = [drops[0], drops[0] + 12, drops[0] + 24, drops[0] + 36];
  const bx = (i: number) => boxLeft(i, IB.cx, 4, IB.bw, IB.gap) + 30;
  return (
    <>
      <Boxes {...IB} labels={1} />
      {HEAP.map(([x, y], k) => {
        const j = FLY.indexOf(k);
        if (j < 0) return <Ball key={k} x={x} y={y} />;
        const t = ease(f, st[j], 18);
        const tx = bx(j), ty = IB.top + IB.bh - 32;
        return <Ball key={k} x={lerp(x, tx, t)} y={lerp(y, ty, t) - 150 * Math.sin(Math.PI * t)} />;
      })}
      <Chip x={270} y={105} center start={4} color={AMB} soft size={52}>Fiona</Chip>
      <div style={{ position: 'absolute', left: 960, top: 470, transform: `translateX(-50%) rotate(-8deg) scale(${Math.min(1.1, pop(f, trap))})`, opacity: f >= trap ? 1 : 0, whiteSpace: 'nowrap', border: `12px solid ${RED}`, color: RED, background: 'rgba(255,255,255,0.88)', borderRadius: 28, padding: '0 44px', fontSize: 150, fontWeight: 900 }}>Trap!</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const ps = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'forty four', 0, -8), wf(scene, 3, 'eighty eight', 0, -8), wf(scene, 4, 'thirty two', 0, -8), wf(scene, 4, 'sixteen', 0, -8)];
  return (
    <>
      <Boxes {...IB} top={380 - 250 * k} scale={1 - 0.5 * k} labels={1 - k} />
      <QCard y={300} w={1800} sz={52} m1={wf(scene, 1, 'fifteen')} m2={wf(scene, 1, 'four different')} m3={wf(scene, 2, 'no two')} m4={wf(scene, 2, 'box may be empty', 0, -6)} />
      <ChoiceRow x={120} y={700} size={56} pulses={ps} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zero = wf(scene, 1, 'zero');
  const bw = 140, gap = 40;
  const tagAt = [wf(scene, 0, 'how many'), wf(scene, 0, 'how many', 0, 6), wf(scene, 0, 'how many', 0, 12), wf(scene, 0, 'how many', 0, 18)];
  return (
    <>
      <QCard y={140} w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      <Boxes n={4} cx={400} top={610} bw={bw} bh={170} gap={gap} start={4} />
      {[0, 1, 2, 3].map((i) => {
        const z = i === 0 && f >= zero;
        return (
          <div key={i} style={{ position: 'absolute', left: boxLeft(i, 400, 4, bw, gap) + 10, top: 520, width: bw - 20, height: 70, boxSizing: 'border-box', borderRadius: 16, background: z ? '#e3e6ee' : '#fff', border: `5px solid ${z ? MET : VIO}`, color: z ? C.ink : VIO, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tagAt[i], 8), transform: `scale(${Math.min(1, pop(f, tagAt[i]))})` }}>{z ? '0' : '?'}</div>
        );
      })}
      <Label x={900} y={490} center={false} size={52} weight={900} color={GRN} start={wf(scene, 0, 'only')}>What we know</Label>
      <Label x={900} y={560} center={false} w={950} size={48} start={wf(scene, 0, 'only')} end={at(scene, 1)}>Balls look alike, so only the COUNT in each box matters.</Label>
      <Label x={900} y={560} center={false} w={950} size={48} start={at(scene, 1)}>
        <span><span style={{ color: VIO }}>4</span> counts, all different.</span>
      </Label>
      <Chip x={900} y={690} start={zero} color={GRN} soft size={52}>0 is allowed</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <Boxes n={4} cx={420} top={620} bw={140} bh={170} gap={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list the counts ----------
const COLX = [880, 1135, 1390, 1645];
const ROWY = (r: number) => 330 + r * 80;
const mids = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(lerp(a, b, k / (n - 1))));
const Col: React.FC<{ c: number; sets: string[]; times: number[]; color: string; head: number; hotEnds?: number }> = ({ c, sets, times, color, head }) => (
  <>
    <Label x={COLX[c]} y={250} center={false} size={48} weight={900} color={color} start={head}>Start {c + 1}</Label>
    {sets.map((s, r) => (
      <SetChip key={r} x={COLX[c]} y={ROWY(r)} start={times[r]} text={s} color={color} hot={r === 0 || r === sets.length - 1 ? [times[r], times[r] + 26] : undefined} />
    ))}
  </>
);
const Sol1Empty: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const first = wf(scene, 2, 'twelve'), last = wf(scene, 2, 'eight');
  const t1 = mids(first, last, 5);
  const c2a = wf(scene, 3, 'ten'), c2b = wf(scene, 3, 'seven');
  const t2 = mids(c2a, c2b, 4);
  const five = sq(scene, 5, 'five plus four plus two plus one twelve sets', 'too big');
  const rd = sq(scene, 5, 'five six seven eighteen');
  const rc2 = (x: string) => T`\textcolor{#21c45d}{${x}}`;
  return (
    <>
      {/* L1 */}
      <Eq x={60} y={270} start={wf(scene, 0, 'four counts', 0, -10)} end={wf(scene, 1, 'empty')} tex={T`\square < \square < \square < \square`} size={64} />
      <Label x={60} y={380} center={false} size={48} color={VIO} start={wf(scene, 0, 'four counts')} end={L2}>4 counts, small to big</Label>
      {/* L2 */}
      <Label x={60} y={150} center={false} size={56} weight={900} color={GRN} start={wf(scene, 1, 'case')}>Case 1: a box is empty</Label>
      <Eq x={60} y={270} start={wf(scene, 1, 'empty')} tex={T`${T`\textcolor{#8a91a0}{0}`} < \square < \square < \square`} size={64} />
      <EqSplit x={60} y={380} size={64} parts={[[T`\square + \square + \square =`, wf(scene, 1, 'other three')], [T`15`, wf(scene, 1, 'fifteen')]]} lastColor={GRN} />
      {/* L3-L5 lists */}
      <Col c={0} sets={['1, 2, 12', '1, 3, 11', '1, 4, 10', '1, 5, 9', '1, 6, 8']} times={t1} color={GRN} head={wf(scene, 2, 'start')} />
      <Chip x={COLX[0] + 100} y={760} center start={wf(scene, 2, 'five')} color={GRN} soft>5 sets</Chip>
      <Col c={1} sets={['2, 3, 10', '2, 4, 9', '2, 5, 8', '2, 6, 7']} times={t2} color={VIO} head={wf(scene, 3, 'start')} />
      <Chip x={COLX[1] + 100} y={760} center start={wf(scene, 3, 'four')} color={VIO} soft>4 sets</Chip>
      <Col c={2} sets={['3, 4, 8', '3, 5, 7']} times={[wf(scene, 4, 'eight'), wf(scene, 4, 'seven')]} color={AMB} head={wf(scene, 4, 'start')} />
      <Col c={3} sets={['4, 5, 6']} times={[wf(scene, 4, 'six')]} color={BLU} head={wf(scene, 4, 'then')} />
      {/* L6 */}
      <Card x={60} y={470} w={780} h={210} start={rd[0]} />
      <EqSplit x={100} y={500} size={60} parts={[[T`5 + 6 + 7 =`, rd[0]], [rc('18'), rd[3]]]} />
      <Label x={100} y={600} center={false} size={48} color={RED} start={wf(scene, 5, 'too big')}>over 15, too big</Label>
      <Card x={40} y={705} w={760} h={100} start={five[0]} color={GRN} />
      <Chip x={COLX[2] + 100} y={760} center start={wf(scene, 5, 'two')} color={AMB} soft>2 sets</Chip>
      <Chip x={COLX[3] + 100} y={760} center start={five[6]} color={BLU} soft>1 set</Chip>
      <EqSplit x={60} y={720} size={60} parts={[[T`5`, five[0]], [T`{}+ 4`, five[2]], [T`{}+ 2`, five[4]], [T`{}+ 1`, five[6]], [T`=`, five[7]], [rc2('12'), five[7]], [W('sets'), five[8]]]} lastColor={GRN} />
    </>
  );
};

const Sol1Full: SceneComponent = ({ scene }) => {
  const a = sq(scene, 1, 'nine eight seven');
  const b = sq(scene, 2, 'seven six six');
  const e = sq(scene, 3, 'twelve plus six eighteen sets', 'six sets');
  const six = wf(scene, 3, 'six sets');
  const XA = 880, XB = 1280;
  const rows = [300, 385, 470];
  return (
    <>
      <Label x={60} y={150} center={false} size={56} weight={900} color={VIO} start={wf(scene, 0, 'case')}>Case 2: no box is empty</Label>
      <Eq x={60} y={270} start={wf(scene, 0, 'at least one')} tex={T`1 \le`} size={64} />
      <Eq x={190} y={270} start={wf(scene, 0, 'four different', 0, -6)} tex={T`\square < \square < \square < \square`} size={64} />
      <Label x={60} y={380} center={false} size={48} color={VIO} start={wf(scene, 0, 'four different')}>4 different counts</Label>
      {['1, 2, 3, 9', '1, 2, 4, 8', '1, 2, 5, 7'].map((t, i) => <SetChip key={t} x={XA} y={rows[i]} start={a[i]} text={t} color={VIO} />)}
      {['1, 3, 4, 7', '1, 3, 5, 6', '2, 3, 4, 6'].map((t, i) => <SetChip key={t} x={XB} y={rows[i]} start={b[i]} text={t} color={VIO} />)}
      <Chip x={1100} y={600} center start={six} color={VIO} soft>6 sets</Chip>
      <EqSplit x={60} y={520} size={64} parts={[[T`12`, e[0]], [T`+`, e[1]], [T`6`, e[2]], [T`= 18`, e[3]], [W('sets'), e[4]]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the boxes are different ----------
const TAGV = [1, 3, 5, 6];
const TAGC: Record<number, string> = { 1: GRN, 3: VIO, 5: AMB, 6: BLU };
const ORD = [[1, 3, 5, 6], [3, 6, 1, 5], [6, 5, 3, 1]];
const SB = { n: 4, cx: 520, top: 300, bw: 160, bh: 250, gap: 40 };
const Sol1Boxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'different'), t2 = wf(scene, 0, 'many');
  const e1 = ease(f, t1, 22), e2 = ease(f, t2, 22);
  const sl = (i: number) => boxLeft(i, SB.cx, 4, SB.bw, SB.gap) + SB.bw / 2;
  const end = lineEnd(scene, 4);
  const cs = [wf(scene, 1, 'four'), wf(scene, 1, 'three'), wf(scene, 1, 'two'), wf(scene, 1, 'one')];
  const lab = ['4 choices', '3', '2', '1'];
  const q = sq(scene, 2, 'four three two one twenty four');
  return (
    <>
      <Boxes {...SB} labels={1} />
      {TAGV.map((v, j) => {
        const s0 = ORD[0].indexOf(v), s1 = ORD[1].indexOf(v), s2 = ORD[2].indexOf(v);
        const pos = s0 + (s1 - s0) * e1 + (s2 - s1) * e2;
        const lift = (j % 2 ? 1 : -1) * 36 * (Math.sin(Math.PI * e1) + Math.sin(Math.PI * e2));
        const x = lerp(sl(0), sl(3), pos / 3);
        return (
          <div key={v} style={{ position: 'absolute', left: x - 50, top: 190 + lift, width: 100, height: 80, borderRadius: 22, background: TAGC[v], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.18)', opacity: ease(f, 0, 8) }}>{v}</div>
        );
      })}
      {lab.map((t, i) => <Label key={i} x={sl(i)} y={650} size={52} weight={900} color={GRN} start={cs[i]}>{t}</Label>)}
      <EqSplit x={1010} y={280} size={64} parts={[[T`4`, q[0]], [T`{}\times 3`, q[1]], [T`{}\times 2`, q[2]], [T`{}\times 1`, q[3]], [T`= 24`, q[4]]]} lastColor={GRN} />
      <EqSplit x={1010} y={420} size={64} parts={[[T`18 \text{ sets}`, wf(scene, 3, 'eighteen')], [T`\times 24 \text{ orders}`, wf(scene, 3, 'twenty four')]]} />
      <Eq x={1010} y={540} start={wf(scene, 4, 'four hundred')} tex={T`= \textcolor{#21c45d}{432}`} size={120} />
      <ChoiceRow x={120} y={760} size={56} start={at(scene, 4)} greenAt={end} />
      <Confetti x={1450} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the staircase ----------
const SC = [600, 900, 1200, 1500]; // column centres
const BASE = 720;
const PIT = 46;
const SetCols: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = [1, 3, 5, 6];
  const ST = [0, 1, 2, 3];
  const colAt = sq(scene, 0, 'columns');
  const cStart = colAt[0] - 24;
  const stairAt = wf(scene, 1, 'staircase');
  const away = wf(scene, 1, 'take', 0, 0);
  const nine = wf(scene, 2, 'nine');
  const z = sq(scene, 1, 'zero one two three six', 'staircase');
  const tall = wf(scene, 0, 'taller');
  const drop = ease(f, away + 18, 18);
  const L3 = at(scene, 2);
  return (
    <>
      {H.map((h, c) =>
        Array.from({ length: h }, (_, r) => {
          const stair = r < ST[c];
          const s = cStart + c * 14 + r * 2;
          const fly = stair ? ease(f, away + c * 3, 26) : 0;
          const shift = stair ? 0 : ST[c] * PIT * drop;
          const violet = stair && f >= stairAt + c * 4;
          return <Ball key={`${c}-${r}`} r={21} x={SC[c] + 90 * fly} y={BASE - r * PIT + shift - 330 * fly} color={violet ? VIO : GRN} o={ease(f, s, 6) * (1 - fly)} sc={Math.min(1, pop(f, s))} />;
        }),
      )}
      <div style={{ position: 'absolute', left: SC[0] - 100, top: BASE + 26, width: SC[3] - SC[0] + 200, height: 6, borderRadius: 3, background: '#c5cad6' }} />
      {[0, 1, 2].map((i) => (
        <Label key={i} x={(SC[i] + SC[i + 1]) / 2} y={330} size={48} weight={900} color={VIO} start={tall + i * 12} end={stairAt}>+1 or more</Label>
      ))}
      <EqSplit x={960} y={210} center size={64} end={L3} parts={[[T`0`, z[0]], [T`{}+ 1`, z[1]], [T`{}+ 2`, z[2]], [T`{}+ 3`, z[3]], [T`= 6`, z[4]]]} color={VIO} lastColor={VIO} />
      <Label x={960} y={210} size={56} weight={900} color={GRN} start={nine}>9 balls, never shorter</Label>
      <Label x={960} y={500} size={48} weight={700} color={C.muted} start={wf(scene, 3, 'empty')}>columns can be empty</Label>
      <Label x={960} y={770} size={48} weight={800} color={C.ink} start={wf(scene, 3, 'split')}>split 9 into at most 4 parts, order doesn't matter</Label>
    </>
  );
};

const G3: number[][] = [[7, 1, 1], [6, 2, 1], [5, 3, 1], [5, 2, 2], [4, 4, 1], [4, 3, 2], [3, 3, 3]];
const G4: number[][] = [[6, 1, 1, 1], [5, 2, 1, 1], [4, 3, 1, 1], [4, 2, 2, 1], [3, 3, 2, 1], [3, 2, 2, 2]];
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const two = sq(scene, 0, 'eight seven six five', 'two parts');
  const nineAt = wf(scene, 0, 'just nine');
  const s7 = wf(scene, 1, 'seven');
  const s6 = wf(scene, 1, 'six');
  const c3 = sq(scene, 2, 'one four seven six eighteen');
  const m = sq(scene, 2, 'times twenty four four hundred thirty two', 'eighteen again');
  const fifty = wf(scene, 3, 'fifty');
  return (
    <>
    <Win from={0} to={L4}>
      <Label x={90} y={170} center={false} size={48} weight={900} color={GRN} start={wf(scene, 0, 'one part')}>1 part</Label>
      <Label x={330} y={170} center={false} size={48} weight={900} color={GRN} start={wf(scene, 0, 'two parts')}>2 parts</Label>
      <Label x={640} y={170} center={false} size={48} weight={900} color={GRN} start={wf(scene, 1, 'three parts')}>3 parts</Label>
      <Label x={1230} y={170} center={false} size={48} weight={900} color={GRN} start={wf(scene, 1, 'four parts')}>4 parts</Label>
      <DotPic x={100} y={470} cols={[9]} start={nineAt} />
      {['8 + 1', '7 + 2', '6 + 3', '5 + 4'].map((t, k) => <Eq key={t} x={330} y={250 + k * 85} start={two[k]} tex={t.replace(/\+/g, '+')} size={60} />)}
      {G3.map((cols, k) => <DotPic key={k} x={640 + (k % 4) * 120} y={430 + 180 * Math.floor(k / 4)} cols={cols} start={wf(scene, 1, 'three parts') + k * 4} />)}
      {G4.map((cols, k) => <DotPic key={k} x={1230 + (k % 3) * 150} y={430 + 180 * Math.floor(k / 3)} cols={cols} start={wf(scene, 1, 'four parts') + k * 3} />)}
      <Count x={880} y={625} v={7} start={s7} />
      <Count x={1455} y={625} v={6} start={s6} />
      <Count x={140} y={625} v={1} start={c3[0]} />
      <Count x={420} y={625} v={4} start={c3[1]} />
      <Chip x={1230} y={740} start={wf(scene, 1, 'match')} end={L3} color={VIO} soft size={48}>6 sets, no empty box</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f < L3 && <line x1={1455} y1={712} x2={1455} y2={712 + 28 * ease(f, wf(scene, 1, 'match'), 10)} stroke={VIO} strokeWidth={6} />}
      </svg>
      <EqSplit x={90} y={745} size={64} parts={[[T`1`, c3[0]], [T`{}+ 4`, c3[1]], [T`{}+ 7`, c3[2]], [T`{}+ 6`, c3[3]], [T`= 18`, c3[4]]]} lastColor={GRN} />
      <EqSplit x={1000} y={745} size={64} parts={[[T`18 \times`, m[0]], [T`24`, m[1]], [T`= 432`, m[3]]]} lastColor={GRN} />
    </Win>
      <Chip x={960} y={300} center start={wf(scene, 3, 'long')} color={VIO} soft size={72}>Long list? → staircase</Chip>
      <Chip x={960} y={480} center start={fifty} color={GRN} size={72}>50 balls</Chip>
    </>
  );
};

// ---------- traps ----------
const Squares: React.FC<{ x: number; y: number; start: number; fadeAt?: number; fadeFirst?: boolean; end?: number }> = ({ x, y, start, fadeAt = INF, fadeFirst = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {Array.from({ length: 18 }, (_, i) => {
        const empty = i < 12; // the 12 sets with an empty box come first
        const dim = (fadeFirst ? empty : !empty) ? ease(f, fadeAt, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 48, top: y, width: 40, height: 40, borderRadius: 10, boxSizing: 'border-box', background: empty ? AMB : GRN, opacity: ease(f, start + i, 6) * (1 - 0.8 * dim) * (1 - ease(f, end - 7, 7)) }} />
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4);
  const hdr = (v: string, s: number, e: number) => (
    <Chip x={150} y={190} start={s} end={e} color={RED} size={60}>{v}</Chip>
  );
  const ball = wf(scene, 5, 'fifteen');
  const div = wf(scene, 5, 'dividers');
  const counts = [4, 4, 2, 5];
  const items: { type: 'b' | 'd'; k: number }[] = [];
  counts.forEach((c, g) => {
    for (let i = 0; i < c; i++) items.push({ type: 'b', k: items.length });
    if (g < 3) items.push({ type: 'd', k: items.length });
  });
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A 18', wf(scene, 0, 'eighteen'), L1)}
      {hdr('B 144', wf(scene, 1, 'one hundred'), L3)}
      {hdr('C 288', wf(scene, 3, 'two hundred'), L4)}
      {hdr('E 816', wf(scene, 4, 'eight hundred'), INF)}
      {/* A */}
      <EqSplit x={150} y={330} end={L1} parts={[[T`18 \text{ sets}`, wf(scene, 0, 'counts')]]} />
      <Eq x={640} y={330} start={wf(scene, 0, 'forgets')} end={L1} tex={T`\times 24`} size={64} color="#b8bdc9" />
      <Label x={150} y={470} center={false} size={52} color={RED} start={wf(scene, 0, 'different')} end={L1}>forgot: the boxes are different</Label>
      {/* B */}
      <Label x={150} y={320} center={false} size={52} color={RED} start={wf(scene, 1, "fiona's")} end={at(scene, 2)}>Fiona's first move</Label>
      <Boxes n={4} cx={520} top={420} bw={140} bh={170} gap={40} counts={[1, 1, 1, 1]} start={wf(scene, 1, 'one ball')} end={at(scene, 2)} />
      <Squares x={150} y={330} start={wf(scene, 2, 'throws')} fadeAt={wf(scene, 2, 'empty')} end={L3} />
      <EqSplit x={150} y={450} size={64} end={L3} parts={[[T`6 \text{ sets}`, wf(scene, 2, 'six')], [T`\times 24`, wf(scene, 2, 'twenty four')], [T`= 144`, wf(scene, 2, 'twenty four', 0, 14)]]} />
      {/* C */}
      <Squares x={150} y={330} start={wf(scene, 3, 'kept')} fadeFirst={false} fadeAt={wf(scene, 3, 'kept', 0, 20)} end={L4} />
      <EqSplit x={150} y={450} size={64} end={L4} parts={[[T`12 \text{ sets}`, wf(scene, 3, 'twelve')], [T`\times 24 = 288`, wf(scene, 3, 'twelve', 0, 16)]]} />
      <Label x={150} y={570} center={false} size={52} color={RED} start={wf(scene, 3, 'kept')} end={L4}>if you kept only the empty-box sets</Label>
      {/* E */}
      <Label x={150} y={320} center={false} size={56} color={RED} start={wf(scene, 4, 'ignores')}>ignores the all different rule</Label>
      {items.map((it, i) =>
        it.type === 'b' ? (
          <Ball key={i} r={20} x={170 + i * 62} y={540} o={ease(f, ball + i * 3, 6)} sc={Math.min(1, pop(f, ball + i * 3))} />
        ) : (
          <div key={i} style={{ position: 'absolute', left: 170 + i * 62 - 7, top: 500, width: 14, height: 80, borderRadius: 7, background: AMB, opacity: ease(f, div + (it.k % 3) * 8, 8) }} />
        ),
      )}
      <EqSplit x={150} y={640} size={80} parts={[[T`\binom{18}{3}`, wf(scene, 5, 'eighteen')], [T`= 816`, wf(scene, 5, 'choose three', 1)]]} />
    </>
  );
};

// ---------- variant ----------
const VB = { n: 3, cx: 960, top: 470, bw: 180, bh: 220, gap: 60 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={160} w={1800} sz={52} m1={wf(scene, 0, 'ten')} m2={wf(scene, 0, 'three different')} m3={wf(scene, 1, 'no two')} />
    <Boxes {...VB} labels={1} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} />
    <Boxes n={3} cx={420} top={540} bw={150} bh={190} gap={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const H = [1, 3, 6], ST = [0, 1, 2], CX = [250, 450, 650], BS = 720, P = 44;
  const stairAt = wf(scene, 0, 'staircase');
  const away = wf(scene, 0, 'take');
  const drop = ease(f, away + 18, 18);
  const z = sq(scene, 0, 'zero one two', 'staircase');
  const one = [wf(scene, 1, 'one way'), wf(scene, 1, 'three ways'), wf(scene, 1, 'four ways')];
  const t1 = wf(scene, 1, 'one part'), t2 = wf(scene, 1, 'two parts'), t3 = wf(scene, 1, 'three parts');
  const o = sq(scene, 2, 'three two one six');
  const G2 = [[6, 1], [5, 2], [4, 3]], G3b = [[5, 1, 1], [4, 2, 1], [3, 3, 1], [3, 2, 2]];
  return (
    <>
      <Win from={0} to={L2}>
        {H.map((h, c) =>
          Array.from({ length: h }, (_, r) => {
            const stair = r < ST[c];
            const fly = stair ? ease(f, away + c * 3, 26) : 0;
            const shift = stair ? 0 : ST[c] * P * drop;
            const violet = stair && f >= stairAt + c * 4;
            const s = c * 6 + r * 2;
            return <Ball key={`${c}-${r}`} r={19} x={CX[c] + 90 * fly} y={BS - r * P + shift - 300 * fly} color={violet ? VIO : GRN} o={ease(f, s, 6) * (1 - fly)} sc={Math.min(1, pop(f, s))} />;
          }),
        )}
        <div style={{ position: 'absolute', left: 130, top: BS + 24, width: 640, height: 6, borderRadius: 3, background: '#c5cad6' }} />
        <EqSplit x={1000} y={300} size={64} parts={[[T`0`, z[0]], [T`{}+ 1`, z[1]], [T`{}+ 2`, z[2]], [T`= 3`, wf(scene, 0, 'three')]]} color={VIO} lastColor={VIO} />
        <EqSplit x={1000} y={430} size={64} parts={[[T`10 - 3 =`, wf(scene, 0, 'away')], [T`7`, wf(scene, 0, 'seven')]]} lastColor={GRN} />
      </Win>
      <Win from={L2} to={L3}>
        <Label x={120} y={170} center={false} size={48} weight={900} color={GRN} start={t1}>1 part</Label>
        <Label x={420} y={170} center={false} size={48} weight={900} color={GRN} start={t2}>2 parts</Label>
        <Label x={900} y={170} center={false} size={48} weight={900} color={GRN} start={t3}>3 parts</Label>
        <DotPic x={130} y={470} cols={[7]} start={t1 + 4} />
        {G2.map((c, k) => <DotPic key={k} x={420 + k * 110} y={470} cols={c} start={t2 + 4 + k * 8} />)}
        {G3b.map((c, k) => <DotPic key={k} x={900 + k * 140} y={470} cols={c} start={t3 + 4 + k * 8} />)}
        <Count x={150} y={510} v={1} start={one[0]} />
        <Count x={500} y={510} v={3} start={one[1]} />
        <Count x={1050} y={510} v={4} start={one[2]} />
        <EqSplit x={120} y={650} size={72} parts={[[T`1`, one[0]], [T`{}+ 3`, one[1]], [T`{}+ 4`, one[2]], [T`= 8`, wf(scene, 1, 'eight')], [W('sets'), wf(scene, 1, 'sets')]]} lastColor={GRN} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={250} center size={80} parts={[[T`3`, o[0]], [T`{}\times 2`, o[1]], [T`{}\times 1`, o[2]], [T`= 6`, o[3]]]} />
        <Eq x={960} y={420} center start={wf(scene, 2, 'eight times')} tex={T`8 \times 6`} size={90} />
        <Eq x={960} y={570} center start={wf(scene, 3, 'forty')} tex={T`= \textcolor{#21c45d}{48}`} size={140} />
        <Confetti x={1500} y={520} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const z = sq(scene, 0, 'zero one two three', 'staircase');
  const X = [700, 850, 1000, 1150];
  return (
    <>
      <Win from={0} to={wf(scene, 1, 'multiply')}>
        <Label x={960} y={190} size={56} weight={900} color={GRN} start={wf(scene, 0, 'sort')}>Sort, then shave off the staircase</Label>
        <div style={{ position: 'absolute', left: 620, top: 646, width: 600, height: 6, borderRadius: 3, background: '#c5cad6' }} />
        {X.map((x, c) => (
          <div key={c}>
            {Array.from({ length: c }, (_, r) => <Ball key={r} r={22} x={x} y={620 - r * 48} color={VIO} o={ease(f, z[c] + r * 4, 6)} sc={Math.min(1, pop(f, z[c] + r * 4))} />)}
            <Label x={x} y={665} size={52} weight={900} color={VIO} start={z[c]}>{String(c)}</Label>
          </div>
        ))}
      </Win>
      <Chip x={540} y={380} center start={wf(scene, 1, 'all different')} color={C.muted} soft size={56}>all different</Chip>
      <Label x={960} y={370} size={72} weight={900} start={wf(scene, 1, 'into')}>→</Label>
      <Chip x={1380} y={380} center start={wf(scene, 1, 'repeats')} color={VIO} size={56}>repeats allowed</Chip>
      <Chip x={960} y={560} center start={wf(scene, 1, 'multiply')} color={GRN} soft size={64}>× orders</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Stack some coins tonight, and build your own staircase towers. Happy stacking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-empty': Sol1Empty,
  'sol1-full': Sol1Full,
  'sol1-boxes': Sol1Boxes,
  'sol2-stairs': SetCols,
  'sol2-split': Split,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): four boxes holding 0, 2, 5, 8 balls (drawn, no numerals); the empty one is outlined red.
export const Thumb: React.FC = () => {
  const cnt = [0, 2, 5, 8];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Can One', 'Stay', <span key="u" style={{ color: RED }}>Empty?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 420 }}>
        {cnt.map((c, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: i * 165, top: 90, width: 140, height: 260, boxSizing: 'border-box', border: `10px solid ${i === 0 ? RED : MET}`, borderTop: 'none', borderRadius: '0 0 24px 24px', background: i === 0 ? 'rgba(239,67,67,0.10)' : 'rgba(255,255,255,0.7)' }} />
            {Array.from({ length: c }, (_, k) => <Ball key={k} r={20} x={i * 165 + 32 + (k % 3) * 38} y={320 - Math.floor(k / 3) * 40} />)}
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
