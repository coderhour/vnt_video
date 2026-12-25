import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ERR, GRN, Say, VIO, type P } from '../2026-11-17-tournament-four-wins/parts';

export const SLUG = '2026-12-25-ten-teams-odd-wins';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const EVENC = '#8a91a0';
export const AMB = '#d98e04';

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** [frame, label, odd?]: the label (and violet/white colour, from its parity unless given) changes at that frame. */
export type Seq = [number, string, boolean?][];
const isOdd = (l: string, o?: boolean) => (o !== undefined ? o : /^\d+$/.test(l) && Number(l) % 2 === 1);

/** ODD win count = violet disc, white number. EVEN = white disc, grey outline, dark number. */
export const D: React.FC<{ p: P; r?: number; seq?: Seq; s?: number; end?: number; ring?: [number, number, string]; size?: number }> = ({
  p, r = 40, seq = [[-1000, '']], s = -1000, end, ring, size,
}) => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < seq.length; k++) if (seq[k][0] <= f) i = k;
  const [at0, label, o] = seq[i];
  const odd = isOdd(label, o);
  const op = ease(f, s, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (op <= 0.002) return null;
  const sc = at0 > -500 ? 1 + 0.18 * (1 - ease(f, at0, 10)) : 1;
  const ro = ring ? ease(f, ring[0], 8) * (1 - ease(f, ring[1], 8)) : 0;
  return (
    <g opacity={op} transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
      {ro > 0.01 && <circle r={r + 12} fill="none" stroke={ring![2]} strokeWidth={8} opacity={ro} />}
      <circle r={r} fill={odd ? VIO : '#ffffff'} stroke={odd ? VIO : EVENC} strokeWidth={5} />
      <text fill={odd ? '#fff' : C.ink} fontSize={size ?? r * 1.2} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{label}</text>
    </g>
  );
};

/** A curved win arrow from a to b along the ladder, bulging to `side` (+1 right, -1 left). */
export const Arc: React.FC<{ a: P; b: P; side: 1 | -1; bulge: number; s: number; dur?: number; color?: string; w?: number; o?: number; r?: number; end?: number }> = ({
  a, b, side, bulge, s, dur = 14, color = VIO, w = 4, o = 1, r = 32, end,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const op = o * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (p <= 0.001 || op <= 0.004) return null;
  const dir = Math.sign(b[1] - a[1]);
  const sx = a[0] + side * r * 0.75;
  const sy = a[1] + dir * r * 0.66;
  const ex = b[0] + side * r * 0.75;
  const ey = b[1] - dir * r * 0.66;
  const cx = a[0] + side * (2 * bulge);
  const cy = (sy + ey) / 2;
  const ang = Math.atan2(ey - cy, ex - cx);
  const hs = w * 3.6;
  const hp = ease(f, s + dur * 0.75, 6);
  const tip = [ex, ey];
  const l = [ex - hs * Math.cos(ang) + hs * 0.55 * Math.sin(ang), ey - hs * Math.sin(ang) - hs * 0.55 * Math.cos(ang)];
  const rr = [ex - hs * Math.cos(ang) - hs * 0.55 * Math.sin(ang), ey - hs * Math.sin(ang) + hs * 0.55 * Math.cos(ang)];
  return (
    <g opacity={op}>
      <path d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {hp > 0 && <path d={`M ${tip[0]} ${tip[1]} L ${l[0]} ${l[1]} L ${rr[0]} ${rr[1]} Z`} fill={color} opacity={hp} />}
    </g>
  );
};

/** SVG group that fades in at `a`. */
export const G: React.FC<{ a?: number; children: React.ReactNode }> = ({ a = -1000, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  return o < 0.002 ? null : <g opacity={o}>{children}</g>;
};

export const Counter: React.FC<{ x: number; y: number; seq: [number, number][]; start?: number }> = ({ x, y, seq, start = 0 }) => {
  const f = useCurrentFrame();
  let n = seq[0][1];
  let at0 = -1000;
  for (const [fr, v] of seq) if (fr <= f) { n = v; at0 = fr; }
  const o = ease(f, start, 12);
  const sc = at0 > -500 ? 1 + 0.12 * (1 - ease(f, at0, 10)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${sc})`, transformOrigin: '0 50%', background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>
      odd teams: {n}
    </div>
  );
};

export const Box45: React.FC<{ start?: number; tick?: number }> = ({ start = -1000, tick }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: 1600, top: 104, opacity: o, display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ border: `6px solid ${C.green}`, background: C.card, borderRadius: 22, padding: '0 30px', fontSize: 72, fontWeight: 900, color: C.green }}>45</div>
      {tick !== undefined && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ opacity: ease(f, tick, 10) }}>
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

/** Tex row at (x, y), fading in at `start` (and out at `end`). */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const VALS = ['5', '6', '8', '9', '10'];
export const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; lit?: Record<number, number>; won?: [number, number] }> = ({ x, y, start, size = 54, lit = {}, won }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const rd = lit[i] === undefined ? 0 : ease(f, lit[i], 6) * (1 - ease(f, lit[i] + 26, 10));
        const w = won && won[0] === i && f >= won[1] ? 1 : 0;
        return (
          <div key={v} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: w ? C.green : C.card, color: w ? '#fff' : C.ink, border: `5px solid ${w ? C.green : rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

export { ERR, GRN, Say, VIO };
