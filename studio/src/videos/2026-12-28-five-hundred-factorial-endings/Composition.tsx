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

export const SLUG = '2026-12-28-five-hundred-factorial-endings';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) {
    const parts = w.split('-');
    parts.forEach((p, k) => out.push([p, fr + k * 10])); // "twenty-five" = two words, ~10 frames apart
  }
  return out;
};

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string): number[] => {
  const ws = WS(s, i);
  let cur = 0;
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
/** A part that ends in an operator needs an empty operand after it, or KaTeX drops the space around the sign. */
const OPEN = /(\+|=|\\times|\\to)\s*$/;
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginRight: typeof t === 'string' && OPEN.test(t) ? -12 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={OPEN.test(t) ? `${t} {}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill. `strike` = frame a red line crosses it (a wrong idea). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: 10, top: '50%', marginTop: -5, width: `${ease(f, strike, 12) * 94}%`, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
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

/** A round token with a number in it. */
const Tok: React.FC<{ x: number; y: number; n: string | number; start: number; color?: string; end?: number }> = ({ x, y, n, start, color = VIO, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 72, height: 72, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{n}</div>
  );
};


// ---------- the count board ----------
type Kind = 'n' | 'g' | 'r' | 'v' | 'x';
type Marks = Record<number, [Kind, number][]>;
const addM = (m: Marks, n: number, k: Kind, s: number) => {
  (m[n] ||= []).push([k, s]);
  m[n].sort((a, b) => a[1] - b[1]);
};
const kindOf = (m: [Kind, number][] | undefined, f: number): [Kind, number] => {
  let r: [Kind, number] = ['n', -100];
  if (m) for (const e of m) if (f >= e[1]) r = e;
  return r;
};
const cellStyle = (k: Kind): React.CSSProperties =>
  k === 'g' ? { background: 'rgba(33,196,93,0.22)', border: `4px solid ${OK}`, color: '#16813f' }
    : k === 'r' || k === 'x' ? { background: 'rgba(239,67,67,0.14)', border: `4px solid ${RED}`, color: RED }
      : k === 'v' ? { background: 'rgba(123,97,255,0.16)', border: `4px solid ${VIO}`, color: VIO }
        : { background: NEU, border: '4px solid #cfd4e2', color: C.ink };

const SKIPS = [5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73, 79, 85, 91, 92, 98, 104, 110, 116, 122, 123];
const CELLS = Array.from({ length: 125 }, (_, i) => i);
const VSKIPS = [17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73];
const VCELLS = Array.from({ length: 63 }, (_, i) => 12 + i);

/** Blank cells (too small for numbers), `per` per row, first value `base`; row starts labelled at 48 px. */
const Board: React.FC<{ y: number; cells: number[]; per: number; marks?: Marks; start?: number; end?: number; labels?: boolean }> = ({ y, cells, per, marks = {}, start = 0, end = INF, labels = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rows = Math.ceil(cells.length / per);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {labels && Array.from({ length: rows }, (_, r) => (
        <div key={r} style={{ position: 'absolute', left: 50, top: y + r * 64 - 1, width: 100, textAlign: 'right', fontSize: 48, fontWeight: 800, color: MET, lineHeight: '58px' }}>{cells[r * per]}</div>
      ))}
      {cells.map((n, i) => {
        const [k, s] = kindOf(marks[n], f);
        const pp = k === 'n' ? 1 : Math.min(1.12, 0.8 + 0.2 * pop(f, s)); // never from 0: the cell is already there
        return (
          <div key={n} style={{ position: 'absolute', left: 160 + (i % per) * 64, top: y + Math.floor(i / per) * 64, width: 56, height: 56, boxSizing: 'border-box', borderRadius: 10, transform: `scale(${pp})`, ...cellStyle(k), borderWidth: 3 }} />
        );
      })}
    </div>
  );
};

// ---------- the zoom strip: a few cells at 48 px, with hops over the skipped numbers ----------
type SCell = { n: number; m: [Kind, number][] };
type SHop = { a: number; b: number; at: number; label?: string };
const SW = 100, SP = 124;
const Strip: React.FC<{ x: number; y: number; cells: SCell[]; hops?: SHop[]; start?: number; end?: number }> = ({ x, y, cells, hops = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = (i: number) => x + i * SP + SW / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {cells.map((c, i) => {
        if (f < c.m[0][1]) return null;
        const [k, s] = kindOf(c.m, f);
        return (
          <div key={c.n} style={{ position: 'absolute', left: x + i * SP, top: y, width: SW, height: SW, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, transform: `scale(${Math.min(1.12, pop(f, k === 'n' ? c.m[0][1] : s))})`, ...cellStyle(k) }}>{c.n}</div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {hops.map((h, i) => {
          const ax = cx(h.a), bx = cx(h.b), y0 = y - 8, hh = 80;
          const p = ease(f, h.at, 16);
          return f >= h.at ? (
            <g key={i}>
              <path d={`M ${ax} ${y0} C ${ax} ${y0 - hh} ${bx} ${y0 - hh} ${bx} ${y0}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" />
              {p > 0.85 && <polygon points={`${bx - 14},${y0 - 22} ${bx + 14},${y0 - 22} ${bx},${y0 + 2}`} fill={GRN} />}
            </g>
          ) : null;
        })}
      </svg>
      {hops.map((h, i) => h.label && f >= h.at && (
        <div key={i} style={{ position: 'absolute', left: (cx(h.a) + cx(h.b)) / 2 - 90, width: 180, textAlign: 'center', top: y - 150, fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, h.at, 8) }}>{h.label}</div>
      ))}
    </div>
  );
};

const ZTile: React.FC<{ x: number; y: number; start: number; w?: number; h?: number; fs?: number }> = ({ x, y, start, w = 130, h = 150, fs = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: `0 0 ${10 + 10 * Math.sin(f / 6)}px ${OK}` }}>0</div>
  );
};

/** One loose 0-cell. */
const Zero: React.FC<{ x: number; y: number; start: number; crossAt?: number; backAt?: number }> = ({ x, y, start, crossAt = INF, backAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k: Kind = f >= backAt ? 'g' : f >= crossAt ? 'x' : 'n';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 112, height: 112, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, transform: `scale(${Math.min(1.12, pop(f, f >= backAt ? backAt : start))})`, ...cellStyle(k) }}>
      0
      {k === 'x' && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', marginTop: -5, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
    </div>
  );
};


const sc = (n: number, ...m: [Kind, number][]): SCell => ({ n, m: [...m].sort((a, b) => a[1] - b[1]) });
const nf = T`n!`;

// ---------- question card and choice chips ----------
const QC: React.FC<{ y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {!variant && <>Here <Tex tex={nf} size={sz} /> means {mk(m1, <Tex tex={T`1 \cdot 2 \cdot 3 \cdots n`} size={sz} />)}. </>}
      As <Tex tex={T`n`} size={sz} /> goes from {mk(m2, variant ? <span style={{ color: VIO, fontWeight: 900 }}>50 to 300</span> : '1 to 500')}, how many {mk(m3, 'different numbers of zeros')} can appear at the end of <Tex tex={nf} size={sz} />?
    </div>
  );
};
const CHOICES = ['100', '101', '120', '124', '125'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? 0.8 + 0.2 * pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zs = wf(scene, 0, 'zero counts');
  const cards = ['1!', '2!', '3!', '…', '500!'];
  return (
    <>
      {cards.map((c, i) => {
        const s = i * 7;
        const x = 130 + i * 340 + (1 - ease(f, s, 24)) * 500 - f * 0.12;
        return (
          <div key={c} style={{ position: 'absolute', left: x, top: 230, width: 300, height: 520, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 10), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>{c}</div>
            {c !== '…' && <div style={{ display: 'flex', gap: 8, filter: 'blur(9px)' }}>{[0, 1, 2].map((j) => <div key={j} style={{ width: 58, height: 76, borderRadius: 12, background: MET }} />)}</div>}
            {c !== '…' && <div style={{ fontSize: 48, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 999, padding: '6px 22px', whiteSpace: 'nowrap', opacity: ease(f, zs + i * 3, 8) }}>zeros: ?</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const q = sq(scene, 4, 'one hundred one hundred one one hundred twenty one hundred twenty four one hundred twenty five');
  const pulses = [q[0], q[2], q[5], q[8], q[12]];
  return (
    <>
      <QC y={170} w={1800} sz={56} m1={wf(scene, 1, 'one times two')} m2={wf(scene, 2, 'one to five hundred')} m3={wf(scene, 3, 'different numbers')} />
      <ChoiceRow x={150} y={650} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Basket: React.FC = () => (
  <svg width={64} height={56} viewBox="0 0 64 56"><path d="M6 20 H58 L52 52 H12 Z" fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" /><path d="M18 20 L28 6 M46 20 L36 6" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></svg>
);
const Asked: SceneComponent = ({ scene }) => {
  const a1 = wf(scene, 0, 'every n'), a2 = wf(scene, 0, 'count the zeros'), a3 = wf(scene, 0, 'collect all');
  return (
    <>
      <QC y={140} w={1800} sz={50} />
      <ChoiceRow x={150} y={430} size={52} />
      <Chip x={150} y={580} start={a1} color={VIO} soft size={52}>every <Tex tex={T`n`} size={52} /></Chip>
      <Label x={452} y={588} start={a2 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
      <Chip x={560} y={580} start={a2} color={VIO} soft size={52}>zeros of <Tex tex={nf} size={52} /></Chip>
      <Label x={967} y={588} start={a3 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
      <Chip x={1100} y={580} start={a3} color={VIO} size={52}><Basket />collected counts</Chip>
      <Chip x={1100} y={710} start={wf(scene, 1, 'each number')} color={GRN} size={52}>each number: once</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC y={150} w={1300} sz={50} />
    <ChoiceRow x={60} y={620} size={52} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: fives ----------
const Fives: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const cells = [
    sc(1, ['g', wf(scene, 2, 'in one zero', 1)]),
    sc(2, ['g', wf(scene, 2, 'in two', 1)]),
    sc(3, ['g', wf(scene, 2, 'each multiple')]),
    sc(4, ['g', wf(scene, 2, 'in four', 1)]),
  ];
  const tw = Array.from({ length: 14 }, (_, i) => wf(scene, 1, 'twos') + i * 2);
  const fv = wf(scene, 1, 'fives');
  const flat = wf(scene, 3, 'in between');
  return (
    <>
      <Strip x={150} y={600} cells={cells} start={L3} />
      <Label x={720} y={622} start={L3} center={false} size={48} color={C.muted}>the counts so far</Label>
      <Win from={0} to={L3}>
        <ZTile x={150} y={140} start={wf(scene, 0, 'zero at')} w={90} h={110} fs={70} />
        <EqSplit x={290} y={158} size={72} parts={[[T`10 =`, wf(scene, 0, 'every ten')], [T`2 \times`, wf(scene, 0, 'a two')], [T`5`, wf(scene, 0, 'a five')]]} lastColor={GRN} />
        {tw.map((s, i) => <Tok key={i} x={150 + i * 78} y={310} n="2" start={s} color={VIO} />)}
        {[0, 1, 2].map((i) => <Tok key={i} x={150 + i * 78} y={410} n="5" start={fv + i * 3} color={GRN} />)}
        <Chip x={450} y={405} start={wf(scene, 1, 'decide')} color={GRN} size={52}>the fives decide</Chip>
        <Eq x={150} y={530} start={wf(scene, 1, 'count the fives')} tex={T`\text{zeros} = \text{number of } 5\text{s}`} size={64} />
      </Win>
      <EqSplit x={150} y={150} size={68} parts={[[T`5! \to`, wf(scene, 2, 'five factorial')], [T`1 \text{ zero}`, wf(scene, 2, 'in one zero', 1)]]} />
      <EqSplit x={150} y={260} size={68} parts={[[T`10! \to`, wf(scene, 2, 'ten factorial')], [T`2`, wf(scene, 2, 'in two', 1)]]} />
      <EqSplit x={150} y={370} size={68} parts={[[T`20! \to`, wf(scene, 2, 'twenty factorial')], [T`4`, wf(scene, 2, 'in four', 1)]]} />
      <Chip x={830} y={260} start={wf(scene, 2, 'each multiple')} end={L4} color={GRN} soft size={52}>each multiple of 5 adds a 5</Chip>
      <Win from={L4}>
        {[10, 11, 12, 13, 14].map((n, i) => (
          <div key={n}>
            <Label x={900 + i * 190} y={200} start={flat + i * 4} size={56} weight={900}>{n}!</Label>
            <Label x={900 + i * 190} y={340} start={flat + i * 4} size={60} weight={900} color={GRN}>2</Label>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 900, top: 301, width: 760 * ease(f, flat, 30), height: 16, borderRadius: 8, background: GRN }} />
        <Chip x={1280} y={440} center start={wf(scene, 3, 'no new five')} color={VIO} size={52}>no new 5</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: jumps (zoom strips) ----------
const Jump: SceneComponent = ({ scene }) => {
  const tok = sq(scene, 0, 'two fives');
  const t4 = wf(scene, 1, 'in four', 1), t6 = wf(scene, 1, 'in six', 1), h1 = wf(scene, 1, 'jumps'), r1 = wf(scene, 1, 'over five', 1);
  const a2 = wf(scene, 2, 'ten to twelve'), b2 = wf(scene, 2, 'ten to twelve', 2), r2 = wf(scene, 2, 'skipping eleven', 1);
  const s3 = wf(scene, 3, 'seventy five'), h3 = wf(scene, 3, 'skips'), r3 = wf(scene, 3, 'seventeen') + 4;
  const s4 = wf(scene, 3, 'one hundred'), h4 = wf(scene, 3, 'skips', 0, 0, 1), r4 = wf(scene, 3, 'twenty three') + 4;
  const Y = 560;
  const X = (k: number) => 150 + k * 430;
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`25 =`, wf(scene, 0, 'twenty five')], [T`5 \times`, wf(scene, 0, 'five times five')], [T`5`, wf(scene, 0, 'five times five', 2)]]} />
      <Tok x={160} y={232} n="5" start={tok[0]} color={GRN} />
      <Tok x={245} y={232} n="5" start={tok[1]} color={GRN} />
      <EqSplit x={1000} y={135} size={64} parts={[[T`24! \to`, wf(scene, 1, 'twenty four')], [T`4 \text{ zeros}`, t4]]} />
      <EqSplit x={1000} y={220} size={64} parts={[[T`25! \to`, wf(scene, 1, 'twenty five')], [T`6`, t6]]} />
      <Strip x={X(0)} y={Y} cells={[sc(4, ['g', t4]), sc(5, ['r', r1]), sc(6, ['g', t6])]} hops={[{ a: 0, b: 2, at: h1, label: '25!' }]} />
      <Strip x={X(1)} y={Y} cells={[sc(10, ['g', a2]), sc(11, ['r', r2]), sc(12, ['g', b2])]} hops={[{ a: 0, b: 2, at: a2, label: '50!' }]} />
      <Strip x={X(2)} y={Y} cells={[sc(16, ['g', s3]), sc(17, ['r', r3]), sc(18, ['g', s3])]} hops={[{ a: 0, b: 2, at: h3, label: '75!' }]} />
      <Strip x={X(3)} y={Y} cells={[sc(22, ['g', s4]), sc(23, ['r', r4]), sc(24, ['g', s4])]} hops={[{ a: 0, b: 2, at: h4, label: '100!' }]} />
    </>
  );
};

// ---------- solution 1: 125 = three fives ----------
const Five125: SceneComponent = ({ scene }) => {
  const tk = [wf(scene, 0, 'three fives'), wf(scene, 0, 'three fives', 1), wf(scene, 0, 'at once')];
  const h = wf(scene, 1, 'leaps');
  const r1 = wf(scene, 1, 'twenty nine'), r2 = wf(scene, 1, 'thirty both');
  const cells = [sc(28, ['g', wf(scene, 1, 'twenty eight')]), sc(29, ['r', r1]), sc(30, ['r', r2]), sc(31, ['g', wf(scene, 1, 'thirty one')])];
  const rows: [string, string, string, number][] = [
    ['1', '1', '0', wf(scene, 2, 'first five')],
    ['2', '2', '1', wf(scene, 2, 'extra five')],
    ['3', '3', '2', wf(scene, 2, 'skips one')],
  ];
  const cols = [300, 820, 1420];
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`125 =`, wf(scene, 0, 'one hundred twenty five')], [T`5 \times`, wf(scene, 0, 'five times five')], [T`5 \times`, wf(scene, 0, 'five times five', 2)], [T`5`, wf(scene, 0, 'five times five', 2, 0, 1)]]} />
      {tk.map((s, i) => <Tok key={i} x={160 + i * 85} y={232} n="5" start={s} color={GRN} />)}
      <Strip x={1000} y={330} cells={cells} hops={[{ a: 0, b: 3, at: h, label: '125!' }]} />
      <Win from={at(scene, 2)}>
        <Label x={cols[0]} y={470} start={at(scene, 2)} size={48} color={MET}>fives</Label>
        <Label x={cols[1]} y={470} start={at(scene, 2)} size={48} color={MET}>count goes up by</Label>
        <Label x={cols[2]} y={470} start={at(scene, 2)} size={48} color={MET}>numbers skipped</Label>
        {rows.map(([a, b, c, s], i) => (
          <div key={i}>
            <Label x={cols[0]} y={545 + i * 80} start={s} size={60} weight={900} color={GRN}>{a}</Label>
            <Label x={(cols[0] + cols[1]) / 2} y={545 + i * 80} start={s} size={56} weight={900} color={MET}>→</Label>
            <Label x={cols[1]} y={545 + i * 80} start={s} size={60} weight={900}>{b}</Label>
            <Label x={(cols[1] + cols[2]) / 2} y={545 + i * 80} start={s} size={56} weight={900} color={MET}>→</Label>
            <Label x={cols[2]} y={545 + i * 80} start={s} size={60} weight={900} color={RED}>{c}</Label>
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- solution 1: where the counts start and stop ----------
const Range: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const z = wf(scene, 0, 'at zero', 1);
  const t124 = wf(scene, 4, 'one hundred twenty four');
  const bs = t124 + 20;
  const marks: Marks = {};
  addM(marks, 0, 'g', bs);
  addM(marks, 124, 'g', bs);
  const b = (s: number) => wf(scene, 3, s === 0 ? 'four multiples' : 'one more each');
  return (
    <>
      <EqSplit x={150} y={150} size={72} end={L4} parts={[[T`1! =`, wf(scene, 0, 'one factorial')], [T`1`, wf(scene, 0, 'just one', 1)]]} />
      <Chip x={520} y={155} start={wf(scene, 0, 'no zeros')} end={L4} color={VIO} soft size={52}>no zeros</Chip>
      <Strip x={900} y={135} cells={[sc(0, ['g', z])]} end={L4} />
      <Chip x={900} y={155} start={wf(scene, 0, 'start')} end={z} color={VIO} size={52}>first count: ?</Chip>
      <Label x={1030} y={156} start={z} end={L4} center={false} size={48} color={C.muted}>first count</Label>
      <EqSplit x={150} y={270} size={68} end={L4} parts={[[T`500 \div 5 =`, wf(scene, 1, 'five hundred')], [T`100`, wf(scene, 1, 'one hundred multiples')]]} />
      <Chip x={800} y={278} start={wf(scene, 1, 'one hundred fives', 2)} end={L4} color={GRN} soft size={48}>one 5 each</Chip>
      <EqSplit x={150} y={370} size={68} end={L4} parts={[[T`500 \div 25 =`, wf(scene, 2, 'twenty')], [T`20`, wf(scene, 2, 'twenty') + 8]]} />
      <Chip x={800} y={378} start={wf(scene, 2, 'extra five')} end={L4} color={GRN} soft size={48}>+1 extra each</Chip>
      <EqSplit x={150} y={470} size={68} end={L4} parts={[[T`500 \div 125 =`, b(0)], [T`4`, b(0) + 8]]} />
      <Chip x={800} y={478} start={b(1)} end={L4} color={GRN} soft size={48}>+1 more each</Chip>
      <EqSplit x={150} y={570} size={68} end={L4} parts={[[T`5 \times 5 \times 5 \times 5 =`, wf(scene, 3, 'four fives')], [T`625`, wf(scene, 3, 'six hundred twenty five')], [T`> 500`, wf(scene, 3, 'six hundred twenty five') + 10]]} />
      <Chip x={1150} y={575} start={wf(scene, 3, 'too big')} end={L4} color={RED} soft size={52}>too big</Chip>
      <EqSplit x={150} y={125} size={64} parts={[[T`100 +`, wf(scene, 4, 'one hundred plus')], [T`20 +`, wf(scene, 4, 'twenty plus')], [T`4 =`, wf(scene, 4, 'four makes')], [T`124 \text{ zeros}`, t124]]} lastColor={GRN} />
      <Board y={220} cells={CELLS} per={25} marks={marks} start={bs} />
      <Label x={160} y={548} start={bs + 8} center={false} size={48} color={C.muted}>first count: 0</Label>
      <Label x={1620} y={548} start={bs + 8} size={48} color={C.muted}>last count: 124</Label>
    </>
  );
};

// ---------- solution 1: the count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const all = wf(scene, 0, 'one hundred twenty five');
  const sk = wf(scene, 1, 'twenty plus four');
  const ans = wf(scene, 3, 'one hundred one');
  const marks: Marks = {};
  CELLS.forEach((n) => {
    const k = SKIPS.indexOf(n);
    addM(marks, n, 'v', all + n * 0.4);
    if (k >= 0) addM(marks, n, 'r', sk + k * 3);
    else addM(marks, n, 'g', ans + n * 0.4);
  });
  return (
    <>
      <EqSplit x={150} y={125} size={64} end={at(scene, 1)} parts={[[T`0 \text{ to } 124\text{:}`, wf(scene, 0, 'zero to one hundred twenty four')], [T`125 \text{ numbers}`, all]]} />
      <EqSplit x={150} y={125} size={64} parts={[[T`20 + 4 =`, sk], [T`24 \text{ skipped}`, wf(scene, 1, 'twenty four skipped')]]} lastColor={RED} />
      <Board y={220} cells={CELLS} per={25} marks={marks} start={wf(scene, 0, 'zero to one hundred twenty four')} />
      <ChoiceRow x={150} y={620} size={52} start={wf(scene, 2, 'leaves')} greenAt={end} />
      <EqSplit x={150} y={730} size={68} parts={[[T`125 - 24 =`, wf(scene, 2, 'one hundred twenty five')], [f >= ans ? <Tex tex="101" size={80} color={OK} /> : <Tex tex="?" size={72} />, wf(scene, 2, 'leaves')]]} />
      <Label x={800} y={745} start={ans} center={false} size={56} weight={900} color={OK}>different counts</Label>
      <Confetti x={1620} y={720} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const GX = (n: number) => 950 + 28 * n;
const GY = (c: number) => 760 - 60 * c;
const FLAT: [number, number, number][] = [[1, 5, 0], [5, 10, 1], [10, 15, 2], [15, 20, 3], [20, 25, 4], [25, 30, 6]];
/** zeros of n! against n, n = 1..29: a step up at every multiple of 5. */
const Stairs: React.FC<{ start: number; upAt: number; zeroAt: number; jumpAt: number }> = ({ start, upAt, zeroAt, jumpAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const glow = f >= zeroAt ? 0.4 + 0.3 * Math.sin(f / 5) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={GX(0)} y1={GY(0)} x2={GX(30) + 20} y2={GY(0)} stroke={MET} strokeWidth={6} />
        <line x1={GX(0)} y1={GY(0)} x2={GX(0)} y2={GY(6) - 40} stroke={MET} strokeWidth={6} />
        {[5, 10, 15, 20, 25].map((n) => <line key={n} x1={GX(n)} y1={GY(0) - 10} x2={GX(n)} y2={GY(0) + 10} stroke={MET} strokeWidth={6} />)}
        {glow > 0 && <line x1={GX(1)} y1={GY(0)} x2={GX(5)} y2={GY(0)} stroke={OK} strokeWidth={30} strokeLinecap="round" opacity={glow} />}
        {FLAT.map(([n0, n1, c], i) => {
          const prev = i === 0 ? 0 : FLAT[i - 1][2];
          return (
            <path key={i} d={`M ${GX(n0)} ${GY(prev)} L ${GX(n0)} ${GY(c)} L ${GX(n1)} ${GY(c)}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={i === 0 ? 1 : ease(f, upAt + (i - 1) * 12, 8)} />
          );
        })}
        {f >= jumpAt && <line x1={GX(25)} y1={GY(4)} x2={GX(25)} y2={GY(6)} stroke={VIO} strokeWidth={16} strokeLinecap="round" />}
        {f >= jumpAt && <circle cx={GX(25)} cy={GY(5)} r={20 + 26 * Math.min(1, pop(f, jumpAt))} fill="none" stroke={VIO} strokeWidth={6} />}
      </svg>
      {[5, 10, 15, 20, 25].map((n) => <Label key={n} x={GX(n)} y={GY(0) + 14} start={start} size={48} color={MET}>{n}</Label>)}
      <Label x={GX(0) + 30} y={GY(6) - 90} start={start} center={false} size={48} color={MET}>zeros of <Tex tex={nf} size={48} /></Label>
      <Label x={GX(30) + 40} y={GY(0) - 34} start={start} size={48} color={MET}><Tex tex="n" size={48} /></Label>
      <Label x={GX(25) + 72} y={GY(5) - 6} start={jumpAt} center={false} size={48} color={VIO}>4 → 6</Label>
      <Label x={1075} y={620} start={zeroAt} size={48} weight={900} color={OK}>count 0</Label>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const zeroAt = wf(scene, 3, 'count zero');
  return (
    <>
      <Chip x={150} y={140} start={wf(scene, 0, 'count how many')} color={GRN} size={56}>count the changes</Chip>
      <Chip x={150} y={245} start={wf(scene, 1, 'multiples of five')} color={GRN} soft size={48}>changes only at multiples of 5</Chip>
      <Stairs start={at(scene, 1)} upAt={wf(scene, 1, 'goes up', 1)} zeroAt={zeroAt} jumpAt={wf(scene, 4, 'jump skips')} />
      <EqSplit x={150} y={352} size={68} parts={[[T`500 \div 5 =`, wf(scene, 2, 'over five')], [T`100`, wf(scene, 2, 'one hundred multiples')]]} lastColor={GRN} />
      <Label x={150} y={440} start={wf(scene, 2, 'new counts')} center={false} size={48} color={C.muted}>100 new counts</Label>
      <EqSplit x={150} y={522} size={68} parts={[[T`1 + 100 =`, wf(scene, 3, 'add one')], [T`101`, wf(scene, 3, 'one hundred one')]]} lastColor={GRN} />
      <Chip x={150} y={632} start={wf(scene, 4, 'lands on')} color={VIO} soft size={48}>one jump, one new count</Chip>
      <Chip x={150} y={738} start={wf(scene, 5, 'pick')} color={VIO} size={48}>big range? count the changes</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 5)];
  const PE = [P[1], P[2], P[3], scene.frames];
  const vals: [string, string][] = [['A', '100'], ['D', '124'], ['C', '120'], ['E', '125']];
  const hdrAt = [wf(scene, 0, 'one hundred'), wf(scene, 2, 'one hundred twenty four'), wf(scene, 4, 'one hundred twenty'), wf(scene, 5, 'one hundred twenty five')];
  const cur = f >= P[3] ? 3 : f >= P[2] ? 2 : f >= P[1] ? 1 : 0;
  const zr = wf(scene, 1, 'zero shows');
  const lit = wf(scene, 5, 'every number');
  const red = wf(scene, 6, 'skip twenty four');
  const marks: Marks = {};
  CELLS.forEach((n) => addM(marks, n, 'v', lit + n * 0.4));
  SKIPS.forEach((n, i) => addM(marks, n, 'r', red + i * 3));
  return (
    <>
      <Card x={100} y={150} w={1720} h={680} start={0} />
      {vals.map(([l, v], i) => f >= hdrAt[i] && (
        <div key={v} style={{ opacity: i === cur ? 1 : 0.3 }}>
          <Chip x={150 + i * 300} y={185} start={hdrAt[i]} color={RED} size={60}>{l} {v}</Chip>
        </div>
      ))}
      {/* 100 */}
      <Win from={0} to={PE[0]}>
        <Zero x={150} y={320} start={wf(scene, 0, 'leaving')} crossAt={wf(scene, 0, 'count zero')} backAt={zr} />
        <Chip x={310} y={335} start={wf(scene, 0, 'leaving')} color={AMB} soft size={52} strike={zr}>leave out the count 0</Chip>
        <EqSplit x={150} y={500} size={72} parts={[[T`1!,`, wf(scene, 1, 'one')], [T`2!,`, wf(scene, 1, 'two')], [T`3!,`, wf(scene, 1, 'three')], [T`4! \to`, wf(scene, 1, 'four')], [T`\text{no zeros}`, wf(scene, 1, 'no zeros')]]} />
        <Label x={150} y={660} start={zr + 4} center={false} size={60} color={OK}>0 shows up!</Label>
      </Win>
      {/* 124 */}
      <Win from={P[1]} to={PE[1]}>
        <EqSplit x={150} y={380} size={80} parts={[[T`500! \to`, wf(scene, 2, 'five hundred')], [T`124 \text{ zeros}`, wf(scene, 2, 'factorial')]]} />
        <Chip x={150} y={560} start={wf(scene, 3, 'biggest')} color={AMB} soft size={56}>the biggest count, not how many</Chip>
      </Win>
      {/* 120 */}
      <Win from={P[2]} to={PE[2]}>
        <EqSplit x={150} y={320} size={72} parts={[[T`500! \to`, wf(scene, 4, 'stopped there')], [T`124 \text{ zeros}`, wf(scene, 4, 'stopped there', 1)]]} />
        <Chip x={150} y={440} start={wf(scene, 4, 'missed')} color={RED} soft size={52}>also missed the 4 extra fives</Chip>
        <Label x={150} y={550} start={wf(scene, 4, 'last four')} center={false} size={56} color={C.muted}>125, 250, 375, 500</Label>
        <EqSplit x={150} y={640} size={72} parts={[[T`124 - 4 =`, wf(scene, 4, 'four extra')], [T`120`, wf(scene, 4, 'four extra') + 12]]} lastColor={RED} />
      </Win>
      {/* 125 */}
      <Win from={P[3]} to={PE[3]}>
        <Label x={150} y={307} start={lit} center={false} size={56}>every number, 0 to 124?</Label>
        <Board y={390} cells={CELLS} per={25} marks={marks} start={lit} labels={false} />
        <Chip x={960} y={716} center start={red + 10} color={RED} soft size={52}>24 of them are skipped</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={300} center start={0} end={at(scene, 1)} color={VIO} soft size={80} strike={wf(scene, 0, "don't start")}><Tex tex={T`n`} size={80} /> from 1 to 500</Chip>
    <Win from={at(scene, 1)}>
      <QC y={240} w={1800} sz={64} variant m2={wf(scene, 1, 'fifty to three hundred')} m3={wf(scene, 1, 'different numbers')} />
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QC y={170} w={1300} sz={56} variant />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5);
  const ans = wf(scene, 3, 'fifty one');
  const end = lineEnd(scene, 3);
  const bs = wf(scene, 5, 'sixty three');
  const rs = wf(scene, 6, 'skip one');
  const fin = wf(scene, 7, 'fifty one');
  const marks: Marks = {};
  VCELLS.forEach((n) => {
    const k = VSKIPS.indexOf(n);
    addM(marks, n, 'v', bs + (n - 12) * 0.4);
    if (k >= 0) addM(marks, n, 'r', rs + k * 10);
    else addM(marks, n, 'g', fin + (n - 12) * 0.5);
  });
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={150} y={135} size={64} parts={[[T`50! \to`, wf(scene, 0, 'fifty factorial')], [T`12 \text{ zeros}`, wf(scene, 0, 'twelve zeros')]]} />
        <Label x={900} y={145} start={wf(scene, 0, 'first count')} center={false} size={48} color={C.muted}>the first count</Label>
        <EqSplit x={150} y={225} size={64} parts={[[T`300 \div 5 =`, wf(scene, 1, 'three hundred')], [T`60`, wf(scene, 1, 'sixty multiples')]]} />
        <EqSplit x={150} y={315} size={64} parts={[[T`60 - 10 =`, wf(scene, 2, 'ten of those')], [T`50`, wf(scene, 2, 'fifty are left')]]} />
        <EqSplit x={150} y={405} size={68} parts={[[T`50 + 1 =`, wf(scene, 2, 'plus the first')], [f >= ans ? <Tex tex="51" size={76} color={OK} /> : <Tex tex="?" size={68} />, wf(scene, 2, 'plus the first') + 8]]} />
        <Badge x={1640} y={300} value="51" start={ans} />
        <Label x={1640} y={430} start={ans} size={52} color={OK}>counts</Label>
        <EqSplit x={150} y={520} size={64} parts={[[T`300! \text{:}`, wf(scene, 4, 'three hundred factorial')], [T`60 +`, wf(scene, 4, 'sixty plus')], [T`12 +`, wf(scene, 4, 'twelve')], [T`2 =`, wf(scene, 4, 'two fives')], [T`74 \text{ zeros}`, wf(scene, 4, 'seventy four')]]} />
        <Label x={150} y={620} start={wf(scene, 4, 'sixty plus')} center={false} size={48} color={C.muted}>multiples of 5, 25, 125</Label>
      </Win>
      <Confetti x={1330} y={400} start={end} seed={9} />
      <Chime start={end} />
      <Win from={L5}>
        <EqSplit x={150} y={130} size={64} parts={[[T`12 \text{ to } 74\text{:}`, wf(scene, 5, 'from twelve')], [T`63 \text{ numbers}`, bs]]} />
        <Board y={220} cells={VCELLS} per={21} marks={marks} start={bs - 6} />
        <Chip x={150} y={432} start={rs} color={RED} soft size={48}>75, 100, …, 300: 10 skips</Chip>
        <Chip x={150} y={535} start={wf(scene, 6, 'one more')} color={RED} soft size={48}>125, 250: 1 more each</Chip>
        <EqSplit x={150} y={640} size={68} parts={[[T`10 + 2 =`, wf(scene, 7, "that's twelve")], [T`12`, wf(scene, 7, 'twelve')]]} />
        <EqSplit x={150} y={730} size={68} parts={[[T`63 - 12 =`, wf(scene, 7, 'sixty three')], [T`51`, fin]]} lastColor={GRN} />
        <Chip x={800} y={735} start={wf(scene, 7, 'checks')} color={OK} size={48}>✓ it checks</Chip>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Chip x={960} y={260} center start={wf(scene, 0, 'zero count')} color={GRN} soft size={64}>The count changes only at multiples of 5</Chip>
        <Chip x={960} y={480} center start={wf(scene, 1, 'count the changes')} color={VIO} size={64}>changes + 1 for the starting count</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fives': Fives,
  'sol1-jump': Jump,
  'sol1-125': Five125,
  'sol1-range': Range,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): n! with glowing zeros over three factorial cards with unknown endings. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Do', 'They', <span key="u" style={{ color: RED }}>End?</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 100, fontWeight: 900 }}>n!</span>
        <span style={{ fontSize: 70, fontWeight: 900, color: MET, margin: '0 6px' }}>=</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 18px ${OK}` }}>0</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {['1!', 'n!', '500!'].map((c) => (
          <div key={c} style={{ width: 196, height: 220, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, fontWeight: 900 }}>
            <span style={{ fontSize: 68 }}>{c}</span>
            <span style={{ fontSize: 84, color: VIO }}>?</span>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
