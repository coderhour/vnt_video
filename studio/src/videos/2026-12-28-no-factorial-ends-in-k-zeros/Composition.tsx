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

export const SLUG = '2026-12-28-no-factorial-ends-in-k-zeros';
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- the count board: cells k = 1..100, 5 rows of 20 ----------
const BX = 160;
const BY = 290;
type Kind = 'n' | 'g' | 'r' | 'h';
type Marks = Record<number, [Kind, number][]>;
const addM = (m: Marks, n: number, k: Kind, s: number) => {
  (m[n] ||= []).push([k, s]);
  m[n].sort((a, b) => a[1] - b[1]);
};
const FIRST = [5, 11, 17, 23, 29, 36, 42, 48, 54, 60, 67, 73, 79, 85, 91, 98]; // first number skipped by 25!, 50!, ... 400!
const SECOND: Record<number, number> = { 125: 30, 250: 61, 375: 92 }; // the extra number skipped by 125!, 250!, 375!
const SKIPS = [...FIRST, ...Object.values(SECOND)].sort((a, b) => a - b);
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
const cellXY = (k: number, bx = BX, by = BY) => ({ x: bx + ((k - 1) % 20) * 80, y: by + Math.floor((k - 1) / 20) * 80 });

// cell labels are 34 px (100 cells); every number being spoken also shows at >= 48 px in a row or hop label
const Board: React.FC<{ x?: number; y?: number; pt?: number; cs?: number; marks?: Marks; alpha?: number; start?: number; end?: number; shimmer?: number }> = ({
  x = BX, y = BY, pt = 80, cs = 74, marks = {}, alpha = 1, start = 0, end = INF, shimmer = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: alpha * ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 100 }, (_, i) => {
        const k = i + 1;
        const [kd, s] = kindOf(marks[k], f);
        const pp = kd === 'n' ? 1 : Math.max(0.7, Math.min(1.12, pop(f, s)));
        const t = f - shimmer - i * 0.5;
        const sh = t > 0 && t < 20 ? Math.sin((Math.PI * t) / 20) : 0;
        const p = { x: x + (i % 20) * pt, y: y + Math.floor(i / 20) * pt };
        return (
          <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: cs, height: cs, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, letterSpacing: -1, transform: `scale(${pp * (1 + 0.06 * sh)})`, boxShadow: sh > 0.05 ? `0 0 ${14 * sh}px ${VIO}` : 'none', ...cellStyle(kd) }}>{k}</div>
        );
      })}
    </div>
  );
};

/** A violet ring tying the two numbers one factorial skips; a pair split over two rows gets the same tag at both row ends. */
const PairRing: React.FC<{ cells: [number, number]; start: number; label?: string; end?: number }> = ({ cells, start, label, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [a, b] = cells;
  const pa = cellXY(a), pb = cellXY(b);
  const o = ease(f, start, 10);
  const ring = (x: number, y: number, w: number) => <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: 86, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${VIO}`, opacity: o }} />;
  if (pa.y === pb.y) return ring(pa.x, pa.y, pb.x - pa.x + 74);
  return (
    <>
      {ring(pa.x, pa.y, 74)}
      {ring(pb.x, pb.y, 74)}
      <div style={{ position: 'absolute', left: pa.x + 90, top: pa.y + 12, fontSize: 48, fontWeight: 900, color: VIO, opacity: o }}>{label}</div>
      <div style={{ position: 'absolute', left: 42, top: pb.y + 12, fontSize: 48, fontWeight: 900, color: VIO, opacity: o }}>{label}</div>
    </>
  );
};

/** One loose cell. */
const Box: React.FC<{ x: number; y: number; n: number; kind: Kind; start: number; end?: number; kindAt?: [Kind, number][] }> = ({ x, y, n, kind, start, end = INF, kindAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [k, s] = kindAt ? kindOf(kindAt, f) : [kind, start];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 90, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, transform: `scale(${f >= start + 12 ? Math.max(0.7, Math.min(1.12, pop(f, k === kind ? start : s))) : Math.min(1.12, pop(f, start))})`, ...cellStyle(k === 'n' && !kindAt ? kind : k) }}>{n}</div>
  );
};

// ---------- the zoomed number line of counts, with hops ----------
type Hop = { a: number; b: number; label?: string; labelAt?: number; at: number; ringAt?: number[] };
const NumLine: React.FC<{ y: number; lo: number; hi: number; hops: Hop[]; start?: number; end?: number }> = ({ y, lo, hi, hops, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start - 1) return null;
  const NX = (c: number) => 210 + ((c - lo) * 1500) / (hi - lo);
  const y0 = y - 14;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      <div style={{ position: 'absolute', left: NX(lo) - 20, top: y - 4, width: NX(hi) - NX(lo) + 40, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: NX(lo + i) - 2, top: y - 16, width: 4, height: 32, borderRadius: 2, background: MET }} />
          <div style={{ position: 'absolute', left: NX(lo + i) - 60, top: y + 20, width: 120, textAlign: 'center', lineHeight: 1, fontSize: 48, fontWeight: 800, color: MET }}>{lo + i}</div>
        </div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {hops.map((h, i) => {
          const ax = NX(h.a), bx = NX(h.b), hh = 70;
          const p = ease(f, h.at, 16);
          return (
            <g key={i}>
              <path d={`M ${ax} ${y0} C ${ax} ${y0 - hh} ${bx} ${y0 - hh} ${bx} ${y0}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" />
              {p > 0.85 && <polygon points={`${bx - 14},${y0 - 24} ${bx + 14},${y0 - 24} ${bx},${y0 + 2}`} fill={GRN} />}
              {f >= h.at && <circle cx={ax} cy={y} r={13} fill={GRN} />}
              {p > 0.85 && <circle cx={bx} cy={y} r={13} fill={GRN} />}
              {(h.ringAt ?? []).map((ra, j) => {
                const sc = f >= ra ? 0.6 + 0.4 * Math.min(1.25, pop(f, ra)) : 0;
                return <circle key={j} cx={NX(h.a + 1 + j)} cy={y} r={24 * sc} fill="rgba(239,67,67,0.18)" stroke={RED} strokeWidth={6} />;
              })}
            </g>
          );
        })}
      </svg>
      {hops.map((h, i) => h.label && (
        <div key={i} style={{ position: 'absolute', left: NX(h.a) - 175, width: 150, textAlign: 'right', top: y - 76, fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, h.labelAt ?? h.at, 8) }}>{h.label}</div>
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
const QC: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; max?: string; hi?: number; short?: boolean }> = ({
  x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, max = '100', hi = INF, short = false,
}) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  const top = f >= hi ? T`\textcolor{#7b61ff}{${max}}` : max;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {!short && <>Here, <Tex tex={nf} size={sz} /> means {mk(m1, <Tex tex={T`1 \cdot 2 \cdot 3 \cdots n`} size={sz} />)}. </>}
      For how many integers <Tex tex="k" size={sz} /> with {mk(m2, <Tex tex={T`1 \le k \le ${top}`} size={sz} />)} is there {mk(m3, 'no positive integer')} <Tex tex="n" size={sz} /> such that <Tex tex={nf} size={sz} /> ends in {mk(m4, <>exactly <Tex tex="k" size={sz} /> zeros</>)}?
    </div>
  );
};
const CHOICES = ['16', '17', '19', '20', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.max(0.8, pop(f, greenAt)) : 1;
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
      <div style={{ position: 'absolute', left: 150, top: 290, width: 1620, height: 360, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }} />
      <Eq x={290} y={400} start={0} tex={nf} size={150} />
      <Label x={640} y={410} start={wf(scene, 0, 'factorials', 0, 6)} size={120} weight={900} color={MET}>→</Label>
      <Label x={790} y={400} start={zs - 4} size={110} weight={900} color={MET} center={false}>…</Label>
      <ZTile x={900} y={390} start={zs} />
      <ZTile x={1050} y={390} start={zs + 7} />
      <ZTile x={1200} y={390} start={zs + 14} />
      <Chip x={1360} y={455} start={wf(scene, 0, 'some numbers')} color={VIO} size={56}>zeros: ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 4, 'sixteen'), wf(scene, 4, 'seventeen'), wf(scene, 4, 'nineteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty four')];
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 62, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, 0, 12) * (1 - ease(f, scene.frames - 60, 12)) }}>
        <Tex tex={nf} size={60} />
        <span style={{ fontSize: 56, fontWeight: 900, color: MET }}>→ …</span>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 54, height: 66, borderRadius: 12, boxSizing: 'border-box', border: `4px solid ${OK}`, background: 'rgba(33,196,93,0.18)', color: '#16813f', fontSize: 48, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>0</span>)}
      </div>
      <QC y={150} w={1800} sz={48} m1={wf(scene, 1, 'one times two')} m2={wf(scene, 2, 'one to one hundred')} m3={wf(scene, 3, 'no n')} m4={wf(scene, 3, 'exactly')} />
      <ChoiceRow x={150} y={480} size={76} pulses={pulses} />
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
  const a1 = wf(scene, 0, 'every n'), a2 = wf(scene, 0, 'count the zeros'), a3 = wf(scene, 0, 'collect');
  return (
    <>
      <QC y={122} w={1800} sz={48} />
      <ChoiceRow x={150} y={311} size={48} />
      <Win from={0} to={L2}>
        <Chip x={150} y={402} start={a1} color={VIO} soft size={48}>every <Tex tex={T`n`} size={48} /></Chip>
        <Label x={420} y={406} start={a2 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
        <Chip x={500} y={402} start={a2} color={VIO} soft size={48}>count the zeros of <Tex tex={nf} size={48} /></Chip>
        <Label x={1130} y={406} start={a3 - 6} size={64} weight={900} color={MET} center={false}>→</Label>
        <Chip x={1215} y={402} start={a3} color={VIO} size={48}><Basket />collected counts</Chip>
      </Win>
      <Chip x={960} y={402} center start={wf(scene, 1, 'never get')} color={VIO} size={52}>never collected?</Chip>
      <Board x={282} y={505} pt={68} cs={63} alpha={0.3 + 0.7 * ease(f, 0, 30)} shimmer={wf(scene, 1, 'one to one hundred')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: fives ----------
const Fives: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const marks: Marks = {};
  addM(marks, 1, 'g', wf(scene, 2, 'in one zero'));
  addM(marks, 2, 'g', wf(scene, 2, 'in two'));
  addM(marks, 4, 'g', wf(scene, 2, 'in four'));
  const tw = Array.from({ length: 14 }, (_, i) => wf(scene, 1, 'twos') + i * 2);
  const fv = sq(scene, 1, 'fives');
  return (
    <>
      <Board marks={marks} start={L3} />
      <Win from={0} to={L3}>
        <ZTile x={150} y={140} start={wf(scene, 0, 'zero at')} w={90} h={110} fs={70} />
        <EqSplit x={290} y={158} size={72} parts={[[T`10 =`, wf(scene, 0, 'every ten')], [T`2 \times {}`, wf(scene, 0, 'a two')], [T`5`, wf(scene, 0, 'a five')]]} lastColor={GRN} />
        {tw.map((s, i) => <Tok key={i} x={150 + i * 78} y={290} n="2" start={s} color={VIO} />)}
        {[0, 1, 2].map((i) => <Tok key={i} x={150 + i * 78} y={385} n="5" start={fv[0] + i * 3} color={GRN} />)}
        <Chip x={1280} y={335} start={wf(scene, 1, 'decide')} color={GRN} size={52}>fives decide</Chip>
        <Eq x={150} y={470} start={wf(scene, 1, 'count the fives')} tex={T`\text{zeros} = \text{number of } 5\text{s}`} size={64} />
      </Win>
      <EqSplit x={150} y={122} size={60} parts={[[T`5! \to`, wf(scene, 2, 'five factorial')], [T`1 \text{ zero}`, wf(scene, 2, 'in one zero', 1)]]} />
      <EqSplit x={680} y={122} size={60} parts={[[T`10! \to`, wf(scene, 2, 'ten factorial')], [T`2`, wf(scene, 2, 'in two', 1)]]} />
      <EqSplit x={1100} y={122} size={60} parts={[[T`20! \to`, wf(scene, 2, 'twenty factorial')], [T`4`, wf(scene, 2, 'in four', 1)]]} />
      <Chip x={960} y={730} center start={wf(scene, 2, 'each multiple')} color={GRN} soft size={48}>each multiple of 5 adds a 5</Chip>
    </>
  );
};

// ---------- solution 1: jumps ----------
const greens = (): Marks => {
  const m: Marks = {};
  [1, 2, 4].forEach((n) => addM(m, n, 'g', -100));
  return m;
};
const Jump: SceneComponent = ({ scene }) => {
  const marks = greens();
  const tok = sq(scene, 0, 'two fives');
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const h1 = wf(scene, 1, 'jumps'), h2 = wf(scene, 2, 'ten to twelve'), h3 = wf(scene, 3, 'skips'), h4 = wf(scene, 3, 'skips', 0, 0, 1);
  addM(marks, 6, 'g', wf(scene, 1, 'in six'));
  addM(marks, 12, 'g', wf(scene, 2, 'ten to twelve', 2));
  addM(marks, 5, 'r', wf(scene, 1, 'over five', 1));
  addM(marks, 11, 'r', wf(scene, 2, 'skipping eleven', 1));
  addM(marks, 17, 'r', wf(scene, 3, 'seventeen') + 4);
  addM(marks, 23, 'r', wf(scene, 3, 'twenty three', 1) + 4);
  const hopsA: Hop[] = [
    { a: 4, b: 6, label: '25!', labelAt: wf(scene, 1, 'twenty five'), at: h1, ringAt: [wf(scene, 1, 'over five', 1)] },
    { a: 10, b: 12, label: '50!', labelAt: wf(scene, 2, 'fifty'), at: h2, ringAt: [wf(scene, 2, 'skipping eleven', 1)] },
  ];
  const hopsB: Hop[] = [
    { a: 16, b: 18, label: '75!', labelAt: wf(scene, 3, 'seventy five'), at: h3, ringAt: [wf(scene, 3, 'seventeen')] },
    { a: 22, b: 24, label: '100!', labelAt: wf(scene, 3, 'one hundred'), at: h4, ringAt: [wf(scene, 3, 'twenty three', 1)] },
  ];
  return (
    <>
      <EqSplit x={150} y={135} size={64} parts={[[T`25 =`, wf(scene, 0, 'twenty five')], [T`5 \times {}`, wf(scene, 0, 'five times five')], [T`5`, wf(scene, 0, 'five times five', 2)]]} />
      <Tok x={560} y={133} n="5" start={tok[0]} color={GRN} />
      <Tok x={645} y={133} n="5" start={tok[1]} color={GRN} />
      <EqSplit x={860} y={135} size={60} parts={[[T`24! \to`, wf(scene, 1, 'twenty four')], [T`4 \text{ zeros}`, wf(scene, 1, 'in four', 1)]]} />
      <EqSplit x={1420} y={135} size={60} parts={[[T`25! \to`, wf(scene, 1, 'twenty five')], [T`6`, wf(scene, 1, 'in six', 1)]]} />
      <Board marks={marks} />
      <NumLine y={765} lo={1} hi={12} hops={hopsA} start={L1} end={L3} />
      <NumLine y={765} lo={14} hi={25} hops={hopsB} start={L3} />
    </>
  );
};

// ---------- solution 1: 125 ----------
const S125: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const marks = greens();
  addM(marks, 6, 'g', -100);
  addM(marks, 12, 'g', -100);
  [5, 11, 17, 23].forEach((n) => addM(marks, n, 'r', -100));
  const tk = sq(scene, 0, 'is five times five times five').slice(1);
  addM(marks, 28, 'g', wf(scene, 1, 'twenty eight', 1));
  addM(marks, 31, 'g', wf(scene, 1, 'thirty one', 1));
  addM(marks, 29, 'r', wf(scene, 1, 'twenty nine', 1));
  addM(marks, 30, 'r', wf(scene, 1, 'and thirty', 1));
  const hops: Hop[] = [
    { a: 28, b: 31, label: '125!', labelAt: wf(scene, 1, 'thirty one', 1), at: wf(scene, 1, 'to thirty one'), ringAt: [wf(scene, 1, 'twenty nine', 1), wf(scene, 1, 'and thirty', 1)] },
  ];
  const fe = wf(scene, 2, 'first five'), ee = wf(scene, 2, 'extra five'), sk = wf(scene, 2, 'skips');
  const tokRow = (x: number, y: number, n: number, s: number, extra: number) => (
    <>
      <Tok x={x} y={y} n="5" start={s} color={GRN} />
      {Array.from({ length: n }, (_, i) => <Tok key={i} x={x + 90 * (i + 1)} y={y} n="5" start={extra + 6 * i} color={RED} />)}
    </>
  );
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={150} y={135} size={64} parts={[[T`125 =`, wf(scene, 0, 'twenty five', 1)], [T`5`, tk[0]], [T`{} \times 5`, tk[2]], [T`{} \times 5`, tk[4]]]} />
        {[0, 1, 2].map((i) => <Tok key={i} x={1000 + i * 85} y={133} n="5" start={tk[i * 2]} color={GRN} />)}
        <Chip x={1330} y={130} start={wf(scene, 0, 'three fives')} color={VIO} soft size={48}>3 fives</Chip>
        <Board marks={marks} />
        <PairRing cells={[29, 30]} start={wf(scene, 1, 'and thirty', 1)} />
        <NumLine y={765} lo={25} hi={36} hops={hops} start={L1} />
      </Win>
      {f >= L2 - 4 && (
        <>
          <Card x={150} y={150} w={1620} h={640} start={L2} color={VIO} />
          <Chip x={200} y={200} start={fe} color={GRN} size={56}>first 5</Chip>
          <Label x={470} y={206} start={fe + 4} size={56} center={false}>moves the count up by 1</Label>
          <Chip x={200} y={320} start={ee} color={RED} size={56}>each extra 5</Chip>
          <Label x={620} y={326} start={ee + 4} size={56} center={false} color={RED}>skips a number</Label>
          <EqSplit x={200} y={470} size={60} parts={[[T`25 = 5 \times 5`, fe + 30]]} />
          {tokRow(900, 470, 1, fe + 36, ee)}
          <Label x={1210} y={480} start={sk} size={52} center={false} color={RED}>skips 1</Label>
          <EqSplit x={200} y={620} size={60} parts={[[T`125 = 5 \times 5 \times 5`, fe + 48]]} />
          {tokRow(900, 620, 2, fe + 54, ee + 6)}
          <Label x={1300} y={630} start={sk + 8} size={52} center={false} color={RED}>skips 2</Label>
        </>
      )}
    </>
  );
};

// ---------- solution 1: where to stop ----------
const Stop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const marks = greens();
  [5, 11, 17, 23, 29, 30].forEach((n) => addM(marks, n, 'r', -100));
  [6, 12, 28, 31].forEach((n) => addM(marks, n, 'g', -100));
  const flag = wf(scene, 0, 'one hundred');
  const hop: Hop = { a: 99, b: 100, at: wf(scene, 4, 'exactly') };
  const ls = sq(scene, 3, 'each each gives');
  const chip125 = (y: number, s: number) => <Chip x={780} y={y} start={s} color={VIO} soft size={48}>125</Chip>;
  const p100 = cellXY(100);
  return (
    <>
      <Board marks={marks} end={L1} />
      {f < L1 && f >= flag && (
        <>
          <div style={{ position: 'absolute', left: p100.x - 7, top: p100.y - 7, width: 88, height: 88, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${VIO}`, opacity: ease(f, flag, 8) }} />
          <div style={{ position: 'absolute', left: 1470, top: p100.y + 90, opacity: ease(f, flag + 4, 8), transform: `translateY(${(1 - ease(f, flag + 4, 10)) * -16}px)`, background: RED, color: '#fff', borderRadius: 14, padding: '6px 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>STOP at 100</div>
        </>
      )}
      <EqSplit x={150} y={140} size={64} parts={[[T`500 \div 5 =`, wf(scene, 1, 'five hundred')], [T`100`, wf(scene, 1, 'one hundred')]]} />
      <Chip x={680} y={134} start={wf(scene, 1, 'plus extra')} color={RED} soft size={50}>plus extra 5s: too far</Chip>
      <Eq x={150} y={236} start={wf(scene, 1, 'four hundred')} tex={T`\text{test } 400!`} size={64} />
      <EqSplit x={150} y={340} size={60} parts={[[T`80`, wf(scene, 2, 'eighty')], [T`\text{ multiples of } 5`, wf(scene, 2, 'multiples of five')]]} />
      <EqSplit x={150} y={438} size={60} parts={[[T`16`, wf(scene, 2, 'sixteen')], [T`\text{ of } 25`, wf(scene, 2, 'of twenty five')]]} />
      <EqSplit x={150} y={536} size={60} parts={[[T`3`, wf(scene, 2, 'three')], [T`\text{ of } 125`, wf(scene, 2, 'one hundred twenty five')]]} />
      {chip125(338, ls[0])}
      {chip125(436, ls[1] + 2)}
      {chip125(534, ls[2])}
      <Label x={1000} y={400} start={ls[2] + 6} center={false} w={760} size={52} color={VIO}>125 sits on all three lists, so it gives three 5s</Label>
      <EqSplit x={150} y={640} size={64} parts={[[T`80 + 16 + 3 =`, wf(scene, 3, 'eighty')], [T`99`, wf(scene, 3, 'ninety nine', 1)]]} lastColor={GRN} />
      <EqSplit x={1000} y={580} size={64} parts={[[T`405! \to`, wf(scene, 4, 'four hundred five')], [T`100`, wf(scene, 4, 'one hundred')]]} lastColor={GRN} />
      <Chip x={1480} y={582} start={wf(scene, 4, 'with no', 1)} color={OK} size={48}>no skip</Chip>
      <NumLine y={765} lo={94} hi={101} hops={[hop]} start={wf(scene, 4, 'four hundred five')} />
    </>
  );
};

// ---------- solution 1: the count ----------
const MiniChip: React.FC<{ x: number; y: number; v: number; start: number; second?: number }> = ({ x, y, v, start, second = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dot = (right: number, on: number, bg: string) => f >= on && <div style={{ position: 'absolute', right, top: -10, width: 24, height: 24, borderRadius: '50%', background: bg, border: '3px solid #fff', transform: `scale(${Math.min(1.2, pop(f, on))})` }} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 58, lineHeight: 1, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${RED}`, background: '#fff', color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})` }}>
      {v}
      {dot(-8, start + 4, RED)}
      {dot(18, second, '#a61b1b')}
    </div>
  );
};
const Count: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const marks = greens();
  [6, 12, 28, 31].forEach((n) => addM(marks, n, 'g', -100));
  [5, 11, 17, 23, 29, 30].forEach((n) => addM(marks, n, 'r', -100));
  const t0 = wf(scene, 0, 'multiples');
  const cs = FIRST.map((_, i) => t0 + i * 4);
  FIRST.forEach((n, i) => { if (i >= 5) addM(marks, n, 'r', cs[i] + 2); });
  const sec = [125, 250, 375].map((m) => wf(scene, 1, m === 125 ? 'one hundred twenty five' : m === 250 ? 'two hundred fifty' : 'three hundred seventy five'));
  [125, 250, 375].forEach((m, i) => addM(marks, SECOND[m], 'r', sec[i] + 6));
  const secOf = (m: number) => (m === 125 ? sec[0] : m === 250 ? sec[1] : m === 375 ? sec[2] : INF);
  const sixteen = wf(scene, 0, 'sixteen', 0, 0, 1);
  const nineteen = wf(scene, 3, 'nineteen');
  const makes = wf(scene, 2, 'makes');
  return (
    <>
      <ChoiceRow x={150} y={130} size={52} greenAt={end} />
      <Board marks={marks} />
      <PairRing cells={[29, 30]} start={sec[0] + 6} />
      <PairRing cells={[60, 61]} start={sec[1] + 6} label="250!" />
      <PairRing cells={[91, 92]} start={sec[2] + 6} />
      {Array.from({ length: 16 }, (_, i) => {
        const m = 25 * (i + 1);
        return <MiniChip key={m} x={150 + (i % 8) * 134} y={i < 8 ? 704 : 774} v={m} start={cs[i]} second={secOf(m)} />;
      })}
      <EqSplit x={1250} y={725} size={64} parts={[[T`16`, sixteen], [T`{} + 3`, wf(scene, 1, 'three extra')], [T`=`, makes], [<Swap key="s" a="?" b="19" at={nineteen} />, makes + 4]]} />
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
  const X0 = 250, DX = 110, Y0 = 755, DY = 60;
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
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: X0 + DX * (i - 0.5) - 50, top: Y0 + 14, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, ups[i - 1], 8) }}>{5 * i}</div>
      ))}
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={`z${i}`} style={{ position: 'absolute', left: X0 + DX * i - 40, top: Y0 - Z[i] * DY - 56, width: 80, textAlign: 'center', lineHeight: 1, fontSize: 48, fontWeight: 900, color: GRN, opacity: ease(f, ups[i - 1] + 6, 8) }}>{Z[i]}</div>
      ))}
      <div style={{ position: 'absolute', left: X0 - 60, top: Y0 - 6 * DY - 92, fontSize: 48, fontWeight: 800, color: MET }}>zeros</div>
      <div style={{ position: 'absolute', left: X0 + 6 * DX + 14, top: Y0 - 30, fontSize: 48, fontWeight: 800, color: MET }}>n</div>
      <div style={{ position: 'absolute', left: X0 + 2 * DX, top: Y0 - 6 * DY - 20, fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, upAt, 10) }}>UP</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const marks: Marks = {};
  const sweep = wf(scene, 3, 'eighty one', 0, 0, 1);
  let c = 0;
  for (let n = 1; n <= 100; n++) if (!SKIPS.includes(n)) addM(marks, n, 'g', sweep + Math.floor(c++ * 0.8));
  const flash = Math.max(wf(scene, 4, 'leaves'), sweep + 74);
  SKIPS.forEach((n, i) => addM(marks, n, 'r', flash + i * 2));
  const ups = [0, 1, 2, 3, 4].map((i) => wf(scene, 1, 'multiples of five') + 18 * i);
  const zero = wf(scene, 5, 'zero');
  return (
    <>
      <Board end={L1} />
      <Board marks={marks} start={L3} />
      <Win from={0} to={L1}>
        <Chip x={150} y={725} start={wf(scene, 0, 'count the numbers')} color={GRN} size={52}>count what DOES show up</Chip>
        <Chip x={1000} y={725} start={wf(scene, 0, 'take them away')} color={VIO} soft size={52}>then subtract</Chip>
      </Win>
      <Stairs start={L1} end={L3} ups={ups} upAt={wf(scene, 1, 'goes up', 1)} />
      <Chip x={1010} y={310} start={wf(scene, 1, 'only goes')} end={L3} color={VIO} soft size={48}>only UP, at multiples of 5</Chip>
      <Chip x={1010} y={425} start={wf(scene, 1, 'brand new')} end={L3} color={GRN} soft size={48}>each one: a brand new count</Chip>
      <EqSplit x={1010} y={560} size={68} parts={[[T`405! \to`, wf(scene, 2, 'four hundred five')], [T`100`, wf(scene, 2, 'one hundred')]]} lastColor={GRN} end={L3} />
      <EqSplit x={1010} y={670} size={60} parts={[[T`5, 10, 15, \dots, 405`, wf(scene, 2, 'from five')]]} end={L3} />
      <EqSplit x={150} y={715} size={60} parts={[[T`405 \div 5 =`, wf(scene, 3, 'over five')], [T`81`, wf(scene, 3, 'eighty one')]]} />
      <EqSplit x={1000} y={715} size={60} parts={[[T`100 - {}`, wf(scene, 4, 'one hundred')], [T`81 =`, wf(scene, 4, 'eighty one')], [T`19`, wf(scene, 4, 'nineteen')]]} lastColor={GRN} />
      <EqSplit x={150} y={125} size={60} parts={[[T`4! \to`, wf(scene, 5, 'four factorial')], [T`0 \text{ zeros}`, wf(scene, 5, 'no zeros')]]} />
      <Box x={50} y={BY} n={0} kind="h" start={zero} kindAt={[['h', zero]]} />
      <Label x={150} y={205} start={wf(scene, 5, 'start at one')} center={false} size={48} color={AMB}>0 is not in 1 to 100</Label>
      <Chip x={1330} y={150} center start={wf(scene, 6, 'range')} color={VIO} size={50}>big range? count what shows up</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 6)];
  const PE = [at(scene, 2), at(scene, 4), at(scene, 6), scene.frames];
  const vals = ['16', '17', '20', '24'];
  const hdrAt = [wf(scene, 0, 'sixteen'), wf(scene, 2, 'seventeen'), wf(scene, 4, 'twenty'), wf(scene, 6, 'twenty four')];
  const cur = f >= P[3] ? 3 : f >= P[2] ? 2 : f >= P[1] ? 1 : 0;
  const mk = (...a: [Kind, number][]) => a;
  const x4 = wf(scene, 3, 'three hundred seventy five');
  return (
    <>
      <Card x={100} y={160} w={1720} h={665} start={0} />
      {vals.map((v, i) => f >= hdrAt[i] && (
        <div key={v} style={{ opacity: i === cur ? 1 : 0.3 }}>
          <Chip x={150 + [0, 190, 380, 570][i]} y={185} start={hdrAt[i]} color={RED} size={60}>{v}</Chip>
        </div>
      ))}
      {/* 16 */}
      <Win from={0} to={PE[0]}>
        <Chip x={150} y={310} start={wf(scene, 0, 'just one skip')} color={AMB} soft size={50} strike={wf(scene, 1, 'three fives')}>every multiple of 25 skips just 1</Chip>
        <EqSplit x={150} y={410} parts={[[T`25, 50, \dots, 400 \to`, wf(scene, 0, 'multiple of twenty five')], [T`16`, wf(scene, 0, 'one skip')]]} />
        <Label x={150} y={510} start={wf(scene, 1, 'one hundred twenty five')} center={false} size={50} color={GRN}>125, 250, 375 skip 2 each</Label>
        <Box x={150} y={620} n={28} kind="g" start={wf(scene, 1, 'three fives')} />
        <Box x={265} y={620} n={29} kind="n" start={wf(scene, 1, 'three fives')} kindAt={mk(['n', 0], ['r', wf(scene, 1, 'skip two')])} />
        <Box x={380} y={620} n={30} kind="n" start={wf(scene, 1, 'three fives')} kindAt={mk(['n', 0], ['r', wf(scene, 1, 'skip two', 1, 8)])} />
        <Box x={495} y={620} n={31} kind="g" start={wf(scene, 1, 'three fives')} />
      </Win>
      {/* 17 */}
      <Win from={P[1]} to={PE[1]}>
        <Chip x={150} y={310} start={wf(scene, 2, 'extra skip')} color={AMB} soft size={50} strike={wf(scene, 3, 'need it')}>extra skip for 125 only</Chip>
        <EqSplit x={150} y={410} parts={[[T`16 + 1 =`, wf(scene, 2, 'that extra')], [T`17`, wf(scene, 2, 'only')]]} />
        <Chip x={150} y={520} start={wf(scene, 3, 'two hundred fifty')} color={VIO} soft size={50}>250 needs it too</Chip>
        <Chip x={150} y={630} start={x4} color={VIO} soft size={50}>375 needs it too</Chip>
        <EqSplit x={900} y={570} parts={[[T`17 + 2 =`, wf(scene, 3, 'two more')], [T`19`, wf(scene, 3, 'skips')]]} lastColor={GRN} />
      </Win>
      {/* 20 */}
      <Win from={P[2]} to={PE[2]}>
        <Chip x={150} y={310} start={wf(scene, 4, 'stopped at')} color={AMB} soft size={50} strike={wf(scene, 5, 'exactly')}>stop at 400!</Chip>
        <EqSplit x={150} y={410} parts={[[T`400! \to`, wf(scene, 4, 'four hundred')], [T`99 \text{ zeros}`, wf(scene, 4, 'so')]]} />
        <Box x={150} y={520} n={100} kind="n" start={wf(scene, 4, 'one hundred', 0, 0, 0)} kindAt={mk(['h', wf(scene, 4, 'looked')], ['g', wf(scene, 5, 'shows')])} />
        <Label x={280} y={535} start={wf(scene, 4, 'looked')} end={wf(scene, 5, 'shows')} center={false} size={50} color={RED}>looks missing</Label>
        <EqSplit x={150} y={640} parts={[[T`405! \to`, wf(scene, 5, 'four hundred five')], [T`100 \text{ zeros}`, wf(scene, 5, 'exactly', 0, 8)]]} lastColor={GRN} />
        <Label x={280} y={535} start={wf(scene, 5, 'shows')} center={false} size={50} color={OK}>100 shows up</Label>
      </Win>
      {/* 24 */}
      <Win from={P[3]} to={PE[3]}>
        <Chip x={150} y={310} start={wf(scene, 6, 'one hundred')} color={AMB} soft size={50} strike={wf(scene, 7, 'not the')}>n = 100</Chip>
        <EqSplit x={150} y={410} parts={[[T`100! \to`, wf(scene, 6, 'one hundred')], [T`24 \text{ zeros}`, wf(scene, 6, 'twenty four', 0, 0, 0)]]} />
        <EqSplit x={150} y={520} parts={[[T`k = 100:`, wf(scene, 7, 'one hundred')], [T`\text{the number of zeros}`, wf(scene, 7, 'number of zeros')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={300} center start={0} end={at(scene, 1)} color={GRN} soft size={72}>Your turn!</Chip>
    <Chip x={960} y={470} center start={wf(scene, 0, 'bigger')} end={at(scene, 1)} color={VIO} size={72}>bigger range!</Chip>
    <Win from={at(scene, 1)}>
      <QC y={250} w={1800} sz={54} short max="150" hi={wf(scene, 1, 'one hundred fifty')} m2={wf(scene, 1, 'one to one hundred fifty')} m3={wf(scene, 1, 'not the')} m4={wf(scene, 1, 'any n')} x={60} />
    </Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QC y={170} w={1240} sz={48} short max="150" hi={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Swap: React.FC<{ a: string; b: string; at: number }> = ({ a, b, at: s }) => {
  const f = useCurrentFrame();
  return f >= s ? <Tex tex={b} size={60} color={OK} /> : <Tex tex={a} size={60} />;
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ex = w(6, 'extra skips');
  return (
    <>
      <Chip x={150} y={128} start={w(0, 'reach')} color={VIO} soft size={50}>when does it reach 150?</Chip>
      <EqSplit x={150} y={230} size={60} parts={[[T`600! \to`, w(0, 'six hundred')], [T`120`, w(1, 'one hundred twenty')], [T`{} + 24`, w(1, 'twenty four')], [T`{} + 4`, w(1, 'plus four')], [T`= 148 \text{ zeros}`, w(1, 'forty eight')]]} />
      <Label x={150} y={315} start={w(1, 'one hundred twenty')} center={false} size={48} color={C.muted}>÷ 5, ÷ 25, ÷ 125</Label>
      <EqSplit x={150} y={395} size={60} parts={[[T`605! \to`, w(2, 'six hundred five')], [T`149`, w(2, 'forty nine')]]} />
      <EqSplit x={750} y={395} size={60} parts={[[T`610! \to`, w(2, 'six hundred ten')], [T`150`, w(2, 'exactly', 0, 8)]]} lastColor={GRN} />
      <EqSplit x={150} y={500} size={60} parts={[[T`610 \div 5 =`, w(3, 'over five')], [T`122`, w(3, 'one hundred twenty two')]]} />
      <Label x={150} y={575} start={w(3, 'counts show')} center={false} size={48} color={C.muted}>122 counts show up</Label>
      <EqSplit x={150} y={650} size={60} parts={[[T`150 - {}`, w(4, 'one hundred fifty')], [T`122 =`, w(4, 'one hundred twenty two')], [<Swap key="s" a="?" b="28" at={w(5, 'twenty eight')} />, w(4, 'is')]]} />
      <Badge x={1600} y={290} value="28" start={end} />
      <Label x={1600} y={430} start={end} size={52} color={OK}>28 numbers</Label>
      <Confetti x={1600} y={290} start={end} seed={9} />
      <EqSplit x={1000} y={570} size={60} parts={[[T`24 + {}`, w(6, 'twenty four')], [T`4 =`, w(6, 'plus four')], [T`28`, w(6, 'extra skips', 0, 20)]]} lastColor={GRN} />
      <Label x={1000} y={650} start={w(6, 'multiples of twenty five')} center={false} size={48} color={C.muted}>multiples of 25</Label>
      <Label x={1000} y={720} start={w(6, 'extra skips')} center={false} size={48} color={C.muted}>extra:</Label>
      {[125, 250, 375, 500].map((v, i) => <Chip key={v} x={1150 + i * 170} y={715} start={ex + i * 10} color={VIO} soft size={48}>{v}</Chip>)}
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
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the factorial odometer with glowing zeros over a faded grey 1-100 board under a "?". No answer, no marks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Missing', <span key="u" style={{ color: RED }}>Endings?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 100, fontWeight: 900 }}>n!</span>
        <span style={{ fontSize: 70, fontWeight: 900, color: MET, margin: '0 6px' }}>=</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 84, height: 116, boxSizing: 'border-box', borderRadius: 18, background: 'rgba(33,196,93,0.18)', border: `6px solid ${OK}`, color: '#16813f', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 18px ${OK}` }}>0</div>
        ))}
      </div>
      <div style={{ position: 'relative', width: 646, height: 160, opacity: 0.7 }}>
        {Array.from({ length: 100 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: (i % 20) * 32.3, top: Math.floor(i / 20) * 32, width: 28, height: 28, borderRadius: 7, background: NEU, border: '3px solid #cfd4e2', boxSizing: 'border-box' }} />
        ))}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 230, fontWeight: 900, color: VIO, textShadow: '0 0 0 #fff, 4px 4px 0 #fff, -4px -4px 0 #fff, 4px -4px 0 #fff, -4px 4px 0 #fff, 0 8px 20px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
void rc;
void W;
