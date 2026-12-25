import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-halves-plus-thirds-floor';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);
export const G = '#0cc281'; // x/2
export const P = '#7b61ff'; // x/3 and the jump
export const R = C.red;
export const OK = C.green;
export const AMB = '#f59f0a';
export const r = String.raw;
export const m = (n: number) => (n < 0 ? `\u2212${-n}` : `${n}`);
export const gapOf = (x: number, b: number) => x - Math.floor(x / 2) - Math.floor(x / b);
export const bump = (f: number, s: number, d = 20) => (f >= s && f <= s + d ? Math.sin((Math.PI * (f - s)) / d) : 0);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** floor of x over n, coloured (display fractions). */
export const fl = (n: number, col: string) => r`{\color{${col}}\left\lfloor\dfrac{x}{${n}}\right\rfloor}`;

/** Fading text block centred on cx (or left-aligned at x). */
export const T: React.FC<{ cx?: number; x?: number; y: number; w?: number; start?: number; end?: number; size?: number; color?: string; weight?: number; align?: 'center' | 'left'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  cx = 960, x, y, w = 1600, start = -99, end = NEVER, size = 52, color = C.ink, weight = 800, align = 'center', style, children,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? cx - w / 2, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>
      {children}
    </div>
  );
};

/** Maths line: Tex centred on cx. */
export const M: React.FC<{ tex: string; cx?: number; x?: number; y: number; start?: number; end?: number; size?: number; color?: string; w?: number; align?: 'center' | 'left' }> = ({ tex, size = 56, color = C.ink, ...p }) => (
  <T {...p} size={size} color={color}><Tex tex={tex} size={size} color={color} /></T>
);

/** White card with a coloured left edge. */
export const Card: React.FC<{ x: number; y: number; w: number; start?: number; end?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, start = -99, end = NEVER, color = P, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderLeft: `12px solid ${color}`, borderRadius: 20, padding: '14px 30px', fontSize: 50, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>
      {children}
    </div>
  );
};

/** Rounded box centred on (cx, cy). */
export const Box: React.FC<{ cx: number; cy: number; w: number; h: number; start?: number; end?: number; bg?: string; border?: string; scale?: number; dash?: boolean; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  cx, cy, w, h, start = -99, end = NEVER, bg = '#fff', border = C.line, scale = 1, dash, children, style,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px ${dash ? 'dashed' : 'solid'} ${border}`, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: `scale(${scale * (0.94 + 0.06 * o)})`, ...style }}>
      {children}
    </div>
  );
};

export const Pill: React.FC<{ cx: number; y: number; color: string; start?: number; end?: number; size?: number; children: React.ReactNode }> = ({ cx, y, color, start = -99, end = NEVER, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: fadeUp(f, start, 14).transform }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

export const Pulse: React.FC<{ children: React.ReactNode; at?: number[] }> = ({ children, at: ats = [] }) => {
  const f = useCurrentFrame();
  const s = 1 + 0.09 * Math.max(0, ...ats.map((a) => bump(f, a, 22)));
  return <div style={{ transform: `scale(${s})` }}>{children}</div>;
};

/** Down/left arrow with a head, drawn from (x1,y1) to (x2,y2) between frames a..b. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; a: number; b?: number; color: string; end?: number; w?: number }> = ({ x1, y1, x2, y2, a, b, color, end = NEVER, w = 10 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, (b ?? a + 18) - a);
  const o = 1 - ease(f, end, 8);
  if (p <= 0 || o <= 0) return null;
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p);
  const ang = Math.atan2(y2 - y1, x2 - x1), hs = 26;
  const hp = (s: number) => `${ex - hs * Math.cos(ang + s)},${ey - hs * Math.sin(ang + s)}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <line x1={x1} y1={y1} x2={ex - 8 * Math.cos(ang)} y2={ey - 8 * Math.sin(ang)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hp(0.45)} ${hp(-0.45)}`} fill={color} />
    </svg>
  );
};

export const SmallCountdown: React.FC<{ scene: Scene; x: number; y: number; s?: number }> = ({ scene, x, y, s = 0.62 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

/** Green answer badge with a chime at `chimeAt`; centred on x. */
export const AnswerPill: React.FC<{ x: number; y: number; w: number; text: string; start: number; chimeAt: number; size?: number }> = ({ x, y, w, text, start, chimeAt, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', transform: `scale(${s})`, background: OK, color: '#fff', borderRadius: 999, padding: '8px 0', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- top formula: gap = x - (floor + floor) and the goal
export const TopFormula: React.FC<{ b: number; travel?: number; wantStart?: number; wantEnd?: number; start?: number }> = ({ b, travel, wantStart = -99, wantEnd = NEVER, start = -99 }) => {
  const f = useCurrentFrame();
  const p = travel === undefined ? 1 : ease(f, travel, 26);
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const wo = ease(f, wantStart, 10) * (1 - ease(f, wantEnd, 8));
  return (
    <>
      <div style={{ position: 'absolute', left: 960 - 700 + 0, width: 1400, top: lerp(380, 110, p), display: 'flex', justifyContent: 'center', transform: `translateX(${lerp(0, -200, p)}px) scale(${lerp(1.5, 1, p)})`, opacity: o }}>
        <Tex tex={r`\text{gap}=x-\left({\color{${G}}\left\lfloor x/2\right\rfloor}+{\color{${P}}\left\lfloor x/${b}\right\rfloor}\right)`} size={52} />
      </div>
      {wo > 0 && (
        <div style={{ position: 'absolute', left: 960 - 400 + lerp(0, 440, p), width: 800, top: lerp(520, 118, p), display: 'flex', justifyContent: 'center', opacity: wo }}>
          <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>want: gap = 0</div>
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- lane table
export type Geo = { colX: (c: number) => number; rowY: (k: number) => number; w: number; h: number };
export type Spec = { a: number; g?: number; p?: [number, number]; gapA?: number };
export type RowDef = { label: string; d: number; labelA?: number };

export const QGEO: Geo = { colX: (c) => 360 + 240 * c, rowY: (k) => [260, 410, 560, 710][k], w: 200, h: 116 };
export const VGEO: Geo = { colX: (c) => 440 + 240 * c, rowY: (k) => [300, 480, 660][k], w: 210, h: 116 };

const Cell: React.FC<{ geo: Geo; k: number; c: number; val: number; gap: number; spec: Spec; size?: number }> = ({ geo, k, c, val, gap, spec }) => {
  const f = useCurrentFrame();
  if (f < spec.a) return null;
  const o = ease(f, spec.a, 8);
  const green = spec.g !== undefined && f >= spec.g;
  const pulse = spec.p ? bump(f, spec.p[0], 24) + (f > spec.p[0] + 24 && f < spec.p[1] ? 0 : 0) : 0;
  const gs = spec.gapA === undefined || f >= spec.gapA;
  const pop2 = green ? 1 + 0.12 * Math.max(0, 1 - (f - (spec.g as number)) / 10) : 1;
  const fg = green ? '#fff' : C.ink;
  return (
    <div style={{
      position: 'absolute', left: geo.colX(c) - geo.w / 2, top: geo.rowY(k) - geo.h / 2, width: geo.w, height: geo.h, boxSizing: 'border-box',
      background: green ? OK : '#fff', border: `5px solid ${green ? OK : pulse > 0 ? AMB : '#c9cedb'}`, borderRadius: 20, textAlign: 'center',
      opacity: o, transform: `scale(${(0.88 + 0.12 * o) * pop2 * (1 + 0.08 * pulse)})`, boxShadow: green ? '0 8px 22px rgba(33,196,93,0.35)' : '0 3px 10px rgba(30,40,80,0.07)',
    }}>
      <div style={{ fontSize: 58, fontWeight: 900, lineHeight: '66px', color: fg }}>{m(val)}</div>
      <div style={{ fontSize: 38, fontWeight: 800, lineHeight: '40px', color: green ? '#fff' : C.muted, opacity: gs ? 1 : 0 }}>{`gap ${m(gap)}`}{green ? ' ✓' : ''}</div>
    </div>
  );
};

export const LaneGrid: React.FC<{ geo: Geo; rows: RowDef[]; cols: number; b: number; spec: (k: number, c: number) => Spec | undefined; labelX?: number }> = ({ geo, rows, cols, b, spec, labelX = 130 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((rw, k) => {
        const la = rw.labelA ?? -99;
        return (
          <div key={k} style={{ position: 'absolute', left: labelX - 90, width: 180, top: geo.rowY(k) - 34, textAlign: 'center', fontSize: 52, fontWeight: 900, color: P, opacity: ease(f, la, 10) }}>{rw.label}</div>
        );
      })}
      {rows.map((rw, k) => Array.from({ length: cols }, (_, c) => {
        const s = spec(k, c);
        if (!s) return null;
        const x = c + rw.d;
        return <Cell key={`${k}-${c}`} geo={geo} k={k} c={c} val={x} gap={gapOf(x, b)} spec={s} />;
      }))}
    </>
  );
};

/** Purple token that steps from one cell to another between frames t0..t1. */
export const Token: React.FC<{ geo: Geo; from: [number, number]; to: [number, number]; t0: number; t1: number }> = ({ geo, from, to, t0, t1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, t0, t1 - t0);
  const o = ease(f, t0 - 4, 4) * (1 - ease(f, t1 + 12, 8));
  if (o <= 0) return null;
  const cx = lerp(geo.colX(from[1]), geo.colX(to[1]), p) + geo.w / 2 - 2;
  const cy = lerp(geo.rowY(from[0]), geo.rowY(to[0]), p) - geo.h / 2 + 2;
  return <div style={{ position: 'absolute', left: cx - 22, top: cy - 22, width: 44, height: 44, borderRadius: '50%', background: P, color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 4px 12px rgba(123,97,255,0.5)' }}>↓</div>;
};

/** Content drawn in 1920x1080 coordinates, scaled and shifted. */
export const Scaled: React.FC<{ s: number; tx: number; ty: number; children: React.ReactNode }> = ({ s, tx, ty, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
);

// ---------------------------------------------------------------- the question card
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; scale?: number }> = ({ x, y, w, size = 52, scale = 1 }) => (
  <Card x={x} y={y} w={w} color={C.primary}>
    <div style={{ fontSize: size, fontWeight: 700, textAlign: 'center' }}>
      How many real numbers <i>x</i> satisfy
    </div>
    <div style={{ textAlign: 'center', marginTop: 6 }}>
      <Tex tex={r`${fl(2, G)}+${fl(3, P)}=x\,?`} size={78 * scale} />
    </div>
  </Card>
);

/** Number line: v -> px. */
export const NLine: React.FC<{ y: number; px: (v: number) => number; v0: number; v1: number; ticks: number[]; label?: boolean }> = ({ y, px, v0, v1, ticks, label = true }) => (
  <>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={px(v0 - 0.2)} y1={y} x2={px(v1 + 0.2)} y2={y} stroke="#333" strokeWidth={8} strokeLinecap="round" />
      {ticks.map((v) => <line key={v} x1={px(v)} y1={y - 18} x2={px(v)} y2={y + 18} stroke="#333" strokeWidth={6} />)}
    </svg>
    {label && ticks.map((v) => <div key={v} style={{ position: 'absolute', left: px(v) - 60, width: 120, top: y + 24, textAlign: 'center', fontSize: 52, fontWeight: 800 }}>{m(v)}</div>)}
  </>
);
