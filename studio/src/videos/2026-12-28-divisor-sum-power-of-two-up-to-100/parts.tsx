import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import type { Scene } from '../../lib/Explainer';
import WORDS from './words.json';

export const SLUG = '2026-12-28-divisor-sum-power-of-two-up-to-100';

// ---------------------------------------------------------------- spoken-word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame where `phrase` is spoken in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
  const ws = WS(s, i), t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of the spoken words, in order (other words in between are skipped). */
export const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Just after the last spoken word of line i (chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** One row of KaTeX parts on a baseline, each fading in at its own frame (a total shows only when said). */
export const Seq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; align?: 'left' | 'center'; end?: number; gap?: number }> = ({ x, y, parts, size = 64, color = C.ink, align = 'left', end, gap = 18 }) => {
  const f = useCurrentFrame();
  const o0 = win(f, parts[0][1], end);
  if (o0 <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: align === 'center' ? 'translateX(-50%)' : undefined, display: 'flex', gap, whiteSpace: 'nowrap', alignItems: 'baseline' }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={{ opacity: win(f, s, end), transform: `translateY(${(1 - win(f, s, end)) * 12}px)` }}><Tex tex={t.replace(/^\\times /, '\\times\\;')} size={size} color={color} /></div>
      ))}
    </div>
  );
};

export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const P3 = '#0cc281', P7 = '#7b61ff', P31 = '#f59e0b', BAD = '#ef4343', OK = '#21c45d';
export const PC: Record<number, string> = { 3: P3, 7: P7, 31: P31, 127: '#2f80ed' };
/** KaTeX colour wrapper */
export const col = (c: string, t: string) => `{\\color{${c}}${t}}`;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1200, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; dashed?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, dashed, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const c = ok ? OK : BAD;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Prime tile 150x150 with prime 72 px and (optional) bracket sum under it. */
export const Tile: React.FC<{ x: number; y: number; p: number; start: number; end?: number; sum?: string; sumAt?: number; size?: number }> = ({ x, y, p, start, end, sum, sumAt = start, size = 150 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = PC[p];
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ width: size, height: size, borderRadius: 28, background: c, color: '#fff', fontSize: size * 0.48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(30,40,80,0.14)' }}>{p}</div>
      {sum && <div style={{ marginTop: 10, width: 400, marginLeft: (size - 400) / 2, opacity: ease(f, sumAt, 10), textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex={sum} size={56} color={c} /></div>}
    </div>
  );
};

// ---------------------------------------------------------------- the knockout draw
/** 16 round spots joined into 8, 4, 2, 1. `filled(i)` for spots; s = scale, (ox, oy) = where spot 0 of round 0 goes. */
export const Draw16: React.FC<{ ox: number; oy: number; s: number; filled: (i: number) => boolean; start: number; end?: number }> = ({ ox, oy, s, filled, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const X = [300, 520, 740, 960, 1180];
  const Y = (r: number, i: number) => 120 + 44 * i * 2 ** r + (44 * (2 ** r - 1)) / 2;
  const tx = (x: number) => ox + (x - 300) * s, ty = (y: number) => oy + (y - 120) * s;
  const lines: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) {
    const n = 16 >> r;
    for (let i = 0; i < n; i += 2) {
      const ya = ty(Y(r, i)), yb = ty(Y(r, i + 1)), xa = tx(X[r]), xb = tx(X[r + 1]), m = (xa + xb) / 2, yp = (ya + yb) / 2;
      lines.push(<path key={`${r}-${i}`} d={`M ${xa} ${ya} H ${m} V ${yp} H ${xb} M ${xa} ${yb} H ${m} V ${yp}`} fill="none" stroke={C.line} strokeWidth={5 * s + 1} />);
    }
  }
  return (
    <Svg>
      <g opacity={o}>
        {lines}
        {range(16).map((i) => {
          const on = filled(i);
          return <circle key={i} cx={tx(300)} cy={ty(Y(0, i))} r={16 * s + 1} fill={on ? P3 : '#fff'} stroke={on ? P3 : C.muted} strokeWidth={3} strokeDasharray={on ? undefined : '8 6'} />;
        })}
        {[1, 2, 3, 4].flatMap((r) => range(16 >> r).map((i) => <circle key={`${r}-${i}`} cx={tx(X[r])} cy={ty(Y(r, i))} r={12 * s + 2} fill="#fff" stroke={C.muted} strokeWidth={3} strokeDasharray="7 5" />))}
      </g>
    </Svg>
  );
};

export const QTEXT = (m?: [number, number, number]) => (
  <>
    For how many positive integers <Mark on={m ? m[0] : NEVER}><i>n</i> ≤ 100</Mark> is the <Mark on={m ? m[1] : NEVER}>sum of the positive divisors</Mark> of <i>n</i>{' '}
    <Mark on={m ? m[2] : NEVER}>a power of 2 greater than 1</Mark>?
  </>
);
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 54, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
export const CH = ['2', '3', '4', '5', '6'];
