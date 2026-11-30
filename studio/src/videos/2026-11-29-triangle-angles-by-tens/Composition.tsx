import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-triangle-angles-by-tens';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const PNK = '#ec4899';
const MET = '#8d9ab3';
const ROWC = [GRN, VIO, AMB, BLU, PNK, RED];
const ARCC = [GRN, AMB, BLU];

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word within the phrase, `nth` = which occurrence). */
const wd = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (words in between skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- text pieces ----------
const N = (t: React.ReactNode, col: string = C.ink, sz = 60) => <span style={{ fontSize: sz, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{t}</span>;
const D = (n: number | string, col: string = C.ink, sz = 60) => N(`${n}°`, col, sz);
const U = (t: string, sz = 52) => <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>;
const I = (t: string, sz = 60) => <span style={{ fontStyle: 'italic', color: VIO, fontWeight: 900, fontSize: sz }}>{t}</span>;
const ARR = N('→', MET);

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; center?: boolean; end?: number; gap?: number }> = ({ x, y, parts, center = false, end = INF, gap = 14 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{t}</span>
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

/** A bordered pill whose pieces (strings) fade in at their own frames, e.g. a list "(10, 70, 100)". */
const ListChip: React.FC<{ x: number; y: number; parts: [string, number][]; color: string; end?: number; size?: number }> = ({ x, y, parts, color, end = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'center', background: '#fff', border: `5px solid ${color}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, parts[0][1], 8) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6) }}>{t}</span>)}
    </div>
  );
};

// ---------- triangles ----------
type P = [number, number];
const unit = (a: P): P => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const HERO: P[] = [[-400, 215], [400, 215], [-200, -215]];
const heroAt = (cx: number, cy: number, s: number): P[] => HERO.map(([x, y]) => [cx + x * s, cy + y * s] as P);
/** Triangle with angle `a` at the left end of a horizontal base, `b` at the right end, the third angle on top. */
const triAngles = (a: number, b: number, base: number, x0: number, y0: number): P[] => {
  const r = Math.PI / 180;
  const L = (base * Math.sin(b * r)) / Math.sin((a + b) * r);
  return [[x0, y0], [x0 + base, y0], [x0 + L * Math.cos(a * r), y0 - L * Math.sin(a * r)]];
};

const Tri: React.FC<{ pts: P[]; labels?: (string | null)[]; labelAt?: number[]; labelCol?: (string | undefined)[]; cols?: string[]; arcAt?: number[]; start?: number; end?: number; right?: number; r?: number; ld?: number; tint?: boolean; arcCols?: string[] }> = ({
  pts, labels = [null, null, null], labelAt = [0, 0, 0], labelCol = [], cols = [VIO, VIO, VIO], arcAt = [0, 0, 0], start = 0, end = INF, right, r = 50, ld = 72, tint = true, arcCols,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const poly = pts.map((p) => p.join(',')).join(' ');
  const v = pts.map((p, i) => {
    const a = pts[(i + 1) % 3], b = pts[(i + 2) % 3];
    const u1 = unit([a[0] - p[0], a[1] - p[1]]);
    const u2 = unit([b[0] - p[0], b[1] - p[1]]);
    const bis = unit([u1[0] + u2[0], u1[1] + u2[1]]);
    return { p, u1, u2, bis };
  });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={poly} fill={tint ? 'rgba(123,97,255,0.07)' : 'none'} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {v.map(({ p, u1, u2 }, i) => {
          const col = (arcCols ?? cols)[i];
          if (right === i) {
            const s = 44;
            const a: P = [p[0] + u1[0] * s, p[1] + u1[1] * s], b: P = [a[0] + u2[0] * s, a[1] + u2[1] * s], c: P = [p[0] + u2[0] * s, p[1] + u2[1] * s];
            return <polyline key={i} points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} fill="none" stroke={col} strokeWidth={6} opacity={ease(f, arcAt[i], 8)} />;
          }
          const a: P = [p[0] + u1[0] * r, p[1] + u1[1] * r], c: P = [p[0] + u2[0] * r, p[1] + u2[1] * r];
          const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
          return <path key={i} d={`M ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${sweep} ${c[0]} ${c[1]}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" opacity={ease(f, arcAt[i], 8)} />;
        })}
      </svg>
      {v.map(({ p, bis }, i) => labels[i] === null || labels[i] === undefined ? null : (
        <div key={i} style={{ position: 'absolute', left: p[0] - bis[0] * ld, top: p[1] - bis[1] * ld, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, labelAt[i]))})`, fontSize: 52, fontWeight: 900, color: labelCol[i] ?? cols[i], whiteSpace: 'nowrap', opacity: ease(f, labelAt[i], 6) }}>
          {labels[i]}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['12', '16', '19', '27', '136'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; mA?: number; mB?: number; mC?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 48, mA = INF, mB = INF, mC = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many triangles with {mk(mC, 'different shapes')} have {mk(mA, 'three angles that are all different')}, with each angle a {mk(mB, 'whole-number multiple of 10°')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; size?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF, size = 48 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the list table ----------
const TY = (k: number) => 300 + 90 * k;
const CX = 160; // row number circle (centre)
const SX = 480; // "others add to" (centre)
const PX = 680; // first pair chip (left)
const PP = 148; // pair chip pitch
const KX = 1790; // count circle (centre)
const TablePanel: React.FC<{ start?: number; end?: number; headAt?: number; opacity?: number; sumsHead?: boolean }> = ({ start = 0, end = INF, headAt = 0, opacity = 1, sumsHead = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const head = (cx: number, t: string) => <div style={{ position: 'absolute', left: cx, top: 150, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap', opacity: ease(f, headAt, 10) }}>{t}</div>;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: opacity * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 40, top: 135, width: 1840, height: 700, background: C.card, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, headAt, 10) }} />
      {head(CX, 'smallest')}{sumsHead && head(SX, 'others add to')}{head(1193, 'other two')}{head(KX, 'sets')}
      {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{ position: 'absolute', left: 70, top: TY(k) - 13, width: 1780, height: 3, background: C.line, opacity: ease(f, headAt + 6, 10) }} />)}
    </div>
  );
};
const Num: React.FC<{ k: number; n: number | string; at: number; col?: string; end?: number; dim?: number }> = ({ k, n, at: a, col, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return <div style={{ position: 'absolute', left: CX - 36, top: TY(k) - 4, width: 72, height: 72, borderRadius: '50%', background: col ?? ROWC[k], color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, a))})`, opacity: dim * ease(f, a, 6) }}>{n}</div>;
};
const SumCell: React.FC<{ k: number; n: number; at: number; dim?: number }> = ({ k, n, at: a, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <div style={{ position: 'absolute', left: SX, top: TY(k), transform: `translateX(-50%) scale(${Math.min(1, pop(f, a))})`, opacity: dim * ease(f, a, 6) }}>{U(String(n))}</div>;
};
const Count: React.FC<{ k: number; n: number; at: number; pulse?: number; dim?: number }> = ({ k, n, at: a, pulse = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  return <div style={{ position: 'absolute', left: KX - 36, top: TY(k) - 4, width: 72, height: 72, borderRadius: '50%', background: ROWC[k], color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, a)) * (1 + 0.25 * p)})`, opacity: dim * ease(f, a, 6) }}>{n}</div>;
};
const Pair: React.FC<{ k: number; i: number; a: number; b: number; at: number; faint?: boolean; ghost?: boolean; red?: boolean; dim?: number; col?: string }> = ({ k, i, a, b, at: s, faint = false, ghost = false, red = false, dim = 1, col }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const c = red || ghost ? RED : col ?? ROWC[k];
  return (
    <div style={{ position: 'absolute', left: PX + i * PP, top: TY(k), width: PP - 10, height: 64, boxSizing: 'border-box', borderRadius: 18, background: ghost ? '#fff' : c, border: ghost ? `4px dashed ${RED}` : 'none', color: ghost ? RED : '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: (faint ? 0.45 : 1) * dim * ease(f, s, 6), transform: `scale(${Math.min(1, pop(f, s))})` }}>
      {a}+{b}
    </div>
  );
};
/** Rows of the sets of three different numbers adding to 18: for smallest a, the pairs (b, c) with a < b < c. */
const pairsFor = (a: number, total = 18): [number, number][] => {
  const out: [number, number][] = [];
  for (let b = a + 1; b < total - a - b; b++) out.push([b, total - a - b]);
  return out;
};
const ADD = [17, 16, 15];
const StaticRows: React.FC<{ rows?: number[]; dimRows?: number[]; glow?: number[]; opacity?: number; start?: number; total?: number; sums?: number[] }> = ({ rows = [1, 2, 3, 4, 5], dimRows = [], glow = [], opacity = 1, start = 0, total = 18, sums = [] }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {rows.map((a) => {
        const k = a - 1;
        const dim = dimRows.includes(a) ? 0.28 : 1;
        const pr = pairsFor(a, total);
        return (
          <div key={a}>
            {glow.includes(a) && <div style={{ position: 'absolute', left: 60, top: TY(k) - 12, width: 1800, height: 88, borderRadius: 24, border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.12)' }} />}
            <Num k={k} n={a} at={start} dim={dim} />
            {sums[k] !== undefined && <SumCell k={k} n={sums[k]} at={start} dim={dim} />}
            {pr.map(([b, c], i) => <Pair key={i} k={k} i={i} a={b} b={c} at={start} dim={dim} />)}
            <Count k={k} n={pr.length} at={start} dim={dim} />
          </div>
        );
      })}
    </div>
  );
};

/** Compact row summary used on the trap cards: "1 → 7", "2 → 5" ... */
const MiniTable: React.FC<{ x: number; y: number; start: number; end?: number; hot?: number[]; dim?: number[]; hotCol?: string; hotAt?: number; glowAt?: number; glow?: number[] }> = ({ x, y, start, end = INF, hot = [], dim = [], hotCol = AMB, hotAt = INF, glowAt = INF, glow = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cnt = [7, 5, 4, 2, 1];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Label x={x - 20} y={y - 62} center={false} size={48} color={MET} start={start}>sets by smallest</Label>
      {cnt.map((c, k) => {
        const yy = y + k * 92;
        const isHot = hot.includes(k + 1) && f >= hotAt;
        const isGlow = glow.includes(k + 1) && f >= glowAt;
        const isDim = dim.includes(k + 1);
        return (
          <div key={k} style={{ position: 'absolute', left: x - 20, top: yy - 12, width: 280, height: 94, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${isGlow ? OK : isHot ? hotCol : 'transparent'}`, background: isGlow ? 'rgba(33,196,93,0.12)' : isHot ? 'rgba(245,159,10,0.10)' : 'transparent', opacity: isDim && !isGlow ? 0.3 : 1 }}>
            <div style={{ position: 'absolute', left: 18, top: 7, width: 64, height: 64, borderRadius: '50%', background: ROWC[k], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</div>
            <div style={{ position: 'absolute', left: 98, top: 4, fontSize: 56, fontWeight: 900, color: MET }}>→</div>
            <div style={{ position: 'absolute', left: 178, top: 7, width: 64, height: 64, borderRadius: '50%', background: ROWC[k], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the hero triangle: stands for "any angles" until solution 1 ----------
const QMARK = ['?°', '?°', '?°'];
const Hero: React.FC<{ cx: number; cy: number; s: number; start?: number; end?: number; diffAt?: number; tags?: boolean; ld?: number }> = ({ cx, cy, s, start = 0, end = INF, diffAt = INF, tags = true, ld = 70 }) => {
  const f = useCurrentFrame();
  const diff = f >= diffAt;
  return (
    <Tri pts={heroAt(cx, cy, s)} start={start} end={end} labels={tags ? QMARK : [null, null, null]} labelAt={[start + 10, start + 14, start + 18]}
      cols={[VIO, VIO, VIO]} arcCols={diff ? ARCC : [VIO, VIO, VIO]} labelCol={diff ? ARCC : [VIO, VIO, VIO]} ld={ld} />
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wd(scene, 0, 'ten degrees');
  const ruler = ['10°', '20°', '30°', '…'];
  return (
    <>
      <Hero cx={960} cy={470} s={1} diffAt={wd(scene, 0, 'three different angles', 1)} />
      {ruler.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 640 + i * 150, top: 765, width: 130, textAlign: 'center', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 18, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, t + i * 3, 8), transform: `translateY(${(1 - ease(f, t + i * 3, 10)) * 14}px)` }}>{r}</div>
      ))}
      <div style={{ position: 'absolute', left: 1290, top: 765, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, opacity: ease(f, t + 12, 8) }}>×10°</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'twelve'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'nineteen'), wd(scene, 3, 'twenty seven'), wd(scene, 3, 'one hundred thirty six')];
  return (
    <>
      <Hero cx={960 - 580 * k} cy={470 + 50 * k} s={1 - 0.4 * k} diffAt={-1} ld={64} />
      <QCard x={760} y={150} w={1100} mA={wd(scene, 1, 'three angles')} mB={wd(scene, 2, 'multiple of ten')} mC={wd(scene, 2, 'different shapes')} />
      <ChoiceRow x={760} y={500} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const same = wd(scene, 0, 'same three angles');
  const copyAt = wd(scene, 0, 'bigger');
  const eqAt = wd(scene, 0, 'same shape');
  const hot = heroAt(210, 641, 0.4);
  const copy = heroAt(720, 598, 0.6);
  const Ra = (y: number, parts: Part[]) => <EqSplit x={1060} y={y} parts={parts} />;
  return (
    <>
      <QCard w={1800} y={140} />
      <ChoiceRow x={60} y={330} />
      <Tri pts={hot} start={same} arcAt={[same + 6, same + 6, same + 6]} cols={ARCC} labelAt={[0, 0, 0]} r={34} />
      <Tri pts={copy} start={copyAt} arcAt={[copyAt + 6, copyAt + 6, copyAt + 6]} cols={ARCC} r={44} />
      <div style={{ position: 'absolute', left: 425, top: 640, transform: 'translate(-50%, -50%)', fontSize: 72, fontWeight: 900, color: GRN, opacity: ease(f, eqAt, 8) }}>=</div>
      <Label x={1060} y={425} center={false} size={48} color={MET} start={same}>What we know</Label>
      {Ra(490, [[N('same 3 angles', C.ink, 52), wd(scene, 0, 'one set of three')], [ARR, wd(scene, 0, 'one set of three', 2)], [N('same shape', GRN, 52), wd(scene, 0, 'one set of three', 3)]])}
      {Ra(570, [[N('angles add to', C.ink, 52), wd(scene, 1, 'add to')], [D(180, C.ink, 56), wd(scene, 1, 'one hundred eighty', 2)]])}
      {Ra(650, [[N('no two match', C.ink, 52), wd(scene, 1, 'no two match')]])}
      {Ra(730, [[N('each ≥', C.ink, 52), wd(scene, 1, 'at least ten')], [D(10, C.ink, 56), wd(scene, 1, 'at least ten', 2)]])}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={150} />
    <ChoiceRow x={60} y={450} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Units: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const tri = triAngles(10, 70, 700, 610, 660);
  const t3 = w(2, 'ten', 0, 0, 1);
  return (
    <>
      {/* L1 */}
      <EqSplit x={360} y={210} end={L3} parts={[[D(10, C.ink, 64), w(0, 'ten degrees one unit')], [ARR, w(0, 'ten degrees one unit', 2)], [U('1 unit', 56), w(0, 'one unit')]]} />
      <EqSplit x={360} y={310} end={L3} parts={[[D(20, C.ink, 64), w(0, 'twenty degrees')], [ARR, w(0, 'is two units', 0)], [U('2 units', 56), w(0, 'two units')]]} />
      {/* L2 */}
      <EqSplit x={360} y={440} end={L3} parts={[[D(180, C.ink, 64), w(1, 'one hundred eighty', 2)], [ARR, w(1, 'is eighteen', 0)], [U('18 units', 56), w(1, 'eighteen units')]]} />
      <EqSplit x={360} y={560} end={L3} parts={[[<span key="a" style={{ fontSize: 60, fontWeight: 900 }}>{I('a')} &lt; {I('b')} &lt; {I('c')},</span>, w(1, 'three different', 1)],
        [<span key="b" style={{ fontSize: 60, fontWeight: 900 }}>{I('a')} + {I('b')} + {I('c')} =</span>, w(1, 'add to eighteen')], [N('18', C.ink, 60), w(1, 'add to eighteen', 2)]]} />
      {/* L3 */}
      <Win from={L3} to={L4}>
        {[1, 7, 10].map((n, i) => (
          <Chip key={n} x={660 + i * 130} y={190} center start={w(2, 'one seven ten', i)} color={VIO} size={56}>{n}</Chip>
        ))}
        <Label x={780} y={300} start={w(2, 'triangle')} size={64} color={MET}>↓</Label>
        <Tri pts={tri} start={w(2, 'triangle')} labels={['10°', '70°', '100°']} labelAt={[t3, w(2, 'seventy'), w(2, 'one hundred degrees', 1)]} cols={ARCC} r={70} ld={78} />
      </Win>
      {/* L4 */}
      <TablePanel start={L4 - 1} headAt={w(3, 'list')} />
    </>
  );
};

const SolList: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const f = useCurrentFrame();
  const up1 = w(0, 'up to');
  const up2 = w(2, 'up to');
  const to3 = w(4, 'to', 0, 0, 1);
  const br = ease(f, w(1, 'two to eight'), 14);
  return (
    <>
      <TablePanel start={0} headAt={0} />
      {/* row 1 */}
      <Num k={0} n={1} at={w(0, 'smallest one', 1)} />
      <SumCell k={0} n={17} at={w(0, 'seventeen')} />
      <Pair k={0} i={0} a={2} b={15} at={w(0, 'two and fifteen')} />
      <Pair k={0} i={1} a={3} b={14} at={w(0, 'three and fourteen')} />
      {[2, 3, 4, 5].map((i) => <Pair key={i} k={0} i={i} a={i + 2} b={15 - i} at={up1 + (i - 2) * 4} faint />)}
      <Pair k={0} i={6} a={8} b={9} at={w(0, 'eight and nine')} />
      <Win from={up1 - 4} to={up1 + 22}><Label x={PX + 2.5 * PP} y={TY(0) + 4} start={up1 - 4} center size={52} color={MET}>…</Label></Win>
      {/* L2: bracket over the middle numbers, count */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: br * (1 - ease(f, L3 - 8, 8)) }} width={1920} height={1080}>
        <path d={`M ${PX} 296 L ${PX} 284 L ${PX + 6 * PP + 138} 284 L ${PX + 6 * PP + 138} 296`} fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Label x={PX + 3 * PP + 69} y={222} start={w(1, 'two to eight')} end={L3} size={52} color={GRN}>2 → 8</Label>
      <Count k={0} n={7} at={w(1, 'seven sets')} pulse={w(1, 'seven sets')} />
      {/* row 2 */}
      <Num k={1} n={2} at={w(2, 'smallest two', 1)} />
      <SumCell k={1} n={16} at={w(2, 'sixteen')} />
      <Pair k={1} i={0} a={3} b={13} at={w(2, 'three and thirteen')} />
      {[1, 2, 3].map((i) => <Pair key={i} k={1} i={i} a={i + 3} b={16 - i - 3} at={up2 + (i - 1) * 4} faint />)}
      <Pair k={1} i={4} a={7} b={9} at={w(2, 'seven and nine')} />
      <Pair k={1} i={5} a={8} b={8} ghost at={w(3, 'eight and eight')} />
      <Label x={PX + 5 * PP + PP + 6} y={TY(1) + 6} center={false} size={48} color={RED} start={w(3, 'repeat')}>repeat</Label>
      <Count k={1} n={5} at={w(3, 'five sets')} pulse={w(3, 'five sets')} />
      {/* row 3 */}
      <Num k={2} n={3} at={w(4, 'smallest three', 1)} />
      <SumCell k={2} n={15} at={w(4, 'fifteen')} />
      <Pair k={2} i={0} a={4} b={11} at={w(4, 'four and eleven')} />
      {[1, 2].map((i) => <Pair key={i} k={2} i={i} a={i + 4} b={15 - i - 4} at={to3 + (i - 1) * 4} faint />)}
      <Pair k={2} i={3} a={7} b={8} at={w(4, 'seven and eight')} />
      <Count k={2} n={4} at={w(4, 'four sets')} pulse={w(4, 'four sets')} />
      {/* rows 4, 5 */}
      <Num k={3} n={4} at={w(5, 'smallest four', 1)} />
      <SumCell k={3} n={14} at={w(5, 'smallest four', 1)} dim={0.45} />
      <Pair k={3} i={0} a={5} b={9} at={w(5, 'five and nine')} />
      <Pair k={3} i={1} a={6} b={8} at={w(5, 'six and eight')} />
      <Count k={3} n={2} at={w(5, 'two sets')} pulse={w(5, 'two sets')} />
      <Num k={4} n={5} at={w(5, 'smallest five', 1)} />
      <SumCell k={4} n={13} at={w(5, 'smallest five', 1)} dim={0.45} />
      <Pair k={4} i={0} a={6} b={7} at={w(5, 'six and seven')} />
      <Count k={4} n={1} at={w(5, 'one set')} pulse={w(5, 'one set')} />
      {/* row 6: too big */}
      <Num k={5} n={6} at={w(6, 'smallest six', 1)} col={RED} />
      <EqSplit x={PX} y={TY(5) - 2} parts={[[N('6 + 7 + 8', RED, 56), w(6, 'six seven eight')], [N('= 21', RED, 56), w(6, 'twenty one')]]} />
      <Label x={1230} y={TY(5) + 2} center={false} size={50} color={RED} start={w(6, 'too big')}>21 &gt; 18, too big</Label>
      <div style={{ display: 'none' }}>{L5}{L6}{L7}{L4}{L2}</div>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const f = useCurrentFrame();
  const dimTo = 1 - 0.9 * ease(f, L2, 14);
  const pulses = sq(scene, 0, 'seven five four two one', 'rows');
  return (
    <>
      <TablePanel start={0} headAt={0} opacity={dimTo} />
      <div style={{ position: 'absolute', inset: 0, opacity: dimTo }}>
        <StaticRows sums={[17, 16, 15, 14, 13]} />
        {[7, 5, 4, 2, 1].map((n, k) => <Count key={k} k={k} n={n} at={0} pulse={pulses[k]} />)}
      </div>
      <EqSplit x={560} y={748} parts={[[N('7', C.ink, 64), pulses[0]], [N('+ 5', C.ink, 64), pulses[1]], [N('+ 4', C.ink, 64), pulses[2]], [N('+ 2', C.ink, 64), pulses[3]], [N('+ 1', C.ink, 64), pulses[4]], [N('= 19', OK, 72), L2]]} />
      <ChoiceRow x={555} y={540} start={L2} greenAt={end} />
      <Confetti x={960} y={330} start={end} seed={5} />
      <Badge x={960} y={330} value="19" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Slot: React.FC<{ x: number; w: number; start: number; text: React.ReactNode; alt?: React.ReactNode; altAt?: number; end?: number }> = ({ x, w, start, text, alt, altAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 215, width: w, height: 100, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {f >= altAt && alt ? alt : text}
    </div>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number }> = ({ x, y, w, h, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 16), height: h, borderRadius: Math.min(10, h / 2), background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const BU = 55; // bar unit px
const Tile: React.FC<{ x: number; y: number; t: string; start: number; end?: number; hot?: boolean }> = ({ x, y, t, start, end = INF, hot = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 20, background: hot ? 'rgba(245,159,10,0.15)' : '#fff', border: `5px solid ${hot ? AMB : MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, start))})` }}>{t}</div>;
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 9), L11 = at(scene, 10);
  const end = lineEnd(scene, 9);
  const bars = Array.from({ length: 16 }, (_, j) => j);
  const trio = sq(scene, 3, 'sixteen fifteen all one', 'down to first number');
  void trio;
  return (
    <>
      {/* L1: two different lists */}
      <Win from={0} to={L2}>
        <Chip x={960} y={170} center start={w(0, 'ordered lists')} color={VIO} size={56}>ordered lists</Chip>
        <ListChip x={300} y={330} color={VIO} size={60} parts={[['(1,', w(0, 'ordered lists', 1)], ['7,', w(0, 'ordered lists', 1, 6)], ['10)', w(0, 'ordered lists', 1, 12)]]} />
        <Label x={960} y={340} start={w(0, 'ordered lists', 1, 18)} size={72} color={RED} weight={900}>≠</Label>
        <ListChip x={1080} y={330} color={VIO} size={60} parts={[['(10,', w(0, 'ordered lists', 1, 20)], ['7,', w(0, 'ordered lists', 1, 24)], ['1)', w(0, 'ordered lists', 1, 28)]]} />
      </Win>
      {/* L2-L4: slots */}
      <Slot x={140} w={280} start={w(1, 'first')} text="first" end={L5} />
      <Slot x={450} w={320} start={w(1, 'second')} text="second" end={L5} />
      <Slot x={800} w={580} start={w(1, 'third')} text="third" alt="18 − first − second" altAt={w(1, 'eighteen')} end={L5} />
      {/* L3: first two rows */}
      <Win from={L3} to={L4}>
        <Label x={100} y={400} center={false} size={56} start={w(2, 'first number one', 2)}>first = 1</Label>
        <Bar x={440} y={402} w={16 * BU} h={56} start={w(2, 'one to sixteen', 2)} color={GRN} />
        <Label x={440 + 16 * BU + 24} y={398} center={false} size={56} color={GRN} start={w(2, 'sixteen ways', 0)}>16 ways</Label>
        <Label x={100} y={510} center={false} size={56} start={w(2, 'first number two', 2)}>first = 2</Label>
        <Bar x={440} y={512} w={15 * BU} h={56} start={w(2, 'fifteen ways')} color={VIO} />
        <Label x={440 + 15 * BU + 24} y={508} center={false} size={56} color={VIO} start={w(2, 'fifteen ways', 0, 14)}>15 ways</Label>
      </Win>
      {/* L4: the whole staircase */}
      <Win from={L4} to={L5}>
        {bars.map((j) => <Bar key={j} x={440} y={350 + j * 27} w={(16 - j) * BU} h={20} start={L4 + j * 3} color={j % 2 ? VIO : GRN} />)}
        <Label x={440 + BU + 24} y={786} center={false} size={52} color={RED} start={w(3, 'one way')}>first = 16: 1 way</Label>
        <EqSplit x={960} y={560} parts={[[N('16', C.ink, 64), w(3, 'sixteen plus fifteen')], [N('+ 15', C.ink, 64), w(3, 'sixteen plus fifteen', 2)], [N('+ …', C.ink, 64), w(3, 'all the way')], [N('+ 1', C.ink, 64), w(3, 'down to one', 2)], [N('= 136', GRN, 64), w(3, 'one hundred thirty six', 3)]]} />
      </Win>
      {/* L5: all equal */}
      <Win from={L5} to={L6}>
        <ListChip x={260} y={290} color={RED} size={84} parts={[['(6,', w(4, 'six six six')], ['6,', w(4, 'six six six', 1)], ['6)', w(4, 'six six six', 2)]]} />
        <Chip x={930} y={315} start={w(4, 'only one')} color={GRN} size={56}>1 list</Chip>
        <Chip x={1230} y={315} start={w(4, 'all three equal', 1)} color={AMB} soft size={56}>all 3 equal</Chip>
      </Win>
      {/* L6-L7: two equal */}
      <Win from={L6} to={L8}>
        <ListChip x={140} y={190} color={VIO} size={72} parts={[['(2,', w(5, 'like two two and fourteen')], ['2,', w(5, 'like two two and fourteen', 1)], ['14)', w(5, 'like two two and fourteen', 3)]]} />
        <Label x={680} y={202} center={false} size={52} color={MET} start={w(5, 'two angles equal')}>two angles equal</Label>
        <Label x={100} y={392} center={false} size={50} color={MET} start={w(5, 'matching number')}>matching number:</Label>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n, k) => (
          <Tile key={n} x={560 + k * 115} y={375} t={String(n)} start={w(5, 'one up to eight') + k * 3} />
        ))}
        <Strike x={560 + 5 * 115 - 6} y={420} w={108} start={w(6, 'skip six')} />
        <div style={{ opacity: 0.45 }}><Tile x={560 + 8 * 115} y={375} t="9" start={w(5, 'nine nine')} /></div>
        <Strike x={560 + 8 * 115 - 6} y={420} w={108} start={w(5, 'nine nine', 0, 10)} />
        {[['(2, 2, 14)', 0], ['(2, 14, 2)', 1], ['(14, 2, 2)', 2]].map(([t, k]) => (
          <ListChip key={String(t)} x={140 + Number(k) * 500} y={540} color={VIO} size={56} parts={[[String(t), w(6, 'three orders', 0, 6 + Number(k) * 10)]]} />
        ))}
        <EqSplit x={300} y={690} parts={[[N('7 sets', C.ink, 72), w(6, 'seven sets')], [N('× 3 orders', C.ink, 72), w(6, 'three orders')], [N('= 21', GRN, 72), w(6, 'twenty one')]]} />
      </Win>
      {/* L8: subtraction */}
      <Win from={L8} to={L9}>
        <EqSplit x={250} y={370} parts={[[N('136', C.ink, 96), w(7, 'one hundred thirty six', 3)]]} />
        <EqSplit x={620} y={370} parts={[[N('− 1', RED, 96), w(7, 'minus one', 1)]]} />
        <EqSplit x={900} y={370} parts={[[N('− 21', RED, 96), w(7, 'twenty one')]]} />
        <EqSplit x={1280} y={370} parts={[[N('= 114', GRN, 96), w(7, 'one hundred fourteen', 1)]]} />
        <Label x={250} y={500} center={false} start={w(7, 'one hundred thirty six', 3)} size={50} color={MET}>all lists</Label>
        <Label x={620} y={500} center={false} start={w(7, 'minus one', 1)} size={50} color={MET}>(6, 6, 6)</Label>
        <Label x={900} y={500} center={false} start={w(7, 'twenty one')} size={50} color={MET}>two equal</Label>
        <Label x={1280} y={500} center={false} start={w(7, 'no repeats')} size={50} color={MET}>no repeats</Label>
      </Win>
      {/* L9-L10: six orders, divide */}
      <Win from={L9} to={L11}>
        <Label x={110} y={180} center={false} size={52} start={w(8, 'each shape')}>one shape: {'{1, 7, 10}'}</Label>
        {['(1, 7, 10)', '(1, 10, 7)', '(7, 1, 10)', '(7, 10, 1)', '(10, 1, 7)', '(10, 7, 1)'].map((t, i) => (
          <ListChip key={t} x={110 + (i % 3) * 330} y={290 + Math.floor(i / 3) * 110} color={VIO} size={52} parts={[[t, w(8, 'six orders') + i * 6]]} />
        ))}
        <EqSplit x={1120} y={320} parts={[[N('114', C.ink, 96), w(8, 'one hundred fourteen', 2)], [N('÷ 6', C.ink, 96), w(8, 'by six')], [N('= 19', OK, 96), L10]]} />
        <Confetti x={1500} y={620} start={end} seed={7} />
        <Badge x={1500} y={620} value="19" start={end} />
      </Win>
      <Chime start={end} />
      {/* L11 */}
      <Card x={300} y={230} w={1320} h={470} start={L11} color={VIO} />
      <Label x={960} y={270} start={L11 + 10} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={400} start={w(10, 'long')} size={60} weight={900} color={VIO}>the list is long</Label>
      <Label x={960} y={520} start={w(10, 'repeats')} size={60} weight={900} color={VIO}>and repeats are quick to count</Label>
      <div style={{ display: 'none' }}>{L7}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} soft size={56}>{val}</Chip>;
  const tri40 = triAngles(40, 50, 700, 900, 720);
  const tri10 = triAngles(10, 20, 700, 900, 640);
  const tri70 = triAngles(10, 70, 700, 700, 700);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('D · 27', 0, L2)}
      {hdr('E · 136', L2, L4)}
      {hdr('B · 16', L4, L6)}
      {hdr('A · 12', L6, INF)}
      {/* D 27 */}
      <EqSplit x={150} y={310} end={L2} gap={70} parts={[[N('19', GRN, 96), w(0, 'nineteen sets')], [N('+ 7', AMB, 96), w(0, 'plus seven')], [N('+ 1', RED, 96), w(0, 'plus six six six')], [N('= 27', C.ink, 96), w(0, 'six six six', 2, 6)]]} />
      <Label x={150} y={440} center={false} size={50} color={GRN} start={w(0, 'nineteen sets')} end={L2}>different</Label>
      <Label x={380} y={440} center={false} size={50} color={AMB} start={w(0, 'a pair')} end={L2}>a pair</Label>
      <Label x={620} y={440} center={false} size={50} color={RED} start={w(0, 'six six six')} end={L2}>6, 6, 6</Label>
      <Strike x={140} y={222} w={240} start={w(1, 'every set')} end={L2} />
      <Label x={150} y={560} center={false} size={52} color={RED} start={w(1, 'three angles')} end={L2}>the 3 angles must all differ</Label>
      <Label x={150} y={650} center={false} size={52} color={RED} start={w(1, 'repeat is out')} end={L2}>every set with a repeat is out</Label>
      {/* E 136 */}
      <EqSplit x={150} y={310} end={L3} parts={[[N('136', C.ink, 96), w(2, 'one hundred thirty six', 3)], [N('ordered lists', VIO, 80), w(2, 'ordered list')]]} />
      <Win from={L3} to={L4}>
        <ListChip x={170} y={285} color={VIO} size={52} parts={[['(10,', w(3, 'ten seventy one hundred')], ['70,', w(3, 'ten seventy one hundred', 1)], ['100)', w(3, 'ten seventy one hundred', 2, 4)]]} />
        <ListChip x={170} y={405} color={VIO} size={52} parts={[['(100,', w(3, 'one hundred seventy')], ['70,', w(3, 'seventy ten')], ['10)', w(3, 'seventy ten', 1)]]} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><g stroke={MET} strokeWidth={5} fill={MET}><line x1={560} y1={335} x2={860} y2={600} /><line x1={560} y1={455} x2={940} y2={640} /></g></svg>
        <Tri pts={tri70} start={w(3, 'ten seventy one hundred')} labels={['10°', '70°', '100°']} labelAt={[w(3, 'ten seventy one hundred'), w(3, 'ten seventy one hundred', 1), w(3, 'ten seventy one hundred', 2, 4)]} cols={ARCC} r={70} ld={78} />
        <Label x={1060} y={400} start={w(3, 'one shape')} size={52} color={GRN}>one shape</Label>
        <Strike x={140} y={222} w={260} start={w(3, 'one shape')} />
      </Win>
      {/* B 16 */}
      <MiniTable x={150} y={358} start={L4} end={L6} hot={[1, 2, 3]} hotAt={w(4, 'row that starts with three')} glow={[4, 5]} glowAt={L5 + 4} />
      <Win from={L4} to={L5}>
        <EqSplit x={620} y={300} parts={[[N('7', C.ink, 96), w(4, 'seven plus five plus four')], [N('+ 5', C.ink, 96), w(4, 'seven plus five plus four', 2)], [N('+ 4', C.ink, 96), w(4, 'seven plus five plus four', 4)], [N('= 16', RED, 96), lineEnd(scene, 4) - 10]]} />
      </Win>
      <Win from={L5} to={L6}>
        <ListChip x={620} y={285} color={GRN} size={56} parts={[['{4,', w(5, 'four five nine')], ['5,', w(5, 'four five nine', 1)], ['9}', w(5, 'four five nine', 2)]]} />
        <ListChip x={620} y={400} color={GRN} size={56} parts={[['{5,', w(5, 'five six seven')], ['6,', w(5, 'five six seven', 1)], ['7}', w(5, 'five six seven', 2)]]} />
        <Tri pts={tri40} start={w(5, 'forty fifty ninety')} labels={['40°', '50°', '90°']} labelAt={[w(5, 'forty fifty ninety'), w(5, 'forty fifty ninety', 1), w(5, 'forty fifty ninety', 2)]} cols={[GRN, AMB, VIO]} right={2} r={70} ld={78} />
        <Strike x={140} y={222} w={250} start={w(5, 'still work')} />
      </Win>
      {/* A 12 */}
      <MiniTable x={150} y={358} start={L6} dim={[1]} glow={[1]} glowAt={w(7, 'ten degree')} />
      <EqSplit x={620} y={300} parts={[[N('5', C.ink, 96), w(6, 'five plus four plus two plus one')], [N('+ 4', C.ink, 96), w(6, 'five plus four plus two plus one', 2)], [N('+ 2', C.ink, 96), w(6, 'five plus four plus two plus one', 4)], [N('+ 1', C.ink, 96), w(6, 'five plus four plus two plus one', 6)], [N('= 12', RED, 96), lineEnd(scene, 6) - 10]]} />
      <Win from={L7} to={INF}>
        <Tri pts={tri10.map(([x, y]) => [x, y] as P)} start={w(7, 'ten twenty one hundred fifty')} labels={['10°', '20°', '150°']} labelAt={[w(7, 'ten twenty one hundred fifty'), w(7, 'ten twenty one hundred fifty', 1), w(7, 'ten twenty one hundred fifty', 2, 6)]} cols={ARCC} r={70} ld={80} />
        <Label x={500} y={470} center={false} start={w(7, 'very thin')} size={52} color={GRN}>very thin, still a triangle</Label>
        <Strike x={140} y={222} w={250} start={w(7, 'real')} />
        <Strike x={1160} y={362} w={210} start={w(7, 'real')} />
      </Win>
      <div style={{ display: 'none' }}>{L1}{L3}</div>
    </>
  );
};

// ---------- variant ----------
const StepBar: React.FC<{ x: number; y: number; at: number; step: number }> = ({ x, y, at: a, step }) => {
  const f = useCurrentFrame();
  const items = [`${step}°`, `${step * 2}°`, `${step * 3}°`, '…'];
  return (
    <>
      {items.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 150, top: y, width: 130, textAlign: 'center', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 18, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, a + i * 3, 8), transform: `translateY(${(1 - ease(f, a + i * 3, 10)) * 14}px)` }}>{r}</div>
      ))}
      <div style={{ position: 'absolute', left: x + 4 * 150 + 10, top: y, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, opacity: ease(f, a + 12, 8) }}>×{step}°</div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Hero cx={600} cy={580} s={0.7} diffAt={w(0, 'different')} />
      <Chip x={1100} y={250} start={w(0, 'different')} color={VIO} soft size={54}>all different</Chip>
      <Chip x={1100} y={360} start={w(0, 'multiple of fifteen')} color={VIO} soft size={54}>multiples of 15°</Chip>
      <StepBar x={1000} y={500} at={w(0, 'fifteen degrees')} step={15} />
      <Chip x={1100} y={650} start={w(1, 'how many')} color={GRN} size={58}>How many shapes?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Now each angle is a different whole-number multiple of 15°. How many triangle shapes are there?
    </div>
    <Hero cx={380} cy={620} s={0.55} diffAt={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const s4 = sq(scene, 3, 'four five six');
  const red = (a: number) => [N('4 + 5 + 6', RED, 56), a] as Part;
  void red;
  return (
    <>
      <EqSplit x={360} y={250} end={L2} parts={[[D(15, C.ink, 64), w(0, 'fifteen degrees')], [ARR, w(0, 'is one unit')], [U('1 unit', 56), w(0, 'one unit')]]} />
      <EqSplit x={360} y={370} end={L2} parts={[[D(180, C.ink, 64), w(0, 'one hundred eighty', 2)], [ARR, w(0, 'is twelve')], [U('12 units', 56), w(0, 'twelve units')]]} />
      <TablePanel start={L2 - 1} headAt={L2} sumsHead={false} />
      <Win from={L2} to={INF}>
        <Num k={0} n={1} at={w(1, 'smallest one', 1)} />
        <Pair k={0} i={0} a={2} b={9} at={w(1, 'two and nine')} />
        <Pair k={0} i={1} a={3} b={8} at={w(1, 'three and eight')} />
        <Pair k={0} i={2} a={4} b={7} at={w(1, 'four and seven')} />
        <Pair k={0} i={3} a={5} b={6} at={w(1, 'five and six')} />
        <Count k={0} n={4} at={w(1, 'four sets')} pulse={w(1, 'four sets')} />
        <Num k={1} n={2} at={w(2, 'smallest two', 1)} />
        <Pair k={1} i={0} a={3} b={7} at={w(2, 'three and seven')} />
        <Pair k={1} i={1} a={4} b={6} at={w(2, 'four and six')} />
        <Count k={1} n={2} at={w(2, 'four and six', 2, 10)} pulse={w(2, 'four and six', 2, 10)} />
        <Num k={2} n={3} at={w(2, 'smallest three', 1)} />
        <Pair k={2} i={0} a={4} b={5} at={w(2, 'four and five')} />
        <Count k={2} n={1} at={w(2, 'four and five', 2, 10)} pulse={w(2, 'four and five', 2, 10)} />
        <Num k={3} n={4} col={RED} at={L4} />
        <EqSplit x={PX} y={TY(3) - 2} parts={[[N('4 + 5 + 6', RED, 56), s4[0]], [N('= 15', RED, 56), w(3, 'fifteen')]]} />
        <Label x={1160} y={TY(3) + 2} center={false} size={50} color={RED} start={w(3, 'fifteen', 0, 8)}>15 &gt; 12, too big</Label>
        <EqSplit x={620} y={700} parts={[[N('4', C.ink, 64), w(3, 'four plus two plus one')], [N('+ 2', C.ink, 64), w(3, 'plus two')], [N('+ 1', C.ink, 64), w(3, 'plus one')], [N('= 7', OK, 72), L5]]} />
        <Chip x={1560} y={690} center start={L5} color={OK} size={60}>7 shapes</Chip>
        <Confetti x={1560} y={420} start={end} seed={9} />
        <Badge x={1560} y={420} value="7" start={end} />
      </Win>
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={960} y={220} center start={w(0, 'turn angles into units')} end={L2 + 400} color={VIO} size={62}>angles → units</Chip>
      <Chip x={960} y={360} center start={w(0, 'list sets')} end={L2 + 400} color={GRN} size={62}>list sets of different numbers</Chip>
      <Chip x={960} y={500} center start={w(0, 'sorted by')} end={L2 + 400} color={AMB} soft size={62}>sorted by the smallest</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="See you around!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-units': Units,
  'sol1-list': SolList,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the scalene triangle with "?°" tags and the step bar. No answer, no choices.
export const Thumb: React.FC = () => {
  const pts: P[] = [[40, 400], [560, 400], [170, 110]];
  const poly = pts.map((p) => p.join(',')).join(' ');
  const tags: [number, number, string, string][] = [[0, 415, '?°', GRN], [525, 415, '?°', AMB], [120, 10, '?°', BLU]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['No Two', <span key="u" style={{ color: RED }}>Alike?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 600 }}>
        <svg width={640} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={poly} fill="rgba(123,97,255,0.10)" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          <circle cx={pts[0][0]} cy={pts[0][1]} r={7} fill={GRN} /><circle cx={pts[1][0]} cy={pts[1][1]} r={7} fill={AMB} /><circle cx={pts[2][0]} cy={pts[2][1]} r={7} fill={BLU} />
        </svg>
        {tags.map(([x, y, t, c], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, fontSize: 64, fontWeight: 900, color: c, whiteSpace: 'nowrap' }}>{t}</div>)}
        <div style={{ position: 'absolute', left: 0, top: 520, display: 'flex', gap: 14, alignItems: 'center' }}>
          {['10°', '20°', '30°', '…'].map((t) => <div key={t} style={{ background: '#fff', border: `4px solid ${VIO}`, borderRadius: 16, padding: '0 14px', fontSize: 50, fontWeight: 900, color: VIO }}>{t}</div>)}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
