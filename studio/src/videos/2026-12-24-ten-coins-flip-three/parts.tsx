import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-ten-coins-flip-three';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const NEVER = 1e9;
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);
export const GOLD = '#ffd23f';
export const SLATE = '#7d8fa9';
export const ORANGE = '#ff9f1c';
export const GREY = '#b6bcc9';
export const RX = 1000;

const CX = 520, CY = 470;
const wrap = (k: number, n: number) => ((((k - 1) % n) + n) % n) + 1;
const ang = (k: number, n: number) => ((-90 + ((k - 1) * 360) / n) * Math.PI) / 180;
export const pos = (k: number, n: number, r: number): [number, number] => [CX + r * Math.cos(ang(k, n)), CY + r * Math.sin(ang(k, n))];
export const cs = (k: number, n = 10) => [wrap(k - 1, n), k, wrap(k + 1, n)];

export type Flip = { f: number; coins: number[] };
export const mv = (f: number, k: number, n = 10): Flip => ({ f, coins: cs(k, n) });
export type Kind = 'used' | 'skip' | 'ghost' | 'lock' | 'orange' | 'dot' | 'none';
export type Tok = { k: number; f: number; kind: Kind };
export type Badge = { coin: number; text: string; c: string; from: number; to?: number };
export type Mark = { coin: number; c: string; from: number; to?: number };
export type Chord = { a: number; b: number; from: number; to?: number; c?: string; op?: number };

export const resolve = (toks: Tok[], k: number, f: number): Kind => {
  let kind: Kind = 'none', best = -Infinity, bf = NEVER;
  for (const t of toks) if (t.k === k && t.f <= f && t.f >= best) { best = t.f; kind = t.kind; bf = t.f; }
  void bf;
  return kind;
};
export const startOf = (toks: Tok[], k: number, f: number) => {
  let best = -Infinity;
  for (const t of toks) if (t.k === k && t.f <= f && t.f >= best) best = t.f;
  return best;
};

const Coin: React.FC<{ x: number; y: number; tails: boolean; sx?: number; r?: number; op?: number }> = ({ x, y, tails, sx = 1, r = 54, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.04, sx)} 1)`} opacity={op}>
    <circle r={r} fill={tails ? SLATE : GOLD} stroke={tails ? '#53647f' : '#d9a400'} strokeWidth={r / 9} />
    <circle r={r * 0.78} fill="none" stroke={tails ? '#a9b7cc' : '#ffe48a'} strokeWidth={r / 18} />
    <text textAnchor="middle" dominantBaseline="central" y={r / 14} fontSize={r * 0.9} fontWeight={900} fill={tails ? '#fff' : '#7a5a00'}>{tails ? 'T' : 'H'}</text>
  </g>
);
export { Coin };

const arcPath = (k: number, n: number, rad: number, ext: number) => {
  const half = 360 / n + ext;
  const a1 = (ang(k, n) * 180) / Math.PI - half, a2 = (ang(k, n) * 180) / Math.PI + half;
  const p = (a: number) => [CX + rad * Math.cos((a * Math.PI) / 180), CY + rad * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `M ${x1} ${y1} A ${rad} ${rad} 0 0 1 ${x2} ${y2}`;
};

const Lock: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={18} fill="#fff" stroke={C.violet} strokeWidth={3} />
    <rect x={-9} y={-2} width={18} height={14} rx={3} fill={C.violet} />
    <path d="M -5 -2 V -7 A 5 5 0 0 1 5 -7 V -2" fill="none" stroke={C.violet} strokeWidth={3} />
  </g>
);

export const TokenDot: React.FC<{ x: number; y: number; k: number; kind: Kind; since: number; f: number; r?: number; font?: number }> = ({ x, y, k, kind, since, f, r = 30, font = 40 }) => {
  if (kind === 'none') return null;
  const s = kind === 'dot' ? ease(f, since, 8) : pop(f, since, 30);
  const base: Record<string, { fill: string; stroke: string; text: string }> = {
    used: { fill: C.violet, stroke: C.violet, text: '#fff' },
    skip: { fill: '#fff', stroke: GREY, text: '#9aa1b0' },
    ghost: { fill: '#fff', stroke: C.violet, text: C.violet },
    lock: { fill: '#ece8ff', stroke: C.violet, text: C.violet },
    orange: { fill: ORANGE, stroke: '#d98200', text: '#fff' },
  };
  if (kind === 'dot') return <circle cx={x} cy={y} r={10} fill={GREY} opacity={0.8 * s} />;
  const c = base[kind];
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.01, s)})`}>
      <circle r={r} fill={c.fill} stroke={c.stroke} strokeWidth={5} />
      <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={font} fontWeight={900} fill={c.text}>{k}</text>
      {kind === 'lock' && <Lock x={r * 0.8} y={-r * 0.8} />}
    </g>
  );
};

/** The ring of coins, move tokens, arcs, badges. All frames are scene-local. */
export const Ring: React.FC<{
  n?: number; dx?: number; dy?: number; zoom?: { pv: [number, number]; s: number }; flips?: Flip[]; resets?: number[];
  tokens?: Tok[]; arcLife?: number; ext?: number; arcs?: boolean; numFrom?: number; badges?: Badge[]; marks?: Mark[];
  chords?: Chord[]; dim?: (k: number, f: number) => number; coinsFrom?: number; tokFrom?: number; children?: React.ReactNode;
}> = ({ n = 10, dx = 0, dy = 0, zoom, flips = [], resets = [], tokens = [], arcLife = NEVER, ext = 8, arcs = true, numFrom = NEVER, badges = [], marks = [], chords = [], dim, coinsFrom = -99, tokFrom = -99, children }) => {
  const f = useCurrentFrame();
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const lastReset = Math.max(-1, ...resets.filter((r) => r <= f));
  const coinState = (k: number) => {
    let cnt = 0, sx = 1;
    for (const fl of flips) {
      if (!fl.coins.includes(k) || fl.f <= lastReset) continue;
      if (fl.f + 5 <= f) cnt++;
      const dt = f - fl.f;
      if (dt >= 0 && dt < 10) sx = Math.abs(1 - (2 * dt) / 10);
    }
    for (const r of resets) {
      const dt = f - r;
      if (dt >= 0 && dt < 10) sx = 0.15 + 0.85 * (dt / 10);
    }
    return { tails: cnt % 2 === 1, sx };
  };
  const tf = zoom ? `translate(${dx} ${dy}) translate(${zoom.pv[0]} ${zoom.pv[1]}) scale(${zoom.s}) translate(${-zoom.pv[0]} ${-zoom.pv[1]})` : `translate(${dx} ${dy})`;
  const nf = ease(f, numFrom, 12);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={tf}>
        {/* arcs (under coins) */}
        {arcs && ks.map((k) => {
          const kind = resolve(tokens, k, f);
          if (kind !== 'used') return null;
          const s0 = startOf(tokens, k, f);
          const life = f - s0;
          if (life > arcLife + 10) return null;
          const p = ease(f, s0, 12) * (1 - (arcLife < NEVER ? ease(f, s0 + arcLife, 10) : 0));
          return <path key={k} d={arcPath(k, n, k % 2 ? 312 : 326, ext)} fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={arcLife < NEVER ? 0 : 1 - p} opacity={arcLife < NEVER ? p : 1} />;
        })}
        {ks.map((k) => {
          const [x, y] = pos(k, n, 250);
          const st = coinState(k);
          return <Coin key={k} x={x} y={y} tails={st.tails} sx={st.sx} op={(dim ? dim(k, f) : 1) * ease(f, coinsFrom, 8)} />;
        })}
        {nf > 0 && ks.map((k) => {
          const [x, y] = pos(k, n, 155);
          const hasBadge = badges.some((b) => b.coin === k && f >= b.from && (b.to === undefined || f < b.to));
          if (hasBadge) return null;
          return <text key={k} x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill="#555a66" opacity={nf * (dim ? dim(k, f) : 1)}>{k}</text>;
        })}
        {badges.map((b, i) => {
          if (f < b.from || (b.to !== undefined && f >= b.to)) return null;
          const [x, y] = pos(b.coin, n, 150);
          const s = pop(f, b.from, 30);
          const w = n > 10 ? 74 : 84;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <rect x={-w / 2} y={-30} width={w} height={60} rx={30} fill="#fff" stroke={b.c} strokeWidth={5} />
              <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={44} fontWeight={900} fill={b.c}>{b.text}</text>
            </g>
          );
        })}
        {marks.map((m, i) => {
          if (f < m.from || (m.to !== undefined && f >= m.to)) return null;
          const [x, y] = pos(m.coin, n, 250);
          const o = ease(f, m.from, 8) * (m.to === undefined ? 1 : 1 - ease(f, m.to - 8, 8));
          return <circle key={i} cx={x} cy={y} r={65} fill="none" stroke={m.c} strokeWidth={8} opacity={o} />;
        })}
        {chords.map((c, i) => {
          if (f < c.from) return null;
          const [x1, y1] = pos(c.a, n, 340), [x2, y2] = pos(c.b, n, 340);
          const p = ease(f, c.from, 12);
          const o = (c.op ?? 1) * (c.to === undefined ? 1 : 1 - ease(f, c.to, 8));
          return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={c.c ?? ORANGE} strokeWidth={10} strokeLinecap="round" opacity={o} />;
        })}
        {f >= tokFrom && ks.map((k) => {
          const kind = resolve(tokens, k, f);
          const [x, y] = pos(k, n, 340);
          return <TokenDot key={k} x={x} y={y} k={k} kind={kind} since={startOf(tokens, k, f)} f={f} />;
        })}
        {children}
      </g>
    </svg>
  );
};

/** Panel card with a coloured bar. Visible from `start` to `end` (scene frames). */
export const Card: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; color?: string; size?: number; weight?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, x = RX, w = 880, start, end = NEVER, color = C.violet, size = 48, weight = 800, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  const up = fadeUp(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderLeft: `12px solid ${color}`, borderRadius: 20, padding: '12px 26px', fontSize: size, fontWeight: weight, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...style, opacity: o, transform: up.transform }}>
      {children}
    </div>
  );
};

/** Plain panel text (no card). */
export const Txt: React.FC<{ y: number; x?: number; w?: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ y, x = RX, w = 880, start, end = NEVER, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: fadeUp(f, start, 14).transform }}>{children}</div>;
};

/** Small purple/grey dot used in panel rows. */
export const PDot: React.FC<{ x: number; y: number; k?: number; kind: 'used' | 'skip' | 'plain' | 'orange'; start: number; r?: number; end?: number }> = ({ x, y, k, kind, start, r = 30, end = NEVER }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30) * (1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const st = { used: [C.violet, C.violet, '#fff'], skip: ['#fff', GREY, '#9aa1b0'], plain: ['#ece8ff', C.violet, C.violet], orange: [ORANGE, '#d98200', '#fff'] }[kind];
  return (
    <svg width={r * 2 + 12} height={r * 2 + 12} style={{ position: 'absolute', left: x - r - 6, top: y - r - 6, transform: `scale(${s})` }} viewBox={`${-r - 6} ${-r - 6} ${r * 2 + 12} ${r * 2 + 12}`}>
      <circle r={r} fill={st[0]} stroke={st[1]} strokeWidth={5} />
      {k !== undefined && <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={40} fontWeight={900} fill={st[2]}>{k}</text>}
    </svg>
  );
};

/** Strip of ten move dots on the panel, driven by the same token list as the ring. */
export const Strip: React.FC<{ tokens: Tok[]; x?: number; y: number; start: number }> = ({ tokens, x = 1042, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const kind = resolve(tokens, i + 1, f);
        const s0 = startOf(tokens, i + 1, f);
        return <PDot key={i} x={x + i * 84} y={y} k={i + 1} r={32} kind={kind === 'used' ? 'used' : kind === 'skip' ? 'skip' : 'plain'} start={kind === 'none' ? NEVER : s0} />;
      })}
    </>
  );
};

/** The 2 x 2 table of starts. `res` = result text per row with the frame it appears; `active` = row highlight windows. */
const ROWS: [string, string, string][] = [['1', 'use', 'skip'], ['2', 'skip', 'use'], ['3', 'skip', 'skip'], ['4', 'use', 'use']];
export const StartTable: React.FC<{ y?: number; start: (r: number) => number; res?: ({ t: string; c: string; from: number } | null)[]; active?: { row: number; from: number; to?: number }[]; resHead?: boolean }> = ({ y = 120, start, res = [], active = [], resHead = true }) => {
  const f = useCurrentFrame();
  const hy = y, ry = (i: number) => y + 76 + i * 84;
  return (
    <>
      <Txt y={hy} x={RX + 16} w={140} start={start(0)} size={44} color={C.muted} weight={800}>start</Txt>
      <Txt y={hy} x={1180} w={190} start={start(0)} size={44} color={C.muted} weight={800}>move 1</Txt>
      <Txt y={hy} x={1350} w={190} start={start(0)} size={44} color={C.muted} weight={800}>move 2</Txt>
      {resHead && <Txt y={hy} x={1540} w={300} start={start(0)} size={44} color={C.muted} weight={800}>result</Txt>}
      {ROWS.map(([nm, a, b], i) => {
        const o = ease(f, start(i), 10);
        const act = active.reduce((m, w) => (w.row === i ? Math.max(m, ease(f, w.from, 8) * (1 - (w.to === undefined ? 0 : ease(f, w.to, 8)))) : m), 0);
        const r = res[i];
        const col = (s: string) => (s === 'use' ? C.violet : C.muted);
        return (
          <React.Fragment key={nm}>
            {o > 0 && (
              <div style={{ position: 'absolute', left: RX - 8, top: ry(i) - 8, width: 888, height: 76, borderRadius: 18, background: '#fff', border: `5px solid ${act > 0 ? C.violet : C.line}`, boxShadow: act > 0 ? '0 0 0 6px rgba(123,97,255,0.18)' : 'none', opacity: o }} />
            )}
            <Txt y={ry(i)} x={RX + 40} w={100} start={start(i)} size={46} color={C.ink}>{nm}</Txt>
            <Txt y={ry(i)} x={1180} w={150} start={start(i)} size={46} color={col(a)}>{a}</Txt>
            <Txt y={ry(i)} x={1350} w={150} start={start(i)} size={46} color={col(b)}>{b}</Txt>
            {r && <Txt y={ry(i)} x={1500} w={380} start={r.from} size={44} color={r.c}>{r.t}</Txt>}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Big pill badge with chime at `chimeAt`. */
export const AnswerPill: React.FC<{ x: number; y: number; text: string; start: number; chimeAt: number }> = ({ x, y, text, start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', background: C.green, color: '#fff', borderRadius: 999, padding: '10px 52px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};

/** Big single coin used in `asked`. */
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
    <svg width={260} height={260} style={{ position: 'absolute', left: x - 130, top: y - 130, opacity: o }} viewBox="-130 -130 260 260">
      <Coin x={0} y={0} r={110} tails={cnt % 2 === 1} sx={sx} />
    </svg>
  );
};

export const FadeSvg: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <g opacity={ease(f, start, 12)}>{children}</g>;
};
