import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-coin-over-box-edge';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GOLD = '#f4c542';
const GOLD_D = '#b8901a';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tokens = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tokens(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const sm = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

// ---------- geometry ----------
type G = { L: number; R: number; T: number; B: number; r: number; x0: number; sideLen: number; rotSide: number };
const G1: G = { L: 460, R: 1000, T: 340, B: 800, r: 80, x0: 560, sideLen: 440, rotSide: 540 };
const G2: G = { L: 400, R: 1000, T: 400, B: 700, r: 120, x0: 520, sideLen: 160, rotSide: 180 };
type Pose = { cx: number; cy: number; rot: number };
const poseTop = (g: G, p: number): Pose => ({ cx: g.x0 + (g.R - g.x0) * p, cy: g.T - g.r, rot: 540 * p });
const posePivot = (g: G, q: number): Pose => ({ cx: g.R + g.r * Math.sin((q * Math.PI) / 2), cy: g.T - g.r * Math.cos((q * Math.PI) / 2), rot: 540 + 90 * q });
const poseSide = (g: G, s: number): Pose => ({ cx: g.R + g.r, cy: g.T + g.sideLen * s, rot: 630 + g.rotSide * s });
/** t in [0,3]: top roll, pivot at the corner, side roll. */
const trip = (g: G, t: number): Pose => (t < 1 ? poseTop(g, t) : t < 2 ? posePivot(g, t - 1) : poseSide(g, t - 2));

type TR = { sc: number; tx: number; ty: number };
const TR_INTRO: TR = { sc: 1, tx: 150, ty: -20 };
const TR_Q: TR = { sc: 0.72, tx: -250, ty: 70 };
const TR_S: TR = { sc: 0.88, tx: -330, ty: 60 };
const TR_V: TR = { sc: 0.8, tx: -255, ty: 80 };
const TR_ICON: TR = { sc: 0.78, tx: -243, ty: 60 };
const lerpTR = (a: TR, b: TR, k: number): TR => ({ sc: a.sc + (b.sc - a.sc) * k, tx: a.tx + (b.tx - a.tx) * k, ty: a.ty + (b.ty - a.ty) * k });
const scr = (tr: TR, x: number, y: number): [number, number] => [tr.sc * x + tr.tx, tr.sc * y + tr.ty];

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number, string?];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={/^[+=]/.test(t) ? `{}${t}` : t} size={size} color={col ?? (i === parts.length - 1 && lastColor ? lastColor : color)} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Sheet: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: color, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- spin meter ----------
const Meter: React.FC<{ start: number; vals: [string, number][]; end?: number }> = ({ start, vals, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let cur = '';
  let curAt = start;
  let last = false;
  vals.forEach(([v, s]) => { if (f >= s) { cur = v; curAt = s; last = v === '1170°'; } });
  return (
    <div style={{ position: 'absolute', left: 1440, top: 112, width: 400, height: 84, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `5px solid ${last ? OK : VIO}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 30px', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>spin:</span>
      {cur && <span style={{ fontSize: 60, fontWeight: 900, color: last ? OK : VIO, display: 'inline-block', transform: `scale(${pop(f, curAt)})` }}>{cur}</span>}
    </div>
  );
};

// ---------- coin ----------
const ArrowIcon: React.FC<{ size?: number; color?: string }> = ({ size = 56, color = VIO }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ flex: 'none' }}>
    <path d="M 12 30 A 18 18 0 1 1 30 48" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
    <polygon points="30,60 30,36 48,48" fill={color} />
  </svg>
);

const Coin: React.FC<{ cx: number; cy: number; r: number; rot?: number; arrow?: number; dot?: boolean; green?: boolean; ghost?: boolean; opacity?: number; rimGreen?: boolean }> = ({
  cx, cy, r, rot = 0, arrow = 0, dot = false, green = false, ghost = false, opacity = 1, rimGreen = false,
}) => {
  const s = r / 80;
  return (
    <g transform={`translate(${cx} ${cy})`} opacity={opacity}>
      {ghost ? (
        <circle r={r} fill="none" stroke="#9aa1b0" strokeWidth={5} strokeDasharray="14 10" />
      ) : (
        <circle r={r} fill={GOLD} stroke={rimGreen ? OK : GOLD_D} strokeWidth={rimGreen ? 9 : 5} />
      )}
      {!ghost && arrow > 0 && (
        <g transform={`rotate(${rot}) scale(${s})`}>
          <line x1={0} y1={0} x2={0} y2={-62 * arrow} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
          {arrow > 0.85 && <polygon points="0,-76 -17,-50 17,-50" fill={VIO} />}
          {dot && <circle cx={0} cy={-80} r={13} fill={RED} stroke="#fff" strokeWidth={4} />}
        </g>
      )}
      {!ghost && green && <circle r={13 * s} fill={OK} stroke="#fff" strokeWidth={4} />}
    </g>
  );
};

// ---------- the figure (box + coin), native coordinates ----------
const Chev: React.FC<{ x: number; y: number; rot: number; bump: number; o: number }> = ({ x, y, rot, bump, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o * (0.55 + 0.45 * bump)}>
    <path d="M -12 -17 L 11 0 L -12 17" fill="none" stroke={bump > 0.3 ? '#5f6779' : '#8f96a6'} strokeWidth={8 + 4 * bump} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const bumpAt = (f: number, s: number) => (s >= INF ? 0 : Math.sin(Math.PI * clamp01((f - s) / 26)));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type CoinState = Pose & { arrow?: number; dot?: boolean; green?: boolean; opacity?: number };
const Fig: React.FC<{
  g: G; tr: TR; coin?: CoinState | null; coins2?: React.ReactNode; ghostEnd?: boolean; chev?: number; pulse?: [number, number, number];
  topAt?: number; sideAt?: number; topText?: string; sideText?: string; rText?: string; rAt?: number; hingeAt?: number; startTick?: boolean; children?: React.ReactNode;
}> = ({ g, tr, coin, coins2, ghostEnd = false, chev = 0, pulse = [INF, INF, INF], topAt = INF, sideAt = INF, topText = '3π cm', sideText = '3π cm', rText, rAt = INF, hingeAt = INF, startTick = true, children }) => {
  const f = useCurrentFrame();
  const LS = 56 / tr.sc;
  const yb = g.T - 2 * g.r - 20;
  const xs = g.R + 2 * g.r + 30;
  const sy = g.T + g.sideLen;
  const topXs = [0.2, 0.4, 0.6, 0.8].map((k) => g.x0 + (g.R - g.x0) * k);
  const sideYs = [0.15, 0.35, 0.55, 0.75, 0.93].map((k) => g.T + 20 + (g.sideLen - 20) * k);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${tr.tx} ${tr.ty}) scale(${tr.sc})`}>
        <rect x={g.L} y={g.T} width={g.R - g.L} height={g.B - g.T} fill="#eef0f3" stroke="#333" strokeWidth={5} />
        {startTick && <line x1={g.x0} y1={g.T} x2={g.x0} y2={g.T + 26} stroke="#333" strokeWidth={6} />}
        {chev > 0 && (
          <>
            {topXs.map((x, i) => <Chev key={`t${i}`} x={x} y={g.T + 36} rot={0} o={chev} bump={bumpAt(f, pulse[0] + i * 4)} />)}
            <Chev x={g.R - 36} y={g.T + 36} rot={45} o={chev} bump={bumpAt(f, pulse[1])} />
            {sideYs.map((y, i) => <Chev key={`s${i}`} x={g.R - 36} y={y + 40} rot={90} o={chev} bump={bumpAt(f, pulse[2] + i * 4)} />)}
          </>
        )}
        {ghostEnd && <Coin cx={g.R + g.r} cy={sy} r={g.r} ghost />}
        {f >= topAt && (
          <g opacity={ease(f, topAt, 12)}>
            <path d={`M ${g.x0} ${yb + 16} L ${g.x0} ${yb} L ${g.R} ${yb} L ${g.R} ${yb + 16}`} fill="none" stroke="#555" strokeWidth={6} strokeLinejoin="round" />
            <text x={(g.x0 + g.R) / 2} y={yb - 16} textAnchor="middle" fontSize={LS} fontWeight={800} fill={C.ink}>{topText}</text>
          </g>
        )}
        {f >= sideAt && (
          <g opacity={ease(f, sideAt, 12)}>
            <path d={`M ${xs - 16} ${g.T} L ${xs} ${g.T} L ${xs} ${sy} L ${xs - 16} ${sy}`} fill="none" stroke="#555" strokeWidth={6} strokeLinejoin="round" />
            <text x={xs + 18} y={(g.T + sy) / 2 + LS * 0.35} textAnchor="start" fontSize={LS} fontWeight={800} fill={C.ink}>{sideText}</text>
          </g>
        )}
        {f >= hingeAt && <circle cx={g.R} cy={g.T} r={13} fill="#333" stroke="#fff" strokeWidth={4} opacity={ease(f, hingeAt, 8)} />}
        {children}
        {coins2}
        {coin && <Coin cx={coin.cx} cy={coin.cy} r={g.r} rot={coin.rot} arrow={coin.arrow ?? 0} dot={coin.dot} green={coin.green} opacity={coin.opacity ?? 1} />}
        {rText && f >= rAt && (
          <text x={coin?.cx ?? g.x0} y={(coin?.cy ?? g.T - g.r) + 16 / tr.sc} textAnchor="middle" fontSize={48 / tr.sc} fontWeight={900} fill={C.ink} opacity={ease(f, rAt, 10)}>{rText}</text>
        )}
      </g>
    </svg>
  );
};

// ---------- question card and choice row ----------
const CH = ['1080°', '1170°', '1260°', '1440°', '2160°'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; tickAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], tickAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clamp01((f - pulses[i]) / 26));
        const green = i === 1 && f >= tickAt;
        const gp = green ? pop(f, tickAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const P3 = <Tex tex={T`3\pi`} size={48} />;
const QCard: React.FC<{ x?: number; y?: number; w?: number; m?: [number, number, number, number, number, number] }> = ({ x = 800, y = 120, w = 1080, m = [INF, INF, INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A coin with a {mk(m[0], 'radius of 1 cm')} rolls {mk(m[3], 'without slipping')} {mk(m[1], <>{P3} cm along the flat top</>)} of a box until it reaches the edge. Then it rolls {mk(m[4], 'over the edge')} and {mk(m[5], <>{P3} cm down the side</>)}, always touching the box. {mk(m[2], 'Through how many degrees does the coin turn in all?')}
    </div>
  );
};
const VCard: React.FC<{ m?: [number, number, number, number] }> = ({ m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: 130, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A coin of {mk(m[0], 'radius 2 cm')} rolls {mk(m[1], <><Tex tex={T`6\pi`} size={48} /> cm along the top</>)} of a box, then over the edge and {mk(m[2], <><Tex tex={T`2\pi`} size={48} /> cm down the side</>)}. {mk(m[3], 'Through how many degrees does it turn?')}
    </div>
  );
};

// ---------- roll insets (screen coordinates) ----------
const IN_X = 980, IN_W = 880, IN_Y = 220, IN_H = 350, BASE_Y = 500, IR = 70, TICK_SP = IR * 0.7;
const RimTicks: React.FC<{ n: number }> = ({ n }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const b = i * 0.7;
      const sx = Math.sin(b), cy = Math.cos(b);
      return <line key={i} x1={(IR - 14) * sx} y1={(IR - 14) * cy} x2={(IR + 9) * sx} y2={(IR + 9) * cy} stroke={VIO} strokeWidth={7} strokeLinecap="round" />;
    })}
  </>
);
/** Coin rim ticks pressing onto matching ticks on the box top, one by one. */
const TicksInset: React.FC<{ start: number; end: number; r0: number; r1: number; labelAt: number }> = ({ start, end, r0, r1, labelAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = 3 * TICK_SP * sm(f, r0, r1);
  const cx0 = 1100;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Sheet x={IN_X} y={IN_Y} w={IN_W} h={IN_H} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={IN_X + 30} y1={BASE_Y} x2={IN_X + IN_W - 30} y2={BASE_Y} stroke="#333" strokeWidth={6} />
        {Array.from({ length: 8 }, (_, k) => {
          const hit = d >= k * TICK_SP - 1.5;
          return <line key={k} x1={cx0 + k * TICK_SP} y1={BASE_Y} x2={cx0 + k * TICK_SP} y2={BASE_Y + 26} stroke={hit ? OK : '#333'} strokeWidth={hit ? 9 : 6} strokeLinecap="round" />;
        })}
        <g transform={`translate(${cx0 + d} ${BASE_Y - IR}) rotate(${(d / IR) * (180 / Math.PI)})`}>
          <circle r={IR} fill={GOLD} stroke={GOLD_D} strokeWidth={5} />
          <RimTicks n={7} />
        </g>
        {f >= labelAt && (
          <g opacity={ease(f, labelAt, 12)}>
            <path d={`M ${cx0} ${BASE_Y + 40} L ${cx0} ${BASE_Y + 54} L ${cx0 + TICK_SP} ${BASE_Y + 54} L ${cx0 + TICK_SP} ${BASE_Y + 40}`} fill="none" stroke="#555" strokeWidth={5} />
            <text x={cx0 + TICK_SP / 2 + 30} y={BASE_Y + 62 + 40} textAnchor="middle" fontSize={52} fontWeight={800} fill={C.ink}>1 cm</text>
          </g>
        )}
      </svg>
    </div>
  );
};
/** One full turn on a flat road: the rim lays a green line (rim mode) or the center dot drags a string (center mode). */
const TurnInset: React.FC<{ start: number; end?: number; r0: number; r1: number; mode: 'rim' | 'center'; ir?: number }> = ({ start, end = INF, r0, r1, mode, ir = IR }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = sm(f, r0, r1);
  const d = 2 * Math.PI * ir * k;
  const cx0 = 1090;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Sheet x={IN_X} y={IN_Y} w={IN_W} h={IN_H} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={IN_X + 30} y1={BASE_Y} x2={IN_X + IN_W - 30} y2={BASE_Y} stroke="#333" strokeWidth={6} />
        {mode === 'rim' && <line x1={cx0} y1={BASE_Y} x2={cx0 + d} y2={BASE_Y} stroke={OK} strokeWidth={14} strokeLinecap="round" />}
        {mode === 'center' && <line x1={cx0} y1={BASE_Y - ir} x2={cx0 + d} y2={BASE_Y - ir} stroke={OK} strokeWidth={5} strokeLinecap="round" />}
        <g transform={`translate(${cx0 + d} ${BASE_Y - ir}) rotate(${k * 360})`}>
          <circle r={ir} fill={GOLD} stroke={mode === 'rim' ? OK : GOLD_D} strokeWidth={mode === 'rim' ? 9 : 5} />
          <line x1={0} y1={0} x2={0} y2={-(ir - 12)} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
          <polygon points={`0,${-ir + 8} -11,${-ir + 28} 11,${-ir + 28}`} fill={VIO} />
        </g>
        {mode === 'center' && <circle cx={cx0 + d} cy={BASE_Y - ir} r={12} fill={OK} stroke="#fff" strokeWidth={4} />}
      </svg>
    </div>
  );
};
/** A small loop of the coin tipping over the corner (screen coordinates), before/after ghosts with the 90° arc. */
const PivotInset: React.FC<{ start: number; end?: number; markAt: number }> = ({ start, end = INF, markAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = 70;
  const hx = 1290, hy = 610;
  const loop = ((f - start) % 100) / 100;
  const q = sm(loop * 100, 10, 60);
  const cx = hx + r * Math.sin((q * Math.PI) / 2);
  const cy = hy - r * Math.cos((q * Math.PI) / 2);
  const rot = 540 + 90 * q;
  const R2 = 120;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Sheet x={990} y={310} w={850} h={450} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={1010} y={hy} width={hx - 1010} height={130} fill="#eef0f3" stroke="#333" strokeWidth={5} />
        <circle cx={hx} cy={hy} r={11} fill="#333" />
        <Coin cx={hx} cy={hy - r} r={r} rot={540} arrow={1} opacity={0.45} />
        <Coin cx={hx + r} cy={hy} r={r} rot={630} arrow={1} opacity={0.45} />
        <Coin cx={cx} cy={cy} r={r} rot={rot} arrow={1} />
        {f >= markAt && (
          <g opacity={ease(f, markAt, 10)}>
            <path d={`M ${hx} ${hy - R2} A ${R2} ${R2} 0 0 1 ${hx + R2} ${hy}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
            <text x={hx + R2 * 0.72 + 22} y={hy - R2 * 0.72 - 6} fontSize={56} fontWeight={900} fill={AMB}>90°</text>
          </g>
        )}
      </svg>
    </div>
  );
};

// =============== scenes ===============
const SLIDE = 26;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const qAt = wf(scene, 0, "what's");
  const [px, py] = scr(TR_INTRO, 560, 260);
  const pulse: [number, number, number] = [wf(scene, 0, 'across'), wf(scene, 0, 'and', 0, 0, 0), wf(scene, 0, 'down')];
  return (
    <>
      <Fig g={G1} tr={TR_INTRO} coin={{ cx: 560, cy: 260, rot: 0 }} ghostEnd chev={1} pulse={pulse} />
      <div style={{ position: 'absolute', left: px - 100, top: py - 34, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, transform: 'translateX(-100%)', opacity: ease(f, 6, 10) }}>
        <span style={{ background: C.card, borderRadius: 999, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>Mira&apos;s coin</span>
      </div>
      <Chip x={px + 110} y={py - 100} start={qAt} color={VIO} soft size={56}><ArrowIcon size={52} /> ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = lerpTR(TR_INTRO, TR_Q, sm(f, 0, SLIDE));
  const m1 = wf(scene, 1, 'radius'), m2 = wf(scene, 1, 'three'), m3 = wf(scene, 3, 'through');
  const m4 = wf(scene, 2, 'never'), m5 = wf(scene, 2, 'over'), m6 = wf(scene, 2, 'three');
  const pulse: [number, number, number] = [wf(scene, 2, 'never'), wf(scene, 2, 'edge'), wf(scene, 2, 'down')];
  const ph = wf(scene, 3, 'here');
  return (
    <>
      <Fig g={G1} tr={tr} coin={{ cx: 560, cy: 260, rot: 0 }} ghostEnd chev={1} pulse={pulse} topAt={wf(scene, 1, 'three')} sideAt={wf(scene, 2, 'down')} rText="r=1" rAt={wf(scene, 1, 'radius')} />
      <QCard m={[m1, m2, m3, m4, m5, m6]} />
      <ChoiceRow x={60} y={725} pulses={[ph, ph + 5, ph + 10, ph + 15, ph + 20]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringAt = wf(scene, 0, 'corner');
  return (
    <>
      <Fig g={G1} tr={TR_Q} coin={{ cx: 560, cy: 260, rot: 0 }} ghostEnd chev={0.6} topAt={-100} sideAt={-100} rText="r=1" rAt={-100}>
        {f >= ringAt && <circle cx={G1.R} cy={G1.T} r={30} fill="none" stroke="#8a91a0" strokeWidth={7} opacity={ease(f, ringAt, 10)} />}
      </Fig>
      <Label x={800} y={140} start={4} center={false} size={64} weight={900}>What we know</Label>
      <Chip x={800} y={250} start={wf(scene, 0, 'slipping')} color={GRN} soft size={56}>no slipping</Chip>
      <Chip x={800} y={380} start={wf(scene, 0, 'touches')} color={GRN} soft size={56}>always touching, even at the corner</Chip>
      <Chip x={800} y={520} start={wf(scene, 1, 'degrees')} color={VIO} size={56}>Goal: total turn, in degrees</Chip>
      <ChoiceRow x={60} y={725} />
    </>
  );
};

const PS = 0.6;
/** Pause ring centred at (x, y) on screen, heading above it at y = hy. */
const PauseCountdown: React.FC<{ scene: Scene; x: number; y: number; hy: number }> = ({ scene, x, y, hy }) => (
  <>
    <Label x={x} y={hy} start={0} size={56} weight={900}>Pause &amp; try it<span style={{ color: GRN }}>!</span></Label>
    <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${PS})`, transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={x / PS} y={y / PS - 49} tick={TICK} label={<span />} />
    </div>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G1} tr={TR_Q} coin={{ cx: 560, cy: 260, rot: 0 }} ghostEnd chev={0.6} topAt={-100} sideAt={-100} rText="r=1" rAt={-100} />
    <QCard y={104} />
    <ChoiceRow x={60} y={725} />
    <PauseCountdown scene={scene} x={1660} y={724} hy={552} />
  </>
);

// ---------- solution 1 ----------
const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = lerpTR(TR_Q, TR_S, sm(f, 0, SLIDE));
  const L = (i: number) => at(scene, i);
  const arrowAt = wf(scene, 0, 'arrow');
  const arrow = lin(f, arrowAt, arrowAt + 22);
  const rollA = L(3) + 12, rollB = wf(scene, 3, 'one and a half', 3, 0);
  const p = sm(f, rollA, rollB);
  const pose = poseTop(G1, p);
  const cnt = p >= 0.999 ? '1 1/2' : p >= 0.667 ? '1' : p >= 0.333 ? '1/2' : '';
  const [csx, csy] = scr(TR_S, pose.cx, 340);
  return (
    <>
      <Fig g={G1} tr={tr} coin={{ ...pose, arrow }} ghostEnd chev={0} topAt={-100} sideAt={-100} />
      <Meter start={arrowAt + 12} vals={[['', arrowAt + 12], ['540°', wf(scene, 4, 'five hundred forty')]]} />
      <TicksInset start={L(1)} end={L(2)} r0={L(1) + 30} r1={L(1) + 160} labelAt={wf(scene, 1, 'one', 0, 0, 0)} />
      <TurnInset start={L(2)} end={L(3)} r0={L(2) + 4} r1={wf(scene, 2, 'two')} mode="rim" />
      <EqSplit x={IN_X} y={600} parts={[[T`2\pi \times 1`, wf(scene, 2, 'two')], [T`= 2\pi \text{ cm}`, wf(scene, 2, 'which')]]} end={L(3)} />
      {cnt && (
        <div style={{ position: 'absolute', left: csx - 70, top: csy + 22, display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '2px 22px', fontSize: 50, fontWeight: 900, color: VIO, transform: `scale(1)`, whiteSpace: 'nowrap' }}>
          <ArrowIcon size={48} /> {cnt}
        </div>
      )}
      <EqSplit x={IN_X + 20} y={230} parts={[[T`3\pi \div 2\pi`, wf(scene, 3, 'three pi over')], [T`= \dfrac{3}{2}`, wf(scene, 3, 'three halves')]]} />
      <Eq x={IN_X + 20} y={380} start={wf(scene, 3, 'one and a half')} tex={T`\dfrac{3}{2} = 1\dfrac{1}{2}\text{ turns}`} />
      <EqSplit x={IN_X + 20} y={560} parts={[[T`1\dfrac{1}{2} \times 360`, L(4) + 4], [T`= 540^\circ`, wf(scene, 4, 'five hundred forty')]]} lastColor={OK} size={64} />
    </>
  );
};

const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const q = sm(f, wf(scene, 2, 'swings'), wf(scene, 2, 'rests', 0, 16));
  const pose = posePivot(G1, q);
  const dotAt = wf(scene, 1, 'corner', 0, 0, 1);
  const hingeAt = wf(scene, 1, 'stays');
  const raAt = wf(scene, 3, 'right angle');
  const nAt = wf(scene, 3, 'ninety');
  const arcP = lin(f, nAt, nAt + 22);
  const [bx, by] = scr(TR_S, 1150, 335);
  const [dx, dy] = scr(TR_S, 940, 440);
  const [nrx, nry] = scr(TR_S, 940, 400);
  void dx; void dy;
  return (
    <>
      <Fig g={G1} tr={TR_S} coin={{ ...pose, arrow: 1, dot: f >= dotAt }} ghostEnd hingeAt={hingeAt} topAt={-100} sideAt={-100}
        coins2={null}>
        {f < wf(scene, 0, 'anymore') + 20 && <g opacity={ease(f, 4, 8) * (1 - ease(f, wf(scene, 0, 'anymore'), 16))}><Chev x={1070} y={255} rot={0} o={1} bump={0.6} /></g>}
        {f >= L(2) && f < L(3) + 80 && (
          <g opacity={0.5 * ease(f, L(2) + 30, 10)} transform="translate(905 405)">
            <rect x={-22} y={-34} width={44} height={68} rx={5} fill="none" stroke="#555" strokeWidth={5} />
            <rect x={14} y={-22} width={8} height={12} fill="#555" />
            <rect x={14} y={10} width={8} height={12} fill="#555" />
          </g>
        )}
        {f >= raAt && <path d={`M ${G1.R - 40} ${G1.T} L ${G1.R - 40} ${G1.T + 40} L ${G1.R} ${G1.T + 40}`} fill="none" stroke="#333" strokeWidth={6} opacity={ease(f, raAt, 8)} />}
        {f >= nAt && (
          <g>
            <path d={`M ${G1.R} ${G1.T - 125} A 125 125 0 0 1 ${G1.R + 125} ${G1.T}`} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeDasharray={196} strokeDashoffset={196 * (1 - arcP)} />
            {arcP > 0.95 && <polygon points={`${G1.R + 125},${G1.T + 22} ${G1.R + 108},${G1.T - 8} ${G1.R + 142},${G1.T - 8}`} fill={AMB} />}
            <text x={G1.R + 62} y={G1.T - 150} fontSize={56 / TR_S.sc} fontWeight={900} fill={AMB} opacity={ease(f, nAt + 10, 10)}>90°</text>
          </g>
        )}
      </Fig>
      <Meter start={-100} vals={[['540°', 0]]} />
      <Chip x={bx - 60} y={by - 110} start={L(0) + 4} end={L(1) + 20} color={RED} size={52}>box ends</Chip>
      {/* L4: the row */}
      <Eq x={IN_X + 40} y={200} start={nAt + 6} tex={T`90^\circ`} size={80} color={AMB} />
      <PivotInset start={L(4)} markAt={wf(scene, 4, 'ninety')} />
      <Chip x={120} y={430} start={L(4) + 8} color={AMB} soft size={52}>no rolling</Chip>
    </>
  );
};

const Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const r0 = wf(scene, 0, 'flat'), r1 = wf(scene, 0, 'five', 0, 0);
  const s = sm(f, r0, r1);
  const pose = poseSide(G1, s);
  const endAt = lineEnd(scene, 3);
  const icons: [string, number][] = [['roll', wf(scene, 1, 'three')], ['tip', wf(scene, 1, 'moves')], ['roll', wf(scene, 1, 'spin')]];
  const cw = wf(scene, 1, 'clockwise');
  const e = wf(scene, 3, 'one');
  return (
    <>
      <Fig g={G1} tr={TR_S} coin={{ ...pose, arrow: 1 }} ghostEnd topAt={-100} sideAt={-100} />
      <Meter start={-100} vals={[['540°', 0], ['1170°', e]]} />
      <EqSplit x={IN_X + 20} y={230} parts={[[T`3\pi`, wf(scene, 0, 'three', 0, 0, 0)], [T`\to 540^\circ`, wf(scene, 0, 'five')]]} size={64} />
      <Chip x={IN_X + 470} y={236} start={wf(scene, 0, 'five')} color={GRN} size={52}>+540°</Chip>
      {icons.map(([t, s0], i) => {
        const glow = Math.sin(Math.PI * clamp01((f - cw) / 30));
        return (
          <Chip key={i} x={IN_X + 20 + i * 290} y={380} start={s0} color={VIO} soft size={52}>
            <span style={{ display: 'inline-flex', transform: `rotate(${glow * 360}deg)` }}><ArrowIcon size={56} /></span> {t}
          </Chip>
        );
      })}
      <EqSplit x={IN_X} y={560} size={64} lastColor={OK} parts={[[T`540`, wf(scene, 2, 'five hundred forty')], [T`+ 90`, wf(scene, 2, 'ninety')], [T`+ 540`, wf(scene, 2, 'five hundred forty', 0, 0, 1)], [T`= 1170^\circ`, e]]} />
      <ChoiceRowCompact start={e} tickAt={wf(scene, 3, 'choice')} />
      <Chime start={endAt} />
    </>
  );
};
const ChoiceRowCompact: React.FC<{ start: number; tickAt: number }> = ({ start, tickAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 760, top: 735, display: 'flex', gap: 6, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 1 && f >= tickAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 16, padding: '4px 8px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.1, pop(f, tickAt)) : 1})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 6 }}>{'ABCDE'[i]}</span>{c}{green ? '✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const g = G1;
  // L3: top roll, quick pivot, side roll (string only on the flat parts); L4: replay the pivot with the arc string
  const t0 = L(2) + 8, t1 = L(2) + 66, p0 = L(2) + 70, p1 = L(2) + 100, s0 = L(2) + 104, s1 = L(2) + 160;
  let pose: Pose = { cx: g.x0, cy: g.T - g.r, rot: 0 };
  if (f >= L(2)) {
    if (f < p0) pose = poseTop(g, sm(f, t0, t1));
    else if (f < s0) pose = posePivot(g, sm(f, p0, p1));
    else pose = poseSide(g, sm(f, s0, s1));
  }
  const topLen = f >= L(2) ? sm(f, t0, t1) : 0;
  const sideLen = f >= s0 ? sm(f, s0, s1) : 0;
  const arcAt = wf(scene, 3, 'swings');
  const arcEnd = wf(scene, 3, 'circle', 0, 20);
  const arcP = sm(f, arcAt, arcEnd);
  const replay = f >= L(3);
  const coinGhost = replay ? 0.2 : 1;
  const q4 = sm(f, arcAt, arcEnd);
  const corner = replay ? posePivot(g, q4) : null;
  const [lx, ly] = scr(TR_S, 780, 176);
  const [sx, sy] = scr(TR_S, 905, 560);
  const dotOn = f >= wf(scene, 0, 'center');
  const barX = 980, barW = 880, barY = 390, bh = 64;
  const piece = (a: number, b: number) => [a * barW / 6.5, b * barW / 6.5];
  const [a1, a2] = piece(0, 3), [b1, b2] = piece(3, 3.5), [c1, c2] = piece(3.5, 6.5);
  const barAt = wf(scene, 4, 'three', 0, 0, 0);
  const grow = (s: number, d: number) => lin(f, s, s + d);
  const cutAt = wf(scene, 5, 'divide');
  const unit = (2 * barW) / 6.5;
  const cuts = [unit, 2 * unit, 3 * unit];
  const cutF = [cutAt + 6, cutAt + 26, cutAt + 46];
  const gap = (k: number) => Math.min(1, ease(f, cutF[Math.min(k, 2)] + 4, 10)) * 8;
  const qAt = wf(scene, 5, 'quarter');
  const noBar = L(6) - 4;
  return (
    <>
      <Win from={0} to={L(3)}>
        <Fig g={g} tr={TR_S} coin={replay ? null : { ...pose, arrow: 0, green: dotOn, opacity: coinGhost }} ghostEnd={false} topAt={-100} sideAt={-100} />
      </Win>
      <Win from={L(3) - 2}>
        <Fig g={g} tr={TR_S} coin={{ ...(corner as Pose), arrow: 0, green: true, opacity: ease(f, L(3), 10) }} ghostEnd={false} topAt={-100} sideAt={-100}
          coins2={<Coin cx={g.R + g.r} cy={g.T + g.sideLen} r={g.r} ghost opacity={0.7} />}>
          {f < L(3) ? null : null}
        </Fig>
      </Win>
      {/* strings (native, drawn in an own svg so they stay under the dot) */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(${TR_S.tx} ${TR_S.ty}) scale(${TR_S.sc})`}>
          {topLen > 0 && f < L(4) + 20 && <line x1={g.x0} y1={g.T - g.r} x2={g.x0 + (g.R - g.x0) * topLen} y2={g.T - g.r} stroke={OK} strokeWidth={5} strokeLinecap="round" />}
          {sideLen > 0 && f < L(4) + 20 && <line x1={g.R + g.r} y1={g.T} x2={g.R + g.r} y2={g.T + g.sideLen * sideLen} stroke={OK} strokeWidth={5} strokeLinecap="round" />}
          {f >= arcAt && f < L(4) + 20 && (
            <g>
              <path d={`M ${g.R} ${g.T - g.r} A ${g.r} ${g.r} 0 0 1 ${g.R + g.r} ${g.T}`} fill="none" stroke={OK} strokeWidth={5} strokeDasharray={126} strokeDashoffset={126 * (1 - arcP)} strokeLinecap="round" />
              <line x1={g.R} y1={g.T} x2={g.R} y2={g.T - g.r * ease(f, arcAt + 14, 12)} stroke="#555" strokeWidth={4} strokeDasharray="8 7" />
              <circle cx={g.R} cy={g.T} r={11} fill="#333" opacity={ease(f, arcAt, 8)} />
            </g>
          )}
          {f >= L(4) + 20 && f < L(5) + 40 && (
            <g opacity={1 - ease(f, L(4) + 20, 14)} />
          )}
        </g>
      </svg>
      <Label x={lx} y={ly} start={wf(scene, 2, 'three pi', 0, 0, 0)} end={L(4)} size={56} color={GRN}>{<Tex tex={T`3\pi`} size={56} color={GRN} />}</Label>
      <Label x={sx} y={sy} start={wf(scene, 2, 'three pi again', 0)} end={L(4)} size={56} color={GRN}>{<Tex tex={T`3\pi`} size={56} color={GRN} />}</Label>
      <Label x={512} y={292} start={arcAt + 6} end={L(4)} size={56} color={C.ink}>1</Label>
      {/* L2 inset */}
      <TurnInset start={L(1)} end={L(2)} r0={L(1) + 30} r1={wf(scene, 1, 'slides', 0, 6)} mode="center" />
      <EqSplit x={IN_X + 40} y={600} end={L(2)} parts={[[T`2\pi \text{ cm}`, wf(scene, 1, 'two')], [T`= 1\text{ turn}`, wf(scene, 1, 'centimeters')]]} />
      {/* L4 */}
      <EqSplit x={IN_X} y={230} end={L(4)} parts={[[T`2\pi \div 4`, wf(scene, 3, 'two pi over four')], [T`= \dfrac{\pi}{2}`, wf(scene, 3, 'pi over two')]]} />
      {/* L5: bar */}
      <EqSplit x={IN_X} y={215} end={L(6)} parts={[[T`3\pi`, wf(scene, 4, 'three')], [T`+ \dfrac{\pi}{2}`, wf(scene, 4, 'plus', 0, 0, 0)], [T`+ 3\pi`, wf(scene, 4, 'plus', 0, 0, 1)], [T`= \dfrac{13\pi}{2}`, wf(scene, 4, 'thirteen')]]} />
      <Win from={L(4) + 20} to={noBar}>
        <div style={{ position: 'absolute', left: barX, top: barY, width: barW, height: bh }}>
          {[[a1, a2, GRN, 0, 0], [b1, b2, AMB, 1, 1], [c1, c2, VIO, 2, 2]].map(([x1, x2, col, , idx], i) => {
            const gs = barAt + [0, 40, 80][i];
            const sh = idx === 2 ? gap(2) : idx === 1 ? gap(1) : 0;
            const w = ((x2 as number) - (x1 as number)) * grow(gs, 24);
            const cutShift = i === 0 ? 0 : i === 1 ? 0 : 0;
            void cutShift;
            return <div key={i} style={{ position: 'absolute', left: (x1 as number), top: 0, width: w, height: bh, background: col as string, borderRadius: 8 }} />;
          })}
          {f >= cutF[0] && cuts.map((cx, k) => f >= cutF[k] && (
            <div key={k} style={{ position: 'absolute', left: cx - 3, top: -14, width: 6, height: bh + 28, background: RED, borderRadius: 3, opacity: ease(f, cutF[k], 6) }} />
          ))}
        </div>
        <Label x={barX + (a1 + a2) / 2 - 60} y={barY + bh + 14} start={barAt + 20} end={cutAt} size={52} color={GRN}><Tex tex={T`3\pi`} size={56} color={GRN} /></Label>
        <Label x={barX + (b1 + b2) / 2} y={barY + bh + 14} start={barAt + 60} end={cutAt} size={52} color={AMB}><Tex tex={T`\dfrac{\pi}{2}`} size={56} color={AMB} /></Label>
        <Label x={barX + (c1 + c2) / 2 + 60} y={barY + bh + 14} start={barAt + 100} end={cutAt} size={52} color={VIO}><Tex tex={T`3\pi`} size={56} color={VIO} /></Label>
        {['1', '2', '3'].map((n, k) => (
          <Label key={n} x={barX + unit * k + unit / 2} y={barY - 78} start={cutF[k] + 6} size={56} weight={900} color={RED}>{n}</Label>
        ))}
        <Label x={barX + 3 * unit + (barW - 3 * unit) / 2} y={barY + bh + 14} start={qAt} size={56} weight={900} color={AMB}><Tex tex={T`\dfrac{1}{4}`} size={56} color={AMB} /></Label>
      </Win>
      <EqSplit x={IN_X} y={524} end={noBar} parts={[[T`\dfrac{13\pi}{2} \div 2\pi`, cutAt], [T`= \dfrac{13}{4}`, wf(scene, 5, 'thirteen')]]} />
      <Eq x={IN_X} y={704} end={noBar} start={wf(scene, 5, 'three and a quarter')} tex={T`\dfrac{13}{4} = 3\dfrac{1}{4}\text{ turns}`} />
      <EqSplit x={IN_X} y={300} size={72} lastColor={OK} parts={[[T`3\dfrac{1}{4} \times 360`, wf(scene, 6, 'three and a quarter')], [T`= 1170^\circ`, wf(scene, 6, 'one thousand')]]} />
      <Chip x={IN_X} y={620} start={wf(scene, 7, 'one rule')} color={VIO} soft size={52}>corners, curves: one rule</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; vAt: number; h: number; children: React.ReactNode }> = ({ from, to, letter, value, vAt, h, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 920, top: 130, width: 960, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 960, top: 156, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ fontSize: 72, fontWeight: 900, color: RED, opacity: ease(f, vAt, 8) }}>{value}</div>
      </div>
      {children}
    </div>
  );
};
const ArcMark: React.FC<{ r: number; at: number; ang: number; label?: boolean; color?: string; outer?: boolean }> = ({ r, at: a, ang, label = true, color = RED, outer = false }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = lin(f, a, a + 18);
  const len = (Math.PI / 2) * r;
  return (
    <g>
      <path d={`M ${G1.R} ${G1.T - r} A ${r} ${r} 0 0 1 ${G1.R + r} ${G1.T}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {label && <text x={outer ? G1.R + r + 14 : G1.R + r * Math.sin(ang) + 14} y={outer ? G1.T - 6 : G1.T - r * Math.cos(ang)} fontSize={64} fontWeight={900} fill={color} opacity={ease(f, a + 10, 10)}>90°</text>}
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const side = { cx: G1.R + G1.r, cy: G1.T, rot: 630 };
  const loopAt = wf(scene, 3, 'full');
  const loopP = lin(f, loopAt, loopAt + 30);
  const eAt = wf(scene, 5, 'pi times');
  const bar = (len: number, y: number, col: string, a: number) => (
    <div style={{ position: 'absolute', left: 80, top: y, width: len * lin(f, a, a + 22), height: 38, borderRadius: 19, background: col }} />
  );
  return (
    <>
      {/* left icons */}
      <Win from={0} to={L(1)}>
        <Fig g={G1} tr={TR_ICON} coin={{ ...side, arrow: 0 }} topAt={-100} sideAt={-100} startTick={false}>
          <path d={`M ${G1.R} ${G1.T - G1.r} A ${G1.r} ${G1.r} 0 0 1 ${G1.R + G1.r} ${G1.T}`} fill="none" stroke="#9aa1b0" strokeWidth={8} strokeDasharray="14 12" />
          <text x={G1.R + 30} y={G1.T - 86} fontSize={90} fontWeight={900} fill={RED} opacity={ease(f, wf(scene, 0, 'leaves'), 10)}>✗</text>
        </Fig>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Fig g={G1} tr={TR_ICON} coin={{ ...side, arrow: 0 }} topAt={-100} sideAt={-100} startTick={false}>
          <ArcMark r={125} ang={0.55} at={wf(scene, 1, 'ninety')} />
          <ArcMark r={260} ang={1.1} at={wf(scene, 1, 'twice')} outer />
        </Fig>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Fig g={G1} tr={TR_ICON} coin={{ ...side, arrow: 0 }} topAt={-100} sideAt={-100} startTick={false}>
          {f >= loopAt && (
            <g>
              <circle cx={G1.R} cy={G1.T} r={125} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={785} strokeDashoffset={785 * (1 - loopP)} transform={`rotate(-90 ${G1.R} ${G1.T})`} strokeLinecap="round" />
              {loopP > 0.95 && <polygon points={`${G1.R - 22},${G1.T - 112} ${G1.R + 6},${G1.T - 150} ${G1.R + 12},${G1.T - 98}`} fill={RED} />}
            </g>
          )}
        </Fig>
      </Win>
      <Win from={L(5)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={330} cy={290} r={100} fill={GOLD} stroke={GOLD_D} strokeWidth={6} />
          <line x1={330} y1={290} x2={330} y2={204} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
          <polygon points="330,186 313,214 347,214" fill={VIO} />
        </svg>
        <Label x={80} y={430} start={eAt + 14} center={false} size={56} color={RED}><Tex tex={T`\pi \times r`} size={60} color={RED} /></Label>
        {bar(Math.PI * 100, 510, RED, eAt)}
        <Label x={80} y={590} start={wf(scene, 6, 'six turns') + 14} center={false} size={56} color={OK}><Tex tex={T`2\pi \times r`} size={60} color={OK} /></Label>
        {bar(2 * Math.PI * 100, 670, OK, wf(scene, 6, 'six turns'))}
      </Win>
      {/* right cards */}
      <TrapCard from={0} to={L(1)} letter="A" h={400} value="1080°" vAt={wf(scene, 0, 'one thousand')}>
        <EqSplit x={970} y={360} parts={[[T`540`, wf(scene, 0, 'five hundred forty')], [T`+ 540`, wf(scene, 0, 'five hundred forty', 0, 0, 1)], [T`= 1080`, wf(scene, 0, 'five hundred forty', 0, 0, 1)]]} size={64} />
      </TrapCard>
      <TrapCard from={L(1)} to={L(3)} letter="C" h={500} value="1260°" vAt={wf(scene, 1, 'one thousand')}>
        <Chip x={970} y={290} start={wf(scene, 1, 'ninety')} color={RED} soft size={56}>90°</Chip>
        <Chip x={1210} y={290} start={wf(scene, 1, 'twice')} color={RED} soft size={56}>90° again</Chip>
        <EqSplit x={970} y={470} size={54} parts={[[T`540`, wf(scene, 2, 'five hundred forty')], [T`+ 90`, wf(scene, 2, 'ninety')], [T`+ 90`, wf(scene, 2, 'ninety', 0, 0, 1), RED], [T`+ 540`, wf(scene, 2, 'five hundred forty', 0, 0, 1)], [T`= 1260`, wf(scene, 2, 'one thousand')]]} />
      </TrapCard>
      <TrapCard from={L(3)} to={L(5)} letter="D" h={500} value="1440°" vAt={wf(scene, 3, 'one thousand')}>
        <Chip x={970} y={290} start={wf(scene, 3, 'full')} color={RED} soft size={56}>a full turn?</Chip>
        <EqSplit x={970} y={470} size={60} parts={[[T`540`, wf(scene, 4, 'five hundred forty')], [T`+ 360`, wf(scene, 4, 'three hundred sixty'), RED], [T`+ 540`, wf(scene, 4, 'five hundred forty', 0, 0, 1)], [T`= 1440`, wf(scene, 4, 'one thousand')]]} />
      </TrapCard>
      <TrapCard from={L(5)} to={INF} letter="E" h={700} value="2160°" vAt={wf(scene, 5, 'two thousand')}>
        <Chip x={970} y={290} start={eAt} color={RED} soft size={56}>rim = π × r ?</Chip>
        <Chip x={1420} y={290} start={wf(scene, 5, 'no corner')} color={RED} soft size={56}>no corner?</Chip>
        <EqSplit x={970} y={410} size={64} parts={[[T`3\pi`, wf(scene, 6, 'top')], [T`+ 3\pi`, wf(scene, 6, 'plus')], [T`= 6\pi`, wf(scene, 6, 'six')]]} />
        <EqSplit x={970} y={530} size={64} parts={[[T`6\pi \div \pi`, wf(scene, 6, 'six pi over pi')], [T`= 6\text{ turns}`, wf(scene, 6, 'six turns')]]} />
        <EqSplit x={970} y={650} size={64} parts={[[T`6 \times 360`, wf(scene, 6, 'six times')], [T`= 2160`, wf(scene, 6, 'two thousand')]]} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G2} tr={TR_V} coin={{ cx: G2.x0, cy: G2.T - G2.r, rot: 0 }} topAt={wf(scene, 0, 'six')} sideAt={wf(scene, 1, 'two')} topText="6π cm" sideText="2π cm" rText="r=2" rAt={wf(scene, 0, 'two')} startTick />
    <VCard m={[wf(scene, 0, 'radius'), wf(scene, 0, 'six'), wf(scene, 1, 'two'), wf(scene, 1, 'through')]} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G2} tr={TR_V} coin={{ cx: G2.x0, cy: G2.T - G2.r, rot: 0 }} topAt={-100} sideAt={-100} topText="6π cm" sideText="2π cm" rText="r=2" rAt={-100} />
    <VCard />
    <PauseCountdown scene={scene} x={1420} y={700} hy={510} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const g = G2;
  const a0 = L(0) + 6;
  const arrow = lin(f, a0, a0 + 20);
  let pose: Pose = { cx: g.x0, cy: g.T - g.r, rot: 0 };
  if (f >= L(1)) {
    if (f < L(2) + 2) pose = poseTop(g, sm(f, L(1) + 6, wf(scene, 1, 'turns')));
    else if (f < L(2) + 26) pose = posePivot(g, sm(f, L(2) + 2, L(2) + 22));
    else pose = poseSide(g, sm(f, L(2) + 28, wf(scene, 2, 'one hundred eighty', 0, -4)));
  }
  const [cx, cy] = scr(TR_V, g.R + 40, g.T - 2 * g.r - 20);
  void cx; void cy;
  const [hx, hy] = scr(TR_V, 1120, 250);
  const e = wf(scene, 4, 'eight');
  return (
    <>
      <Fig g={g} tr={TR_V} coin={{ ...pose, arrow }} topAt={-100} sideAt={-100} topText="6π cm" sideText="2π cm" />
      <TurnInset start={L(0)} end={L(1)} r0={L(0) + 4} r1={wf(scene, 0, 'four')} mode="rim" ir={100} />
      <EqSplit x={IN_X} y={600} end={L(1)} parts={[[T`2\pi \times 2`, wf(scene, 0, 'two', 0, 0, 0)], [T`= 4\pi \text{ cm}`, wf(scene, 0, 'four')]]} />
      <EqSplit x={IN_X} y={180} size={56} parts={[[T`6\pi \div 4\pi`, wf(scene, 1, 'six')], [T`= 1\dfrac{1}{2}\text{ turns}`, wf(scene, 1, 'one and a half')]]} />
      <EqSplit x={IN_X} y={310} size={56} parts={[[T`1\dfrac{1}{2} \times 360`, wf(scene, 1, 'turns')], [T`= 540^\circ`, wf(scene, 1, 'five hundred forty')]]} />
      <EqSplit x={IN_X} y={450} size={56} parts={[[T`2\pi \div 4\pi`, wf(scene, 2, 'two pi over four pi')], [T`= \dfrac{1}{2}\text{ turn}`, wf(scene, 2, 'half')]]} />
      <EqSplit x={IN_X} y={580} size={56} parts={[[T`\dfrac{1}{2} \times 360`, wf(scene, 2, 'turn')], [T`= 180^\circ`, wf(scene, 2, 'one hundred eighty')]]} />
      <Chip x={hx - 40} y={hy - 70} start={wf(scene, 3, 'ninety')} color={AMB} size={52}>+90°</Chip>
      <EqSplit x={IN_X} y={740} size={72} lastColor={OK} parts={[[T`540`, wf(scene, 3, 'adds')], [T`+ 90`, wf(scene, 3, 'ninety')], [T`+ 180`, wf(scene, 3, 'in')], [T`= 810^\circ`, e]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const rAt = wf(scene, 0, 'rolling'), tAt = wf(scene, 0, 'tips'), eAt = wf(scene, 0, 'edge');
  const [t1x, t1y] = scr(TR_S, 780, 560);
  const [t3x, t3y] = scr(TR_S, 1200, 650);
  const [t2x, t2y] = scr(TR_S, 1130, 205);
  return (
    <>
      <Fig g={g} tr={TR_S} coin={{ cx: g.R + g.r, cy: g.T + g.sideLen, rot: 1170, arrow: 1 }} topAt={-100} sideAt={-100} startTick={false}>
        <line x1={g.x0} y1={g.T} x2={g.R} y2={g.T} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={ease(f, rAt, 12)} />
        <line x1={g.R} y1={g.T} x2={g.R} y2={g.T + g.sideLen} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={ease(f, rAt, 12)} />
        <circle cx={g.R} cy={g.T} r={20} fill={AMB} opacity={ease(f, tAt, 12)} />
      </Fig>
      <Chip x={t1x - 130} y={t1y - 30} start={rAt} color={GRN} size={52}>roll 540°</Chip>
      <Chip x={t2x - 20} y={t2y - 30} start={tAt} color={AMB} size={52}>tip 90°</Chip>
      <Chip x={t3x - 40} y={t3y} start={rAt + 20} color={GRN} size={52}>roll 540°</Chip>
      <EqSplit x={IN_X} y={300} size={72} lastColor={OK} parts={[[T`540 + 90 + 540`, eAt - 4], [T`= 1170^\circ`, wf(scene, 0, 'at each')]]} />
      <SignOff start={at(scene, 1, 0.1)} text={"Find a coin and a shoebox, and watch the edge turn for yourself. Take\u00a0it\u00a0easy!"} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flat': Flat,
  'sol1-edge': Edge,
  'sol1-side': Side,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the coin balanced on the box edge mid-tip. No answer, no 90° mark, no choices.
export const Thumb: React.FC = () => {
  const cx0 = 330, cy0 = 300; // corner
  const r = 92;
  const th = 45; // mid-tip
  const px = cx0 + r * Math.sin((th * Math.PI) / 180), py = cy0 - r * Math.cos((th * Math.PI) / 180);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Total', <span key="u" style={{ color: RED }}>Spin?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        <rect x={20} y={cy0} width={cx0 - 20} height={270} fill="#eef0f3" stroke="#333" strokeWidth={7} />
        {[90, 170].map((x) => <g key={x} transform={`translate(${x} ${cy0 + 44})`}><path d="M -14 -20 L 12 0 L -14 20" fill="none" stroke="#aab0be" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        {[380, 450, 520].map((y) => <g key={y} transform={`translate(${cx0 - 44} ${y}) rotate(90)`}><path d="M -14 -20 L 12 0 L -14 20" fill="none" stroke="#aab0be" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>)}
        <circle cx={px} cy={py} r={r} fill={GOLD} stroke={GOLD_D} strokeWidth={7} />
        <g transform={`translate(${px} ${py}) rotate(${540 + th})`}>
          <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <polygon points={`0,${-r * 0.98} -20,${-r * 0.62} 20,${-r * 0.62}`} fill={VIO} />
        </g>
        <circle cx={cx0} cy={cy0} r={12} fill="#333" />
        <text x={175} y={110} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink}>3π</text>
        <path d="M 40 150 L 40 130 L 310 130 L 310 150" fill="none" stroke="#555" strokeWidth={7} />
        <path d="M 392 340 L 412 340 L 412 570 L 392 570" fill="none" stroke="#555" strokeWidth={7} />
        <text x={440} y={470} fontSize={72} fontWeight={900} fill={C.ink}>3π</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
