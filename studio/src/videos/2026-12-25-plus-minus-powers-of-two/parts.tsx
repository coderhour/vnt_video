import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-plus-minus-powers-of-two';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const UP = '#0cc281';
export const DOWN = '#7b61ff';
export const ORANGE = '#f59e0b';
export const MINUS = '\u2212';
export const fmt = (n: number) => (n < 0 ? MINUS : '') + Math.abs(n);

export const VALS10 = [512, 256, 128, 64, 32, 16, 8, 4, 2, 1];
const GAPS: Record<number, number> = { 10: 168, 6: 200, 2: 260 };
/** x centre of toggle k (0-based) */
export const tx = (k: number, n = 10, cx = 960) => cx + (k - (n - 1) / 2) * GAPS[n];

// ---------------------------------------------------------------- toggle
/** u = 0 (down, minus) .. 1 (up, plus). */
export const Toggle: React.FC<{ cx: number; cy: number; u: number; s?: number }> = ({ cx, cy, u, s = 1 }) => {
  const plus = u >= 0.5;
  const col = plus ? UP : DOWN;
  const w = 104 * s, h = 170 * s, r = 40 * s;
  const ky = cy + (35 - 70 * u) * s;
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: w / 2, background: col, opacity: 0.22 + 0.0 }} />
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: w / 2, border: `${6 * s}px solid ${col}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: cx - r, top: ky - r, width: 2 * r, height: 2 * r, borderRadius: r, background: col, color: '#fff', fontSize: 62 * s, fontWeight: 900, lineHeight: `${2 * r}px`, textAlign: 'center', boxShadow: '0 4px 10px rgba(30,40,80,0.25)' }}>{plus ? '+' : MINUS}</div>
    </>
  );
};

export type Ev = { f: number; flip?: number[]; set?: string };
type Readout = { from: number; to?: number; q?: boolean; tag?: string; tagFrom?: number; tagTo?: number };
type RingSpec = { ks: number[]; from: number; to?: number; color?: string };

const sgn = (c: string) => (c === '+' ? 1 : -1);
export const totalOf = (vals: number[], signs: string) => vals.reduce((a, v, i) => a + sgn(signs[i]) * v, 0);

/** Row of toggles with the value under each, optional live total readout. Signs 'x' = '+' / '-' strings, index 0 = leftmost. */
export const Panel: React.FC<{
  vals?: number[]; init?: string; evs?: Ev[]; from?: number; y?: number; cx?: number; labels?: string[]; labelsFrom?: number;
  readout?: Readout; showAt?: (k: number) => number; sub?: string[]; digitsFrom?: number; rings?: RingSpec[]; dim?: number;
}> = ({ vals = VALS10, init, evs = [], from = 0, y = 330, cx = 960, labels, labelsFrom = 0, readout, showAt, sub, digitsFrom = NEVER, rings = [] }) => {
  const f = useCurrentFrame();
  const n = vals.length;
  const root = ease(f, from, 10);
  if (root <= 0) return null;
  const s = (init ?? '-'.repeat(n)).split('');
  const last: number[] = Array(n).fill(-1e9);
  for (const e of [...evs].sort((a, b) => a.f - b.f)) {
    if (e.f > f) break;
    const nw = e.set ? e.set.split('') : s.map((c, k) => (e.flip?.includes(k) ? (c === '+' ? '-' : '+') : c));
    for (let k = 0; k < n; k++) if (nw[k] !== s[k]) { last[k] = e.f; s[k] = nw[k]; }
  }
  // totals change only when a toggle has landed
  const landed = s.map((c, k) => (f >= last[k] + 8 ? c : c === '+' ? '-' : '+')).join('');
  const total = totalOf(vals, landed);
  const ro = readout ? ease(f, readout.from, 10) * (1 - (readout.to === undefined ? 0 : ease(f, readout.to, 8))) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: root }}>
      {vals.map((v, k) => {
        const sa = showAt ? ease(f, showAt(k), 14) : 1;
        if (sa <= 0) return null;
        const u = s[k] === '+' ? ease(f, last[k], 8) : 1 - ease(f, last[k], 8);
        const x = tx(k, n, cx) + (1 - sa) * 900;
        return (
          <div key={k} style={{ opacity: sa }}>
            <Toggle cx={x} cy={y} u={u} />
            <div style={{ position: 'absolute', left: x - 80, top: y + 90, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>{v}</div>
            {labels && <div style={{ position: 'absolute', left: x - 80, top: y - 152, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, labelsFrom, 10) }}>{labels[k]}</div>}
            {sub && <div style={{ position: 'absolute', left: x - 80, top: y + 150, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{sub[k]}</div>}
            {digitsFrom < NEVER && <div style={{ position: 'absolute', left: x - 80, top: y + 205, width: 160, textAlign: 'center', fontSize: 64, fontWeight: 900, color: s[k] === '+' ? UP : DOWN, opacity: ease(f, digitsFrom, 10) }}>{s[k] === '+' ? 1 : 0}</div>}
          </div>
        );
      })}
      {rings.map((g, i) => {
        const o = ease(f, g.from, 6) * (1 - (g.to === undefined ? 0 : ease(f, g.to, 6)));
        if (o <= 0.01) return null;
        return g.ks.map((k) => <div key={`${i}-${k}`} style={{ position: 'absolute', left: tx(k, n, cx) - 70, top: y - 100, width: 140, height: 250, borderRadius: 40, border: `8px solid ${g.color ?? ORANGE}`, boxSizing: 'border-box', opacity: o }} />);
      })}
      {readout && ro > 0.01 && (
        <div style={{ position: 'absolute', left: cx - 360, top: y + 170, width: 720, textAlign: 'center', opacity: ro, transform: fadeUp(f, readout.from, 12).transform }}>
          <div style={{ display: 'inline-block', minWidth: 560, background: '#fff', border: `6px solid ${C.violet}`, borderRadius: 24, padding: '6px 34px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            total = {readout.q ? '?' : fmt(total)}
          </div>
          {readout.tag && <div style={{ position: 'absolute', left: 740, top: 14, fontSize: 48, fontWeight: 800, color: DOWN, opacity: ease(f, readout.tagFrom ?? readout.from, 10) * (readout.tagTo === undefined ? 1 : 1 - ease(f, readout.tagTo, 8)), whiteSpace: 'nowrap', textAlign: 'left' }}>{readout.tag}</div>}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- text and cards
export const Txt: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, x = 0, w = 1920, start, end = NEVER, size = 52, color = C.ink, weight = 800, align = 'center', style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>{children}</div>;
};

export const Card: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, x = 300, w = 1320, start, end = NEVER, color = C.violet, size = 50, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderLeft: `12px solid ${color}`, borderRadius: 20, padding: '10px 26px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: fadeUp(f, start, 14).transform, ...style }}>
      {children}
    </div>
  );
};

/** Rounded coloured pill, centred on x. */
export const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = C.violet, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, textAlign: 'center', opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})` }}>
      <span style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</span>
    </div>
  );
};

/** Ring around one cell of a row. */
export const Ring: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string }> = ({ x, y, w, h = 90, start, end = NEVER, color = ORANGE }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, end, 8));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, borderRadius: h / 2, border: `7px solid ${color}`, boxSizing: 'border-box', opacity: o }} />;
};

/** Row of text cells centred on cx, `gap` apart; each cell appears at starts[i]. */
export const Cells: React.FC<{ items: React.ReactNode[]; y: number; cx?: number; gap: number; starts: number[]; end?: number; size?: number; color?: string; ringFrom?: (i: number) => number; ringW?: number; ringEnd?: number }> = ({ items, y, cx = 960, gap, starts, end = NEVER, size = 64, color = C.ink, ringFrom, ringW = 200, ringEnd }) => (
  <>
    {items.map((it, i) => {
      const x = cx + (i - (items.length - 1) / 2) * gap;
      return (
        <React.Fragment key={i}>
          <Txt y={y} x={x - gap / 2} w={gap} start={starts[i]} end={end} size={size} color={color} weight={900}>{it}</Txt>
          {ringFrom && ringFrom(i) < NEVER && <Ring x={x} y={y - 6} w={ringW} h={size + 22} start={ringFrom(i)} end={ringEnd ?? end} />}
        </React.Fragment>
      );
    })}
  </>
);

export const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => <sup style={{ fontSize: '0.62em' }}>{children}</sup>;

/** Green answer badge with a chime at `chimeAt`; centred on x. */
export const AnswerPill: React.FC<{ x: number; y: number; w: number; text: string; start: number; chimeAt: number }> = ({ x, y, w, text, start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', transform: `scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 0', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;

/** Pause countdown scaled to sit at (x, y) above the caption band. */
export const SmallCountdown: React.FC<{ scene: Scene; x: number; y: number; s?: number }> = ({ scene, x, y, s = 0.62 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
