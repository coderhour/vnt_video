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

export const SLUG = '2026-12-24-six-squares-ends-differ';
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
const COL: Record<string, string> = { R: '#f2555a', B: '#4a7cf6', G: '#2fb36b', Y: '#f5b82e', P: '#7b61ff' };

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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: i && !String(t).startsWith('{}') ? size * 0.26 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A product on one row: first factor plain, the others as "× n" (balanced spacing); optional "= result" part. */
const prod = (ns: (string | number)[], ts: number[], res?: [string | number, number]): Part[] => [
  ...ns.map((n, i) => [(i ? T`{}\times ` : '') + n + (i === ns.length - 1 && res ? ' =' : ''), ts[i]] as Part),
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 80 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the row of squares ----------
type SS = [string, number]; // colour key ('' = empty, '?' = unknown), start frame
type ArcP = { i: number; j: number; start: number; end?: number; color?: string; colors?: [number, string][]; op?: (f: number) => number; label?: string; labels?: [number, string][]; arrow?: boolean; H?: number };
type Glow = { i: number; start: number; color: string; end?: number };
type BoxP = { i: number; j: number; start: number; end?: number; color: string; pad?: number };
const geo = (cx: number, s: number, n: number, gap = 12) => {
  const W = n * s + (n - 1) * gap;
  const x0 = cx - W / 2;
  return { W, x0, xl: (i: number) => x0 + i * (s + gap), xc: (i: number) => x0 + i * (s + gap) + s / 2 };
};
const latest = <V,>(a: [V, number][] | undefined, f: number) => a?.filter((q) => f >= q[1]).pop();
const E6 = (n: number, k = ''): SS[][] => Array.from({ length: n }, () => [[k, NOW]] as SS[]);
/** A fixed row from a string of colour keys. */
const fixed = (k: string): SS[][] => k.split('').map((c) => [[c === '_' ? '' : c, NOW]] as SS[]);

const Square: React.FC<{ x: number; y: number; s: number; k: string; p?: number }> = ({ x, y, s, k, p = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s * 0.14, background: COL[k], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, s * 0.46), fontWeight: 900, lineHeight: 1, opacity: Math.min(1, p * 1.6), transform: `scale(${p})` }}>{k}</div>
);

const Row: React.FC<{
  cx: number; y: number; s: number; slots: SS[][]; gap?: number; counters?: SS[][]; nums?: number; neq?: [number, number?]; neqN?: number; arcs?: ArcP[]; glow?: Glow[]; boxes?: BoxP[]; cover?: [number, number, number]; start?: number; end?: number;
}> = ({ cx, y, s, slots, gap = 12, counters, nums, neq, neqN, arcs = [], glow = [], boxes = [], cover, start = NOW, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = slots.length;
  const g = geo(cx, s, n, gap);
  const badge = Math.max(56, s * 0.4);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {boxes.filter((b) => f >= b.start && f < (b.end ?? INF)).map((b, k) => {
        const pad = b.pad ?? 16;
        return <div key={k} style={{ position: 'absolute', left: g.xl(b.i) - pad, top: y - pad, width: g.xl(b.j) + s - g.xl(b.i) + 2 * pad, height: s + 2 * pad, boxSizing: 'border-box', border: `7px solid ${b.color}`, borderRadius: 26, background: `${b.color}1f`, opacity: ease(f, b.start, 10) }} />;
      })}
      {arcs.filter((a) => f >= a.start && f < (a.end ?? INF)).map((a, k) => {
        const H = a.H ?? 100;
        const xa = g.xc(a.i), xb = g.xc(a.j);
        const col = [...(a.colors ?? [])].filter(([t]) => f >= t).pop()?.[1] ?? a.color ?? VIO;
        const lab = [...(a.labels ?? [])].filter(([t]) => f >= t).pop()?.[1] ?? a.label ?? '≠';
        const p = ease(f, a.start, 18);
        const op = (a.op ? a.op(f) : 1) * (1 - ease(f, (a.end ?? INF) - 7, 7));
        return (
          <div key={k} style={{ opacity: op }}>
            <svg style={{ position: 'absolute', left: 0, top: 0, clipPath: `inset(0 ${1920 - (xa - 20 + (xb - xa + 44) * p)}px 0 0)` }} width={1920} height={1080}>
              <path d={`M ${xa} ${y - 8} C ${xa} ${y - 1.4 * H} ${xb} ${y - 1.4 * H} ${xb} ${y - (a.arrow ? 24 : 8)}`} fill="none" stroke={col} strokeWidth={8} strokeDasharray="20 14" strokeLinecap="round" />
              {a.arrow && <polygon points={`${xb},${y - 4} ${xb - 18},${y - 34} ${xb + 18},${y - 34}`} fill={col} />}
            </svg>
            <div style={{ position: 'absolute', left: (xa + xb) / 2, top: y - 1.05 * H - 32, transform: `translateX(-50%) scale(${Math.min(1, pop(f, a.start + 10))})`, background: C.bg, borderRadius: 999, padding: '0 18px', fontSize: lab.length > 1 ? 52 : 64, lineHeight: '64px', fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{lab}</div>
          </div>
        );
      })}
      {slots.map((sl, i) => {
        const st = latest(sl, f);
        const k = st?.[0] ?? '';
        const gl = glow.find((h) => h.i === i && f >= h.start && f < (h.end ?? INF));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: g.xl(i), top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.14, background: '#fff', border: `5px solid ${MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, s * 0.5), fontWeight: 900, color: '#aeb4c6' }}>{k === '?' ? '?' : ''}</div>
            {st && COL[k] && <Square x={g.xl(i)} y={y} s={s} k={k} p={st[1] === NOW ? 1 : Math.min(1.08, pop(f, st[1]))} />}
            {gl && <div style={{ position: 'absolute', left: g.xl(i) - 7, top: y - 7, width: s + 14, height: s + 14, boxSizing: 'border-box', border: `9px solid ${gl.color}`, borderRadius: s * 0.14 + 7, boxShadow: `0 0 26px ${gl.color}`, opacity: ease(f, gl.start, 8) }} />}
          </div>
        );
      })}
      {cover && f >= cover[1] && f < cover[2] && (() => {
        const p = ease(f, cover[1], 14), q = ease(f, cover[2] - 14, 14);
        return <div style={{ position: 'absolute', left: g.xl(cover[0]) - 5, top: y - 5 - (1 - p) * 140 - q * 140, width: s + 10, height: s + 10, boxSizing: 'border-box', borderRadius: s * 0.14 + 4, border: '6px solid #6b7488', background: 'repeating-linear-gradient(45deg, #aab2c4 0 16px, #98a1b6 16px 32px)', opacity: p * (1 - q) }} />;
      })()}
      {neq && slots.slice(0, neqN ?? n - 1).map((_, i) => {
        const t = neq[0] + i * 4;
        if (f < t || f >= (neq[1] ?? INF)) return null;
        return <div key={i} style={{ position: 'absolute', left: g.xl(i) + s + gap / 2 - badge / 2, top: y + s / 2 - badge / 2, width: badge, height: badge, borderRadius: '50%', background: '#fff', border: `3px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: VIO, transform: `scale(${Math.min(1, pop(f, t))})` }}>≠</div>;
      })}
      {counters && counters.map((cl, i) => {
        const st = latest(cl, f);
        return st && <div key={i} style={{ position: 'absolute', left: g.xc(i) - 60, top: y + s + 10, width: 120, textAlign: 'center', fontSize: 68, lineHeight: '80px', fontWeight: 900, color: GRN, transform: `scale(${Math.min(1.1, pop(f, st[1]))})` }}>{st[0]}</div>;
      })}
      {nums !== undefined && slots.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: g.xc(i) - 40, top: y + s + 20, width: 80, textAlign: 'center', fontSize: 48, lineHeight: '56px', fontWeight: 800, color: C.muted, opacity: ease(f, nums, 8) }}>{i + 1}</div>
      ))}
    </div>
  );
};

/** Colour dots to pick from. */
const Dots: React.FC<{ x: number; y: number; keys: string; starts: number[]; size?: number }> = ({ x, y, keys, starts, size = 84 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {keys.split('').map((k, i) => f >= starts[i] && (
        <div key={k} style={{ position: 'absolute', left: x + i * (size + 18), top: y, width: size, height: size, borderRadius: '50%', background: COL[k], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, starts[i]))})` }}>{k}</div>
      ))}
    </>
  );
};

// ---------- the table (ladder) ----------
type Cell = [string, number] | null;
type LRow = { n: number; start: number; cells: Cell[]; arrow?: number; box?: [number, string, number] }; // box: dashed at, value, filled at (last column)
const Ladder: React.FC<{ y?: number; rh?: number; xs: number[]; heads: [string, string, number][]; rows: LRow[]; arrowFrom: number; arrowTo: number; circle?: [number, number, number] }> = ({
  y = 145, rh = 104, xs, heads, rows, arrowFrom, arrowTo, circle,
}) => {
  const f = useCurrentFrame();
  const ry = (r: number) => y + 78 + r * rh;
  const left = 770, w = 1080;
  return (
    <>
      {heads.map(([t, c, s], i) => <Label key={i} x={xs[i]} y={y} size={48} weight={900} color={c} start={s}>{t}</Label>)}
      {rows.map((r, k) => f >= r.start && (
        <div key={k} style={{ position: 'absolute', left, top: ry(k) + 4, width: w, height: rh - 10, borderRadius: 20, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, r.start, 10) }} />
      ))}
      {rows.map((r, k) => {
        const cell = (i: number, t: string, s: number, color: string) => (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 130, top: ry(k), width: 260, height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color, opacity: ease(f, s, 7), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{t}</div>
        );
        const last = xs.length - 1;
        const full = r.box && f >= r.box[2];
        return (
          <div key={k}>
            {f >= r.start && cell(0, String(r.n), r.start, C.muted)}
            {r.cells.map((c, i) => c && f >= c[1] && cell(i + 1, c[0], c[1], heads[i + 1][1]))}
            {r.box && f >= r.box[0] && (
              <div style={{ position: 'absolute', left: xs[last] - 95, top: ry(k) + 8, width: 190, height: rh - 18, boxSizing: 'border-box', borderRadius: 20, border: `6px ${full ? 'solid' : 'dashed'} ${full ? OK : MET}`, background: full ? '#def7e7' : '#fff', color: OK, fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, r.box[0], 8), transform: `scale(${full ? Math.min(1.12, pop(f, r.box[2])) : 1})` }}>{full ? r.box[1] : ''}</div>
            )}
            {r.arrow !== undefined && f >= r.arrow && (() => {
              const d = Math.sign(xs[arrowTo] - xs[arrowFrom]);
              const xa = xs[arrowFrom] + d * 84, ya = ry(k - 1) + rh / 2 + 14, xb = xs[arrowTo] - d * 80, yb = ry(k) + rh / 2 - 10;
              const L = Math.hypot(xb - xa, yb - ya), p = ease(f, r.arrow, 14);
              return (
                <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
                  <g transform={`translate(${xa} ${ya}) rotate(${(Math.atan2(yb - ya, xb - xa) * 180) / Math.PI})`} opacity={p}>
                    <line x1={0} y1={0} x2={(L - 20) * p} y2={0} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
                    <polygon points={`${L * p},0 ${L * p - 28},-15 ${L * p - 28},15`} fill={AMB} />
                  </g>
                </svg>
              );
            })()}
          </div>
        );
      })}
      {circle && f >= circle[2] && <div style={{ position: 'absolute', left: xs[circle[0]] - 85, top: ry(circle[1]) + 2, width: 170, height: rh - 6, boxSizing: 'border-box', border: `8px solid ${OK}`, borderRadius: 60, transform: `scale(${Math.min(1.1, pop(f, circle[2]))})` }} />}
    </>
  );
};

/** Stairs of empty rows: a squares, a + 1 squares, … (centred on cx). */
const Stairs: React.FC<{ x: number; y: number; ns: number[]; starts: number[]; s?: number; color?: string }> = ({ x, y, ns, starts, s = 72, color = GRN }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ns.map((n, r) => f >= starts[r] && Array.from({ length: n }, (_, i) => (
        <div key={`${n}-${i}`} style={{ position: 'absolute', left: x + i * (s + 8), top: y + r * (s + 18), width: s, height: s, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `5px solid ${color}`, opacity: ease(f, starts[r] + i * 2, 8) }} />
      )))}
    </>
  );
};

// ---------- question card and the five value chips ----------
const MarkReg: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 400 }}>
      {children}
    </span>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <MarkReg on={on}>{children}</MarkReg>);

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; start?: number }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF, INF], start = NOW }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 500, lineHeight: 1.34, ...fadeUp(f, start, 10) }}>
      {mk(m[0], 'Six squares in a row')} are each colored {mk(m[1], 'red, blue or green')}. {mk(m[2], 'Squares next to each other must be different colors')}, and{' '}
      {mk(m[3], 'the first and last squares must also be different colors')}. How many colorings are possible?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; start: number }> = ({ x = 60, y, w, sz, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, start, 10) }}>
      5 squares in a row, 5 colors. Neighbors differ, and so do the first and last squares. How many colorings?
    </div>
  );
};
const CHOICES = ['30', '64', '66', '90', '96'];
const ChoiceRow: React.FC<{ y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; x?: number }> = ({ y, size, pulses = [], greenAt = INF, start = NOW, x }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, top: y, display: 'flex', justifyContent: 'center', gap: 22, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 18 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const INTRO = 'RBGRBR';
const QY = { row: 240, card: 400, chips: 700 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [NOW, 8, 16, 24, 32, 40]; // the first square is there from frame 0
  const up = wf(scene, 0, 'can you'); // question and choices are up by frame 240
  const k = ease(f, up, 20);
  const s = 200 - 70 * k, y = 380 - (380 - QY.row) * k;
  const q = wf(scene, 0, 'spot');
  return (
    <>
      <Row cx={960} y={y} s={s} slots={INTRO.split('').map((c, i) => [['', NOW], [c, t[i]]] as SS[])} />
      <QCard y={QY.card} w={1800} sz={50} start={up + 10} />
      <ChoiceRow y={QY.chips} size={56} start={up + 16} />
      {f >= q && <div style={{ position: 'absolute', left: 960, top: 128, fontSize: 96, lineHeight: '100px', fontWeight: 900, color: AMB, transform: `translateX(-50%) scale(${pop(f, q)})` }}>?</div>}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const c = ['thirty', 'sixty four', 'sixty six', 'ninety', 'or ninety six'].map((p, i) => wf(scene, 3, p, 0, i === 4 ? 1 : 0));
  const six = wf(scene, 1, 'six squares');
  return (
    <>
      <Row cx={960} y={QY.row} s={130} slots={INTRO.split('').map((k) => [[k, NOW], ['', 14]] as SS[])} neq={[wf(scene, 2, 'different')]}
        glow={[0, 1, 2, 3, 4, 5].map((i) => ({ i, start: six + i * 5, color: VIO, end: six + i * 5 + 16 }))}
        arcs={[{ i: 0, j: 5, start: wf(scene, 2, 'first and last'), H: 68 }]} />
      <Dots x={1470} y={QY.row + 23} keys="RBG" starts={sq(scene, 1, 'red blue green', 'colored')} />
      <QCard y={QY.card} w={1800} sz={50} m={[six, wf(scene, 1, 'red blue or green'), wf(scene, 2, 'next to each other'), wf(scene, 2, 'first and last')]} />
      <ChoiceRow y={QY.chips} size={56} pulses={c} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const a = sq(scene, 0, 'red blue green red blue green');
  const red = wf(scene, 1, 'red');
  const two = wf(scene, 0, 'two ends');
  const m = wf(scene, 1, 'ends match');
  return (
    <>
      <Row cx={960} y={QY.row} s={130} slots={'RBGRBG'.split('').map((k, i) => [['', NOW], [k, a[i]], ...(i === 5 ? [['R', red]] : [])] as SS[])}
        neq={[wf(scene, 0, 'neighbors'), L1]}
        glow={[0, 5].flatMap((i) => [{ i, start: two, color: OK, end: L1 }, { i, start: m, color: '#8c1010' }])}
        arcs={[{ i: 0, j: 5, start: NOW, H: 68, colors: [[NOW, VIO], [two, OK], [red, RED]], labels: [[red, '=']] }]} />
      <Chip x={1450} y={QY.row + 22} start={wf(scene, 0, 'works')} end={L1} color={OK} size={52}>✓ works</Chip>
      <Chip x={1450} y={QY.row + 22} start={wf(scene, 1, 'breaks')} color={RED} size={52}>✗ breaks it</Chip>
      <QCard y={QY.card} w={1800} sz={50} />
      <ChoiceRow y={QY.chips} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Row cx={710} y={225} s={110} slots={E6(6)} neq={[NOW]} arcs={[{ i: 0, j: 5, start: NOW, H: 58 }]} />
    <QCard w={1300} sz={48} y={360} />
    <ChoiceRow x={60} y={735} size={52} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Rows: SceneComponent = ({ scene }) => {
  const off = wf(scene, 0, 'forget');
  const two = wf(scene, 1, 'two choices');
  const dbl = wf(scene, 2, 'double it');
  const counters: SS[][] = [[['3', wf(scene, 1, 'three choices')]], ...[0, 1, 2, 3, 4].map((i) => [['2', two + i * 5]] as SS[])];
  return (
    <>
      <Row cx={960} y={330} s={170} slots={E6(6)} neq={[wf(scene, 0, 'neighbors')]} counters={counters}
        arcs={[{ i: 0, j: 5, start: NOW, H: 120, op: (ff) => 1 - 0.7 * ease(ff, off, 16) }]} />
      <Label x={960} y={262} size={48} color={C.muted} start={off + 6}>rule off for now</Label>
      <EqSplit x={960} y={660} center size={78} lastColor={GRN}
        parts={[...prod([3, 2, 2, 2, 2, 2], [wf(scene, 2, 'three'), ...[0, 1, 2, 3, 4].map((i) => dbl + i * 7)]), ['=', wf(scene, 2, 'ninety six')], [T`96\text{ rows}`, wf(scene, 2, 'ninety six')]]} />
    </>
  );
};

const BAD = 'RBGBGR';
const Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const cop = wf(scene, 1, 'copies');
  const cov = wf(scene, 1, 'cover it');
  const cant = wf(scene, 2, "can't match");
  const add = wf(scene, 4, 'add a copy');
  const land = add + 26;
  const bad = wf(scene, 4, 'bad row');
  const good = wf(scene, 3, 'good row');
  const y = 300, s = 150;
  const g = geo(960, s, 6);
  const fl = ease(f, add, 26);
  const brk = wf(scene, 0, 'break the rule');
  const ends = wf(scene, 0, 'first and last');
  const other = wf(scene, 1, 'other five');
  return (
    <>
      <Row cx={960} y={y} s={s} nums={NOW}
        slots={BAD.split('').map((k, i) => (i < 5 ? [[k, NOW]] : [[k, NOW], ['', L4], [k, land]]) as SS[])}
        cover={[5, cov, L4 + 16]}
        neq={f >= L4 ? undefined : [wf(scene, 3, 'neighbors differ')]} neqN={4}
        boxes={[{ i: 0, j: 4, start: good, end: bad, color: OK, pad: 10 }, { i: 0, j: 5, start: bad, color: RED }]}
        glow={[
          { i: 0, start: ends, color: '#8c1010', end: L1 }, { i: 5, start: ends, color: '#8c1010', end: L1 },
          ...[0, 1, 2, 3, 4].map((i) => ({ i, start: other + i * 4, color: AMB, end: L2 })),
          { i: 4, start: wf(scene, 2, 'fifth square'), color: AMB, end: good }, { i: 0, start: cant, color: AMB, end: good },
        ]}
        arcs={[
          { i: 0, j: 5, start: brk, end: L2, color: RED, label: '=', labels: [[cop, 'copy']], arrow: f >= cop, H: 115 },
          { i: 0, j: 4, start: cant, end: add, color: VIO, colors: [[wf(scene, 3, 'the ends'), OK]], H: 115 },
          { i: 0, j: 5, start: add, color: RED, label: 'copy', arrow: true, H: 115 },
        ]} />
      {/* the fifth square sat next to the copy */}
      {(() => {
        const t = wf(scene, 2, 'next to');
        if (f < t || f >= L4) return null;
        return <div style={{ position: 'absolute', left: g.xl(5) - 6 - 32, top: y + s / 2 - 32, width: 64, height: 64, borderRadius: '50%', background: '#fff', border: `3px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: VIO, transform: `scale(${Math.min(1, pop(f, t))})` }}>≠</div>;
      })()}
      {f >= add && f < land && <Square x={g.xl(0) + (g.xl(5) - g.xl(0)) * fl} y={y - Math.sin(Math.PI * fl) * 110} s={s} k="R" />}
      <Chip x={630} y={550} center start={good} color={OK} size={54}>good row of 5</Chip>
      <Label x={960} y={550} size={72} weight={900} start={bad}>⇄</Label>
      <Chip x={1290} y={550} center start={bad} color={RED} size={54}>bad row of 6</Chip>
      <div style={{ position: 'absolute', left: 960, top: 705, transform: 'translateX(-50%)', display: 'flex', gap: 26, fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: OK, opacity: ease(f, wf(scene, 5, 'good rows'), 8) }}>good rows of 6</span>
        <span style={{ opacity: ease(f, wf(scene, 5, 'are all'), 8) }}>=</span>
        <span style={{ opacity: ease(f, wf(scene, 5, 'ninety six'), 8) }}>96 rows</span>
        <span style={{ opacity: ease(f, wf(scene, 5, 'minus'), 8) }}>−</span>
        <span style={{ color: OK, opacity: ease(f, wf(scene, 5, 'good rows', 1), 8) }}>good rows of 5</span>
      </div>
    </>
  );
};

const XS4 = [890, 1160, 1430, 1700];
const heads4 = (t: number): [string, string, number][] => [['squares', C.muted, t], ['all rows', C.ink, t], ['bad', RED, t], ['good', OK, t]];
const LX = 390; // centre of the left panel
const climbRows = (scene?: Scene): LRow[] => {
  const w = (i: number, p: string, skip = 0, nth = 0) => (scene ? wf(scene, i, p, nth, skip) : NOW);
  const l = (i: number) => (scene ? at(scene, i) : NOW);
  return [
    { n: 3, start: l(1), cells: [null, null, ['6', w(1, 'is six', 1)]] },
    { n: 4, start: l(2), cells: [['24', w(2, 'twenty four')], ['6', w(2, 'away six', 1)], ['18', w(2, 'eighteen')]], arrow: w(2, 'take away') },
    { n: 5, start: l(3), cells: [['48', w(3, 'forty eight')], ['18', w(3, 'eighteen')], ['30', w(3, 'thirty')]], arrow: w(3, 'take away') },
  ];
};
const Climb: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const sh = wf(scene, 0, 'shorter rows'), st = wf(scene, 0, 'start small');
  const dbl = wf(scene, 2, 'double it');
  const d = wf(scene, 1, 'the ends'), mid = wf(scene, 1, 'the middle');
  const e48 = wf(scene, 3, 'forty eight');
  return (
    <>
      <Ladder xs={XS4} heads={heads4(wf(scene, 0, 'shorter rows'))} rows={climbRows(scene)} arrowFrom={3} arrowTo={2} />
      <Win from={0} to={L1}>
        <Stairs x={130} y={280} ns={[3, 4, 5, 6]} starts={[sh, sh + 14, sh + 28, st]} />
        <Label x={LX} y={190} size={56} weight={900} color={GRN} start={st}>Start small, climb</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Row cx={LX} y={320} s={130} slots={[[['', NOW], ['R', d]], [['', NOW], ['B', mid]], [['', NOW], ['G', d + 6]]]} arcs={[{ i: 0, j: 2, start: d, H: 85 }]} neq={[wf(scene, 1, 'both')]} />
        <EqSplit x={LX} y={510} center size={64} lastColor={OK} parts={prod([3, 2, 1], [wf(scene, 1, 'three times'), wf(scene, 1, 'two times'), wf(scene, 1, 'one is')], [6, wf(scene, 1, 'is six', 0, 1)])} />
      </Win>
      <Win from={L2} to={L3}>
        <Row cx={LX} y={270} s={120} slots={E6(4)} />
        <EqSplit x={LX} y={440} center size={64} parts={prod([3, 2, 2, 2], [wf(scene, 2, 'with three', 0, 1), dbl, dbl + 7, dbl + 14], [24, wf(scene, 2, 'twenty four')])} />
        <EqSplit x={LX} y={540} center size={64} lastColor={OK} parts={[['24', wf(scene, 2, 'take away')], [T`{}- 6 =`, wf(scene, 2, 'away six', 0, 1)], ['18', wf(scene, 2, 'eighteen')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <Row cx={LX} y={270} s={110} slots={E6(5)} />
        <EqSplit x={LX} y={440} center size={56} parts={[[T`3 \times 2 \times 2 \times 2 \times 2 =`, e48], ['48', e48]]} />
        <EqSplit x={LX} y={540} center size={64} lastColor={OK} parts={[['48', wf(scene, 3, 'take away')], [T`{}- 18 =`, wf(scene, 3, 'eighteen')], ['30', wf(scene, 3, 'thirty')]]} />
      </Win>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const fill = at(scene, 1) + 2;
  const all = wf(scene, 0, 'ninety six'), take = wf(scene, 0, 'take away'), th = wf(scene, 0, 'thirty'), lv = wf(scene, 0, 'leaves');
  return (
    <>
      <Ladder xs={XS4} heads={heads4(NOW)} arrowFrom={3} arrowTo={2}
        rows={[...climbRows(), { n: 6, start: 0, cells: [['96', all], ['30', th]], arrow: take, box: [lv, '66', fill] }]} />
      <EqSplit x={LX} y={190} center size={76} lastColor={OK} parts={[['96', all], [T`{}- 30`, th], ['=', lv], ['66', fill]]} />
      <ChoiceRow y={690} size={60} greenAt={fill} />
      <Confetti x={LX} y={460} start={fill} seed={14} />
      <Badge x={LX} y={460} value="66" start={fill} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const XS3 = [890, 1240, 1640];
const Grow: React.FC<{ from: string; kids: [string, string, string, number][]; title: string; tc: string; start: number; go: number; to: number }> = ({ from, kids, title, tc, start, go, to }) => {
  const f = useCurrentFrame();
  const s = 92, x0 = 60, n = from.length;
  const cxOf = (k: number) => x0 + (k * s + (k - 1) * 12) / 2;
  return (
    <Win from={start} to={to}>
      <Label x={x0} y={160} center={false} size={50} weight={900} color={tc} start={start + 6}>{title}</Label>
      <Row cx={cxOf(n)} y={240} s={s} slots={fixed(from)} glow={[{ i: n - 1, start: start + 14, color: tc }]} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, go, 10) }} width={760} height={860}>
        <line x1={cxOf(n)} y1={352} x2={cxOf(n)} y2={398} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${cxOf(n)},420 ${cxOf(n) - 20},390 ${cxOf(n) + 20},390`} fill={AMB} />
      </svg>
      {kids.map(([k, lab, c, t], i) => (
        <div key={k}>
          <Row cx={cxOf(n + 1)} y={445 + i * 135} s={s} slots={[...fixed(from), [['', NOW], [k[n], t]]]} start={go + i * 6} glow={[{ i: n, start: t, color: c }]} />
          <Label x={x0 + (n + 1) * (s + 12) + 14} y={445 + i * 135 + 17} center={false} size={50} weight={900} color={c} start={t}>{lab}</Label>
        </div>
      ))}
    </Win>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const nr = C.violet, rd = COL.R;
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, nth, skip);
  const rows: LRow[] = [
    { n: 2, start: L[4], cells: [['0', w(4, 'zero')], ['2', w(4, "two don't")]] },
    { n: 3, start: L[5], cells: [['2', w(5, 'two and two')], ['2', w(5, 'two and two', 2)]], arrow: w(5, 'two and two') - 8 },
    { n: 4, start: w(5, 'four squares'), cells: [['2', w(5, 'two and six')], ['6', w(5, 'two and six', 2)]], arrow: w(5, 'two and six') - 8 },
    { n: 5, start: L[6], cells: [['6', w(6, 'six and ten')], ['10', w(6, 'six and ten', 2)]], arrow: w(6, 'six and ten') - 8 },
    { n: 6, start: w(6, 'six squares'), cells: [['10', w(6, 'ten and twenty two')], ['22', w(6, 'ten and twenty two', 2)]], arrow: w(6, 'ten and twenty two') - 8 },
  ];
  const starts = [w(7, 'twenty two'), w(7, 'blue'), w(7, 'green')];
  const r0 = w(0, 'end in red'), r1 = w(0, "that don't", 1);
  const rule = (y: number, x: number, t: number, node: React.ReactNode, c = C.ink) => <Label x={x} y={y} center={false} size={54} weight={900} color={c} start={t}>{node}</Label>;
  return (
    <>
      <Ladder xs={XS3} y={145} rh={94} heads={[['squares', C.muted, L[4]], ['ends in red', rd, r0], ["doesn't end in red", nr, r1]]} rows={rows} arrowFrom={2} arrowTo={1} circle={[2, 4, w(7, 'not red')]} />
      <Win from={0} to={L[1]}>
        <Row cx={LX} y={300} s={96} slots={[[['', NOW], ['R', w(0, 'red')]], ...E6(5)]} glow={[{ i: 0, start: w(0, 'red'), color: '#8c1010' }]} />
        <Label x={66} y={215} center={false} size={50} weight={900} color={rd} start={w(0, 'first square')}>1st square: red</Label>
      </Win>
      <Grow from="RBR" title="ends in red" tc={rd} start={L[1]} to={L[2]} go={w(1, 'the next square')}
        kids={[['RBRB', 'not red', nr, w(1, 'blue')], ['RBRG', 'not red', nr, w(1, 'green')]]} />
      <Grow from="RGB" title="doesn't end in red" tc={nr} start={L[2]} to={L[3]} go={w(2, 'grows')}
        kids={[['RGBR', 'ends in red', rd, w(2, 'one ends')], ['RGBG', 'not red', nr, w(2, "one doesn't")]]} />
      <Win from={L[3]} to={L[7]}>
        {rule(200, 60, w(3, 'new red'), 'new red', rd)}
        {rule(275, 100, w(3, 'old not red'), <>= <span style={{ color: nr }}>old not-red</span></>)}
        {rule(415, 60, w(3, 'new not red'), 'new not-red', nr)}
        {rule(490, 100, w(3, 'old red'), <>= <span style={{ color: rd }}>old red</span> × 2</>)}
        {rule(565, 100, w(3, 'plus'), <>+ <span style={{ color: nr }}>old not-red</span></>)}
      </Win>
      <Win from={L[7]} to={L[8]}>
        {['R', 'B', 'G'].map((k, i) => (
          <div key={k}>
            <Row cx={350} y={220 + i * 130} s={84} slots={fixed(`${k}_____`)} start={starts[i]} />
            <Label x={665} y={220 + i * 130 + 6} center={false} size={60} weight={900} color={nr} start={starts[i]}>22</Label>
          </div>
        ))}
      </Win>
      {/* where each new not-red count comes from */}
      <Label x={1310} y={725} size={64} weight={900} color={nr} start={rows[0].cells[1]![1]} end={rows[1].cells[1]![1]}>RB, RG</Label>
      {[[0, 2, 2], [2, 2, 6], [2, 6, 10], [6, 10, 22]].map(([r, x, v], i) => (
        <Label key={v} x={1310} y={725} size={64} weight={900} start={rows[i + 1].cells[1]![1]} end={i < 3 ? rows[i + 2].cells[1]![1] : w(7, 'twenty two')}>
          <span style={{ color: rd }}>{r}</span> × 2 + <span style={{ color: nr }}>{x}</span> = <span style={{ color: nr }}>{v}</span>
        </Label>
      ))}
      <EqSplit x={1310} y={720} center size={78} lastColor={OK} parts={[['22', w(7, 'twenty two')], [T`{}\times 3 =`, w(7, 'three')], ['66', w(7, 'sixty six')]]} />
      {f >= L[8] && (
        <>
          <Label x={60} y={290} w={660} center={false} size={60} weight={900} color={VIO} start={w(8, 'pick this')}>Pick this one when</Label>
          <Label x={60} y={380} w={660} center={false} size={60} weight={900} start={w(8, 'like a table')}>you like a table that grows square by square</Label>
        </>
      )}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, nth, skip);
  const hdr = (val: string, s: number, e: number, strike?: number) => <Chip x={150} y={190} start={s} end={e} color={RED} size={64} strike={strike}>{val}</Chip>;
  const lbl = (txt: React.ReactNode, s: number, e: number, y = 400, color = RED) => <Label x={150} y={y} center={false} size={54} color={color} start={s} end={e}>{txt}</Label>;
  const row = (parts: Part[], e: number) => <EqSplit x={360} y={196} size={68} end={e} parts={parts} />;
  const t96 = w(0, 'ninety six'), t64 = w(3, 'three choices'), twos = w(2, 'six twos');
  const y = 560, s = 140;
  const two = w(2, 'two choices');
  const one = w(3, 'just one'), dod = w(3, 'dodges two');
  const thirty = w(4, 'found thirty');
  return (
    <>
      <Card x={100} y={160} w={1720} h={660} start={0} />
      {/* 96 */}
      {hdr('96', t96, L[1], w(0, 'must be'))}
      {row(prod([3, 2, 2, 2, 2, 2], [t96, t96, t96, t96, t96, t96]), L[1])}
      {lbl('forgot: first ≠ last', w(0, 'forgets'), L[1], 310)}
      <Row cx={960} y={y} s={s} slots={fixed(INTRO)} start={t96} end={L[1]} arcs={[{ i: 0, j: 5, start: w(0, 'first and last'), color: RED, label: '=', H: 100 }]} />
      {/* 30 */}
      {hdr('30', L[1], L[2], w(1, 'threw away'))}
      {lbl('the rows we threw away', w(1, 'the rows'), L[2], 310)}
      <Row cx={960} y={y} s={s} slots={fixed(BAD)} start={L[1]} end={L[2]} arcs={[{ i: 0, j: 5, start: w(1, 'two ends'), color: RED, label: '=', H: 100 }]}
        glow={[0, 5].map((i) => ({ i, start: w(1, 'match'), color: '#8c1010' }))} />
      {/* 64 */}
      {hdr('64', L[2], L[4], t64)}
      {row(prod([2, 2, 2, 2, 2, 2], [0, 1, 2, 3, 4, 5].map((i) => twos + i * 4)), L[4])}
      {lbl('2 choices for every square?', w(2, 'all six'), L[3], 310)}
      <Row cx={960} y={y} s={s} slots={E6(6)} start={L[2]} end={L[3]} counters={[0, 1, 2, 3, 4, 5].map((i) => [['2', two + i * 4]] as SS[])} />
      {lbl('1st square: 3 choices', t64, L[4], 310, GRN)}
      {lbl('last square: sometimes just 1', one, L[4], 385, GRN)}
      <Row cx={960} y={y} s={s} start={L[3]} end={L[4]}
        slots={[...['R', 'B', 'R', 'G', 'B'].map((k, i) => [['', NOW], [k, w(3, 'and the last') + i * 3]] as SS[]), [['', NOW], ['?', w(3, 'the last')], ['G', dod]]]}
        counters={[[['3', t64]], [], [], [], [], [['1', one]]]}
        glow={[0, 4].map((i) => ({ i, start: w(3, 'because'), color: AMB }))} />
      {/* 90 */}
      {hdr('90', L[4], INF, thirty)}
      {row([[T`96 - 6 =`, w(4, 'six rows')], [T`90`, w(4, 'six rows')]], INF)}
      {lbl('only 6 rows with matching ends?', w(4, 'six rows'), INF, 310)}
      <Strike x={145} y={356} w={850} start={thirty} />
      {lbl('30 bad rows, not 6', w(4, 'thirty'), INF, 390, GRN)}
      <Row cx={960} y={y + 30} s={s} slots={fixed(BAD)} start={L[4]} arcs={[{ i: 0, j: 5, start: w(4, 'matching ends'), color: RED, label: '=', H: 72 }]} />
    </>
  );
};

// ---------- variant ----------
const FIVE = 'RBGYP';
const Variant: SceneComponent = ({ scene }) => {
  const c = wf(scene, 0, 'five colors');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Row cx={960} y={270} s={160} slots={E6(5)} neq={[wf(scene, 1, 'differ')]} arcs={[{ i: 0, j: 4, start: wf(scene, 1, 'first and last'), H: 95 }]} />
      <Dots x={960 - (5 * 96 + 4 * 18) / 2} y={490} size={96} keys={FIVE} starts={[0, 1, 2, 3, 4].map((i) => c + i * 5)} />
      <VCard y={640} w={1800} sz={54} start={wf(scene, 1, 'how many')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={145} start={NOW} color={GRN} size={56}>Your turn!</Chip>
    <Row cx={710} y={300} s={120} slots={E6(5)} neq={[NOW]} arcs={[{ i: 0, j: 4, start: NOW, H: 70 }]} />
    <VCard y={470} w={1300} sz={54} start={NOW} />
    <Dots x={710 - (5 * 84 + 4 * 18) / 2} y={745} keys={FIVE} starts={[NOW, NOW, NOW, NOW, NOW]} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, nth, skip);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const fill = at(scene, 4) + 2;
  const cover = w(0, 'cover up'), hides = w(0, 'hides'), climb = w(0, 'climb');
  const as = w(3, 'four times'), k = w(3, 'one thousand'), tw = w(3, 'two hundred sixty'), lv = w(3, 'leaves');
  const rows: LRow[] = [
    { n: 3, start: L1, cells: [null, null, ['60', w(1, 'sixty')]] },
    { n: 4, start: L2, cells: [['320', w(2, 'three hundred')], ['60', w(2, 'away sixty', 1)], ['260', w(2, 'two hundred sixty')]], arrow: w(2, 'take away') },
    { n: 5, start: L3, cells: [['1280', k], ['260', tw]], arrow: w(3, 'take away'), box: [lv, '1020', fill] },
  ];
  return (
    <>
      <Ladder xs={XS4} heads={heads4(climb)} rows={rows} arrowFrom={3} arrowTo={2} />
      <Win from={0} to={L1}>
        <Row cx={LX} y={340} s={112} slots={fixed('RBYPR')} cover={[4, cover, INF]} boxes={[{ i: 0, j: 3, start: hides, color: OK, pad: 10 }]} arcs={[{ i: 0, j: 4, start: NOW, color: RED, label: 'copy', arrow: true, H: 95 }]} />
        <Chip x={LX - 62} y={490} center start={w(0, 'shorter good')} color={OK} size={52}>good row of 4</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Row cx={LX} y={320} s={130} slots={['R', 'B', 'Y'].map((c, i) => [['', NOW], [c, w(1, 'all three') + i * 7]] as SS[])} arcs={[{ i: 0, j: 2, start: w(1, 'different'), H: 85 }]} neq={[w(1, 'different')]} />
        <EqSplit x={LX} y={510} center size={64} lastColor={OK} parts={prod([5, 4, 3], [w(1, 'five'), w(1, 'four'), w(1, 'three is')], [60, w(1, 'sixty')])} />
      </Win>
      <Win from={L2} to={L3}>
        <Row cx={LX} y={270} s={120} slots={E6(4)} />
        <EqSplit x={LX} y={440} center size={64} parts={prod([5, 4, 4, 4], [w(2, 'five'), w(2, 'times four', 1), w(2, 'times four', 1, 1), w(2, 'times four', 1, 2)], [320, w(2, 'three hundred')])} />
        <EqSplit x={LX} y={540} center size={64} lastColor={OK} parts={[['320', w(2, 'take away')], [T`{}- 60 =`, w(2, 'away sixty', 1)], ['260', w(2, 'two hundred sixty')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={LX} y={190} center size={68} parts={[[T`4 \times 320 =`, as], ['1280', k]]} />
        <EqSplit x={LX} y={300} center size={68} lastColor={OK} parts={[['1280', w(3, 'take away')], [T`{}- 260`, tw], ['=', lv], ['1020', fill]]} />
        <Label x={LX} y={290} start={as} end={w(3, 'take away')}>5th square: 4 choices</Label>
      </Win>
      <Confetti x={LX} y={580} start={fill} seed={7} />
      <Badge x={LX} y={580} value="1020" start={fill} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const small = wf(scene, 1, 'so start');
  return (
    <>
      <Win from={0} to={L1}>
        <Card x={260} y={270} w={1400} h={340} start={wf(scene, 0, 'count') - 8} color={VIO} />
        <Label x={960} y={325} size={70} weight={900} color={VIO} start={wf(scene, 0, 'count without')}>Count without the tricky rule,</Label>
        <Label x={960} y={465} size={70} weight={900} color={RED} start={wf(scene, 0, 'take away')}>then take away the bad rows.</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Row cx={570} y={300} s={120} slots={fixed(BAD)} cover={[5, wf(scene, 1, 'hides'), INF]} boxes={[{ i: 0, j: 4, start: wf(scene, 1, 'good row'), color: OK, pad: 10 }]} />
        <Chip x={504} y={470} center start={wf(scene, 1, 'one square shorter')} color={OK} size={54}>1 square shorter</Chip>
        <Stairs x={1190} y={290} ns={[3, 4, 5, 6]} starts={[small, small + 9, small + 18, small + 27]} s={84} />
        <Label x={1465} y={190} size={60} weight={900} color={GRN} start={small}>Start small, climb</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rows': Rows,
  'sol1-bad': Bad,
  'sol1-climb': Climb,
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

// YouTube thumbnail (`<slug>-thumb`): red ? ? ? ? blue with the first/last arc. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Color', 'This', <span key="r" style={{ color: VIO }}>Row!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Row cx={330} y={270} s={100} gap={8} slots={fixed('R????B')} arcs={[{ i: 0, j: 5, start: NOW, color: RED, H: 150 }]} />
    </div>
  </ThumbFrame>
);
