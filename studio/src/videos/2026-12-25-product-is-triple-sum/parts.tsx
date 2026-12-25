import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-product-is-triple-sum';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const CX = '#7b61ff', CY = '#0cc281', CZ = '#f59e0b';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

/** Colour the letters x, y, z in a TeX string (commands like \times are left alone). */
export const col = (tex: string) =>
  tex.replace(/(\\[a-zA-Z]+|[xyz])/g, (m) => (m === 'x' ? `{\\color{${CX}}x}` : m === 'y' ? `{\\color{${CY}}y}` : m === 'z' ? `{\\color{${CZ}}z}` : m));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

/** A row of maths, left edge at x (or centred on x). `box` draws a coloured frame; `scale` pulses it. */
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; box?: string; plain?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center, box, plain }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, opacity: o, whiteSpace: 'nowrap', border: box ? `6px solid ${box}` : undefined, borderRadius: 22, padding: box ? '4px 24px' : undefined, background: box ? '#fff' : undefined }}>
      <Tex tex={plain ? tex : col(tex)} size={size} color={color} />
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

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Equation banner: xyz = 3(x+y+z) (k = 3, or 2 for the variant) with x ≤ y ≤ z underneath. */
export const Banner: React.FC<{ x: number; y: number; size: number; k?: number; ineq?: boolean; center?: boolean; pulse?: number; kPulse?: number }> = ({ x, y, size, k = 3, ineq, center, pulse = NEVER, kPulse = NEVER }) => {
  const f = useCurrentFrame();
  const p = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - pulse) / 40)) * Math.PI * 3) * (f >= pulse ? 1 : 0);
  const kp = 1 + 0.35 * Math.sin(Math.min(1, Math.max(0, (f - kPulse) / 40)) * Math.PI * 2) * (f >= kPulse ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', textAlign: 'center' }}>
      <div><Tex tex={`${col('xyz')}=${kp !== 1 ? `{\\color{${C.red}}${k}}` : k}\\left(${col('x+y+z')}\\right)`} size={size} color={C.ink} /></div>
      {ineq && <div style={{ transform: `scale(${p})`, marginTop: 4 }}><Tex tex={col('x\\le y\\le z')} size={size * 0.8} /></div>}
    </div>
  );
};

/** Case tabs x = 1 / 2 / 3: `start[i]` frame each appears, `active(f)` index lit, counts shown from `cstart`. */
export const Tabs: React.FC<{ vals: number[]; x: number; y: number; start: number[]; active: (f: number) => number; count?: (number | null)[]; cstart?: number[] }> = ({ vals, x, y, start, active, count = [], cstart = [] }) => {
  const f = useCurrentFrame();
  const a = active(f);
  return (
    <>
      {vals.map((v, i) => {
        const o = win(f, start[i]);
        if (o <= 0) return null;
        const on = a === i;
        const shown = count[i] != null && f >= (cstart[i] ?? NEVER);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 270, top: y, width: 250, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: o, background: on ? CX : '#fff', color: on ? '#fff' : C.muted, border: `4px solid ${on ? CX : C.line}`, borderRadius: 999, padding: '2px 0', fontSize: 44, fontWeight: 900 }}>
            x = {v}{shown ? `: ${count[i]}` : ''}
          </div>
        );
      })}
    </>
  );
};

export const BoundPill: React.FC<{ start: number; k?: number; x?: number; y?: number }> = ({ start, k = 9, x = 1500, y = 112 }) => (
  <Chip x={x} y={y} color={C.green} solid size={44} start={start}>xy ≤ {k}</Chip>
);

/** Found shelf: chips for found triples along the bottom of the stage, grouped by x. */
export type Found = { t: [number, number, number]; s: number; dim?: boolean };
const SHELF_X = [290, 540, 790, 1090, 1340, 1630];
export const Shelf: React.FC<{ items: (Found & { slot: number })[]; y?: number }> = ({ items, y = 772 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const o = ease(f, it.s, 10);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: SHELF_X[it.slot], top: y, width: 230, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: o * (it.dim ? 0.35 : 1), transform: `scale(${0.7 + 0.3 * o})`, background: '#fff', border: `4px solid ${it.dim ? C.muted : CX}`, borderRadius: 18, fontSize: 40, fontWeight: 900, padding: '4px 0' }}>
            ({it.t.join(', ')})
          </div>
        );
      })}
    </>
  );
};

export type Row = { y: number; z: string; st: 'ok' | 'order' | 'whole'; s: number };
/** Case table: columns y | z | check. Header y ≈ 215, rows 80 px apart, x 960–1840. A failed row turns grey with a red tag. */
export const CaseTable: React.FC<{ rows: Row[]; end?: number; zlabel?: string; start?: number }> = ({ rows, end, zlabel = 'z', start = 0 }) => {
  const f = useCurrentFrame();
  const hd = win(f, start, end);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 215, width: 880, opacity: hd, display: 'flex', fontSize: 40, fontWeight: 900, color: C.muted, borderBottom: `4px solid ${C.line}` }}>
        <div style={{ width: 220 }}>y</div><div style={{ width: 380 }}>{zlabel} = (…) / (…)</div><div>check</div>
      </div>
      {rows.map((r, i) => {
        const o = win(f, r.s, end);
        if (o <= 0) return null;
        const bad = r.st !== 'ok';
        const top = 285 + 80 * i;
        return (
          <div key={i} style={{ position: 'absolute', left: 960, top, width: 880, height: 70, display: 'flex', alignItems: 'center', opacity: o * (bad ? 0.6 : 1), transform: `translateY(${(1 - o) * 12}px)`, filter: bad ? 'grayscale(1)' : undefined }}>
            <div style={{ width: 220 }}><Tex tex={col(`y=${r.y}`)} size={50} /></div>
            <div style={{ width: 380, whiteSpace: 'nowrap' }}><Tex tex={col(r.z)} size={50} /></div>
            {r.st === 'ok' ? <div style={{ position: 'relative', width: 56, height: 56 }}><Mk x={0} y={0} ok start={r.s + 8} /></div> : <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 38, fontWeight: 900, filter: 'none' }}>{r.st === 'order' ? 'order ✗' : 'not whole ✗'}</span>}
          </div>
        );
      })}
    </>
  );
};

/** The full question card (left), used by question / try1 / try2. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[]; k?: number; variant?: boolean }> = ({ x, y, w, size = 48, marks = [NEVER, NEVER, NEVER, NEVER], k = 3 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>Take <Mark on={marks[0]}>positive integers</Mark> <Tex tex={col('x,y,z')} size={size} /> with <Mark on={marks[1]}><Tex tex={col('x\\le y\\le z')} size={size} /></Mark>.</div>
    <div>How many <Mark on={marks[2]}>ordered triples</Mark> satisfy</div>
    <div style={{ textAlign: 'center' }}><Mark on={marks[3]}><Tex tex={`${col('xyz')}=${k}\\left(${col('x+y+z')}\\right)`} size={size + 8} /></Mark>?</div>
  </div>
);

const CH = ['4', '5', '6', '7', '8'];
export const ChoiceRow: React.FC<{ x: number; y: number; light?: (i: number) => number; ok?: number; size?: number; show?: number; hi?: number; dim?: boolean }> = ({ x, y, light = () => NEVER, ok = NEVER, size = 50, show = 0, hi = -1, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: ease(f, show, 10) }}>
      {CH.map((c, i) => {
        const l = ease(f, light(i), 8);
        const g = i === 2 ? ease(f, ok, 10) : 0;
        const h = i === hi ? 1 : 0;
        const colr = g > 0 ? C.green : h ? C.red : C.violet;
        const on = Math.max(l, g, h);
        return (
          <div key={i} style={{ opacity: dim && !on ? 0.6 : 1, transform: `scale(${1 + 0.05 * on})`, background: g > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${on > 0 ? colr : C.line}`, borderRadius: 20, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: on > 0 ? colr : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Chime at a frame (relative to the scene). */
export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Three bars (x, y, z) with the x and y bars stretching to z's length: stretch 0..1. */
export const Bars: React.FC<{ show: number; stretch: (f: number) => number }> = ({ show, stretch }) => {
  const f = useCurrentFrame();
  const L = [100, 170, 330], ys = [300, 410, 520], cols = [CX, CY, CZ], names = ['x', 'y', 'z'];
  const s = stretch(f);
  const o = ease(f, show, 12);
  return (
    <g opacity={o}>
      {range(3).map((i) => {
        const gx = 180 + L[i], full = 180 + L[2];
        return (
          <g key={i}>
            {i < 2 && s > 0 && <rect x={gx} y={ys[i]} width={(full - gx) * s} height={70} rx={14} fill="none" stroke={cols[i]} strokeWidth={5} strokeDasharray="14 10" />}
            <rect x={180} y={ys[i]} width={L[i]} height={70} rx={14} fill={cols[i]} />
            <text x={180 + 26} y={ys[i] + 54} fontSize={52} fontWeight={900} fill="#fff">{names[i]}</text>
          </g>
        );
      })}
    </g>
  );
};
