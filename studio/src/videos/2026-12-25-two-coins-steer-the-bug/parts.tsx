import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-two-coins-steer-the-bug';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const BLUE = '#3b82f6';
export const ORG = '#f59e0b';
export const PUR = '#7b61ff';
export const TEAL = '#0ea5e9';
export const GRN = '#0cc281';
export const RED = C.red;
export const GREY = '#b9bfcd';

// ---------- geometry: screen px, y down; grid (x, y) has north up ----------
export type G = { ox: number; oy: number; u: number };
export const G0: G = { ox: 480, oy: 470, u: 100 };
export const px = (g: G, x: number, y: number): Pt => [g.ox + g.u * x, g.oy - g.u * y];
const STEP: Record<string, Pt> = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };
export const walkPts = (route: string): Pt[] => {
  let x = 0, y = 0;
  const o: Pt[] = [[0, 0]];
  for (const ch of route) { x += STEP[ch][0]; y += STEP[ch][1]; o.push([x, y]); }
  return o;
};
export const H1 = 'ENNWWSSE';
/** Grid position of a bug that has made `t` moves of `route`: dot to dot, easing in and out of each dot. */
export const posAt = (route: string, t: number): Pt => {
  const p = walkPts(route);
  const n = route.length;
  const tt = Math.max(0, Math.min(n, t));
  const k = Math.min(n - 1, Math.floor(tt));
  const s = tt - k;
  const e = s * s * (3 - 2 * s);
  return [p[k][0] + (p[k + 1][0] - p[k][0]) * e, p[k][1] + (p[k + 1][1] - p[k][1]) * e];
};

// ---------- SVG pieces (inside <Stage>) ----------
export const GridDots: React.FC<{ g: G; x0?: number; x1?: number; y0?: number; y1?: number; o?: number; r?: number }> = ({ g, x0 = -3, x1 = 3, y0 = -3, y1 = 3, o = 1, r = 9 }) => (
  <g opacity={o}>
    {range(y1 - y0 + 1).flatMap((j) =>
      range(x1 - x0 + 1).map((i) => {
        const [cx, cy] = px(g, x0 + i, y0 + j);
        return <circle key={`${i}-${j}`} cx={cx} cy={cy} r={r} fill={GREY} />;
      }),
    )}
  </g>
);

export const House: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 1, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <rect x={-22} y={-4} width={44} height={30} rx={3} fill={GRN} />
      <path d="M -30 -2 L 0 -30 L 30 -2 Z" fill={C.ink} />
      <rect x={-6} y={8} width={12} height={18} rx={2} fill="#fff" />
    </g>
  );

export const Bug: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 1, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <circle r={19} fill="#2d2f3a" stroke="#fff" strokeWidth={4} />
      <circle cx={-7} cy={-7} r={4.5} fill="#fff" />
      <circle cx={7} cy={-7} r={4.5} fill="#fff" />
      <path d="M -10 5 Q 0 13 10 5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );

export const Flag: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
    <line x1={0} y1={0} x2={0} y2={-64} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    <path d="M 0 -64 L 44 -50 L 0 -36 Z" fill={GRN} />
  </g>
);

export const Arr: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 10, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const h = Math.min(w * 2.6, L * p);
  const base: Pt = [e[0] - ux * h, e[1] - uy * h];
  const q = h * 0.5;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      <polygon points={`${e[0]},${e[1]} ${base[0] - uy * q},${base[1] + ux * q} ${base[0] + uy * q},${base[1] - ux * q}`} fill={color} />
    </g>
  );
};

export const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

export const Ring: React.FC<{ p: Pt; f: number; start: number; r?: number; color?: string }> = ({ p, f, start, r = 44, color = GRN }) => {
  const t = f - start;
  if (t < 0) return null;
  const k = ease(f, start, 10);
  const pulse = 1 + 0.12 * Math.sin(t / 5);
  return <circle cx={p[0]} cy={p[1]} r={r * pulse} fill="none" stroke={color} strokeWidth={8} opacity={k} />;
};

/** The two diagonals through home: blue y = x, orange y = -x. */
export const Diags: React.FC<{ g: G; n?: number; o?: number; w?: number }> = ({ g, n = 3, o = 1, w = 6 }) => (
  <g>
    <Seg a={px(g, -n, -n)} b={px(g, n, n)} color={BLUE} w={w} o={o} />
    <Seg a={px(g, -n, n)} b={px(g, n, -n)} color={ORG} w={w} o={o} />
  </g>
);

export const Compass: React.FC<{ c: Pt; rot?: number; labels?: string[]; o?: number }> = ({ c, rot = 0, labels = ['N', 'E', 'S', 'W'], o = 1 }) => (
  <g opacity={o}>
    <circle cx={c[0]} cy={c[1]} r={34} fill={C.card} stroke={C.line} strokeWidth={4} />
    {labels.map((l, i) => {
      const a = ((i * 90 + rot) * Math.PI) / 180;
      return (
        <text key={i} x={c[0] + 66 * Math.sin(a)} y={c[1] - 66 * Math.cos(a)} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={C.ink} textAnchor="middle" dominantBaseline="central">
          {l}
        </text>
      );
    })}
  </g>
);

const C8 = [1, 8, 28, 56, 70, 56, 28, 8, 1];
/** Number of the 65536 routes that end at (x, y) after 8 moves. */
export const heatV = (x: number, y: number) => {
  if ((x + y) % 2 !== 0) return 0;
  const a = (8 + x + y) / 2, b = (8 + x - y) / 2;
  return a < 0 || a > 8 || b < 0 || b > 8 ? 0 : C8[a] * C8[b];
};
export const BARS = C8;

/** Dots tinted by the chance of ending there (darker = likelier). No numbers. */
export const Heat: React.FC<{ g: G; o: number }> = ({ g, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {range(7).flatMap((j) =>
        range(7).map((i) => {
          const x = i - 3, y = j - 3;
          const q = heatV(x, y) / 4900;
          if (q === 0) return null;
          const [cx, cy] = px(g, x, y);
          return <circle key={`${i}-${j}`} cx={cx} cy={cy} r={10 + 16 * q} fill={PUR} fillOpacity={0.12 + 0.88 * Math.pow(q, 1.6)} />;
        }),
      )}
    </g>
  );

export const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 150} y={p[1] - 80} width={300} height={160} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <div style={{ background: C.bg, padding: '0 6px', height: 150, display: 'flex', alignItems: 'center' }}><Tex tex={tex} size={size} color={color} /></div>
      </div>
    </foreignObject>
  );

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 44, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Four arrows out of grid point `at`, each with its 1/4 label (labels from `lo`). */
export const Arrows4: React.FC<{ g: G; at: Pt; f: number; start: number; lo?: number; len?: number }> = ({ g, at, f, start, lo, len = 0.8 }) => {
  const o = px(g, at[0], at[1]);
  const dirs: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  return (
    <>
      {dirs.map(([dx, dy], i) => {
        const p = ease(f, start + i * 5, 10);
        const b: Pt = [o[0] + dx * g.u * len, o[1] - dy * g.u * len];
        const lp: Pt = [o[0] + dx * g.u * (len + 0.32), o[1] - dy * g.u * (len + 0.66)];
        return (
          <g key={i}>
            {lo !== undefined && <TexL p={lp} tex={'\\dfrac14'} size={44} o={ease(f, lo + i * 4, 8)} />}
            <Arr a={o} b={b} color={C.ink} w={7} p={p} />
          </g>
        );
      })}
    </>
  );
};

/** Coin with two faces, in an SVG. */
export const CoinSvg: React.FC<{ p: Pt; color: string; top?: string; bottom?: string; r?: number; o?: number; size?: number }> = ({ p, color, top, bottom, r = 100, o = 1, size = 44 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={8} />
      {top ? (
        <>
          <line x1={p[0] - r * 0.6} y1={p[1]} x2={p[0] + r * 0.6} y2={p[1]} stroke={color} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
          <Lbl p={[p[0], p[1] - r * 0.42]} text={top} color={C.ink} size={size} />
          <Lbl p={[p[0], p[1] + r * 0.42]} text={bottom ?? ''} color={C.ink} size={size} />
        </>
      ) : (
        <Lbl p={p} text="?" color={color} size={r * 0.9} />
      )}
    </g>
  );

// ---------- HTML pieces ----------
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 46, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; h?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border = C.line, h, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 28, padding: '20px 32px', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

export const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (s <= 0.01 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${s})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const VALS = ['\\dfrac{35}{512}', '\\dfrac{1225}{16384}', '\\dfrac{175}{2048}', '\\dfrac{1225}{8192}', '\\dfrac{35}{128}'];
/** The five answer choices. `green` = index that turns green from `greenAt`. */
export const ChipRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; green?: number; greenAt?: number; gap?: number }> = ({ x, y, w = 1800, start, green, greenAt = 1e9, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {VALS.map((v, i) => {
        const g = i === green && f >= greenAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${g ? C.green : C.line}`, borderRadius: 20, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={48} color={g ? '#0a8a3f' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const ARROW: Record<string, string> = { N: '↑', E: '→', S: '↓', W: '←' };
export type Cd = { l: string; col: string; start: number } | null;
/** A strip of move cards. A null card is an empty slot; `l: ''` is a lit slot with no move yet. */
export const Strip: React.FC<{ x: number; y: number; cards: Cd[]; w?: number; gap?: number; under?: (i: number) => React.ReactNode }> = ({ x, y, cards, w = 100, gap = 14, under }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cards.map((cd, i) => {
        const s = cd ? pop(f, cd.start) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 120, boxSizing: 'border-box', borderRadius: 18, border: `6px ${cd && cd.l ? 'solid' : 'dashed'} ${cd && s > 0.05 ? cd.col : C.line}`, background: cd && cd.l ? C.card : 'rgba(255,255,255,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${cd ? Math.max(0.01, s) : 1})` }}>
              {cd && cd.l && (
                <>
                  <div style={{ fontSize: 52, fontWeight: 900, color: cd.col, lineHeight: 1 }}>{ARROW[cd.l]}</div>
                  <div style={{ fontSize: 44, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{cd.l}</div>
                </>
              )}
            </div>
            {under && <div style={{ position: 'absolute', left: x + i * (w + gap) - 10, top: y + 130, width: w + 20, textAlign: 'center' }}>{under(i)}</div>}
          </div>
        );
      })}
    </>
  );
};
export const stripCx = (x: number, i: number, w = 100, gap = 14) => x + i * (w + gap) + w / 2;

/** Table of the five N-S / E-W splits. `vals[r]` = frame the routes number appears (or null). */
export const CaseTable: React.FC<{ x: number; y: number; w: number; rowH: number; heads: string[]; vals: (number | null)[]; hl?: number; fs?: number; hs?: number; show?: number; rowAppear?: number[] }> = ({ x, y, w, rowH, heads, vals, hl, fs = 52, hs = 34, show = 0, rowAppear }) => {
  const f = useCurrentFrame();
  const NUMS = [70, 1120, 2520, 1120, 70];
  const cw = [w * 0.28, w * 0.28, w * 0.44];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, show, 12) }}>
      <div style={{ display: 'flex', height: 80, alignItems: 'center', borderBottom: `5px solid ${C.line}` }}>
        {heads.map((h, i) => (
          <div key={i} style={{ width: cw[i], textAlign: 'center', fontSize: hs, fontWeight: 800, color: i === 0 ? PUR : i === 1 ? TEAL : C.ink, lineHeight: 1.1 }}>{h}</div>
        ))}
      </div>
      {range(5).map((r) => (
        <div key={r} style={{ display: 'flex', height: rowH, alignItems: 'center', background: hl === r ? C.violetSoft : 'transparent', borderRadius: 14, borderBottom: `3px solid ${C.line}`, opacity: rowAppear ? ease(f, rowAppear[r], 8) : 1 }}>
          <div style={{ width: cw[0], textAlign: 'center', fontSize: fs, fontWeight: 900, color: PUR }}>{r}</div>
          <div style={{ width: cw[1], textAlign: 'center', fontSize: fs, fontWeight: 900, color: TEAL }}>{4 - r}</div>
          <div style={{ width: cw[2], textAlign: 'center', fontSize: fs + 6, fontWeight: 900, color: C.ink, opacity: vals[r] === null ? 0 : ease(f, vals[r] as number, 10) }}>{NUMS[r]}</div>
        </div>
      ))}
    </div>
  );
};

/** A row of small coin-result chips (blue or orange). */
export const ChipsRow: React.FC<{ x: number; y: number; items: string[]; color: string; start: (i: number) => number; w?: number; gap?: number; dim?: boolean[]; end?: number }> = ({ x, y, items, color, start, w = 82, gap = 8, dim, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <>
      {items.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 64, boxSizing: 'border-box', borderRadius: 16, border: `5px ${t ? 'solid' : 'dashed'} ${color}`, background: t ? `${color}22` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900, color: C.ink, opacity: (dim && dim[i] ? 0.35 : 1) * ease(f, start(i), 8) * out, transform: `scale(${0.8 + 0.2 * ease(f, start(i), 8)})` }}>
          {t}
        </div>
      ))}
    </>
  );
};
