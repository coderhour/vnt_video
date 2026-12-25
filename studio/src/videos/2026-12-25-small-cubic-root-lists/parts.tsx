import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-small-cubic-root-lists';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const SUM = C.primary;
export const PAIR = C.violet;
export const PROD = '#d97706';
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
export const fmt = (n: number | string) => (typeof n === 'number' && n < 0 ? `−${-n}` : `${n}`);
export const srt = (r: number[]) => [...r].sort((a, b) => b - a);
export const stats = (r: number[]) => {
  const [a, b, c] = r;
  return [a + b + c, a * b + b * c + c * a, a * b * c];
};
export const okAll = (r: number[]) => stats(r).every((v) => Math.abs(v) <= 2);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};

type TP = { x: number; y: number; start: number; end?: number };

export const Lbl: React.FC<TP & { color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<TP & { tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<TP & { color: string; size?: number; solid?: boolean; dim?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, dim = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * dim, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<TP & { w: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** A root list as a card: `{2, 1, −1}`, biggest root first (unless raw). ok/bad adds a mark, dim fades it, dash = empty "?" card. */
export const RootCard: React.FC<TP & {
  roots: (number | string)[]; size?: number; w?: number; state?: 'none' | 'ok' | 'bad' | 'dim' | 'dash' | 'miss'; raw?: boolean; markAt?: number; slideFrom?: number; scale?: number; rot?: number;
}> = ({ x, y, start, end, roots, size = 44, w, state = 'none', raw, markAt, slideFrom = 0, scale = 1, rot = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const width = w ?? Math.round(size * 6.9);
  const list = raw || roots.some((r) => typeof r === 'string') ? roots : srt(roots as number[]);
  const border = state === 'ok' ? C.green : state === 'bad' || state === 'miss' ? C.red : state === 'dash' ? C.muted : C.ink;
  const s = state === 'dash' ? '?' : `{${list.map(fmt).join(', ')}}`;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width, height: size * 1.7, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: state === 'ok' ? 'rgba(33,196,93,0.10)' : state === 'bad' ? 'rgba(239,67,67,0.08)' : '#fff', border: `${state === 'dash' || state === 'miss' ? 4 : 3}px ${state === 'dash' || state === 'miss' ? 'dashed' : 'solid'} ${border}`, borderRadius: size * 0.5, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o * (state === 'dim' ? 0.35 : 1), transform: `translate(${(1 - o) * slideFrom}px, ${(1 - o) * 10}px) scale(${scale}) rotate(${rot}deg)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: state === 'dash' ? C.muted : C.ink }}>
        {s}
      </div>
      {(state === 'ok' || state === 'bad') && <Mk x={x + width - size * 0.45} y={y - size * 0.4} ok={state === 'ok'} start={markAt ?? start + 8} end={end} size={Math.round(size * 0.8)} />}
    </>
  );
};

export const TOK_G = 22;
export const tokCx = (x: number, d: number, i: number) => x + d / 2 + i * (d + TOK_G);
/** Three round tokens in a card. glow = indices that glow `glowColor`; `empty` shows blank tokens with a letter. */
export const Tokens: React.FC<TP & { vals: (number | string)[]; d?: number; glow?: number[]; glowColor?: string; check?: number; empty?: string[] }> = ({ x, y, start, end, vals, d = 110, glow = [], glowColor = C.violet, check, empty }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 22, top: y - 18, width: 3 * d + 2 * TOK_G + 44, height: d + 36, background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: check !== undefined && f >= check ? `5px solid ${C.green}` : `3px solid ${C.line}`, opacity: o, boxSizing: 'border-box' }} />
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (d + TOK_G), top: y, width: d, height: d, borderRadius: '50%', background: glow.includes(i) ? 'rgba(123,97,255,0.18)' : '#f1f3f9', border: `5px solid ${glow.includes(i) ? glowColor : C.ink}`, boxShadow: glow.includes(i) ? `0 0 ${18 + 8 * Math.sin(f / 6)}px ${glowColor}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, opacity: o }}>
          {empty ? <span style={{ color: C.muted }}>{empty[i]}</span> : fmt(v)}
        </div>
      ))}
      {check !== undefined && <Mk x={x + 3 * d + 2 * TOK_G - 10} y={y - 44} ok start={check} size={64} />}
    </>
  );
};

/** One gate: a short number line shaded -2..2 (green); a value outside sits beyond the shading in red with a cross. */
const GateOne: React.FC<{ cx: number; label: string; color: string; scale: number; ticks: boolean; v?: number; vStart?: number; vEnd?: number }> = ({ cx, label, color, scale, ticks, v, vStart = 0, vEnd }) => {
  const f = useCurrentFrame();
  const sp = 64 * scale;
  const y0 = 100 * scale;
  const vo = v === undefined ? 0 : win(f, vStart, vEnd);
  const out = v !== undefined && Math.abs(v) > 2;
  const far = v !== undefined && Math.abs(v) > 4;
  const vx = v === undefined ? 0 : far ? (v > 0 ? 4.7 : -4.7) : v;
  const lo = Math.min(-2.5, vo > 0 && v !== undefined ? vx - 0.4 : -2.5);
  const hi = Math.max(2.5, vo > 0 && v !== undefined ? vx + 0.4 : 2.5);
  return (
    <g transform={`translate(${cx},0)`}>
      <text x={0} y={34 * scale} textAnchor="middle" fontSize={44 * scale} fontWeight={900} fill={color}>{label}</text>
      <line x1={lo * sp} x2={hi * sp} y1={y0} y2={y0} stroke={C.ink} strokeWidth={5 * scale} strokeLinecap="round" />
      <rect x={-2 * sp - 12 * scale} y={y0 - 13 * scale} width={4 * sp + 24 * scale} height={26 * scale} rx={13 * scale} fill="rgba(33,196,93,0.28)" />
      {[-2, -1, 0, 1, 2].map((n) => (
        <g key={n}>
          <line x1={n * sp} x2={n * sp} y1={y0 - 11 * scale} y2={y0 + 11 * scale} stroke={C.ink} strokeWidth={4 * scale} />
          {ticks && <text x={n * sp} y={y0 + 56 * scale} textAnchor="middle" fontSize={34 * scale} fontWeight={800} fill={C.muted}>{fmt(n)}</text>}
        </g>
      ))}
      {v !== undefined && vo > 0 && (
        <g opacity={vo}>
          <circle cx={vx * sp} cy={y0} r={17 * scale} fill={out ? C.red : C.green} />
          {out && <path d={`M${vx * sp - 8 * scale} ${y0 - 8 * scale} l${16 * scale} ${16 * scale} m${-16 * scale} 0 l${16 * scale} ${-16 * scale}`} stroke="#fff" strokeWidth={4 * scale} />}
          {far && (
            <>
              <rect x={vx * sp - 50 * scale} y={y0 - 70 * scale} width={100 * scale} height={44 * scale} rx={22 * scale} fill={C.red} />
              <text x={vx * sp} y={y0 - 38 * scale} textAnchor="middle" fontSize={34 * scale} fontWeight={900} fill="#fff">{fmt(v)}</text>
            </>
          )}
        </g>
      )}
    </g>
  );
};

export type GateVal = { v: number; start: number; end?: number } | undefined;
/** The three gates (sum, pair sum, product) side by side. */
export const Gates: React.FC<TP & { scale?: number; ticks?: boolean; vals?: GateVal[] }> = ({ x, y, start, end, scale = 1, ticks = true, vals = [] }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const GW = 430 * scale;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible' }} width={3 * GW} height={190 * scale}>
      {[['sum', SUM], ['pair sum', PAIR], ['product', PROD]].map(([l, c], i) => (
        <GateOne key={l} cx={GW * (i + 0.5)} label={l} color={c} scale={scale} ticks={ticks} v={vals[i]?.v} vStart={vals[i]?.start} vEnd={vals[i]?.end} />
      ))}
    </svg>
  );
};

/** Case 1 / Case 2 split diagram; `lit` picks the lit case. */
export const CaseBar: React.FC<TP & { lit: 1 | 2; size?: number }> = ({ x, y, start, end, lit, size = 46 }) => (
  <>
    <Chip x={x} y={y} start={start} end={end} color={C.blue} size={size} solid={lit === 1} dim={lit === 1 ? 1 : 0.5}>Case 1: no 0</Chip>
    <Chip x={x + size * 7.6} y={y} start={start} end={end} color={C.blue} size={size} solid={lit === 2} dim={lit === 2 ? 1 : 0.5}>Case 2: has a 0</Chip>
  </>
);

export const CHOICES = ['5', '9', '12', '14', '17'];
/** The five choices. show = frame they appear; marks = per-index {start, color} outlines; markD = frame D turns green. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: number; marks?: { i: number; start: number; end?: number; color: string }[]; markD?: number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, marks = [], markD = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show + i * 4, 12);
        const m = marks.find((q) => q.i === i);
        const mo = m ? win(f, m.start, m.end) : 0;
        const mk = i === 3 ? ease(f, markD, 10) : 0;
        const cc = mk > 0 ? C.green : m?.color ?? C.line;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.05 * Math.max(mo, mk)})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : mo > 0 && m?.color === C.red ? 'rgba(239,67,67,0.10)' : '#fff', border: `5px solid ${mk > 0 || mo > 0 ? cc : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mk > 0 || mo > 0 ? cc : C.muted, fontSize: Math.round(size * 0.7), fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Highlight span: a coloured sweep behind the content from `on` to `off`. */
export const Hl: React.FC<{ on: number; off?: number; color?: string; children: React.ReactNode }> = ({ on, off, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const a = win(f, on, off);
  return (
    <span style={{ background: `linear-gradient(90deg, ${color}55 ${a * 100}%, transparent ${a * 100}%)`, borderRadius: 10, padding: '2px 8px' }}>{children}</span>
  );
};

export const POLY = 'x^3+ax^2+bx+c';
export const BR = '(x-r)(x-s)(x-t)';
const ts = (s: number) => `${s}`;
/** The question card; highlights are keyed to question lines (frames given). */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; hl?: [number, number, number, number, number, number, number, number]; startShow?: number }> = ({ x, y, w, size = 52, hl = [NEVER, NEVER, NEVER, NEVER, NEVER, NEVER, NEVER, NEVER] }) => {
  const T = (t: string) => <Tex tex={t} size={size + 4} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.65, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>How many polynomials <Hl on={hl[0]} off={hl[1]}>{T(POLY)}</Hl>,</div>
      <div>with each of <Hl on={hl[2]} off={hl[3]}>{T('a,\\ b')} and {T('c')} in {T('\\{-2,-1,0,1,2\\}')}</Hl>,</div>
      <div>can be written as <Hl on={hl[4]} off={hl[5]}>{T(BR)}</Hl></div>
      <div>where r, s and t are integers (<Hl on={hl[6]} off={hl[7]}>not necessarily different</Hl>)?</div>
    </div>
  );
};
void ts;
