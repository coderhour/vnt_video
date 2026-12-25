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

export const SLUG = '2026-12-24-factorial-zero-counts-100';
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

// ---------- the count board: cells 0-24, a row of 13 and a row of 12 ----------
type Kind = 'n' | 'g' | 'r' | 'v' | 'x';
type Marks = Record<number, [Kind, number][]>;
const addM = (m: Marks, n: number, k: Kind, s: number) => {
  (m[n] ||= []).push([k, s]);
  m[n].sort((a, b) => a[1] - b[1]);
};
const SKIPS = [5, 11, 17, 23];
const CELLS = Array.from({ length: 25 }, (_, i) => i);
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
const BX = 154, PX = 125, CW = 112;
const cellXY = (i: number, y: number, py: number) => ({ x: BX + (i % 13) * PX, y: y + Math.floor(i / 13) * py });

const Board: React.FC<{ y: number; py?: number; ch?: number; marks?: Marks; start?: number; end?: number }> = ({ y, py = 125, ch = 112, marks = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {CELLS.map((i) => {
        const [k, s] = kindOf(marks[i], f);
        const pp = k === 'n' ? 1 : Math.min(1.12, pop(f, s));
        const at_ = cellXY(i, y, py);
        return (
          <div key={i} style={{ position: 'absolute', left: at_.x, top: at_.y, width: CW, height: ch, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, transform: `scale(${pp})`, ...cellStyle(k) }}>
            {i}
            {k === 'x' && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', marginTop: -5, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the number line of counts, with hops ----------
type Hop = { a: number; b: number; label: string; at: number; faint?: boolean; ringAt: number[] };
const HOPS: [number, number, string][] = [[4, 6, '25!'], [10, 12, '50!'], [16, 18, '75!'], [22, 24, '100!'], [28, 31, '125!'], [35, 37, '150!']];
const NumLine: React.FC<{ y: number; max: number; hops: Hop[]; start?: number }> = ({ y, max, hops, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const NX = (n: number) => 170 + (n * 1580) / max;
  const y0 = y - 14;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: NX(0) - 10, top: y - 4, width: 1600, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: max + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k) - 2, top: y - (k % 5 === 0 ? 16 : 9), width: 4, height: k % 5 === 0 ? 32 : 18, borderRadius: 2, background: MET }} />
      ))}
      {Array.from({ length: Math.floor(max / 5) + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k * 5) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{k * 5}</div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {hops.map((h, i) => {
          const ax = NX(h.a), bx = NX(h.b), hh = 95;
          const p = ease(f, h.at, 16);
          const col = h.faint ? 'rgba(12,194,129,0.38)' : GRN;
          return (
            <g key={i}>
              {f >= h.at && <path d={`M ${ax} ${y0} C ${ax} ${y0 - hh} ${bx} ${y0 - hh} ${bx} ${y0}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" />}
              {p > 0.85 && <polygon points={`${bx - 14},${y0 - 24} ${bx + 14},${y0 - 24} ${bx},${y0 + 2}`} fill={col} />}
              {f >= h.at && <circle cx={ax} cy={y} r={13} fill={col} />}
              {p > 0.85 && <circle cx={bx} cy={y} r={13} fill={col} />}
              {h.ringAt.map((ra, j) => (f >= ra ? <circle key={j} cx={NX(h.a + 1 + j)} cy={y} r={(max > 24 ? 19 : 24) * (0.6 + 0.4 * Math.min(1.25, pop(f, ra)))} fill="rgba(239,67,67,0.18)" stroke={RED} strokeWidth={6} opacity={h.faint ? 0.4 : 1} /> : null))}
            </g>
          );
        })}
      </svg>
      {hops.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: (NX(h.a) + NX(h.b)) / 2 - 90, width: 180, textAlign: 'center', top: y0 - 133, fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, h.at, 8) }}>{h.label}</div>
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

// ---------- question card and choice chips ----------
const nf = T`n!`;
const QC: React.FC<{ y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {!variant && <>Here <Tex tex={nf} size={sz} /> means {mk(m1, <Tex tex={T`1 \cdot 2 \cdot 3 \cdots n`} size={sz} />)}. </>}
      As <Tex tex={T`n`} size={sz} /> goes from {mk(m2, variant ? <span style={{ color: VIO, fontWeight: 900 }}>1 to 150</span> : '1 to 100')}, how many {mk(m3, 'different numbers of zeros')} can appear at the end of <Tex tex={nf} size={sz} />?
    </div>
  );
};
const CHOICES = ['20', '21', '24', '25', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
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
  const cards = ['1!', '2!', '3!', '…', '100!'];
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
  const pulses = [wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty one'), wf(scene, 4, 'twenty four'), wf(scene, 4, 'twenty five'), wf(scene, 4, 'one hundred')];
  return (
    <>
      <QC y={170} w={1800} sz={56} m1={wf(scene, 1, 'one times two')} m2={wf(scene, 2, 'one to one hundred')} m3={wf(scene, 3, 'different numbers')} />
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
  const marks: Marks = {};
  addM(marks, 1, 'g', wf(scene, 2, 'in one zero'));
  addM(marks, 2, 'g', wf(scene, 2, 'in two'));
  addM(marks, 3, 'g', wf(scene, 2, 'each multiple'));
  addM(marks, 4, 'g', wf(scene, 2, 'in four'));
  const tw = Array.from({ length: 14 }, (_, i) => wf(scene, 1, 'twos') + i * 2);
  const fv = wf(scene, 1, 'fives');
  const flat = wf(scene, 3, 'in between');
  return (
    <>
      <Board y={560} marks={marks} start={L3} />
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

// ---------- solution 1: jumps ----------
const withG = (): Marks => {
  const m: Marks = {};
  [1, 2, 3, 4].forEach((n) => addM(m, n, 'g', -100));
  return m;
};
const Jump: SceneComponent = ({ scene }) => {
  const marks = withG();
  const tok = sq(scene, 0, 'two fives');
  const h1 = wf(scene, 1, 'jumps'), h2 = wf(scene, 2, 'ten to twelve'), h3 = wf(scene, 3, 'skips'), h4 = wf(scene, 3, 'skips', 0, 0, 1);
  const r = [wf(scene, 1, 'over five', 1), wf(scene, 2, 'skipping eleven', 1), wf(scene, 3, 'seventeen') + 4, wf(scene, 3, 'twenty three') + 4];
  SKIPS.forEach((n, i) => addM(marks, n, 'r', r[i]));
  const at_ = [h1, h2, h3, h4];
  const hops: Hop[] = HOPS.slice(0, 4).map(([a, b, label], i) => ({ a, b, label, at: at_[i], ringAt: [r[i]] }));
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`25 =`, wf(scene, 0, 'twenty five')], [T`5 \times`, wf(scene, 0, 'five times five')], [T`5`, wf(scene, 0, 'five times five', 2)]]} />
      <Tok x={160} y={232} n="5" start={tok[0]} color={GRN} />
      <Tok x={245} y={232} n="5" start={tok[1]} color={GRN} />
      <EqSplit x={1000} y={135} size={64} parts={[[T`24! \to`, wf(scene, 1, 'twenty four')], [T`4 \text{ zeros}`, wf(scene, 1, 'in four', 1)]]} />
      <EqSplit x={1000} y={220} size={64} parts={[[T`25! \to`, wf(scene, 1, 'twenty five')], [T`6`, wf(scene, 1, 'in six', 1)]]} />
      <Board y={325} marks={marks} />
      <NumLine y={770} max={24} hops={hops} />
    </>
  );
};

// ---------- solution 1: where the counts start and stop ----------
const Range: SceneComponent = ({ scene }) => {
  const marks = withG();
  SKIPS.forEach((n) => addM(marks, n, 'r', -100));
  addM(marks, 0, 'g', wf(scene, 0, 'at zero', 1));
  const top = wf(scene, 2, 'twenty four zeros');
  addM(marks, 24, 'g', top);
  return (
    <>
      <EqSplit x={150} y={150} size={72} parts={[[T`1! =`, wf(scene, 0, 'one factorial')], [T`1`, wf(scene, 0, 'just one', 1)]]} />
      <Chip x={520} y={155} start={wf(scene, 0, 'no zeros')} color={VIO} soft size={52}>no zeros</Chip>
      <Label x={1020} y={150} start={wf(scene, 1, 'one hundred factorial')} center={false} size={64} weight={900}>in 100!</Label>
      <EqSplit x={1020} y={240} size={64} parts={[[T`\text{multiples of } 5\text{:}`, wf(scene, 1, 'multiples of five')], [T`20`, wf(scene, 1, 'twenty multiples')]]} />
      <EqSplit x={1020} y={335} size={64} parts={[[T`\text{multiples of } 25\text{:}`, wf(scene, 1, 'of twenty five', 1)], [T`4`, wf(scene, 1, 'four multiples')]]} />
      <EqSplit x={150} y={335} size={68} parts={[[T`20 + 4 =`, wf(scene, 2, "that's twenty", 1)], [T`24 \text{ zeros}`, top]]} lastColor={GRN} />
      <Board y={450} marks={marks} />
      <Chip x={960} y={722} center start={top + 10} color={GRN} soft size={52}>counts run from 0 to 24</Chip>
    </>
  );
};

// ---------- solution 1: the count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const all = wf(scene, 0, 'whole numbers');
  const ans = wf(scene, 3, 'twenty one');
  const skipAt = [wf(scene, 1, 'five'), wf(scene, 1, 'eleven'), wf(scene, 1, 'seventeen'), wf(scene, 1, 'twenty three')];
  const plus = wf(scene, 1, 'all the other');
  const marks: Marks = {};
  CELLS.forEach((n) => {
    const k = SKIPS.indexOf(n);
    addM(marks, n, k >= 0 ? 'r' : n <= 4 || n === 24 ? 'g' : 'n', -100);
    addM(marks, n, 'v', all + n);
    if (k >= 0) addM(marks, n, 'r', skipAt[k]);
    else addM(marks, n, 'g', ans + n);
  });
  const Y = 330, PY = 175;
  return (
    <>
      <EqSplit x={150} y={140} size={68} parts={[[T`0 \text{ to } 24\text{:}`, wf(scene, 0, 'zero to twenty four')], [T`25 \text{ numbers}`, wf(scene, 0, 'twenty five whole')]]} />
      <Chip x={1100} y={140} start={skipAt[0]} color={RED} soft size={52}>4 skipped</Chip>
      <Board y={Y} py={PY} marks={marks} />
      {CELLS.filter((n) => n > 0 && !SKIPS.includes(n) && !SKIPS.includes(n - 1)).map((n, i) => {
        const p = cellXY(n, Y, PY);
        return <Label key={n} x={p.x + CW / 2} y={p.y - 58} start={plus + i * 2} size={48} weight={900} color={GRN}>+1</Label>;
      })}
      <EqSplit x={150} y={645} size={72} parts={[[T`25 - 4 =`, wf(scene, 2, 'twenty five minus four')], [f >= ans ? <Tex tex="21" size={80} color={OK} /> : <Tex tex="?" size={72} />, wf(scene, 2, 'leaves')]]} />
      <Label x={640} y={660} start={ans} center={false} size={56} weight={900} color={OK}>different counts</Label>
      <ChoiceRow x={150} y={760} size={52} start={wf(scene, 2, 'leaves')} greenAt={end} />
      <Confetti x={1620} y={720} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const zeros = (n: number) => Math.floor(n / 5) + Math.floor(n / 25);
const GX = (n: number) => 1010 + n * 7.8;
const GY = (z: number) => 770 - z * 17;
/** zeros of n! against n: a step up at every multiple of 5. */
const Stairs: React.FC<{ start: number; upAt: number; jumpAt: number }> = ({ start, upAt, jumpAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={GX(0)} y1={GY(0)} x2={GX(102)} y2={GY(0)} stroke={MET} strokeWidth={6} />
        <line x1={GX(0)} y1={GY(0)} x2={GX(0)} y2={GY(25)} stroke={MET} strokeWidth={6} />
        {[25, 50, 75, 100].map((n) => <line key={n} x1={GX(n)} y1={GY(0) - 10} x2={GX(n)} y2={GY(0) + 10} stroke={MET} strokeWidth={6} />)}
        <line x1={GX(0)} y1={GY(0)} x2={GX(5)} y2={GY(0)} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
        {Array.from({ length: 20 }, (_, i) => {
          const n = (i + 1) * 5;
          return (
            <path key={n} d={`M ${GX(n)} ${GY(zeros(n - 1))} L ${GX(n)} ${GY(zeros(n))} L ${GX(Math.min(n + 5, 102))} ${GY(zeros(n))}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, upAt + i * 4, 8)} />
          );
        })}
        {f >= jumpAt && <line x1={GX(25)} y1={GY(4)} x2={GX(25)} y2={GY(6)} stroke={VIO} strokeWidth={16} strokeLinecap="round" />}
        {f >= jumpAt && <circle cx={GX(25)} cy={GY(5)} r={20 + 26 * Math.min(1, pop(f, jumpAt))} fill="none" stroke={VIO} strokeWidth={6} />}
      </svg>
      {[25, 50, 75, 100].map((n) => <Label key={n} x={GX(n)} y={GY(0) + 16} start={start} size={48} color={MET}>{n}</Label>)}
      <Label x={GX(0) + 30} y={GY(25) - 20} start={start} center={false} size={48} color={MET}>zeros of <Tex tex={nf} size={48} /></Label>
      <Label x={GX(102) + 34} y={GY(0) - 34} start={start} size={48} color={MET}><Tex tex="n" size={48} /></Label>
      <Label x={GX(25) + 70} y={GY(5) - 6} start={jumpAt} center={false} size={48} color={VIO}>4 → 6</Label>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const zeroAt = wf(scene, 3, 'count zero');
  return (
    <>
      <Chip x={150} y={140} start={wf(scene, 0, 'count how many')} color={GRN} size={56}>count the changes</Chip>
      <Chip x={150} y={245} start={wf(scene, 1, 'multiples of five')} color={GRN} soft size={48}>changes only at multiples of 5</Chip>
      <Stairs start={at(scene, 1)} upAt={wf(scene, 1, 'goes up', 1)} jumpAt={wf(scene, 4, 'jump skips')} />
      <EqSplit x={150} y={352} size={68} parts={[[T`100 \div 5 =`, wf(scene, 2, 'over five')], [T`20`, wf(scene, 2, 'twenty multiples')]]} lastColor={GRN} />
      <Label x={150} y={440} start={wf(scene, 2, 'twenty new counts')} center={false} size={48} color={C.muted}>20 new counts</Label>
      <EqSplit x={150} y={522} size={68} parts={[[T`20 + 1 =`, wf(scene, 3, 'add one')], [T`21`, wf(scene, 3, 'twenty one')]]} lastColor={GRN} />
      <Zero x={620} y={505} start={zeroAt} backAt={zeroAt + 8} />
      <Label x={750} y={532} start={zeroAt + 8} center={false} size={48} color={C.muted}>+1</Label>
      <Chip x={150} y={632} start={wf(scene, 4, 'lands on')} color={VIO} soft size={48}>one jump, one new count</Chip>
      <Chip x={150} y={738} start={wf(scene, 5, 'pick')} color={VIO} size={48}>use it: big range</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [at(scene, 0), at(scene, 2), at(scene, 3), at(scene, 5)];
  const PE = [P[1], P[2], P[3], scene.frames];
  const vals: [string, string][] = [['A', '20'], ['D', '25'], ['C', '24'], ['E', '100']];
  const hdrAt = [wf(scene, 0, 'twenty'), wf(scene, 2, 'twenty five'), wf(scene, 3, 'twenty four'), wf(scene, 5, 'one hundred')];
  const cur = f >= P[3] ? 3 : f >= P[2] ? 2 : f >= P[1] ? 1 : 0;
  const zr = wf(scene, 1, 'zero shows');
  const lit = wf(scene, 2, 'every number');
  const red = wf(scene, 2, 'skip four');
  const marks: Marks = {};
  CELLS.forEach((n) => addM(marks, n, 'v', lit + n));
  SKIPS.forEach((n, i) => addM(marks, n, 'r', red + i * 5));
  return (
    <>
      <Card x={100} y={150} w={1720} h={682} start={0} />
      {vals.map(([l, v], i) => f >= hdrAt[i] && (
        <div key={v} style={{ opacity: i === cur ? 1 : 0.3 }}>
          <Chip x={150 + i * 250} y={185} start={hdrAt[i]} color={RED} size={60}>{l} {v}</Chip>
        </div>
      ))}
      {/* 20 */}
      <Win from={0} to={PE[0]}>
        <Zero x={150} y={320} start={wf(scene, 0, 'leaving')} crossAt={wf(scene, 0, 'count zero')} backAt={zr} />
        <Chip x={310} y={335} start={wf(scene, 0, 'leaving')} color={AMB} soft size={52} strike={zr}>leave out the count 0</Chip>
        <EqSplit x={150} y={500} size={72} parts={[[T`1!,`, wf(scene, 1, 'one')], [T`2!,`, wf(scene, 1, 'two')], [T`3!,`, wf(scene, 1, 'three')], [T`4! \to`, wf(scene, 1, 'four')], [T`\text{no zeros}`, wf(scene, 1, 'no zeros')]]} />
        <Label x={150} y={660} start={zr + 4} center={false} size={60} color={OK}>0 shows up!</Label>
      </Win>
      {/* 25 */}
      <Win from={P[1]} to={PE[1]}>
        <Label x={150} y={320} start={lit} center={false} size={56}>every number, 0 to 24?</Label>
        <Board y={420} marks={marks} />
        <Chip x={960} y={710} center start={red + 10} color={RED} soft size={52}>4 of them are skipped</Chip>
      </Win>
      {/* 24 */}
      <Win from={P[2]} to={PE[2]}>
        <EqSplit x={150} y={380} size={80} parts={[[T`100! \to`, wf(scene, 3, 'stopped')], [T`24 \text{ zeros}`, wf(scene, 3, 'one hundred factorial', 2)]]} />
        <Chip x={150} y={560} start={wf(scene, 4, 'biggest')} color={AMB} soft size={56}>the biggest count, not how many</Chip>
      </Win>
      {/* 100 */}
      <Win from={P[3]} to={PE[3]}>
        <Chip x={150} y={310} start={wf(scene, 5, 'every factorial')} color={AMB} soft size={52} strike={wf(scene, 6, 'counts repeat')}>100 factorials = 100 counts?</Chip>
        {['five', 'six', 'seven', 'eight', 'nine'].map((w, i) => (
          <div key={w}>
            <Label x={210 + i * 170} y={450} start={wf(scene, 6, w)} size={64} weight={900}>{i + 5}!</Label>
            <Label x={210 + i * 170} y={535} start={wf(scene, 6, w)} size={56} color={MET}>↓</Label>
          </div>
        ))}
        <Label x={550} y={630} start={wf(scene, 6, 'exactly one')} size={56} color={C.muted}>1 zero each</Label>
        <Tok x={1150} y={540} n="1" start={wf(scene, 6, 'exactly one')} color={GRN} />
        <Label x={1250} y={545} start={wf(scene, 6, 'exactly one') + 8} center={false} size={52} color={OK}>one count</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={300} center start={wf(scene, 0, 'your turn')} end={at(scene, 1)} color={VIO} size={80}>bigger range!</Chip>
    <Win from={at(scene, 1)}>
      <QC y={240} w={1800} sz={64} variant m2={wf(scene, 1, 'one to one hundred fifty')} m3={wf(scene, 1, 'different numbers')} />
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
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const ans = w(2, 'thirty one');
  const end = lineEnd(scene, 2);
  const chk = w(3, 'check');
  const three = w(4, 'three fives'), two = w(4, 'two counts'), others = w(4, 'skip one');
  const hops: Hop[] = HOPS.map(([a, b, label], i) => {
    if (i < 4) return { a, b, label, at: chk + i * 8, faint: true, ringAt: [others + i * 4] };
    if (i === 4) return { a, b, label, at: three, ringAt: [two, two + 4] };
    return { a, b, label, at: others, ringAt: [others + 16] };
  });
  return (
    <>
      <EqSplit x={150} y={140} size={64} parts={[[T`150 \div 5 =`, w(0, 'over five')], [T`30`, w(0, 'thirty multiples')]]} />
      <Label x={750} y={150} start={w(0, 'new counts')} center={false} size={48} color={C.muted}>30 new counts</Label>
      <EqSplit x={150} y={235} size={64} parts={[[T`30 + 1 =`, w(1, 'thirty plus')], [f >= ans ? <Tex tex="31" size={72} color={OK} /> : <Tex tex="?" size={64} />, w(1, 'makes')]]} />
      <Label x={750} y={245} start={w(1, 'count zero')} center={false} size={48} color={C.muted}>(+1 for the count 0)</Label>
      <Badge x={1640} y={270} value="31" start={ans} />
      <Label x={1640} y={400} start={ans} size={52} color={OK}>counts</Label>
      <Confetti x={1330} y={400} start={end} seed={9} />
      <Chime start={end} />
      <EqSplit x={150} y={330} size={64} parts={[[T`150!\text{:}`, chk], [T`30 + 6 + 1`, w(3, 'thirty plus six')], [T`= 37 \text{ zeros}`, w(3, 'thirty seven')]]} />
      <Label x={1080} y={335} start={w(3, 'thirty plus six')} center={false} size={48} color={C.muted} w={400}>multiples of<br />5, 25, 125</Label>
      <EqSplit x={150} y={425} size={60} parts={[[T`125 = 5 \times 5 \times 5`, w(4, 'one hundred twenty five')], [T`\to \text{skips } 2`, two]]} lastColor={RED} />
      <Label x={1060} y={535} start={others} center={false} size={48} color={C.muted}>25, 50, 75, 100, 150: skip 1 each</Label>
      <EqSplit x={150} y={520} size={64} parts={[[T`38`, w(5, 'thirty eight')], [T`-\;7 =`, w(5, 'seven skips')], [T`31`, w(5, 'thirty one')]]} lastColor={GRN} />
      <Chip x={680} y={520} start={w(5, 'checks')} color={OK} size={48}>✓ it checks</Chip>
      <NumLine y={770} max={37} hops={hops} start={chk} />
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
        <Chip x={960} y={480} center start={wf(scene, 1, 'count the multiples')} color={VIO} size={64}>multiples of 5, + 1 for the count 0</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you later!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): n! with glowing zeros over three factorial cards with unknown endings. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', 'the', <span key="u" style={{ color: RED }}>Endings?</span>]}>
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
        {['1!', 'n!', '100!'].map((c) => (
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
