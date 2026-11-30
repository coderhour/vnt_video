import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-zara-whole-angles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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

/** The hidden letters: italic, brand violet. */

/** The puzzle's unknown: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the 2:3:k triangle (off-scale on purpose: no lengths, 38 : 62 is not 2 : 3) ----------
type Corner = 'a' | 'b' | 'c'; // a = the 2-part corner, b = the 3-part corner, c = the k-part corner
const V0: Record<Corner, [number, number]> = { a: [820, 520], b: [80, 520], c: [300, 110] };
const LOFF: Record<Corner, [number, number]> = { a: [-150, -34], b: [130, -75], c: [40, 175] };
const WCOL: Record<Corner, string> = { a: C.blue, b: AMB, c: VIO };
const TILEX: Record<Corner, number[]> = { a: [690, 756], b: [30, 96, 162], c: [380, 446, 512] };
const TILEY: Record<Corner, number> = { a: 565, b: 565, c: 60 };
const OTHERS: Record<Corner, [Corner, Corner]> = { a: ['b', 'c'], b: ['a', 'c'], c: ['a', 'b'] };

const wedgePath = (v: [number, number], a: [number, number], b: [number, number], r: number) => {
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1 = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2 = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  return `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};

const Tri: React.FC<{
  x: number; y: number; s: number; labels: [string, string, string]; show: [number, number, number];
  mirror?: boolean; pAt?: number; hot?: Partial<Record<Corner, number>>; tiles?: [number, number, number]; fsPx?: number; end?: number;
}> = ({ x, y, s, labels, show, mirror = false, pAt, hot = {}, tiles, fsPx = 52, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const M = (p: [number, number]): [number, number] => (mirror ? [900 - p[0], p[1]] : p);
  const pts: Record<Corner, [number, number]> = { a: M(V0.a), b: M(V0.b), c: M(V0.c) };
  const fs = fsPx / s;
  const pOp = pAt === undefined ? 0 : ease(f, pAt, 10);
  const cs: Corner[] = ['a', 'b', 'c'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 600, transformOrigin: '0 0', transform: `scale(${s})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={900} height={600} viewBox="0 0 900 600" style={{ overflow: 'visible' }}>
        <polygon points={cs.map((c) => pts[c].join(',')).join(' ')} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        {cs.map((c, ci) => {
          const v = pts[c];
          const [o1, o2] = OTHERS[c];
          const sh = ease(f, show[ci], 10);
          const h = hot[c] !== undefined && f >= (hot[c] as number);
          const lo = LOFF[c];
          const lx = v[0] + (mirror ? -lo[0] : lo[0]);
          const ly = v[1] + lo[1];
          const t = labels[ci];
          return (
            <g key={c}>
              <path d={wedgePath(v, pts[o1], pts[o2], 82)} fill={WCOL[c]} fillOpacity={(h ? 0.55 : 0.22) * sh} stroke={WCOL[c]} strokeWidth={h ? 10 : 5} strokeOpacity={sh} />
              <text x={lx} y={ly + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={C.ink} opacity={sh}>
                {[...t].map((ch, i) => (
                  <tspan key={i} fill={ch === 'k' ? VIO : C.ink} fontStyle={ch === 'k' ? 'italic' : 'normal'}>{ch}</tspan>
                ))}
                {pAt !== undefined && <tspan fill={GRN} fontStyle="italic" fillOpacity={pOp}>p</tspan>}
              </text>
              {tiles &&
                TILEX[c].map((tx, i) => {
                  const p = pop(f, tiles[ci] + i * 4);
                  const px = mirror ? 900 - tx - 56 : tx;
                  return <rect key={i} x={px} y={TILEY[c]} width={56} height={56} rx={10} fill={WCOL[c]} fillOpacity={0.85} transform={`translate(${px + 28} ${TILEY[c] + 28}) scale(${Math.min(1, p)}) translate(${-(px + 28)} ${-(TILEY[c] + 28)})`} opacity={f >= tiles[ci] + i * 4 ? 1 : 0} />;
                })}
              {tiles && c === 'c' && f >= tiles[ci] + 12 && (
                <text x={mirror ? 900 - 600 : 600} y={TILEY[c] + 50} fontSize={fs} fontWeight={900} fill={WCOL[c]} opacity={ease(f, tiles[ci] + 12, 8)}>…</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ---------- tiles: 3p - 2p leaves one p ----------
const TileSub: React.FC<{ x: number; y: number; n: number; m: number; t?: number; start: number; fade: number; keep: number; end?: number }> = ({
  x, y, n, m, t = 100, start, fade, keep, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const gone = i < m;
        const fd = gone ? ease(f, fade + i * 3, 10) : 0;
        const kp = !gone ? ease(f, keep, 10) : 0;
        const p = pop(f, start + i * 4);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (t + 18), top: y - fd * 16, width: t, height: t, boxSizing: 'border-box', borderRadius: 18,
            background: kp > 0 ? 'rgba(33,196,93,0.2)' : '#fff', border: `6px solid ${kp > 0 ? OK : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 60, fontWeight: 900, fontStyle: 'italic', color: GRN, opacity: (1 - 0.88 * fd) * Math.min(1, p * 1.2), transform: `scale(${Math.min(1.05, p) * (1 + 0.1 * kp)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            p
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + choices ----------
const CH = ['12', '13', '14', '17', '18'];
const CW = 170, CG = 14;
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; size?: number }> = ({
  x, y, pulses = [], greenAt = INF, start = 0, end = INF, size = 48,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ width: CW, height: 78, boxSizing: 'border-box', padding: '0 8px', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: size, fontWeight: 900,
            background: green ? OK : '#fff', color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? GRN : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The three angles of a triangle are in the {mk(m1, <span style={{ whiteSpace: 'nowrap' }}>ratio 2 : 3 : <V>k</V></span>)}, where <V>k</V> is a {mk(m2, 'positive whole number')}. For how many values of <V>k</V> is every angle a {mk(m3, 'whole number of degrees')}?
    </div>
  );
};

// ---------- the divisor rainbow ----------
const DN = [1, 2, 3, 4, 5, 6, 9, 10, 12, 15, 18, 20, 30, 36, 45, 60, 90, 180];
const DW = 96;
const dx = (i: number) => 40 + i * 100 + (i >= 9 ? 24 : 0);
type Spec = { show?: number; strike?: number; green?: number; red?: number; amber?: number; dash?: boolean };
const DivRow: React.FC<{ y: number; spec: (i: number) => Spec; end?: number }> = ({ y, spec, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {DN.map((d, i) => {
        const s = spec(i);
        const show = s.show ?? INF;
        if (f < show) return null;
        const struck = s.strike !== undefined && f >= s.strike;
        const green = s.green !== undefined && f >= s.green;
        const red = s.red !== undefined && f >= s.red;
        const amber = s.amber !== undefined && f >= s.amber;
        const dash = s.dash && !green;
        const border = struck || red ? RED : green ? OK : amber ? AMB : '#cfd4e2';
        const bg = green ? 'rgba(33,196,93,0.2)' : red && !struck ? '#fde8e8' : amber ? '#fff4dd' : '#fff';
        const p = pop(f, show);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: dx(i), top: y, width: DW, height: 78, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
              background: bg, border: `${green || red || amber ? 6 : 4}px ${dash ? 'dashed' : 'solid'} ${border}`, color: struck ? RED : C.ink, opacity: (dash ? 0.5 : 1) * Math.min(1, p * 1.3), transform: `scale(${Math.min(1.08, p)})` }}>
              {d}
            </div>
            {struck && <div style={{ position: 'absolute', left: dx(i) - 4, top: y + 34, width: (DW + 8) * ease(f, s.strike as number, 8), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </div>
  );
};
const ACOL = [GRN, VIO, AMB, C.blue, GRN, VIO, AMB, C.blue, RED];
const Arcs: React.FC<{ y: number; start: (pair: number) => number; end?: number }> = ({ y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: 9 }, (_, j) => {
        const x1 = dx(j) + DW / 2, x2 = dx(17 - j) + DW / 2;
        const rx = (x2 - x1) / 2;
        const ry = 40 + (rx / 870) * 250;
        return <path key={j} d={`M ${x1} ${y - 4} A ${rx} ${ry} 0 0 1 ${x2} ${y - 4}`} fill="none" stroke={ACOL[j]} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start(j), 22)} />;
      })}
    </svg>
  );
};

/** `18 - 5 = [ ]` that fills with the answer. */
const FillEq: React.FC<{ x: number; y: number; a: string; b: string; fa: number; fb: number; fbox: number; fill: number; value: string; end?: number; size?: number }> = ({
  x, y, a, b, fa, fb, fbox, fill, value, end = INF, size = 72,
}) => {
  const f = useCurrentFrame();
  if (f < fa || f >= end) return null;
  const filled = f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ opacity: ease(f, fa, 8) }}><Tex tex={a} size={size} /></span>
      <span style={{ opacity: ease(f, fb, 8) }}><Tex tex={b} size={size} /></span>
      <span style={{ opacity: ease(f, fbox, 8), width: 150, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : VIO}`, background: filled ? 'rgba(33,196,93,0.18)' : '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: OK, transform: `scale(${filled ? 0.9 + 0.1 * pop(f, fill) : 1})` }}>
        {filled ? value : ''}
      </span>
    </div>
  );
};

// ---------- intro ----------
const NAME = (
  <>
    <span style={{ width: 70, height: 70, borderRadius: '50%', background: VIO, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>Z</span>
    Zara
  </>
);
const RatioBadge: React.FC<{ x: number; y: number; a: string; b: string; start?: number }> = ({ x, y, a, b, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '2px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={T`${a} : ${b} : ${vc('k')}`} size={72} />
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const wh = wf(scene, 0, 'whole degrees');
  return (
    <>
      <Tri x={510} y={215} s={1} labels={['2', '3', 'k']} show={[-20, -20, -20]} />
      <RatioBadge x={960} y={140} a="2" b="3" start={-20} />
      <Chip x={90} y={300} start={0} color={VIO} size={56}>{NAME}</Chip>
      <Chip x={930} y={300} start={wh} color={GRN} soft size={52}>
        <span style={{ width: 62, height: 62, borderRadius: '50%', background: GRN, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>°</span>
        whole degrees?
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twelve'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'fourteen'), wf(scene, 3, 'seventeen'), wf(scene, 3, 'eighteen')];
  return (
    <>
      <Tri x={510 - 470 * k} y={215 + 15 * k} s={1 - 0.38 * k} labels={['2', '3', 'k']} show={[-20, -20, -20]} />
      <RatioBadge x={960 - 641 * k} y={140 + 500 * k} a="2" b="3" start={-20} />
      <QCard x={700} y={180} w={1160} sz={50} m1={wf(scene, 1, 'ratio')} m2={wf(scene, 2, 'positive')} m3={wf(scene, 2, 'a whole number of', 1)} />
      <ChoiceRow x={700} y={600} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const k1 = wf(scene, 1, 'k is');
  const tl = [wf(scene, 0, 'two parts'), wf(scene, 0, 'three parts'), wf(scene, 0, 'k parts')] as [number, number, number];
  return (
    <>
      <Tri x={40} y={200} s={0.8} labels={['2', '3', 'k']} show={[-20, -20, -20]} tiles={tl} />
      <Label x={900} y={190} center={false} size={64} weight={900} start={0}>What we know</Label>
      <Chip x={900} y={300} start={wf(scene, 0, 'same size')} color={GRN} soft size={52}>same-size parts</Chip>
      <EqSplit x={900} y={430} parts={[
        [T`${vc('k')} =`, k1],
        [T`1`, wf(scene, 1, 'one')],
        [T`,\ 2`, wf(scene, 1, 'two')],
        [T`,\ 3`, wf(scene, 1, 'three')],
        [T`,\ \dots`, wf(scene, 1, 'and so on')],
      ]} />
      <Label x={900} y={560} center={false} w={940} size={52} weight={800} start={wf(scene, 1, 'every angle')}>every angle = a whole number of degrees</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={170} />
    <ChoiceRow x={60} y={520} />
    <Tri x={1000} y={560} s={0.45} labels={['2', '3', 'k']} show={[-20, -20, -20]} fsPx={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: find one part ----------
const SolPart: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5), L8 = at(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const hotB = w(5, 'three parts');
  const hotA = w(5, 'minus');
  return (
    <>
      <Tri x={40} y={210} s={0.7} labels={['2', '3', 'k']} show={[-20, -20, -20]} pAt={w(0, 'one part p', 2)} hot={{ b: hotB, a: hotA }} />
      {/* L1-L3 */}
      <Win from={0} to={L4}>
        <EqSplit x={760} y={190} parts={[[T`\text{one part} = ${gc('p')}\text{ degrees}`, w(0, 'one part p')]]} />
        <EqSplit x={760} y={290} parts={[[T`2${gc('p')} + 3${gc('p')} + ${vc('k')}${gc('p')} =`, w(1, 'add up')], [T`180`, w(1, 'one hundred eighty')]]} />
        <EqSplit x={760} y={380} parts={[[T`(5 + ${vc('k')})\text{ parts} = 180`, w(1, 'five plus k')]]} />
        <EqSplit x={760} y={480} parts={[[T`${gc('p')} =`, w(2, 'so one part')], [T`\dfrac{180}{5 + ${vc('k')}}`, w(2, 'divided by', 1, 10)]]} />
      </Win>
      {/* L4-L5 */}
      <Card x={730} y={180} w={1110} h={650} start={L4} end={L6} color="#b9bfd0" />
      <Label x={780} y={192} center={false} size={48} color={C.muted} start={L4} end={L6}>what if?</Label>
      <EqSplit x={780} y={240} end={L6} parts={[[T`${vc('k')} = 19`, w(3, 'nineteen')]]} />
      <EqSplit x={780} y={320} end={L6} parts={[[T`5 + 19 =`, w(3, 'there are')], [T`24\text{ parts}`, w(3, 'twenty four')]]} />
      <EqSplit x={780} y={400} end={L6} parts={[[T`${gc('p')} = \dfrac{180}{24}`, w(3, 'so one part')], [T`= 7\dfrac{1}{2}`, w(3, 'seven')]]} />
      <EqSplit x={780} y={570} end={L6} parts={[[T`2${gc('p')} =`, w(4, 'two parts')], [T`15`, w(4, 'fifteen')], [<span key="c" style={{ color: OK }}>✓</span>, w(4, 'a whole')]]} lastColor={OK} />
      <EqSplit x={780} y={660} end={L6} parts={[[T`3${gc('p')} =`, w(4, 'but three')], [T`22\dfrac{1}{2}`, w(4, 'twenty two')], [<span key="x" style={{ color: RED }}>✗</span>, w(4, 'not whole')]]} />
      <Label x={1470} y={690} center={false} size={48} color={RED} start={w(4, 'not whole')} end={L6}>not whole</Label>
      {/* L6-L7 */}
      <Win from={L6} to={L8}>
        <TileSub x={780} y={190} n={3} m={2} t={100} start={w(5, 'three parts')} fade={w(5, 'minus')} keep={w(5, 'exactly one part', 1)} />
        <EqSplit x={780} y={330} parts={[[T`3${gc('p')}`, w(5, 'three parts')], [T`\;-\;2${gc('p')}`, w(5, 'minus')], [T`= ${gc('p')}`, w(5, 'exactly one part', 1)]]} />
        <EqSplit x={780} y={440} parts={[[T`\text{whole} - \text{whole} = \text{whole}`, w(5, 'whole minus whole')]]} lastColor={OK} />
        <EqSplit x={780} y={580} parts={[[T`p\text{ whole}`, w(6, 'whole number')], [T`\Rightarrow 2p,\ 3p,\ kp\text{ all whole}`, w(6, 'every angle')]]} />
      </Win>
      <Win from={L8} to={INF}>
        <Card x={740} y={270} w={1010} h={140} start={L8} color={GRN} />
        <EqSplit x={790} y={292} size={76} parts={[[T`5 + ${vc('k')}`, w(7, 'five plus k')], [T`\;\text{divides}\;`, w(7, 'divides')], [T`180`, w(7, 'one hundred eighty')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the divisor list ----------
const SolList: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const shows: number[] = new Array(18).fill(INF);
  const setPair = (i: number, a: number, b: number, line: number, phrase: string, ska = 0, skb = 2) => {
    shows[a] = w(line, phrase, ska);
    shows[b] = w(line, phrase, skb);
    void i;
  };
  shows[0] = w(1, 'one'); shows[17] = w(1, 'one hundred eighty');
  shows[1] = w(1, 'two'); shows[16] = w(1, 'ninety');
  shows[2] = w(1, 'three'); shows[15] = w(1, 'sixty');
  shows[3] = w(1, 'four'); shows[14] = w(1, 'forty five');
  setPair(4, 4, 13, 2, 'five and thirty six');
  setPair(5, 5, 12, 2, 'six and thirty');
  setPair(6, 6, 11, 2, 'nine and twenty');
  setPair(7, 7, 10, 2, 'ten and eighteen');
  setPair(8, 8, 9, 2, 'twelve and fifteen');
  const strikes = [w(4, 'cross out one', 2), w(4, 'two'), w(4, 'three'), w(4, 'four'), w(4, 'four and five', 2)];
  const spec = (i: number): Spec => ({
    show: shows[i],
    strike: i < 5 ? strikes[i] : undefined,
    green: i === 5 ? w(5, 'left six', 1) : undefined,
    amber: i === 8 ? w(3, 'twelve and fifteen') : i === 9 ? w(3, 'twelve and fifteen', 2) : undefined,
  });
  const arcStart = (j: number) => Math.min(shows[j], shows[17 - j]) + 6;
  const L5 = L(4), L7 = L(6), L8 = L(7);
  const end8 = lineEnd(scene, 7);
  const [s60, s90, s30] = sq(scene, 5, 'sixty ninety thirty', 'so the angles are');
  return (
    <>
      <Arcs y={750} start={arcStart} />
      <DivRow y={750} spec={spec} />
      <EqSplit x={60} y={170} end={L5} size={64} parts={[[T`\text{divisors of}`, w(0, 'divisors')], [T`180`, w(0, 'one hundred eighty')], [T`\text{in pairs}`, w(0, 'in pairs')]]} />
      <EqSplit x={60} y={275} end={L5} size={60} parts={[[T`9\text{ pairs}`, w(3, 'nine pairs')], [T`\to 18\text{ divisors}`, w(3, 'eighteen')]]} />
      <Chip x={900} y={270} start={w(3, 'only repeat')} end={L5} color={AMB} soft size={52}>repeats →</Chip>
      <EqSplit x={60} y={170} end={L7} size={64} parts={[[T`${vc('k')} \ge 1`, w(4, 'at least one', 2)], [T`\Rightarrow 5 + ${vc('k')}`, w(4, 'so five plus')], [T`\ge 6`, w(4, 'at least six', 2)]]} />
      <EqSplit x={60} y={275} end={L7} size={60} parts={[[T`p = 180 \div 6`, w(5, 'left six', 1)], [T`= 30`, w(5, 'thirty')]]} />
      <Chip x={800} y={270} start={s60} end={L7} color={C.blue} soft size={52}>60°</Chip>
      <Chip x={1000} y={270} start={s90} end={L7} color={AMB} soft size={52}>90°</Chip>
      <Chip x={1200} y={270} start={s30} end={L7} color={VIO} soft size={52}>30°</Chip>
      <FillEq x={60} y={165} a={T`18`} b={T`\;-\;5 =`} fa={w(6, 'eighteen')} fb={w(6, 'the five')} fbox={w(6, 'number of')} fill={L8 + 2} value="13" />
      <ChoiceRow x={960} y={170} start={L7} greenAt={L8 + 2} />
      <Confetti x={960 + 269} y={209} start={L8 + 2} seed={13} />
      <Chime start={end8} />
    </>
  );
};

// ---------- solution 2: count divisors with primes ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <EqSplit x={100} y={180} size={72} parts={[[T`180`, w(0, 'one hundred eighty')], [T`\to \text{primes}`, w(0, 'into primes')]]} />
      <EqSplit x={100} y={290} size={80} parts={[[T`180 =`, w(1, 'one hundred eighty')], [T`2^2`, w(1, 'two squared')], [T`\times 3^2`, w(1, 'three squared')], [T`\times 5`, w(1, 'times five', 1)]]} />
      <EqSplit x={100} y={440} size={60} parts={[[W('twos:'), w(2, 'zero one or two')], [T`0,\ 1,\ 2`, w(2, 'zero one or two')], [T`\to 3\text{ choices}`, w(2, 'three choices')]]} />
      <EqSplit x={100} y={530} size={60} parts={[[W('threes:'), wf(scene, 2, 'zero one or two', 0, 0, 1)], [T`0,\ 1,\ 2`, wf(scene, 2, 'zero one or two', 0, 0, 1)], [T`\to 3\text{ choices}`, wf(scene, 2, 'three choices', 0, 0, 1)]]} />
      <EqSplit x={100} y={620} size={60} parts={[[W('fives:'), w(3, 'no five')], [T`0,\ 1`, w(3, 'one five')], [T`\to 2\text{ choices}`, w(3, 'two choices')]]} />
      <EqSplit x={100} y={720} size={72} parts={[[T`3 \times 3 \times 2 =`, w(3, 'three times three')], [T`18`, w(3, 'eighteen')]]} lastColor={OK} />
      <ChoiceRow x={960} y={170} start={L5} greenAt={0} />
      <Chip x={960 + 269} y={290} center start={w(4, 'same count')} color={OK} size={52}>same count ✓</Chip>
      <Chip x={960} y={400} start={w(4, 'take away')} color={RED} soft size={56}>− 5 small ones</Chip>
      <Label x={960} y={540} center={false} w={880} size={52} weight={800} color={C.ink} start={w(5, 'when the number')}>
        big number? Count with primes, don't list.
      </Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const tabs: [string, number, number, number][] = [['E · 18', 0, 0, L(1)], ['D · 17', 460, L(1), L(3)], ['C · 14', 920, L(3), L(5)], ['A · 12', 1380, L(5), INF]];
  const eReds = sq(scene, 0, 'one two three four five', 'be');
  const dReds = sq(scene, 1, 'two three four five', 'k be');
  const specE = (i: number): Spec => ({ show: w(0, 'counts every divisor'), green: w(0, 'counts every divisor'), red: i < 5 ? eReds[i] : undefined });
  const specD = (i: number): Spec => ({ show: L(1), strike: i === 0 ? w(1, 'divisor one') : undefined, red: i >= 1 && i < 5 ? dReds[i - 1] : undefined });
  const specC = (i: number): Spec => ({ show: L(3), red: i === 4 ? w(3, 'divisor five', 1) : undefined, strike: i < 4 ? w(3, 'keeps') : undefined });
  const sA = w(5, 'one hundred eighty');
  const back = w(6, 'one hundred seventy five');
  const specA = (i: number): Spec => ({ show: i === 17 ? sA : L(5), dash: i === 17, green: i === 17 ? back : undefined });
  const [d2, d3, d175] = [w(6, 'angles of two', 2), w(6, 'two three', 1), w(6, 'and one hundred seventy five', 1)];
  return (
    <>
      {tabs.map(([t, x, s, e], i) => {
        if (f < s) return null;
        const active = f < e;
        return (
          <div key={i} style={{ position: 'absolute', left: 60 + x, top: 165, width: 420, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, padding: '6px 0', fontSize: 58, fontWeight: 900, color: RED,
            opacity: ease(f, s, 8) * (active ? 1 : 0.3), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            {t}
          </div>
        );
      })}
      {/* E */}
      <Eq x={960} y={300} center start={w(0, 'but five plus k')} end={L(1)} tex={T`5 + ${vc('k')} \ne 1, 2, 3, 4, 5`} size={72} color={RED} />
      <DivRow y={690} spec={specE} end={L(1)} />
      {/* D */}
      <DivRow y={690} spec={specD} end={L(3)} />
      <Eq x={960} y={300} center start={w(2, 'five plus k')} end={L(3)} tex={T`5 + ${vc('k')} = 2 \Rightarrow ${vc('k')} = -3`} size={72} />
      <Label x={960} y={420} size={52} color={RED} start={w(2, 'negative parts')} end={L(3)}>no triangle has −3 parts</Label>
      {/* C */}
      <DivRow y={690} spec={specC} end={L(5)} />
      <Eq x={100} y={310} start={w(3, 'so k would')} end={L(5)} tex={T`5 + ${vc('k')} = 5 \Rightarrow ${vc('k')} = 0`} size={64} />
      <EqSplit x={100} y={410} end={L(5)} size={64} parts={[[T`p = 180 \div 5`, w(3, 'then one part')], [T`= 36`, w(3, 'thirty six')]]} />
      <Win from={L(4)} to={L(5)}>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
          <line x1={1050} y1={520} x2={1450} y2={520} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[1050, 1450].map((px) => (
            <g key={px}>
              <line x1={px} y1={520} x2={px + 41} y2={394} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
              <line x1={px + 41} y1={394} x2={px + 68} y2={311} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 14" />
            </g>
          ))}
        </svg>
        <Label x={1165} y={435} size={56} weight={900} start={w(4, 'seventy two')}>72°</Label>
        <Label x={1365} y={435} size={56} weight={900} start={w(4, 'one hundred eight')}>108°</Label>
        <Label x={1318} y={330} size={56} weight={900} start={w(4, 'zero')} color={RED}>0°</Label>
        <Label x={1250} y={400} size={64} weight={900} start={w(4, 'no triangle')} color={RED}>✗</Label>
        <Chip x={1000} y={580} start={w(4, 'k must be positive')} color={RED} soft size={52}><span><V>k</V> must be positive</span></Chip>
      </Win>
      {/* A */}
      <DivRow y={690} spec={specA} />
      <Label x={1740} y={610} size={56} weight={900} color={RED} start={w(5, 'skipped')} end={back}>skipped?</Label>
      <Eq x={100} y={310} start={back} tex={T`${vc('k')} = 175`} size={72} />
      <EqSplit x={100} y={410} size={64} parts={[[W('angles:'), w(6, 'angles of')], [T`2^\circ`, d2], [T`,\ 3^\circ`, d3], [T`,\ 175^\circ`, d175]]} />
      <Win from={w(6, 'angles of')} to={INF}>
        <svg style={{ position: 'absolute', left: 1000, top: 320, overflow: 'visible' }} width={800} height={130}>
          <polygon points="0,100 800,100 481,83" fill="rgba(33,196,93,0.25)" stroke={OK} strokeWidth={5} strokeLinejoin="round" />
        </svg>
        <Label x={1030} y={470} size={52} weight={900} start={d2}>2°</Label>
        <Label x={1770} y={470} size={52} weight={900} start={d3}>3°</Label>
        <Label x={1481} y={330} size={52} weight={900} start={d175}>175°</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ scene: Scene; full: boolean }> = ({ scene, full }) => {
  const g = (i: number, p: string, sk = 0) => (full ? -20 : wf(scene, i, p, sk));
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tri x={40} y={240} s={0.7} labels={['4', '5', 'k']} show={full ? [-20, -20, -20] : [wf(scene, 0, 'four'), wf(scene, 0, 'five'), wf(scene, 0, 'to k', 1)]} mirror />
      <RatioBadge x={355} y={690} a="4" b="5" start={full ? -20 : wf(scene, 0, 'ratio')} />
      <Label x={760} y={240} center={false} w={560} size={52} weight={800} start={g(0, 'with k')}>
        <V>k</V> is a positive whole number.
      </Label>
      <Label x={760} y={400} center={false} w={560} size={52} weight={800} color={GRN} start={g(1, 'how many')}>
        How many <V>k</V> make every angle a whole number of degrees?
      </Label>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarCard scene={scene} full={false} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard scene={scene} full />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end5 = lineEnd(scene, 4);
  const strikes = sq(scene, 2, 'one two three four five six nine', 'cross');
  const spec = (i: number): Spec => ({ show: L(2), strike: i < 7 ? strikes[i] : undefined });
  return (
    <>
      <Win from={0} to={L(2)}>
        <TileSub x={80} y={180} n={5} m={4} t={88} start={w(0, 'five parts')} fade={w(0, 'minus')} keep={w(0, 'is one part', 1)} />
        <EqSplit x={80} y={310} size={64} parts={[[T`5p`, w(0, 'five parts')], [T`\;-\;4p`, w(0, 'minus')], [T`= p`, w(0, 'is one part', 1)]]} />
        <EqSplit x={80} y={410} size={60} parts={[[T`p\text{ is whole}`, w(0, 'must be whole')]]} lastColor={OK} />
        <EqSplit x={1000} y={200} size={60} parts={[[T`(9 + ${vc('k')})\text{ parts}`, w(1, 'nine plus k')], [T`= 180`, w(1, 'one hundred eighty')]]} />
        <EqSplit x={1000} y={300} size={60} parts={[[T`9 + ${vc('k')}\text{ divides } 180`, w(1, 'so nine plus k')]]} />
      </Win>
      <Win from={L(2)} to={INF}>
        <Arcs y={750} start={(j) => L(2) + 10 + j * 3} />
        <DivRow y={750} spec={spec} />
        <EqSplit x={60} y={170} size={64} parts={[[T`${vc('k')} \ge 1`, w(2, 'at least one', 2)], [T`\Rightarrow 9 + ${vc('k')}`, w(2, 'nine plus k')], [T`\ge 10`, w(2, 'at least ten', 2)]]} />
      </Win>
      <FillEq x={60} y={270} a={T`18`} b={T`\;-\;7 =`} fa={w(3, 'eighteen')} fb={w(3, 'seven')} fbox={w(3, 'that leaves')} fill={L(4)} value="11" />
      <Chip x={900} y={290} start={L(4)} color={OK} size={64}>11 values of <span style={{ fontStyle: 'italic' }}>k</span></Chip>
      <Confetti x={1250} y={330} start={L(4)} seed={11} />
      <Chime start={end5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  return (
    <>
      <Win from={0} to={L2}>
        <TileSub x={640} y={190} n={3} m={2} t={110} start={w(0, 'three part')} fade={w(0, 'minus')} keep={w(0, 'is one part', 1)} />
        <EqSplit x={640} y={350} size={76} parts={[[T`3p`, w(0, 'three part')], [T`\;-\;2p`, w(0, 'two part')], [T`= p`, w(0, 'is one part', 1)]]} />
        <Chip x={640} y={500} start={w(0, 'part is whole', 0)} color={OK} size={60}>1 part is whole</Chip>
      </Win>
      <Chip x={960} y={250} center start={w(1, 'number of parts')} color={VIO} soft size={60}>number of parts divides 180</Chip>
      <Chip x={960} y={400} center start={w(1, 'count divisors')} color={GRN} soft size={60}>count divisors</Chip>
      <Chip x={960} y={550} center start={w(1, 'drop the small')} color={RED} soft size={60}>drop the small ones</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Take it easy!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-part': SolPart,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 2 : 3 : k triangle with a "?" on k. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Whole', 'Degrees', <span key="u" style={{ color: RED }}>Only?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tri x={10} y={20} s={0.7} labels={['2', '3', 'k?']} show={[-20, -20, -20]} fsPx={72} />
      <div style={{ position: 'absolute', left: 330, top: 440, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>
        2 : 3 : <span style={{ fontStyle: 'italic' }}>k</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void staticFile;
void Audio;
void NEU;
void Strike;
void MET;
void TILEX;
