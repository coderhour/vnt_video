import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-leftover-telescoping-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const AMB_D = '#d98200';
const SHADOW = '0 6px 20px rgba(30,40,80,0.10)';

// ---------- primitives ----------
const Fade: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; dx?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, center = false, dx = 0, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const o = p * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateX(${center ? '-50%' : '0px'}) translate(${(1 - p) * dx}px, ${(1 - p) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ tex: string; x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; style?: React.CSSProperties }> = ({
  tex, x, y, start, end, size = 64, color = C.ink, center = false, style,
}) => (
  <Fade x={x} y={y} start={start} end={end} center={center} style={style}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

type Part = [string, number, string?];
/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={col ?? C.ink} />
        </span>
      ))}
    </div>
  );
};

const Glow: React.FC<{ x: number; y: number; w: number; h: number; on: number; off?: number; color?: string }> = ({ x, y, w, h, on, off = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const o = ease(f, on, 10) * (1 - ease(f, off - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: color === VIO ? C.violetSoft : color === GRN ? C.primarySoft : 'rgba(239,67,67,0.14)', opacity: o }} />;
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

/** Round green answer badge with KaTeX inside, and a chime. */
const Badge: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; r?: number }> = ({ x, y, tex, start, size = 58, r = 120 }) => {
  const f = useCurrentFrame();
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

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; width?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = C.muted, width = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const h = 26;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 8, 8) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" />
      <path d={`M ${ex - h * Math.cos(ang - 0.5)} ${ey - h * Math.sin(ang - 0.5)} L ${ex} ${ey} L ${ex - h * Math.cos(ang + 0.5)} ${ey - h * Math.sin(ang + 0.5)}`} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** Number in a rounded box (ladders). */
const NumBox: React.FC<{ cx: number; y: number; w?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ cx, y, w = 210, start, end, color = VIO, children }) => (
  <Fade x={cx} y={y} start={start} end={end} center>
    <div style={{ width: w, height: 120, borderRadius: 24, background: '#fff', border: `5px solid ${color}`, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: String(children).length > 3 ? 70 : 84, fontWeight: 900, color: C.ink }}>{children}</div>
  </Fade>
);

/** A hand-built fraction so the top and the bottom can be marked separately. */
const Frac: React.FC<{ cx: number; y: number; top: React.ReactNode; bot: React.ReactNode; start: number; topHl?: [number, number]; botHl?: [number, number]; size?: number }> = ({ cx, y, top, bot, start, topHl, botHl, size = 88 }) => {
  const f = useCurrentFrame();
  const hl = (r?: [number, number]) => (r ? ease(f, r[0], 10) * (1 - ease(f, r[1] - 8, 8)) : 0);
  return (
    <Fade x={cx} y={y} start={start} center>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: size, fontWeight: 900 }}>
        <div style={{ minWidth: 110, textAlign: 'center', lineHeight: 1.1, borderRadius: 18, background: `rgba(123,97,255,${0.18 * hl(topHl)})`, color: hl(topHl) > 0.5 ? VIO : C.ink }}>{top}</div>
        <div style={{ width: 130, height: 7, borderRadius: 4, background: C.ink, margin: '6px 0' }} />
        <div style={{ minWidth: 110, textAlign: 'center', lineHeight: 1.1, borderRadius: 18, background: `rgba(12,194,129,${0.2 * hl(botHl)})`, color: C.ink }}>{bot}</div>
      </div>
    </Fade>
  );
};

// ---------- figure A: the budget bar ----------
const BX0 = 160;
const BY = 470;
const BH = 70;
const BW = 1500;
const CUTS = [750, 1350, 1350 + 12000 / 82]; // 1/4, 2/10, 4/82 in px (3000 px per unit)

/** eaten(f): px eaten so far, from steps [startFrame, toPx]. */
const eatFn = (steps: [number, number][], dur = 20) => (f: number) => {
  let prev = 0;
  for (const [s, to] of steps) {
    if (f < s) return prev;
    if (f < s + dur) return interpolate(f, [s, s + dur], [prev, to], clamp);
    prev = to;
  }
  return prev;
};

const BudgetBar: React.FC<{ start: number; end?: number; eaten: (f: number) => number; cuts?: number[]; y?: number }> = ({ start, end = INF, eaten, cuts = CUTS, y = BY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const e = Math.min(BW, Math.max(0, eaten(f)));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <defs>
        <clipPath id="barclip"><rect x={BX0} y={y} width={BW} height={BH} rx={14} /></clipPath>
      </defs>
      <rect x={BX0} y={y} width={BW} height={BH} rx={14} fill="#fff" />
      <g clipPath="url(#barclip)">
        <rect x={BX0 + e} y={y} width={BW - e} height={BH} fill={GRN} fillOpacity={0.38} />
        <rect x={BX0} y={y} width={e} height={BH} fill={VIO} />
        {cuts.map((c, i) => (e > c + 0.5 ? <rect key={i} x={BX0 + c - 2} y={y} width={4} height={BH} fill="#fff" /> : null))}
      </g>
      <rect x={BX0} y={y} width={BW} height={BH} rx={14} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={4} />
    </svg>
  );
};

/** Zoom lens (x40) on the right end of the bar. */
const LCX = 1760;
const LCY = 250;
const LR = 95;
const Lens: React.FC<{ start: number; end?: number; eaten: (f: number) => number }> = ({ start, end = INF, eaten }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const e = BX0 + Math.min(BW, Math.max(0, eaten(f)));
  const lx = (x: number) => LCX + (x - 1658) * 40;
  const edge = lx(e);
  const endX = lx(BX0 + BW);
  const vioR = Math.min(edge, endX);
  const gx = Math.max(edge, LCX - LR);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <defs>
        <clipPath id="lensclip"><circle cx={LCX} cy={LCY} r={LR} /></clipPath>
      </defs>
      <circle cx={LCX} cy={LCY} r={LR} fill="#fff" />
      <g clipPath="url(#lensclip)">
        <rect x={LCX - LR} y={LCY - 55} width={Math.max(0, vioR - (LCX - LR))} height={110} fill={VIO} />
        {endX > gx && <rect x={gx} y={LCY - 55} width={endX - gx} height={110} fill={GRN} fillOpacity={0.45} />}
        <rect x={endX - 2} y={LCY - 70} width={4} height={140} fill={C.ink} fillOpacity={0.6} />
      </g>
      <circle cx={LCX} cy={LCY} r={LR} fill="none" stroke={VIO} strokeWidth={8} />
      <circle cx={1655} cy={BY + BH / 2} r={30} fill="none" stroke={VIO} strokeWidth={5} />
      <path d={`M 1666 ${BY + BH / 2 - 28} L 1724 337`} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" fill="none" />
      <text x={1795} y={LCY + 118} fontSize={48} fontWeight={800} fill={C.muted}>×40</text>
    </svg>
  );
};

/** Leftover label box: bottom number in amber (= "next term − 2"). */
const LeftBox: React.FC<{ cx: number; y?: number; tex: string; start: number; end?: number }> = ({ cx, y = 565, tex, start, end }) => (
  <Fade x={cx} y={y} start={start} end={end} center>
    <div style={{ background: '#fff', border: `5px solid ${GRN}`, borderRadius: 22, padding: '6px 24px', boxShadow: SHADOW }}>
      <Tex tex={tex} size={52} />
    </div>
  </Fade>
);
const amb = (s: string) => T`\textcolor{${AMB_D}}{${s}}`;

// ---------- figure B: the squeeze number line ----------
const NX0 = 160;
const nx = (v: number) => NX0 + 1600 * v;
const CHOICES: { k: string; v: number; tex: string; side: 'L' | 'R' | 'M' }[] = [
  { k: 'A', v: 1 / 4, tex: T`\dfrac{1}{4}`, side: 'L' },
  { k: 'B', v: 1 / 3, tex: T`\dfrac{1}{3}`, side: 'L' },
  { k: 'C', v: 1 / 2, tex: T`\dfrac{1}{2}`, side: 'M' },
  { k: 'D', v: 2 / 3, tex: T`\dfrac{2}{3}`, side: 'R' },
  { k: 'E', v: 1, tex: T`1`, side: 'R' },
];

const FigB: React.FC<{ lineY: number; start: number; end?: number; marker?: [number, number][]; fadeSides?: number; glowC?: number; crossDE?: number; wall?: number; dots?: [number, number][] }> = ({
  lineY, start, end = INF, marker = [], fadeSides, glowC, crossDE, wall, dots = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  let mx = marker.length ? marker[0][1] : 0;
  for (let i = 1; i < marker.length; i++) mx = interpolate(f, [marker[i][0], marker[i][0] + 16], [mx, marker[i][1]], clamp);
  const showMarker = marker.length > 0 && f >= marker[0][0];
  const fs = fadeSides === undefined ? 0 : ease(f, fadeSides, 14);
  const gc = glowC === undefined ? 0 : pop(f, glowC);
  const wl = wall === undefined ? 0 : ease(f, wall, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${NX0} ${lineY} L ${nx(1)} ${lineY}`} stroke={C.ink} strokeOpacity={0.55} strokeWidth={8} strokeLinecap="round" />
        {CHOICES.map((c) => (
          <path key={c.k} d={`M ${nx(c.v)} ${lineY - 22} L ${nx(c.v)} ${lineY + 22}`} stroke={c.k === 'C' && gc > 0 ? OK : C.ink} strokeOpacity={c.k === 'C' && gc > 0 ? 1 : 0.55} strokeWidth={c.k === 'C' && gc > 0 ? 10 : 6} />
        ))}
        {dots.map(([s, x], i) => (f >= s ? <circle key={i} cx={x} cy={lineY} r={16 * Math.min(1.1, pop(f, s))} fill={VIO} /> : null))}
        {wl > 0 && <rect x={nx(0.5) - 8} y={lineY - 100} width={16} height={100 + 36} rx={6} fill={C.ink} opacity={wl} />}
        {showMarker && <path d={`M ${mx - 20} ${lineY - 62} L ${mx + 20} ${lineY - 62} L ${mx} ${lineY - 26} Z`} fill={VIO} />}
      </svg>
      <div style={{ position: 'absolute', left: NX0, top: lineY + 14, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted }}>0</div>
      {CHOICES.map((c) => {
        const side = c.side === 'L' ? -1 : c.side === 'R' ? 1 : 0;
        const crossed = crossDE !== undefined && (c.k === 'D' || c.k === 'E') && f >= crossDE;
        const op = (side === 0 ? 1 : 1 - 0.88 * fs) * (crossed ? 0.55 : 1);
        const dxp = side * 50 * fs;
        const glow = c.k === 'C' ? gc : 0;
        return (
          <div key={c.k} style={{ position: 'absolute', left: nx(c.v), top: lineY + 44, transform: `translateX(-50%) translateX(${dxp}px) scale(${1 + 0.14 * glow})`, opacity: op }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: glow > 0.2 ? 'rgba(33,196,93,0.2)' : '#fff', border: `4px solid ${glow > 0.2 ? OK : C.line}`, borderRadius: 20, padding: '4px 12px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{c.k}</span>
              <Tex tex={c.tex} size={50} />
            </div>
          </div>
        );
      })}
      {crossDE !== undefined && (
        <>
          <Cross x={nx(2 / 3)} y={lineY - 70} start={crossDE} size={60} />
          <Cross x={nx(1)} y={lineY - 70} start={crossDE + 14} size={60} />
        </>
      )}
    </div>
  );
};

// ---------- the question card (question, try1, variant, try2) ----------
const SUM4 = T`\dfrac{1}{a_1}+\dfrac{2}{a_2}+\dfrac{4}{a_3}+\dfrac{8}{a_4}+\cdots`;
const SUM3 = T`\dfrac{1}{a_1}+\dfrac{2}{a_2}+\dfrac{4}{a_3}+\cdots`;
const RULE = T`a_{n+1}=a_n^2-2a_n+2`;

const QCard: React.FC<{ ox: number; oy: number; a1: number; st: [number, number, number]; hl?: ([number, number] | null)[] }> = ({ ox, oy, a1, st, hl = [] }) => {
  const g = (i: number) => { const h = hl[i]; return h ? <Glow x={ox - 24} y={[oy - 8, oy + 92, oy + 205][i]} w={[300, 760, 1010][i]} h={[104, 112, 200][i]} on={h[0]} off={h[1]} /> : null; };
  return (
    <>
      <Card x={ox - 56} y={oy - 40} w={1090} h={470} start={0} />
      {g(0)}{g(1)}{g(2)}
      <Eq tex={T`a_1=${a1}`} x={ox} y={oy} start={st[0]} size={68} />
      <Eq tex={RULE} x={ox} y={oy + 100} start={st[1]} size={68} />
      <Eq tex={a1 === 4 ? SUM4 : SUM3} x={ox} y={oy + 215} start={st[2]} size={68} />
    </>
  );
};

const ChipRow: React.FC<{ x: number; y: number; times: number[]; actEnd: number; showAt?: number }> = ({ x, y, times, actEnd, showAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const show = showAt === undefined ? ease(f, times[0], 10) : 1;
        const act = f >= times[i] && f < (times[i + 1] ?? actEnd);
        return (
          <div key={c.k} style={{ opacity: show, transform: `translateY(${(1 - show) * 20}px)`, display: 'flex', alignItems: 'center', gap: 10, background: act ? C.violetSoft : '#fff', border: `5px solid ${act ? VIO : 'transparent'}`, borderRadius: 22, padding: '10px 22px', boxShadow: SHADOW }}>
            <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{c.k}</span>
            <Tex tex={c.tex} size={54} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const COLS = [440, 740, 1040, 1340];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const prices = ['4', '10', '82', '6562'];
  const fracs = [T`\dfrac{1}{4}`, T`\dfrac{2}{10}`, T`\dfrac{4}{82}`, T`\dfrac{8}{6562}`];
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {COLS.map((cx, c) =>
          range(2 ** c).map((j) => {
            const s = Math.min(1.08, pop(f, 2 + c * 7 + j * 2));
            const cy = 395 - 14 - j * 28;
            return <rect key={`${c}-${j}`} x={cx - 52 * s} y={cy - 14 * s} width={104 * s} height={28 * s} rx={14 * s} fill={AMB} stroke={AMB_D} strokeWidth={4} />;
          }),
        )}
      </svg>
      <Fade x={130} y={290} start={2} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>coins</Fade>
      <Fade x={130} y={445} start={30} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>price</Fade>
      {COLS.map((cx, c) => {
        const s = 36 + c * 14;
        const p = ease(f, s, 16);
        return (
          f >= s && (
            <div key={c} style={{ position: 'absolute', left: cx, top: 430, transform: `translateX(-50%) perspective(600px) rotateX(${(1 - p) * 90}deg)`, opacity: p }}>
              <div style={{ background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 22, padding: '4px 28px', fontSize: 72, fontWeight: 900 }}>{prices[c]}</div>
            </div>
          )
        );
      })}
      {COLS.map((cx, c) => <Eq key={c} tex={fracs[c]} x={cx} y={575} start={L2 + 4 + c * 20} size={80} center color={VIO} />)}
      {[590, 890, 1190].map((x, i) => <Eq key={x} tex={T`+`} x={x} y={620} start={L2 + 14 + i * 20} size={72} center />)}
      <Eq tex={T`+\cdots=\,?`} x={1480} y={615} start={L2 + 96} size={68} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chipT = [0.04, 0.26, 0.47, 0.68, 0.89].map((t) => L(4, t));
  const showT = 0;
  return (
    <>
      <QCard ox={330} oy={150} a1={4} st={[0, 0, 0]} hl={[[L(1), L(2)], [L(2), L(3)], [L(3), L(4)]]} />
      <ChipRow x={470} y={620} times={chipT} showAt={showT} actEnd={L(4, 0.99)} />
    </>
  );
};

// ---------- asked ----------
const AC = [330, 680, 1030, 1380];
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tops = ['1', '2', '4', '8'];
  const tt = [0.08, 0.2, 0.32, 0.44];
  return (
    <>
      {AC.map((cx, i) => (
        <Frac
          key={i}
          cx={cx}
          y={235}
          start={4 + i * 4}
          top={tops[i]}
          bot={<Tex tex={`a_${i + 1}`} size={88} />}
          topHl={[L(0, tt[i]), L(0, 0.62)]}
          botHl={[L(0, 0.66), i === 1 ? L(2) : L(1)]}
        />
      ))}
      <Eq tex={T`+\cdots`} x={1590} y={345} start={20} size={84} />
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Arrow x1={AC[i] + 78} y1={265} x2={AC[i + 1] - 78} y2={265} start={L(0, tt[i + 1] - 0.04)} end={L(1)} color={VIO} />
          <Fade x={(AC[i] + AC[i + 1]) / 2} y={175} start={L(0, tt[i + 1] - 0.04)} end={L(1)} center style={{ fontSize: 56, fontWeight: 900, color: VIO }}>×2</Fade>
        </div>
      ))}
      <Parts x={300} y={545} size={64} parts={[[T`a_2=4^2-2\cdot4+2`, L(1, 0.06)], [T`=16-8+2`, L(1, 0.5)], [T`=10`, L(1, 0.84), GRN]]} />
      <Pill x={960} y={690} start={L(2, 0.25)} color={GRN} center>exact value of the infinite sum</Pill>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; a1: number }> = ({ scene, a1 }) => (
  <>
    <QCard ox={100} oy={150} a1={a1} st={[0, 0, 0]} />
    {a1 === 4 && <ChipRow x={60} y={620} times={[0, 0, 0, 0, 0]} actEnd={0} />}
    {a1 === 3 && <Pill x={80} y={625} start={0} color={GRN} soft>same rule, new start</Pill>}
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} a1={4} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} a1={3} />;

// ---------- sol1-terms ----------
const Sol1Terms: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = [340, 760, 1180, 1600];
  const minus = ['3', '9', '81', '6561'];
  const terms = ['4', '10', '82', '6562'];
  return (
    <>
      <Eq tex={RULE} x={960} y={135} start={L(0, 0.2)} end={L(4)} size={72} center />
      {['4', '?', '?', '?'].map((v, i) => (
        <Fade key={i} x={cx[i]} y={290} start={L(0, 0.45 + i * 0.1)} end={L(1)} center>
          <div style={{ background: '#fff', border: `5px solid ${i === 0 ? GRN : C.line}`, borderRadius: 22, padding: '4px 26px', boxShadow: SHADOW, fontSize: 64, fontWeight: 900 }}>
            <Tex tex={`a_${i + 1}=${v}`} size={64} />
          </div>
        </Fade>
      ))}
      <Pill x={960} y={270} start={L(1, 0.4)} end={L(4)} color={VIO} center>subtract 1 from every term</Pill>
      <Eq tex={T`a^2-2a+1=(a-1)^2`} x={960} y={400} start={L(2, 0.3)} end={L(4)} size={84} center />
      <Parts x={960} y={535} center end={L(4)} size={64} parts={[[T`a_{n+1}-1=a_n^2-2a_n+2-1=a_n^2-2a_n+1`, L(3, 0.05)]]} />
      <Parts x={960} y={650} center end={L(4)} size={80} parts={[[T`=(a_n-1)^2`, L(3, 0.5), GRN]]} />
      {/* ladder */}
      {cx.map((x, i) => <NumBox key={i} cx={x} y={250} start={L(4, 0.2 + i * 0.2)} color={VIO}>{minus[i]}</NumBox>)}
      {cx.map((x, i) => <Eq key={i} tex={`a_${i + 1}-1`} x={x} y={385} start={L(4, 0.2 + i * 0.2)} size={52} center color={C.muted} />)}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Arrow x1={cx[i] + 125} y1={310} x2={cx[i + 1] - 125} y2={310} start={L(4, 0.3 + i * 0.2)} color={VIO} />
          <Eq tex={T`(\ )^2`} x={(cx[i] + cx[i + 1]) / 2} y={220} start={L(4, 0.3 + i * 0.2)} size={64} center color={VIO} />
        </div>
      ))}
      {cx.map((x, i) => (
        <div key={i}>
          <Arrow x1={x} y1={455} x2={x} y2={545} start={L(5, 0.05 + i * 0.1)} color={GRN} />
          <Eq tex={T`+1`} x={x + 30} y={462} start={L(5, 0.05 + i * 0.1)} size={56} color={GRN} />
          <NumBox cx={x} y={560} start={L(5, 0.1 + i * 0.1)} color={GRN}>{terms[i]}</NumBox>
          <Eq tex={`a_${i + 1}`} x={x} y={700} start={L(5, 0.1 + i * 0.1)} size={64} center color={C.muted} />
        </div>
      ))}
    </>
  );
};

// ---------- sol1-add ----------
const Sol1Add: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const LY = 650;
  const WL = L(5);
  return (
    <>
      <FigB lineY={LY} start={2} marker={[[L(0, 0.2), nx(1 / 4)], [L(0, 0.78), nx(9 / 20)], [L(1, 0.84), nx(409 / 820)]]} fadeSides={L(6)} glowC={L(7, 0.8)} />
      <Parts x={130} y={125} end={WL} size={54} parts={[[T`\dfrac14+\dfrac{2}{10}`, L(0, 0.08)], [T`=\dfrac{5}{20}+\dfrac{4}{20}`, L(0, 0.42)], [T`=\dfrac{9}{20}`, L(0, 0.76), VIO]]} />
      <Parts x={1000} y={125} end={WL} size={54} parts={[[T`\dfrac{9}{20}+\dfrac{4}{82}`, L(1, 0.05)], [T`=\dfrac{9}{20}+\dfrac{2}{41}`, L(1, 0.3)]]} />
      <Parts x={1000} y={285} end={WL} size={54} parts={[[T`=\dfrac{369}{820}+\dfrac{40}{820}`, L(1, 0.5)], [T`=\dfrac{409}{820}`, L(1, 0.82), VIO]]} />
      <Parts x={130} y={285} end={WL} size={54} parts={[[T`\dfrac{1}{2}=\dfrac{410}{820}`, L(2, 0.35)]]} />
      <Fade x={130} y={430} start={L(3, 0.45)} end={L(4)}>
        <div style={{ background: '#fff', border: `5px solid ${AMB}`, borderRadius: 999, padding: '2px 28px', boxShadow: SHADOW }}>
          <Tex tex={T`\dfrac{8}{6562}\approx 0.0012`} size={48} />
        </div>
      </Fade>
      <Fade x={130} y={450} start={L(4, 0.25)} end={WL} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 46, fontWeight: 800 }}>
        <span>each next share &lt;</span>
        <Tex tex={T`\dfrac{1}{1000}`} size={48} />
        <span>× the one before</span>
      </Fade>
      <Fade x={1070} y={450} start={L(4, 0.6)} end={WL}>
        <Tex tex={T`\text{rest}<\dfrac{8}{6562}\times 1.001\approx 0.0013`} size={48} />
      </Fade>
      <Fade x={130} y={450} start={WL + 6} end={L(7)}>
        <Tex tex={T`\text{rest}<\dfrac{8}{6562}\times 1.001\approx 0.0013`} size={48} />
      </Fade>
      <WindowPanel start={WL} lineY={LY} glow={L(7, 0.8)} />
      <Badge x={340} y={310} tex={T`\dfrac{1}{2}`} start={L(7, 0.78)} r={130} size={62} />
      <Card x={560} y={190} w={540} h={250} start={L(8, 0.15)} />
      <Fade x={830} y={215} start={L(8, 0.15)} center style={{ fontSize: 52, fontWeight: 900 }}>
        estimate <span style={{ color: RED }}>≠</span> proof
      </Fade>
      <Pill x={830} y={320} start={L(8, 0.5)} color={VIO} center>Solution 2</Pill>
    </>
  );
};

const WindowPanel: React.FC<{ start: number; lineY: number; glow: number }> = ({ start, lineY, glow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const ax = (v: number) => 1170 + (v - 0.4987) * (620 / 0.0014);
  const x1 = ax(409 / 820);
  const x2 = ax(0.5);
  const g = glow > 0 && f >= glow;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${nx(0.5) - 30} ${lineY - 22} L 1120 505 L 1830 505 L ${nx(0.5) + 34} ${lineY - 22} Z`} fill={VIO} fillOpacity={0.1} />
        <circle cx={nx(0.5)} cy={lineY} r={34} fill="none" stroke={VIO} strokeWidth={6} />
        <rect x={1120} y={130} width={710} height={375} rx={28} fill="#fff" stroke={VIO} strokeWidth={5} />
        <path d="M 1160 330 L 1800 330" stroke={C.ink} strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" />
        <rect x={x1} y={316} width={x2 - x1 + 1} height={28} fill={VIO} fillOpacity={0.55} />
        <path d={`M ${x1} 296 L ${x1} 364`} stroke={VIO} strokeWidth={6} />
        <path d={`M ${x2} 296 L ${x2} 364`} stroke={g ? OK : C.ink} strokeOpacity={g ? 1 : 0.55} strokeWidth={g ? 10 : 6} />
      </svg>
      <div style={{ position: 'absolute', left: 1475, top: 150, transform: 'translateX(-50%)', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>
        <Tex tex={T`0.4987<\text{sum}<0.5001`} size={50} />
      </div>
      <div style={{ position: 'absolute', left: x1 + 20, top: 362, transform: 'translateX(-50%)' }}><Tex tex={T`\dfrac{409}{820}`} size={48} color={VIO} /></div>
      <div style={{ position: 'absolute', left: x2 - 12, top: 362, transform: 'translateX(-50%)' }}><Tex tex={T`\dfrac{1}{2}`} size={48} color={g ? OK : C.muted} /></div>
    </div>
  );
};

// ---------- sol2-leftover ----------
const Sol2Leftover: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const eaten = eatFn([[L(2, 0.35), CUTS[0]], [L(3, 0.7), CUTS[1]], [L(5, 0.12), CUTS[2]]]);
  return (
    <>
      <Eq tex={T`\text{budget}\ \dfrac{1}{2}=\dfrac{1}{4-2}`} x={760} y={115} start={L(1, 0.2)} size={56} center />
      <BudgetBar start={L(1, 0.1)} eaten={eaten} />
      <Eq tex={T`\dfrac{1}{4}`} x={BX0 + 375} y={322} start={L(2, 0.38)} size={48} center color={VIO} />
      <Eq tex={T`\dfrac{2}{10}`} x={BX0 + 1050} y={322} start={L(3, 0.72)} size={48} center color={VIO} />
      <Eq tex={T`\dfrac{4}{82}`} x={BX0 + 1423} y={322} start={L(5, 0.14)} size={48} center color={VIO} />
      <LeftBox cx={1285} tex={T`\dfrac{1}{4}=\dfrac{2}{${amb('8')}}`} start={L(2, 0.65)} end={L(4, 0.55)} />
      <Eq tex={T`${amb('8')}=a_2-2=10-2`} x={1285} y={740} start={L(3, 0.1)} end={L(4, 0.55)} size={52} center />
      <Parts x={130} y={575} size={52} end={L(5)} parts={[[T`\dfrac{2}{8}-\dfrac{2}{10}`, L(4, 0.12)], [T`=\dfrac{20}{80}-\dfrac{16}{80}`, L(4, 0.35)], [T`=\dfrac{4}{${amb('80')}}`, L(4, 0.58)]]} />
      <Eq tex={T`${amb('80')}=a_3-2=82-2`} x={130} y={745} start={L(4, 0.62)} end={L(5)} size={52} />
      <LeftBox cx={1585} tex={T`\dfrac{4}{${amb('80')}}`} start={L(4, 0.6)} end={L(5, 0.25)} />
      <Lens start={L(5, 0.12)} eaten={eaten} />
      <LeftBox cx={1590} tex={T`\dfrac{8}{${amb('6560')}}`} start={L(5, 0.4)} end={L(6)} />
      {/* the three leftovers in a row */}
      {[T`\dfrac{2}{${amb('8')}}`, T`\dfrac{4}{${amb('80')}}`, T`\dfrac{8}{${amb('6560')}}`].map((tex, i) => (
        <div key={i}>
          <LeftBox cx={300 + i * 400} y={585} tex={tex} start={L(6, 0.05 + i * 0.08)} />
          <Eq tex={`a_${i + 2}-2`} x={300 + i * 400} y={745} start={L(6, 0.1 + i * 0.1)} size={52} center color={AMB_D} />
        </div>
      ))}
      <Fade x={1560} y={595} start={L(6, 0.45)} center>
        <ShapeMark on={L(6, 0.55)} />
      </Fade>
    </>
  );
};

const ShapeMark: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ display: 'inline-block', backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 14, padding: '6px 22px' }}>
      <Tex tex={T`\dfrac{2^n}{a_{n+1}-2}`} size={56} />
    </span>
  );
};

// ---------- sol2-why ----------
const Sol2Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const eaten = eatFn([[L(6, 0.05), CUTS[0]], [L(6, 0.38), CUTS[1]], [L(6, 0.68), CUTS[2]], [L(7, 0.3), BW]]);
  return (
    <>
      <Eq tex={T`\text{any term:}\ a`} x={160} y={115} start={L(0, 0.2)} end={L(5)} size={60} />
      <Eq tex={T`\dfrac{1}{a-2}-\dfrac{1}{a}`} x={160} y={215} start={L(1, 0.1)} end={L(5)} size={64} />
      <Parts x={160} y={410} end={L(5)} size={60} parts={[[T`=\dfrac{a-(a-2)}{a(a-2)}`, L(2, 0.1)], [T`\text{top}=2`, L(2, 0.6), GRN]]} />
      <Fade x={1000} y={205} start={L(3, 0.2)} end={L(5)}>
        <div style={{ border: `6px solid ${GRN}`, borderRadius: 22, padding: '4px 30px', display: 'inline-block', background: '#fff' }}>
          <Tex tex={T`=\dfrac{2}{a(a-2)}`} size={64} />
        </div>
      </Fade>
      <Parts x={160} y={660} end={L(5)} size={56} parts={[[T`a(a-2)=a^2-2a`, L(4, 0.1)], [T`=(a^2-2a+2)-2`, L(4, 0.42)], [T`=a_{\text{next}}-2`, L(4, 0.72), AMB_D]]} />
      {/* general rule */}
      <Eq tex={T`\dfrac{t}{a-2}-\dfrac{t}{a}=\dfrac{2t}{a_{\text{next}}-2}`} x={960} y={150} start={L(5, 0.1)} end={L(6)} size={76} center />
      <Parts x={960} y={400} center end={L(6)} size={72} parts={[[T`t`, L(5, 0.4)], [T`\longrightarrow`, L(5, 0.5), VIO], [T`2t`, L(5, 0.58), VIO]]} />
      <Fade x={1260} y={405} start={L(5, 0.55)} end={L(6)} style={{ fontSize: 52, fontWeight: 900, color: VIO }}>top doubles</Fade>
      <Parts x={960} y={540} center end={L(6)} size={72} parts={[[T`a-2`, L(5, 0.66)], [T`\longrightarrow`, L(5, 0.74), AMB_D], [T`a_{\text{next}}-2`, L(5, 0.82), AMB_D]]} />
      <Fade x={1400} y={545} start={L(5, 0.78)} end={L(6)} style={{ fontSize: 52, fontWeight: 900, color: AMB_D }}>next term − 2</Fade>
      {/* bar */}
      <BudgetBar start={L(6, 0)} eaten={eaten} />
      <LeftBox cx={1285} tex={T`\dfrac{1}{4}`} start={L(6, 0.1)} end={L(6, 0.4)} />
      <LeftBox cx={1585} tex={T`\dfrac{1}{20}`} start={L(6, 0.42)} end={L(6, 0.7)} />
      <LeftBox cx={1640} tex={T`\dfrac{1}{820}`} start={L(6, 0.72)} end={L(7, 0.3)} />
      <Lens start={L(6, 0.68)} eaten={eaten} />
      <Fade x={160} y={400} start={L(6, 0.12)} end={L(7, 0.3)} style={{ fontSize: 52, fontWeight: 800, color: GRN }}>leftover shrinks</Fade>
      <Badge x={470} y={270} tex={T`\dfrac{1}{2}`} start={L(7, 0.94)} r={115} size={56} />
      <Fade x={620} y={235} start={L(7, 0.95)} style={{ fontSize: 80, fontWeight: 900, color: OK }}>exactly!</Fade>
      <Card x={300} y={620} w={1320} h={190} start={L(8, 0.1)} border={GRN} />
      <Fade x={960} y={635} start={L(8, 0.15)} center style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        <div>Pick this when the bottoms follow a rule:</div>
        <div style={{ color: GRN }}>look for a leftover that keeps its shape</div>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const LY = 520;
  return (
    <>
      {/* A */}
      <Card x={160} y={130} w={1000} h={230} start={L(0, 0.05)} end={L(1)} border={RED} />
      <Pill x={200} y={205} start={L(0, 0.05)} end={L(1)} color={RED}>A</Pill>
      <Fade x={330} y={200} start={L(0, 0.1)} end={L(1)} style={{ fontSize: 56, fontWeight: 800 }}>stop after 1 term:</Fade>
      <Eq tex={T`\dfrac{1}{4}`} x={900} y={160} start={L(0, 0.25)} end={L(1)} size={64} color={RED} />
      <BudgetBar start={L(0, 0.2)} end={L(1)} eaten={eatFn([[L(0, 0.3), 750]])} />
      <Fade x={BX0 + 375} y={390} start={L(0, 0.55)} end={L(1)} center style={{ fontSize: 52, fontWeight: 800, color: RED }}>one block only</Fade>
      {/* B */}
      <Parts x={170} y={140} end={L(3)} size={64} parts={[[T`\dfrac{1}{a_1-1}=\dfrac{1}{4-1}=\dfrac{1}{3}`, L(1, 0.3), RED]]} />
      <Cross x={1080} y={230} start={L(1, 0.5)} end={L(3)} />
      <Pill x={1170} y={195} start={L(2, 0.2)} end={L(3)} color={RED} size={48}>squaring shortcut: −1</Pill>
      <Parts x={170} y={345} end={L(3)} size={64} parts={[[T`\dfrac{1}{a_1-2}=\dfrac{1}{4-2}=\dfrac{1}{2}`, L(1, 0.68), OK]]} />
      <Tick x={1080} y={435} start={L(1, 0.85)} end={L(3)} />
      <Pill x={1170} y={400} start={L(2, 0.45)} end={L(3)} color={OK} size={48}>leftover: −2</Pill>
      {/* D, E */}
      <FigB lineY={LY} start={L(3, 0.05)} crossDE={L(3, 0.62)} wall={L(4, 0.15)} dots={[[L(3, 0.2), nx(1 / 4)], [L(3, 0.3), nx(9 / 20)], [L(3, 0.4), nx(409 / 820)]]} />
      <Fade x={nx(1 / 4)} y={LY - 108} start={L(3, 0.22)} center style={{ fontSize: 50, fontWeight: 800, color: VIO }}>partial sums</Fade>
      <Parts x={960} y={215} center size={56} parts={[[T`\text{leftover}>0\ \Rightarrow\ \text{every partial sum}<\dfrac{1}{2}`, L(4, 0.3)]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard ox={330} oy={150} a1={3} st={[L(0, 0.3), L(0, 0.6), L(1, 0.15)]} hl={[[L(0, 0.3), L(0, 0.6)], null, [L(1, 0.15), L(1, 0.95)]]} />
      <Pill x={960} y={620} start={L(1, 0.5)} color={GRN} center>start at three</Pill>
    </>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = [330, 700, 1070, 1440];
  const a = ['2', '4', '16', '256'];
  const b = ['3', '5', '17', '257'];
  const VY = 560;
  const eaten = eatFn([[L(3, 0.2), 500], [L(3, 0.5), 1100]]);
  return (
    <>
      {cx.map((x, i) => (
        <div key={i}>
          <NumBox cx={x} y={125} w={200} start={L(0, 0.15 + i * 0.2)} color={VIO}>{a[i]}</NumBox>
          {i < 3 && <Arrow x1={x + 120} y1={185} x2={cx[i + 1] - 120} y2={185} start={L(0, 0.25 + i * 0.2)} color={VIO} />}
          {i < 3 && <Eq tex={T`(\ )^2`} x={(x + cx[i + 1]) / 2} y={105} start={L(0, 0.25 + i * 0.2)} size={52} center color={VIO} />}
          <NumBox cx={x} y={265} w={200} start={L(1, 0.15 + i * 0.15)} color={GRN}>{b[i]}</NumBox>
        </div>
      ))}
      {cx.map((x, i) => <Fade key={i} x={x + 105} y={225} start={L(1, 0.15 + i * 0.15)} style={{ fontSize: 48, fontWeight: 900, color: GRN }}>+1</Fade>)}
      <Eq tex={T`\text{budget}\ \dfrac{1}{3-2}=\dfrac{1}{1}=1`} x={960} y={395} start={L(2, 0.3)} end={L(3)} size={52} center />
      <BudgetBar start={L(2, 0.35)} eaten={eaten} cuts={[500]} y={VY} />
      <Eq tex={T`\dfrac{1}{3}`} x={BX0 + 250} y={410} start={L(3, 0.22)} size={48} center color={VIO} />
      <Eq tex={T`\dfrac{2}{5}`} x={BX0 + 800} y={410} start={L(3, 0.52)} size={48} center color={VIO} />
      <Parts x={130} y={655} size={50} parts={[[T`\dfrac{1}{3}+\dfrac{2}{5}`, L(3, 0.1)], [T`=\dfrac{5}{15}+\dfrac{6}{15}`, L(3, 0.35)], [T`=\dfrac{11}{15}`, L(3, 0.58), VIO]]} />
      <Parts x={1010} y={655} size={50} parts={[[T`\text{left}=1-\dfrac{11}{15}=\dfrac{4}{${amb('15')}}`, L(3, 0.8)]]} />
      <Eq tex={T`${amb('15')}=a_3-2=17-2`} x={1180} y={470} start={L(4, 0.3)} end={L(6)} size={52} />
      <Badge x={1740} y={330} tex={T`1`} start={L(6, 0.8)} r={90} size={110} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const eaten = eatFn([[L(0, 0.3), CUTS[0]], [L(0, 0.5), CUTS[1]], [L(0, 0.68), CUTS[2]], [L(0, 0.84), BW]], 24);
  return (
    <>
      <Eq tex={T`\text{leftover}=\dfrac{2^n}{a_{n+1}-2}`} x={960} y={140} start={L(0, 0.12)} size={80} center />
      <BudgetBar start={L(0, 0.2)} end={L(1)} eaten={eaten} y={BY + 60} />
      <Eq tex={T`\text{sum}=\dfrac{1}{a_1-2}`} x={960} y={410} start={L(1, 0.12)} size={80} center color={GRN} />
      <Eq tex={T`\text{rule } a_{n+1}=a_n^2-2a_n+2,\ a_1>2`} x={960} y={700} start={L(1, 0.4)} size={52} center color={C.muted} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-terms': Sol1Terms,
  'sol1-add': Sol1Add,
  'sol2-leftover': Sol2Leftover,
  'sol2-why': Sol2Why,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum, big, and the budget bar with the first blocks eaten and a lens on the tiny end.
// No 1/2 anywhere, no choices.
export const Thumb: React.FC = () => {
  const k = 0.4; // px per budget px
  const w = 1500 * k;
  const cuts = [750 * k, 1350 * k, (1350 + 12000 / 82) * k];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="x" style={{ color: RED }}>1/3?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 620 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\dfrac14+\dfrac{2}{10}+\dfrac{4}{82}`} size={66} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 195, whiteSpace: 'nowrap' }}>
          <Tex tex={T`+\dfrac{8}{6562}+\cdots`} size={66} />
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={640} height={620} viewBox="0 0 640 620">
          <defs>
            <clipPath id="tbc"><rect x={10} y={400} width={w} height={44} rx={10} /></clipPath>
            <clipPath id="tlc"><circle cx={470} cy={560} r={52} /></clipPath>
          </defs>
          <rect x={10} y={400} width={w} height={44} rx={10} fill="#fff" />
          <g clipPath="url(#tbc)">
            <rect x={10} y={400} width={w} height={44} fill={GRN} fillOpacity={0.4} />
            <rect x={10} y={400} width={cuts[2]} height={44} fill={VIO} />
            {cuts.slice(0, 2).map((c, i) => <rect key={i} x={10 + c - 2} y={400} width={4} height={44} fill="#fff" />)}
          </g>
          <rect x={10} y={400} width={w} height={44} rx={10} fill="none" stroke={C.ink} strokeOpacity={0.45} strokeWidth={4} />
          <circle cx={472} cy={560} r={52} fill="#fff" />
          <g clipPath="url(#tlc)">
            <rect x={400} y={520} width={50} height={80} fill={VIO} />
            <rect x={450} y={520} width={52} height={80} fill={GRN} fillOpacity={0.5} />
            <rect x={500} y={510} width={4} height={100} fill={C.ink} fillOpacity={0.6} />
          </g>
          <circle cx={472} cy={560} r={52} fill="none" stroke={VIO} strokeWidth={6} />
          <circle cx={w + 6} cy={422} r={16} fill="none" stroke={VIO} strokeWidth={4} />
          <path d={`M ${w + 2} 438 L 490 510`} stroke={VIO} strokeWidth={4} strokeDasharray="8 6" fill="none" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
