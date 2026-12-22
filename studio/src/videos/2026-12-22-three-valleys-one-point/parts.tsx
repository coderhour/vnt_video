import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-three-valleys-one-point';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const GREEN = '#0cc281'; // houses, x pin
export const PURPLE = '#7b61ff'; // halves, x + y pin
export const GOLD = '#f5b800';
export const GOLD_D = '#b87d00';
export const RED = C.red;
export const OK = C.green;

// shared number line: 0..21 at 82 px per unit
export const X0 = 100;
export const U = 82;
export const px = (v: number) => X0 + v * U;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- text bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: center ? 0 : undefined, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, flexShrink: 0 }}>{children}</div>
    </div>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', boxSizing: 'border-box' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; pad?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end, color, pad = '12px 30px', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: pad, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Round-cornered answer badge "B 336" with the chime. */
export const Badge: React.FC<{ x: number; y: number; start: number; letter?: string; value: string }> = ({ x, y, start, letter = 'B', value }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '6px 38px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <span style={{ fontSize: 64, opacity: 0.85, marginRight: 22 }}>{letter}</span>
          {value}
        </div>
      )}
    </>
  );
};

/** Highlighted phrase. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>{children}</span>
  );
};

// ---------------------------------------------------------------- the F formula
const termStyle = (f: number, on: number, kind: 'solid' | 'outline' | 'purple') => {
  const p = ease(f, on, 10);
  const col = kind === 'purple' ? PURPLE : GREEN;
  return {
    color: p > 0.5 ? (kind === 'solid' ? '#0a8f60' : col) : C.ink,
    style: {
      border: `5px solid ${p > 0 ? col : 'transparent'}`,
      background: p > 0 ? (kind === 'outline' ? '#fff' : `${col}26`) : 'transparent',
      borderRadius: 16,
      padding: '0 12px',
      display: 'inline-flex',
      alignItems: 'center',
      transform: `scale(${1 + 0.05 * Math.sin(Math.min(1, p) * Math.PI)})`,
    } as React.CSSProperties,
  };
};

/** F(x, y) = Σ ( |x−k| + |y−k| + |x+y−k| ) with each term able to light up in its pin colour. */
export const FFormula: React.FC<{ x: number; y: number; size?: number; K?: number; hl?: [number, number, number]; kHl?: number }> = ({ x, y, size = 60, K = 20, hl = [NEVER, NEVER, NEVER], kHl }) => {
  const f = useCurrentFrame();
  const a = termStyle(f, hl[0], 'solid');
  const b = termStyle(f, hl[1], 'outline');
  const c = termStyle(f, hl[2], 'purple');
  const kp = kHl === undefined ? 0 : ease(f, kHl, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', gap: 6 }}>
      <Tex tex={`F(x,y)=\\sum_{k=1}^{${kp > 0.5 ? `{\\color{#ef4343}${K}}` : K}}\\Big(`} size={size} />
      <span style={a.style}><Tex tex={String.raw`|x-k|`} size={size} color={a.color} /></span>
      <Tex tex="+" size={size} />
      <span style={b.style}><Tex tex={String.raw`|y-k|`} size={size} color={b.color} /></span>
      <Tex tex="+" size={size} />
      <span style={c.style}><Tex tex={String.raw`|x+y-k|`} size={size} color={c.color} /></span>
      <Tex tex={String.raw`\Big)`} size={size} />
    </div>
  );
};

// ---------------------------------------------------------------- choices
export const CHOICES = ['330', '336', '338', '342', '390'];
export const ChoiceChips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number }> = ({ x, y, start, size = 52, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

export const range2 = range;
