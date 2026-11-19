import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-strip-folded-thrice';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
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

/** Answer reveal badge (rounded, wider than lib Answer so "D: 240" fits). Chime is separate (end of the line). */
export const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 215, top: y - 100, width: 430, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ---------- misc ----------
export const ChoiceRow: React.FC<{ x: number; y: number; items: (string | number)[]; letters?: boolean; start: (i: number) => number; pulse?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, letters = true, start, pulse, size = 44, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            {letters && <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>}
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A pill showing a choice (like "A 144") for the trap cards. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: number; start: number; end?: number; size?: number }> = ({ x, y, letter, value, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: size * 0.75, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

export { range };

// ---------- cues: frame (scene-relative) where a phrase of a line is spoken, from the WAV's voiced intervals ----------
import type { Scene } from '../../lib/Explainer';
import { VOICED } from './cues';
export const cue = (scene: Scene, i: number, phrase: string, off = 0, after?: string) => {
  const l = scene.lines[i];
  const clean = l.text.replace(/\s*<[^>]+>\s*/g, ' ').trim();
  const from = after ? Math.max(0, clean.toLowerCase().indexOf(after.toLowerCase())) : 0;
  const idx = Math.max(0, clean.toLowerCase().indexOf(phrase.toLowerCase(), from));
  return cueChar(scene, i, idx, off, clean.length);
};
export const cueChar = (scene: Scene, i: number, idx: number, off = 0, len?: number) => {
  const l = scene.lines[i];
  const clean = l.text.replace(/\s*<[^>]+>\s*/g, ' ').trim();
  const segs = VOICED[`${scene.id}:${i}`] ?? [[0, l.frames / 30]];
  const total = segs.reduce((a, [s, e]) => a + (e - s), 0);
  let left = (idx / (len ?? clean.length)) * total;
  let t = segs[0][0];
  for (const [s, e] of segs) {
    t = s + Math.min(left, e - s);
    if (left <= e - s) break;
    left -= e - s;
  }
  return l.from + Math.round(t * 30) + off;
};
/** Frame (scene-relative) where line i's last voiced segment starts / ends. */
export const lastStart = (scene: Scene, i: number, k = -1) => scene.lines[i].from + Math.round((VOICED[`${scene.id}:${i}`] ?? [[0, 0]]).slice(k)[0][0] * 30);
export const lastEnd = (scene: Scene, i: number) => scene.lines[i].from + Math.round((VOICED[`${scene.id}:${i}`] ?? [[0, scene.lines[i].frames / 30]]).slice(-1)[0][1] * 30);
