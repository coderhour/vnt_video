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

export const SLUG = '2026-12-24-digits-multiply-to-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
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


// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

/** Red line through a row (strike). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={50} height={50} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);



// ---------- figures ----------
/** The house-number plate: four tiles, × signs between them, "= n" to the right. */
const Plate: React.FC<{ x: number; y: number; t?: number; gap?: number; digits?: string[]; n?: string; timesAt?: number; nAt?: number; eq?: boolean }> = ({
  x, y, t = 150, gap = 76, digits = ['?', '?', '?', '?'], n = '36', timesAt = -99, nAt = -99, eq = true,
}) => {
  const f = useCurrentFrame();
  const w = 4 * t + 3 * gap + 80, h = t + 80;
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ position: 'absolute', width: w, height: h, boxSizing: 'border-box', borderRadius: 34, background: '#2f4a6d', border: '7px solid #223751', boxShadow: '0 10px 28px rgba(30,40,80,0.22)' }} />
      {digits.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: 40 + i * (t + gap), top: 40, width: t, height: t, borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t * 0.68, fontWeight: 900, color: C.ink }}>{d}</div>
      ))}
      {[0, 1, 2].map((i) => {
        const p = ease(f, timesAt + i * 5, 10);
        return <div key={i} style={{ position: 'absolute', left: 40 + t + i * (t + gap), top: 40 - (1 - p) * 60, width: gap, height: t, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, gap * 0.9), fontWeight: 900, color: '#fff', opacity: p }}>×</div>;
      })}
      {eq && <div style={{ position: 'absolute', left: w + 34, top: 40, height: t, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontSize: t * 0.68, fontWeight: 900, opacity: ease(f, nAt, 8) }}>= {n}</div>}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; hl1?: number; hl2?: number; n?: string }> = ({ x = 60, y = 150, w, sz, hl1 = INF, hl2 = INF, n = '36' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      How many {f < hl1 ? <span>four-digit</span> : <Mark on={hl1}>four-digit</Mark>} numbers have digits that {f < hl2 ? <span>multiply to {n}</span> : <Mark on={hl2}>multiply to {n}</Mark>}?
    </div>
  );
};
const CHOICES = ['60', '66', '72', '78', '84'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulse?: number[] }> = ({ x, y, size, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 24))) : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * pl})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A digit set as round chips. `big` = the biggest digit green; `pairs` = twins coloured from `pairAt`; `dAt` = when each digit shows. */
const Set4: React.FC<{ x: number; y: number; digits: number[]; start?: number; end?: number; h?: number; big?: boolean; pairs?: number[][]; pairAt?: number; dAt?: number[]; missing?: number; border?: string }> = ({
  x, y, digits, start = -99, end = INF, h = 82, big = false, pairs = [], pairAt = INF, dAt, missing = INF, border = MET,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = h - 20;
  const gone = f >= missing;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: h, boxSizing: 'border-box', borderRadius: h / 2, border: `4px ${gone ? 'dashed' : 'solid'} ${gone ? RED : border}`, background: '#fff', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.6 * ease(f, missing, 10)) }}>
      {digits.map((v, i) => {
        const pi = f >= pairAt ? pairs.findIndex((p) => p.includes(i)) : -1;
        const bg = pi === 0 ? VIO : pi === 1 ? BLU : big && i === digits.length - 1 ? GRN : NEU;
        const s = dAt?.[i] ?? start;
        return <div key={i} style={{ width: d, height: d, borderRadius: '50%', background: bg, color: bg === NEU ? C.ink : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}><span style={{ opacity: ease(f, s, 6) }}>{v}</span></div>;
      })}
    </div>
  );
};

const SETS = [[1, 1, 4, 9], [1, 2, 2, 9], [1, 1, 6, 6], [1, 2, 3, 6], [1, 3, 3, 4], [2, 2, 3, 3]];
const PAIRS = [[[0, 1]], [[1, 2]], [[0, 1], [2, 3]], [], [[1, 2]], [[0, 1], [2, 3]]];
const ORDERS = [12, 12, 6, 24, 12, 6];

/** Square digit tiles; each twin pair [a, b] trades places (one over, one under) at its frame. */
const Tiles: React.FC<{ x: number; y: number; digits: string[]; start: number; end?: number; pitch?: number; swaps?: [number, number, number, string][]; red?: number }> = ({ x, y, digits, start, end = INF, pitch = 160, swaps = [], red }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        let dx = 0, dy = 0, col = MET;
        for (const [a, b, t, c] of swaps) {
          if (i !== a && i !== b) continue;
          col = c;
          const p = ease(f, t, 34);
          dx = (i === a ? b - a : a - b) * pitch * p;
          dy = (i === a ? -1 : 1) * 95 * Math.sin(Math.PI * p);
        }
        const r = i === red;
        return <div key={i} style={{ position: 'absolute', left: x + i * pitch + dx, top: y + dy, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `6px solid ${r ? RED : col}`, color: r ? RED : col === MET ? C.ink : col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{d}</div>;
      })}
    </>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860} viewBox="0 0 1920 860">
      <rect x={1380} y={170} width={100} height={170} fill="#b9694f" />
      <rect x={290} y={370} width={1340} height={450} fill="#fdeccd" stroke="#e2c792" strokeWidth={7} />
      <path d="M210 380 L960 145 L1710 380 Z" fill="#d9785c" stroke="#b9694f" strokeWidth={7} strokeLinejoin="round" />
    </svg>
    <Plate x={400} y={480} t={150} gap={66} timesAt={wf(scene, 0, 'multiply them')} nAt={wf(scene, 0, 'thirty six')} />
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={56} hl1={wf(scene, 1, 'four digit numbers')} hl2={wf(scene, 1, 'multiply to thirty six')} />
    <ChoiceRow x={60} y={300} size={56} pulse={[wf(scene, 2, 'it sixty', 1), wf(scene, 2, 'sixty six'), wf(scene, 2, 'seventy two'), wf(scene, 2, 'seventy eight'), wf(scene, 2, 'eighty four')]} />
    <Plate x={330} y={520} t={150} gap={76} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const n = wf(scene, 0, 'one thousand');
  const m = sq(scene, 0, 'one two three six', 'hundred thirty six');
  const z = wf(scene, 1, 'digit can');
  return (
    <>
      <QCard w={1800} sz={56} />
      <ChoiceRow x={60} y={285} size={52} />
      <Tiles x={640} y={430} digits={['1', '2', '3', '6']} start={n} end={L1} />
      <EqSplit x={960} y={650} center size={84} end={L1} lastColor={GRN} parts={[['1', m[0]], [T`\times\; 2`, m[1]], [T`\times\; 3`, m[2]], [T`\times\; 6`, m[3]], [T`= 36`, wf(scene, 0, 'is thirty six', 1)]]} />
      <Tick x={1420} y={665} start={wf(scene, 0, 'it counts')} end={L1}>it counts</Tick>
      <Tiles x={640} y={430} digits={['1', '2', '0', '6']} start={z} red={2} />
      <EqSplit x={960} y={650} center size={84} lastColor={RED} parts={[[T`1 \times 2 \times \textcolor{#ef4343}{0} \times 6`, wf(scene, 1, 'a single zero')], [T`= 0`, wf(scene, 1, 'product zero', 1)]]} />
      <Chip x={1350} y={453} color={RED} start={wf(scene, 1, 'be zero')}>no zeros</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1220} sz={58} />
    <ChoiceRow x={60} y={380} size={56} />
    <Plate x={60} y={560} t={130} gap={66} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the list ----------
const RY = (k: number) => 186 + k * 80; // rows 9, 8, 7 … 2
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const lit = [wf(scene, 2, 'nine'), wf(scene, 3, 'eight'), wf(scene, 3, 'seven'), wf(scene, 3, 'biggest digit six', 2), wf(scene, 5, 'five'), wf(scene, 5, 'biggest digit four', 2), wf(scene, 6, 'biggest digit three', 2), wf(scene, 7, 'digit two', 1)];
  const skipAt: Record<number, number> = { 1: wf(scene, 3, "don't divide"), 2: wf(scene, 3, "don't divide"), 4: wf(scene, 5, "doesn't divide") };
  const s9 = sq(scene, 2, 'one one four one two two', "that's");
  const s6 = sq(scene, 4, 'one one six one two three', "that's");
  const s4 = sq(scene, 5, 'one three three', 'or less');
  const s3 = sq(scene, 6, 'two two three', 'only');
  const work = (k: number, d: number, q: number, a: number, b: number) => <EqSplit x={290} y={RY(k) - 4} size={58} parts={[[T`36 \div ${d} =`, a], [`${q}`, b]]} />;
  const set = (x: number, k: number, d: number[], t: number[]) => <Set4 x={x} y={RY(k)} h={72} digits={d} big start={t[0]} dAt={[t[0], t[1], t[2], t[0]]} />;
  return (
    <>
      <Win to={L1}>
        <Plate x={330} y={380} t={150} gap={76} nAt={wf(scene, 0, 'thirty six')} timesAt={wf(scene, 0, 'multiply to')} />
        <Chip x={960} y={230} center color={VIO} size={56} start={wf(scene, 0, 'forget the order')}>order comes later</Chip>
      </Win>
      <Label x={80} y={118} size={48} center={false} color={C.muted} start={L1}>biggest</Label>
      <Label x={290} y={118} size={48} center={false} color={C.muted} start={wf(scene, 2, 'the other three')}>other three make</Label>
      <Label x={800} y={118} size={48} center={false} color={C.muted} start={wf(scene, 2, "that's")}>digit sets</Label>
      {[9, 8, 7, 6, 5, 4, 3, 2].map((d, k) => {
        const on = f >= lit[k], cur = on && f < (lit[k + 1] ?? INF), sk = skipAt[k] !== undefined && f >= skipAt[k];
        return (
          <div key={d} style={{ position: 'absolute', left: 80, top: RY(k), width: 130, height: 72, boxSizing: 'border-box', borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, background: cur && !sk ? GRN : '#fff', color: cur && !sk ? '#fff' : sk || !on ? MET : C.ink, border: `4px solid ${on && !sk ? GRN : C.line}`, opacity: ease(f, L1 + 30 + k * 5, 8) }}>
            {d}
            {sk && <div style={{ position: 'absolute', left: 18, top: 29, width: 86 * ease(f, skipAt[k], 10), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)' }} />}
          </div>
        );
      })}
      {work(0, 9, 4, wf(scene, 2, 'the other three'), wf(scene, 2, 'to four', 1))}
      {set(800, 0, SETS[0], s9)}
      {set(1150, 0, SETS[1], s9.slice(3))}
      <Label x={290} y={RY(1) + 6} size={50} center={false} color={MET} start={skipAt[1]}>doesn't divide 36</Label>
      <Label x={290} y={RY(2) + 6} size={50} center={false} color={MET} start={skipAt[2] + 6}>doesn't divide 36</Label>
      {work(3, 6, 6, wf(scene, 3, 'the other three'), wf(scene, 3, 'make six', 1))}
      {set(800, 3, SETS[2], s6)}
      {set(1150, 3, SETS[3], s6.slice(3))}
      <Label x={290} y={RY(4) + 6} size={50} center={false} color={MET} start={skipAt[4]}>doesn't divide 36</Label>
      {work(5, 4, 9, wf(scene, 5, 'the other three'), wf(scene, 5, 'make nine', 1))}
      <Label x={1150} y={RY(5) + 6} size={50} center={false} color={C.muted} start={wf(scene, 5, 'each four or less')}>each 4 or less</Label>
      {set(800, 5, SETS[4], s4)}
      {work(6, 3, 12, wf(scene, 6, 'the other three'), wf(scene, 6, 'make twelve', 1))}
      <Label x={1150} y={RY(6) + 6} size={50} center={false} color={C.muted} start={wf(scene, 6, 'each three or less')}>each 3 or less</Label>
      {set(800, 6, SETS[5], s3)}
      <EqSplit x={290} y={RY(7) - 4} size={58} parts={[[T`2 \times 2 \times 2 \times 2 =`, wf(scene, 7, 'the most')], ['16', wf(scene, 7, 'sixteen')]]} />
      <Label x={910} y={RY(7) + 6} size={50} center={false} color={RED} start={wf(scene, 7, 'we stop')}>too small, so stop</Label>
      <Chip x={1690} y={430} center color={GRN} size={64} start={wf(scene, 7, 'six sets')}>6 sets</Chip>
    </>
  );
};

// ---------- solution 1: the orders ----------
const TY = (i: number) => 200 + i * 100;
const OrderTable: React.FC<{ num: number[]; pairAt: number[] }> = ({ num, pairAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={100} y={122} size={48} center={false} color={C.muted} start={-99}>set</Label>
      <Label x={450} y={122} size={48} center={false} color={C.muted} start={-99}>orders</Label>
      {SETS.map((d, i) => (
        <div key={i}>
          <Set4 x={100} y={TY(i)} digits={d} pairs={PAIRS[i]} pairAt={pairAt[i]} border={f >= num[i] ? GRN : MET} />
          <Label x={520} y={TY(i) + 6} size={58} weight={900} color={GRN} start={num[i]}>{ORDERS[i]}</Label>
        </div>
      ))}
    </>
  );
};

const Sol1Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const ch = [wf(scene, 0, 'four choices'), wf(scene, 0, 'then three', 1), wf(scene, 0, 'then two', 1), wf(scene, 0, 'then one', 1)];
  const s3 = sq(scene, 3, 'one four nine one two nine one three four', 'matching pair');
  const s4 = sq(scene, 4, 'one six two three', "that's");
  const lone = sq(scene, 1, 'one six', 'only');
  const num = [s3[2], s3[5], s4[1], lone[1], s3[8], s4[3]];
  return (
    <>
      <OrderTable num={num} pairAt={[s3[0], s3[3], s4[0], INF, s3[6], s4[2]]} />
      <Win from={wf(scene, 0, 'four different')} to={L2}>
        <Label x={1240} y={230} size={56} start={wf(scene, 0, 'four different')}>4 different digits</Label>
        {ch.map((t, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 800 + i * 190, top: 370, width: 130, height: 130, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}><span style={{ opacity: ease(f, t, 6) }}>{4 - i}</span></div>
            {i > 0 && <div style={{ position: 'absolute', left: 740 + i * 190, top: 398, width: 60, textAlign: 'center', fontSize: 58, fontWeight: 900, opacity: ease(f, t, 6) }}>×</div>}
          </div>
        ))}
        <Label x={1150} y={530} size={50} color={C.muted} start={ch[0]}>choices for each spot</Label>
        <Label x={1530} y={385} size={84} weight={900} center={false} color={GRN} start={wf(scene, 1, 'twenty four')}>= 24</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Label x={1240} y={180} size={56} color={VIO} start={L2}>one matching pair</Label>
        <Tiles x={930} y={350} digits={['1', '1', '4', '9']} start={L2} swaps={[[0, 1, wf(scene, 2, 'swapping'), VIO]]} />
        <Label x={1240} y={580} size={54} start={wf(scene, 2, 'changes nothing')}>swapped: still the same number</Label>
        <EqSplit x={1240} y={690} center size={84} lastColor={GRN} parts={[[T`24 \div 2 =`, wf(scene, 2, 'half of')], ['12', wf(scene, 2, 'twelve')]]} />
      </Win>
      <Win from={L4}>
        <Label x={1240} y={180} size={56} color={VIO} start={L4}>two matching pairs</Label>
        <Tiles x={930} y={350} digits={['1', '1', '6', '6']} start={L4} swaps={[[0, 1, L4 + 22, VIO], [2, 3, wf(scene, 4, 'half again'), BLU]]} />
        <EqSplit x={1240} y={640} center size={84} lastColor={GRN} parts={[[T`12 \div 2 =`, wf(scene, 4, 'half again')], ['6', wf(scene, 4, 'six orders')]]} />
      </Win>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ans = wf(scene, 2, 'seventy two'), end = lineEnd(scene, 2);
  return (
    <>
      <OrderTable num={[-99, -99, -99, -99, -99, -99]} pairAt={[-99, -99, -99, -99, -99, -99]} />
      <EqSplit x={1250} y={280} center size={80} parts={[['24', wf(scene, 0, 'twenty four')], [T`+\; 3 \times 12`, wf(scene, 0, 'three twelves')], [T`+\; 2 \times 6`, wf(scene, 0, 'two sixes')]]} />
      <EqSplit x={1250} y={410} center size={100} end={ans} parts={[[T`=\;?`, wf(scene, 0, 'two sixes') + 14]]} />
      {f < end && <EqSplit x={1250} y={410} center size={100} color={GRN} parts={[[T`= 72`, ans]]} />}
      <Confetti x={1250} y={530} start={end} seed={5} />
      <Badge x={1250} y={530} value="72" start={end} />
      <Chip x={1250} y={690} center color={GRN} size={56} start={end + 4}>choice C</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: share the pieces ----------
type BS = { t: number; boxes: string[]; vals: string; pool: string; bad?: number };
const BX = [220, 450, 680, 910], BY = 440, BW = 190;
const OFF: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-42, 0], [42, 0]], 3: [[-42, -42], [42, -42], [0, 42]], 4: [[-42, -42], [42, -42], [-42, 42], [42, 42]],
};
const Piece: React.FC<{ v: string; cx: number; cy: number; s?: number }> = ({ v, cx, cy, s = 1 }) => (
  <div style={{ position: 'absolute', left: cx - 39, top: cy - 39, width: 78, height: 78, borderRadius: '50%', background: v === '2' ? GRN : VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>{v}</div>
);
const Boxes: React.FC<{ states: BS[]; start: number; end: number; swapAt: number; swapEnd: number }> = ({ states, start, end, swapAt, swapEnd }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let st = states[0];
  for (const s of states) if (f >= s.t) st = s;
  const sc = 0.82 + 0.18 * ease(f, st.t, 7);
  const vals = st.vals.split(' ');
  // the two 2s trade boxes 1 and 2 (same picture before and after)
  const sp = f < swapEnd ? ease(f, swapAt, 30) : 0;
  const mv = (i: number) => (sp > 0 && i < 2 ? { dx: (i ? -1 : 1) * 230 * sp, dy: (i ? 1 : -1) * 90 * Math.sin(Math.PI * sp) } : { dx: 0, dy: 0 });
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {st.pool.split('').map((v, i) => <Piece key={`p${i}`} v={v} cx={660 + (i - (st.pool.length - 1) / 2) * 100} cy={345} />)}
      {BX.map((x, i) => {
        const bad = st.bad === i;
        return (
          <div key={i} style={{ opacity: ease(f, start + i * 3, 10) }}>
            <div style={{ position: 'absolute', left: x, top: BY, width: BW, height: BW, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${bad ? RED : MET}` }} />
            <div style={{ position: 'absolute', left: x, top: BY + BW + 10, width: BW, textAlign: 'center', fontSize: 66, fontWeight: 900, color: bad ? RED : st.boxes[i] ? C.ink : MET }}>{vals[i] ?? ''}</div>
          </div>
        );
      })}
      {BX.map((x, i) => st.boxes[i].split('').map((v, k) => {
        const [dx, dy] = OFF[st.boxes[i].length][k], m = mv(i);
        return <Piece key={`${i}-${k}`} v={v} cx={x + BW / 2 + dx + m.dx} cy={BY + BW / 2 + dy + m.dy} s={sc} />;
      }))}
    </div>
  );
};
const put = (n: number, i: number, a: string, j = -1, b = '') => Array.from({ length: n }, (_, k) => (k === i ? a : k === j ? b : ''));
const pv = (b: string[]) => b.map((s) => s.split('').reduce((p, c) => p * Number(c), 1)).join(' ');

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const p1 = sq(scene, 1, 'two two three three', 'thirty six is');
  const st = (t: number, boxes: string[], pool = '', bad?: number): BS => ({ t, boxes, vals: pv(boxes), pool, bad });
  const E = ['', '', '', ''];
  const share = wf(scene, 2, 'share a'), four2 = wf(scene, 2, 'four ways');
  const hop = (four2 - share) / 4;
  const pl = wf(scene, 6, 'four places'), pl2 = wf(scene, 6, 'then three places'), last = wf(scene, 6, 'places for the');
  const w12 = wf(scene, 6, 'twelve ways');
  const states: BS[] = [
    ...['', '2', '22', '223', '2233'].map((pool, i): BS => ({ t: i ? p1[i - 1] : 0, boxes: E, vals: '', pool })),
    st(wf(scene, 2, 'empty box'), E, '2233'),
    ...[0, 1, 2, 3].map((i) => st(share + Math.round(i * hop), put(4, i, '22'), '33')),
    st(wf(scene, 3, 'two different'), put(4, 0, '2', 1, '2'), '33'),
    st(wf(scene, 4, 'the two threes'), ['23', '2', '', '3']),
    st(L(5), E, '2233'),
    st(wf(scene, 5, 'twelve'), put(4, 0, '223'), '3', 0),
    st(wf(scene, 5, 'eighteen'), put(4, 0, '233'), '2', 0),
    st(wf(scene, 5, 'thirty six'), put(4, 0, '2233'), '', 0),
    st(L(6), E, '2233'),
    st(wf(scene, 6, 'both twos'), put(4, 0, '22'), '33'),
    st(wf(scene, 6, 'a three'), put(4, 0, '223'), '3', 0),
    ...[1, 2, 3].map((i) => st(pl + i * 12, put(4, i, '223'), '3', i)),
    st(pl2, put(4, 0, '223'), '3', 0),
    ...[1, 2, 3].map((i) => st(last + Math.round(((i - 1) * (w12 - last)) / 3), put(4, 0, '223', i, '3'), '', 0)),
    st(L(7), E, '2233'),
    st(wf(scene, 7, 'both threes'), put(4, 0, '33'), '22'),
    st(wf(scene, 7, 'a two'), put(4, 0, '233'), '2', 0),
    st(wf(scene, 7, 'a box with thirty'), E, '2233'),
    st(wf(scene, 7, 'everything'), put(4, 0, '2233'), '', 0),
  ];
  const RX = 1190;
  const big: [string, number][] = [['12', wf(scene, 5, 'twelve')], ['18', wf(scene, 5, 'eighteen')], ['36', wf(scene, 5, 'thirty six')]];
  const tip = wf(scene, 9, 'when the') - 4; // the 72 stays up until the tip starts
  const tens = sq(scene, 4, 'ten times ten', 'too');
  return (
    <>
      <Win to={L(1)}>
        <Label x={960} y={330} size={150} weight={900} start={4}>36</Label>
        <Label x={960} y={540} size={64} color={C.muted} start={wf(scene, 0, 'build the')}>build the digits from its pieces</Label>
      </Win>
      <EqSplit x={660} y={170} center size={76} end={L(8)} parts={[[T`36 =`, wf(scene, 1, 'thirty six')], [T`\textcolor{#0cc281}{2}`, p1[0]], [T`\times\; \textcolor{#0cc281}{2}`, p1[1]], [T`\times\; \textcolor{#7b61ff}{3}`, p1[2]], [T`\times\; \textcolor{#7b61ff}{3}`, p1[3]]]} />
      <Boxes states={states} start={wf(scene, 1, 'four digit boxes')} end={L(8)} swapAt={wf(scene, 3, 'twos are the same')} swapEnd={L(4)} />
      <Win to={L(5)}>
        <Label x={RX} y={270} size={52} center={false} color={GRN} weight={900} start={wf(scene, 2, 'both twos')}>the two 2s</Label>
        <EqSplit x={RX} y={350} parts={[[<span>same box:</span>, share], ['4', four2]]} />
        <EqSplit x={RX} y={440} parts={[[<span>two boxes:</span>, wf(scene, 3, 'two different')], [T`4 \times 3`, wf(scene, 3, 'four times three')], [T`\div\, 2`, wf(scene, 3, 'halve it')], [T`= 6`, wf(scene, 3, 'six ways')]]} />
        <EqSplit x={RX} y={540} lastColor={GRN} parts={[[T`4 + 6 =`, L(4)], ['10', wf(scene, 4, 'ten')]]} />
        <EqSplit x={RX} y={640} color={VIO} parts={[[<span>the two 3s:</span>, wf(scene, 4, 'the two threes')], ['10', wf(scene, 4, 'have ten', 1)]]} />
        <EqSplit x={RX} y={740} size={72} parts={[[T`10 \times 10 =`, tens[0]], ['100', wf(scene, 4, 'one hundred')]]} />
      </Win>
      <Win from={L(5)} to={tip}>
        <Label x={RX} y={175} size={56} center={false} weight={900} start={wf(scene, 5, 'a digit')}>a digit is 9 or less</Label>
        <Label x={RX} y={275} size={50} center={false} color={RED} start={wf(scene, 5, 'too big')}>too big</Label>
        <Label x={RX + 220} y={275} size={50} center={false} color={C.muted} start={pl}>ways</Label>
        <Label x={RX} y={700} size={50} center={false} color={C.muted} start={wf(scene, 5, 'at most')} end={pl}>two of them: 12 × 12 &gt; 36</Label>
        {big.map(([t, s], i) => <Chip key={t} x={RX} y={355 + i * 110} color={RED} size={56} start={s}>{t}</Chip>)}
        <EqSplit x={RX + 220} y={352} size={68} parts={[['4', pl], [T`\times\; 3`, wf(scene, 6, 'then three', 1)], [T`= 12`, w12]]} />
        <EqSplit x={RX + 220} y={462} size={68} parts={[['12', wf(scene, 7, 'twelve more')]]} />
        <EqSplit x={RX + 220} y={572} size={68} parts={[['4', wf(scene, 7, 'four ways')]]} />
      </Win>
      <Win from={L(8)} to={tip}>
        <Label x={180} y={250} size={50} center={false} color={RED} start={L(8)}>too big</Label>
        <EqSplit x={180} y={320} size={84} lastColor={RED} parts={[['12', L(8)], [T`+\; 12`, wf(scene, 8, 'plus twelve')], [T`+\; 4`, wf(scene, 8, 'plus four')], [T`= 28`, wf(scene, 8, 'is twenty eight')]]} />
        <Label x={180} y={480} size={50} center={false} color={GRN} start={wf(scene, 8, 'one hundred')}>left over</Label>
        <EqSplit x={180} y={550} size={84} lastColor={GRN} parts={[[T`100 - 28`, wf(scene, 8, 'one hundred')], [T`= 72`, wf(scene, 8, 'seventy two')]]} />
        <Tick x={180} y={700} start={wf(scene, 8, 'again')}>same answer: 72</Tick>
      </Win>
      <Card x={360} y={260} w={1200} h={400} start={tip} color={VIO} />
      <Label x={960} y={320} size={64} weight={900} start={tip + 2}>Pick this one when</Label>
      <Label x={960} y={420} size={64} weight={900} color={VIO} start={wf(scene, 9, 'the list')}>the list of sets gets long</Label>
      <Label x={960} y={530} size={52} color={C.muted} start={wf(scene, 9, 'one is easy')}>and one is easy to miss</Label>
    </>
  );
};

// ---------- traps ----------
const cx = (i: number) => 160 + (i % 3) * 550, cy = (i: number) => 320 + Math.floor(i / 3) * 110;
const Grid: React.FC<{ missing?: [number, number]; hide?: number[] }> = ({ missing, hide = [] }) => (
  <>
    {SETS.map((d, i) => (
      <div key={i}>
        <Set4 x={cx(i)} y={cy(i)} digits={d} missing={missing?.[0] === i ? missing[1] : INF} />
        {!hide.includes(i) && <Label x={cx(i) + 385} y={cy(i) + 8} size={56} weight={900} color={GRN} start={-99} end={missing?.[0] === i ? missing[1] : INF}>{ORDERS[i]}</Label>}
      </div>
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const EY = 700, XY = 570;
  const like = wf(scene, 0, 'like one', 1), b2 = wf(scene, 1, 'two two three three'), d2 = wf(scene, 2, 'two two three three'), e2 = wf(scene, 4, 'one one four nine');
  const sw = wf(scene, 5, 'both sets'); // 72 + 12 = 84 stays up into line 5
  const s33 = sq(scene, 3, 'three three two two');
  const wr = wf(scene, 5, 'twelve orders'), fix = wf(scene, 5, 'of six', 1);
  const hdr = (l: string, v: string, s: number, e = INF) => <Chip x={160} y={190} color={RED} size={60} start={s} end={e}>{l}&nbsp; {v}</Chip>;
  return (
    <>
      <Card x={100} y={160} w={1720} h={660} start={0} />
      <Label x={1770 - 330} y={205} size={50} center={false} color={C.muted} start={0}>set → orders</Label>
      {hdr('A', '60', wf(scene, 0, 'sixty'), L(1))}
      {hdr('B', '66', wf(scene, 1, 'sixty six'), L(2))}
      {hdr('D', '78', wf(scene, 2, 'seventy eight'), L(4))}
      {hdr('E', '84', wf(scene, 4, 'eighty four'))}
      <Win to={L(1)}>
        <Grid missing={[0, like]} />
        <Label x={160} y={XY + 8} size={54} center={false} color={RED} start={wf(scene, 0, 'misses one')}>one set of 12 missed</Label>
        <EqSplit x={160} y={EY} size={76} lastColor={RED} parts={[[T`72 - 12 =`, wf(scene, 0, 'twelve orders')], ['60', wf(scene, 0, 'twelve orders') + 10]]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Grid missing={[5, b2]} />
        <Label x={160} y={XY + 8} size={54} center={false} color={RED} start={wf(scene, 1, 'no big digit')}>no big digit: easy to stop too soon</Label>
        <EqSplit x={160} y={EY} size={76} lastColor={RED} parts={[[T`72 - 6 =`, b2 + 14], ['66', b2 + 24]]} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Grid />
        <Set4 x={cx(5)} y={XY} digits={SETS[5]} start={d2} end={L(3)} border={RED} />
        <Set4 x={cx(5)} y={XY} digits={[3, 3, 2, 2]} start={L(3)} dAt={s33} border={RED} />
        <Label x={cx(5) + 385} y={XY + 8} size={56} weight={900} color={RED} start={wf(scene, 2, 'twice')}>6</Label>
        <Strike x={cx(5) - 10} y={XY + 42} w={440} start={wf(scene, 3, 'already counted')} />
        <Label x={cx(5) - 40} y={XY + 8} size={54} center={false} color={RED} start={wf(scene, 2, 'twice')} end={L(3)}><span style={{ position: 'absolute', right: 0 }}>counted twice</span></Label>
        <Label x={cx(5) - 40} y={XY + 8} size={54} center={false} color={RED} start={wf(scene, 3, 'the same set')}><span style={{ position: 'absolute', right: 0 }}>the same set</span></Label>
        <EqSplit x={160} y={EY} size={76} lastColor={RED} parts={[[T`72 + 6 =`, wf(scene, 2, "that's six", 1)], ['78', wf(scene, 2, 'too many')]]} />
      </Win>
      <Win from={L(4)} to={sw}>
        <Grid />
        <Set4 x={cx(0)} y={XY} digits={SETS[0]} start={e2} border={RED} />
        <Label x={cx(0) + 385} y={XY + 8} size={56} weight={900} color={RED} start={wf(scene, 4, 'twice')}>12</Label>
        <Label x={cx(1)} y={XY + 8} size={54} center={false} color={RED} start={wf(scene, 4, 'twice')}>counted twice</Label>
        <EqSplit x={160} y={EY} size={76} lastColor={RED} parts={[[T`72 + 12 =`, wf(scene, 4, "that's twelve", 1)], ['84', wf(scene, 4, 'too many')]]} />
      </Win>
      <Win from={sw}>
        <Grid hide={[2, 5]} />
        {[2, 5].map((i) => (
          <div key={i}>
            <Label x={cx(i) + 360} y={cy(i) + 8} size={56} weight={900} color={RED} start={wr}>12</Label>
            <Strike x={cx(i) + 322} y={cy(i) + 40} w={76} start={wf(scene, 5, 'instead')} />
            <Label x={cx(i) + 440} y={cy(i) + 8} size={56} weight={900} color={GRN} start={fix}>6</Label>
          </div>
        ))}
        <Label x={160} y={XY + 8} size={54} center={false} color={RED} start={wf(scene, 5, 'two pairs')}>two pairs, but halved only once</Label>
        <EqSplit x={160} y={EY} size={72} lastColor={RED} parts={[[T`24 + 3 \times 12 + 2 \times 12 =`, wr], ['84', wr + 10]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} color={GRN} size={56} start={0}>Your turn!</Chip>
    <QCard y={270} w={1800} sz={56} n="100" hl1={wf(scene, 0, 'four digit')} hl2={wf(scene, 0, 'multiply to')} />
    <Plate x={290} y={480} t={150} gap={76} n="100" />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} color={GRN} size={56} start={0}>Your turn!</Chip>
    <QCard y={260} w={1220} sz={58} n="100" />
    <Plate x={60} y={520} t={130} gap={66} n="100" />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), end = lineEnd(scene, 4), ans = wf(scene, 4, 'eighteen');
  const p = sq(scene, 0, 'two two five five', 'hundred is');
  const nine = wf(scene, 0, 'one to nine'), five = wf(scene, 0, 'only five', 1);
  const a = sq(scene, 2, 'one four five five'), b = sq(scene, 2, 'two two five five', 'twelve orders');
  const twin = wf(scene, 2, 'one matching'), twin2 = wf(scene, 2, 'two pairs');
  return (
    <>
      <EqSplit x={100} y={150} size={80} parts={[[T`100 =`, wf(scene, 0, 'one hundred')], ['2', p[0]], [T`\times\; 2`, p[1]], [T`\times\; 5`, p[2]], [T`\times\; 5`, p[3]]]} />
      <Win to={L1}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
          const on = d === 5 && f >= five;
          return <div key={d} style={{ position: 'absolute', left: 150 + (d - 1) * 180, top: 400, width: 130, height: 130, borderRadius: '50%', background: on ? GRN : NEU, color: on ? '#fff' : f >= five ? MET : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, opacity: ease(f, nine + (d - 1) * 2, 6), transform: `scale(${on ? 1 + 0.15 * Math.min(1, pop(f, five)) : 1})` }}>{d}</div>;
        })}
        <Label x={935} y={590} size={56} color={GRN} start={wf(scene, 0, 'a multiple')}>the only multiple of 5</Label>
      </Win>
      <Win from={L1}>
        <Tiles x={100} y={285} digits={['5', '5', '', '']} start={wf(scene, 1, 'two of the')} />
        <EqSplit x={800} y={305} size={72} parts={[[T`\square \times \square =`, wf(scene, 1, 'the other two')], ['4', wf(scene, 1, 'to four', 1)]]} />
        <Set4 x={1230} y={310} digits={[1, 4]} start={wf(scene, 1, 'one and four')} dAt={sq(scene, 1, 'one four', 'to four')} />
        <Label x={1440} y={322} size={50} color={C.muted} start={wf(scene, 1, 'or two')}>or</Label>
        <Set4 x={1490} y={310} digits={[2, 2]} start={wf(scene, 1, 'or two')} dAt={sq(scene, 1, 'two two', 'or')} />
      </Win>
      <Set4 x={100} y={480} digits={[1, 4, 5, 5]} start={a[0]} dAt={a} pairs={[[2, 3]]} pairAt={twin} />
      <EqSplit x={460} y={478} size={64} lastColor={GRN} parts={[[T`24 \div 2 =`, twin], ['12', wf(scene, 2, 'twelve orders')]]} />
      <Set4 x={100} y={595} digits={[2, 2, 5, 5]} start={b[0]} dAt={b} pairs={[[2, 3], [0, 1]]} pairAt={twin2} />
      <EqSplit x={460} y={593} size={64} lastColor={GRN} parts={[[T`24 \div 2 \div 2 =`, twin2], ['6', wf(scene, 2, 'six orders')]]} />
      <EqSplit x={100} y={715} size={84} parts={[[T`12`, wf(scene, 3, 'twelve')], [T`+\; 6 =`, wf(scene, 3, 'plus six')]]} />
      <EqSplit x={510} y={715} size={84} color={GRN} parts={[['18', ans]]} />
      <Confetti x={1500} y={620} start={end} seed={7} />
      <Badge x={1500} y={620} value="18" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), one = wf(scene, 1, 'one matching'), two = wf(scene, 1, 'two pairs');
  const list = wf(scene, 0, 'list the'), cnt = wf(scene, 0, 'count the');
  const row = (y: number, i: number, name: string, tex: string, s: number) => (
    <>
      <Set4 x={180} y={y} digits={SETS[i]} pairs={PAIRS[i]} pairAt={s} start={s} />
      <Label x={540} y={y + 6} size={56} center={false} start={s}>{name}</Label>
      <EqSplit x={1090} y={y - 4} size={72} parts={[[tex, s + 8]]} />
    </>
  );
  return (
    <>
      <Win to={L1}>
        {SETS.map((d, i) => (
          <div key={i}>
            <Set4 x={180} y={170 + i * 104} digits={d} big start={list + i * 6} />
            <Label x={580} y={178 + i * 104} size={56} weight={900} color={GRN} start={cnt + i * 5}>{ORDERS[i]}</Label>
          </div>
        ))}
        <Label x={800} y={290} size={66} weight={900} center={false} start={list}>1. List the digit sets</Label>
        <Label x={880} y={385} size={54} center={false} color={GRN} start={wf(scene, 0, 'biggest digit')}>biggest digit down</Label>
        <Label x={800} y={530} size={66} weight={900} center={false} start={cnt}>2. Count the orders of each set</Label>
      </Win>
      <Win from={L1}>
        <Label x={960} y={180} size={68} weight={900} color={VIO} start={wf(scene, 1, 'watch')}>Watch for twins</Label>
        {row(330, 3, 'all different', '24', wf(scene, 1, 'twins'))}
        {row(480, 0, 'one matching pair', T`24 \div 2 = 12`, one)}
        {row(630, 2, 'two pairs', T`24 \div 2 \div 2 = 6`, two)}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Multiply a house number!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': Sol1List,
  'sol1-orders': Sol1Orders,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the house and its four hidden digits. No digit sets, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'House', <span key="n" style={{ color: RED }}>Number?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={620} viewBox="0 0 660 620">
        <rect x={35} y={210} width={590} height={400} fill="#fdeccd" stroke="#e2c792" strokeWidth={6} />
        <path d="M5 215 L330 20 L655 215 Z" fill="#d9785c" stroke="#b9694f" strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <Plate x={51} y={250} t={82} gap={50} eq={false} />
      <div style={{ position: 'absolute', left: 0, width: 660, top: 435, textAlign: 'center', fontSize: 130, fontWeight: 900, lineHeight: 1.1 }}>= 36</div>
    </div>
  </ThumbFrame>
);
