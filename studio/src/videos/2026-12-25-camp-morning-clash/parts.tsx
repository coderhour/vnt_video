import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-camp-morning-clash';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary;
export const VIO = C.violet;
export const AMB = '#d98200';
export const AMBF = C.amber;
export const RED = C.red;
export const OK = C.green;
export const GREY = '#e3e6ee';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;

export const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** Check / cross mark (SVG, centred at x,y). */
export const Mk: React.FC<{ x: number; y: number; ok?: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 30 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = size * (0.5 + 0.5 * ease(f, start, 10));
  const c = ok ? OK : RED;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <circle r={s * 1.4} fill="#fff" fillOpacity={0.92} />
      {ok ? <path d={`M${-s * 0.8} 0 L${-s * 0.2} ${s * 0.65} L${s * 0.9} ${-s * 0.6}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        : <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={c} strokeWidth={9} strokeLinecap="round" />}
    </g>
  );
};

/** Strike line across a box (x,y top-left, w,h). */
export const Strike: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  const k = ease(f, start, 10);
  if (k <= 0) return null;
  return <line x1={x - 6} y1={y + h / 2} x2={x - 6 + (w + 12) * k} y2={y + h / 2} stroke={color} strokeWidth={9} strokeLinecap="round" />;
};

// ---------------------------------------------------------------- html overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** A KaTeX row; `box` outlines it. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})`, transformOrigin: '0 50%', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** Outline rectangle that fades in (and optionally out). */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start: number; end?: number; sw?: number }> = ({ x, y, w, h, color = VIO, start, end, sw = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke={color} strokeWidth={sw} opacity={o} />;
};

