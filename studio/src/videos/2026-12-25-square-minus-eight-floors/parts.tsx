import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-square-minus-eight-floors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const GN = '#0cc281', PU = '#7b61ff', RD = '#ef4343';
/** KaTeX colour wrappers: n and the window green, 8n - 7 purple, rejected red. */
export const gn = (s: string) => `\\textcolor{${GN}}{${s}}`;
export const pu = (s: string) => `\\textcolor{${PU}}{${s}}`;
export const rd = (s: string) => `\\textcolor{${RD}}{${s}}`;
export const FL = '\\lfloor x \\rfloor';

export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; dy?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1000, align = 'center', dy = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y + dy, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, textAlign: align, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 52 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Window dots: filled = counts, hollow ring = does not count. */
export const Filled: React.FC<{ cx: number; cy: number; r?: number; color?: string; o?: number }> = ({ cx, cy, r = 14, color = GN, o = 1 }) => (o > 0 ? <circle cx={cx} cy={cy} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} /> : null);
export const Ring: React.FC<{ cx: number; cy: number; r?: number; color?: string; o?: number }> = ({ cx, cy, r = 14, color = GN, o = 1 }) => (o > 0 ? <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={color} strokeWidth={6} opacity={o} /> : null);

/** Active window strip: filled dot at lo (n^2), hollow ring at hi ((n+1)^2), purple marker at val, to scale. */
export const Strip: React.FC<{ x: number; y: number; len?: number; lo: number; hi: number; val: number; start: number; end?: number; markAt?: number; valLabel?: string; name?: string }> = ({ x, y, len = 360, lo, hi, val, start, end, markAt, valLabel, name }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const frac = (val - lo) / (hi - lo);
  const mx = x + frac * len;
  const mo = ease(f, markAt ?? start + 10, 10);
  return (
    <>
      <Svg>
        <g opacity={o}>
          <line x1={x} y1={y} x2={x + len} y2={y} stroke={GN} strokeWidth={12} strokeLinecap="round" />
          <Filled cx={x} cy={y} r={17} />
          <Ring cx={x + len} cy={y} r={17} />
          <g opacity={mo}>
            <path d={`M${mx} ${y - 12} l-16 -30 h32 z`} fill={PU} />
            <rect x={mx - 5} y={y - 80} width={10} height={40} fill={PU} />
          </g>
        </g>
      </Svg>
      <Lbl x={x} y={y + 34} w={200} align="center" size={48} color={GN} start={start} end={end}>{lo}</Lbl>
      <Lbl x={x + len} y={y + 34} w={200} align="center" size={48} color={GN} start={start} end={end}>{hi}</Lbl>
      <Lbl x={mx} y={y - 150} w={340} align="center" size={48} color={PU} start={markAt ?? start + 10} end={end}>{valLabel ?? `${val}`}</Lbl>
      {name && <Lbl x={x + len / 2} y={y + 100} w={500} align="center" size={44} color={C.muted} start={start} end={end}>{name}</Lbl>}
    </>
  );
};

/** The top equation that stays through sol1-stop. */
export const TopEq: React.FC<{ start?: number; y?: number; x?: number }> = ({ start = 0, y = 124, x = 1000 }) => (
  <TexAt x={x} y={y} w={800} size={64} start={start} tex={`\\boxed{x^2=${pu('8n-7')}}`} />
);

/** Number line of whole numbers 0..9 (rule two scenes); `state(k)` -> 'keep' | 'grey' | 'out' per dot. */
export const NL_X = (k: number) => 360 + 130 * k;
export const WholeLine: React.FC<{ y: number; start: number; state: (k: number, f: number) => 'keep' | 'grey' | 'out' }> = ({ y, start, state }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <>
      <Svg>
        <g opacity={o}>
          <line x1={NL_X(0) - 50} y1={y} x2={NL_X(9) + 50} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          {Array.from({ length: 10 }, (_, k) => {
            const s = state(k, f);
            return <circle key={k} cx={NL_X(k)} cy={y} r={s === 'keep' ? 20 : 15} fill={s === 'keep' ? GN : s === 'out' ? RD : '#c8ccd6'} stroke="#fff" strokeWidth={3} />;
          })}
        </g>
      </Svg>
      {Array.from({ length: 10 }, (_, k) => <Lbl key={k} x={NL_X(k)} y={y + 30} w={100} align="center" size={48} color={C.ink} start={start}>{k}</Lbl>)}
    </>
  );
};

export const Chooser: React.FC<{ x: number; y: number; w: number; vals: string[]; litD?: number; size?: number }> = ({ x, y, w, vals, litD = NEVER, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {vals.map((v, i) => {
        const d = i === 3 ? ease(f, litD, 10) : 0;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.1 * d})`, background: d > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${d > 0 ? C.green : C.line}`, borderRadius: 20, padding: '4px 20px', display: 'flex', gap: 10, alignItems: 'center', fontSize: size, fontWeight: 900, color: C.ink }}>
            <span style={{ color: d > 0 ? C.green : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
