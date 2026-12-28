import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-five-fence-posts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -999; // "already on screen" start frame
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const DARK = '#7a1010';
/** Paints: red, blue, green, yellow; the variant adds purple and orange. */
const PAINT: Record<string, string> = { R: '#f2555a', B: '#4a7cf6', G: '#2fb36b', Y: '#f5b82e', P: '#7b61ff', O: '#f58a2e' };
const FOUR = ['R', 'B', 'G', 'Y'];
const SIX = [...FOUR, 'P', 'O'];

// ---------- word timing (words.json: frame of each spoken word relative to its line start) ----------
type Words = Record<string, [string, number][]>;
const flat = (s: Scene, i: number) => {
  const out: [string, number][] = [];
  for (const [w, fr] of (WORDS as unknown as Words)[`${s.id}:${i}`]) {
    for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, fr]);
  }
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`nth` = which occurrence, `skip` = word inside the phrase). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = flat(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, starting behind phrase `after`. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = flat(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    let found = false;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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
  const ws = flat(s, i);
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 0, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A product on one row: first factor plain, the others as "× n" (balanced spacing); optional "= result" part. */
const prod = (ns: (string | number)[], ts: number[], res?: [string | number, number]): Part[] => [
  ...ns.map((n, i) => [(i ? T`{}\times ` : '') + n + (i === ns.length - 1 && res ? ' = {}' : ''), ts[i]] as Part),
  ...(res ? [[String(res[0]), res[1]] as Part] : []),
];

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -10, top: '50%', width: `calc(${ease(f, strike, 10) * 100}% + 20px)`, height: 10, borderRadius: 5, background: '#7a1010', transform: 'translateY(-50%) rotate(-3deg)', transformOrigin: '0 50%' }} />}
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

// ---------- the fence ----------
type SS = [string, number, string?]; // paint key / counter text ('' = blank, '?' = unknown), start frame, optional colour
type ArcP = { start: number; end?: number; color?: string; colors?: [number, string][]; label?: string; labels?: [number, string][]; arrow?: boolean };
type Hot = { i: number; start: number; color: string; end?: number };
type GapMark = { i: number; start: number; end?: number; t?: string; color?: string }; // mark between posts i+1 and i+2
const NEQ = (s: number, step = 4): GapMark[] => [0, 1, 2, 3].map((i) => ({ i, start: s + i * step }));
const geo = (cx: number, pw: number, gap: number) => {
  const W = 5 * pw + 4 * gap;
  const x0 = cx - W / 2;
  return { W, x0, xl: (i: number) => x0 + i * (pw + gap), xc: (i: number) => x0 + i * (pw + gap) + pw / 2 };
};
const P5 = (s: string, t: number | number[] = NOW): SS[][] => [...s].map((c, i) => [['', NOW], [c === '_' ? '' : c, Array.isArray(t) ? t[i] : t]] as SS[]);
const last = <A extends [unknown, number, ...unknown[]]>(a: A[], f: number) => [...a].filter((q) => f >= q[1]).pop();

const Fence: React.FC<{
  cx: number; y: number; pw: number; ph: number; gap: number; posts?: SS[][]; counters?: SS[][]; marks?: GapMark[]; arc?: ArcP; arcH?: number;
  nums?: number; hot?: Hot[]; start?: number; end?: number; fifth?: (f: number) => number;
}> = ({ cx, y, pw, ph, gap, posts = P5('_____'), counters, marks = [], arc, arcH = 100, nums, hot = [], start = NOW, end = INF, fifth }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = geo(cx, pw, gap);
  const op5 = fifth ? fifth(f) : 1;
  const railEnd = g.xl(3) + pw + 14 + (g.xl(4) - g.xl(3)) * op5;
  const x1 = g.xc(0), x5 = g.xc(4);
  const arcOn = arc && f >= arc.start && f < (arc.end ?? INF);
  const aCol = arc ? (arc.colors ?? []).filter(([t]) => f >= t).pop()?.[1] ?? arc.color ?? VIO : VIO;
  const aLab = arc ? (arc.labels ?? []).filter(([t]) => f >= t).pop()?.[1] ?? arc.label ?? '=' : '';
  const aP = arc ? ease(f, arc.start, 22) : 0;
  const aO = arc ? 1 - ease(f, (arc.end ?? INF) - 8, 8) : 1;
  const k = arcH / 0.75;
  const numY = y + ph + 6;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0.22, 0.8].map((r) => (
        <div key={r} style={{ position: 'absolute', left: g.x0 - 14, top: y + ph * r - 7, width: railEnd - g.x0 + 14, height: 14, borderRadius: 7, background: '#d9c3a0' }} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const seen = posts[i].filter((a) => f >= a[1]);
        const st = seen[seen.length - 1], prev = seen[seen.length - 2];
        const hh = hot.find((h) => h.i === i && f >= h.start && f < (h.end ?? INF));
        const p = st ? ease(f, st[1], 9) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: g.xl(i), top: y, width: pw, height: ph, boxSizing: 'border-box', borderRadius: `${pw / 2}px ${pw / 2}px 12px 12px`, overflow: 'hidden', background: (prev && PAINT[prev[0]]) || '#fff', border: `6px solid ${hh ? hh.color : '#aab1c3'}`, boxShadow: hh ? `0 0 24px 4px ${hh.color}` : 'none', opacity: i === 4 ? op5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {st && PAINT[st[0]] && <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: `${p * 100}%`, background: PAINT[st[0]] }} />}
            {st && st[0] === '?' && <div style={{ fontSize: Math.min(96, pw), fontWeight: 900, color: st[2] ?? AMB, opacity: p }}>?</div>}
          </div>
        );
      })}
      {marks.filter((m) => f >= m.start && f < (m.end ?? INF)).map((m, j) => (
        <div key={j} style={{ position: 'absolute', left: g.xl(m.i) + pw, top: y + ph * 0.51 - 42, width: gap, display: 'flex', justifyContent: 'center', fontSize: 68, lineHeight: '84px', fontWeight: 900, color: m.color ?? VIO, opacity: ease(f, m.start, 8), transform: `scale(${Math.min(1, pop(f, m.start))})` }}>{m.t ?? '≠'}</div>
      ))}
      {arc && arcOn && (
        <div style={{ opacity: aO }}>
          <svg style={{ position: 'absolute', left: 0, top: 0, clipPath: `inset(0 ${1920 - (x1 - 24 + (x5 - x1 + 48) * aP)}px 0 0)` }} width={1920} height={1080}>
            <path d={`M ${x1} ${y - 6} C ${x1} ${y - k} ${x5} ${y - k} ${x5} ${y - (arc.arrow ? 26 : 6)}`} fill="none" stroke={aCol} strokeWidth={9} strokeDasharray="20 14" strokeLinecap="round" />
            {arc.arrow && <polygon points={`${x5},${y - 3} ${x5 - 20},${y - 35} ${x5 + 20},${y - 35}`} fill={aCol} />}
          </svg>
          <div style={{ position: 'absolute', left: cx, top: y - arcH - 42, transform: `translateX(-50%) scale(${Math.min(1, pop(f, arc.start + 12))})`, background: C.bg, borderRadius: 999, padding: '0 18px', fontSize: aLab.length > 1 ? 54 : 76, lineHeight: '84px', fontWeight: 900, color: aCol, whiteSpace: 'nowrap' }}>{aLab}</div>
        </div>
      )}
      {nums !== undefined && [0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: g.xc(i) - 60, top: numY, width: 120, textAlign: 'center', fontSize: 48, lineHeight: '54px', fontWeight: 800, color: C.muted, opacity: ease(f, nums, 8) * (i === 4 ? op5 : 1) }}>{i + 1}</div>
      ))}
      {counters && counters.map((cl, i) => {
        const st = last(cl, f);
        if (!st || !st[0]) return null;
        const word = st[0].length > 2;
        return (
          <div key={i} style={{ position: 'absolute', left: g.xc(i) - 80, top: numY + 56, width: 160, textAlign: 'center', fontSize: word ? 48 : 64, lineHeight: '74px', fontWeight: 900, color: st[2] ?? GRN, transform: `scale(${Math.min(1.1, pop(f, st[1]))})`, opacity: ease(f, st[1], 6) }}>{st[0]}</div>
        );
      })}
    </div>
  );
};

/** A bracket joining two x positions, with a label on its bar. `dir` -1 = bar above y, 1 = bar below y. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; h?: number; dir?: 1 | -1; start: number; end?: number; color: string; children: React.ReactNode; size?: number; bg?: string }> = ({ x1, x2, y, h = 40, dir = 1, start, end = INF, color, children, size = 60, bg = C.bg }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const yb = y + dir * h;
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} V ${yb} H ${x2} V ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: yb - 34, transform: 'translateX(-50%)', background: bg, padding: '0 14px', fontSize: size, lineHeight: '68px', fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** Paint cans. `grey` = cans struck out from a frame on (the last entry reached counts). */
const Cans: React.FC<{ cx: number; y: number; size?: number; gap?: number; paints?: string[]; starts?: number[]; start: number; end?: number; grey?: [string[], number][] }> = ({
  cx, y, size = 100, gap = 24, paints = FOUR, starts, start, end = INF, grey = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = paints.length * size + (paints.length - 1) * gap;
  const gl = last(grey, f);
  return (
    <div style={{ position: 'absolute', left: cx - W / 2, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {paints.map((l, i) => {
        const st = starts ? starts[i] : start + i * 3;
        const off = gl ? gl[0].includes(l) : false;
        return (
          <div key={l} style={{ position: 'relative', width: size, height: size, opacity: ease(f, st, 6), transform: `scale(${Math.min(1, pop(f, st))})` }}>
            <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity: off ? 0.3 : 1 }}>
              <path d="M 14 22 V 86 Q 50 102 86 86 V 22 Z" fill="#c3c9d6" />
              <path d="M 14 36 V 76 Q 50 92 86 76 V 36 Q 50 52 14 36 Z" fill={PAINT[l]} />
              <ellipse cx={50} cy={22} rx={36} ry={13} fill={PAINT[l]} stroke="#9aa2b4" strokeWidth={5} />
            </svg>
            {off && gl && <div style={{ position: 'absolute', left: -6, top: size / 2 - 5, width: (size + 12) * ease(f, gl[1], 8), height: 10, borderRadius: 5, background: DARK, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Five numbered dots in a row that bend into a ring of four: the two ends meet on top as one dot. (x, y) = the lowest dot. */
const Chain: React.FC<{ x: number; y: number; d0: number; d1: number; size: number; start: number; end?: number; bend: number; dur: number; merge: number; hot?: Hot[]; ends?: string }> = ({ x, y, d0, d1, size, start, end = INF, bend, dur, merge, hot = [], ends }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, bend, dur);
  const d = d0 + (d1 - d0) * p;
  const kap = Math.max(1e-6, (2 * Math.PI * p) / (4 * d));
  const pt = (s: number) => [x + Math.sin(kap * s * d) / kap, y - (1 - Math.cos(kap * s * d)) / kap];
  const line = Array.from({ length: 41 }, (_, i) => pt(-2 + i / 10).map((v) => v.toFixed(1)).join(',')).join(' ');
  const m = ease(f, merge, 12);
  const top = pt(-2);
  const face = (i: number): React.CSSProperties => {
    const h = hot.find((q) => q.i === i && f >= q.start && f < (q.end ?? INF));
    const paint = ends && (i === 0 || i === 4);
    return { background: paint ? ends : '#fff', color: paint ? '#fff' : C.ink, border: `6px solid ${h ? h.color : VIO}`, boxShadow: h ? `0 0 20px ${h.color}` : 'none', boxSizing: 'border-box', height: size, lineHeight: `${size - 12}px`, borderRadius: size / 2, textAlign: 'center', fontSize: Math.max(48, size * 0.55), fontWeight: 900, position: 'absolute' };
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><polyline points={line} fill="none" stroke="#c9bfff" strokeWidth={12} /></svg>
      {[0, 1, 2, 3, 4].map((i) => {
        const [px, py] = pt(i - 2);
        return <div key={i} style={{ ...face(i), left: px - size / 2, top: py - size / 2, width: size, opacity: i === 0 || i === 4 ? 1 - m : 1 }}>{i + 1}</div>;
      })}
      {m > 0 && <div style={{ ...face(0), left: top[0] - size * 1.05, top: top[1] - size / 2, width: size * 2.1, opacity: m, whiteSpace: 'nowrap' }}>1 = 5</div>}
    </div>
  );
};

// ---------- question card and choices ----------
const MarkReg: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>
      {children}
    </span>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <MarkReg on={on}>{children}</MarkReg>);
const cardS = (x: number, y: number, w: number, sz: number, weight: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: weight, lineHeight: 1.36 });
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardS(x, y, w, sz, 400), ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Five fence posts')} stand in a row. Each post is painted {mk(m2, 'one of 4 colors')}. Posts {mk(m3, 'next to each other must be different colors')}, and {mk(m4, 'the first and last posts must be the same color')}. How many ways can the posts be painted?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; start: number }> = ({ x = 60, y, w, sz, start }) => {
  const f = useCurrentFrame();
  return <div style={{ ...cardS(x, y, w, sz, 700), textAlign: 'center', ...fadeUp(f, start, 10) }}>5 posts, 6 colors. Neighbors differ, <span style={{ whiteSpace: 'nowrap' }}>first = last.</span> How many ways?</div>;
};
const CHOICES = ['36', '48', '72', '81', '84'];
const ChoiceRow: React.FC<{ y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; x?: number; gap?: number }> = ({ y, size, pulses = [], greenAt = INF, start = 0, x, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, top: y, display: 'flex', justifyContent: 'center', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const both = wf(scene, 0, 'both ends');
  return (
    <>
      <Fence cx={960} y={300} pw={150} ph={320} gap={90} posts={P5('R___R', both)} arc={{ start: wf(scene, 0, 'match') }} arcH={110} />
      <Cans cx={627} y={690} size={120} gap={40} start={-30} />
      <Chip x={1302} y={698} center start={wf(scene, 0, 'how many')} color={VIO} size={60}>How many ways?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['thirty six', 'forty eight', 'seventy two', 'eighty one', 'eighty four'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Fence cx={960} y={190} pw={76} ph={150} gap={60} marks={NEQ(wf(scene, 2, 'different'))} arc={{ start: wf(scene, 2, 'first and last') }} arcH={58} />
      <Cans cx={1580} y={210} size={90} start={0} starts={[0, 1, 2, 3].map((i) => wf(scene, 1, 'four colors') + i * 4)} />
      <QCard y={365} w={1800} sz={52} m1={wf(scene, 1, 'five fence')} m2={wf(scene, 1, 'one of four')} m3={wf(scene, 2, 'next to')} m4={wf(scene, 2, 'first and last')} />
      <ChoiceRow y={650} size={58} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a0 = sq(scene, 0, 'red blue red green red', 'so');
  const a1 = sq(scene, 1, 'red blue red blue green', 'but');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  // line 3: post 5 turns red, so the fence is allowed again, with only two colors
  const posts: SS[][] = a0.map((t, i) => [['', NOW], ['RBRGR'[i], t], ['', L1 - 4], ['RBRBG'[i], a1[i]], ...(i === 4 ? [['R', L2] as SS] : [])]);
  const bad = wf(scene, 1, 'first and last');
  return (
    <>
      <QCard y={140} w={900} sz={48} />
      <ChoiceRow x={60} y={670} size={48} gap={12} />
      <Fence cx={1420} y={290} pw={100} ph={250} gap={66} posts={posts} nums={0} marks={NEQ(NOW)}
        arc={{ start: NOW, colors: [[a0[4], OK], [L1 - 4, VIO], [bad, RED], [L2, OK]], labels: [[bad, '✗'], [L2, '=']] }} arcH={90} />
      <Chip x={1420} y={630} center start={wf(scene, 0, 'allowed')} end={L1 - 2} color={OK} size={56}>✓ allowed</Chip>
      <Chip x={1420} y={630} center start={wf(scene, 1, 'not')} end={at(scene, 2) - 2} color={RED} size={56}>✗ ends don't match</Chip>
      <Cans cx={1420} y={615} size={80} start={at(scene, 2)} />
      <Label x={1420} y={715} size={52} color={VIO} start={wf(scene, 2, "don't have")}>no need to use all 4</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} sz={48} y={135} />
    <ChoiceRow x={60} y={512} size={54} />
    <Fence cx={500} y={698} pw={64} ph={140} gap={60} marks={NEQ(NOW)} arc={{ start: NOW }} arcH={50} />
    <Cans cx={1070} y={715} size={90} start={NOW} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

// ---------- solution 1: setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const g = geo(720, 110, 86);
  const t = {
    copy: wf(scene, 0, 'copies'), set: wf(scene, 0, 'fifth is set'),
    c1: wf(scene, 2, 'four choices'), c2: wf(scene, 3, 'three choices'),
    q4: wf(scene, 4, 'fourth post'), n3: wf(scene, 4, 'third'), n5: wf(scene, 4, 'fifth'), cp: wf(scene, 4, 'copies the first'),
    h3: wf(scene, 5, 'the third', 0, 1), h1: wf(scene, 5, 'the first', 0, 1), same: wf(scene, 5, 'same color'),
  };
  const posts: SS[][] = [[], [], [['?', t.n3]], [['?', t.q4]], []];
  const counters: SS[][] = [[['4', t.c1]], [['3', t.c2]], [], [], [['copy', t.set, VIO]]];
  const hot: Hot[] = [
    { i: 0, start: wf(scene, 2, 'first post'), end: at(scene, 3), color: GRN },
    { i: 1, start: wf(scene, 3, 'second'), end: at(scene, 4), color: GRN },
    { i: 3, start: t.q4, color: AMB },
    { i: 0, start: t.cp, end: at(scene, 5), color: VIO }, { i: 4, start: t.cp, end: at(scene, 5), color: VIO },
    { i: 0, start: t.h1, color: VIO }, { i: 2, start: t.h3, color: VIO },
  ];
  const marks: GapMark[] = [{ i: 0, start: wf(scene, 3, 'differ') }, { i: 2, start: t.n3 }, { i: 3, start: t.n5 }];
  return (
    <>
      <Fence cx={720} y={290} pw={110} ph={250} gap={86} posts={posts} nums={0} counters={counters} hot={hot} marks={marks}
        arc={{ start: t.copy, label: 'copy', arrow: true }} arcH={100} />
      <Label x={50} y={614} center={false} size={48} color={GRN} start={t.c1}>choices</Label>
      <Chain x={1580} y={480} d0={128} d1={215} size={84} start={at(scene, 1) - 8} bend={wf(scene, 1, 'bending')} dur={74} merge={wf(scene, 1, 'two ends')} hot={hot} />
      <Bracket x1={g.xc(0)} x2={g.xc(2)} y={695} h={62} start={t.same} color={AMB} size={56}>same color?</Bracket>
    </>
  );
};

// ---------- solution 1: the two cases ----------
type CT = { hdr: number; a: number[]; link: number; cans: number; lab4: number; grey: [string[], number][]; c: number[]; row: number[] };
const FY = 290, FH = 170; // case fence
const CaseCol: React.FC<{ n: 1 | 2; t: CT }> = ({ n, t }) => {
  const cx = n === 1 ? 480 : 1440;
  const col = n === 1 ? GRN : VIO;
  const g = geo(cx, 84, 60);
  const paint = n === 1 ? 'RBR' : 'RBG';
  const posts: SS[][] = [[['', NOW], ['R', t.a[0]]], [['', NOW], ['B', t.a[1]]], [['', NOW], [paint[2], t.a[2]]], [['?', NOW]], [['', NOW], ['R', t.a[0] + 6]]];
  const ch = n === 1 ? [4, 3, 1, 3] : [4, 3, 2, 2];
  const counters: SS[][] = [...ch.map((v, i) => [[String(v), t.c[i]]] as SS[]), [['copy', t.a[0] + 6, C.muted]]];
  return (
    <>
      <Label x={cx} y={135} size={56} weight={900} color={col} start={t.hdr}>{n === 1 ? 'Case 1: 3rd = 1st' : 'Case 2: 3rd is new'}</Label>
      <Fence cx={cx} y={FY} pw={84} ph={FH} gap={60} posts={posts} nums={NOW} counters={counters} start={t.hdr} />
      <Bracket x1={g.xc(0)} x2={g.xc(2)} y={FY - 8} h={36} dir={-1} start={t.link} color={col}>{n === 1 ? '=' : '≠'}</Bracket>
      <Label x={cx - 330} y={632} center={false} size={48} color={C.muted} start={t.cans} end={t.lab4 > t.cans ? t.lab4 : INF}>{t.lab4 > t.cans ? 'post 3:' : 'post 4:'}</Label>
      {t.lab4 > t.cans && <Label x={cx - 330} y={632} center={false} size={48} color={C.muted} start={t.lab4}>post 4:</Label>}
      <Cans cx={cx + 90} y={615} size={88} start={t.cans} grey={t.grey} />
      <EqSplit x={cx} y={735} center size={62} lastColor={OK} parts={prod(ch, t.row.slice(0, 4), [n === 1 ? 36 : 48, t.row[4]])} />
    </>
  );
};
const Divider: React.FC<{ start: number; top?: number; h?: number }> = ({ start, top = 140, h = 680 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 957, top, width: 6, height: h * ease(f, start, 20), borderRadius: 3, background: C.line }} />;
};
const case1T = (scene: Scene): CT => {
  const a = sq(scene, 0, 'red blue red', 'like');
  const cans = wf(scene, 1, 'fourth');
  return {
    hdr: wf(scene, 0, 'first case'), a, link: a[2] + 6, cans, lab4: cans, grey: [[['R'], wf(scene, 1, 'dodges')]],
    c: [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 1, 'one choice'), wf(scene, 1, 'gets three', 0, 1)],
    row: [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'one'), wf(scene, 2, 'three', 1), wf(scene, 2, 'thirty six')],
  };
};
const case2T = (scene: Scene): CT => {
  const a = sq(scene, 0, 'red blue green', 'like');
  return {
    hdr: wf(scene, 0, 'second case'), a, link: a[2] + 6, cans: wf(scene, 0, "it can't"), lab4: wf(scene, 1, 'fourth'),
    grey: [[['R', 'B'], wf(scene, 0, 'first two')], [[], wf(scene, 1, 'fourth')], [['R', 'G'], wf(scene, 1, 'red and green')]],
    c: [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 0, 'so two', 0, 1), wf(scene, 1, 'leaves two', 0, 1)],
    row: [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'two'), wf(scene, 2, 'two', 1), wf(scene, 2, 'forty eight')],
  };
};
const N4 = [NOW, NOW, NOW, NOW, NOW];
const DONE1: CT = { hdr: NOW, a: N4, link: NOW, cans: NOW, lab4: NOW + 1, grey: [[['R'], NOW]], c: N4, row: N4 };
const DONE2: CT = { ...DONE1, grey: [[['R', 'G'], NOW]] };
const Case1Scene: SceneComponent = ({ scene }) => <><Divider start={0} /><CaseCol n={1} t={case1T(scene)} /></>;
const Case2Scene: SceneComponent = ({ scene }) => <><Divider start={NOW} /><CaseCol n={1} t={DONE1} /><CaseCol n={2} t={case2T(scene)} /></>;

/** "a + b = [box]": the box fills with the total at `fill`. */
const Sum: React.FC<{ y: number; size: number; a: string; b: string; total: string; ta: number; tp: number; tb: number; te: number; fill: number; fly?: (i: 0 | 1) => string }> = ({ y, size, a, b, total, ta, tp, tb, te, fill, fly }) => {
  const f = useCurrentFrame();
  const on = f >= fill;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 32, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: OK, opacity: ease(f, ta, 6), transform: fly?.(0) }}>{a}</span>
      <span style={{ opacity: ease(f, tp, 8) }}>+</span>
      <span style={{ color: OK, opacity: ease(f, tb, 6), transform: fly?.(1) }}>{b}</span>
      <span style={{ opacity: ease(f, te, 8) }}>=</span>
      <span style={{ width: size * 2.2, height: size * 1.3, boxSizing: 'border-box', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? 'rgba(33,196,93,0.12)' : '#fff', color: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, te, 8), transform: `scale(${on ? Math.min(1.12, pop(f, fill)) : 1})` }}>{on ? total : ''}</span>
    </div>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = wf(scene, 0, 'so we add');
  const k = ease(f, so, 26);
  const fill = wf(scene, 1, 'eighty four');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, so, 14) }}>
        <Divider start={NOW} /><CaseCol n={1} t={DONE1} /><CaseCol n={2} t={DONE2} />
      </div>
      <Sum y={330} size={110} a="36" b="48" total="84" ta={so} tb={so} tp={wf(scene, 0, 'plus')} te={wf(scene, 0, 'that makes')} fill={fill}
        fly={(i) => `translate(${(1 - k) * (i ? 660 : -40)}px, ${(1 - k) * 365}px)`} />
      <ChoiceRow y={640} size={62} start={so + 8} greenAt={fill} />
      <Confetti x={1620} y={400} start={fill} seed={14} />
      <Badge x={1620} y={400} value="84" start={fill} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [, , L2, L3, L4, L5, , L7] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const g = geo(960, 90, 76);
  const forget = wf(scene, 0, 'forget'), back = wf(scene, 2, 'fifth'), copy = wf(scene, 2, 'copy');
  const m4 = wf(scene, 3, 'fourth post matches', 0, 2);
  const clash = wf(scene, 3, 'match');
  const c = [wf(scene, 1, 'four choices'), wf(scene, 1, 'three'), wf(scene, 1, 'three', 1), wf(scene, 1, 'three', 2)];
  const w = wf(scene, 3, 'when');
  const posts: SS[][] = [[['R', w]], [['B', w + 4]], [['G', w + 8]], [['', NOW], ['R', m4]], [['', NOW], ['R', w + 4]]];
  const counters: SS[][] = c.map((t, i) => [[i ? '3' : '4', t], ['', L2 - 4]]);
  counters[3].push(['copy', wf(scene, 5, 'copies'), RED]);
  const diff = wf(scene, 5, 'all different');
  const hot: Hot[] = [{ i: 3, start: clash, end: L4, color: DARK }, { i: 4, start: clash, end: L4, color: DARK },
    { i: 2, start: wf(scene, 4, 'third post'), end: L5, color: VIO }, ...[0, 1, 2].map((i) => ({ i, start: diff, end: at(scene, 6), color: OK }))];
  const marks: GapMark[] = [{ i: 3, start: clash, t: '✗', color: RED }, { i: 2, start: wf(scene, 4, 'next to') }];
  return (
    <>
      <Win from={0} to={L7}>
        <Fence cx={960} y={265} pw={90} ph={185} gap={76} posts={posts} nums={NOW} counters={counters} hot={hot} marks={marks}
          fifth={(q) => 1 - ease(q, forget, 14) + ease(q, back, 14)} arc={{ start: copy, label: 'copy', arrow: true }} arcH={80} />
        <Bracket x1={g.xc(0)} x2={g.xc(2)} y={516} h={36} start={wf(scene, 4, "can't match")} end={L5} color={VIO}>≠</Bracket>
        <Label x={g.xc(1)} y={522} size={52} color={OK} start={diff}>all different</Label>
        <EqSplit x={960} y={600} center size={60} parts={prod([4, 3, 3, 3], [wf(scene, 1, 'four', 1), wf(scene, 1, 'three', 3), wf(scene, 1, 'three', 4), wf(scene, 1, 'three', 5)], [108, wf(scene, 1, 'one hundred eight')])} />
        <Label x={1325} y={608} center={false} size={48} color={C.muted} start={wf(scene, 1, 'one hundred eight')}>first 4 posts</Label>
        <EqSplit x={960} y={680} center size={60} color={RED} lastColor={RED} parts={prod([4, 3, 2], [wf(scene, 5, 'four'), wf(scene, 5, 'three', 1), wf(scene, 5, 'two')], [24, wf(scene, 5, 'twenty four')])} />
        <Label x={1325} y={688} center={false} size={48} color={RED} start={wf(scene, 5, 'bad')}>bad</Label>
        <EqSplit x={960} y={760} center size={60} lastColor={OK} parts={[[T`108`, wf(scene, 6, 'one hundred eight')], [T`{}- 24 = {}`, wf(scene, 6, 'minus')], [T`84`, wf(scene, 6, 'eighty four')]]} />
        <Chip x={1325} y={758} start={wf(scene, 6, 'matches')} color={OK} soft size={48}>✓ matches</Chip>
      </Win>
      <Win from={L7} to={INF}>
        <Fence cx={960} y={165} pw={100} ph={230} gap={76} posts={P5('RBGYR')} />
        <Card x={260} y={440} w={1400} h={330} start={L7} color={VIO} />
        <Label x={960} y={480} size={64} weight={900} color={VIO} start={wf(scene, 7, 'one extra')}>Extra rule spoils an easy count?</Label>
        <Label x={960} y={610} size={64} weight={900} color={GRN} start={wf(scene, 7, 'count', 1)}>Count, then take away.</Label>
      </Win>
      {f < L3 && f >= back && <Label x={960} y={522} size={52} color={RED} start={wf(scene, 2, 'break')} end={L3}>rule broken?</Label>}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const hdr = (val: string, s: number, e: number, strike: number) => <Chip x={150} y={210} start={s} end={e} color={RED} size={72} strike={strike}>{val}</Chip>;
  const row = (parts: Part[], e: number) => <EqSplit x={150} y={350} size={68} end={e} parts={parts} />;
  const lbl = (txt: string, y: number, s: number, e: number, color = RED) => <Label x={150} y={y} center={false} size={54} color={color} start={s} end={e}>{txt}</Label>;
  const F = { cx: 1390, y: 290, pw: 90, ph: 240, gap: 52, nums: NOW };
  const g = geo(F.cx, F.pw, F.gap);
  const link = { x1: g.xc(0), x2: g.xc(2), y: F.y - 8, h: 40, dir: -1 as const, bg: '#fff' };
  const only1 = wf(scene, 0, 'only'), only2 = wf(scene, 1, 'only');
  const t3 = wf(scene, 3, 'three choices');
  const w3 = wf(scene, 3, 'when');
  const each = wf(scene, 4, 'first four posts'), p1 = wf(scene, 5, 'first post');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* 36 */}
      {hdr('36', wf(scene, 0, 'thirty six'), L[1], only1)}
      {row(prod([4, 3, 1, 3], [0, 0, 0, 0].map(() => only1)), L[1])}
      {lbl('only case 1: 3rd = 1st', 470, wf(scene, 0, 'first case'), L[1])}
      <Win to={L[1]}>
        <Fence {...F} posts={P5('RBR?R')} />
        <Bracket {...link} start={wf(scene, 0, 'matches')} color={GRN}>=</Bracket>
      </Win>
      {/* 48 */}
      {hdr('48', L[1], L[2], only2)}
      {row(prod([4, 3, 2, 2], [0, 0, 0, 0].map(() => only2)), L[2])}
      {lbl('only case 2: 3rd is new', 470, wf(scene, 1, 'second case'), L[2])}
      <Chip x={150} y={600} start={wf(scene, 1, 'need both')} end={L[2]} color={OK} size={56}>add both cases</Chip>
      <Win from={L[1]} to={L[2]}>
        <Fence {...F} posts={P5('RBG?R')} />
        <Bracket {...link} start={wf(scene, 1, 'is new')} color={VIO}>≠</Bracket>
      </Win>
      {/* 72 */}
      {hdr('72', L[2], L[4], t3)}
      {row(prod([4, 3, 3, 2], [wf(scene, 2, 'four times'), wf(scene, 2, 'three'), wf(scene, 2, 'three', 1), wf(scene, 2, 'two', 2)]), L[4])}
      {lbl('4th post: always 2?', 470, wf(scene, 2, 'two choices'), L[4])}
      <Win from={L[2]} to={L[4]}>
        <Fence {...F} posts={[[['R', w3]], [['B', w3 + 4]], [['R', wf(scene, 3, 'matches')]], [['?', NOW]], [['R', w3]]]} hot={[{ i: 3, start: wf(scene, 2, 'fourth post'), color: AMB }]} />
        <Bracket {...link} start={wf(scene, 3, 'matches') + 6} color={GRN}>=</Bracket>
        <Cans cx={F.cx} y={625} size={100} paints={['B', 'G', 'Y']} start={t3} />
      </Win>
      <Chip x={150} y={630} start={t3} end={L[4]} color={OK} size={56}>3 choices here</Chip>
      {/* 81 */}
      {hdr('81', L[4], INF, L[5])}
      {row(prod([3, 3, 3, 3], [1, 2, 3, 4].map((n) => wf(scene, 4, 'three', n))), INF)}
      {lbl('posts 1–4: 3 each?', 470, wf(scene, 4, 'three choices'), INF)}
      <Win from={L[4]} to={INF}>
        <Fence {...F} hot={[{ i: 0, start: p1, color: GRN }]}
          counters={[[['3', each, RED], ['4', wf(scene, 5, 'all four')]], [['3', each + 4, RED], ['', p1]], [['3', each + 8, RED], ['', p1]], [['3', each + 12, RED], ['', p1]], []]} />
        <Cans cx={F.cx} y={685} size={95} start={wf(scene, 5, 'gets all')} />
      </Win>
      <Chip x={150} y={630} start={wf(scene, 5, 'all four')} color={OK} size={56}>1st post: all 4 colors</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const six = wf(scene, 0, 'six colors');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fence cx={960} y={270} pw={100} ph={220} gap={76} marks={NEQ(wf(scene, 1, 'neighbors'))} arc={{ start: wf(scene, 1, 'first and last') }} arcH={90} />
      <Cans cx={960} y={530} size={110} gap={34} paints={SIX} start={six} starts={SIX.map((_, i) => six + i * 4)} />
      <VCard y={690} x={60} w={1800} sz={54} start={wf(scene, 1, 'how many')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={136} start={-30} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={256} w={1200} sz={56} start={-30} />
    <Fence cx={660} y={560} pw={76} ph={150} gap={64} marks={NEQ(NOW)} arc={{ start: NOW }} arcH={58} />
    <Cans cx={660} y={738} size={100} paints={SIX} start={NOW} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const fill = wf(scene, 4, 'six hundred');
  const c1 = wf(scene, 1, 'first case'), c2 = wf(scene, 2, 'second case');
  const split = wf(scene, 0, 'split');
  const mini = { y: 225, pw: 52, ph: 100, gap: 32 };
  return (
    <>
      <Win from={0} to={L1}>
        <Fence cx={960} y={280} pw={110} ph={250} gap={80} nums={NOW} posts={P5('__?__', split)} hot={[{ i: 2, start: split, color: AMB }]} arc={{ start: wf(scene, 0, 'copies'), label: 'copy', arrow: true }} />
        <Label x={960} y={640} size={68} weight={900} color={AMB} start={split}>Split on the 3rd post</Label>
      </Win>
      <Divider start={c1} top={140} h={280} />
      <Label x={480} y={140} size={56} weight={900} color={GRN} start={c1}>3rd = 1st</Label>
      <Fence cx={480} {...mini} posts={P5('RBR?R')} start={c1} />
      <EqSplit x={480} y={345} center size={62} lastColor={OK} parts={prod([6, 5, 1, 5], [wf(scene, 1, 'six'), wf(scene, 1, 'five'), wf(scene, 1, 'one'), wf(scene, 1, 'five', 1)], [150, wf(scene, 1, 'one hundred fifty')])} />
      <Label x={480} y={440} color={GRN} start={wf(scene, 1, 'five', 1)} end={at(scene, 3)}>post 4 dodges 1 color</Label>
      <Label x={1440} y={140} size={56} weight={900} color={VIO} start={c2}>3rd is new</Label>
      <Fence cx={1440} {...mini} posts={P5('RBG?R')} start={c2} />
      <EqSplit x={1440} y={345} center size={62} lastColor={OK} parts={prod([6, 5, 4, 4], [wf(scene, 2, 'six'), wf(scene, 2, 'five'), wf(scene, 2, 'four'), wf(scene, 2, 'four', 1)], [480, wf(scene, 2, 'four hundred eighty')])} />
      <Label x={1440} y={440} color={VIO} start={wf(scene, 2, 'four')} end={at(scene, 3)}>posts 3 and 4 dodge 2 each</Label>
      <Sum y={445} size={92} a="150" b="480" total="630" ta={at(scene, 3)} tp={wf(scene, 3, 'plus')} tb={wf(scene, 3, 'four hundred')} te={wf(scene, 3, 'makes')} fill={fill} />
      <Confetti x={1670} y={630} start={fill} seed={7} />
      <Badge x={1670} y={630} value="630" start={fill} />
      <Chime start={lineEnd(scene, 4)} />
      <EqSplit x={960} y={595} center size={58} parts={prod([6, 5, 5, 5], [wf(scene, 5, 'six'), wf(scene, 5, 'five'), wf(scene, 5, 'five', 1), wf(scene, 5, 'five', 2)], [750, wf(scene, 5, 'seven hundred fifty')])} />
      <EqSplit x={960} y={675} center size={58} color={RED} lastColor={RED} parts={prod([6, 5, 4], [wf(scene, 5, 'six', 1), wf(scene, 5, 'five', 3), wf(scene, 5, 'four')], [120, wf(scene, 5, 'one hundred twenty')])} />
      <EqSplit x={960} y={755} center size={58} lastColor={OK} parts={[[T`750 - 120 = {}`, wf(scene, 5, 'same total')], [T`630`, wf(scene, 5, 'total')]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const treat = wf(scene, 0, 'treat'), one = wf(scene, 0, 'one post'), row = wf(scene, 0, 'row becomes');
  const off = at(scene, 2, 0.45); // the two cases stay up until the sign-off
  const yes = wf(scene, 1, 'match'), no = wf(scene, 1, 'not');
  const mini = { y: 420, pw: 84, ph: 200, gap: 52 };
  return (
    <>
      <Fence cx={960} y={300} pw={120} ph={280} gap={90} posts={P5('R___R', wf(scene, 0, 'two ends'))} arc={{ start: wf(scene, 0, 'match') }} end={treat} />
      <Chain x={960} y={590} d0={210} d1={340} size={110} start={treat - 6} end={L1} bend={treat} dur={Math.max(20, row - treat)} merge={row} ends={PAINT.R} />
      <Label x={960} y={700} size={64} weight={900} color={VIO} start={one} end={L1}>Ends match → one post</Label>
      <Win from={L1} to={off}>
        <Label x={960} y={180} size={72} weight={900} start={wf(scene, 1, 'split')}>Does the 3rd post match the 1st?</Label>
        <Chip x={480} y={300} center start={yes} color={GRN} size={56}>yes: case 1</Chip>
        <Fence cx={480} {...mini} posts={P5('RBR?R')} start={yes} />
        <Chip x={1440} y={300} center start={no} color={VIO} size={56}>no: case 2</Chip>
        <Fence cx={1440} {...mini} posts={P5('RBG?R')} start={no} />
      </Win>
      <SignOff start={off} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-case1': Case1Scene,
  'sol1-case2': Case2Scene,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the half-painted fence and the "=" arc. No numbers, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Paint the', <span key="f" style={{ color: RED }}>Fence!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Fence cx={330} y={200} pw={92} ph={360} gap={38} posts={P5('RB??R')} arc={{ start: NOW }} arcH={120} />
    </div>
  </ThumbFrame>
);
