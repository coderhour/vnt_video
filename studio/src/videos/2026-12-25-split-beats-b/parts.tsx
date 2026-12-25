import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-split-beats-b';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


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


// ---------------------------------------------------------------- shared pieces for this video
export const PUR = C.violet; // a
export const GRN = C.primary; // b
export const XC = C.blue; // x
export const AX = C.amber; // a - x

export const Coin: React.FC<{ x: number; y: number; r?: number; o?: number; ring?: boolean }> = ({ x, y, r = 40, o = 1, ring }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={ring ? '#fff' : C.amber} stroke="#d98200" strokeWidth={5} />
    {!ring && <circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />}
  </g>
);

/** The question card. marks = frames at which the three highlights sweep in. */
export const QC: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 46, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>
      <Tex tex="a" size={size} color={PUR} /> and <Tex tex="b" size={size} color={GRN} /> are integers <Mark on={marks[0]}>from 1 to 10</Mark>.
    </div>
    <div>
      How many <Mark on={marks[1]}>ordered pairs</Mark> <Tex tex="(a,b)" size={size} /> let <Mark on={marks[1] + 12}>at least one integer <Tex tex="x" size={size} /></Mark> satisfy
    </div>
    <div style={{ textAlign: 'center' }}>
      <Mark on={marks[2]}>
        <Tex tex="x^2-ax+b<0" size={size * 1.7} />
      </Mark>
    </div>
  </div>
);

export const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ textAlign: 'center' }}>{children}</div>;

export type TRow = { a: number; split: string; best: number; start: number; pairsAt: number };
/** The table by rows: a | best split | best product | one cell per b | pairs. */
export const BTable: React.FC<{ rows: TRow[]; B: number; y0?: number; cell?: number }> = ({ rows, B, y0 = 200, cell = 56 }) => {
  const f = useCurrentFrame();
  const cx0 = 720;
  const H = 62;
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: y0 - 58, width: 100, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted }}>a</div>
      <div style={{ position: 'absolute', left: 370, top: y0 - 58, width: 200, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted }}>best split</div>
      <div style={{ position: 'absolute', left: 580, top: y0 - 58, width: 120, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted }}>product</div>
      {Array.from({ length: B }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: cx0 + k * cell, top: y0 - 54, width: cell, textAlign: 'center', fontSize: 34, fontWeight: 800, color: GRN }}>{k + 1}</div>
      ))}
      <div style={{ position: 'absolute', left: cx0 + B * cell + 10, top: y0 - 58, width: 110, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted }}>pairs</div>
      {rows.map((r, i) => {
        const o = ease(f, r.start, 10);
        if (o <= 0) return null;
        const y = y0 + i * H;
        const cnt = Math.min(B, Math.max(0, r.best - 1));
        const txt: React.CSSProperties = { position: 'absolute', top: y + 4, height: H - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' };
        return (
          <div key={r.a} style={{ opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>
            <div style={{ ...txt, left: 250, width: 100, color: PUR }}>{r.a}</div>
            <div style={{ ...txt, left: 370, width: 200, color: C.ink }}>{r.split}</div>
            <div style={{ ...txt, left: 580, width: 120, color: C.ink }}>{r.best}</div>
            {Array.from({ length: B }, (_, k) => {
              const b = k + 1;
              const on = b < r.best;
              const tie = b === r.best;
              const g = on ? ease(f, r.start + 8 + k * 2, 8) : 0;
              return (
                <div key={k} style={{ position: 'absolute', left: cx0 + k * cell + 3, top: y + 6, width: cell - 6, height: H - 12, boxSizing: 'border-box', borderRadius: 12, background: g > 0 ? GRN : tie ? '#fff' : C.line, border: tie ? `5px solid ${C.red}` : undefined, opacity: g > 0 ? 0.4 + 0.6 * g : 1 }} />
              );
            })}
            <div style={{ ...txt, left: cx0 + B * cell + 10, width: 110, color: C.green, opacity: ease(f, r.pairsAt, 8) }}>{cnt}</div>
          </div>
        );
      })}
    </>
  );
};

/** y = (x - r1)(x - r2), 300 px per unit, centred at (cx, cy). Shaded dip between the roots; hollow red dots on the zeros. */
export const Dip: React.FC<{ r1: number; r2: number; cx: number; cy: number; start: number; end?: number }> = ({ r1, r2, cx, cy, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const S = 300;
  const m = (r1 + r2) / 2;
  const px = (x: number) => cx + S * (x - m);
  const py = (y: number) => cy - S * y;
  const g = (x: number) => (x - r1) * (x - r2);
  const xs = Array.from({ length: 49 }, (_, i) => m - 1.2 + (2.4 * i) / 48);
  const curve = xs.map((x) => `${px(x)},${py(g(x))}`).join(' ');
  const dip = Array.from({ length: 21 }, (_, i) => r1 + ((r2 - r1) * i) / 20).map((x) => `${px(x)},${py(g(x))}`).join(' ');
  return (
    <g opacity={o}>
      <clipPath id={`dip${r1}`}><rect x={cx - 400} y={cy - 190} width={800} height={380} rx={20} /></clipPath>
      <rect x={cx - 400} y={cy - 190} width={800} height={380} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
      <line x1={cx - 380} y1={cy} x2={cx + 380} y2={cy} stroke={C.muted} strokeWidth={3} />
      <polygon points={`${px(r1)},${py(0)} ${dip} ${px(r2)},${py(0)}`} fill={C.primarySoft} stroke="none" />
      <polyline clipPath={`url(#dip${r1})`} points={curve} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      {[r1, r2].map((r) => (
        <g key={r}>
          <circle cx={px(r)} cy={py(0)} r={15} fill="#fff" stroke={C.red} strokeWidth={6} />
          <text x={px(r)} y={cy + 62} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{r}</text>
        </g>
      ))}
    </g>
  );
};
