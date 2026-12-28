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

export const SLUG = '2026-12-24-zero-counts-never-seen';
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: C.ink }}>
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
const SKIPS = [5, 11, 17, 23, 29, 30];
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

/** The board of zero counts 1..n (cell i shows i). */
const Board: React.FC<{ x?: number; y: number; n?: number; cols?: number; px?: number; py?: number; cw?: number; ch?: number; marks?: Marks; alpha?: number; shimmer?: number }> = ({
  x = 152, y, n = 30, cols = 10, px = 162, py = 90, cw = 150, ch = 80, marks = {}, alpha = 1, shimmer = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: alpha * ease(f, 0, 10) }}>
      {Array.from({ length: n }, (_, i) => {
        const [k, s] = kindOf(marks[i + 1], f);
        const pp = 0.8 + 0.2 * (k === 'n' ? 1 : pop(f, s)); // a marked cell bounces, it never vanishes
        const t = f - shimmer - i * 1.2;
        const sh = t > 0 && t < 20 ? Math.sin((Math.PI * t) / 20) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * px, top: y + Math.floor(i / cols) * py, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, letterSpacing: -1, transform: `scale(${pp * (1 + 0.06 * sh)})`, boxShadow: sh > 0.05 ? `0 0 ${14 * sh}px ${VIO}` : 'none', ...cellStyle(k) }}>{i + 1}</div>
        );
      })}
    </div>
  );
};
const BOARD60 = { n: 60, cols: 15, px: 108, py: 82, cw: 100, ch: 74 };

/** One loose cell. */
const Box: React.FC<{ x: number; y: number; n: number; kind: Kind; start: number; end?: number; kindAt?: [Kind, number][] }> = ({ x, y, n, kind, start, end = INF, kindAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [k, s] = kindAt ? kindOf(kindAt, f) : [kind, start];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, transform: `scale(${Math.min(1.12, pop(f, start)) * (k === kind || s <= start ? 1 : 0.8 + 0.2 * pop(f, s))})`, ...cellStyle(k === 'n' && !kindAt ? kind : k) }}>{n}</div>
  );
};

// ---------- the number line of counts (0 to 32), with hops ----------
const NX = (n: number) => 130 + n * 54;
type Hop = { a: number; b: number; label?: string; labelAt?: number; at: number; faint?: boolean; ringAt?: number[] };
const HOPS_ALL: [number, number][] = [[4, 6], [10, 12], [16, 18], [22, 24], [28, 31]];
const hopsBefore = (k: number): Hop[] => HOPS_ALL.slice(0, k).map(([a, b]) => ({ a, b, at: -100, faint: true, ringAt: Array.from({ length: b - a - 1 }, () => -100) }));
/** `extra` = more numbers under the line: [n, frame]. */
const NumLine: React.FC<{ y: number; hops: Hop[]; extra?: [number, number][] }> = ({ y, hops, extra = [] }) => {
  const f = useCurrentFrame();
  const y0 = y - 14;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: NX(0) - 10, top: y - 4, width: NX(32) - NX(0) + 20, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: 33 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k) - 2, top: y - (k % 5 === 0 ? 16 : 9), width: 4, height: k % 5 === 0 ? 32 : 18, borderRadius: 2, background: MET }} />
      ))}
      {Array.from({ length: 7 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k * 5) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{k * 5}</div>
      ))}
      {extra.map(([n, s]) => (
        <div key={n} style={{ position: 'absolute', left: NX(n) - 60 + (n === 31 ? 18 : 0), top: y + 22, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, s, 8) }}>{n}</div>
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
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Sheet: React.FC<{ y: number; w: number; sz: number; children: React.ReactNode }> = ({ y, w, sz, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>{children}</div>;
};
const QC: React.FC<{ w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const t = (s: string) => <Tex tex={s} size={48} />;
  return (
    <Sheet y={150} w={w} sz={48}>
      Here {mk(m1, <>{t(nf)} means {t(T`1 \times 2 \times \cdots \times n`)}</>)}. For how many whole numbers {mk(m2, <>{t('k')} from {'1\u00a0to\u00a030'}</>)} is there {mk(m3, <>no positive integer {t('n')}</>)} such that {t(nf)} ends in {mk(m4, <>exactly {t('k')} zeros</>)}?
    </Sheet>
  );
};
const QC60: React.FC<{ y: number; w: number; m2?: number; m3?: number }> = ({ y, w, m2 = INF, m3 = INF }) => (
  <Sheet y={y} w={w} sz={50}>
    How many whole numbers from {mk(m2, <>1 to <span style={{ color: VIO, fontWeight: 900 }}>60</span></>)} are {mk(m3, 'NOT the number of zeros')} at the end of any <Tex tex={nf} size={50} />?
  </Sheet>
);
const CHOICES = ['4', '5', '6', '7', '8'];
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

const Odometer: React.FC = () => (
  <div style={{ position: 'absolute', left: 960, top: 58, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
    <Tex tex={nf} size={60} />
    <span style={{ fontSize: 56, fontWeight: 900, color: MET }}>→ …</span>
    {[0, 1, 2].map((i) => <span key={i} style={{ width: 54, height: 66, borderRadius: 12, boxSizing: 'border-box', border: `4px solid ${OK}`, background: 'rgba(33,196,93,0.18)', color: '#16813f', fontSize: 48, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>0</span>)}
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zs = wf(scene, 0, 'zeros'), nn = wf(scene, 0, 'factorial');
  return (
    <>
      <Board y={557} alpha={0.45} />
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, height: 360, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }} />
      <Eq x={250} y={250} start={nn} tex={nf} size={150} />
      <Label x={550} y={260} start={nn + 6} size={120} weight={900} color={MET}>→</Label>
      <Label x={690} y={250} start={zs} size={110} weight={900} color={MET} center={false}>…</Label>
      {[0, 1, 2].map((i) => <ZTile key={i} x={820 + i * 150} y={255} start={zs + i * 7} />)}
      <Chip x={1340} y={280} start={wf(scene, 0, 'which counts')} color={VIO} size={64}>zeros: ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Odometer />
    <QC w={1800} m1={wf(scene, 1, 'n factorial')} m2={wf(scene, 2, 'k be')} m3={wf(scene, 3, 'no n factorial')} m4={wf(scene, 3, 'exactly k')} />
    <ChoiceRow x={150} y={365} size={56} pulses={['four', 'five', 'six', 'seven', 'eight'].map((w) => wf(scene, 4, w))} />
    <Board y={570} py={86} ch={76} alpha={0.45} />
  </>
);

// ---------- asked ----------
const Basket: React.FC = () => (
  <svg width={64} height={56} viewBox="0 0 64 56"><path d="M6 20 H58 L52 52 H12 Z" fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" /><path d="M18 20 L28 6 M46 20 L36 6" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></svg>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'every n'), a2 = wf(scene, 0, 'count the zeros'), a3 = wf(scene, 0, 'collect');
  return (
    <>
      <Odometer />
      <QC w={1800} />
      <ChoiceRow x={150} y={342} size={48} />
      <Win to={at(scene, 1)}>
        <Chip x={150} y={442} start={a1} color={VIO} soft size={48}>every <Tex tex="n" size={48} /></Chip>
        <Label x={440} y={442} start={a2 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
        <Chip x={520} y={442} start={a2} color={VIO} soft size={48}>count the zeros of <Tex tex={nf} size={48} /></Chip>
        <Label x={1135} y={442} start={a3 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
        <Chip x={1220} y={442} start={a3} color={VIO} size={48}><Basket />collected counts</Chip>
      </Win>
      <Chip x={960} y={442} center start={wf(scene, 1, 'which numbers')} color={VIO} size={50}>Which are never collected?</Chip>
      <Board y={570} py={86} ch={76} alpha={0.45 + 0.55 * ease(f, 0, 30)} shimmer={wf(scene, 1, 'one to thirty')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC w={1240} />
    <ChoiceRow x={60} y={445} size={48} />
    <Board x={60} y={570} px={125} cw={115} py={86} ch={76} alpha={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: fives ----------
const Fives: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const marks: Marks = {};
  addM(marks, 1, 'g', wf(scene, 2, 'in one zero', 1));
  addM(marks, 2, 'g', wf(scene, 2, 'in two', 1));
  addM(marks, 4, 'g', wf(scene, 2, 'in four', 1));
  addM(marks, 3, 'g', wf(scene, 2, 'each multiple'));
  const tw = Array.from({ length: 11 }, (_, i) => wf(scene, 1, 'twos') + i * 2); // 15! has 11 twos and 3 fives
  const fv = wf(scene, 1, 'the fives');
  return (
    <>
      <Board y={570} py={86} ch={76} marks={marks} />
      <Win to={L3}>
        <ZTile x={150} y={140} start={wf(scene, 0, 'zero at')} w={90} h={110} fs={70} />
        <EqSplit x={290} y={158} size={72} parts={[[T`10 ={}`, wf(scene, 0, 'every ten')], [T`2 \times{}`, wf(scene, 0, 'a two')], [T`5`, wf(scene, 0, 'a five')]]} lastColor={GRN} />
        {tw.map((s, i) => <Tok key={i} x={150 + i * 78} y={280} n="2" start={s} color={VIO} />)}
        {[0, 1, 2].map((i) => <Tok key={i} x={150 + i * 78} y={370} n="5" start={fv + i * 3} color={GRN} />)}
        <Chip x={1330} y={318} start={wf(scene, 1, 'decide')} color={GRN} size={52}>fives decide</Chip>
        <Eq x={150} y={465} start={wf(scene, 1, 'count the fives')} tex={T`\text{zeros} = \text{number of } 5\text{s}`} size={64} />
      </Win>
      <EqSplit x={150} y={170} size={68} parts={[[T`5! \to{}`, wf(scene, 2, 'five factorial')], [T`1 \text{ zero}`, wf(scene, 2, 'in one zero', 1)]]} />
      <EqSplit x={150} y={290} size={68} parts={[[T`10! \to{}`, wf(scene, 2, 'ten factorial')], [T`2 \text{ zeros}`, wf(scene, 2, 'in two', 1)]]} />
      <EqSplit x={150} y={410} size={68} parts={[[T`20! \to{}`, wf(scene, 2, 'twenty factorial')], [T`4 \text{ zeros}`, wf(scene, 2, 'in four', 1)]]} />
      <Chip x={850} y={285} start={wf(scene, 2, 'each multiple')} color={GRN} soft size={52}>each multiple of 5 adds a 5</Chip>
    </>
  );
};

// ---------- solution 1: jumps ----------
/** Counts 1..upto as already settled on the board: green, or red for a skip. */
const settled = (upto: number): Marks => {
  const m: Marks = {};
  for (let n = 1; n <= upto; n++) addM(m, n, SKIPS.includes(n) ? 'r' : 'g', -100);
  return m;
};
const greens = (m: Marks, a: number, b: number, s: number) => {
  for (let n = a; n <= b; n++) addM(m, n, 'g', s + (n - a) * 3);
};
const Jump: SceneComponent = ({ scene }) => {
  const marks = settled(4);
  const tok = sq(scene, 0, 'two fives');
  const h1 = wf(scene, 1, 'jumps'), h2 = wf(scene, 2, 'ten to twelve'), h3 = wf(scene, 3, 'skips'), h4 = wf(scene, 3, 'skips', 0, 0, 1);
  const r = [wf(scene, 1, 'over five', 1), wf(scene, 2, 'skipping eleven', 1), wf(scene, 3, 'seventeen'), wf(scene, 3, 'twenty three')];
  [5, 11, 17, 23].forEach((n, i) => addM(marks, n, 'r', r[i]));
  greens(marks, 6, 6, h1 + 14);
  greens(marks, 7, 10, wf(scene, 2, 'fifty'));
  greens(marks, 12, 12, h2 + 14);
  greens(marks, 13, 16, wf(scene, 3, 'seventy five'));
  greens(marks, 18, 18, h3 + 14);
  greens(marks, 19, 22, wf(scene, 3, 'one hundred'));
  greens(marks, 24, 24, h4 + 14);
  const hops: Hop[] = [
    { a: 4, b: 6, label: '25!', labelAt: wf(scene, 1, 'twenty five'), at: h1, ringAt: [r[0]] },
    { a: 10, b: 12, label: '50!', labelAt: wf(scene, 2, 'fifty'), at: h2, ringAt: [r[1]] },
    { a: 16, b: 18, label: '75!', labelAt: wf(scene, 3, 'seventy five'), at: h3, ringAt: [r[2]] },
    { a: 22, b: 24, label: '100!', labelAt: wf(scene, 3, 'one hundred'), at: h4, ringAt: [r[3]] },
  ];
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`25 ={}`, wf(scene, 0, 'twenty five')], [T`5 \times{}`, wf(scene, 0, 'five times five')], [T`5`, wf(scene, 0, 'five times five', 2)]]} />
      <Tok x={160} y={225} n="5" start={tok[0]} color={GRN} />
      <Tok x={245} y={225} n="5" start={tok[1]} color={GRN} />
      <EqSplit x={900} y={135} size={64} parts={[[T`24! \to{}`, wf(scene, 1, 'twenty four')], [T`4 \text{ zeros}`, wf(scene, 1, 'in four', 1)]]} />
      <EqSplit x={900} y={215} size={64} parts={[[T`25! \to{}`, wf(scene, 1, 'twenty five')], [T`6 \text{ zeros}`, wf(scene, 1, 'in six', 1)]]} />
      <Board y={315} marks={marks} />
      <NumLine y={740} hops={hops} />
    </>
  );
};

// ---------- solution 1: 125 ----------
const S125: SceneComponent = ({ scene }) => {
  const marks = settled(24);
  greens(marks, 25, 28, at(scene, 1));
  const tk = [0, 1, 2, 3, 4].map((k) => wf(scene, 0, 'five times five times five', k));
  const leap = wf(scene, 1, 'leaps'), a = wf(scene, 1, 'twenty nine'), b = wf(scene, 1, 'and thirty', 1);
  addM(marks, 29, 'r', a);
  addM(marks, 30, 'r', b);
  const z28 = wf(scene, 1, 'twenty eight'), z31 = wf(scene, 1, 'thirty one');
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`125 ={}`, wf(scene, 0, 'one hundred')], [T`5`, tk[0]], [T`{}\times 5`, tk[2]], [T`{}\times 5`, tk[4]]]} />
      {[0, 2, 4].map((i, k) => <Tok key={i} x={160 + k * 85} y={225} n="5" start={tk[i]} color={GRN} />)}
      <Chip x={450} y={221} start={wf(scene, 0, 'three fives')} color={VIO} size={48}>3 fives</Chip>
      <EqSplit x={900} y={135} size={64} parts={[[T`124! \to{}`, leap], [T`28 \text{ zeros}`, z28]]} />
      <EqSplit x={900} y={215} size={64} parts={[[T`125! \to{}`, z31 - 5], [T`31 \text{ zeros}`, z31]]} />
      <Board y={315} marks={marks} />
      <NumLine y={740} extra={[[28, z28], [31, z31]]} hops={[...hopsBefore(4), { a: 28, b: 31, label: '125!', at: wf(scene, 1, 'to thirty one'), ringAt: [a, b] }]} />
    </>
  );
};

// ---------- solution 1: where to stop ----------
const Stop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = wf(scene, 0, 'right here');
  const small = [105, 110, 115, 120].map((n, i) => ({ n, a: 24 + i, s: wf(scene, 1, 'bring') + i * 14 }));
  const hops: Hop[] = [...hopsBefore(5), ...small.map(({ a, s }) => ({ a, b: a + 1, at: s }))];
  const ring = f >= fl ? 26 + 6 * Math.sin((f - fl) / 6) : 0;
  return (
    <>
      <Chip x={150} y={160} start={wf(scene, 0, 'never goes')} color={VIO} soft size={52}>the count never goes back down</Chip>
      <EqSplit x={1080} y={165} size={68} parts={[[T`31 >{}`, wf(scene, 0, 'already past')], [T`30`, wf(scene, 0, 'thirty')]]} />
      {small.map(({ n, a, s }, i) => (
        <EqSplit key={n} x={150 + i * 385} y={305} size={60} parts={[[T`${n}! \to{}`, s], [T`${a + 1}`, s + 5]]} lastColor={GRN} />
      ))}
      <Chip x={150} y={425} start={wf(scene, 1, 'up by one')} color={GRN} size={52}>one 5: up by 1, no skip</Chip>
      <NumLine y={700} hops={hops} extra={[[28, 0], [31, 0]]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><circle cx={NX(31)} cy={700} r={ring} fill="none" stroke={VIO} strokeWidth={7} /></svg>
      {f >= fl && (
        <div style={{ position: 'absolute', left: NX(30) - 90, top: 470, width: 180, opacity: ease(f, fl, 8), transform: `translateY(${(1 - ease(f, fl, 10)) * -20}px)` }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '6px 0', textAlign: 'center', fontSize: 52, fontWeight: 900 }}>STOP</div>
          <div style={{ width: 8, height: 56, background: RED, marginLeft: 86, borderRadius: 4 }} />
        </div>
      )}
    </>
  );
};

// ---------- solution 1: the count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const sp = sq(scene, 0, 'five eleven seventeen twenty twenty thirty');
  const marks = settled(30);
  SKIPS.forEach((n, i) => addM(marks, n, 'h', sp[i]));
  const six = wf(scene, 2, 'six'), q = wf(scene, 1, 'number');
  const got = f >= six;
  return (
    <>
      <Board y={150} marks={marks} />
      {SKIPS.map((n, i) => {
        const p = ease(f, sp[i], 16);
        const x0 = 152 + ((n - 1) % 10) * 162 + 39, y0 = 150 + Math.floor((n - 1) / 10) * 90 + 4;
        return <Tok key={n} x={x0 + (170 + i * 170 - x0) * p} y={y0 + (510 - y0) * p} n={n} start={sp[i]} color={RED} />;
      })}
      {f >= q && (
        <div style={{ position: 'absolute', left: 1330, top: 476, width: 140, height: 140, boxSizing: 'border-box', borderRadius: '50%', background: got ? OK : C.card, border: `5px solid ${got ? OK : VIO}`, color: got ? '#fff' : VIO, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.15, pop(f, got ? six : q))})`, boxShadow: got ? '0 10px 30px rgba(33,196,93,0.35)' : 'none' }}>{got ? 6 : '?'}</div>
      )}
      <ChoiceRow x={150} y={690} size={60} start={q} greenAt={end} />
      <Confetti x={1400} y={540} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
/** The zero count after 5!, 10!, … 25!: flat, then up, never down. */
const Stairs: React.FC<{ end: number; start: number; ups: number[]; upAt: number }> = ({ start, end, ups, upAt }) => {
  const Z = [0, 1, 2, 3, 4, 6];
  const f = useCurrentFrame();
  const X0 = 1040, DX = 130, Y0 = 765, DY = 46;
  return (
    <Win from={start} to={end}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${X0 - 20} ${Y0 - 6 * DY - 20} V ${Y0} H ${X0 + 5.5 * DX}`} stroke={MET} strokeWidth={6} fill="none" />
        <line x1={X0 - 20} y1={Y0} x2={X0 + DX * 0.5} y2={Y0} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
        {ups.map((u, j) => (
          <path key={j} opacity={ease(f, u, 12)} d={`M ${X0 + DX * (j + 0.5)} ${Y0 - Z[j] * DY} V ${Y0 - Z[j + 1] * DY} h ${DX}`} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
      </svg>
      {ups.map((u, j) => <Label key={j} x={X0 + DX * (j + 0.5)} y={Y0 + 12} start={u} size={48} color={MET}>{5 * (j + 1)}!</Label>)}
      <Label x={X0 + 20} y={Y0 - 6 * DY - 20} center={false} start={start} size={48} color={C.muted}>zeros</Label>
      <Label x={X0 + 3 * DX} y={Y0 - 6 * DY - 10} start={upAt} size={56} weight={900} color={GRN}>UP</Label>
    </Win>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const marks: Marks = {};
  const sweep = w(4, 'twenty four new');
  let c = 0;
  for (let n = 1; n <= 30; n++) if (!SKIPS.includes(n)) addM(marks, n, 'g', sweep + c++);
  SKIPS.forEach((n, i) => addM(marks, n, 'r', w(5, 'six') + i * 2));
  const ups = [w(1, 'multiples'), w(1, 'five'), w(1, 'always'), w(1, 'goes up'), w(1, 'goes up', 1) + 12];
  return (
    <>
      <Board y={134} py={86} ch={76} marks={marks} />
      <Win to={L2}>
        <Chip x={150} y={470} start={w(0, 'count the numbers')} color={GRN} size={56}>count what DOES show up</Chip>
        <Chip x={1010} y={470} start={w(0, 'take them away')} color={VIO} soft size={56}>then subtract</Chip>
      </Win>
      <Stairs start={L2} end={L3} ups={ups} upAt={w(1, 'goes up', 1)} />
      <Chip x={150} y={560} start={w(1, 'each one')} end={L3} color={GRN} soft size={48}>each multiple of 5 → a new count</Chip>
      <EqSplit x={150} y={415} size={60} parts={[[T`120!\text{: }`, w(2, 'one hundred twenty')], [T`24`, w(2, 'twenty four')], [T`\text{ multiples of } 5`, w(2, 'multiples of five')]]} />
      <EqSplit x={150} y={500} size={60} parts={[[T`\text{extra } 5\text{s: }`, w(2, 'extra five')], [T`25,\ `, w(2, 'twenty five')], [T`50,\ `, w(2, 'fifty')], [T`75,\ `, w(2, 'seventy five')], [T`100`, w(2, 'one hundred', 0, 0, 1)]]} />
      <EqSplit x={150} y={585} size={60} parts={[[T`24 + 4 ={}`, at(scene, 3)], [T`28 \text{ zeros}`, w(3, 'twenty eight')]]} />
      <Chip x={1020} y={490} start={w(3, 'lands on')} end={L7} color={RED} soft size={52}>125! → 31: too big</Chip>
      <Chip x={1020} y={606} start={w(3, 'stop at')} end={L7} color={RED} size={52}>STOP at 120!</Chip>
      <EqSplit x={150} y={670} size={60} parts={[[T`120 \div 5 ={}`, w(4, 'twenty four')], [T`24`, w(4, 'twenty four') + 6], [T`\text{ new counts}`, w(4, 'new counts')]]} />
      <EqSplit x={150} y={755} size={60} parts={[[T`30 -{}`, w(5, 'thirty')], [T`24 ={}`, w(5, 'twenty four')], [T`6`, w(5, 'six')]]} lastColor={GRN} />
      <Chip x={1020} y={440} start={w(6, 'pick')} color={VIO} size={54}>When to use it</Chip>
      <Chip x={1020} y={550} start={w(6, 'big')} color={GRN} soft size={54}>big range</Chip>
      <Label x={1020} y={660} start={w(6, 'listing')} center={false} w={780} size={50} color={RED}>listing every skip takes forever</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const P = [0, at(scene, 1), at(scene, 3), at(scene, 5)];
  const hdr = [w(0, 'four'), w(1, 'five'), w(3, 'seven'), w(5, 'eight')];
  const cur = P.filter((p) => f >= p).length - 1;
  const BX = (i: number) => 400 + i * 100;
  return (
    <>
      <Card x={100} y={160} w={1720} h={670} start={0} />
      {['A: 4', 'B: 5', 'D: 7', 'E: 8'].map((v, i) => (
        <div key={v} style={{ opacity: i === cur ? 1 : 0.3 }}>
          <Chip x={150 + i * 220} y={185} start={hdr[i]} color={RED} size={56}>{v}</Chip>
        </div>
      ))}
      {/* A: the jump at 125 left out */}
      <Win to={P[1]}>
        <Chip x={150} y={320} start={w(0, 'leaving out')} color={AMB} soft size={52} strike={w(0, 'one hundred') + 16}>no jump at 125!</Chip>
        <Label x={150} y={470} start={w(0, 'comes from')} center={false} size={50} color={C.muted}>skips found:</Label>
        {[5, 11, 17, 23].map((n, i) => <Box key={n} x={500 + i * 105} y={455} n={n} kind="r" start={w(0, 'comes from') + i * 4} />)}
        <Label x={150} y={630} start={w(0, 'jump')} center={false} size={50} color={C.muted}>left out:</Label>
        {[29, 30].map((n, i) => <Box key={n} x={500 + i * 105} y={615} n={n} kind="h" start={w(0, 'jump') + i * 4} />)}
      </Win>
      {/* B: just one skip at 125 */}
      <Win from={P[1]} to={P[2]}>
        <Chip x={150} y={310} start={w(1, 'giving')} color={AMB} soft size={52} strike={w(2, 'three fives')}>125! skips just 1</Chip>
        <EqSplit x={150} y={415} parts={[[T`25!,\ 50!,\ 75!,\ 100!,\ 125!\text{: }`, w(1, 'just one')], [T`1 \text{ skip each} \to 5`, w(1, 'like')]]} />
        {[28, 29, 30, 31].map((n, i) => (
          <Box key={n} x={BX(i)} y={630} n={n} kind={i % 3 ? 'n' : 'g'} start={w(2, 'jump')} kindAt={i % 3 ? [['n', 0], ['r', w(2, i === 1 ? 'twenty nine' : 'and thirty', i - 1)]] : undefined} />
        ))}
        <Label x={595} y={545} start={w(2, 'by three')} size={56} weight={900} color={GRN}>+3</Label>
        <Eq x={1000} y={640} start={w(2, 'three fives')} tex={T`125 = 5 \times 5 \times 5`} />
      </Win>
      {/* D: a jump of three skips three */}
      <Win from={P[2]} to={P[3]}>
        <Chip x={150} y={310} start={w(3, 'a jump')} color={AMB} soft size={52} strike={w(4, "isn't")}>jump of 3 → 3 skipped</Chip>
        <EqSplit x={150} y={415} parts={[[T`4`, w(3, 'skips')], [T`{}+ 3`, w(3, 'three numbers')], [T`{}= 7`, w(3, 'three numbers', 1)]]} />
        <Label x={510} y={427} start={w(3, 'skips')} center={false} size={50} color={C.muted}>4 skips before 125!</Label>
        {[28, 29, 30, 31].map((n, i) => (
          <Box key={n} x={BX(i)} y={630} n={n} kind={i % 3 ? 'n' : 'g'} start={w(3, 'jump')} kindAt={i % 3 ? [['n', 0], ['r', w(4, 'two numbers') + i * 4]] : undefined} />
        ))}
        {[1, 2, 3].map((k) => <Label key={k} x={BX(k) + 45} y={555} start={w(4, 'the third') + (k - 1) * 5} size={48} weight={900} color={GRN}>+{k}</Label>)}
        <Label x={820} y={645} start={w(4, 'landing')} center={false} size={52} color={OK}>← landing, not a skip</Label>
      </Win>
      {/* E: both ends called missing */}
      <Win from={P[3]}>
        <Chip x={150} y={310} start={w(5, 'also')} color={AMB} soft size={52} strike={w(6, 'shows')}>28 and 31 are missing too</Chip>
        <EqSplit x={150} y={415} parts={[[T`6`, w(5, 'also called')], [T`{}+ 2`, w(5, 'thirty one')], [T`{}= 8`, w(5, 'missing')]]} />
        {[28, 29, 30, 31].map((n, i) => (
          <Box key={n} x={150 + i * 100} y={630} n={n} kind="r" start={w(5, 'if you')} kindAt={i % 3 ? undefined : [['n', 0], ['r', w(5, i ? 'thirty one' : 'twenty eight')], ['g', w(6, 'shows', 0, 0, i ? 1 : 0)]]} />
        ))}
        <EqSplit x={800} y={530} parts={[[T`124! \to 28 \text{ zeros}`, w(6, 'twenty eight')], [<span key="c" style={{ color: OK, marginLeft: 16 }}>✓</span>, w(6, 'shows')]]} />
        <EqSplit x={800} y={625} parts={[[T`125! \to 31 \text{ zeros}`, w(6, 'thirty one')], [<span key="c" style={{ color: OK, marginLeft: 16 }}>✓</span>, w(6, 'shows', 0, 0, 1)]]} />
        <Label x={800} y={725} start={w(6, 'outside')} center={false} size={50} color={C.muted}>31 is outside 1 to 30</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board y={430} {...BOARD60} />
    <Chip x={960} y={200} center start={wf(scene, 0, 'bigger')} end={at(scene, 1)} color={VIO} size={72}>bigger range!</Chip>
    <Win from={at(scene, 1)}>
      <QC60 y={160} w={1800} m2={wf(scene, 1, 'one to sixty')} m3={wf(scene, 1, 'not the number')} />
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QC60 y={150} w={1240} />
    <Board x={60} y={455} {...BOARD60} px={83} cw={76} alpha={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Swap: React.FC<{ a: string; b: string; at: number }> = ({ a, b, at: s }) => {
  const f = useCurrentFrame();
  return f >= s ? <Tex tex={b} size={60} color={OK} /> : <Tex tex={a} size={60} />;
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const marks: Marks = {};
  const sp = sq(scene, 5, 'five eleven seventeen twenty twenty thirty thirty forty forty fifty sixty');
  [5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60].forEach((n, i) => addM(marks, n, 'r', sp[i]));
  return (
    <>
      <EqSplit x={150} y={130} size={60} parts={[[T`245!\text{: }`, w(0, 'two hundred')], [T`49`, w(0, 'forty nine')], [T`{}+ 9`, w(0, 'nine of')], [T`{}+ 1`, w(0, 'one of')], [T`{}= 59 \text{ zeros}`, w(1, 'fifty nine')]]} />
      <EqSplit x={1080} y={133} size={56} color={C.muted} parts={[[T`\text{multiples of } 5,\ `, w(0, 'multiples')], [T`25,\ `, w(0, 'of twenty five')], [T`125`, w(0, 'of one hundred')]]} />
      <EqSplit x={150} y={217} size={60} parts={[[T`250 = 2 \times{}`, w(1, 'two hundred fifty')], [T`5 \times 5 \times 5`, w(1, 'three more fives')]]} />
      <EqSplit x={860} y={217} size={60} parts={[[T`59 \to{}`, w(1, 'leaps')], [T`62`, w(1, 'sixty two')]]} lastColor={RED} />
      <EqSplit x={150} y={304} size={60} parts={[[T`245 \div 5 ={}`, w(2, 'two hundred')], [T`49`, w(2, 'forty nine')], [T`\text{ counts show up}`, w(2, 'counts that')]]} />
      <EqSplit x={150} y={391} size={60} parts={[[T`60 -{}`, w(3, 'sixty')], [T`49 ={}`, w(3, 'forty nine')], [<Swap key="s" a="?" b="11" at={w(4, 'eleven')} />, w(3, 'leaves')]]} />
      <Badge x={1600} y={358} value="11" start={end} />
      <Board y={498} {...BOARD60} marks={marks} />
      <Confetti x={1600} y={358} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'zeros come')} end={L2} size={68} weight={900}>Zeros come at multiples of 5.</Label>
      <Label x={960} y={410} start={wf(scene, 0, 'each extra')} end={L2} size={64} weight={800} color={GRN}>Each extra 5 makes the count skip a number.</Label>
      <Label x={960} y={230} start={wf(scene, 1, 'count the extra')} end={L3 + 400} size={68} weight={900} color={GRN}>Count the extra 5s,</Label>
      <Label x={960} y={410} start={wf(scene, 1, 'count the numbers')} end={L3 + 400} size={64} weight={800}>or count what shows up and subtract.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Find the next skip!" />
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

// Thumbnail (`<slug>-thumb`): the factorial odometer with glowing zeros and the grey 1-30 board under a "?". No answer, no marks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="n" style={{ color: RED }}>Never</span>, 'Ends', 'Like This?']}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 100, fontWeight: 900 }}>n!</span>
        <span style={{ fontSize: 70, fontWeight: 900, color: MET, margin: '0 6px' }}>=</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 18px ${OK}` }}>0</div>
        ))}
      </div>
      <div style={{ position: 'relative', width: 640, height: 192 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: (i % 10) * 64, top: Math.floor(i / 10) * 64, width: 58, height: 58, borderRadius: 12, background: NEU, border: '3px solid #cfd4e2', boxSizing: 'border-box' }} />
        ))}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: VIO, textShadow: '0 0 0 #fff, 4px 4px 0 #fff, -4px -4px 0 #fff, 4px -4px 0 #fff, -4px 4px 0 #fff, 0 8px 20px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
