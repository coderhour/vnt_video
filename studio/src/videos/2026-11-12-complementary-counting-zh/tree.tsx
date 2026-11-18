import { ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { VIO } from './parts';

// The messy case tree for "at least one 7": three groups, seven leaves, each with a grey "?".
const LEAVES: string[][] = [['7__', '_7_', '__7'], ['77_', '7_7', '_77'], ['777']];
const GROUPS = ['1 个 7', '2 个 7', '3 个 7'];
const BOX = 44;

/** A digit pattern like "7__": three little boxes, a 7 or empty. */
export const DigitBoxes: React.FC<{ pat: string; x: number; y: number; box?: number; stroke?: string }> = ({ pat, x, y, box = BOX, stroke = C.ink }) => (
  <g>
    {pat.split('').map((ch, i) => (
      <g key={i}>
        <rect x={x + i * (box + 8)} y={y - box / 2} width={box} height={box} rx={7} fill="#fff" stroke={stroke} strokeWidth={3} />
        {ch === '7' && (
          <text x={x + i * (box + 8) + box / 2} y={y + 2} fontFamily={ZH_FONT} fontWeight={900} fontSize={box * 0.9} fill={C.ink} textAnchor="middle" dominantBaseline="central">
            7
          </text>
        )}
      </g>
    ))}
  </g>
);

export const Tree: React.FC<{ x0: number; y0: number; f: number; g: [number, number, number]; q: number; o?: number; pitch?: number }> = ({ x0, y0, f, g, q, o = 1, pitch = 66 }) => {
  const gap = 24;
  let k = 0;
  return (
    <g opacity={o}>
      {LEAVES.map((leaves, gi) => {
        const ys = leaves.map((_, li) => y0 + (k + li) * pitch + gi * gap);
        k += leaves.length;
        const cy = (ys[0] + ys[ys.length - 1]) / 2;
        const gp = ease(f, g[gi], 10);
        if (gp <= 0) return null;
        return (
          <g key={gi} opacity={gp}>
            <rect x={x0} y={cy - 32} width={230} height={64} rx={32} fill={VIO} />
            <text x={x0 + 115} y={cy + 2} fontFamily={ZH_FONT} fontWeight={900} fontSize={42} fill="#fff" textAnchor="middle" dominantBaseline="central">
              {GROUPS[gi]}
            </text>
            {leaves.map((pat, li) => {
              const wob = Math.sin(f / 5 + k * 1.3 + li * 2 + gi) * 5;
              const ly = ys[li];
              const rot = Math.sin(f / 7 + li + gi * 2) * 2.5;
              const lx = x0 + 330;
              return (
                <g key={li}>
                  <path d={`M ${x0 + 230} ${cy} C ${x0 + 280} ${cy} ${x0 + 280} ${ly} ${lx - 14} ${ly}`} fill="none" stroke={C.muted} strokeWidth={4} />
                  <g transform={`translate(${wob} 0) rotate(${rot} ${lx + 74} ${ly})`}>
                    <DigitBoxes pat={pat} x={lx} y={ly} />
                    <text x={lx + 148 + 46} y={ly + 2} fontFamily={ZH_FONT} fontWeight={900} fontSize={52} fill="#a3a9b6" textAnchor="middle" dominantBaseline="central" opacity={ease(f, q, 8)}>
                      ?
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};
