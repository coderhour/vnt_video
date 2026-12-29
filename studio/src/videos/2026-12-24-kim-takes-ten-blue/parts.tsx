import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-kim-takes-ten-blue';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const RED = '#ef4343';
export const BLU = '#3b82f6';
export const GRE = '#21c45d';

const look = (key: string) => {
  const v = (WORDS as unknown as Record<string, unknown>)[key];
  if (!v) throw new Error(`no words for ${key}`);
  return v;
};
/** Scene-relative frame of the first spoken `phrase` in line i, at or after the phrase `after` (words.json; hyphenated words stay whole). */
export const wf = (s: Scene, i: number, phrase: string, after?: string): number => {
  const ws = look(`${s.id}:${i}`) as [string, number][];
  const find = (p: string, from: number) => {
    const toks = p.split(' ');
    for (let k = from; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return k;
    throw new Error(`phrase "${p}" not in line ${i} of ${s.id}`);
  };
  return s.lines[i].from + ws[find(phrase, after ? find(after, 0) + after.split(' ').length : 0)][1];
};
/** Scene-relative start of the n-th spoken segment of line i; the line must have exactly `count` segments. */
export const seg = (s: Scene, i: number, n: number, count: number): number => {
  const g = look(`${s.id}:${i}:segs`) as [number, number][];
  if (g.length !== count) throw new Error(`${s.id}:${i} has ${g.length} segments, not ${count}`);
  return s.lines[i].from + g[n][0];
};
/** Scene-relative end of the speech in line i (answer chimes). */
export const lineEnd = (s: Scene, i: number): number => {
  const g = look(`${s.id}:${i}:segs`) as [number, number][];
  return s.lines[i].from + g[g.length - 1][1];
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One linear equation revealed piece by piece, each piece on the word (layout never shifts). */
export const EqSeq: React.FC<{ x: number; y: number; size?: number; end?: number; segs: { tex: string; a: number; color?: string }[] }> = ({ x, y, size = 56, end, segs }) => {
  const f = useCurrentFrame();
  const e = end === undefined ? 1 : 1 - ease(f, end, 10);
  const o0 = ease(f, segs[0].a, 12);
  if (o0 * e < 0.005) return null;
  const all = segs.map((g) => g.tex).join('');
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: e, transform: `translateY(${(1 - o0) * 16}px)` }}>
      <div style={{ visibility: 'hidden' }}><Tex tex={all} size={size} /></div>
      {segs.map((g, k) => {
        const pre = segs.slice(0, k).map((q) => q.tex).join('');
        const post = segs.slice(k + 1).map((q) => q.tex).join('');
        const p = ease(f, g.a, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.92 + 0.08 * p})`, transformOrigin: 'left center' }}>
            <Tex tex={`${pre ? `\\phantom{${pre}}` : ''}${g.tex}${post ? `\\phantom{${post}}` : ''}`} size={size} color={g.color ?? C.ink} />
          </div>
        );
      })}
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Answer reveal badge. The chime is separate (end of the line). */
export const Badge: React.FC<{ x: number; y: number; start: number; end?: number; text: string; w?: number; h?: number; size?: number }> = ({ x, y, start, end, text, w = 520, h = 130, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; items: (string | number)[]; start: (i: number) => number; pulse?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, start, pulse, size = 48, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(123,97,255,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            <span style={{ color: C.muted, fontSize: size, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Red pill for a wrong choice on the trap cards; the value appears at `vstart` (its word), then a ✗ beside it. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: string; start: number; vstart: number; end?: number }> = ({ x, y, letter, value, start, vstart, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ background: ERR, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: 0.8, marginRight: 18 }}>{letter}</span>
        <span style={{ opacity: ease(f, vstart, 6) }}>{value}</span>
      </div>
      <MarkIcon ok={false} size={64} start={vstart + 12} />
    </div>
  );
};
