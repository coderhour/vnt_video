import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { AMB, GREY, INK, NEVER, RED, win } from './parts';

export type K = 'A' | 'B' | 'C';
export const COL: Record<K, string> = { A: '#0cc281', B: '#7b61ff', C: '#f59e0b' };
export const TXT: Record<K, string> = { A: '#0a9a66', B: '#6247e6', C: AMB };
export const WORD: Record<K, string> = { A: 'archery', B: 'boating', C: 'climbing' };

/** Activity icon drawn in a ~100x100 box centred on (x, y). */
export const Icon: React.FC<{ k: K; x: number; y: number; s?: number; o?: number; color?: string }> = ({ k, x, y, s = 1, o = 1, color }) => {
  const c = color ?? COL[k];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {k === 'A' && (
        <>
          <path d="M-14 -42 Q34 0 -14 42" fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" />
          <path d="M-14 -42 L-14 42" stroke={c} strokeWidth={4} />
          <path d="M-42 0 L40 0 M40 0 L26 -12 M40 0 L26 12" stroke={c} strokeWidth={8} strokeLinecap="round" fill="none" />
        </>
      )}
      {k === 'B' && (
        <>
          <path d="M-44 8 L44 8 L26 34 L-26 34 Z" fill={c} />
          <path d="M-2 -42 L-2 2 L30 2 Z" fill={c} />
          <path d="M-8 -30 L-8 2 L-34 2 Z" fill={c} opacity={0.6} />
        </>
      )}
      {k === 'C' && <path d="M-48 34 L-12 -26 L6 4 L22 -14 L48 34 Z" fill={c} strokeLinejoin="round" />}
    </g>
  );
};

/** A camper disc (SVG): white, smile, shirt number. `small` = map decoration (r 26, number 30 px). */
export const Camper: React.FC<{ x: number; y: number; n: number; s?: number; o?: number; small?: boolean; ring?: string }> = ({ x, y, n, s = 1, o = 1, small, ring }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${small ? 0.5 : s})`} opacity={o}>
      {ring && <circle r={64} fill="none" stroke={ring} strokeWidth={9} />}
      <circle r={52} fill="#fff" stroke={INK} strokeWidth={5} />
      {!small && (
        <>
          <circle cx={-17} cy={-26} r={5.5} fill={INK} />
          <circle cx={17} cy={-26} r={5.5} fill={INK} />
          <path d="M-21 -11 Q0 6 21 -11" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </>
      )}
      <text y={small ? 4 : 26} textAnchor="middle" dominantBaseline="central" fontSize={small ? 60 : 44} fontWeight={900} fill={INK}>{n}</text>
    </g>
  );
};

/** Position through keyframes [frame, x, y]: eases to each key over 14 frames. */
export const place = (f: number, keys: [number, number, number][]): [number, number] => {
  let [, x, y] = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const k = ease(f, keys[i][0], 14);
    x += (keys[i][1] - x) * k;
    y += (keys[i][2] - y) * k;
  }
  return [x, y];
};
/** A camper that moves along keyframes and fades in at `from` (and out at `to`). */
export const Mv: React.FC<{ n: number; keys: [number, number, number][]; s?: number; from?: number; to?: number; small?: boolean; ring?: string; dim?: number }> = ({ n, keys, s = 1, from = -99, to, small, ring, dim = 1 }) => {
  const f = useCurrentFrame();
  const [x, y] = place(f, keys);
  return <Camper x={x} y={y} n={n} s={s} small={small} ring={ring} o={win(f, from, to) * dim} />;
};

export const Bolt: React.FC<{ x: number; y: number; s?: number; start: number; end?: number }> = ({ x, y, s = 1, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <path transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * pop(f, start))})`} opacity={o} d="M10 -50 L-22 6 L-2 6 L-12 50 L24 -10 L4 -10 Z" fill={RED} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />;
};

/** Sign-up sheet card 340 x 330 centred on (cx, cy). */
export const SheetCard: React.FC<{ k: K; cx: number; cy: number; o?: number; red?: number; redEnd?: number; pulse?: number; fill?: number; label?: string }> = ({ k, cx, cy, o = 1, red = NEVER, redEnd, pulse = NEVER, fill = 0, label }) => {
  const f = useCurrentFrame();
  const p = Math.sin(Math.min(1, Math.max(0, (f - pulse) / 24)) * Math.PI);
  const r = win(f, red, redEnd);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${1 + 0.05 * p}) translate(${-cx} ${-cy})`}>
      <rect x={cx - 170} y={cy - 165} width={340} height={330} rx={26} fill="#fff" stroke={COL[k]} strokeWidth={7} style={{ filter: 'drop-shadow(0 6px 14px rgba(30,40,80,0.10))' }} />
      <path d={`M${cx - 170} ${cy - 105} L${cx - 170} ${cy - 139} Q${cx - 170} ${cy - 165} ${cx - 144} ${cy - 165} L${cx + 144} ${cy - 165} Q${cx + 170} ${cy - 165} ${cx + 170} ${cy - 139} L${cx + 170} ${cy - 105} Z`} fill={COL[k]} fillOpacity={0.18 + 0.1 * ease(f, fill, 10)} />
      <Icon k={k} x={cx - 85} y={cy - 133} s={0.62} />
      <text x={cx + 40} y={cy - 132} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={TXT[k]}>{k}</text>
      {label && <text x={cx} y={cy - 70} textAnchor="middle" fontSize={34} fontWeight={800} fill={TXT[k]}>{label}</text>}
      {r > 0 && <rect x={cx - 176} y={cy - 171} width={352} height={342} rx={30} fill="none" stroke={RED} strokeWidth={9} strokeDasharray="22 14" opacity={r} />}
    </g>
  );
};
/** Camper slot inside a sheet: j-th of n (row of discs at scale .72). */
export const slot = (cx: number, cy: number, j: number, n: number): [number, number] => [cx + (j - (n - 1) / 2) * 96, cy + 55];
export const SHEET_C: Record<K, [number, number]> = { A: [480, 400], B: [960, 400], C: [1440, 400] };

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; children: string; color?: string }> = ({ x, y, start, end, children, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 10})`}>
      <rect x={x - 100} y={y - 28} width={200} height={56} rx={28} fill="#fff" stroke={color} strokeWidth={4} />
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={34} fontWeight={800} fill={color}>{children}</text>
    </g>
  );
};

/** Choice card (icons only). kind e.g. 'A', 'AC'. */
export const ChCard: React.FC<{ kind: string; x: number; y: number; w?: number; h?: number; start?: number; struck?: number; unstrike?: number; grey?: boolean; end?: number; stay?: number }> = ({ kind, x, y, w = 230, h = 170, start = -99, struck = NEVER, unstrike, grey, end, stay = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const sk = ease(f, struck, 8) * (unstrike === undefined ? 1 : 1 - ease(f, unstrike, 4));
  const st = ease(f, stay, 10) * (1 - sk);
  const ks = kind.split('') as K[];
  const gap = 78;
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 14})`}>
      <rect x={x} y={y} width={w} height={h} rx={24} fill={grey || sk > 0.5 ? '#e6e8ee' : '#fff'} stroke={st > 0 ? '#21c45d' : '#c9cedb'} strokeWidth={st > 0 ? 8 : 5} style={{ filter: 'drop-shadow(0 4px 10px rgba(30,40,80,0.08))' }} />
      {ks.map((k, i) => (
        <g key={i}>
          <Icon k={k} x={x + w / 2 + (i - (ks.length - 1) / 2) * gap} y={y + h / 2} s={ks.length > 2 ? 0.62 : 0.78} o={sk > 0.5 ? 0.45 : 1} />
        </g>
      ))}
      {sk > 0 && <line x1={x + 10} y1={y + h - 10} x2={x + 10 + (w - 20) * sk} y2={y + h - 10 - (h - 20) * sk} stroke={RED} strokeWidth={10} strokeLinecap="round" />}
    </g>
  );
};
export const CH5 = ['A', 'B', 'C', 'AC', 'BC'];

/** Round grey answer chips (HTML-free SVG): the five real choices. */
export const CHOICES = ['2610', '2639', '2640', '2851', '3125'];
export const ChoiceChips: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number }> = ({ x, y, start, w = 300 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const o = ease(f, start(i), 10);
        return (
          <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * 12})`}>
            <rect x={x + i * (w + 30)} y={y} width={w} height={90} rx={45} fill="#e9ebf1" stroke="#c9cedb" strokeWidth={4} />
            <text x={x + i * (w + 30) + w * 0.19} y={y + 47} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={800} fill="#8a91a0">{'ABCDE'[i]}</text>
            <text x={x + i * (w + 30) + w * 0.62} y={y + 47} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={INK}>{c}</text>
          </g>
        );
      })}
    </>
  );
};

/** Circle map (brief coordinates). dashX = frame when circle X turns red dashed (NEVER = solid); ends with `dashEnd`. */
export type Dashes = Partial<Record<K, [number, number?][]>>;
export const CircleMap: React.FC<{ dash?: Dashes; labels?: boolean; start?: number; sw?: number }> = ({ dash = {}, labels = true, start = -99, sw = 7 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const cs: [K, number, number, number][] = [['A', 520, 340, 190], ['B', 1000, 340, 190], ['C', 760, 520, 230]];
  return (
    <g opacity={o}>
      {cs.map(([k, x, y, r]) => {
        const dd = Math.max(0, ...(dash[k] ?? []).map(([a, b]) => win(f, a, b)));
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={r} fill={COL[k]} fillOpacity={0.12} stroke={COL[k]} strokeWidth={sw} />
            {dd > 0 && <circle cx={x} cy={y} r={r + 4} fill="none" stroke={RED} strokeWidth={sw + 3} strokeDasharray="26 16" opacity={dd} />}
          </g>
        );
      })}
      {labels && (
        <>
          <Icon k="A" x={170} y={300} s={0.8} /><text x={230} y={305} dominantBaseline="central" fontSize={64} fontWeight={900} fill={TXT.A}>A</text>
          <Icon k="B" x={1150} y={120} s={0.8} /><text x={1210} y={125} dominantBaseline="central" fontSize={64} fontWeight={900} fill={TXT.B}>B</text>
          <Icon k="C" x={1040} y={730} s={0.8} /><text x={1100} y={735} dominantBaseline="central" fontSize={64} fontWeight={900} fill={TXT.C}>C</text>
        </>
      )}
    </g>
  );
};
export const A_ONLY: [number, number][] = [[420, 250], [500, 220], [580, 230], [400, 330], [480, 310]];
export const B_ONLY: [number, number][] = A_ONLY.map(([x, y]) => [1520 - x, y]);
export const C_ONLY: [number, number][] = [[660, 640], [725, 600], [795, 600], [860, 640], [760, 680]];

export const Dash: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, w, h, start, end, color = RED, children, size = 50 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${color}`, borderRadius: 22, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{children}</div>;
};
void GREY;

export const StayRing: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return o > 0 ? <rect x={x} y={y} width={w} height={h} rx={24} fill="none" stroke="#21c45d" strokeWidth={9} opacity={o} /> : null;
};
