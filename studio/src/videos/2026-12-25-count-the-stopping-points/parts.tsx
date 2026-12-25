import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-count-the-stopping-points';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const U = C.primary; // u = green
export const V = C.violet; // v = purple
export const K = C.amber; // k = orange
export const D = C.blue; // d = blue
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Piecewise value over frames: pts = [frame, value][], smooth-eased between neighbours. */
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
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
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

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};


export const GREEN = C.green;
export const T2 = C.primary; // twos
export const T5 = C.violet; // fives
export const RED = C.red;

export const Q_TEXT = (
  <>
    <div>How many <b>different numbers</b> between <Tex tex="0" size={56} /> and <Tex tex="1" size={56} /> can be</div>
    <div>written as <Tex tex="\dfrac{a}{b}" size={64} /> with integers <Tex tex="1\le a<b\le 30" size={56} /> and</div>
    <div>are <b>terminating decimals</b>?</div>
  </>
);

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; sweeps?: number[] }> = ({ x, y, w, size = 48, sweeps = [] }) => {
  const f = useCurrentFrame();
  const sw = (i: number) => (sweeps[i] === undefined ? 0 : ease(f, sweeps[i], 20));
  const hl = (i: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${sw(i) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>How many <span style={hl(1)}><b>different numbers</b></span> between <Tex tex="0" size={size + 6} /> and <Tex tex="1" size={size + 6} /> can be</div>
      <div>written as <Tex tex="\dfrac{a}{b}" size={size + 12} /> with <span style={hl(0)}>integers <Tex tex="1\le a<b\le 30" size={size + 4} /></span> and</div>
      <div>are <span style={hl(2)}><b>terminating decimals</b></span>?</div>
    </div>
  );
};

export const CHOICES = ['31', '43', '51', '58', '82'];
export const Choices5: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number; markC?: number }> = ({ x, y, size = 56, show, markC = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${mk > 0 ? C.green : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mk > 0 ? C.green : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Struck-out number (red cross-through). */
export const Strike: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, children, size = 52, color = C.red }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', textDecoration: 'line-through', textDecorationThickness: 6 }}>{children}</div>
  );
};
