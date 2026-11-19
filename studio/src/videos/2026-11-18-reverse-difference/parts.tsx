import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-reverse-difference';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const DARKG = '#0aa56d';

/** Frame (in the scene) where `word` is spoken, estimated from its position in the line's text. `last` = last occurrence. */
export const W = (scene: Scene, i: number, word: string, last = false) => {
  const t = scene.lines[i].text;
  const k = last ? t.lastIndexOf(word) : t.indexOf(word);
  if (k < 0) throw new Error(`"${word}" not in line ${i} of ${scene.id}`);
  return at(scene, i, Math.min(0.97, Math.max(0, k / t.length)));
};

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Round answer badge (no sound: the chime is placed separately, at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** Line drawn through its children from `start`. */
export const Struck: React.FC<{ start?: number; color?: string; children: React.ReactNode }> = ({ start = 1e9, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 8, width: `calc(${p * 100}% + 20px)`, background: color, borderRadius: 4, opacity: p > 0 ? 1 : 0 }} />
    </div>
  );
};

/** Equation row (KaTeX), left-aligned at x (or centered). */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; strike?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center, strike }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Struck start={strike}>
        <Tex tex={tex} size={size} color={color} />
      </Struck>
    </div>
  );
};

// ---------- digit tiles ----------
// Roles a..e keep one colour everywhere (tiles, terms, place-value rows).
export const ROLE = [C.primary, C.violet, '#9aa3ad', '#a594ff', '#5fd6aa'];
export const LET = ['a', 'b', 'c', 'd', 'e'];
/** KaTeX coloured by role. */
export const tc = (role: number, s: string) => `\\textcolor{${ROLE[role]}}{${s}}`;
export const PV = ['10000', '1000', '100', '10', '1'];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * A row of n tiles. `labels[r]` is what role r's tile shows; `order[slot]` = role in that slot (default 0..n-1).
 * `flip` = [start, dur]: every tile slides to its mirrored slot (outer pair first, over/under the row, then the inner pair).
 * `dim(role, f)` = extra opacity (e.g. leading zeros).
 */
export const Tiles: React.FC<{
  xs: number[]; y: number; s: number; labels: string[]; order?: number[]; start?: number; stag?: number; end?: number;
  flip?: [number, number]; dim?: (role: number, f: number) => number; ring?: number[];
}> = ({ xs, y, s, labels, order, start = -1000, stag = 4, end, flip, dim, ring = [] }) => {
  const f = useCurrentFrame();
  const n = xs.length;
  const ord = order ?? labels.map((_, i) => i);
  const odd = n % 2 === 1;
  const amp = s * (odd ? 1.2 : 0.7);
  const p = flip ? ease(f, flip[0], flip[1]) : 0;
  const po = Math.min(1, p / 0.55);
  const pi = Math.max(0, Math.min(1, (p - 0.45) / 0.55));
  const ee = (v: number) => v * v * (3 - 2 * v);
  return (
    <>
      {labels.map((lab, r) => {
        const slot = ord.indexOf(r);
        const to = n - 1 - slot;
        const k = Math.min(slot, to);
        const pk = ee(k === 0 ? po : pi);
        const dir = slot < to ? -1 : 1;
        const x = lerp(xs[slot], xs[to], pk);
        const yy = y + (slot === to ? 0 : dir * amp * Math.sin(Math.PI * pk));
        const o = ease(f, start + slot * stag, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (dim ? dim(r, f) : 1);
        if (o < 0.003) return null;
        const isLetter = /^[a-e]$/.test(lab);
        return (
          <div key={r} style={{ position: 'absolute', left: x - s / 2, top: yy - s / 2, width: s, height: s, borderRadius: s * 0.2, background: ROLE[r], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900, opacity: o, boxShadow: '0 5px 14px rgba(30,40,80,0.14)', textShadow: '0 2px 0 rgba(0,0,0,0.12)', outline: ring.includes(slot) && ease(f, 0, 1) > 0 ? `6px solid ${C.ink}` : undefined, outlineOffset: 5 }}>
            {isLetter ? <Tex tex={lab} size={s * 0.7} color="#fff" /> : lab}
          </div>
        );
      })}
    </>
  );
};

/** Place-value labels under a tile row. */
export const PVRow: React.FC<{ xs: number[]; y: number; start: number; end?: number; size?: number; vals?: string[]; fade?: [number, number] }> = ({ xs, y, start, end, size = 44, vals = PV, fade }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (fade ? 1 - 0.75 * ease(f, fade[0], 6) * (1 - ease(f, fade[1], 8)) : 1);
  if (o < 0.003) return null;
  return (
    <>
      {xs.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 90, width: 180, top: y, textAlign: 'center', opacity: o }}>
          <Tex tex={vals[i]} size={size} color={C.muted} />
        </div>
      ))}
    </>
  );
};

/** The five answer choices as chips. `good` = frame C turns green; the others then dim. */
export const CHV = ['9', '11', '99', '101', '9999'];
export const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; good?: number; end?: number; read?: (i: number) => number }> = ({ x, y, start, size = 44, good, end, read }) => {
  const f = useCurrentFrame();
  const g = good === undefined ? 0 : ease(f, good, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center', opacity: end === undefined ? 1 : 1 - ease(f, end, 10) }}>
      {CHV.map((v, i) => {
        const isC = i === 2;
        const rd = read ? ease(f, read(i), 6) * (1 - ease(f, read(i) + 24, 10)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isC && g > 0.5 ? '#e3f7ea' : C.card, border: `5px solid ${isC && g > 0.5 ? C.green : rd > 0.2 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', opacity: (ease(f, start(i), 10) as number) * (isC ? 1 : 1 - 0.55 * g), transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${isC ? 1 + 0.12 * g : 1})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

export const clampv = clamp;
