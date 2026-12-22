import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';

export const SLUG = '2026-12-22-swapped-coefficients-signs';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GA = '#0cc281'; // a
export const GB = '#7b61ff'; // b
export const RED = '#ef4343';
export const OK = '#21c45d';
export const GREY = '#c3c9d6';
export const HL = '#fff0a8';

/** coloured letters for KaTeX */
export const A = '{\\color{#0cc281}a}';
export const B = '{\\color{#7b61ff}b}';
export const hl = (s: string) => `\\colorbox{${HL}}{$${s}$}`;
export const red = (s: string) => `{\\color{#ef4343}${s}}`;
export const grn = (s: string) => `{\\color{#21c45d}${s}}`;

export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; start: number; end?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, w = 800, size = 44, color = C.ink, weight = 800, start, end, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 60, start, end, color = C.ink, w = 900, align = 'left',
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Two versions of one row: `a` until `at`, then `b` (crossfade). */
export const TexSwap: React.FC<{ x: number; y: number; a: string; b: string; swap: number; size?: number; start: number; end?: number; w?: number }> = ({ x, y, a, b, swap, size = 60, start, end, w = 900 }) => {
  const f = useCurrentFrame();
  const s = ease(f, swap, 10);
  return (
    <>
      <TexRow x={x} y={y} tex={a} size={size} start={start} end={Math.min(end ?? 99999, swap + 8)} w={w} />
      {s > 0 && <TexRow x={x} y={y} tex={b} size={size} start={swap} end={end} w={w} />}
    </>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color, fill = C.card, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, borderRadius: 26, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `6px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, solid = true, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** Green boxed result. */
export const BoxTex: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string }> = ({ x, y, tex, size = 64, start, end, color = OK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', border: `6px solid ${color}`, background: `${color}1f`, borderRadius: 20, padding: '4px 26px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** ✓ / ✗ disc. */
export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 60 60">
      <circle cx={30} cy={30} r={30} fill={col} />
      {ok ? <path d="M16 31 L26 41 L45 20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M19 19 L41 41 M41 19 L19 41" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------------------------------------------------------------- question card
export type QStep = { r1: number; r2: number; r3: number; mark?: number };
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size?: number; q: QStep }> = ({ x, y, w, size = 56, q }) => {
  const f = useCurrentFrame();
  const m = q.mark !== undefined && f >= q.mark;
  const row = (start: number, tex: string, key: string) => <div key={key} style={{ ...fadeUp(f, start, 12), whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={tex} size={size} /></div>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {row(q.r1, `\\text{Integers }1\\le ${A}\\le20\\text{ and }1\\le ${B}\\le20.`, 'a')}
      {row(q.r2, `${A}x+${B}y=1\\qquad ${B}x+${A}y=2`, 'b')}
      {row(q.r3, `\\text{How many ordered pairs }(${A},${B})\\text{ have a solution}`, 'c')}
      {row(q.r3, m ? `\\text{with }${hl('x\\ge0\\text{ and }y\\ge0')}\\text{ ?}` : `\\text{with }x\\ge0\\text{ and }y\\ge0\\text{ ?}`, 'd')}
    </div>
  );
};

export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.3)', transformOrigin: `${x}px ${y}px` }}>
    <Choices x={x} y={y} start={start} items={['180', '200', '220', '380', '400']} />
  </div>
);

// ---------------------------------------------------------------- the (a, b) grid
export const gx = (a: number) => 140 + 36 * (a - 1);
export const gy = (b: number) => 800 - 36 * (b - 1);

export type GridProps = {
  start: number;
  k?: number; // regions a >= k b and b >= k a
  crossAt?: number;
  t1?: (a: number, b: number) => number; // frame when a >= k b dot lights
  t2?: (a: number, b: number) => number; // frame when b >= k a dot lights
  line1?: number;
  line2?: number;
  flash?: { kind: 'boundary' | 'diag'; from: number; to: number };
  end?: number;
};

export const Grid: React.FC<GridProps> = ({ start, k = 2, crossAt, t1, t2, line1, line2, flash, end }) => {
  const f = useCurrentFrame();
  const vis = 1 - (end === undefined ? 0 : ease(f, end, 10));
  const fl = flash && f >= flash.from && f <= flash.to ? 0.5 + 0.5 * Math.sin(((f - flash.from) / 30) * Math.PI * 4 - Math.PI / 2) : 0;
  const dots = range(20).flatMap((i) => range(20).map((j) => ({ a: i + 1, b: j + 1 })));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={vis}>
          {dots.map(({ a, b }) => {
            const o = ease(f, start + (a + b) * 0.7, 8);
            if (o <= 0) return null;
            const cx = gx(a), cy = gy(b);
            const diag = a === b;
            const in1 = a !== b && a >= k * b;
            const in2 = a !== b && b >= k * a;
            const bnd = a === k * b || b === k * a;
            if (diag && crossAt !== undefined && f >= crossAt) {
              const s = ease(f, crossAt + a * 0.8, 8);
              const r = 9 + (flash?.kind === 'diag' ? 5 * fl : 0);
              return <path key={`${a}-${b}`} d={`M${cx - r} ${cy - r} L${cx + r} ${cy + r} M${cx + r} ${cy - r} L${cx - r} ${cy + r}`} stroke={RED} strokeWidth={5 + (flash?.kind === 'diag' ? 2 * fl : 0)} strokeLinecap="round" opacity={s} />;
            }
            let fill = GREY, r = 10;
            const l1 = in1 && t1 ? ease(f, t1(a, b), 6) : 0;
            const l2 = in2 && t2 ? ease(f, t2(a, b), 6) : 0;
            if (l1 > 0) { fill = GA; r = 10 + 3 * l1; }
            if (l2 > 0) { fill = GB; r = 10 + 3 * l2; }
            if (flash?.kind === 'boundary' && bnd && fl > 0) { fill = RED; r = 12 + 5 * fl; }
            return <circle key={`${a}-${b}`} cx={cx} cy={cy} r={r * o} fill={fill} />;
          })}
          {line1 !== undefined && (
            <line x1={gx(k)} y1={gy(1)} x2={gx(20)} y2={gy(20 / k)} stroke={GA} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" opacity={ease(f, line1, 12)} />
          )}
          {line2 !== undefined && (
            <line x1={gx(1)} y1={gy(k)} x2={gx(20 / k)} y2={gy(20)} stroke={GB} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" opacity={ease(f, line2, 12)} />
          )}
        </g>
      </svg>
      <div style={{ opacity: vis * ease(f, start, 14) }}>
        {[1, 10, 20].map((n) => (
          <div key={`x${n}`} style={{ position: 'absolute', left: gx(n) - 40, top: 806, width: 80, textAlign: 'center', fontSize: 48, lineHeight: 1, fontWeight: 800, color: C.muted }}>{n}</div>
        ))}
        {[1, 10, 20].map((n) => (
          <div key={`y${n}`} style={{ position: 'absolute', left: 40, top: gy(n) - 24 + (n === 20 ? 22 : 0), width: 80, textAlign: 'right', fontSize: 48, lineHeight: 1, fontWeight: 800, color: C.muted }}>{n}</div>
        ))}
        <div style={{ position: 'absolute', left: 850, top: 790, fontSize: 60, fontWeight: 900, color: GA, fontStyle: 'italic' }}>a</div>
        <div style={{ position: 'absolute', left: 62, top: 166, fontSize: 60, fontWeight: 900, color: GB, fontStyle: 'italic' }}>b</div>
      </div>
    </>
  );
};
