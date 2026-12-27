import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-three-seven-forty-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const AMB_D = '#d98200';
const SHADOW = '0 6px 20px rgba(30,40,80,0.10)';
const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;

// ---------- primitives ----------
const Fade: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, center = false, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const o = p * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateX(${center ? '-50%' : '0px'}) translateY(${(1 - p) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ tex: string; x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({
  tex, x, y, start, end, size = 60, color = C.ink, center = false,
}) => (
  <Fade x={x} y={y} start={start} end={end} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

type Part = [string, number, string?];
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 56, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={c ?? C.ink} />
        </span>
      ))}
    </div>
  );
};

const Glow: React.FC<{ x: number; y: number; w: number; h: number; on: number; off?: number }> = ({ x, y, w, h, on, off = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, on, 10) * (1 - ease(f, off - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: C.violetSoft, opacity: o }} />;
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end = INF, border }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, background: '#fff', boxShadow: SHADOW, border: border ? `5px solid ${border}` : 'none', opacity: o }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={20} cy={20} r={19} fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; r?: number; end?: number }> = ({ x, y, tex, start, size = 110, r = 110, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {f >= start && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---------- figure A: the glass ----------
const GX0 = 1180;
const GX1 = 1480;
const GY0 = 220;
const GY1 = 820;
const PX = 600; // px per unit
const HEIGHTS = [PX / 3, PX / 7, PX / 43, PX / 1807];
const LCOL = ['#0cc281', '#45d6a2', '#8be8c8', '#087f56'];
const LAB_Y = [745, 595, 445]; // label centres (left of the glass)
const LAB_TEX = [T`\dfrac13`, T`\dfrac17`, T`\dfrac1{43}`];
const LAB_MID = [GY1 - HEIGHTS[0] / 2, GY1 - HEIGHTS[0] - HEIGHTS[1] / 2, GY1 - HEIGHTS[0] - HEIGHTS[1] - HEIGHTS[2] / 2];
const HALF_Y = GY1 - PX / 2; // 520
const JUG_X = 1452;
const GAP_COL = [RED, AMB_D, VIO];
const LENS = { x: 1700, y: 330, r: 110, k: 60 };

type GapB = { i: number; y1: number; y2: number; from: number; end?: number };

const Glass: React.FC<{
  pours?: number[]; dur?: number[]; pre?: number[]; drain?: [number, number];
  labels?: (number | null)[]; half?: number; sc?: number; tx?: number; ty?: number;
  drips?: [number, number]; top1?: number; wall?: number; gaps?: GapB[];
  lens?: { start: number; end?: number; gapPx: (f: number) => number }; jug?: boolean; end?: number;
}> = ({ pours = [INF, INF, INF], dur = [34, 26, 20], pre = [0, 0, 0], drain, labels = [], half, sc = 1, tx = 0, ty = 0, drips, top1, wall, gaps = [], lens, jug = true, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = [0, 1, 2].map((i) => {
    if (f >= pours[i]) return ease(f, pours[i], dur[i]);
    const base = pre[i];
    if (drain) return f < drain[1] ? base * (1 - ease(f, drain[0], drain[1] - drain[0])) : 0;
    return base;
  });
  const hs = p.map((v, i) => v * HEIGHTS[i]);
  const tops: number[] = [];
  let acc = GY1;
  hs.forEach((h, i) => { tops[i] = acc - h; acc -= h; });
  const fillTop = acc;
  const streaming = [0, 1, 2].map((i) => f >= pours[i] && p[i] < 1 && p[i] > 0);
  const streamIdx = streaming.indexOf(true);
  const dripsOn = drips && f >= drips[0] && f < drips[1];
  const jugO = Math.max(streamIdx >= 0 ? 1 : 0, dripsOn ? 1 : 0, ...pours.map((s, i) => (f >= s - 8 && f < s ? ease(f, s - 8, 8) : 0)));
  const halfP = half === undefined ? 0 : ease(f, half, 26);
  const t1 = top1 === undefined ? 0 : ease(f, top1, 14);
  const wl = wall === undefined ? 0 : ease(f, wall, 14);
  const lensO = lens ? ease(f, lens.start, 12) * (1 - (lens.end ? ease(f, lens.end - 8, 8) : 0)) : 0;
  const gp = lens ? lens.gapPx(f) : 0;
  const lc = (yw: number) => LENS.y + (yw - HALF_Y) * LENS.k;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '1330px 520px', transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          <clipPath id="gin"><rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} /></clipPath>
          <clipPath id="lensclip"><circle cx={LENS.x} cy={LENS.y} r={LENS.r} /></clipPath>
        </defs>
        <rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} fill="#fff" />
        <g clipPath="url(#gin)">
          {[0, 1, 2].map((i) => <rect key={i} x={GX0} y={tops[i]} width={GX1 - GX0} height={hs[i]} fill={LCOL[i]} />)}
        </g>
        <path d={`M ${GX0 - 8} ${GY0 - 8} L ${GX0 - 8} ${GY1 + 6} Q ${GX0 - 8} ${GY1 + 14} ${GX0} ${GY1 + 14} L ${GX1} ${GY1 + 14} Q ${GX1 + 8} ${GY1 + 14} ${GX1 + 8} ${GY1 + 6} L ${GX1 + 8} ${GY0 - 8}`} stroke={C.ink} strokeOpacity={0.5} strokeWidth={12} fill="none" strokeLinejoin="round" />
        {/* jug + stream */}
        {jugO > 0 && (
          <g opacity={jugO}>
            <g transform={`rotate(-32 1545 205)`}>
              <rect x={1470} y={150} width={150} height={110} rx={22} fill="#fff" stroke={VIO} strokeWidth={8} />
              <rect x={1490} y={180} width={110} height={26} rx={10} fill={VIO} fillOpacity={0.25} />
            </g>
            {streamIdx >= 0 && <rect x={JUG_X - 7} y={205} width={14} height={Math.max(0, fillTop - 205)} fill={LCOL[streamIdx]} />}
            {dripsOn && [0, 1, 2].map((k) => {
              const t = ((f - drips![0]) + k * 12) % 36;
              const y = 205 + (t / 36) * Math.max(0, fillTop - 215);
              return <ellipse key={k} cx={JUG_X} cy={y} rx={8} ry={12} fill={LCOL[1]} />;
            })}
          </g>
        )}
        {halfP > 0 && <path d={`M ${GX0 - 12} ${HALF_Y} L ${GX0 - 12 + (1560 - GX0 + 12) * halfP} ${HALF_Y}`} stroke={C.ink} strokeWidth={6} strokeDasharray="18 12" />}
        {wl > 0 && <rect x={GX0 - 14} y={HALF_Y - 6} width={(GX1 - GX0 + 28)} height={12} rx={5} fill={C.ink} opacity={wl} />}
        {t1 > 0 && <path d={`M ${GX0 - 40} ${GY0} L ${GX1 + 40} ${GY0}`} stroke={OK} strokeWidth={8} strokeDasharray="4 0" opacity={t1} />}
        {t1 > 0 && (
          <g opacity={t1} stroke={RED} strokeWidth={6} fill="none">
            <path d={`M 1130 ${GY0} L 1146 ${GY0} L 1146 ${HALF_Y} L 1130 ${HALF_Y}`} />
          </g>
        )}
        {gaps.map((g) => {
          const o = ease(f, g.from, 12) * (g.end ? 1 - ease(f, g.end - 8, 8) : 1);
          if (o <= 0) return null;
          const x = 1508 + g.i * 28;
          const yb = Math.max(g.y1, g.y2 + 10);
          return (
            <g key={g.i} opacity={o} stroke={GAP_COL[g.i]} strokeWidth={6} fill="none" strokeLinecap="round">
              <path d={`M ${x - 12} ${g.y2} L ${x} ${g.y2} L ${x} ${yb} L ${x - 12} ${yb}`} />
            </g>
          );
        })}
        {lensO > 0 && (
          <g opacity={lensO}>
            <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="#fff" />
            <g clipPath="url(#lensclip)">
              <rect x={LENS.x - LENS.r} y={lc(HALF_Y + gp)} width={LENS.r * 2} height={LENS.r * 2} fill={LCOL[2]} />
              <rect x={LENS.x - LENS.r} y={lc(HALF_Y)} width={LENS.r * 2} height={Math.max(0, gp * LENS.k)} fill={RED} fillOpacity={0.3} />
              <path d={`M ${LENS.x - LENS.r} ${lc(HALF_Y)} L ${LENS.x + LENS.r} ${lc(HALF_Y)}`} stroke={C.ink} strokeWidth={5} strokeDasharray="14 9" />
            </g>
            <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="none" stroke={VIO} strokeWidth={8} />
            <circle cx={GX1} cy={HALF_Y} r={16} fill="none" stroke={VIO} strokeWidth={5} />
            <path d={`M ${GX1 + 11} ${HALF_Y - 12} L ${LENS.x - 108} ${LENS.y + 20}`} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" fill="none" />
            <text x={LENS.x + 50} y={LENS.y + LENS.r + 46} fontSize={48} fontWeight={800} fill={C.muted}>×60</text>
          </g>
        )}
      </svg>
      {/* labels left of the glass */}
      {[0, 1, 2].map((i) => {
        const s = labels[i];
        if (s === null || s === undefined || f < s) return null;
        const o = ease(f, s, 12);
        return (
          <div key={i}>
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
              <path d={`M ${GX0 - 12} ${LAB_MID[i]} L 1150 ${LAB_MID[i]} L 1136 ${LAB_Y[i]}`} stroke={LCOL[i]} strokeWidth={5} fill="none" />
            </svg>
            <div style={{ position: 'absolute', right: 1920 - 1130, top: LAB_Y[i] - 68, opacity: o, transform: `translateX(${(1 - o) * -16}px)`, color: C.ink }}>
              <Tex tex={LAB_TEX[i]} size={56} />
            </div>
          </div>
        );
      })}
      {half !== undefined && halfP > 0.9 && (
        <div style={{ position: 'absolute', left: 1574, top: HALF_Y - 108, opacity: ease(f, half + 20, 10) }}>
          <Tex tex={T`\dfrac12`} size={60} />
        </div>
      )}
      {t1 > 0 && (
        <div style={{ position: 'absolute', left: 1060, top: GY0 - 38, opacity: t1 }}>
          <Tex tex={T`1`} size={64} color={OK} />
        </div>
      )}
    </div>
  );
};

// ---------- figure B: the splitting staircase ----------
const BW = 280;
const BH = 140;
const STEP = 160;
const DX = 330;
const KX = 440;
type SRow = { keep: string; left: string; t: number };
const Box: React.FC<{ x: number; y: number; tex: string; kind: 'keep' | 'left' | 'src'; start: number; glow?: number; shrink?: [number, number]; size?: number }> = ({ x, y, tex, kind, start, glow, shrink, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.06, pop(f, start));
  const c = kind === 'keep' ? OK : VIO;
  const g = glow === undefined ? 0 : ease(f, glow, 14);
  const sh = shrink ? 1 - 0.7 * ease(f, shrink[0], shrink[1]) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BW, height: BH, borderRadius: 24, background: kind === 'keep' ? `rgba(33,196,93,${0.1 + 0.22 * g})` : `rgba(123,97,255,${0.1 + 0.15 * g})`, border: `6px solid ${c}`, boxShadow: g > 0 ? `0 0 ${24 * g}px ${c}` : SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s * sh})`, opacity: ease(f, start, 6) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Stair: React.FC<{ rows: SRow[]; srcTex: string; srcT: number; ox?: number; oy?: number; sc?: number; tx?: number; ty?: number; opacity?: number; hlKeep?: number; hlLast?: number; shrink?: number; size?: number }> = ({
  rows, srcTex, srcT, ox = 130, oy = 160, sc = 1, tx = 0, ty = 0, opacity = 1, hlKeep, hlLast, shrink, size = 48,
}) => {
  const f = useCurrentFrame();
  const pos = rows.map((_, r) => ({ x: ox + 330 * r, y: oy + STEP * r }));
  const sFor = (r: number): [number, number] | undefined => (shrink === undefined ? undefined : [shrink + r * 22, 30]);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${sc})`, opacity }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {rows.map((row, r) => {
          const p = ease(f, row.t, 16);
          if (p <= 0) return null;
          const { x, y } = pos[r];
          const a1 = { x1: x + BW, y1: y + BH / 2, x2: x + KX - 8, y2: y + BH / 2 };
          const a2 = { x1: x + BW / 2, y1: y + BH, x2: x + DX - 8, y2: y + STEP + BH / 2 };
          const seg = (a: typeof a1, c: string) => {
            const ex = a.x1 + (a.x2 - a.x1) * p;
            const ey = a.y1 + (a.y2 - a.y1) * p;
            const ang = Math.atan2(a.y2 - a.y1, a.x2 - a.x1);
            return (
              <g stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path d={`M ${a.x1} ${a.y1} L ${ex} ${ey}`} />
                <path d={`M ${ex - 24 * Math.cos(ang - 0.5)} ${ey - 24 * Math.sin(ang - 0.5)} L ${ex} ${ey} L ${ex - 24 * Math.cos(ang + 0.5)} ${ey - 24 * Math.sin(ang + 0.5)}`} />
              </g>
            );
          };
          return <g key={r}>{seg(a1, OK)}{seg(a2, VIO)}</g>;
        })}
      </svg>
      <Box x={pos[0].x} y={pos[0].y} tex={srcTex} kind="src" start={srcT} size={size} />
      {rows.map((row, r) => (
        <div key={r}>
          <Box x={pos[r].x + KX} y={pos[r].y} tex={row.keep} kind="keep" start={row.t + 10} glow={hlKeep === undefined ? undefined : hlKeep + r * 12} size={size} />
          <Box x={pos[r].x + DX} y={pos[r].y + STEP} tex={row.left} kind="left" start={row.t + 14} glow={hlLast !== undefined && r === rows.length - 1 ? hlLast : undefined} shrink={sFor(r)} size={size} />
        </div>
      ))}
    </div>
  );
};

// ---------- the question card ----------
const RULE = T`a_{n+1}=a_n^2-a_n+1`;
const SUMQ = T`\dfrac{1}{a_1}+\dfrac{1}{a_2}+\dfrac{1}{a_3}+\cdots`;
const CH = [
  { k: 'A', tex: T`\dfrac13` },
  { k: 'B', tex: T`\dfrac12` },
  { k: 'C', tex: T`\dfrac23` },
  { k: 'D', tex: T`\dfrac34` },
  { k: 'E', tex: T`1` },
];

const QCard: React.FC<{ ox: number; oy: number; a1: number; st: [number, number, number]; hl?: ([number, number] | null)[]; q?: boolean }> = ({ ox, oy, a1, st, hl = [], q = false }) => {
  const g = (i: number) => { const h = hl[i]; return h ? <Glow x={ox - 24} y={[oy - 8, oy + 98, oy + 205][i]} w={[300, 760, 1010][i]} h={[104, 112, 150][i]} on={h[0]} off={h[1]} /> : null; };
  return (
    <>
      <Card x={ox - 56} y={oy - 40} w={1090} h={450} start={0} />
      {g(0)}{g(1)}{g(2)}
      <Eq tex={`a_1=${a1}`} x={ox} y={oy} start={st[0]} size={68} />
      <Eq tex={RULE} x={ox} y={oy + 100} start={st[1]} size={68} />
      <Eq tex={q ? T`\dfrac{1}{a_1}+\dfrac{1}{a_2}+\dfrac{1}{a_3}+\cdots=\,?` : SUMQ} x={ox} y={oy + 215} start={st[2]} size={68} />
    </>
  );
};

const ChipRow: React.FC<{ x: number; y: number; act?: (i: number, f: number) => boolean; glowB?: number; cross?: number; crossIdx?: number[]; start?: number; wrongRed?: number[]; wrongAt?: number }> = ({ x, y, act, glowB, cross, crossIdx = [], start = 0, wrongRed = [], wrongAt }) => {
  const f = useCurrentFrame();
  const show = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: show, transform: `translateY(${(1 - show) * 20}px)` }}>
      {CH.map((c, i) => {
        const a = act ? act(i, f) : false;
        const b = i === 1 && glowB !== undefined ? pop(f, glowB) : 0;
        const crossed = cross !== undefined && crossIdx.includes(i) ? ease(f, cross, 12) : 0;
        const red = wrongAt !== undefined && wrongRed.includes(i) && f >= wrongAt;
        return (
          <div key={c.k} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, background: b > 0.2 ? 'rgba(33,196,93,0.2)' : a ? C.violetSoft : '#fff', border: `5px solid ${b > 0.2 ? OK : red ? RED : a ? VIO : 'transparent'}`, borderRadius: 22, padding: '10px 22px', boxShadow: SHADOW, opacity: 1 - 0.5 * crossed, transform: `scale(${1 + 0.12 * b})` }}>
            <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{c.k}</span>
            <Tex tex={c.tex} size={54} />
            {crossed > 0 && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${crossed}) rotate(-8deg)`, transformOrigin: 'left center' }} />}
          </div>
        );
      })}
    </div>
  );
};

const ZOOM = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], clamp);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Glass pours={[20, 62, 100]} dur={[34, 26, 20]} labels={[22, 64, 102]} drips={[L2 + 14, scene.frames]} />
      <Pill x={620} y={250} start={L2 + 6} color={VIO} center size={76}>How full?</Pill>
      <Eq tex={T`+\,\cdots\ \text{forever}`} x={330} y={400} start={L2 + 30} size={72} color={C.muted} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const GS = (f: number) => ZOOM(f, 0, 26, 1, 0.6);
  const GT = (f: number) => ZOOM(f, 0, 26, 0, 300);
  const f = useCurrentFrame();
  const chipAct = (i: number, ff: number) => ff >= L(4, [0.03, 0.26, 0.45, 0.66, 0.88][i]) && ff < L(4, [0.26, 0.45, 0.66, 0.88, 1][i]);
  return (
    <>
      <Glass pre={[1, 1, 1]} sc={GS(f)} tx={GT(f)} jug={false} />
      <QCard ox={130} oy={150} a1={3} st={[0, 0, 0]} hl={[[L(0, 0.5), L(1)], [L(1, 0.3), L(2)], [L(2, 0.2), L(3)]]} />
      <ChipRow x={110} y={600} start={0} act={chipAct} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bx = 1090;
  const by = [LAB_Y[0], LAB_Y[1], LAB_Y[2]];
  // glass at 0.9 about its centre, shifted right
  const S = 0.9;
  const TX = 330;
  const ly = (y: number) => 520 + (y - 520) * S;
  const lx = (x: number) => 1330 + (x - 1330) * S + TX;
  void f;
  return (
    <>
      <Glass pre={[1, 1, 1]} labels={[0, 0, 0]} sc={S} tx={TX} jug={false} />
      <Parts x={90} y={140} size={64} parts={[[T`a_2=3^2-3+1`, L(0, 0.25)], [T`=9-3+1`, L(0, 0.55)], [T`=7`, L(0, 0.8), GRN]]} />
      <Parts x={90} y={270} size={64} parts={[[T`a_3=7^2-7+1`, L(1, 0.15)], [T`=49-7+1`, L(1, 0.4)], [T`=43`, L(1, 0.65), GRN]]} />
      {[3, 7, 43].map((v, i) => {
        const y = ly(by[i]);
        const st = L(1, 0.72 + i * 0.07);
        return (
          <div key={i}>
            <Fade x={bx} y={y - 48} start={st} style={{ background: '#fff', border: `5px solid ${VIO}`, borderRadius: 20, width: 150, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, boxShadow: SHADOW }}>{v}</Fade>
            <Arr x1={bx + 160} x2={lx(1130) - 130} y={y} start={st + 6} />
          </div>
        );
      })}
      <Pill x={90} y={520} start={L(2, 0.25)} color={GRN} size={48}>exact total of infinitely many fractions</Pill>
    </>
  );
};

const Arr: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const ex = x1 + (x2 - x1) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} L ${ex} ${y} M ${ex - 20} ${y - 16} L ${ex} ${y} L ${ex - 20} ${y + 16}`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard ox={110} oy={150} a1={3} st={[0, 0, 0]} />
    <ChipRow x={90} y={600} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard ox={110} oy={150} a1={4} st={[0, 0, 0]} q />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ---------- sol1-pour ----------
const Sol1Pour: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pours = [L(1, 0.3), L(2, 0.5), L(3, 0.4)];
  return (
    <>
      <Glass pre={[1, 1, 1]} drain={[2, 28]} pours={pours} labels={pours} half={L(4, 0.35)} />
      <Parts x={90} y={120} size={52} parts={[[T`\text{total}=\dfrac13`, L(1, 0.5)]]} />
      <Parts x={90} y={290} size={52} parts={[[T`\dfrac13+\dfrac17`, L(2, 0.3)], [T`=\dfrac7{21}+\dfrac3{21}`, L(2, 0.5)], [T`=\dfrac{10}{21}`, L(2, 0.72), GRN]]} />
      <Parts x={90} y={460} size={52} parts={[[T`\dfrac{10}{21}+\dfrac1{43}`, L(3, 0.25)], [T`=\dfrac{430}{903}+\dfrac{21}{903}`, L(3, 0.45)], [T`=\dfrac{451}{903}`, L(3, 0.7), GRN]]} />
    </>
  );
};

// ---------- sol1-gap ----------
const Sol1Gap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const P1 = GY1 - HEIGHTS[0];
  const P2 = P1 - HEIGHTS[1];
  const P3 = P2 - HEIGHTS[2];
  const gaps: GapB[] = [
    { i: 0, y1: P1, y2: HALF_Y, from: L(0, 0.6), end: L(7) },
    { i: 1, y1: P2, y2: HALF_Y, from: L(1, 0.6), end: L(7) },
    { i: 2, y1: P3, y2: HALF_Y, from: L(2, 0.6), end: L(7) },
  ];
  const gapPx = (ff: number) => (P3 - HALF_Y) * (1 - ease(ff, L(7, 0.15), 50));
  const glabs = [T`\dfrac16`, T`\dfrac1{42}`, T`\dfrac1{1806}`];
  const gx = [1520, 1612, 1722];
  const gt = [L(0, 0.6), L(1, 0.6), L(2, 0.6)];
  const END = L(9);
  const RE = L(6);
  return (
    <>
      <Glass pre={[1, 0, 0]} pours={[INF, L(1, 0.05), L(2, 0.05)]} dur={[34, 26, 20]} half={-100} gaps={gaps} lens={{ start: L(2, 0.5), end: END, gapPx }} jug={false} />
      {glabs.map((g, i) => (
        <Fade key={i} x={gx[i]} y={650} start={gt[i]} end={L(7)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: GAP_COL[i] }} />
            <Tex tex={g} size={48} color={GAP_COL[i]} />
          </div>
        </Fade>
      ))}
      <Parts x={90} y={125} size={48} end={RE} parts={[[T`\dfrac12-\dfrac13`, L(0, 0.2)], [T`=\dfrac36-\dfrac26`, L(0, 0.45)], [T`=\dfrac16`, L(0, 0.7), RED]]} />
      <Parts x={90} y={255} size={48} end={RE} parts={[[T`\dfrac12-\dfrac{10}{21}`, L(1, 0.2)], [T`=\dfrac{21}{42}-\dfrac{20}{42}`, L(1, 0.45)], [T`=\dfrac1{42}`, L(1, 0.7), AMB_D]]} />
      <Parts x={90} y={385} size={48} end={RE} parts={[[T`\dfrac12-\dfrac{451}{903}`, L(2, 0.15)], [T`=\dfrac{903}{1806}-\dfrac{902}{1806}`, L(2, 0.4)], [T`=\dfrac1{1806}`, L(2, 0.7), VIO]]} />
      <Parts x={90} y={520} size={48} end={END} parts={[[T`${col(RED, '6')}=${col(RED, '7')}-1`, L(3, 0.25)], [T`\qquad${col(AMB_D, '42')}=${col(AMB_D, '43')}-1`, L(3, 0.6)]]} />
      <Parts x={90} y={585} size={48} end={END} parts={[[T`${col(VIO, '1806')}=${col(VIO, '1807')}-1`, L(5, 0.55)]]} />
      <Parts x={90} y={650} size={50} end={END} parts={[[T`\text{gap}_n=\dfrac{1}{a_{n+1}-1}`, L(4, 0.35)]]} />
      <Parts x={90} y={798} size={48} end={END} parts={[[T`a_4=43^2-43+1=1849-43+1=1807`, L(5, 0.1)]]} />
      <Tick x={1860} y={610} start={L(5, 0.8)} end={L(7)} size={60} />
      <Parts x={90} y={250} size={60} end={END} parts={[[T`\dfrac16\to\dfrac1{42}\to\dfrac1{1806}\to0`, L(6, 0.4)]]} />
      <Pill x={1700} y={585} start={L(8, 0.2)} color={OK} center soft size={50}>Choice B</Pill>
      <Badge x={1700} y={760} tex={T`\dfrac12`} start={L(8, 0.88)} r={96} size={70} />
      <Pill x={560} y={380} start={L(9, 0.1)} color={VIO} center size={62}>A pattern is not a proof</Pill>
      <Pill x={560} y={520} start={L(9, 0.5)} color={GRN} center size={60}>So: Solution 2</Pill>
    </>
  );
};

// ---------- sol2-split ----------
const Sol2Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: SRow[] = [
    { keep: T`\dfrac13`, left: T`\dfrac16`, t: L(1, 0.25) },
    { keep: T`\dfrac17`, left: T`\dfrac1{42}`, t: L(2, 0.2) },
    { keep: T`\dfrac1{43}`, left: T`\dfrac1{1806}`, t: L(3, 0.2) },
  ];
  return (
    <>
      <Pill x={950} y={140} start={L(0, 0.1)} end={L(4, 0.5)} color={VIO} soft size={52}>unit fractions: 1 on top</Pill>
      <Stair rows={rows} srcTex={T`\dfrac12`} srcT={L(1, 0.05)} hlKeep={L(4, 0.45)} oy={160} />
      <Pill x={110} y={700} start={L(1, 0.5)} color={OK} size={46}>keep</Pill>
      <Pill x={300} y={700} start={L(1, 0.5)} color={VIO} size={46}>leftover</Pill>
      <Eq tex={T`\dfrac13+\dfrac17+\dfrac1{43}+\cdots`} x={950} y={110} start={L(4, 0.4)} size={52} />
      <Pill x={1480} y={125} start={L(4, 0.55)} color={OK} size={50}>our sequence!</Pill>
    </>
  );
};

// ---------- sol2-why ----------
const Sol2Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = 900;
  const E7 = L(8);
  const M = L(3, 0.1); // the mould replaces the two working rows
  return (
    <>
      <Pill x={CX} y={100} start={L(0, 0.3)} end={L(2)} color={VIO} soft size={52}>any whole number n</Pill>
      <Eq tex={T`\dfrac1n-\dfrac1{n+1}`} x={CX} y={215} start={L(1, 0.4)} end={M} size={52} />
      <Parts x={CX} y={355} size={52} end={M} parts={[[T`=\dfrac{(n+1)-n}{n(n+1)}`, L(2, 0.25)], [T`=\dfrac{1}{n(n+1)}`, L(2, 0.65), GRN]]} />
      <Eq tex={T`\dfrac1n=\dfrac1{n+1}+\dfrac1{n(n+1)}`} x={CX} y={110} start={M} end={E7} size={52} color={VIO} />
      <Eq tex={T`a=n+1,\quad n=a-1`} x={CX} y={290} start={L(4, 0.4)} end={E7} size={52} />
      <Eq tex={T`(a-1)\cdot a=a^2-a`} x={CX} y={380} start={L(5, 0.45)} end={E7} size={52} />
      <Eq tex={T`\text{next }a=a^2-a+1`} x={CX} y={470} start={L(6, 0.3)} end={E7} size={52} color={GRN} />
      <Check x={70} y={560} start={L(6, 0.6)}><Tex tex={RULE} size={52} /></Check>
      <Eq tex={T`\text{pours}+\text{leftover}=\dfrac12`} x={70} y={640} start={L(7, 0.35)} size={52} />
      <Eq tex={T`\text{leftover}\to0`} x={70} y={768} start={L(8, 0.2)} size={52} />
      <Badge x={1500} y={400} tex={T`\dfrac12`} start={L(8, 0.82)} r={120} size={72} />
      <Pill x={1500} y={550} start={L(8, 0.86)} color={OK} center size={52}>exactly</Pill>
      <Card x={900} y={640} w={960} h={150} start={L(9, 0.1)} border={VIO} />
      <Fade x={940} y={665} start={L(9, 0.2)} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25, whiteSpace: 'normal', width: 880 }}>Pick this when the leftover keeps the same shape every step.</Fade>
    </>
  );
};

const Check: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (k: string, c: string) => (
    <div style={{ width: 74, height: 74, borderRadius: 37, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{k}</div>
  );
  const SX = 100;
  const P3 = GY1 - HEIGHTS[0] - HEIGHTS[1] - HEIGHTS[2];
  const act = (i: number, f: number) => (i === 0 && f >= L(0) && f < L(1)) || (i === 2 && f >= L(1) && f < L(3)) || (i === 4 && f >= L(3) && f < L(5)) || (i === 3 && f >= L(5) && f < L(6));
  const CARD = { x: SX - 30, y: 130, w: 1100, h: 440 };
  return (
    <>
      <Glass pre={[1, 0, 0]} pours={[INF, L(0, 0.55), L(0, 0.78)]} half={-100} top1={L(3, 0.4)} wall={L(6, 0.2)} gaps={[{ i: 2, y1: P3, y2: HALF_Y, from: L(6, 0.45) }]} sc={0.85} tx={290} jug={false} />
      {/* A */}
      <Card {...CARD} start={L(0)} end={L(1)} border={RED} />
      <Fade x={SX} y={160} start={L(0, 0.05)} end={L(1)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('A', RED)} only the first pour</Fade>
      <Eq tex={T`\dfrac13`} x={SX + 520} y={260} start={L(0, 0.15)} end={L(1)} size={80} center />
      <Fade x={SX} y={490} start={L(0, 0.5)} end={L(1)} style={{ fontSize: 46, fontWeight: 700, color: C.muted }}>the other pours still add more</Fade>
      {/* C */}
      <Card {...CARD} start={L(1)} end={L(3)} border={RED} />
      <Fade x={SX} y={160} start={L(1, 0.05)} end={L(3)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800 }}>{hdr('C', RED)} if each pour were half the one before</Fade>
      <Eq tex={T`\dfrac13+\dfrac16+\dfrac1{12}+\cdots=\dfrac23`} x={SX} y={255} start={L(1, 0.35)} end={L(3)} size={52} />
      <Eq tex={T`\dfrac17<\dfrac16=\dfrac12\cdot\dfrac13`} x={SX} y={410} start={L(2, 0.35)} end={L(3)} size={52} />
      <Cross x={SX + 820} y={285} start={L(2, 0.75)} end={L(3)} size={76} />
      {/* E */}
      <Card {...CARD} start={L(3)} end={L(5)} border={RED} />
      <Fade x={SX} y={160} start={L(3, 0.05)} end={L(5)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('E', RED)} forever ≠ full</Fade>
      <Eq tex={T`1=\text{full glass}`} x={SX} y={290} start={L(3, 0.45)} end={L(5)} size={64} />
      <Fade x={SX} y={440} start={L(4, 0.2)} end={L(5)} style={{ fontSize: 46, fontWeight: 700, color: C.muted }}>the fill stops far below the top</Fade>
      {/* D */}
      <Card {...CARD} start={L(5)} end={L(6)} border={RED} />
      <Fade x={SX} y={160} start={L(5, 0.05)} end={L(6)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('D', RED)} too big</Fade>
      <Eq tex={T`\dfrac34`} x={SX + 520} y={260} start={L(5, 0.2)} end={L(6)} size={80} center />
      {/* wall */}
      <Card {...CARD} start={L(6)} border={OK} />
      <Eq tex={T`\text{every total}<\dfrac12`} x={SX + 20} y={220} start={L(6, 0.2)} size={64} />
      <Fade x={SX} y={440} start={L(6, 0.5)} style={{ fontSize: 46, fontWeight: 700, color: C.muted }}>there is always a gap left</Fade>
      <ChipRow x={90} y={640} act={act} cross={L(6, 0.35)} crossIdx={[2, 3, 4]} glowB={L(6, 0.6)} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <QCard ox={130} oy={190} a1={4} st={[L(0, 0.3), L(0, 0.45), L(1, 0.1)]} q />;
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: SRow[] = [
    { keep: T`\dfrac14`, left: T`\dfrac1{12}`, t: L(2, 0.25) },
    { keep: T`\dfrac1{13}`, left: T`\dfrac1{156}`, t: L(3, 0.2) },
  ];
  return (
    <>
      <Parts x={90} y={125} size={54} parts={[[T`4^2-4+1=13`, L(0, 0.25)], [T`\quad13^2-13+1=157`, L(0, 0.55)]]} />
      <Eq tex={T`4,\ 13,\ 157,\ \cdots`} x={90} y={215} start={L(0, 0.8)} size={60} color={GRN} />
      <Stair rows={rows} srcTex={T`\dfrac13`} srcT={L(1, 0.4)} oy={320} />
      <Eq tex={T`3=4-1`} x={1300} y={360} start={L(1, 0.5)} size={56} />
      <Eq tex={T`12=13-1`} x={1300} y={520} start={L(2, 0.7)} size={56} />
      <Eq tex={T`156=157-1`} x={1300} y={680} start={L(3, 0.65)} size={56} />
      <Badge x={1650} y={230} tex={T`\dfrac13`} start={L(4, 0.85)} r={110} size={70} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const o = ease(f, L(0, 0.15), 12);
  const lab = (t: string, s: number, c: string) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 2, textAlign: 'center', fontSize: 44, fontWeight: 800, color: c, opacity: ease(f, s, 10) }}>{t}</div>
  );
  const row = (cancel: boolean) => {
    const x = (s: string) => (cancel ? T`\cancel{${s}}` : s);
    return T`\Big(\dfrac12-${x(T`\dfrac16`)}\Big)+\Big(${x(T`\dfrac16`)}-${x(T`\dfrac1{42}`)}\Big)+\Big(${x(T`\dfrac1{42}`)}-\dfrac1{1806}\Big)+\cdots`;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 110, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, opacity: o, whiteSpace: 'nowrap' }}>
        <Tex tex={T`\dfrac1{a_n}=`} size={64} />
        <div style={{ position: 'relative' }}><Tex tex={T`\dfrac1{a_n-1}`} size={64} />{lab('leftover before', L(0, 0.45), VIO)}</div>
        <Tex tex={T`-`} size={64} />
        <div style={{ position: 'relative' }}><Tex tex={T`\dfrac1{a_{n+1}-1}`} size={64} />{lab('leftover after', L(0, 0.7), RED)}</div>
      </div>
      <Eq tex={row(false)} x={960} y={390} start={L(1, 0.05)} end={L(1, 0.4)} size={50} center />
      <Eq tex={row(true)} x={960} y={390} start={L(1, 0.4)} size={50} center />
      <Pill x={960} y={540} start={L(1, 0.6)} color={VIO} center size={54}>telescoping sum</Pill>
      <Eq tex={T`\text{sum}=\dfrac1{a_1-1}`} x={560} y={640} start={L(2, 0.15)} size={66} center color={OK} />
      <Eq tex={T`\text{for } a_{n+1}=a_n^2-a_n+1`} x={1000} y={700} start={L(2, 0.5)} size={48} color={C.muted} />
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pour': Sol1Pour,
  'sol1-gap': Sol1Gap,
  'sol2-split': Sol2Split,
  'sol2-why': Sol2Why,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the glass with three pours (1/3, 1/7, 1/43), a jug and "+ ⋯". No 1/2, no choices.
export const Thumb: React.FC = () => {
  const gx0 = 350;
  const gx1 = 570;
  const base = 580;
  const u = 520; // px per unit
  const lq = 720; // liquid off-scale on purpose: at scale it stops at half the glass = the answer
  const h = [lq / 3, lq / 7, lq / 43];
  const t1 = base - h[0];
  const t2 = t1 - h[1];
  const t3 = t2 - h[2];
  const lab = [base - h[0] / 2, t1 - h[1] / 2, t2 - h[2] / 2];
  const lx = [250, 250, 250];
  const ly = [505 - 67, 350 - 67, 195 - 67]; // top of each label (centres 505, 350, 195)
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Does It', 'Ever', <span key="x" style={{ color: VIO }}>Fill?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={640} height={640} viewBox="0 0 640 640">
          <defs><clipPath id="tg"><rect x={gx0} y={base - u} width={gx1 - gx0} height={u} /></clipPath></defs>
          <rect x={gx0} y={base - u} width={gx1 - gx0} height={u} fill="#fff" />
          <g clipPath="url(#tg)">
            <rect x={gx0} y={t1} width={gx1 - gx0} height={h[0]} fill={LCOL[0]} />
            <rect x={gx0} y={t2} width={gx1 - gx0} height={h[1]} fill={LCOL[1]} />
            <rect x={gx0} y={t3} width={gx1 - gx0} height={h[2]} fill={LCOL[2]} />
          </g>
          <path d={`M ${gx0 - 8} ${base - u - 8} L ${gx0 - 8} ${base + 6} Q ${gx0 - 8} ${base + 14} ${gx0} ${base + 14} L ${gx1} ${base + 14} Q ${gx1 + 8} ${base + 14} ${gx1 + 8} ${base + 6} L ${gx1 + 8} ${base - u - 8}`} stroke={C.ink} strokeOpacity={0.55} strokeWidth={12} fill="none" />
          <rect x={473} y={50} width={12} height={t3 - 50} fill={LCOL[1]} />
          <g transform="rotate(-32 560 40)">
            <rect x={505} y={0} width={110} height={80} rx={18} fill="#fff" stroke={VIO} strokeWidth={7} />
          </g>
          {[0, 1, 2].map((i) => <path key={i} d={`M ${gx0 - 10} ${lab[i]} L 332 ${lab[i]} L 326 ${ly[i] + 67}`} stroke={LCOL[i]} strokeWidth={5} fill="none" />)}
        </svg>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', right: 640 - lx[i] - 70, top: ly[i], whiteSpace: 'nowrap' }}>
            <Tex tex={LAB_TEX[i]} size={56} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 150, top: 20, whiteSpace: 'nowrap' }}><Tex tex={T`+\cdots`} size={72} color={C.muted} /></div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
