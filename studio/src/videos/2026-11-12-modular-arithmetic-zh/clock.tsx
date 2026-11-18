import { Audio, Sequence } from 'remotion';
import { clamp } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { BLU, GRN, RED, TICK, VIO } from './parts';

// Figure C: a real clock face. Spot k sits at screen angle -90 + 360 k / m (clockwise from the top).
export const R0 = 250;
const rad = (d: number) => (d * Math.PI) / 180;
export const ang = (k: number, m: number) => -90 + (360 * k) / m;
const pt = (k: number, m: number, r: number): [number, number] => [r * Math.cos(rad(ang(k, m))), r * Math.sin(rad(ang(k, m)))];

/** Continuous step count: the hand moves one spot per `per` frames, each step quick then still. */
export const walk = (f: number, t0: number, n: number, per: number) => {
  const p = Math.max(0, f - t0) / per;
  const k = Math.floor(p);
  if (k >= n) return n;
  const e = Math.min(1, (p - k) * 1.7);
  return k + 1 - (1 - e) ** 3;
};

/** A soft tick per hand step. */
export const StepTicks: React.FC<{ t0: number; n: number; per: number; volume?: number }> = ({ t0, n, per, volume = 0.18 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Sequence key={i} from={Math.max(0, Math.round(t0 + i * per))} durationInFrames={8} layout="none">
        <Audio src={TICK} volume={volume} />
      </Sequence>
    ))}
  </>
);

export type Hl = { k: number; o: number; color?: string };
export type ClockProps = {
  cx: number;
  cy: number;
  s?: number; // scale (1 = radius 250)
  m: number;
  m2?: number; // morph target (labels 0..m2-1)
  morph?: number; // 0..1
  spot: number; // continuous hand position in spots (of the current m)
  hand?: number; // hand opacity
  handColor?: string;
  trail?: [number, number] | null; // continuous spots, thin green arc
  trailColor?: string;
  rings?: number; // how many lap rings may show
  lapAt?: number; // laps are measured on this many steps (hand v)
  ringV?: number; // total continuous steps for the rings (default spot)
  zero?: number; // opacity of the green 0 tag under the 12
  hl?: Hl[];
  o?: number;
  ringColor?: string;
  labelSize?: number;
  twelve?: boolean; // label spot 0 as "12" (mod 12)
  extra?: React.ReactNode; // drawn in clock coordinates (scaled)
};

export const Clock: React.FC<ClockProps> = ({
  cx, cy, s = 1, m, m2, morph = 0, spot, hand = 1, handColor = VIO, trail = null, trailColor = GRN, rings = 0, ringV, zero = 0, hl = [], o = 1, ringColor = VIO, labelSize = 52, twelve = true, extra,
}) => {
  const mh = morph > 0.5 && m2 ? m2 : m;
  const sets: { m: number; o: number }[] = [{ m, o: 1 - morph }];
  if (m2 && morph > 0) sets.push({ m: m2, o: morph });
  const a = ang(spot, mh);
  const R = R0;
  const handLen = R - 100;
  const rv = ringV ?? spot;
  const arc = (k0: number, k1: number, r: number) => {
    const n = Math.max(2, Math.ceil(Math.abs(k1 - k0) * 360 / mh / 3));
    return Array.from({ length: n + 1 }, (_, i) => {
      const k = k0 + ((k1 - k0) * i) / n;
      const p = pt(k, mh, r);
      return `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`;
    }).join(' ');
  };
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`} opacity={o}>
      <circle r={R} fill="#fff" stroke={VIO} strokeWidth={6} />
      {Array.from({ length: rings }, (_, i) => {
        const p = Math.max(0, Math.min(1, (rv - i * m) / m));
        return p <= 0 ? null : (
          <circle key={i} r={R + 15 + 12 * i} fill="none" stroke={ringColor} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform="rotate(-90)" strokeLinecap="round" />
        );
      })}
      {hl.map((h, i) => {
        const p = pt(h.k, mh, R - 52);
        return h.o <= 0 ? null : <circle key={i} cx={p[0]} cy={p[1]} r={(labelSize * 0.9) * (0.6 + 0.4 * h.o)} fill={h.color ?? 'rgba(12,194,129,0.28)'} opacity={Math.min(1, h.o * 1.5)} />;
      })}
      {sets.map((st) => (
        <g key={st.m} opacity={st.o}>
          {Array.from({ length: st.m }, (_, k) => {
            const t0 = pt(k, st.m, R - 18);
            const t1 = pt(k, st.m, R);
            const lp = pt(k, st.m, R - 52);
            const txt = st.m === 12 && twelve && k === 0 ? '12' : String(k);
            return (
              <g key={k}>
                <line x1={t0[0]} y1={t0[1]} x2={t1[0]} y2={t1[1]} stroke={VIO} strokeWidth={5} strokeLinecap="round" />
                {labelSize > 0 && <text x={lp[0]} y={lp[1]} fontFamily={ZH_FONT} fontWeight={900} fontSize={labelSize} textAnchor="middle" dominantBaseline="central" fill={C.ink}>
                  {txt}
                </text>}
              </g>
            );
          })}
        </g>
      ))}
      {zero > 0 && (
        <g opacity={zero}>
          <rect x={-34} y={-R + 100} width={68} height={56} rx={28} fill={GRN} />
          <text x={0} y={-R + 130} fontFamily={ZH_FONT} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central" fill="#fff">0</text>
        </g>
      )}
      {trail && Math.abs(trail[1] - trail[0]) > 0.02 && <path d={arc(trail[0], trail[1], R - 100)} fill="none" stroke={trailColor} strokeWidth={9} strokeLinecap="round" />}
      {extra}
      <g opacity={hand * Math.min(1, Math.abs(1 - 2 * morph) * 2)}>
        <line x1={0} y1={0} x2={handLen * Math.cos(rad(a))} y2={handLen * Math.sin(rad(a))} stroke={handColor} strokeWidth={13} strokeLinecap="round" />
        <circle r={17} fill={handColor} />
      </g>
    </g>
  );
};

/** Label in clock coordinates -> screen (for HTML tags placed around the clock). */
export const spotXY = (cx: number, cy: number, s: number, k: number, m: number, r = R0): [number, number] => {
  const p = pt(k, m, r * 1);
  return [cx + p[0] * s, cy + p[1] * s];
};

void [clamp, BLU, RED];
