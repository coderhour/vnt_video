import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-no-a-in-first-block';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e6;
export const COL: Record<string, string> = { A: '#7b61ff', B: '#0cc281', C: '#f59e0b' };

export const geo = (n: number, S: number, cx = 960) => {
  const gap = S * 0.1, G = S * 0.5, bw = n * S + (n - 1) * gap, tot = 3 * bw + 2 * G, x0 = cx - tot / 2;
  return { gap, G, bw, tot, x0, sx: (i: number) => x0 + Math.floor(i / n) * (bw + G) + (i % n) * (S + gap), bx: (b: number) => x0 + b * (bw + G) };
};

/** Fade a group of absolutely placed children in at a and out at b. */
export const W: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 10)) * 12}px)`, pointerEvents: 'none' }}>{children}</div>;
};

export const Lbl: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.ink, align = 'center', weight = 800, style, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.15, ...style }}>{children}</div>
);

/** Equation: `left` in TeX, then `right` (the result) appearing at t1. */
export const Sum: React.FC<{ x: number; y: number; left: string; right?: string; t0: number; t1?: number; size?: number; w?: number; align?: 'left' | 'center'; end?: number }> = ({ x, y, left, right, t0, t1 = t0, size = 64, w = 900, align = 'center', end = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <W a={t0} b={end}>
      <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap' }}>
        <Tex tex={left} size={size} />
        {right !== undefined && <span style={{ fontSize: size * 1.12, fontWeight: 900, color: C.green, marginLeft: 16, opacity: ease(f, t1, 10) }}>{right}</span>}
      </div>
    </W>
  );
};

export const Chime: React.FC<{ t: number }> = ({ t }) => (
  <Sequence from={Math.round(t)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

export const TileBox: React.FC<{ ch: string; s: number; ring?: boolean; grey?: boolean; dot?: boolean; style?: React.CSSProperties }> = ({ ch, s, ring, grey, dot, style }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.18, background: grey ? '#c5c9d3' : COL[ch], color: '#fff', fontSize: s * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ring ? `0 0 0 4px #fff, 0 0 0 9px ${C.ink}` : '0 3px 8px rgba(30,40,80,0.18)', position: 'relative', ...style }}>
    {ch}
    {dot && <div style={{ position: 'absolute', top: s * 0.1, right: s * 0.1, width: s * 0.16, height: s * 0.16, borderRadius: '50%', background: '#fff' }} />}
  </div>
);

export const Ban: React.FC<{ ch: string; s: number; pulse?: number }> = ({ ch, s, pulse = 0 }) => (
  <div style={{ width: s, height: s, transform: `scale(${1 + 0.4 * pulse})`, filter: pulse > 0 ? `drop-shadow(0 0 ${14 * pulse}px ${C.red})` : undefined }}>
    <svg width={s} height={s} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={44} fill="#fff" stroke={C.red} strokeWidth={9} />
      <line x1={20} y1={20} x2={80} y2={80} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
      <text x={50} y={52} fontSize={56} fontWeight={900} fill={COL[ch]} stroke="#fff" strokeWidth={5} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">{ch}</text>
    </svg>
  </div>
);

export const Shuffle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 80 }) => (
  <svg style={{ position: 'absolute', left: x - s / 2, top: y }} width={s} height={s * 0.75} viewBox="0 0 80 60">
    <g stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 14 H24 L50 46 H68" /><path d="M6 46 H24 L50 14 H68" />
    </g>
    <polygon points="64,32 78,46 64,60" fill={C.violet} />
    <polygon points="64,0 78,14 64,28" fill={C.violet} />
  </svg>
);

export type Tile = { ch: string; t: number; out?: number; src?: number; hover?: number; ring?: number; move?: [number, number] };
export type Tray = { y: number; chars: string; in?: number; out?: number; lift?: [number[], number]; glow?: [number[], number, number] };

/** `str` ('_' = empty) to tiles, staggered. */
export const row = (str: string, t0: number, step = 5, extra: Partial<Tile> = {}): (Tile | null)[] =>
  str.replace(/ /g, '').split('').map((ch, i) => (ch === '_' ? null : { ch, t: t0 + i * step, ...extra }));

const trayX = (m: number, i: number) => 960 - (m * 92 - 12) / 2 + i * 92;

/** The main figure: slots in three blocks, ban signs, labels, optional tray. */
export const Fig: React.FC<{
  n?: number; S?: number; y: number; cx?: number; tiles?: (Tile | null | undefined)[]; skip?: number[]; labels?: boolean;
  pb?: [number, number][]; qs?: [number[], number, number]; dim?: [number, number]; lit?: [number[], number];
  frames?: number; arrows?: [number, number]; tray?: Tray; bare?: boolean;
}> = ({ n = 3, S = 120, y, cx = 960, tiles = [], skip = [], labels = true, pb = [], qs, dim, lit, frames, arrows, tray, bare }) => {
  const f = useCurrentFrame();
  const g = geo(n, S, cx);
  const B = Math.max(S * 0.62, 40);
  const names = ['first', 'middle', 'last'];
  const taken: Record<number, number> = {};
  for (const t of tiles) if (t && t.src !== undefined) taken[t.src] = Math.min(taken[t.src] ?? 1e9, t.t);
  const m = tray?.chars.length ?? 0;
  return (
    <>
      {!bare && range(3 * n).map((i) => {
        const litA = lit && lit[0].includes(i) ? ease(f, lit[1], 10) : 0;
        const q = qs && qs[0].includes(i) && f >= qs[1] && f < qs[2] ? 0.55 + 0.45 * Math.sin((f - qs[1]) / 5) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: g.sx(i), top: y, width: S, height: S, boxSizing: 'border-box', borderRadius: S * 0.18, background: litA ? C.primarySoft : '#fff', border: `4px solid ${litA ? C.primary : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: S * 0.6, fontWeight: 900, color: C.violet }}>
            {q > 0 && <span style={{ opacity: q }}>?</span>}
          </div>
        );
      })}
      {dim && range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: g.sx(dim[0] * n + i), top: y, width: S, height: S, borderRadius: S * 0.18, background: 'rgba(120,126,145,0.55)', opacity: ease(f, dim[1], 12) }} />
      ))}
      {!bare && range(3).map((b) => {
        const s0 = pb.find((p) => p[0] === b)?.[1];
        const pulse = s0 === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s0) / 26)));
        return (
          <div key={b}>
            <div style={{ position: 'absolute', left: g.bx(b), top: y + S + 12 }}><Ban ch={'ABC'[b]} s={B} pulse={pulse} /></div>
            {labels && <div style={{ position: 'absolute', left: g.bx(b) + B + 12, top: y + S + 12 + B / 2 - 24, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{names[b]} {n}</div>}
            {frames !== undefined && (
              <>
                <div style={{ position: 'absolute', left: g.bx(b) - 14, top: y - 14, width: g.bw + 28, height: S + 28, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${C.violet}`, opacity: ease(f, frames + b * 10, 12) }} />
                <div style={{ position: 'absolute', left: g.bx(b), top: y - 66, width: g.bw, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.violet, opacity: ease(f, frames + b * 10, 12) }}>block</div>
              </>
            )}
          </div>
        );
      })}
      {arrows && [0, 1].map((k) => (
        <svg key={k} style={{ position: 'absolute', left: g.bx(k) + g.bw + 8, top: y + S / 2 - 18, opacity: ease(f, arrows[k], 10) }} width={g.G - 16} height={36} viewBox="0 0 44 36">
          <path d="M2 18 H34 M24 6 L38 18 L24 30" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
      {tray && (
        <div style={{ opacity: ease(f, tray.in ?? 0, 10) * (1 - ease(f, tray.out ?? NEVER, 10)) }}>
          <div style={{ position: 'absolute', left: trayX(m, 0) - 16, top: tray.y - 14, width: m * 92 + 20, height: 108, borderRadius: 24, background: C.card, border: `3px solid ${C.line}` }} />
          <div style={{ position: 'absolute', left: trayX(m, 0) - 200, top: tray.y + 20, width: 170, textAlign: 'right', fontSize: 34, fontWeight: 800, color: C.muted }}>contents</div>
          {tray.chars.split('').map((ch, i) => {
            if (f >= (taken[i] ?? 1e9)) return null;
            const lift = tray.lift && tray.lift[0].includes(i) ? ease(f, tray.lift[1], 12) * 26 : 0;
            const gl = tray.glow && tray.glow[0].includes(i) ? ease(f, tray.glow[1], 8) * (1 - ease(f, tray.glow[2], 8)) : 0;
            return <div key={i} style={{ position: 'absolute', left: trayX(m, i), top: tray.y - lift, filter: gl > 0 ? `drop-shadow(0 0 ${18 * gl}px ${COL[ch]})` : undefined, transform: `scale(${1 + 0.15 * gl})` }}><TileBox ch={ch} s={80} /></div>;
          })}
        </div>
      )}
      {tiles.map((t, i) => {
        if (!t || skip.includes(i) || f < t.t) return null;
        let px = g.sx(i), py = y, size = S, op = 1;
        if (t.src !== undefined) {
          const fx = trayX(m, t.src), fy = tray?.y ?? y - 100, p = ease(f, t.t, 16);
          px = fx + (px - fx) * p; py = fy + (y - fy) * p - 36 * Math.sin(Math.PI * p); size = 80 + (S - 80) * p;
        } else {
          const p = ease(f, t.t, 12); py = y - 60 * (1 - p); op = p;
        }
        if (t.hover !== undefined) py -= 150 * (1 - ease(f, t.hover, 12));
        if (t.move) { const q = ease(f, t.move[1], 22); px += (g.sx(t.move[0]) - g.sx(i)) * q; py -= 50 * Math.sin(Math.PI * q); }
        if (t.out !== undefined) op *= 1 - ease(f, t.out, 8);
        if (op <= 0) return null;
        return <div key={i} style={{ position: 'absolute', left: px, top: py, opacity: op }}><TileBox ch={t.ch} s={size} ring={t.ring !== undefined && f >= t.ring} /></div>;
      })}
    </>
  );
};

/** One block whose odd tile slides through all places (the others close up). Draws the whole block, static outside a..b. */
export const Slide: React.FC<{ n?: number; S?: number; y: number; cx?: number; block: number; chars: string[]; a: number; b: number }> = ({ n = 3, S = 120, y, cx = 960, block, chars, a, b }) => {
  const f = useCurrentFrame();
  const g = geo(n, S, cx);
  const prog = Math.min(1, Math.max(0, (f - a) / (b - a)));
  const p = prog * (n - 1);
  const k = Math.min(Math.floor(p), n - 2);
  const fr = p - k, s = fr * fr * (3 - 2 * fr);
  const X = (pos: number) => g.sx(block * n) + pos * (S + g.gap);
  return (
    <>
      <div style={{ position: 'absolute', left: X(k + s), top: y - 16 * Math.sin(Math.PI * s) }}><TileBox ch={chars[0]} s={S} ring={f >= a && f <= b + 20} /></div>
      {chars.slice(1).map((ch, j) => {
        const pos = j < k ? j : j === k ? k + 1 - s : j + 1;
        return <div key={j} style={{ position: 'absolute', left: X(pos), top: y }}><TileBox ch={ch} s={S} /></div>;
      })}
    </>
  );
};

const COLW = [210, 250, 250, 250, 150];
const HDR = ['B in first', 'first', 'middle', 'last', 'rows'];
export const FULL: Record<string, string> = { '0,1': '3C', '0,2': '3A', '0,3': '3B', '0,4': '1', '1,1': '1B 2C', '1,2': '1C 2A', '1,3': '1A 2B', '1,4': '27', '2,1': '2B 1C', '2,2': '2C 1A', '2,3': '2A 1B', '2,4': '27', '3,1': '3B', '3,2': '3C', '3,3': '3A', '3,4': '1' };
export const FULLV: Record<string, string> = { '0,1': '4C', '0,2': '4A', '0,3': '4B', '0,4': '1', '1,1': '1B 3C', '1,2': '1C 3A', '1,3': '1A 3B', '1,4': '64', '2,1': '2B 2C', '2,2': '2C 2A', '2,3': '2A 2B', '2,4': '216', '3,1': '3B 1C', '3,2': '3C 1A', '3,3': '3A 1B', '3,4': '64', '4,1': '4B', '4,2': '4C', '4,3': '4A', '4,4': '1' };

/** Case table: rows 0..R-1; `cells` maps "row,col" to the frame it appears (text from `data`). */
export const Table: React.FC<{ x: number; y: number; R: number; data: Record<string, string>; cells: Record<string, number>; lab: number | number[]; hdr?: number; lit?: [number, number, number][]; rh?: number }> = ({ x, y, R, data, cells, lab, hdr = 0, lit = [], rh = 54 }) => {
  const f = useCurrentFrame();
  const xs = COLW.reduce<number[]>((a, w) => [...a, a[a.length - 1] + w], [0]);
  return (
    <>
      {HDR.map((h, c) => <div key={c} style={{ position: 'absolute', left: x + xs[c], top: y, width: COLW[c], textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, opacity: ease(f, hdr, 10) }}>{h}</div>)}
      {range(R).map((r) => {
        const lt = Array.isArray(lab) ? lab[r] : lab;
        const l = lit.filter((q) => q[0] === r).reduce((s, q) => Math.max(s, ease(f, q[1], 10) * (1 - ease(f, q[2], 10))), 0);
        return (
          <div key={r} style={{ opacity: ease(f, lt, 10) }}>
            <div style={{ position: 'absolute', left: x, top: y + 48 + r * rh, width: xs[5], height: rh - 6, boxSizing: 'border-box', borderRadius: 14, background: l > 0 ? C.primarySoft : C.card, border: `3px solid ${l > 0 ? C.primary : C.line}` }} />
            {range(5).map((c) => {
              const t = cells[`${r},${c}`];
              const txt = c === 0 ? String(r) : t !== undefined ? data[`${r},${c}`] : '';
              const o = c === 0 ? 1 : ease(f, t ?? NEVER, 10);
              return <div key={c} style={{ position: 'absolute', left: x + xs[c], top: y + 48 + r * rh + 2, width: COLW[c], textAlign: 'center', fontSize: 48, fontWeight: c === 0 || c === 4 ? 900 : 700, color: c === 0 ? C.violet : C.ink, opacity: o, lineHeight: `${rh - 6}px`, whiteSpace: 'nowrap' }}>{txt}</div>;
            })}
          </div>
        );
      })}
    </>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, size = 44, start = 0, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start) }}>{children}</div>;
};

export const clampN = (v: number) => Math.min(1, Math.max(0, v));
export { clamp };
