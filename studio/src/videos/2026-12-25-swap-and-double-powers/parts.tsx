import { staticFile } from 'remotion';
import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-swap-and-double-powers';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const Svg = Stage;
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// colours: a green, b purple, k and m orange, shared base n blue; exponents take the colour of their letter
const col = (c: string) => (s: string) => `{\\color{${c}}${s}}`;
export const A = col('#0cc281')('a');
export const B = col('#7b61ff')('b');
export const K = col(C.amber)('k');
export const M = col(C.amber)('m');
export const N = col(C.blue)('n');
export const amber = col(C.amber);
export const red = col(C.red);
export const EQ = `${A}^{${B}} = ${B}^{2${A}}`;

export const T: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; pop?: boolean }> = ({ x, y, s, e, tex, size = 64, color = C.ink, w = 1500, align = 'center', pop }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  const sc = pop ? 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - s) / 18)) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${sc})`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Lb: React.FC<{ x: number; y: number; s: number; e?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, s, e, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; s: number; e?: number; color: string; size?: number; solid?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, s, e, color, size = 44, solid, w, children }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, textAlign: 'center', boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; s: number; size?: number }> = ({ x, y, ok, s, size = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  if (p <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; s: number; e?: number; border?: string; bg?: string; dim?: number; children: React.ReactNode }> = ({ x, y, w, s, e, border, bg = '#fff', dim = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '10px 30px', fontWeight: 800, border: `5px solid ${border ?? C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o * dim, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

export const Box: React.FC<{ x: number; y: number; w: number; h: number; s: number; e?: number; color?: string; dashed?: boolean }> = ({ x, y, w, h, s, e, color = C.violet, dashed }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o }} />;
};

export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; s: number; e?: number; color?: string }> = ({ x1, y1, x2, y2, s, e, color = C.muted }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  if (o <= 0) return null;
  const p = ease(f, s, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => [ex - 26 * Math.cos(ang + d), ey - 26 * Math.sin(ang + d)].join(',');
  return (
    <Svg>
      <g opacity={o} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        <polyline points={`${hx(0.5)} ${ex},${ey} ${hx(-0.5)}`} />
      </g>
    </Svg>
  );
};

/** The question card (title text + equation), same wording as the question line. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 52, marks = [NEVER, NEVER, NEVER] }) => {
  const f = useCurrentFrame();
  const u = (i: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, marks[i], 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' });
  const glow = (on: number) => ({ filter: `drop-shadow(0 0 ${14 * ease(f, on, 10)}px ${C.amber})` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 32, padding: '22px 36px', textAlign: 'center', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>
        Positive integers <span style={u(0)}><Tex tex={`${A},\\ ${B} > 1`} size={size + 4} /></span> satisfy
      </div>
      <div style={{ ...glow(marks[1]) }}>
        <Tex tex={EQ} size={size + 30} />
      </div>
      <div>
        What is the <span style={u(2)}>sum of <Tex tex={`${A}+${B}`} size={size + 4} /> over all such pairs</span>?
      </div>
    </div>
  );
};

export const Choices5: React.FC<{ x: number; y: number; s: (i: number) => number; size?: number }> = ({ x, y, s, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {['18', '38', '54', '56', '74'].map((v, i) => (
        <div key={i} style={{ opacity: win(f, s(i)), transform: `translateY(${(1 - win(f, s(i))) * 12}px)`, background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

/** Pair chip "(9, 27)" */
export const PairChip: React.FC<{ x: number; y: number; s: number; e?: number; a: number; b: number; grey?: number; size?: number; w?: number }> = ({ x, y, s, e, a, b, grey = 0, size = 56, w = 320 }) => (
  <Card x={x - w / 2} y={y} w={w} s={s} e={e} border={grey ? C.line : C.primary} dim={1 - 0.65 * grey}>
    <div style={{ textAlign: 'center' }}><Tex tex={`(${a},\\ ${b})`} size={size} /></div>
  </Card>
);
