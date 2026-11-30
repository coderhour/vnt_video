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

export const SLUG = '2026-11-29-skipped-zero-counts';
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

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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

// ---------- the count board ----------
type Kind = 'n' | 'g' | 'r' | 'h';
type Marks = Record<number, [Kind, number][]>;
const addM = (m: Marks, n: number, k: Kind, s: number) => {
  (m[n] ||= []).push([k, s]);
  m[n].sort((a, b) => a[1] - b[1]);
};
const SKIPS = [5, 11, 17, 23, 29, 30, 36, 42, 48];
const kindOf = (m: [Kind, number][] | undefined, f: number): [Kind, number] => {
  let r: [Kind, number] = ['n', -100];
  if (m) for (const e of m) if (f >= e[1]) r = e;
  return r;
};
const cellStyle = (k: Kind): React.CSSProperties =>
  k === 'g' ? { background: 'rgba(33,196,93,0.22)', border: `4px solid ${OK}`, color: '#16813f' }
    : k === 'r' ? { background: 'rgba(239,67,67,0.14)', border: `4px solid ${RED}`, color: RED }
      : k === 'h' ? { background: 'transparent', border: '4px dashed #e3b0b0', color: '#e3b0b0' }
        : { background: NEU, border: '4px solid #cfd4e2', color: C.ink };

const Board: React.FC<{ x: number; y: number; n?: number; cols?: number; px?: number; py?: number; cw?: number; ch?: number; marks?: Marks; alpha?: number; start?: number; end?: number; shimmer?: number }> = ({
  x, y, n = 51, cols = 17, px = 95, py = 95, cw = 88, ch = 88, marks = {}, alpha = 1, start = 0, end = INF, shimmer = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: alpha * ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const [k, s] = kindOf(marks[i], f);
        const pp = k === 'n' ? 1 : Math.min(1.12, pop(f, s));
        const t = f - shimmer - i * 0.7;
        const sh = t > 0 && t < 20 ? Math.sin((Math.PI * t) / 20) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * px, top: y + Math.floor(i / cols) * py, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, letterSpacing: -1, transform: `scale(${pp * (1 + 0.06 * sh)})`, boxShadow: sh > 0.05 ? `0 0 ${14 * sh}px ${VIO}` : 'none', ...cellStyle(k) }}>{i}</div>
        );
      })}
    </div>
  );
};

/** One loose cell. */
const Box: React.FC<{ x: number; y: number; n: number; kind: Kind; start: number; end?: number; kindAt?: [Kind, number][] }> = ({ x, y, n, kind, start, end = INF, kindAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [k, s] = kindAt ? kindOf(kindAt, f) : [kind, start];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, transform: `scale(${Math.min(1.12, pop(f, k === kind ? start : s))})`, ...cellStyle(k === 'n' && !kindAt ? kind : k) }}>{n}</div>
  );
};

// ---------- the number line of counts, with hops ----------
const NX = (n: number) => 170 + n * 31.6;
type Hop = { a: number; b: number; label?: string; labelAt?: number; at: number; faint?: boolean; ringAt?: number[] };
const HOPS_ALL: [number, number, string][] = [[4, 6, '25!'], [10, 12, '50!'], [16, 18, '75!'], [22, 24, '100!'], [28, 31, '125!'], [35, 37, '150!'], [41, 43, '175!'], [47, 49, '200!']];
const hopsBefore = (k: number): Hop[] => HOPS_ALL.slice(0, k).map(([a, b]) => ({ a, b, at: -100, faint: true, ringAt: Array.from({ length: b - a - 1 }, () => -100) }));
const NumLine: React.FC<{ y: number; hops: Hop[]; end?: number }> = ({ y, hops, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const y0 = y - 14;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: NX(0) - 10, top: y - 4, width: NX(50) - NX(0) + 20, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: 51 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k) - 2, top: y - (k % 5 === 0 ? 16 : 9), width: 4, height: k % 5 === 0 ? 32 : 18, borderRadius: 2, background: MET }} />
      ))}
      {Array.from({ length: 11 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k * 5) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{k * 5}</div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {hops.map((h, i) => {
          const ax = NX(h.a), bx = NX(h.b), hh = 95;
          const p = ease(f, h.at, 16);
          const col = h.faint ? 'rgba(12,194,129,0.38)' : GRN;
          return (
            <g key={i}>
              <path d={`M ${ax} ${y0} C ${ax} ${y0 - hh} ${bx} ${y0 - hh} ${bx} ${y0}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" />
              {p > 0.85 && <polygon points={`${bx - 14},${y0 - 24} ${bx + 14},${y0 - 24} ${bx},${y0 + 2}`} fill={col} />}
              {f >= h.at && <circle cx={ax} cy={y} r={13} fill={col} />}
              {p > 0.85 && <circle cx={bx} cy={y} r={13} fill={col} />}
              {(h.ringAt ?? []).map((ra, j) => {
                const sc = f >= ra ? 0.6 + 0.4 * Math.min(1.25, pop(f, ra)) : 0;
                return <circle key={j} cx={NX(h.a + 1 + j)} cy={y} r={24 * sc} fill="rgba(239,67,67,0.18)" stroke={h.faint ? 'rgba(239,67,67,0.4)' : RED} strokeWidth={6} />;
              })}
            </g>
          );
        })}
      </svg>
      {hops.map((h, i) => h.label && (
        <div key={i} style={{ position: 'absolute', left: (NX(h.a) + NX(h.b)) / 2 - 90, width: 180, textAlign: 'center', top: y0 - 71 - 62, fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, h.labelAt ?? h.at, 8) }}>{h.label}</div>
      ))}
    </div>
  );
};

// ---------- zero tiles (the trailing zeros of a factorial) ----------
const ZTile: React.FC<{ x: number; y: number; start: number; w?: number; h?: number; fs?: number; glow?: boolean; end?: number }> = ({ x, y, start, w = 130, h = 150, fs = 100, glow = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = glow ? 10 + 10 * Math.sin(f / 6) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: `0 0 ${g}px ${OK}` }}>0</div>
  );
};

// ---------- question card and the five value chips ----------
const nf = T`n!`;
const QC: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; max?: string; hi?: number; short?: boolean }> = ({
  x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, max = '50', hi = INF, short = false,
}) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {!short && <>Here, <Tex tex={nf} size={sz} /> means {mk(m1, <Tex tex={T`1 \cdot 2 \cdot 3 \cdots n`} size={sz} />)}. </>}
      How many {short ? '' : 'of the '}whole numbers from {mk(m2, <>0 to {hi < INF ? <span style={{ color: VIO, fontWeight: 900 }}>{max}</span> : max}</>)} are {mk(m3, 'NOT the number of zeros')} at the end of any <Tex tex={nf} size={sz} />?
    </div>
  );
};
const CHOICES = ['7', '8', '9', '10', '11'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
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
  const zs = wf(scene, 0, 'zeros');
  return (
    <>
      <Board x={152} y={570} alpha={0.3} />
      <div style={{ position: 'absolute', left: 150, top: 170, width: 1620, height: 360, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }} />
      <Chip x={190} y={190} start={0} color={VIO} soft size={48}>Sam</Chip>
      <Eq x={290} y={290} start={wf(scene, 0, 'each factorial')} tex={nf} size={150} />
      <Label x={640} y={300} start={wf(scene, 0, 'each factorial', 1)} size={120} weight={900} color={MET}>→</Label>
      <Label x={790} y={290} start={zs - 4} size={110} weight={900} color={MET} center={false}>…</Label>
      <ZTile x={900} y={280} start={zs} />
      <ZTile x={1050} y={280} start={zs + 7} />
      <ZTile x={1200} y={280} start={zs + 14} />
      <Chip x={1360} y={345} start={wf(scene, 0, 'which counts')} color={VIO} size={56}>zeros: ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['seven', 'eight', 'nine', 'ten', 'eleven'].map((w) => wf(scene, 4, w));
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 62, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, 0, 12) * (1 - ease(f, scene.frames - 60, 12)) }}>
        <Tex tex={nf} size={60} />
        <span style={{ fontSize: 56, fontWeight: 900, color: MET }}>→ …</span>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 54, height: 66, borderRadius: 12, boxSizing: 'border-box', border: `4px solid ${OK}`, background: 'rgba(33,196,93,0.18)', color: '#16813f', fontSize: 48, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>0</span>)}
      </div>
      <QC y={170} w={1800} sz={50} m1={wf(scene, 1, 'one times two')} m2={wf(scene, 2, 'zero to fifty')} m3={wf(scene, 3, 'not the number')} />
      <ChoiceRow x={150} y={640} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Basket: React.FC = () => (
  <svg width={64} height={56} viewBox="0 0 64 56"><path d="M6 20 H58 L52 52 H12 Z" fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" /><path d="M18 20 L28 6 M46 20 L36 6" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></svg>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const dim = 1 - ease(f, L2, 10);
  const a1 = wf(scene, 0, 'every n'), a2 = wf(scene, 0, 'count the zeros'), a3 = wf(scene, 0, 'collect');
  return (
    <>
      <QC y={120} w={1800} sz={48} m1={INF} />
      <ChoiceRow x={150} y={300} size={48} />
      <Win from={0} to={L2}>
        <Chip x={150} y={415} start={a1} color={VIO} soft size={48}>every <Tex tex={T`n`} size={48} /></Chip>
        <Label x={440} y={420} start={a2 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
        <Chip x={520} y={415} start={a2} color={VIO} soft size={48}>count the zeros of <Tex tex={nf} size={48} /></Chip>
        <Label x={1135} y={420} start={a3 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
        <Chip x={1220} y={415} start={a3} color={VIO} size={48}><Basket />collected counts</Chip>
      </Win>
      <Chip x={960} y={415} center start={wf(scene, 1, 'which numbers')} color={VIO} size={56}>Which cells are never collected?</Chip>
      <Board x={152} y={560} alpha={0.3 + 0.7 * ease(f, 0, 30)} shimmer={wf(scene, 1, 'zero to fifty')} />
      {dim < 0 && null}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: fives ----------
const Fives: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const marks: Marks = {};
  addM(marks, 1, 'g', wf(scene, 2, 'in one zero'));
  addM(marks, 2, 'g', wf(scene, 2, 'in two'));
  addM(marks, 3, 'g', wf(scene, 2, 'each multiple'));
  addM(marks, 4, 'g', wf(scene, 2, 'in four'));
  const tw = Array.from({ length: 14 }, (_, i) => wf(scene, 1, 'twos') + i * 2);
  const fv = sq(scene, 1, 'fives');
  return (
    <>
      <Board x={152} y={560} marks={marks} />
      <Win from={0} to={L3}>
        <ZTile x={150} y={140} start={wf(scene, 0, 'zero at')} w={90} h={110} fs={70} />
        <EqSplit x={290} y={158} size={72} parts={[[T`10 =`, wf(scene, 0, 'every ten')], [T`2 \times`, wf(scene, 0, 'a two')], [T`5`, wf(scene, 0, 'a five')]]} lastColor={GRN} />
        {tw.map((s, i) => <Tok key={i} x={150 + i * 78} y={290} n="2" start={s} color={VIO} />)}
        {[0, 1, 2].map((i) => <Tok key={i} x={150 + i * 78} y={385} n="5" start={fv[0] + i * 3} color={GRN} />)}
        <Chip x={1280} y={335} start={wf(scene, 1, 'decide')} color={GRN} size={52}>fives decide</Chip>
        <Eq x={150} y={470} start={wf(scene, 1, 'count the fives')} tex={T`\text{zeros} = \text{number of } 5\text{s}`} size={64} />
      </Win>
      <EqSplit x={150} y={150} size={68} parts={[[T`5! \to`, wf(scene, 2, 'five factorial')], [T`1 \text{ zero}`, wf(scene, 2, 'in one zero', 1)]]} />
      <EqSplit x={150} y={245} size={68} parts={[[T`10! \to`, wf(scene, 2, 'ten factorial')], [T`2`, wf(scene, 2, 'in two')]]} />
      <EqSplit x={150} y={340} size={68} parts={[[T`20! \to`, wf(scene, 2, 'twenty factorial')], [T`4`, wf(scene, 2, 'in four')]]} />
      <Chip x={850} y={245} start={wf(scene, 2, 'each multiple')} color={GRN} soft size={52}>each multiple of 5 adds a 5</Chip>
    </>
  );
};

// ---------- solution 1: jumps ----------
const BASE_G: Marks = {};
const withG = (): Marks => {
  const m: Marks = {};
  [1, 2, 3, 4].forEach((n) => addM(m, n, 'g', -100));
  return m;
};
void BASE_G;
const Jump: SceneComponent = ({ scene }) => {
  const marks = withG();
  const tok = sq(scene, 0, 'two fives');
  const h1 = wf(scene, 1, 'jumps'), h2 = wf(scene, 2, 'ten to twelve'), h3 = wf(scene, 3, 'skips'), h4 = wf(scene, 3, 'skips', 0, 0, 1);
  addM(marks, 5, 'r', wf(scene, 1, 'over five', 1));
  addM(marks, 11, 'r', wf(scene, 2, 'skipping eleven', 1));
  addM(marks, 17, 'r', wf(scene, 3, 'seventeen') + 4);
  addM(marks, 23, 'r', wf(scene, 3, 'twenty three', 1) + 4);
  const hops: Hop[] = [
    { a: 4, b: 6, label: '25!', labelAt: wf(scene, 1, 'twenty five'), at: h1, ringAt: [wf(scene, 1, 'over five')] },
    { a: 10, b: 12, label: '50!', labelAt: wf(scene, 2, 'fifty'), at: h2, ringAt: [wf(scene, 2, 'skipping')] },
    { a: 16, b: 18, label: '75!', labelAt: wf(scene, 3, 'seventy five'), at: h3, ringAt: [wf(scene, 3, 'seventeen')] },
    { a: 22, b: 24, label: '100!', labelAt: wf(scene, 3, 'one hundred'), at: h4, ringAt: [wf(scene, 3, 'twenty three')] },
  ];
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`25 =`, wf(scene, 0, 'twenty five')], [T`5 \times`, wf(scene, 0, 'five times five')], [T`5`, wf(scene, 0, 'five times five', 2)]]} />
      <Tok x={160} y={230} n="5" start={tok[0]} color={GRN} />
      <Tok x={245} y={230} n="5" start={tok[1]} color={GRN} />
      <EqSplit x={900} y={135} size={64} parts={[[T`24! \to`, wf(scene, 1, 'twenty four')], [T`4 \text{ zeros}`, wf(scene, 1, 'in four')]]} />
      <EqSplit x={900} y={215} size={64} parts={[[T`25! \to`, wf(scene, 1, 'twenty five')], [T`6`, wf(scene, 1, 'in six')]]} />
      <Board x={152} y={315} marks={marks} />
      <NumLine y={740} hops={hops} />
    </>
  );
};

// ---------- solution 1: 125 ----------
const S125: SceneComponent = ({ scene }) => {
  const marks = withG();
  SKIPS.slice(0, 4).forEach((n) => addM(marks, n, 'r', -100));
  const tk = sq(scene, 0, 'five times five times five');
  addM(marks, 29, 'r', wf(scene, 1, 'twenty nine', 1));
  addM(marks, 30, 'r', wf(scene, 1, 'and thirty', 1));
  addM(marks, 36, 'r', wf(scene, 2, 'thirty six', 1));
  addM(marks, 42, 'r', wf(scene, 2, 'forty two', 1));
  addM(marks, 48, 'r', wf(scene, 2, 'forty eight', 1));
  const hops: Hop[] = [
    ...hopsBefore(4),
    { a: 28, b: 31, label: '125!', labelAt: wf(scene, 1, 'thirty one', 1), at: wf(scene, 1, 'to thirty one'), ringAt: [wf(scene, 1, 'twenty nine', 1), wf(scene, 1, 'and thirty', 1)] },
    { a: 35, b: 37, label: '150!', labelAt: wf(scene, 2, 'hundred fifty', 1), at: wf(scene, 2, 'skips'), ringAt: [wf(scene, 2, 'thirty six', 1)] },
    { a: 41, b: 43, label: '175!', labelAt: wf(scene, 2, 'seventy five', 1), at: wf(scene, 2, 'skips', 0, 0, 1), ringAt: [wf(scene, 2, 'forty two', 1)] },
    { a: 47, b: 49, label: '200!', labelAt: wf(scene, 2, 'two hundred', 1), at: wf(scene, 2, 'skips', 0, 0, 2), ringAt: [wf(scene, 2, 'forty eight', 1)] },
  ];
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`125 =`, wf(scene, 0, 'twenty five', 1)], [T`5`, wf(scene, 0, 'five times five times five')], [T`\times 5`, tk[2]], [T`\times 5`, tk[4]]]} />
      {tk.filter((_, i) => i % 2 === 0).map((s, i) => <Tok key={i} x={160 + i * 85} y={225} n="5" start={s} color={GRN} />)}
      <Chip x={470} y={228} start={wf(scene, 0, 'three fives')} color={VIO} soft size={48}>3 fives</Chip>
      <Board x={152} y={315} marks={marks} />
      <NumLine y={740} hops={hops} />
    </>
  );
};

// ---------- solution 1: where to stop ----------
const Stop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hops: Hop[] = [...hopsBefore(8), { a: 49, b: 50, at: wf(scene, 1, 'exactly fifty', 1) }];
  const fl = wf(scene, 1, 'with no', 1);
  return (
    <>
      <Eq x={1000} y={130} start={wf(scene, 0, 'two hundred factorial')} tex={T`\text{in } 200!`} size={68} />
      <EqSplit x={150} y={150} size={64} parts={[[T`40`, wf(scene, 0, 'forty')], [T`\text{ multiples of } 5`, wf(scene, 0, 'multiples of five')]]} />
      <EqSplit x={150} y={250} size={64} parts={[[T`8`, wf(scene, 0, 'eight')], [T`\text{ of } 25`, wf(scene, 0, 'of twenty five')]]} />
      <EqSplit x={150} y={350} size={64} parts={[[T`1`, wf(scene, 0, 'and one')], [T`\text{ of } 125`, wf(scene, 0, 'one hundred twenty five', 2)]]} />
      <EqSplit x={1000} y={230} size={64} parts={[[T`40 + 8 + 1 =`, wf(scene, 1, "that's")], [T`49`, wf(scene, 1, 'forty nine', 1)]]} lastColor={GRN} />
      <EqSplit x={1000} y={330} size={64} parts={[[T`205! \to`, wf(scene, 1, 'two hundred five', 2)], [T`50`, wf(scene, 1, 'exactly fifty', 1)]]} lastColor={GRN} />
      <Chip x={1480} y={330} start={fl} color={OK} size={48}>no skip</Chip>
      <NumLine y={700} hops={hops} />
      {f >= fl + 4 && (
        <div style={{ position: 'absolute', left: NX(50) - 150, top: 450, opacity: ease(f, fl + 4, 8), transform: `translateY(${(1 - ease(f, fl + 4, 10)) * -20}px)` }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '6px 26px', fontSize: 52, fontWeight: 900, width: 'fit-content', marginLeft: 70 }}>STOP</div>
          <div style={{ width: 8, height: 70, background: RED, marginLeft: 150, borderRadius: 4 }} />
        </div>
      )}
    </>
  );
};

// ---------- solution 1: the count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const sp = sq(scene, 0, 'five eleven seventeen three nine thirty six two eight');
  const marks: Marks = {};
  const items = [5, 11, 17, 23, 29, 30, 36, 42, 48];
  items.forEach((n, i) => { addM(marks, n, 'r', -100); addM(marks, n, 'h', sp[i]); });
  const nine = wf(scene, 2, 'nine');
  const q = wf(scene, 1, 'number');
  return (
    <>
      <Board x={152} y={330} marks={marks} />
      {items.map((n, i) => <Tok key={n} x={150 + i * 140} y={640} n={n} start={sp[i]} color={RED} />)}
      {f >= q && f < nine && (
        <div style={{ position: 'absolute', left: 1560, top: 625, width: 120, height: 100, borderRadius: 999, background: C.card, border: `5px solid ${VIO}`, color: VIO, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, q))})` }}>?</div>
      )}
      {f >= nine && (
        <div style={{ position: 'absolute', left: 1560, top: 625, width: 120, height: 100, borderRadius: 999, background: OK, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.15, pop(f, nine))})`, boxShadow: '0 10px 30px rgba(33,196,93,0.35)' }}>9</div>
      )}
      <ChoiceRow x={150} y={745} size={52} start={wf(scene, 1, 'number')} greenAt={end} />
      <Confetti x={1620} y={500} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Stairs: React.FC<{ start: number; end: number; ups: number[]; upAt: number }> = ({ start, end, ups, upAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Z = [0, 1, 2, 3, 4, 6];
  const X0 = 1020, DX = 120, Y0 = 810, DY = 44;
  const pts: [number, number][] = [];
  Z.forEach((z, i) => { if (i > 0) pts.push([i, Z[i - 1]]); pts.push([i, z]); });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={X0 - 20} y1={Y0} x2={X0 + 6 * DX} y2={Y0} stroke={MET} strokeWidth={6} />
        <line x1={X0 - 20} y1={Y0} x2={X0 - 20} y2={Y0 - 6 * DY - 20} stroke={MET} strokeWidth={6} />
        {Z.map((z, i) => {
          if (i === 0) return <line key={i} x1={X0 - 20} y1={Y0 - z * DY} x2={X0 + DX * 0.5} y2={Y0 - z * DY} stroke={GRN} strokeWidth={9} strokeLinecap="round" />;
          const p = ease(f, ups[i - 1], 12);
          const xa = X0 + DX * (i - 0.5), xb = X0 + DX * (i + 0.5);
          return (
            <g key={i} opacity={p}>
              <line x1={xa} y1={Y0 - Z[i - 1] * DY} x2={xa} y2={Y0 - z * DY} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
              <line x1={xa} y1={Y0 - z * DY} x2={xb} y2={Y0 - z * DY} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: X0 + 3 * DX + 30, top: Y0 - 6 * DY - 20, fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, upAt, 10) }}>UP</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const marks: Marks = {};
  addM(marks, 0, 'g', wf(scene, 1, 'zero shows'));
  const sweep = wf(scene, 4, 'forty two', 1);
  let c = 0;
  for (let n = 1; n <= 50; n++) if (!SKIPS.includes(n)) addM(marks, n, 'g', sweep + (c++) * 1);
  const flash = wf(scene, 5, 'leaves nine', 1);
  SKIPS.forEach((n, i) => addM(marks, n, 'r', flash + i * 2));
  const ups = sq(scene, 2, 'multiples of five').slice(0, 1).concat([0, 1, 2, 3].map((i) => wf(scene, 2, 'multiples') + 14 * (i + 1)));
  return (
    <>
      <Board x={152} y={125} marks={marks} />
      <Win from={0} to={L2}>
        <Chip x={150} y={440} start={wf(scene, 0, 'count the numbers')} color={GRN} size={52}>count what DOES show up</Chip>
        <Chip x={1010} y={440} start={wf(scene, 0, 'take them away')} color={VIO} soft size={52}>then subtract</Chip>
      </Win>
      <EqSplit x={150} y={430} size={60} parts={[[T`0 \text{ to } 50:`, wf(scene, 1, 'zero to fifty')], [T`51 \text{ numbers}`, wf(scene, 1, 'fifty one')]]} />
      <EqSplit x={1250} y={430} size={60} parts={[[T`4! =`, wf(scene, 1, 'four factorial')], [T`24`, wf(scene, 1, 'twenty four', 1)]]} />
      <Chip x={150} y={525} start={wf(scene, 2, 'each one')} end={L4} color={GRN} soft size={48}>each multiple of 5 → a new count</Chip>
      <Stairs start={L3 - 2} end={L5} ups={ups} upAt={wf(scene, 2, 'goes up', 1)} />
      <Label x={150} y={525} start={wf(scene, 3, 'from five to two hundred five')} center={false} size={48} color={C.muted}>multiples of 5 from 5 to 205</Label>
      <EqSplit x={150} y={585} size={60} parts={[[T`205 \div 5`, wf(scene, 3, 'over five')], [T`= 41`, wf(scene, 3, 'forty one')]]} />
      <EqSplit x={150} y={665} size={60} parts={[[T`1 + 41 =`, wf(scene, 4, 'add one')], [T`42`, wf(scene, 4, 'forty two')]]} />
      <Label x={640} y={676} start={wf(scene, 4, 'count zero')} center={false} size={48} color={C.muted}>(the 1 is for 0)</Label>
      <EqSplit x={150} y={745} size={60} parts={[[T`51 -`, wf(scene, 5, 'fifty one')], [T`42 =`, wf(scene, 5, 'forty two')], [T`9`, wf(scene, 5, 'nine')]]} lastColor={GRN} />
      <Chip x={1020} y={545} start={wf(scene, 6, 'pick')} color={VIO} size={54}>When to use it</Chip>
      <Chip x={1020} y={640} start={wf(scene, 6, 'big')} color={GRN} soft size={54}>big range</Chip>
      <Label x={1020} y={735} start={wf(scene, 6, 'listing')} center={false} w={780} size={48} color={RED}>listing every skip takes forever</Label>
      {L7 < 0 && L6 < 0 && null}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 6)];
  const PE = [at(scene, 2), at(scene, 4), at(scene, 6), scene.frames];
  const vals = ['10', '8', '7', '11'];
  const hdrAt = [wf(scene, 0, 'ten'), wf(scene, 2, 'eight'), wf(scene, 4, 'seven'), wf(scene, 6, 'eleven')];
  const cur = f >= P[3] ? 3 : f >= P[2] ? 2 : f >= P[1] ? 1 : 0;
  const zr = wf(scene, 1, 'zero shows');
  const mk = (...a: [Kind, number][]) => a;
  return (
    <>
      <Card x={100} y={160} w={1720} h={670} start={0} />
      {vals.map((v, i) => f >= hdrAt[i] && (
        <div key={v} style={{ opacity: i === cur ? 1 : 0.3 }}>
          <Chip x={150 + [0, 190, 350, 510][i]} y={185} start={hdrAt[i]} color={RED} size={60}>{v}</Chip>
        </div>
      ))}
      {/* 10 */}
      <Win from={0} to={PE[0]}>
        <Chip x={150} y={310} start={wf(scene, 0, 'calling zero')} color={AMB} soft size={50} strike={wf(scene, 1, 'zero shows')}>0 counted as missing</Chip>
        <EqSplit x={150} y={420} parts={[[T`9 + 1 =`, wf(scene, 0, 'missing count')], [T`10`, wf(scene, 0, 'count')]]} />
        <EqSplit x={150} y={520} parts={[[T`1!,`, wf(scene, 1, 'one')], [T`2!,`, wf(scene, 1, 'two')], [T`3!,`, wf(scene, 1, 'three')], [T`4! \to`, wf(scene, 1, 'four')], [T`\text{no zeros}`, wf(scene, 1, 'no zeros')]]} />
        <Box x={150} y={625} n={0} kind="g" start={zr} />
        <Label x={270} y={645} start={zr + 4} center={false} size={50} color={OK}>0 shows up</Label>
      </Win>
      {/* 8 */}
      <Win from={P[1]} to={PE[1]}>
        <Chip x={150} y={310} start={wf(scene, 2, 'one hundred twenty five')} color={AMB} soft size={50} strike={wf(scene, 3, 'skips')}>125 gets just 1 skip</Chip>
        <EqSplit x={150} y={420} parts={[[T`\text{multiples of } 25: \ 1 \text{ skip each} \to 8`, wf(scene, 2, 'multiples of')]]} />
        <Box x={400} y={600} n={28} kind="g" start={wf(scene, 3, 'jump')} />
        <Box x={500} y={600} n={29} kind="n" start={wf(scene, 3, 'jump')} kindAt={mk(['n', 0], ['r', wf(scene, 3, 'twenty nine', 1)])} />
        <Box x={600} y={600} n={30} kind="n" start={wf(scene, 3, 'jump')} kindAt={mk(['n', 0], ['r', wf(scene, 3, 'and thirty', 1)])} />
        <Box x={700} y={600} n={31} kind="g" start={wf(scene, 3, 'jump')} />
        <Label x={575} y={520} start={wf(scene, 3, 'by three')} size={50} color={GRN}>+3</Label>
      </Win>
      {/* 7 */}
      <Win from={P[2]} to={PE[2]}>
        <Chip x={150} y={310} start={wf(scene, 4, 'that slip')} color={AMB} soft size={50}>same slip</Chip>
        <Chip x={500} y={310} start={wf(scene, 4, 'before')} color={AMB} soft size={50} strike={wf(scene, 5, 'skipped')}>stop before 200</Chip>
        <EqSplit x={150} y={420} parts={[[T`\text{multiples of } 25 \text{ below } 200\text{: } 1 \text{ skip each} \to 7`, wf(scene, 4, 'two hundred')]]} />
        <Box x={400} y={600} n={47} kind="g" start={wf(scene, 5, 'forty seven', 1)} />
        <Box x={500} y={600} n={48} kind="n" start={wf(scene, 5, 'forty seven', 1)} kindAt={mk(['n', 0], ['r', wf(scene, 5, 'forty eight', 1)])} />
        <Box x={600} y={600} n={49} kind="g" start={wf(scene, 5, 'forty nine', 1)} />
        <Label x={500} y={520} start={wf(scene, 5, 'two hundred')} size={50} color={GRN}>200!</Label>
      </Win>
      {/* 11 */}
      <Win from={P[3]} to={PE[3]}>
        <Chip x={150} y={310} start={wf(scene, 6, 'fifty')} color={AMB} soft size={50} strike={wf(scene, 7, 'shows')}>0 and 50 called missing</Chip>
        <EqSplit x={150} y={420} parts={[[T`9 + 1`, wf(scene, 6, 'called')], [T`+ 1`, wf(scene, 6, 'fifty')], [T`= 11`, wf(scene, 6, 'looked')]]} />
        <EqSplit x={150} y={520} parts={[[T`205! \to`, wf(scene, 7, 'two hundred five', 2)], [T`50 \text{ zeros}`, wf(scene, 7, 'exactly fifty', 1)]]} />
        <Box x={150} y={625} n={50} kind="g" start={wf(scene, 7, 'shows')} />
        <Label x={270} y={645} start={wf(scene, 7, 'shows') + 4} center={false} size={50} color={OK}>50 shows up</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board x={70} y={335} n={101} px={105} py={80} cw={98} ch={74} />
    <Chip x={960} y={200} center start={wf(scene, 0, 'bigger')} end={at(scene, 1)} color={VIO} size={72}>bigger range!</Chip>
    <Win from={at(scene, 1)}>
      <QC y={135} w={1800} sz={50} short max="100" hi={wf(scene, 1, 'one hundred')} m2={wf(scene, 1, 'zero to one hundred')} m3={wf(scene, 1, 'not the number')} x={60} />
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QC y={170} w={1240} sz={48} short max="100" hi={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Swap: React.FC<{ a: string; b: string; at: number }> = ({ a, b, at: s }) => {
  const f = useCurrentFrame();
  return f >= s ? <Tex tex={b} size={60} color={OK} /> : <Tex tex={a} size={60} />;
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ex = [w(4, 'one hundred twenty five', 2), w(4, 'two hundred fifty', 2), w(4, 'three hundred seventy five', 3)];
  return (
    <>
      <Chip x={150} y={150} start={w(0, 'reach')} color={VIO} soft size={50}>when does it reach 100?</Chip>
      <EqSplit x={150} y={240} size={60} parts={[[T`400! :`, w(0, 'four hundred')], [T`80`, w(0, 'eighty')], [T`+ 16`, w(0, 'sixteen')], [T`+ 3`, w(0, 'plus three', 1)], [T`= 99 \text{ zeros}`, w(0, 'ninety nine', 1)]]} />
      <Label x={1030} y={252} start={w(0, 'eighty')} center={false} size={48} color={C.muted}>÷ 5, ÷ 25, ÷ 125</Label>
      <EqSplit x={150} y={335} size={60} parts={[[T`405! \to`, w(1, 'four hundred five', 2)], [T`100`, w(1, 'one hundred', 1)]]} lastColor={GRN} />
      <Chip x={620} y={337} start={w(1, 'exactly')} color={OK} size={48}>no skip</Chip>
      <EqSplit x={150} y={430} size={60} parts={[[T`405 \div 5 =`, w(1, "that's")], [T`81`, w(1, 'eighty one', 1)]]} />
      <Label x={150} y={505} start={w(1, 'new counts')} center={false} size={48} color={C.muted}>81 new counts</Label>
      <EqSplit x={150} y={585} size={60} parts={[[T`1 + 81 =`, w(2, 'counting zero')], [T`82`, w(2, 'eighty two', 1)]]} />
      <EqSplit x={150} y={675} size={60} parts={[[T`101 -`, w(2, 'minus')], [T`82 =`, w(2, 'eighty two', 1, 0, 1)], [<Swap key="s" a="?" b="19" at={L4} />, w(2, 'is')]]} />
      <Badge x={1600} y={290} value="19" start={end} />
      <Label x={1600} y={430} start={end} size={52} color={OK}>19 numbers</Label>
      <Confetti x={1600} y={290} start={end} seed={9} />
      <EqSplit x={1000} y={560} size={60} parts={[[T`16 +`, w(4, 'sixteen')], [T`3 =`, w(4, 'plus three', 1)], [T`19`, w(4, 'seventy five', 1, 0, 0) + 12]]} lastColor={GRN} />
      <Label x={1000} y={645} start={w(4, 'multiples of')} center={false} size={48} color={C.muted}>multiples of 25</Label>
      <Label x={1000} y={715} start={w(4, 'extra skips')} center={false} size={48} color={C.muted}>extra:</Label>
      <Chip x={1170} y={710} start={ex[0]} color={VIO} soft size={48}>125</Chip>
      <Chip x={1330} y={710} start={ex[1]} color={VIO} soft size={48}>250</Chip>
      <Chip x={1490} y={710} start={ex[2]} color={VIO} soft size={48}>375</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'zeros come')} end={L2} w={1500} size={68} weight={900}>Zeros come at multiples of 5.</Label>
      <Label x={960} y={410} start={wf(scene, 0, 'each extra')} end={L2} w={1500} size={64} weight={800} color={GRN}>Each extra 5 makes the count skip a number.</Label>
      <Label x={960} y={230} start={wf(scene, 1, 'count the extra')} end={L3 + 400} w={1500} size={68} weight={900} color={GRN}>Count the extra 5s,</Label>
      <Label x={960} y={410} start={wf(scene, 1, 'count the numbers')} end={L3 + 400} w={1500} size={64} weight={800}>or count what shows up and subtract.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Count the skips!" />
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
  'sol1-125': S125,
  'sol1-stop': Stop,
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

// YouTube thumbnail (`<slug>-thumb`): the factorial odometer with glowing zeros and the 0-50 board under a "?". No answer, no marks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Missing', 'From', <span key="u" style={{ color: RED }}>0–50?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 100, fontWeight: 900 }}>n!</span>
        <span style={{ fontSize: 70, fontWeight: 900, color: MET, margin: '0 6px' }}>=</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 18px ${OK}` }}>0</div>
        ))}
      </div>
      <div style={{ position: 'relative', width: 646, height: 114 }}>
        {Array.from({ length: 51 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: (i % 17) * 38, top: Math.floor(i / 17) * 38, width: 34, height: 34, borderRadius: 8, background: NEU, border: '3px solid #cfd4e2', boxSizing: 'border-box' }} />
        ))}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: VIO, textShadow: '0 0 0 #fff, 4px 4px 0 #fff, -4px -4px 0 #fff, 4px -4px 0 #fff, -4px 4px 0 #fff, 0 8px 20px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
void rc;
void W;
