import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FB, GRN, MUTED, NUNITO, RED, VIO, bump, type Pt } from './kit';

export const T = String.raw;
export const HX = 1010;
export const AMBER = C.amber;
export const MAIN = 'HHTTTHTTHH';
export const MAIN_BLOCKS = [[9, 10, 1, 2], [3, 4, 5], [6], [7, 8]];
export const MAIN_GAPS = [2, 5, 6, 8];
export const ROW_BLOCKS = [[1, 2], [3, 4, 5], [6], [7, 8], [9, 10]];
const R0 = 300;

const rad = (d: number) => (d * Math.PI) / 180;
/** Coin i (1..10) centre relative to the ring centre. */
export const cp = (i: number, R = R0): Pt => [R * Math.sin(rad(36 * (i - 1))), -R * Math.cos(rad(36 * (i - 1)))];
/** Gap i (after coin i) centre relative to the ring centre. */
export const gp = (i: number, R = R0): Pt => [R * Math.sin(rad(36 * (i - 1) + 18)), -R * Math.cos(rad(36 * (i - 1) + 18))];
export const RC: Pt = [600, 470];
/** Ring scale: keeps the top coin and gap 10 below the chapter pill. */
export const RS = 0.88;
export const rowP = (i: number): Pt => [348 + 136 * (i - 1), 330];

const FACE: Record<string, { bg: string; fg: string; ring: string }> = {
  H: { bg: '#fbbf24', fg: '#5b3a00', ring: '#d99a0b' },
  T: { bg: '#64748b', fg: '#ffffff', ring: '#475569' },
  _: { bg: '#e5e7eb', fg: '#8a91a0', ring: '#cbd5e1' },
};

export const Coin: React.FC<{ x: number; y: number; face: string; r?: number; o?: number; s?: number; sx?: number; num?: number; halo?: number }> = ({ x, y, face, r = 60, o = 1, s = 1, sx = 1, num, halo = 0 }) => {
  const F = FACE[face] ?? FACE._;
  return (
    <g transform={`translate(${x},${y}) scale(${s * sx},${s})`} opacity={o}>
      {halo > 0.01 && <circle r={r + 14} fill="none" stroke={AMBER} strokeWidth={11} opacity={halo} />}
      <circle r={r} fill={F.bg} stroke={F.ring} strokeWidth={r * 0.1} />
      {face !== '_' ? (
        <text textAnchor="middle" dominantBaseline="central" y={r * 0.04} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.2} fill={F.fg}>
          {face}
        </text>
      ) : (
        num !== undefined && (
          <text textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={r * 0.95} fill={F.fg}>
            {num}
          </text>
        )
      )}
    </g>
  );
};

/** Green band behind the consecutive coins `coins` (clockwise), drawn in ring-local coordinates. p = 0..1 draw progress. */
export const Band: React.FC<{ coins: number[]; p?: number; o?: number; color?: string }> = ({ coins, p = 1, o = 1, color = GRN }) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const n = coins.length;
  const W = 140;
  if (n >= 10) return <circle r={R0} fill="none" stroke={color} strokeWidth={W} opacity={o} pathLength={1} strokeDasharray={`${p} 2`} transform="rotate(-90)" />;
  const a = cp(coins[0]);
  if (n === 1) return <circle cx={a[0]} cy={a[1]} r={(W / 2) * Math.min(1, p * 1.5)} fill={color} opacity={o} />;
  const b = cp(coins[n - 1]);
  const large = (n - 1) * 36 > 180 ? 1 : 0;
  return <path d={`M ${a[0]} ${a[1]} A ${R0} ${R0} 0 ${large} 1 ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={W} strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={`${p} 2`} />;
};

/** Purple change bar across gap i (radial), p = 0..1. */
export const Bar: React.FC<{ g: number; p?: number; o?: number; R?: number; len?: number; w?: number }> = ({ g, p = 1, o = 1, R = R0, len = 66, w = 16 }) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const a = gp(g, R - len);
  const b = gp(g, R - len + 2 * len * p);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
export const Dot: React.FC<{ g: number; o?: number }> = ({ g, o = 1 }) => {
  if (o <= 0.01) return null;
  const a = gp(g);
  return <circle cx={a[0]} cy={a[1]} r={13} fill="#9aa5b1" opacity={o} />;
};
/** Number label near gap i, on the outside of the ring. */
export const GapNum: React.FC<{ g: number; o?: number; text?: string; color?: string }> = ({ g, o = 1, text, color = VIO }) => {
  if (o <= 0.01) return null;
  const a = gp(g, R0 + 90);
  return (
    <text x={a[0]} y={a[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={color} opacity={o}>
      {text ?? g}
    </text>
  );
};
export const Glow: React.FC<{ g: number; o?: number }> = ({ g, o = 1 }) => {
  if (o <= 0.01) return null;
  const a = gp(g);
  return <circle cx={a[0]} cy={a[1]} r={34} fill={AMBER} opacity={0.5 * o} />;
};

/** The coin ring (ring-local children via `under` / `over`). */
export const CoinRing: React.FC<{
  cx?: number;
  cy?: number;
  s?: number;
  faces?: string;
  nums?: boolean;
  o?: number;
  dim?: number[];
  halo?: (i: number) => number;
  sx?: (i: number) => number;
  pop?: (i: number) => number;
  under?: React.ReactNode;
  over?: React.ReactNode;
}> = ({ cx = RC[0], cy = RC[1], s = RS, faces = '__________', nums = false, o = 1, dim = [], halo, sx, pop: pp, under, over }) => (
  <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
    {under}
    {Array.from({ length: 10 }, (_, k) => {
      const i = k + 1;
      const [x, y] = cp(i);
      return <Coin key={i} x={x} y={y} face={faces[k]} o={dim.includes(i) ? 0.22 : 1} halo={halo?.(i) ?? 0} sx={sx?.(i) ?? 1} s={pp?.(i) ?? 1} num={nums ? i : undefined} />;
    })}
    {nums &&
      faces !== '__________' &&
      Array.from({ length: 10 }, (_, k) => {
        const [x, y] = cp(k + 1, 205);
        return (
          <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={MUTED} opacity={dim.includes(k + 1) ? 0.3 : 1}>
            {k + 1}
          </text>
        );
      })}
    {over}
  </g>
);

/** Coins that slide between the ring (k = 1) and the opened row (k = 0), with bands for both states. */
export const Morph: React.FC<{
  faces: string;
  k: number;
  rowBlocks?: number[][];
  ringBlocks?: number[][];
  rowO?: number;
  ringO?: number;
  extra?: { coins: number[]; p: number };
  halo?: (i: number) => number;
  o?: number;
}> = ({ faces, k, rowBlocks = [], ringBlocks = [], rowO = 0, ringO = 0, extra, halo, o = 1 }) => (
  <g opacity={o}>
    {rowO > 0.01 &&
      rowBlocks.map((b, j) => {
        const a = rowP(b[0]);
        const z = rowP(b[b.length - 1]);
        return <rect key={j} x={a[0] - 70} y={a[1] - 70} width={z[0] - a[0] + 140} height={140} rx={70} fill={GRN} opacity={rowO * (1 - k)} />;
      })}
    <g transform={`translate(${RC[0]},${RC[1]}) scale(${RS})`}>
      {ringBlocks.map((b, j) => (
        <Band key={j} coins={b} o={ringO * k} />
      ))}
      {extra && <Band coins={extra.coins} p={extra.p} o={k} />}
    </g>
    {Array.from({ length: 10 }, (_, j) => {
      const i = j + 1;
      const a = rowP(i);
      const b: Pt = [RC[0] + cp(i)[0] * RS, RC[1] + cp(i)[1] * RS];
      const x = a[0] + (b[0] - a[0]) * k;
      const y = a[1] + (b[1] - a[1]) * k;
      return <Coin key={i} x={x} y={y} face={faces[j]} r={56 + (60 * RS - 56) * k} halo={halo?.(i) ?? 0} />;
    })}
  </g>
);

/** A row of coins at a small size (traps scene), absolute coordinates. */
export const MiniRow: React.FC<{ faces: string; x: number; y: number; d?: number; step?: number; halo?: (i: number) => number }> = ({ faces, x, y, d = 64, step = 84, halo }) => (
  <g>
    {faces.split('').map((f, i) => (
      <Coin key={i} x={x + i * step} y={y} face={f} r={d / 2} halo={halo?.(i + 1) ?? 0} />
    ))}
  </g>
);

/** Two-coin pair card (HTML), optional purple bar between the coins and a green/purple frame. */
export const PairCard: React.FC<{ x: number; y: number; a: string; b: string; start: number; bar?: number; frame?: 'chg' | 'same' | 'none'; frameAt?: number; end?: number }> = ({ x, y, a, b, start, bar, frame = "none", frameAt = 0, end }) => {
  const f = useCurrentFrame();
  const fr = ease(f, frameAt, 10);
  const col = frame === 'chg' ? VIO : frame === 'same' ? GRN : C.line;
  const bp = bar !== undefined ? ease(f, bar, 10) : 0;
  return (
    <FB x={x} y={y} start={start} end={end}>
      <div style={{ width: 230, height: 124, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `6px solid ${fr > 0.5 ? col : C.line}`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', position: 'relative' }}>
        <svg width={218} height={112} viewBox="0 0 218 112" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Coin x={58} y={56} face={a} r={46} />
          <Coin x={160} y={56} face={b} r={46} />
          {bp > 0.01 && <line x1={109} y1={56 - 50 * bp} x2={109} y2={56 + 50 * bp} stroke={VIO} strokeWidth={14} strokeLinecap="round" />}
        </svg>
      </div>
    </FB>
  );
};

const CH = [T`\dfrac{9}{2}`, T`\dfrac{2559}{512}`, T`\dfrac{5121}{1024}`, T`\dfrac{2561}{512}`, T`\dfrac{11}{2}`];
/** The five answer chips. Unmarked unless `okAt`. `pulse` = indices that pulse at frame `pulseAt`. */
export const Choices: React.FC<{ x: number; y: number; start: number; w?: number; col?: boolean; stagger?: number; size?: number; pulse?: number[]; pulseAt?: number; okAt?: number }> = ({ x, y, start, w = 860, col = false, stagger = 0, size = 50, pulse = [], pulseAt = 99999, okAt }) => {
  const f = useCurrentFrame();
  const g = okAt !== undefined ? ease(f, okAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: col ? 'column' : 'row', flexWrap: col ? undefined : 'wrap', gap: 14, alignItems: 'flex-start' }}>
      {CH.map((t, i) => {
        const win = i === 3 && g > 0;
        const sc = pulse.includes(i) ? 1 + 0.1 * bump(f, pulseAt, 26) : win ? 1 + 0.08 * g : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * stagger, 10), display: 'flex', alignItems: 'center', gap: 12, background: win ? C.green : C.card, color: win ? '#fff' : C.ink, borderRadius: 20, padding: '20px 24px', boxShadow: pulse.includes(i) && bump(f, pulseAt, 26) > 0 ? `0 0 0 6px ${AMBER}` : '0 4px 14px rgba(30,40,80,0.08)', transform: `${fadeUp(f, start + i * stagger, 10).transform ?? ''} scale(${sc})` }}>
            <span style={{ fontSize: 38, fontWeight: 900, color: win ? '#fff' : MUTED }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- hat ring (variant) ----------
export const HAT: Record<string, string> = { R: '#ef4343', B: '#3c83f6', G: '#16a34a' };
export const kp = (i: number, R = 270): Pt => [R * Math.sin(rad(60 * (i - 1))), -R * Math.cos(rad(60 * (i - 1)))];
export const kg = (i: number, R = 270): Pt => [R * Math.sin(rad(60 * (i - 1) + 30)), -R * Math.cos(rad(60 * (i - 1) + 30))];

export const Kid: React.FC<{ x: number; y: number; hat?: string; s?: number; o?: number; hatP?: number }> = ({ x, y, hat, s = 1, o = 1, hatP = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <circle r={50} fill="#fcd9b6" stroke="#e0a878" strokeWidth={5} />
    <circle cx={-17} cy={-2} r={5.5} fill={C.ink} />
    <circle cx={17} cy={-2} r={5.5} fill={C.ink} />
    <path d="M -17 18 Q 0 32 17 18" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    {hat && hatP > 0.01 && (
      <g transform={`translate(0,${-(1 - hatP) * 30}) scale(${hatP})`} opacity={hatP}>
        <path d="M -52 -30 A 52 56 0 0 1 52 -30 Z" fill={HAT[hat]} />
        <rect x={-66} y={-36} width={132} height={13} rx={6} fill={HAT[hat]} stroke="#fff" strokeWidth={3} />
        <text y={-52} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill="#fff">
          {hat}
        </text>
      </g>
    )}
  </g>
);

export const HatRing: React.FC<{ cx?: number; cy?: number; s?: number; hats?: string; hatAt?: number[]; over?: React.ReactNode; under?: React.ReactNode; o?: number }> = ({ cx = RC[0], cy = RC[1], s = 1, hats = '', hatAt, over, under, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${cx},${cy}) scale(${s})`} opacity={o}>
      {under}
      {Array.from({ length: 6 }, (_, k) => {
        const [x, y] = kp(k + 1);
        return <Kid key={k} x={x} y={y} hat={hats[k]} hatP={hats[k] ? (hatAt ? pop(f, hatAt[k]) : 1) : 0} />;
      })}
      {over}
    </g>
  );
};
export const HatBar: React.FC<{ g: number; p?: number; o?: number }> = ({ g, p = 1, o = 1 }) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const a = kg(g, 270 - 66);
  const b = kg(g, 270 - 66 + 132 * p);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" opacity={o} />;
};

export { RED };
