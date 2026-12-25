import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-term-minus-position';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const BL = C.blue; // position
export const AM = C.amber; // gap
export const VI = C.violet; // the fraction part
export const RD = C.red; // traps
export const GR = C.green; // answer
export const INK = C.ink;
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
export const mx = (w: string, n: string, d: string) => `${w}\\dfrac{${n}}{${d}}`;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);

/** Opacity: fades in at a, out at b. */
export const vis = (f: number, a: number, b = 1e9) => ease(f, a, 10) * (1 - ease(f, b, 10));

/** Maths at (x, y) = top-left (or top-centre). */
export const X: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; a: number; b?: number; center?: boolean }> = ({ x, y, tex, size = 64, color, a, b = 1e9, center }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 14)) * 22}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain words / mixed content at (x, y). */
export const W: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, a, b = 1e9, size = 48, color = INK, weight = 800, center, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 14)) * 22}px)`, ...style }}>
      {children}
    </div>
  );
};

export const PillW: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color, size = 44, children }) => (
  <W x={x} y={y} a={a} b={b} size={size} weight={900} color="#fff" style={{ background: color, borderRadius: 999, padding: '4px 26px' }}>{children}</W>
);

/** White card with soft shadow, fades in at a. */
export const Card: React.FC<{ x: number; y: number; w: number; h: number; a?: number; b?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, a = 0, b, border, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** One-shot sound at frame `a`. */
export const Sfx: React.FC<{ src: string; a: number; volume?: number }> = ({ src, a, volume = 0.3 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none"><Audio src={src} volume={volume} /></Sequence>
);

/** A term tile: label x_k above, value below. */
export const Tile: React.FC<{ cx: number; cy: number; w?: number; h?: number; label?: string; tex?: string; a: number; size?: number; color?: string; border?: string }> = ({ cx, cy, w = 250, h = 120, label, tex, a, size = 64, color = INK, border }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const txt = tex?.replace(/\\dfrac12/g, '½');
  const plain = txt !== undefined && /^[0-9½]+$/.test(txt);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: tex ? C.card : '#eef0f6', border: `4px solid ${border ?? (tex ? C.line : '#e3e6ee')}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', boxShadow: tex ? '0 4px 14px rgba(30,40,80,0.08)' : undefined }}>
      {label && <div style={{ position: 'absolute', left: 14, top: 4 }}><Tex tex={label} size={36} color={C.muted} /></div>}
      {tex && <div style={{ opacity: p, transform: `scale(${0.7 + 0.3 * p})`, marginTop: label ? 16 : 0, ...(plain ? { fontSize: size, fontWeight: 700, color, lineHeight: 1 } : {}) }}>{plain ? txt : <Tex tex={tex} size={size} color={color} />}</div>}
      {!tex && <div style={{ fontSize: 56, fontWeight: 900, color: '#c5cad6' }}>?</div>}
    </div>
  );
};

export const MC = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' };
export const CH = ['435', '445', '450', '460', '465'];

/** The five choices in a row; start(i) = pop frame. All look the same. */
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 58, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 44, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Equal-width cycle of three nodes (1 at top, clockwise). */
export const Loop: React.FC<{ cx: number; cy: number; r?: number; vals: string[]; a: number; arrows: number[]; lit?: number[]; nodeR?: number; size?: number; op?: number }> = ({ cx, cy, r = 230, vals, a, arrows, lit = [0, 1, 2], nodeR = 72, size = 64, op = 1 }) => {
  const f = useCurrentFrame();
  const angs = [-90, 30, 150];
  const P = (deg: number): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const dd = ((nodeR + 12) / r) * (180 / Math.PI);
  return (
    <div style={{ opacity: op }}>
      <Svg>
        {angs.map((g, i) => {
          const s = P(g + dd);
          const e = P(g + 120 - dd);
          const p = ease(f, arrows[i], 16);
          if (p <= 0) return null;
          const ph = ((g + 120 - dd) * Math.PI) / 180;
          const t: [number, number] = [-Math.sin(ph), Math.cos(ph)];
          const n: [number, number] = [Math.cos(ph), Math.sin(ph)];
          const hd = (k: number) => `${e[0] - t[0] * 30 + n[0] * k},${e[1] - t[1] * 30 + n[1] * k}`;
          return (
            <g key={i} opacity={Math.min(1, p * 2)}>
              <path d={`M${s[0]} ${s[1]} A${r} ${r} 0 0 1 ${e[0]} ${e[1]}`} fill="none" stroke={AM} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.9 && <polygon points={`${e[0]},${e[1]} ${hd(16)} ${hd(-16)}`} fill={AM} />}
            </g>
          );
        })}
      </Svg>
      {angs.map((g, i) => {
        const [x, y] = P(g);
        const p = ease(f, a + i * 5, 12);
        const on = lit.includes(i);
        return (
          <div key={i} style={{ position: 'absolute', left: x - nodeR, top: y - nodeR, width: nodeR * 2, height: nodeR * 2, borderRadius: '50%', background: on ? C.card : '#eef0f6', border: `7px solid ${on ? AM : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
            <Tex tex={vals[i]} size={size} color={on ? INK : C.muted} />
          </div>
        );
      })}
    </div>
  );
};

export const dots = (n: number) => range(n);
