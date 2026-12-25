import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-coin-row-out-of-reach';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const GOLD = '#ffd23f';
export const SLATE = '#7d8fa9';
export const ORANGE = '#f59e0b';
export const BLUE = '#3b82f6';
export const PURPLE = '#7b61ff';
export const DGREY = '#5b6272';
export const COLORS = [ORANGE, BLUE, PURPLE]; // spot k -> COLORS[(k - 1) % 3]
export const COLOR_NAMES = ['orange', 'blue', 'purple'];
export const colorOf = (k: number) => (k - 1) % 3;

// ---------------------------------------------------------------- coins
export const Coin: React.FC<{ x: number; y: number; tails: boolean; sx?: number; r?: number; op?: number }> = ({ x, y, tails, sx = 1, r = 72, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.04, sx)} 1)`} opacity={op}>
    <circle r={r} fill={tails ? SLATE : GOLD} stroke={tails ? '#53647f' : '#d9a400'} strokeWidth={r / 9} />
    <circle r={r * 0.78} fill="none" stroke={tails ? '#a9b7cc' : '#ffe48a'} strokeWidth={r / 18} />
    <text textAnchor="middle" dominantBaseline="central" y={r / 14} fontSize={Math.max(56, r * 0.9)} fontWeight={900} fill={tails ? '#fff' : '#7a5a00'}>{tails ? 'T' : 'H'}</text>
  </g>
);

/** Row events: `flip` turns coins over (face changes 5 frames in), `set` replaces the whole row at once. */
export type Ev = { f: number; flip?: number[]; set?: string };
export const facesAt = (init: string, evs: Ev[], f: number) => {
  let s = init.split('');
  for (const e of [...evs].sort((a, b) => a.f - b.f)) {
    if (e.set !== undefined && e.f <= f) s = e.set.split('');
    if (e.flip && e.f + 5 <= f) for (const k of e.flip) s[k - 1] = s[k - 1] === 'H' ? 'T' : 'H';
  }
  return s.join('');
};
export const flipEv = (f: number, a: number, w = 3): Ev => ({ f, flip: Array.from({ length: w }, (_, i) => a + i) });
/** tails among spots of colour c (0 orange, 1 blue, 2 purple) */
export const countOf = (faces: string, c: number) => faces.split('').filter((ch, i) => ch === 'T' && colorOf(i + 1) === c).length;

export type Bracket = { a: number; w?: number; from: number; to?: number; tag?: string; color?: string; tagY?: number };
export type RingM = { coins: number[]; from: number; to?: number; color?: string };
export type Cover = { coins: number[]; from: number; to?: number };

export const Row: React.FC<{
  n?: number; init?: string; evs?: Ev[]; from?: number; numFrom?: number; padEmpty?: number; padFrom?: (k: number) => number;
  brackets?: Bracket[]; rings?: RingM[]; covers?: Cover[]; dim?: (k: number, f: number) => number; pulse?: number; thick?: boolean; y?: number;
}> = ({ n = 8, init, evs = [], from = 0, numFrom = NEVER, padEmpty = NEVER, padFrom, brackets = [], rings = [], covers = [], dim, pulse = NEVER, y = 330 }) => {
  const f = useCurrentFrame();
  const x0 = n === 8 ? 260 : 360;
  const cx = (k: number) => x0 + 200 * (k - 1);
  const r = 72;
  const faces = facesAt(init ?? 'H'.repeat(n), evs, f);
  const op = ease(f, from, 10);
  if (op <= 0) return null;
  const pu = f >= pulse && f < pulse + 18 ? 1 + 0.07 * Math.sin(((f - pulse) / 18) * Math.PI) : 1;
  const squash = (k: number) => {
    let sx = 1;
    for (const e of evs) if (e.flip?.includes(k)) { const dt = f - e.f; if (dt >= 0 && dt < 10) sx = Math.abs(1 - (2 * dt) / 10); }
    return sx;
  };
  const win = (a: number, b?: number) => ease(f, a, 6) * (1 - (b === undefined ? 0 : ease(f, b, 6)));
  return (
    <svg width={1920} height={760} style={{ position: 'absolute', left: 0, top: 0 }} opacity={op}>
      {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
        const padO = padFrom ? ease(f, padFrom(k), 8) : 0;
        const emptyO = ease(f, padEmpty, 8) * (1 - padO);
        return (
          <g key={k}>
            {emptyO > 0.01 && <rect x={cx(k) - 75} y={y + 95} width={150} height={22} rx={11} fill="none" stroke="#b6bcc9" strokeWidth={4} strokeDasharray="10 8" opacity={emptyO} />}
            {padO > 0.01 && <rect x={cx(k) - 75} y={y + 95} width={150} height={22} rx={11} fill={COLORS[colorOf(k)]} opacity={padO} />}
            {ease(f, numFrom, 8) > 0.01 && <text x={cx(k)} y={y - 115} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted} opacity={ease(f, numFrom, 8)}>{k}</text>}
            <g transform={`translate(${cx(k)} ${y}) scale(${pu}) translate(${-cx(k)} ${-y})`}>
              <Coin x={cx(k)} y={y} r={r} tails={faces[k - 1] === 'T'} sx={squash(k)} op={dim ? dim(k, f) : 1} />
            </g>
          </g>
        );
      })}
      {brackets.map((b, i) => {
        const o = win(b.from, b.to);
        if (o <= 0.01) return null;
        const w = b.w ?? 3, col = b.color ?? PURPLE;
        const l = cx(b.a) - r - 14, rt = cx(b.a + w - 1) + r + 14;
        return (
          <g key={i} opacity={o}>
            <rect x={l} y={y - r - 14} width={rt - l} height={2 * r + 28} rx={50} fill="none" stroke={col} strokeWidth={10} />
            {b.tag && <text x={(l + rt) / 2} y={b.tagY ?? 462} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={col}>{b.tag}</text>}
          </g>
        );
      })}
      {rings.map((g, i) => {
        const o = win(g.from, g.to);
        if (o <= 0.01) return null;
        return g.coins.map((k) => <circle key={`${i}-${k}`} cx={cx(k)} cy={y} r={r + 14} fill="none" stroke={g.color ?? C.red} strokeWidth={10} opacity={o} />);
      })}
      {covers.map((g, i) => {
        const o = win(g.from, g.to);
        if (o <= 0.01) return null;
        return g.coins.map((k) => (
          <g key={`${i}-${k}`} opacity={o}>
            <rect x={cx(k) - r - 6} y={y - r - 6} width={2 * r + 12} height={2 * r + 12} rx={26} fill="#fff" stroke={PURPLE} strokeWidth={8} />
            <text x={cx(k)} y={y + 4} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={900} fill={PURPLE}>?</text>
          </g>
        ));
      })}
    </svg>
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

export const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => <sup style={{ fontSize: '0.62em' }}>{children}</sup>;

/** "move k" chip with an optional used / not used state, driven by [frame, state] events ('?' before the first). */
export const Chip: React.FC<{ x: number; y: number; label: string; start: number; states?: [number, 'used' | 'not' | 'maybe'][]; w?: number; q?: boolean }> = ({ x, y, label, start, states = [], w = 210, q = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  let st: 'q' | 'used' | 'not' | 'maybe' | 'plain' = q ? 'q' : 'plain', since = start;
  for (const [fr, s] of states) if (fr <= f) { st = s; since = fr; }
  const fill = st === 'used' ? PURPLE : '#fff', col = st === 'used' ? '#fff' : st === 'not' ? '#9aa1b0' : C.ink;
  const text = st === 'used' ? 'used' : st === 'not' ? 'not used' : st === 'maybe' ? 'used?' : st === 'q' ? '?' : '';
  const sc = st === 'q' || st === 'plain' ? 1 : 1 + 0.12 * Math.max(0, 1 - (f - since) / 10);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 124, boxSizing: 'border-box', borderRadius: 22, background: fill, border: `5px solid ${st === 'not' ? '#b6bcc9' : PURPLE}`, textAlign: 'center', opacity: o, transform: `scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: col, lineHeight: '62px' }}>{label}</div>
      <div style={{ fontSize: 44, fontWeight: 900, color: col, lineHeight: '48px' }}>{text}</div>
    </div>
  );
};

/** Small static row of coins for side-by-side patterns. */
export const Mini: React.FC<{ x: number; y: number; faces: string; start: number; end?: number; r?: number; gap?: number }> = ({ x, y, faces, start, end = NEVER, r = 28, gap = 8 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const step = 2 * r + gap, W = faces.length * step;
  return (
    <svg width={W} height={2 * r + 8} viewBox={`0 ${-r - 4} ${W} ${2 * r + 8}`} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {faces.split('').map((ch, i) => <Coin key={i} x={r + 2 + i * step} y={0} r={r} tails={ch === 'T'} />)}
    </svg>
  );
};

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

export const BigCoin: React.FC<{ x: number; y: number; flips: number[]; end?: number }> = ({ x, y, flips, end = NEVER }) => {
  const f = useCurrentFrame();
  let cnt = 0, sx = 1;
  for (const fl of flips) {
    if (fl + 5 <= f) cnt++;
    const dt = f - fl;
    if (dt >= 0 && dt < 10) sx = Math.abs(1 - (2 * dt) / 10);
  }
  const o = 1 - ease(f, end, 8);
  return (
    <svg width={280} height={280} style={{ position: 'absolute', left: x - 140, top: y - 140, opacity: o }} viewBox="-140 -140 280 280">
      <Coin x={0} y={0} r={120} tails={cnt % 2 === 1} sx={sx} />
    </svg>
  );
};

/** Pause countdown scaled to sit at (x, y) above the caption band. */
export const SmallCountdown: React.FC<{ scene: Scene; x: number; y: number; s?: number }> = ({ scene, x, y, s = 0.62 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

/** Tail counts per colour (orange | blue | purple) read live from the row's faces; "even" / "odd" under each from `parFrom`. */
export const Counts: React.FC<{ init?: string; evs: Ev[]; y: number; start: number; end?: number; parFrom?: number }> = ({ init = 'HHHHHHHH', evs, y, start, end = NEVER, parFrom = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const faces = facesAt(init, evs, f);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, opacity: o }}>
      {[0, 1, 2].map((c) => {
        const k = countOf(faces, c);
        const x = 560 + c * 400;
        return (
          <div key={c} style={{ position: 'absolute', left: x - 180, width: 360, textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: COLORS[c] }}>{COLOR_NAMES[c]}</div>
            <div style={{ fontSize: 88, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{k}</div>
            <div style={{ fontSize: 48, fontWeight: 800, color: k % 2 ? C.red : C.primary, height: 60, opacity: ease(f, parFrom, 8) }}>{k % 2 ? 'odd' : 'even'}</div>
          </div>
        );
      })}
    </div>
  );
};
