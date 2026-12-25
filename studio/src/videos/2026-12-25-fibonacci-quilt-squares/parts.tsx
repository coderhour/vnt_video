import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-fibonacci-quilt-squares';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const INK = C.ink;
export const VIO = C.violet; // places
export const LAND = C.primary; // land on it
export const HOP = '#f59e0b'; // hop over it
export const RED = C.red;
export const OK = C.green;
export const GREY = '#9aa1b2';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

export const tv = (s: string | number) => T`{\color{#7b61ff}${s}}`;
export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;
/** F with a purple place subscript. */
export const Fp = (p: string | number) => T`F_{${tv(p)}}`;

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
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 56, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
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
    <div style={{ position: 'absolute', left: x - 170, top: y - 90, width: 340, height: 180, borderRadius: 50, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
export const SvgFull: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------------------------------------------------------------- Fibonacci list
export type Item = { p: number | string; v: string; start: number; end?: number; hl?: [number, string?]; color?: string; dim?: [number, number?]; blank?: boolean; red?: boolean };
export const PITCH = 116;
/** Value tiles (dark text, square) with round purple place tags above. `at` x = left of first tile. */
export const Strip: React.FC<{ x: number; y: number; items: Item[]; tile?: number }> = ({ x, y, items, tile = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const o = win(f, it.start, it.end);
        if (o <= 0) return null;
        const hl = it.hl ? ease(f, it.hl[0], 8) : 0;
        const hc = it.hl?.[1] ?? OK;
        const dim = it.dim ? 1 - 0.7 * ease(f, it.dim[0], 10) * (it.dim[1] === undefined ? 1 : 1 - ease(f, it.dim[1], 10)) : 1;
        const cx = x + i * PITCH;
        const s = 1 + 0.08 * Math.sin(hl * Math.PI);
        return (
          <div key={i} style={{ position: 'absolute', left: cx, top: y, width: tile, opacity: o * dim, transform: `translateY(${(1 - o) * 12}px)` }}>
            <div style={{ margin: '0 auto 8px', width: 62, height: 62, borderRadius: '50%', background: VIO, color: '#fff', fontSize: String(it.p).length > 2 ? 28 : 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.p}</div>
            <div style={{ height: tile, boxSizing: 'border-box', borderRadius: 18, background: it.blank ? 'transparent' : '#fff', border: `${5 + 3 * hl}px ${it.blank ? 'dashed' : 'solid'} ${hl > 0.1 ? hc : it.red ? RED : it.blank ? C.line : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: it.v.length > 2 ? 44 : 58, fontWeight: 900, color: it.color ?? (it.red ? RED : INK), transform: `scale(${s})`, boxShadow: hl > 0.1 ? `0 0 ${30 * hl}px ${hc}` : '0 4px 12px rgba(30,40,80,0.07)' }}>{it.v}</div>
          </div>
        );
      })}
    </>
  );
};
export const cxOf = (x: number, i: number, tile = 100) => x + i * PITCH + tile / 2;

/** A round tag with a letter (d). */
export const DTag: React.FC<{ x: number; y: number; start: number; end?: number; t?: string; color?: string }> = ({ x, y, start, end, t = 'd', color = HOP }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{t}</div>;
};

export const Opaque: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};
export { fadeUp };
