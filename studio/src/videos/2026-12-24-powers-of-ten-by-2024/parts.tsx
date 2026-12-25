import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-powers-of-ten-by-2024';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OR = '#f59e0b'; // early remainders
export const TE = C.primary; // loop
export const VI = C.violet; // nines
export const RD = C.red; // traps
export const GR = C.green; // answer
export const BL = C.blue;
export const INK = C.ink;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const vis = (f: number, a: number, b = 1e9) => ease(f, a, 10) * (1 - ease(f, b, 10));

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

export const PillW: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, a, b, color, size = 44, center, children }) => (
  <W x={x} y={y} a={a} b={b} size={size} weight={900} color="#fff" center={center} style={{ background: color, borderRadius: 999, padding: '4px 26px' }}>{children}</W>
);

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

/** Centred box (tile) with maths or words; pops in at a, fades at b. */
export const Box: React.FC<{ cx: number; cy: number; w: number; h: number; a: number; b?: number; fill?: string; border?: string; color?: string; tex?: string; text?: string; size?: number; dashed?: boolean; glow?: number }> = ({ cx, cy, w, h, a, b = 1e9, fill = C.card, border = C.line, color = INK, tex, text, size = 56, dashed, glow }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.max(0, 1 - Math.abs(f - glow - 10) / 30);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * ease(f, a, 12) + 0.08 * g})`, boxShadow: g > 0 ? `0 0 0 ${10 * g}px rgba(123,97,255,${0.35 * g})` : '0 4px 14px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : text}
    </div>
  );
};

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

export const Sfx: React.FC<{ src: string; a: number; volume?: number }> = ({ src, a, volume = 0.3 }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none"><Audio src={src} volume={volume} /></Sequence>
);

export const CH = ['22', '23', '24', '44', '46'];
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

// ------------------------------------------------------------------ figure B: the trail
const TOP = [1000, 1904, 824, 144, 1440, 232, 296, 936, 1264, 496, 912];
const BOT = [1024, 120, 1200, 1880, 584, 1792, 1728, 1088, 760, 1528, 1112];
export const TR = [
  { n: 10, x: 100, y: 330 },
  { n: 100, x: 240, y: 330 },
  ...TOP.map((n, j) => ({ n, x: 420 + 134 * j, y: 330 })),
  ...BOT.map((n, j) => ({ n, x: 1760 - 134 * j, y: 600 })),
];
export type Mode = 'n' | 't' | 'o';
const STY = {
  n: { bg: '#fff', bd: '#aab2c3', fg: INK },
  t: { bg: TE, bd: TE, fg: '#fff' },
  o: { bg: OR, bd: OR, fg: '#3a2a00' },
};

const arrowPath = (k: number) => {
  const p = TR[k - 1];
  const q = TR[k];
  const dx = Math.sign(q.x - p.x);
  const dy = Math.sign(q.y - p.y);
  const e = dx !== 0 ? 56 + 3 : 42 + 3;
  return [p.x + dx * e, p.y + dy * e, q.x - dx * e, q.y - dy * e] as const;
};
const Head: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; s?: number }> = ({ x1, y1, x2, y2, c, s = 9 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d: number, side: number) => `${x2 - Math.cos(a) * d - Math.sin(a) * side},${y2 - Math.sin(a) * d + Math.cos(a) * side}`;
  return <polygon points={`${x2},${y2} ${p(s * 1.6, s)} ${p(s * 1.6, -s)}`} fill={c} />;
};

/** The 24 remainders. ap(k) = frame cell k appears (≥1e9 = hidden); mode(k) colours it; glow(k) = frame of a glow pulse. */
export const Trail: React.FC<{ ap: (k: number) => number; mode: (k: number) => Mode; glow?: (k: number) => number; close?: number; cross?: number; crossEnd?: number; tf?: string; op?: number }> = ({ ap, mode, glow, close, cross, crossEnd, tf, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: tf, opacity: op }}>
      <Svg>
        {TR.map((_, k) => {
          if (k === 0) return null;
          const p = ease(f, ap(k), 10);
          if (p <= 0) return null;
          const [x1, y1, x2, y2] = arrowPath(k);
          const c = '#7c8499';
          return (
            <g key={k} opacity={p}>
              <line x1={x1} y1={y1} x2={x2 - Math.sign(x2 - x1) * 6} y2={y2 - Math.sign(y2 - y1) * 6} stroke={c} strokeWidth={5} strokeLinecap="round" />
              <Head x1={x1} y1={y1} x2={x2} y2={y2} c={c} />
            </g>
          );
        })}
        {close !== undefined && ease(f, close, 22) > 0 && (() => {
          const p = ease(f, close, 22);
          const y1 = 600 - 45;
          const y2 = 330 + 45;
          return (
            <g>
              <line x1={420} y1={y1} x2={420} y2={y1 + (y2 - y1) * p} stroke={BL} strokeWidth={7} strokeLinecap="round" />
              {p > 0.9 && <Head x1={420} y1={y1} x2={420} y2={y2} c={BL} s={11} />}
            </g>
          );
        })()}
      </Svg>
      {TR.map((c, k) => {
        const a = ap(k);
        const p = ease(f, a, 10);
        if (p <= 0) return null;
        const s = STY[mode(k)];
        const g = glow ? Math.max(0, 1 - Math.abs(f - glow(k) - 12) / 30) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: c.x - 56, top: c.y - 42, width: 112, height: 84, boxSizing: 'border-box', borderRadius: 14, background: s.bg, border: `5px solid ${s.bd}`, color: s.fg, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.8 + 0.2 * p + 0.12 * g})`, boxShadow: g > 0 ? `0 0 0 ${12 * g}px rgba(60,131,246,${0.4 * g})` : '0 3px 10px rgba(30,40,80,0.08)' }}>
            {c.n}
          </div>
        );
      })}
      {cross !== undefined && ease(f, cross, 12) > 0 && (
        <Svg>
          {[0, 1].map((k) => (
            <g key={k} opacity={ease(f, cross + k * 6, 10) * (crossEnd === undefined ? 1 : 1 - ease(f, crossEnd, 10))} stroke={RD} strokeWidth={9} strokeLinecap="round">
              <line x1={TR[k].x - 50} y1={TR[k].y - 38} x2={TR[k].x + 50} y2={TR[k].y + 38} />
              <line x1={TR[k].x + 50} y1={TR[k].y - 38} x2={TR[k].x - 50} y2={TR[k].y + 38} />
            </g>
          ))}
        </Svg>
      )}
    </div>
  );
};

/** A light running round the loop (cells 2..23 and back to 2). */
export const Runner: React.FC<{ start: number; dur: number; laps?: number; tf?: string }> = ({ start, dur, laps = 1, tf }) => {
  const f = useCurrentFrame();
  const t = (f - start) / dur;
  if (t < 0 || t >= 1) return null;
  const pts = [...TR.slice(2), TR[2]];
  const segs = pts.length - 1;
  const u = ((t * laps) % 1) * segs;
  const i = Math.min(segs - 1, Math.floor(u));
  const r = u - i;
  const x = pts[i].x + (pts[i + 1].x - pts[i].x) * r;
  const y = pts[i].y + (pts[i + 1].y - pts[i].y) * r;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: tf }}>
      <Svg>
        <circle cx={x} cy={y} r={30} fill="rgba(60,131,246,0.28)" />
        <circle cx={x} cy={y} r={15} fill={BL} stroke="#fff" strokeWidth={4} />
      </Svg>
    </div>
  );
};
