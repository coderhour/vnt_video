import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-low-middle-high-steps';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;

export const LOW = '#7b61ff', MID = '#8a94a6', HIGH = '#2f80ed', RED = '#ef4343', GREEN = '#0cc281';
export const LC: Record<number, string> = { 1: LOW, 2: MID, 3: HIGH, 4: '#f59f0a' };
export const P1 = [2, 1, 2, 2, 3, 3], P2 = [3, 3, 2, 1, 1, 2], P3 = [1, 2, 3, 2, 1, 1];

export const lx = (s: number) => 420 + 200 * (s - 1);
export const ly = (l: number, nl = 3) => (nl === 3 ? 700 - 180 * (l - 1) : 700 - 120 * (l - 1));

export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = win(f, start, end);
  if (s <= 0.01) return null;
  const col = ok ? GREEN : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** A box with a short text (a slot: "2 or 3"). */
export const Slot: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 150, h = 84, start, end, color = C.ink, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 18, background: '#fff', color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>{children}</div>;
};

/** Level lines + level and spot labels. `fs` = screen font size; `s` = scale of the group. */
export const Levels: React.FC<{ nl?: number; spots?: number; at?: [number, number]; s?: number; o?: number; fs?: number; words?: boolean; short?: boolean; nospots?: boolean; cross?: { lvl: number; o: number }[]; dim?: { lvl: number; o: number }[] }> = ({ nl = 3, spots = 6, at = [0, 0], s = 1, o = 1, fs = 44, words, short, nospots, cross = [], dim = [] }) => {
  if (o <= 0) return null;
  const f = fs / s;
  const W = ['', 'low', 'middle', 'high'];
  const xe = lx(spots) + 60;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s})`} opacity={o}>
      {range(nl).map((i) => {
        const l = i + 1, y = ly(l, nl);
        const d = dim.find((q) => q.lvl === l)?.o ?? 0;
        const x = cross.find((q) => q.lvl === l)?.o ?? 0;
        return (
          <g key={l} opacity={1 - 0.6 * d}>
            <line x1={360} y1={y} x2={xe} y2={y} stroke={x > 0 ? RED : C.line} strokeWidth={(x > 0 ? 6 : 4) / Math.sqrt(s)} strokeDasharray={x > 0 ? '14 12' : undefined} />
            <text x={340} y={y + f * 0.35} textAnchor="end" fontSize={f} fontWeight={900} fill={LC[l]}>{words && nl === 3 ? `${W[l]} ${l}` : l}</text>
            {x > 0 && <text x={xe + 24} y={y + f * 0.35} fontSize={f} fontWeight={900} fill={RED} opacity={x}>✕</text>}
          </g>
        );
      })}
      {!nospots && range(spots).map((i) => (
        <text key={i} x={lx(i + 1)} y={ly(1, nl) + 70 + (short ? f * 0.75 : 0)} textAnchor="middle" fontSize={f} fontWeight={800} fill={C.muted}>{short ? i + 1 : `spot ${i + 1}`}</text>
      ))}
      {short && !nospots && <text x={340} y={ly(1, nl) + 70 + f * 0.75} textAnchor="end" fontSize={f} fontWeight={800} fill={C.muted}>spot</text>}
    </g>
  );
};

/** A path of dots. n = how many spots are drawn (fractional = the next segment is growing). */
export const PathPic: React.FC<{ vals: number[]; n?: number; at?: [number, number]; s?: number; o?: number; nl?: number; nums?: boolean; fs?: number; seg?: string; dotColor?: string; thick?: number; rings?: { spot: number; color?: string; o?: number }[]; flip?: boolean }> = ({ vals, n = 99, at = [0, 0], s = 1, o = 1, nl = 3, nums = true, fs = 48, seg = '#aab2c2', dotColor, thick = 1, rings = [], flip }) => {
  if (o <= 0) return null;
  const v = (i: number) => (flip ? nl + 1 - vals[i] : vals[i]);
  const pt = (i: number): [number, number] => [lx(i + 1), ly(v(i), nl)];
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${s})`} opacity={o}>
      {vals.slice(0, -1).map((_, i) => {
        const p = Math.max(0, Math.min(1, n - 1 - i));
        if (p <= 0) return null;
        const a = pt(i), b = pt(i + 1);
        return <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={dotColor ?? seg} strokeWidth={8 * thick} strokeLinecap="round" />;
      })}
      {vals.map((_, i) => {
        const p = Math.max(0, Math.min(1, n - i));
        if (p <= 0) return null;
        const [x, y] = pt(i);
        return (
          <g key={i} opacity={p}>
            <circle cx={x} cy={y} r={22 * thick} fill={dotColor ?? LC[v(i)]} stroke="#fff" strokeWidth={4} />
            {nums && <text x={x} y={y - (38 + 20 * Math.max(0, ...rings.filter((r) => r.spot === i + 1 && n >= r.spot).map((r) => r.o ?? 1))) * thick} textAnchor="middle" fontSize={fs / s} fontWeight={900} fill={dotColor ?? LC[v(i)]}>{v(i)}</text>}
          </g>
        );
      })}
      {rings.map((r, k) => {
        const i = r.spot - 1;
        if (i >= vals.length || (r.o ?? 1) <= 0 || n < r.spot) return null;
        const [x, y] = pt(i);
        return <circle key={k} cx={x} cy={y} r={40 * thick} fill="none" stroke={r.color ?? GREEN} strokeWidth={8 * thick} opacity={r.o ?? 1} />;
      })}
    </g>
  );
};

/** Small drawing of a short path (no labels) for the tally side panel. */
export const Mini: React.FC<{ vals: number[]; x: number; y: number; start: number; end?: number; pitch?: number; gap?: number; label?: boolean; color?: string }> = ({ vals, x, y, start, end, pitch = 56, gap = 34, label = true, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const P = (i: number): [number, number] => [x + pitch * i, y + gap * (3 - vals[i])];
  return (
    <g opacity={o}>
      {vals.slice(0, -1).map((_, i) => <line key={i} x1={P(i)[0]} y1={P(i)[1]} x2={P(i + 1)[0]} y2={P(i + 1)[1]} stroke={color ?? '#aab2c2'} strokeWidth={6} strokeLinecap="round" />)}
      {vals.map((v, i) => <circle key={i} cx={P(i)[0]} cy={P(i)[1]} r={13} fill={color ?? LC[v]} />)}
      {label && <text x={x + (pitch * (vals.length - 1)) / 2} y={y + gap * 2 + 52} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.ink}>{vals.join(',')}</text>}
    </g>
  );
};

/** The five answer chips in one row (they stay neutral unless `lit` is set). */
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; litAt?: number; size?: number }> = ({ x, y, start, lit = -1, litAt = NEVER, size = 56 }) => {
  const f = useCurrentFrame();
  const vals = ['64', '111', '112', '175', '239'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const on = i === lit ? ease(f, litAt, 10) : 0;
        const a = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: a, transform: `translateY(${(1 - a) * 14}px) scale(${1 + 0.06 * on})`, background: on > 0 ? 'rgba(12,194,129,0.16)' : '#fff', border: `5px solid ${on > 0 ? GREEN : C.line}`, borderRadius: 20, padding: '6px 24px', fontSize: size, fontWeight: 900, display: 'flex', gap: 14, alignItems: 'baseline' }}>
            <span style={{ color: on > 0 ? GREEN : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

/** The question card. `marks` = frames at which phrases light up. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 48, marks = [NEVER, NEVER, NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  const M = (i: number, t: React.ReactNode) => {
    const a = ease(f, marks[i], 8);
    return <span style={{ background: `rgba(123,97,255,${0.18 * a})`, boxShadow: `0 0 0 ${6 * a}px rgba(123,97,255,${0.18 * a})`, borderRadius: 8, color: a > 0 ? '#5b3fe0' : undefined }}>{t}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many sequences of {M(0, 'length 6')}, made of the numbers {M(1, '1, 2 and 3')}, have neighboring terms that {M(2, 'differ by at most 1')}, and {M(3, 'contain both a 1 and a 3')}?
    </div>
  );
};

/** The tally grid for 3 levels (columns = how many numbers). */
export const TCOL = (n: number) => lx(n);
export const TROW3 = (lvl: number) => 340 + 140 * (3 - lvl); // level 3 at 340, level 1 at 620
export const TROW4 = (lvl: number) => 330 + 120 * (4 - lvl);
export const Cell: React.FC<{ x: number; y: number; v: number | string; start: number; end?: number; color?: string; size?: number }> = ({ x, y, v, start, end, color = C.ink, size = 56 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 90, top: y - size * 0.7, width: 180, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>{v}</div>;
};
export const Arrow: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color?: string }> = ({ a, b, start, end, color = C.muted }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  const e: [number, number] = [b[0] - ux * 14, b[1] - uy * 14];
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${b[0]} ${b[1]} L${b[0] - ux * 22 - uy * 11} ${b[1] - uy * 22 + ux * 11} L${b[0] - ux * 22 + uy * 11} ${b[1] - uy * 22 - ux * 11} Z`} fill={color} />
    </g>
  );
};
export const Star: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 34, o = 1 }) => {
  if (o <= 0) return null;
  const pts = range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return `${x + q * Math.cos(a)},${y + q * Math.sin(a)}`; }).join(' ');
  return <polygon points={pts} fill={GREEN} stroke="#fff" strokeWidth={3} opacity={o} transform={`rotate(0 ${x} ${y})`} />;
};
export const Cross: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 26, o = 1 }) => (
  o <= 0 ? null : <path d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={o} />
);
