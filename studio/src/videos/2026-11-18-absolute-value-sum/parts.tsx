import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-absolute-value-sum';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export { Stage };

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const INK = C.ink;
export const BLU = C.blue;
export const VIO2 = '#a592ff';
export const MINUS = '−';

/** Frame (in the scene) where `word` is spoken, estimated from its position in the line's text. */
export const W = (scene: Scene, i: number, word: string, off = 0) => {
  const t = scene.lines[i].text;
  const k = t.indexOf(word);
  return at(scene, i, Math.min(0.97, Math.max(0, (k < 0 ? 0 : k) / t.length + off)));
};

const win = (f: number, a: number, b?: number, d = 8) => (a < 0 ? 1 : ease(f, a, d)) * (b === undefined ? 1 : 1 - ease(f, b, d));

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
export const SVis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o < 0.002) return null;
  return <g opacity={o}>{children}</g>;
};

export const Card: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** A row of maths centred (or left-aligned) at (x, y), fading in at `start` and out at `end`. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 60, color = C.ink, center = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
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

/** Round answer badge (no sound: the chime is placed separately, at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.54, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** A red strike line that draws across its children from `start`. */
export const Strike: React.FC<{ start: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, children, style }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'relative', display: 'inline-block', ...style }}>
      <div style={{ opacity: 1 - 0.45 * p }}>{children}</div>
      {p > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 8, marginTop: -4, width: `calc(${p * 100}% + 12px)`, background: ERR, borderRadius: 4 }} />}
    </div>
  );
};

// ---------- the number line ----------
export const X = (n: number) => 928 + 64 * n;
export const LY = 560;
export const rowY = (i: number, dy = 0) => 240 + 50 * i + dy;

export type Lab = { i: number; a: number; b?: number; text: string; color?: string };

/** Piecewise pin position: keys = [frame, value], each jump slides over `dur` frames. */
export const pinPos = (f: number, keys: [number, number][], dur = 10) => {
  let k = 0;
  for (let j = 1; j < keys.length; j++) if (keys[j][0] <= f) k = j;
  if (k === 0) return keys[0][1];
  const prev = keys[k - 1][1];
  return prev + (keys[k][1] - prev) * ease(f, keys[k][0], dur);
};

export const NumLine: React.FC<{ dy?: number; start?: number; pts: { v: number; s: number }[]; zero?: boolean; rings?: { v: number; a: number; b?: number; color?: string }[]; hideLabels?: number[] }> = ({ dy = 0, start = -1, pts, zero = true, rings = [], hideLabels = [] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const y = LY + dy;
  const o = start < 0 ? 1 : ease(f, start, 14);
  return (
    <g>
      <g opacity={o}>
        <line x1={X(-12)} x2={X(14)} y1={y} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {range(27).map((k) => (
          <line key={k} x1={X(k - 12)} x2={X(k - 12)} y1={y - 9} y2={y + 9} stroke={C.ink} strokeWidth={2.5} opacity={0.55} />
        ))}
        {zero && (
          <text x={X(0)} y={y + 70} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>
            0
          </text>
        )}
      </g>
      {rings.map((r, i) => {
        const p = win(f, r.a, r.b, 10);
        if (p < 0.01) return null;
        return <circle key={i} cx={X(r.v)} cy={y} r={14 + 16 * p} fill="none" stroke={r.color ?? C.amber} strokeWidth={9} opacity={p} />;
      })}
      {pts.map((p, i) => {
        const s = pop(f, p.s, fps);
        if (f < p.s) return null;
        return (
          <g key={i}>
            <circle cx={X(p.v)} cy={y} r={13 * Math.min(1.2, s)} fill={C.ink} />
            {!hideLabels.includes(i) && (
              <text x={X(p.v)} y={y + 70} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink} opacity={ease(f, p.s, 8)}>
                {p.v < 0 ? MINUS + -p.v : p.v}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Pin: React.FC<{ x: number; dy?: number; label?: string | null; a?: number; b?: number; ghost?: boolean }> = ({ x, dy = 0, label, a = -1, b, ghost }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b, 8) * (ghost ? 0.35 : 1);
  if (o < 0.01) return null;
  const px = X(x);
  const y = LY + dy;
  const w = label ? label.length * 25 + 40 : 0;
  return (
    <g opacity={o}>
      <polygon points={`${px - 26},${y - 46} ${px + 26},${y - 46} ${px},${y - 6}`} fill={VIO} />
      {label && (
        <g>
          <rect x={px - w / 2} y={y - 98} width={w} height={50} rx={25} fill={VIO} />
          <text x={px} y={y - 62} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff">
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

const lw = (t: string, size: number) => t.length * size * 0.56 + 34;

export const Bars: React.FC<{ pts: number[]; pin: number; dy?: number; a?: number; b?: number; lengths?: Lab[]; tags?: Lab[]; colors?: string[]; opacity?: number; guides?: boolean }> = ({
  pts, pin, dy = 0, a = -1, b, lengths = [], tags = [], colors, opacity = 1, guides = true,
}) => {
  const f = useCurrentFrame();
  const o = win(f, a, b, 8) * opacity;
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      {pts.map((p, i) => {
        const x1 = X(pin);
        const x2 = X(p);
        const y = rowY(i, dy);
        const col = colors?.[i] ?? GRN;
        return (
          <g key={i}>
            {guides && <line x1={x2} x2={x2} y1={y} y2={LY + dy - 14} stroke={C.line} strokeWidth={3} strokeDasharray="3 8" />}
            <rect x={Math.min(x1, x2)} y={y - 10} width={Math.abs(x2 - x1)} height={20} rx={10} fill={col} opacity={0.9} />
            <circle cx={x2} cy={y} r={13} fill={C.ink} />
          </g>
        );
      })}
      {lengths.map((l, k) => {
        const p = win(f, l.a, l.b, 8);
        if (p < 0.01) return null;
        const mid = (X(pin) + X(pts[l.i])) / 2;
        const y = rowY(l.i, dy);
        const w = lw(l.text, 44);
        return (
          <g key={k} opacity={p}>
            <rect x={mid - w / 2} y={y - 24} width={w} height={48} rx={14} fill="#fff" stroke={l.color ?? GRN} strokeWidth={3} />
            <text x={mid} y={y + 15} textAnchor="middle" fontSize={44} fontWeight={900} fill={l.color ?? C.ink}>
              {l.text}
            </text>
          </g>
        );
      })}
      {tags.map((t, k) => {
        const p = win(f, t.a, t.b, 8);
        if (p < 0.01) return null;
        const right = pts[t.i] >= pin;
        const x = X(pts[t.i]) + (right ? 28 : -28);
        return (
          <text key={k} x={x} y={rowY(t.i, dy) + 15} textAnchor={right ? 'start' : 'end'} fontSize={46} fontWeight={900} fill={t.color ?? OK} opacity={p}>
            {t.text}
          </text>
        );
      })}
    </g>
  );
};

/** A bracket over [lo, hi] at height y with a flat top and drop ends. */
export const Bracket: React.FC<{ lo: number; hi: number; y: number; color: string; a: number; b?: number; label?: string; labelBelow?: boolean; labelSize?: number }> = ({ lo, hi, y, color, a, b, label, labelBelow, labelSize = 56 }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b, 8);
  if (o < 0.01) return null;
  const p = ease(f, a, 16);
  const x1 = X(lo);
  const x2 = X(hi);
  const mid = (x1 + x2) / 2;
  const half = ((x2 - x1) / 2) * p;
  return (
    <g opacity={o}>
      <path d={`M ${mid - half} ${y + 22} L ${mid - half} ${y} L ${mid + half} ${y} L ${mid + half} ${y + 22}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      {label && (
        <text x={mid} y={labelBelow ? y + 66 : y - 20} textAnchor="middle" fontSize={labelSize} fontWeight={900} fill={color} opacity={ease(f, a + 8, 10)}>
          {label}
        </text>
      )}
    </g>
  );
};

export const Terms: React.FC<{ terms: string[]; size: number; marks?: number[]; gap?: number }> = ({ terms, size, marks, gap = 16 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap' }}>
    {terms.map((t, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap }}>
        {i > 0 && <span style={{ fontSize: size, fontWeight: 700 }}>+</span>}
        {marks ? (
          <Mark on={marks[i]}>
            <Tex tex={t} size={size} />
          </Mark>
        ) : (
          <Tex tex={t} size={size} />
        )}
      </div>
    ))}
  </div>
);

export const TERMS5 = ['|x+9|', '|x+4|', '|x-2|', '|x-5|', '|x-11|'];
export const TERMS4 = ['|x+7|', '|x+2|', '|x-3|', '|x-9|'];

/** The expression strip at the top of the page. */
export const Strip: React.FC<{ start: number; end?: number; terms?: string[]; y?: number; x?: number; size?: number }> = ({ start, end, terms = TERMS5, y = 146, x = 110, size = 52 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <Terms terms={terms} size={size} gap={14} />
    </div>
  );
};

/** Discrete readout box, top right: items = [frame, text | null]; the latest started one shows. */
export const Readout: React.FC<{ items: [number, string | null][]; x?: number; y?: number; w?: number; color?: string; up?: number }> = ({ items, x = 1390, y = 146, w = 470, color = C.ink, up }) => {
  const f = useCurrentFrame();
  let k = -1;
  for (let j = 0; j < items.length; j++) if (items[j][0] <= f) k = j;
  if (k < 0 || items[k][1] === null) return null;
  const s = items[k][0];
  const o = ease(f, s, 6);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 24, padding: '8px 24px', textAlign: 'center', opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <Tex tex={`\\text{total} = ${items[k][1]}`} size={62} />
      {up !== undefined && f >= up && <span style={{ fontSize: 60, fontWeight: 900, color: ERR, opacity: ease(f, up, 8) }}>{'↑'}</span>}
    </div>
  );
};

/** Tinted bands around two groups of points (left and right of the middle). */
export const Bands: React.FC<{ dy?: number; a: number; b?: number; left: [number, number]; right: [number, number]; texts?: [string, string] }> = ({ dy = 0, a, b, left, right, texts = ['2 points', '2 points'] }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b, 10);
  if (o < 0.01) return null;
  const sc = 0.85 + 0.15 * pop(f, a, 30);
  const y = LY + dy;
  const band = (lo: number, hi: number, col: string, soft: string, t: string, k: number) => {
    const x1 = X(lo) - 44;
    const x2 = X(hi) + 44;
    return (
      <g key={k} transform={`translate(${(x1 + x2) / 2} ${y}) scale(${sc}) translate(${-(x1 + x2) / 2} ${-y})`}>
        <rect x={x1} y={y - 50} width={x2 - x1} height={150} rx={34} fill={soft} stroke={col} strokeWidth={5} />
        <text x={(x1 + x2) / 2} y={y + 148} textAnchor="middle" fontSize={50} fontWeight={900} fill={col}>
          {t}
        </text>
      </g>
    );
  };
  return (
    <g opacity={o}>
      {band(left[0], left[1], VIO, C.violetSoft, texts[0], 0)}
      {band(right[0], right[1], BLU, 'rgba(60,131,246,0.14)', texts[1], 1)}
    </g>
  );
};

/** Answer-choice row A-E. `lit` = frame where each choice is lit violet (a pulse), `good` = index lit green from a frame. */
export const ChRow: React.FC<{ x: number; y: number; start: number; size?: number; pulse?: (i: number) => number; good?: [number, number] }> = ({ x, y, start, size = 56, pulse, good }) => {
  const f = useCurrentFrame();
  const vals = [25, 29, 30, 31, 33];
  const p = ease(f, start, 10);
  if (p < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      {vals.map((v, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 26, 10)) : 0;
        const isGood = good && good[0] === i && f >= good[1];
        return (
          <div key={v} style={{ background: isGood ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${isGood ? OK : pu > 0.2 ? VIO : 'transparent'}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.06 * pu})` }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
