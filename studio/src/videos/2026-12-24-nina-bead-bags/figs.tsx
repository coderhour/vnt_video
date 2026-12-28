import { useCurrentFrame } from 'remotion';
import { ease, mulberry32, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ERR, OK, VIO } from './parts';

export const RED = '#ef4343';
export const BLU = '#3b82f6';
export const GRE = '#0cc281';
const TAN = '#c9a26b';

/** One bead (inside an <svg>): a ball with a small hole. */
const Bead: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c} stroke="#fff" strokeWidth={r * 0.14} />
    <circle r={r * 0.26} fill="#fff" opacity={0.75} />
  </g>
);

/** An uncountable heap of beads standing on y = `base`; `q` puts a big "?" on it. */
export const Heap: React.FC<{ cx: number; base: number; c: string; s?: number; o?: number; seed?: number; q?: boolean }> = ({ cx, base, c, s = 1, o = 1, seed = 3, q }) => {
  const r = mulberry32(seed);
  // 7 overlapping rows, back (top) to front (bottom), each bead nudged a little
  const beads = range(7).flatMap((k) => {
    const row = 6 - k;
    const n = 14 - 2 * row;
    return range(n).map((i) => ({ x: (i - (n - 1) / 2) * 27 + (r() - 0.5) * 16, y: -20 - row * 29 + (r() - 0.5) * 12 }));
  });
  return (
    <g opacity={o} transform={`translate(${cx} ${base}) scale(${s})`}>
      {beads.map((b, i) => <Bead key={i} x={b.x} y={b.y} r={20} c={c} />)}
      {q && (
        <>
          <circle cy={-92} r={66} fill="#fff" stroke={VIO} strokeWidth={9} />
          <text y={-56} textAnchor="middle" fontSize={104} fontWeight={900} fill={VIO}>?</text>
        </>
      )}
    </g>
  );
};

/** A closed, empty-looking bag tied with a string. */
export const Bag: React.FC<{ x: number; y: number; w: number; h: number; o?: number; hot?: number }> = ({ x, y, w, h, o = 1, hot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 100} ${h / 120})`} opacity={o}>
    <path d="M 30 4 Q 50 12 70 4 L 64 28 Q 98 52 94 92 Q 92 116 68 116 H 32 Q 8 116 6 92 Q 2 52 36 28 Z" fill={hot > 0.5 ? '#ffe9c2' : '#fbf3e4'} stroke={hot > 0.5 ? C.amber : TAN} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 33 28 H 67" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
  </g>
);

const RH = 86; // row height inside an open bag
/** One opened bag seen from the front, made of `parts` equal slices with (red, blue, green) beads per slice.
 *  green = 'k' shows one "k" capsule that splits into "k ÷ parts". `cut` 0→1 pulls the slices apart into smaller bags. */
export const OpenBag: React.FC<{ x: number; y: number; pw?: number; parts: number; red: number; blue: number; green: number | 'k'; cut?: number; on?: [number, number, number] }> = ({ x, y, pw = 200, parts, red, blue, green, cut = 0, on = [1, 1, 1] }) => {
  const W = pw * parts;
  const H = RH * 3 + 40;
  const gap = 34 * cut;
  const dx = (j: number) => (j - (parts - 1) / 2) * gap;
  const row = (j: number, n: number, i: number, c: string) =>
    range(n).map((m) => <Bead key={`${i}${m}`} x={x + j * pw + dx(j) + (pw * (m + 0.5)) / n} y={y + 20 + RH * (i + 0.5)} r={25} c={c} />);
  const cap = (cx: number, w: number, label: React.ReactNode, o: number) => (
    <g opacity={o}>
      <rect x={cx - w / 2} y={y + 24 + RH * 2} width={w} height={RH - 14} rx={34} fill={GRE} />
      <text x={cx} y={y + 24 + RH * 2 + 53} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">{label}</text>
    </g>
  );
  return (
    <g>
      <path d={`M ${x + W / 2 - 90} ${y - 34} Q ${x + W / 2} ${y - 18} ${x + W / 2 + 90} ${y - 34} L ${x + W / 2 + 70} ${y} H ${x + W / 2 - 70} Z`} fill="#fbf3e4" stroke={TAN} strokeWidth={6} opacity={1 - cut} />
      <rect x={x} y={y} width={W} height={H} rx={40} fill="#fbf3e4" stroke={TAN} strokeWidth={7} opacity={1 - cut} />
      {range(parts).map((j) => (
        <g key={j}>
          <rect x={x + j * pw + dx(j)} y={y} width={pw} height={H} rx={34} fill="#fbf3e4" stroke={C.amber} strokeWidth={7} opacity={cut} />
          <g opacity={on[0]}>{row(j, red, 0, RED)}</g>
          <g opacity={on[1]}>{row(j, blue, 1, BLU)}</g>
          {green === 'k'
            ? cap(x + j * pw + dx(j) + pw / 2, pw - 30, <><tspan fontStyle="italic">k</tspan> ÷ {parts}</>, on[2] * cut)
            : <g opacity={on[2]}>{row(j, green, 2, GRE)}</g>}
        </g>
      ))}
      {green === 'k' && cap(x + W / 2, W - 60, <><tspan fontStyle="italic">k</tspan> green</>, on[2] * (1 - cut))}
    </g>
  );
};

export type CardState = { a?: number; cross?: number; ok?: number; flash?: [number, number?]; dim?: number };
/** A row of number cards. a = appears, cross = grey with a red ✗, ok = green glow, flash = amber ring in a window, dim = fades back. */
export const Cards: React.FC<{ items: number[]; x: number; y: number; w: number; h?: number; pitch: number; size?: number; state?: (n: number) => CardState }> = ({ items, x, y, w, h = 116, pitch, size = 64, state }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((n, i) => {
        const s = state ? state(n) : {};
        const p = (a?: number) => (a === undefined ? 0 : ease(f, a, 10));
        const a = s.a === undefined ? 1 : ease(f, s.a, 8);
        const cr = p(s.cross);
        const ok = p(s.ok);
        const fl = s.flash ? p(s.flash[0]) * (1 - p(s.flash[1])) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: x + i * pitch, top: y, width: w, height: h, opacity: a * (1 - 0.65 * p(s.dim)), transform: `scale(${(0.85 + 0.15 * a) * (1 + 0.07 * fl)})` }}>
            <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: cr > 0.5 ? C.muted : C.ink, background: cr > 0.5 ? '#e4e7ee' : ok > 0.02 ? `rgb(${255 - 45 * ok},${255 - 10 * ok},${255 - 32 * ok})` : C.card, border: `${fl > 0.02 || ok > 0.02 ? 7 : 3}px solid ${fl > 0.02 ? C.amber : ok > 0.02 ? OK : C.line}` }}>{n}</div>
            {cr > 0.01 && (
              <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: w / 2 - h / 2, top: 0, width: h, height: h, opacity: cr }}>
                <path d="M 14 14 L 86 86 M 86 14 L 14 86" stroke={ERR} strokeWidth={8} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
