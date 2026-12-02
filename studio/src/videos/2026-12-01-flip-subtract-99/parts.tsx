import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-01-flip-subtract-99';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const ERR = C.red;
export const OK = C.green;
export const PA = C.primary; // letters a, c, e (and + signs)
export const VB = C.violet; // letters b, d (and - signs)
export const LC: Record<string, string> = { a: PA, b: VB, c: PA, d: VB, e: PA };
export const tc = (color: string, s: string) => `\\textcolor{${color}}{${s}}`;
/** Letter coloured by its role. */
export const L = (s: string) => tc(LC[s], s);

/** Frame (in the scene) where `word` is spoken, estimated from its position in the line's text. */
export const W = (scene: Scene, i: number, word: string, last = false) => {
  const t = scene.lines[i].text;
  const k = last ? t.lastIndexOf(word) : t.indexOf(word);
  if (k < 0) throw new Error(`"${word}" not in line ${i} of ${scene.id}`);
  return at(scene, i, Math.min(0.97, Math.max(0, k / t.length)));
};

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color, bg, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg ?? C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, right, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : right ? '-100%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VB, size = 48, center, rot = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  const sc = 1 + 0.25 * (1 - o);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, 0) rotate(${rot}deg) scale(${sc})` }}>
      {children}
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x: number; y: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p < 0.003) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

// ---------- digit tiles ----------
export const xsOf = (cx: number, n: number, w: number, gap = 14) => Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * (w + gap));

const TileBox: React.FC<{ x: number; y: number; w: number; h: number; label: string; fill?: string; opacity?: number; ring?: boolean; z?: number }> = ({ x, y, w, h, label, fill, opacity = 1, ring, z }) => {
  const isLetter = /^[a-e]$/.test(label);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: fill ?? '#fff', border: fill ? 'none' : '4px solid #c9cfdc', color: fill ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.62, fontWeight: 900, opacity, zIndex: z, boxShadow: '0 5px 14px rgba(30,40,80,0.12)', outline: ring ? `6px solid ${C.ink}` : undefined, outlineOffset: 6 }}>
      {isLetter ? <Tex tex={label} size={h * 0.66} color="#fff" /> : label}
    </div>
  );
};

/** A static row of tiles that fades in (staggered). A letter label gets its role colour; digits are white. */
export const TileRow: React.FC<{ cx: number; y: number; labels: string[]; w?: number; h?: number; start?: number; stag?: number; end?: number; fills?: (string | undefined)[]; rings?: number[]; dim?: (i: number, f: number) => number }> = ({ cx, y, labels, w = 110, h = 130, start = -1000, stag = 4, end, fills, rings = [], dim }) => {
  const f = useCurrentFrame();
  const xs = xsOf(cx, labels.length, w);
  return (
    <>
      {labels.map((lab, i) => {
        const o = ease(f, start + i * stag, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (dim ? dim(i, f) : 1);
        if (o < 0.003) return null;
        const fill = fills?.[i] ?? (/^[a-e]$/.test(lab) ? LC[lab] : undefined);
        return <TileBox key={i} x={xs[i]} y={y + (1 - o) * 14} w={w} h={h} label={lab} fill={fill} opacity={o} ring={rings.includes(i)} />;
      })}
    </>
  );
};

/**
 * The mirrored copy of a row: every tile flies from its slot in row 1 (y1) to the mirrored slot in row 2 (y2) along an arc.
 * `fadeAt[srcIndex]` = frame when that tile (a leading zero after the flip) greys out and then vanishes.
 */
export const FlipCopy: React.FC<{ cx: number; y1: number; y2: number; labels: string[]; w?: number; h?: number; start: number; dur?: number; end?: number; fadeAt?: Record<number, number>; fills?: (string | undefined)[] }> = ({ cx, y1, y2, labels, w = 110, h = 130, start, dur = 22, end, fadeAt = {}, fills }) => {
  const f = useCurrentFrame();
  const n = labels.length;
  const xs = xsOf(cx, n, w);
  const p = ease(f, start, dur);
  if (f < start) return null;
  const s = (v: number) => v * v * (3 - 2 * v);
  return (
    <>
      {labels.map((lab, i) => {
        const to = n - 1 - i;
        const e = s(p);
        const dir = i < to ? -1 : i > to ? 1 : 0;
        const x = xs[i] + (xs[to] - xs[i]) * e;
        const y = y1 + (y2 - y1) * e + dir * (h * 0.32) * Math.sin(Math.PI * e);
        let o = end === undefined ? 1 : 1 - ease(f, end, 10);
        let fill = fills?.[i] ?? (/^[a-e]$/.test(lab) ? LC[lab] : undefined);
        const fa = fadeAt[i];
        if (fa !== undefined) {
          const g = ease(f, fa, 10);
          o *= (1 - 0.65 * g) * (1 - ease(f, fa + 22, 12));
          if (g > 0.5) fill = '#c9cfdc';
        }
        if (o < 0.003) return null;
        return <TileBox key={i} x={x} y={y} w={w} h={h} label={lab} fill={fill} opacity={o} z={5} />;
      })}
    </>
  );
};

/** + / - sign badge above or below a tile. `from` -> `to` flips at frame `flipAt`. */
export const Sign: React.FC<{ x: number; y: number; sign: '+' | '-'; start: number; end?: number; size?: number; from?: '+' | '-'; flipAt?: number }> = ({ x, y, sign, start, end, size = 56, from, flipAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  let cur = sign;
  let sx = 1;
  if (from && flipAt !== undefined) {
    const t = ease(f, flipAt, 14);
    cur = t < 0.5 ? from : sign;
    sx = Math.abs(1 - 2 * t) * 0.9 + 0.1;
  }
  const col = cur === '+' ? PA : VB;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.9, fontWeight: 900, lineHeight: 1, opacity: o, transform: `scaleX(${sx})` }}>
      {cur === '+' ? '+' : '−'}
    </div>
  );
};

/** The four length cards (left column) with their tallies. tally[i] = frame when it appears (-1 = already there; undefined = not yet). */
export const LenCards: React.FC<{ start?: number; active?: number; tally: (number | undefined)[]; vals?: string[]; x?: number; y?: number; end?: number }> = ({ start = -100, active, tally, vals = ['9', '9', '900', '94'], x = 56, y = 140, end }) => {
  const f = useCurrentFrame();
  const labels = ['1 digit', '2 digits', '3 digits', '4 digits'];
  return (
    <>
      {labels.map((lab, i) => {
        const t = tally[i];
        const tp = t === undefined ? 0 : t < 0 ? 1 : ease(f, t, 10);
        return (
          <Card key={i} x={x} y={y + i * 128} w={340} h={108} start={start + i * 6} end={end} color={active === i ? VB : undefined} style={{ padding: '0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 44, fontWeight: 800, color: active === i ? VB : C.ink }}>{lab}</span>
            <span style={{ fontSize: 58, fontWeight: 900, color: OK, opacity: tp, transform: `scale(${0.7 + 0.3 * tp})` }}>{vals[i]}</span>
          </Card>
        );
      })}
    </>
  );
};

/** The answer-choice chips. `good` = frame the winner turns green. */
export const CH = ['918', '1012', '1013', '1104', '2025'];
export const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; good?: number; goodIdx?: number; read?: (i: number) => number; end?: number }> = ({ x, y, start, size = 48, good, goodIdx = 1, read, end }) => {
  const f = useCurrentFrame();
  const g = good === undefined ? 0 : ease(f, good, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, alignItems: 'center', opacity: end === undefined ? 1 : 1 - ease(f, end, 10) }}>
      {CH.map((v, i) => {
        const win = i === goodIdx && g > 0.5;
        const rd = read ? ease(f, read(i), 6) * (1 - ease(f, read(i) + 26, 10)) : 0;
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ background: win ? '#e3f7ea' : C.card, border: `5px solid ${win ? OK : rd > 0.2 ? VB : 'transparent'}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', opacity: p * (i === goodIdx ? 1 : 1 - 0.55 * g), transform: `translateY(${(1 - p) * 24}px) scale(${i === goodIdx ? 1 + 0.12 * g : 1})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** A number line from x0 to x1 covering [lo, hi]; it draws itself from `start`. */
export const NumLine: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; end?: number; children?: React.ReactNode }> = ({ x0, x1, y, lo, hi, start, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 20);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (p < 0.003 || o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, background: C.ink, borderRadius: 4 }} />
      {[lo, hi].map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: (i === 0 ? x0 : x1) - 3, top: y - 22, width: 6, height: 44, background: C.ink, opacity: p }} />
      ))}
      <div data-lo={lo} data-hi={hi} />
      {children}
    </div>
  );
};
/** A tick on a NumLine at value v with a label above or below. */
export const NTick: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; v: number; start: number; label: React.ReactNode; up?: boolean; align?: 'left' | 'right' | 'center'; color?: string; size?: number }> = ({ x0, x1, y, lo, hi, v, start, label, up = true, align = 'center', color = VB, size = 52 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  const x = x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const tr = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <>
      <div style={{ position: 'absolute', left: x - 5, top: y - 40 * p, width: 10, height: 80 * p, background: color, borderRadius: 5 }} />
      <div style={{ position: 'absolute', left: x + (align === 'left' ? -8 : align === 'right' ? 8 : 0), top: up ? y - 104 : y + 50, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: p, transform: `translateX(${tr})` }}>{label}</div>
    </>
  );
};
