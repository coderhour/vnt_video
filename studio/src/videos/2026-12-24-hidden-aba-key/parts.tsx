import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-hidden-aba-key';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const ORANGE = C.amber;
export const KEYCOL = [C.primary, C.violet, ORANGE];
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

/** Centre x of tile i (1-based) in a strip of n tiles: 552 + 136 (i - 1) when n = 7. */
export const cxN = (i: number, n = 7) => 960 + (i - (n + 1) / 2) * 136;
const left = (i: number, n: number) => cxN(i, n) - 60;
const right = (i: number, n: number) => cxN(i, n) + 60;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left: l, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; size?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export type Kind = 'fix' | 'blank' | 'free' | 'split' | 'red';
/** One tile of the strip. `size` = tile width (120 normally). */
export const Tile: React.FC<{ cx: number; y: number; ch?: string; kind: Kind; col?: string; split?: string[]; t: number; t1?: number; size?: number; free?: string; pulse?: number }> = ({ cx, y, ch, kind, col = C.primary, split = [], t, t1, size = 120, free = '×3', pulse = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, t, t1);
  if (o <= 0) return null;
  const s = size;
  const pu = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - pulse) / 24)) * Math.PI);
  const stroke = kind === 'red' ? C.red : kind === 'fix' ? col : kind === 'split' ? C.ink : C.muted;
  const dashed = kind === 'blank' || kind === 'free';
  return (
    <g opacity={o} transform={`translate(${cx} ${y + s / 2}) scale(${pu})`}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.15} fill={kind === 'red' ? 'rgba(239,67,67,0.12)' : kind === 'fix' ? '#fff' : kind === 'split' ? '#fff' : 'rgba(255,255,255,0.6)'} stroke={stroke} strokeWidth={6} strokeDasharray={dashed ? '14 10' : undefined} />
      {kind === 'split' && (
        <>
          <path d={`M ${-s / 2 + 3} ${-s / 2 + s * 0.15} q 0 ${-s * 0.15} ${s * 0.15} ${-s * 0.15} H 0 V ${s / 2 - 3 + s * 0 } H ${-s / 2 + s * 0.15} q ${-s * 0.15} 0 ${-s * 0.15} ${-s * 0.15} Z`} fill="none" />
          <rect x={-s / 2 + 3} y={-s / 2 + 3} width={s / 2 - 3} height={s - 6} fill={split[0] ?? "rgba(12,194,129,0.3)"} fillOpacity={split[0] ? 0.3 : 1} />
          <rect x={0} y={-s / 2 + 3} width={s / 2 - 3} height={s - 6} fill={split[1] ?? "rgba(123,97,255,0.3)"} fillOpacity={split[1] ? 0.3 : 1} />
        </>
      )}
      {(kind === 'fix' || kind === 'split' || kind === 'red') && ch && (
        <text y={s * 0.05} textAnchor="middle" dominantBaseline="central" fontSize={s * 0.62} fontWeight={900} fill={kind === 'red' ? C.red : C.ink}>{ch}</text>
      )}
      {kind === 'free' && <text y={s * 0.04} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, s * 0.4)} fontWeight={900} fill={C.muted}>{free}</text>}
    </g>
  );
};

/** Spot numbers 1..n under the strip. */
export const Nums: React.FC<{ n?: number; y: number; t: number; t1?: number }> = ({ n = 7, y, t, t1 }) => {
  const f = useCurrentFrame();
  const o = win(f, t, t1);
  return <g opacity={o}>{range(n).map((i) => <text key={i} x={cxN(i + 1, n)} y={y + 168} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i + 1}</text>)}</g>;
};

/** Bracket over (up) or under (down) tiles a..b. */
export const Bracket: React.FC<{ a: number; b: number; y: number; up: boolean; col: string; t: number; t1?: number; n?: number }> = ({ a, b, y, up, col, t, t1, n = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, t, t1);
  if (o <= 0) return null;
  const yy = up ? y - 24 : y + 196;
  const d = up ? 16 : -16;
  return <path d={`M ${left(a, n)} ${yy + d} V ${yy} H ${right(b, n)} V ${yy + d}`} stroke={col} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={o} />;
};

/** The key frame: 3 tiles wide, resting only on start spots. `sched` = [frame, start][] (steps in 6 frames). */
export const KeyFrame: React.FC<{ y: number; sched: [number, number][]; t1?: number; col?: string; n?: number }> = ({ y, sched, t1, col = C.primary, n = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, sched[0][0], t1);
  if (o <= 0) return null;
  let k = sched[0][1];
  let prev = k;
  let t = sched[0][0];
  for (const [ft, kk] of sched) if (f >= ft) { prev = k; k = kk; t = ft; }
  const p = ease(f, t, 6);
  const xk = left(prev, n) + (left(k, n) - left(prev, n)) * p;
  return <rect x={xk - 10} y={y - 14} width={392 + 20} height={140} rx={26} fill={`${col}22`} stroke={col} strokeWidth={8} opacity={o} />;
};
export const keyAt = (f: number, sched: [number, number][]) => sched.reduce((k, [t, kk]) => (f >= t ? kk : k), sched[0][1]);

/** Strip of tiles for a list of keys (start spots). Letters come from the keys; free tiles are dashed ×3 when `free`. */
export const KeysStrip: React.FC<{ keys: number[]; y: number; t: number; t1?: number; free?: boolean; n?: number; word?: string; free_label?: string; brackets?: boolean }> = ({ keys, y, t, t1, free, n = 7, word = 'ABA', free_label = '×3', brackets = true }) => {
  const cover = range(n).map((i) => {
    let ch: string | undefined;
    let cnt = 0;
    keys.forEach((k) => { if (i + 1 >= k && i + 1 < k + word.length) { ch = word[i + 1 - k]; cnt += 1; } });
    return { ch, cnt };
  });
  return (
    <>
      {cover.map((c, i) => (
        <Tile key={i} cx={cxN(i + 1, n)} y={y} ch={c.ch} kind={c.cnt > 1 ? 'split' : c.ch ? 'fix' : free ? 'free' : 'blank'} col={KEYCOL[keys.findIndex((k) => i + 1 >= k && i + 1 < k + word.length)]} split={keys.map((k, j) => (i + 1 >= k && i + 1 < k + word.length ? KEYCOL[j] : '')).filter(Boolean)} t={t} t1={t1} free={free_label} />
      ))}
      {brackets && keys.map((k, j) => <Bracket key={j} a={k} b={k + word.length - 1} y={y} up={j % 2 === 0} col={KEYCOL[j]} t={t + 4} t1={t1} n={n} />)}
    </>
  );
};

export const CHOICES = ['343', '369', '370', '405', '1817'];
/** The five choices; show(i) = frame i fades in, mark(i) = frame its border turns red (trap) / green (answer). */
export const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; show: (i: number) => number; light?: (i: number) => number }> = ({ x, y, w = 1720, size = 60, show, light = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.05 * lit})`, background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; t: [number, number, number, number] }> = ({ x, y, w, size = 52, t }) => {
  const f = useCurrentFrame();
  const M: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
    const p = ease(f, on, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t[0]) }}>
      How many strings of <M on={t[1]}>7 letters</M>, each <M on={t[2]}>A, B or C</M>, contain <M on={t[3]}>ABA as three consecutive letters</M> somewhere?
    </div>
  );
};

/** The door with a keypad and a 7-slot display. `lit` = frames at which buttons A, B, A light (in order); `open` = frame the lock turns green. */
export const Door: React.FC<{ lit?: number[]; open?: number; typed?: [number, number]; q?: number; scale?: number; ox?: number; oy?: number }> = ({ lit = [NEVER, NEVER, NEVER], open = NEVER, typed, q = NEVER, scale = 1, ox = 0, oy = 0 }) => {
  const f = useCurrentFrame();
  const g = ease(f, open, 14);
  const slotCh = ['A', 'B', 'A'];
  return (
    <g transform={`translate(${ox} ${oy}) scale(${scale})`}>
      <rect x={110} y={110} width={400} height={660} rx={26} fill={g > 0.5 ? 'rgba(12,194,129,0.18)' : '#ece8ff'} stroke={g > 0.5 ? C.primary : C.violet} strokeWidth={8} />
      <rect x={160} y={170} width={300} height={250} rx={16} fill="#fff" opacity={0.7} />
      <circle cx={440} cy={470} r={22} fill={C.muted} />
      <circle cx={300} cy={600} r={60 + 22 * g} fill={C.primary} opacity={0.18 * g} />
      <circle cx={300} cy={600} r={42} fill={g > 0.5 ? C.primary : C.muted} />
      <rect x={284} y={590} width={32} height={26} rx={5} fill="#fff" />
      <path d={g > 0.5 ? 'M 288 590 v -16 a 12 12 0 0 1 24 0 v 4' : 'M 288 590 v -16 a 12 12 0 0 1 24 0 v 16'} stroke="#fff" strokeWidth={6} fill="none" />
      <rect x={600} y={130} width={640} height={250} rx={28} fill={C.card} stroke={C.line} strokeWidth={4} />
      {range(3).map((i) => {
        const l = Math.max(...[[0, 2], [1], []][i].map((j) => win(f, lit[j], lit[j] + 10)), 0);
        return (
          <g key={i}>
            <rect x={640 + i * 192} y={160} width={160} height={190} rx={28} fill={l > 0.3 ? C.primary : '#fff'} stroke={l > 0.3 ? C.primary : C.violet} strokeWidth={6} />
            <text x={720 + i * 192} y={262} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={900} fill={l > 0.3 ? '#fff' : C.violet}>{'ABC'[i]}</text>
          </g>
        );
      })}
      {range(7).map((i) => {
        const ty = typed && i < 3 && f >= typed[0] + i * typed[1] ? slotCh[i] : null;
        const qq = ease(f, q + i * 3, 8);
        return (
          <g key={i}>
            <rect x={600 + i * 92} y={440} width={80} height={96} rx={14} fill="#fff" stroke={ty ? C.primary : C.line} strokeWidth={5} />
            {ty && f < q && <text x={640 + i * 92} y={490} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={C.ink}>{ty}</text>}
            {qq > 0 && <text x={640 + i * 92} y={490} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={C.violet} opacity={qq}>?</text>}
          </g>
        );
      })}
    </g>
  );
};
