import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import GAPS from './gaps.json';
import { DT, ERR, Fx } from './parts';

export const GA = '#0cc281'; // digit a (outer pair)
export const GB = '#7b61ff'; // digit b (inner pair)
export const GC = '#f59f0a'; // digit c (middle, the fixer)
export const INK = '#333333';
export const GREYC = '#9aa3ad';
const TINT: Record<string, string> = { a: 'rgba(12,194,129,0.13)', b: 'rgba(123,97,255,0.13)', c: 'rgba(245,159,10,0.18)' };
const COL: Record<string, string> = { a: GA, b: GB, c: GC };
export const ROLES = ['a', 'b', 'c', 'b', 'a'];

// ---------- timing from the WAV silence gaps (gaps.json: "scene:line" -> [[start,end]] in line frames) ----------
const voicedMap = (s: Scene, i: number) => {
  const l = s.lines[i];
  const g: number[][] = ((GAPS as Record<string, number[][]>)[`${s.id}:${i}`] ?? []).slice().sort((x, y) => x[0] - y[0]);
  const v: [number, number][] = [];
  let cur = 0;
  for (const [a, b] of g) {
    if (a > cur) v.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (cur < l.frames) v.push([cur, l.frames]);
  return v;
};
const clean = (s: Scene, i: number) => s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
const frameAtFrac = (s: Scene, i: number, q: number) => {
  const v = voicedMap(s, i);
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let t = Math.max(0, Math.min(1, q)) * tot;
  for (const [x, y] of v) {
    if (t <= y - x) return s.lines[i].from + x + t;
    t -= y - x;
  }
  return s.lines[i].from + s.lines[i].frames;
};
const findIdx = (s: Scene, i: number, phrase: string, after?: string) => {
  const txt = clean(s, i).toLowerCase();
  let from = 0;
  if (after) {
    const a = txt.indexOf(after.toLowerCase());
    if (a < 0) throw new Error(`after "${after}" not in ${s.id}:${i}`);
    from = a + after.length;
  }
  const k = txt.indexOf(phrase.toLowerCase(), from);
  if (k < 0) throw new Error(`phrase "${phrase}" not in ${s.id}:${i} (${txt})`);
  return { k, len: txt.length, plen: phrase.length };
};
/** Frame (scene-relative) where `phrase` starts being said in line i (voiced-time estimate). */
export const wf = (s: Scene, i: number, phrase: string, off = 0, after?: string) => {
  const { k, len } = findIdx(s, i, phrase, after);
  return Math.round(frameAtFrac(s, i, k / len)) + off;
};
/** Frame where `phrase` has been said. */
export const we = (s: Scene, i: number, phrase: string, off = 0, after?: string) => {
  const { k, len, plen } = findIdx(s, i, phrase, after);
  return Math.round(frameAtFrac(s, i, (k + plen) / len)) + off;
};
/** Frame where the first real pause (>= 12 frames) after `phrase` ends. */
export const wgap = (s: Scene, i: number, phrase: string) => {
  const e = we(s, i, phrase) - s.lines[i].from;
  const g = ((GAPS as Record<string, number[][]>)[`${s.id}:${i}`] ?? []).find(([a, b]) => a >= e - 12 && b - a >= 12);
  return s.lines[i].from + (g ? g[1] : e);
};
/** Frame where the last voiced segment of line i ends (put answer chimes here). */
export const lineEnd = (s: Scene, i: number) => {
  const v = voicedMap(s, i);
  return s.lines[i].from + v[v.length - 1][1];
};

// ---------- text with a/b/c coloured by role ----------
export const Eq: React.FC<{ s: string; size?: number; color?: string; weight?: number }> = ({ s, size = 72, color = INK, weight = 800 }) => (
  <span style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'pre' }}>
    {s.split(/((?<![A-Za-z])[abc](?![A-Za-z]))/).map((p, i) =>
      /^[abc]$/.test(p) ? (
        <i key={i} style={{ color: COL[p], fontWeight: 900, fontFamily: 'Georgia, "Times New Roman", serif' }}>{p}</i>
      ) : (
        <span key={i}>{p}</span>
      ),
    )}
  </span>
);

/** Absolutely positioned fading Eq. (x, y) = left-middle, or centre with `c`. */
export const At: React.FC<{ x: number; y: number; s: string; size?: number; color?: string; start?: number; end?: number; c?: boolean; weight?: number; style?: React.CSSProperties }> = ({ x, y, s, size = 60, color, start = -99, end, c, weight, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>
    <Fx start={start} end={end}>
      <Eq s={s} size={size} color={color} weight={weight} />
    </Fx>
  </div>
);

/** A row of terms centred at (cx, y); every term has its own start frame (layout is fixed, only opacity changes). */
export const Terms: React.FC<{ cx: number; y: number; items: { s: string; start: number; color?: string }[]; size?: number; gap?: number; end?: number }> = ({ cx, y, items, size = 72, gap = 26, end }) => (
  <div style={{ position: 'absolute', left: cx, top: y, transform: 'translate(-50%,-50%)', display: 'flex', gap, whiteSpace: 'nowrap' }}>
    {items.map((it, i) => (
      <Fx key={i} start={it.start} end={end}>
        <Eq s={it.s} size={size} color={it.color} />
      </Fx>
    ))}
  </div>
);

// ---------- the digit-tile row ----------
export const Pal: React.FC<{
  cx: number; y: number; t: string[]; w?: number; h?: number; size?: number; gap?: number; start?: number; starts?: number[]; end?: number; dashed?: boolean[] | boolean; glow?: number; o?: number;
  tcolor?: (i: number) => string | undefined; bgs?: (string | undefined)[];
}> = ({ cx, y, t, w = 130, h = 150, size = 84, gap = 18, start, starts, end, dashed, o = 1, bgs }) => (
  <>
    {t.map((ch, i) => {
      const r = ROLES[i];
      const isLetter = /^[abc]$/.test(ch);
      const dsh = Array.isArray(dashed) ? dashed[i] : dashed;
      return (
        <DT key={i} x={cx + (i - 2) * (w + gap)} y={y} w={w} h={h} size={size} color={COL[r]} bg={bgs?.[i] ?? TINT[r]} border={COL[r]}
          dashed={dsh} start={starts ? starts[i] : start} end={end} o={o}
          t={isLetter ? <i style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>{ch}</i> : ch} />
      );
    })}
  </>
);

export const tileX = (cx: number, i: number, w = 130, gap = 18) => cx + (i - 2) * (w + gap);

/** + − + − + chips above the tiles. */
const SignChip: React.FC<{ x: number; y: number; s: string; start: number; end?: number; size: number }> = ({ x, y, s, start, end, size }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const col = s === '+' ? GA : ERR;
  return (
    <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: 36, background: '#fff', border: `4px solid ${col}`, color: col, fontSize: size, fontWeight: 900, lineHeight: '62px', textAlign: 'center', opacity: o }}>
      {s}
    </div>
  );
};
export const Signs: React.FC<{ cx: number; y: number; starts: number[]; w?: number; gap?: number; size?: number; end?: number }> = ({ cx, y, starts, w = 130, gap = 18, size = 60, end }) => (
  <>
    {['+', '−', '+', '−', '+'].map((s, i) => (
      <SignChip key={i} x={tileX(cx, i, w, gap)} y={y} s={s} start={starts[i]} end={end} size={size} />
    ))}
  </>
);

/** Mirror arc under the tiles linking tile i and tile j (0-4). */
export const Arc: React.FC<{ cx: number; y: number; i: number; j: number; start: number; color: string; depth?: number; w?: number; h?: number; gap?: number; above?: boolean }> = ({ cx, y, i, j, start, color, depth = 60, w = 130, h = 150, gap = 18, above }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 18);
  const x0 = tileX(cx, i, w, gap);
  const x1 = tileX(cx, j, w, gap);
  const yy = above ? y - h / 2 - 8 : y + h / 2 + 8;
  const d = above ? -depth : depth;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: p }}>
      <path d={`M ${x0} ${yy} Q ${(x0 + x1) / 2} ${yy + 2 * d} ${x1} ${yy}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 14" />
    </svg>
  );
};

// ---------- the (a, b) pair grid ----------
export type Red = { a: number; b: number; at: number };
export const PairGrid: React.FC<{ x0: number; y0: number; dx: number; dy: number; r: number; start: number; stagger?: number; reds?: Red[]; labelSize?: number; rowLabels?: number; colLabels?: number; o?: number }> = ({
  x0, y0, dx, dy, r, start, stagger = 8, reds = [], labelSize = 0, rowLabels, colLabels, o = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(9).map((ai) =>
        range(10).map((b) => {
          const a = ai + 1;
          const red = reds.find((q) => q.a === a && q.b === b);
          const p = ease(f, start + ai * stagger, 10);
          const rp = red ? ease(f, red.at, 8) : 0;
          const rad = r * (1 + 0.45 * rp * (1 - rp) * 2 + 0.25 * rp);
          return (
            <div key={`${a}-${b}`} style={{ position: 'absolute', left: x0 + b * dx - rad, top: y0 + ai * dy - rad, width: rad * 2, height: rad * 2, borderRadius: '50%', background: rp > 0.3 ? ERR : '#cfd5e2', opacity: p }} />
          );
        }),
      )}
      {labelSize > 0 &&
        range(9).map((ai) => (
          <div key={ai} style={{ position: 'absolute', left: x0 - dx - 20, top: y0 + ai * dy - labelSize * 0.62, width: 60, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: GA, opacity: ease(f, rowLabels ?? start, 12) }}>
            {ai + 1}
          </div>
        ))}
      {labelSize > 0 &&
        range(10).map((b) => (
          <div key={b} style={{ position: 'absolute', left: x0 + b * dx - 30, top: y0 - dy - labelSize * 0.4 - 4, width: 60, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: GB, opacity: ease(f, colLabels ?? start, 12) }}>
            {b}
          </div>
        ))}
    </div>
  );
};

/** Answer badge without sound (the chime is placed separately at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 12;
  const s = t <= 0 ? 0 : Math.min(1.12, 0.1 + 1.05 * Math.min(1, t)) - (t > 1 ? Math.min(0.12, (t - 1) * 0.1) : 0);
  if (t <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};
