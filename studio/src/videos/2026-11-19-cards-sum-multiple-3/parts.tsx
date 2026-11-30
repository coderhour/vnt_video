import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { VT } from './timing';

export const SLUG = '2026-11-19-cards-sum-multiple-3';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const AMB = C.amber;
export const GCOL = [GRN, VIO, AMB]; // card colour by remainder after dividing by 3
export const gc = (n: number) => GCOL[n % 3];

// ---------- timing from the WAV (voiced segments), see mktiming.py ----------
/** Frame (relative to the scene) where `phrase` is spoken in line i; no phrase = line start (after the lead-in silence). */
export const cue = (scene: Scene, i: number, phrase?: string, lead = 0): number => {
  const l = scene.lines[i];
  const clean = l.text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const idx = phrase === undefined ? 0 : clean.indexOf(phrase);
  if (idx < 0) throw new Error(`cue: "${phrase}" not in line ${i} of ${scene.id}`);
  const segs = VT[scene.id]?.[i] ?? [[3, Math.max(8, l.frames - 8)]];
  const total = segs.reduce((a, s) => a + (s[1] - s[0]), 0);
  let rem = (idx / clean.length) * total;
  for (const s of segs) {
    const d = s[1] - s[0];
    if (rem <= d) return l.from + Math.round(s[0] + rem) + lead;
    rem -= d;
  }
  return l.from + Math.round(segs[segs.length - 1][1]) + lead;
};
/** Frame (relative to the scene) where the last voiced sound of line i ends. */
export const lineEnd = (scene: Scene, i: number): number => {
  const l = scene.lines[i];
  const segs = VT[scene.id]?.[i];
  return l.from + Math.round(segs ? segs[segs.length - 1][1] : l.frames - 8);
};

// ---------- basic pieces ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (1 - ease(f, b, 10));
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
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** One KaTeX piece at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export type EqPart = { t: string; at: number; color?: string };
/** A formula that appears piece by piece, each piece on its own word. Every layer is laid out identically (phantoms keep the
 * other pieces' room), so pieces never shift. Put the spacing inside the pieces (`\;=\;`). */
export const Eqs: React.FC<{ x: number; y: number; parts: EqPart[]; end?: number; size?: number; center?: boolean }> = ({ x, y, parts, end, size = 64, center }) => {
  const f = useCurrentFrame();
  const eo = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (eo < 0.002) return null;
  const first = Math.min(...parts.map((p) => p.at));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: eo, transform: `translate(${center ? '-50%' : '0'}, 0)` }}>
      {/* invisible full-size layer holds the row's width and height */}
      <div style={{ visibility: 'hidden' }}>
        <Tex tex={parts.map((p) => `{${p.t}}`).join('')} size={size} />
      </div>
      {parts.map((p, i) => {
        const o = ease(f, p.at, 12);
        if (o < 0.002) return null;
        const tex = parts.map((q, j) => (j === i ? `{${q.t}}` : `\\phantom{${q.t}}`)).join('');
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <Tex tex={tex} size={size} color={p.color ?? C.ink} />
          </div>
        );
      })}
      <div style={{ display: 'none' }}>{first}</div>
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

export const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ---------- number cards ----------
export const CW = 110;
export const CHT = 150;
export type PCProps = {
  n?: number;
  x: number;
  y: number;
  s?: number;
  color?: string | null; // group fill; null/undefined = neutral white card
  back?: boolean; // face-down
  ghost?: boolean; // dashed empty slot
  ring?: string;
  ringW?: number;
  o?: number;
  dim?: number; // 0..1 greyed out
  tag?: string;
};
export const PCard: React.FC<PCProps> = ({ n, x, y, s = 1, color, back, ghost, ring, ringW = 8, o = 1, dim = 0, tag }) => {
  const w = CW * s;
  const h = CHT * s;
  if (o < 0.01) return null;
  const filled = !!color && !back && !ghost;
  const bg = ghost ? 'transparent' : back ? '#5b6477' : filled ? color! : C.card;
  const fg = back || filled ? '#fff' : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16 * s, background: bg, border: ghost ? `${4 * s}px dashed ${C.line}` : `${Math.max(3, 5 * s)}px solid ${filled ? 'rgba(0,0,0,0.18)' : back ? '#3d4556' : C.ink}`, boxShadow: ghost ? undefined : '0 6px 14px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (1 - 0.65 * dim), color: fg, fontSize: 78 * s, fontWeight: 900, outline: ring ? `${ringW}px solid ${ring}` : undefined, outlineOffset: 4, zIndex: ring ? 2 : 1 }}>
      {ghost ? '' : back ? '?' : n}
      {tag && <div style={{ position: 'absolute', top: h + 8, left: 0, width: w, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.ink }}>{tag}</div>}
    </div>
  );
};

/** Linear move from a to b over dur frames starting at `start`, eased. */
export const mv = (f: number, start: number, dur: number, a: number, b: number) => a + (b - a) * ease(f, start, dur);

/** Round remainder chip. */
export const Chip: React.FC<{ r: number; x: number; y: number; size?: number; start: number; end?: number }> = ({ r, x, y, size = 90, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: GCOL[r], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>{r}</div>
  );
};

/** Answer choices: A..E with KaTeX. `glow` index turns green at `glowAt`; `only` shows just that chip. */
export const Choices: React.FC<{ x: number; y: number; texs: string[]; size?: number; start?: number; glow?: number; glowAt?: number; pulse?: (i: number) => number }> = ({ x, y, texs, size = 56, start = 4, glow, glowAt = 1e9, pulse }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o }}>
      {texs.map((t, i) => {
        const g = glow === i ? ease(f, glowAt, 12) : 0;
        const p = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 6, 14)) : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: g > 0.5 ? 'rgba(33,196,93,0.16)' : C.card, borderRadius: 18, padding: '10px 24px', border: `5px solid ${g > 0.5 ? OK : 'transparent'}`, boxShadow: g > 0 ? `0 0 ${30 * g}px rgba(33,196,93,${0.55 * g})` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * p + 0.04 * g})` }}>
            <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};
export const CHOICE_TEX = ['\\dfrac{1}{28}', '\\dfrac{9}{28}', '\\dfrac{1}{3}', '\\dfrac{5}{14}', '\\dfrac{3}{7}'];

/** A labelled box that holds a group of set patterns. */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; label: string; size?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color = VIO, label, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${color}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{label}</div>
      {children}
    </div>
  );
};

export const VOICE_FADE = fadeUp;
