import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-two-three-powers-35';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);

export const G = '#0cc281'; // base 2 and m
export const P = '#7b61ff'; // base 3 and n
export const GREY = '#8a91a0';
export const g = (s: string) => `\\textcolor{#0cc281}{${s}}`;
export const p = (s: string) => `\\textcolor{#7b61ff}{${s}}`;
export const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));

export const Box: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start, end, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, ...style }}>
      {children}
    </div>
  );
};
export const T: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 56, color = C.ink, w, align }) => (
  <Box x={x} y={y} start={start} end={end} w={w} align={align}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.violet, size = 52, align, children }) => (
  <Box x={x} y={y} w={w} start={start} end={end} align={align} style={{ boxSizing: 'border-box', background: '#fff', borderRadius: 26, border: `6px solid ${color}`, padding: '14px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    {children}
  </Box>
);
export const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 50, children }) => (
  <Box x={x} y={y} start={start} end={end} style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>
    {children}
  </Box>
);
/** Yellow highlighter on a span while f in [a, b). */
export const Hl: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const on = f >= a && f < b;
  return <span style={{ background: on ? 'rgba(245,159,10,0.35)' : 'transparent', borderRadius: 10, padding: '0 6px' }}>{children}</span>;
};

// ---------------------------------------------------------------- choices
export const CHOICES: [string, string][] = [['A', '75'], ['B', '120'], ['C', '150'], ['D', '300'], ['E', '450']];
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; dx?: number; green?: number; chimeAt?: number }> = ({ x, y, start, dx = 235, green, chimeAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map(([l, t], i) => {
        const o = vis(f, start(i));
        if (o <= 0) return null;
        const gr = l === 'C' && green !== undefined && f >= green;
        return (
          <div key={l} style={{ position: 'absolute', left: x + i * dx, top: y, opacity: o, transform: `translateY(${(1 - o) * 18}px) scale(${gr ? 1.08 : 1})`, display: 'flex', alignItems: 'center', gap: 12, background: gr ? '#dcfce9' : '#fff', border: `5px solid ${gr ? C.green : C.line}`, borderRadius: 22, padding: '8px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: gr ? C.green : C.muted }}>{l}</span>
            <span style={{ fontSize: 56, fontWeight: 900, color: gr ? C.green : C.ink }}>{t}</span>
          </div>
        );
      })}
      {chimeAt !== undefined && (
        <Sequence from={chimeAt} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
    </>
  );
};

// ---------------------------------------------------------------- cycle strips
export const TX = (i: number) => 330 + 104 * (i - 1);
export const YTOP = 330;
export const YBOT = 560;

export type StripProps = {
  y: number; color: string; vals: number[]; cyc: number; label: string; shell: number;
  at: (i: number) => number;
  fade?: (i: number) => number | undefined;
  ring?: (i: number) => [number, string, number?, string?] | undefined;
  drop?: (i: number) => number | undefined;
  spots?: 'above' | 'below'; spotAt?: number; end?: number;
};
export const StripRow: React.FC<StripProps> = ({ y, color, vals, cyc, label, shell, at: atF, fade, ring, drop, spots = 'above', spotAt, end }) => {
  const f = useCurrentFrame();
  const sh = vis(f, shell, end);
  if (sh <= 0) return null;
  const sp = spotAt === undefined ? 0 : ease(f, spotAt, 12);
  const sy = spots === 'above' ? y - 42 - 38 : y + 42 + 38;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: sh }}>
      <div style={{ position: 'absolute', left: 90, top: y - 38, width: 160, textAlign: 'center' }}>
        <Tex tex={label} size={68} color={color} />
      </div>
      {sp > 0 && (
        <div style={{ position: 'absolute', left: 40, top: spots === 'above' ? sy - 52 : sy + 20, width: 220, textAlign: 'center', fontSize: 28, fontWeight: 700, color: GREY, opacity: sp }}>exponent</div>
      )}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => {
        const x = TX(i);
        const a = atF(i);
        const v = f >= a ? ease(f, a, 8) : 0;
        const pale = i > cyc;
        const fd = fade?.(i);
        const fo = fd === undefined ? 0 : ease(f, fd, 10);
        const dr = drop?.(i);
        const dp = dr === undefined ? 0 : ease(f, dr, 14);
        const rg = ring?.(i);
        const ro = rg && f >= rg[0] ? pop(f, rg[0], 30) : 0;
        return (
          <div key={i} style={{ opacity: 1 - dp * 0.9 }}>
            <div style={{ position: 'absolute', left: x - 42, top: y - 42 + dp * 80, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${v > 0 ? color : C.line}`, background: v > 0 ? (pale ? `${color}12` : `${color}2a`) : '#fff', opacity: (v > 0 && pale ? 0.7 : 1) * (1 - fo * 0.75), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: C.ink }}>
              {v > 0 && <span style={{ opacity: v, transform: `scale(${0.6 + 0.4 * v})` }}>{vals[i - 1]}</span>}
            </div>
            {sp > 0 && (
              <div style={{ position: 'absolute', left: x - 42, top: sy - 20, width: 84, textAlign: 'center', fontSize: 36, fontWeight: 700, color: GREY, opacity: sp * (1 - fo * 0.7) }}>{i}</div>
            )}
            {ro > 0 && (
              <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
                <circle cx={x} cy={y + dp * 80} r={52 * ro} fill="none" stroke={rg![2] !== undefined && f >= rg![2]! ? rg![3] : rg![1]} strokeWidth={8} strokeDasharray="16 10" />
              </svg>
            )}
          </div>
        );
      })}
      {Array.from({ length: Math.floor(11 / cyc) }, (_, k) => (k + 1) * cyc).filter((n) => n < 12).map((n) => (
        <div key={n} style={{ position: 'absolute', left: TX(n) + 50, top: y - 56, width: 4, height: 112, background: `${color}88`, borderRadius: 2 }} />
      ))}
    </div>
  );
};

/** Curved link from a bottom tile (spot b) up to a top tile (spot t); bows sideways so it never reads as m = n. */
export const Link: React.FC<{ b: number; t: number; color: string; start: number; bow?: number }> = ({ b, t, color, start, bow = 0 }) => {
  const f = useCurrentFrame();
  const pr = ease(f, start, 18);
  if (pr <= 0) return null;
  const x0 = TX(b), y0 = YBOT - 46, x1 = TX(t), y1 = YTOP + 46;
  const cx = (x0 + x1) / 2 + bow, cy = (y0 + y1) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - pr} />
      <circle cx={x1} cy={y1} r={9 * pr} fill={color} />
      <circle cx={x0} cy={y0} r={9 * pr} fill={color} />
    </svg>
  );
};

/** "÷ 7 ?" test badge. */
export const Badge: React.FC<{ x: number; y: number; n: number; start: number; lit?: number; dim?: number; end?: number }> = ({ x, y, n, start, lit, dim, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const on = lit !== undefined && f >= lit;
  const off = dim !== undefined && f >= dim;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (off ? 0.4 : 1), transform: `scale(${on ? 1.08 : 1})`, background: on ? C.violet : '#fff', color: on ? '#fff' : C.ink, border: `6px solid ${on ? C.violet : C.line}`, borderRadius: 999, padding: '6px 34px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>
      ÷ {n} ?
    </div>
  );
};

/** Pair chip "2 + 5 = 7" (base-2 number green, base-3 purple). */
export const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number }> = ({ x, y, a, b, start, end }) => (
  <Box x={x} y={y} start={start} end={end} style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, padding: '6px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <Tex tex={`${g(String(a))}+${p(String(b))}=${a + b}`} size={60} />
  </Box>
);
