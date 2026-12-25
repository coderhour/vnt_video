import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { C } from '../../lib/theme';
import { FB, GRN, GREY, RED, VIO } from './kit';

export const BAG = VIO; // bags of 3
export const BOX = C.blue; // boxes of 4
const COOKIE = '#d9a05b';

/** One cookie (circle with chips), centre (x, y). */
export const Cookie: React.FC<{ x: number; y: number; r?: number; grey?: boolean; ring?: string }> = ({ x, y, r = 20, grey, ring }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={grey ? '#d5dae0' : COOKIE} stroke={ring ?? (grey ? GREY : '#8a5a22')} strokeWidth={ring ? 5 : 3} />
    {[[-0.4, -0.3], [0.35, -0.2], [0, 0.45]].map(([a, b], i) => <circle key={i} cx={x + a * r} cy={y + b * r} r={r * 0.14} fill={grey ? GREY : '#6b3b1c'} />)}
  </g>
);

/** A container (bag = rounded sack, box = square) with `n` cookies in 2 columns. Width 100 x height 100 at its (x, y) corner. */
export const Pack: React.FC<{ x: number; y: number; kind: 'bag' | 'box'; n: number; ring?: string; lift?: number[] }> = ({ x, y, kind, n, ring, lift = [] }) => {
  const col = kind === 'bag' ? BAG : BOX;
  const spots: [number, number][] = [[28, 30], [72, 30], [28, 72], [72, 72]];
  const pos = kind === 'bag' ? ([[28, 40], [72, 40], [50, 78]] as [number, number][]) : spots;
  return (
    <g transform={`translate(${x} ${y})`}>
      {kind === 'bag' ? <path d="M18 12 L82 12 Q104 40 98 80 Q96 100 50 100 Q4 100 2 80 Q-4 40 18 12Z" fill={col + '22'} stroke={col} strokeWidth={5} strokeLinejoin="round" /> : <rect x={0} y={0} width={100} height={100} rx={10} fill={col + '22'} stroke={col} strokeWidth={5} />}
      {pos.slice(0, n).map(([a, b], i) => (lift.includes(i) ? null : <Cookie key={i} x={a} y={b} r={17} />))}
      {pos.slice(0, n).map(([a, b], i) => (lift.includes(i) ? <Cookie key={'l' + i} x={a} y={b - 62} r={17} ring={ring ?? RED} /> : null))}
    </g>
  );
};

const Fade: React.FC<{ start: number; end?: number; w: number; h: number; x: number; y: number; children: React.ReactNode }> = ({ start, end, w, h, x, y, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>{children}</svg>
    </div>
  );
};

/** Row of `full` packs of size `s`, then `left` greyed loose cookies. */
export const PackRow: React.FC<{ x: number; y: number; s: 3 | 4; full: number; left?: number; start: number; end?: number }> = ({ x, y, s, full, left = 0, start, end }) => (
  <Fade x={x} y={y} start={start} end={end} w={140 * (full + 1) + left * 50} h={110}>
    {Array.from({ length: full }, (_, i) => <Pack key={i} x={i * 130} y={5} kind={s === 3 ? 'bag' : 'box'} n={s} />)}
    {Array.from({ length: left }, (_, i) => <Cookie key={'g' + i} x={full * 130 + 25 + i * 48} y={55} grey />)}
  </Fade>
);

/** A pile of cookies: `lifted` ringed in red, then `plain`. */
export const Pile: React.FC<{ x: number; y: number; lifted: number; plain: number; start: number; end?: number }> = ({ x, y, lifted, plain, start, end }) => (
  <Fade x={x} y={y} start={start} end={end} w={(lifted + plain) * 50 + 10} h={50}>
    {Array.from({ length: lifted + plain }, (_, i) => <Cookie key={i} x={25 + i * 50} y={25} ring={i < lifted ? RED : undefined} />)}
  </Fade>
);

export const Arrow: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end, color = '#333' }) => (
  <Fade x={x} y={y} start={start} end={end} w={w} h={40}>
    <path d={`M0 20 L${w - 14} 20 M${w - 34} 4 L${w - 10} 20 L${w - 34} 36`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Fade>
);

// ---------------------------------------------------------------- number strips
export type Row = { k: number; a: [number, number]; b: [number, number]; both: number[]; show: number; mark?: number; cross0?: number; none?: string; end?: number };

/** Strips of numbers: bags range on the top line, boxes range below; numbers in both get green. */
export const Strips: React.FC<{ rows: Row[]; x0?: number; y0?: number; cw?: number; ch?: number; pitch?: number }> = ({ rows, x0 = 260, y0 = 140, cw = 90, ch = 62, pitch = 150 }) => (
  <>
    {rows.map((r, ri) => {
      const y = y0 + ri * pitch;
      const cell = (n: number, line: 0 | 1, i: number) => {
        const both = r.both.includes(n);
        const col = line === 0 ? BAG : BOX;
        const isCross = r.cross0 !== undefined && n === 0;
        const s = r.show + i * 3;
        return (
          <FB key={`${line}-${n}`} x={x0 + n * cw} y={y + line * (ch + 6)} start={s} end={r.end}>
            <div style={{ position: 'relative', width: cw - 6, height: ch, boxSizing: 'border-box', borderRadius: 14, background: isCross ? '#e5e8ec' : col, color: isCross ? GREY : '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: `${ch}px` }}>
              {both && <BothGlow start={r.mark ?? r.show + 30} />}
              <span style={{ position: 'relative' }}>{n}</span>
              {isCross && <div style={{ position: 'absolute', left: 6, right: 6, top: ch / 2 - 3, height: 6, background: RED, borderRadius: 3, transform: 'rotate(-14deg)' }} />}
            </div>
          </FB>
        );
      };
      return (
        <span key={r.k}>
          <FB x={30} y={y + 30} start={r.show} end={r.end}><span style={{ fontSize: 48, fontWeight: 900, color: C.ink }}>{r.k} full</span></FB>
          {Array.from({ length: r.a[1] - r.a[0] + 1 }, (_, i) => cell(r.a[0] + i, 0, i))}
          {Array.from({ length: r.b[1] - r.b[0] + 1 }, (_, i) => cell(r.b[0] + i, 1, i))}
          {r.none && <FB x={x0 + 40} y={y + 36} start={r.mark ?? r.show + 30} end={r.end}><span style={{ fontSize: 52, fontWeight: 900, color: RED }}>{r.none}</span></FB>}
        </span>
      );
    })}
  </>
);

const BothGlow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: GRN, opacity: o, color: '#fff', lineHeight: 'inherit' }} />;
};
