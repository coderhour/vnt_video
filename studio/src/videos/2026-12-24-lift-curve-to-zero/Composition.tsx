import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-lift-curve-to-zero';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const PUR = '#7b61ff'; // outer pair
const GRN = '#0cc281'; // inner pair
const ORG = '#f59e0b'; // the lift c
const RED = C.red;
const NAVY = '#2f3a56';
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 22;

// ---------- the curve (same formula everywhere, y up) ----------
const Q = (x: number) => (x - 1) * (x - 2) * (x - 3) * (x - 4);
const XR: [number, number] = [0.4, 5.4];
const YR: [number, number] = [-2.6, 3.4];
const LOW1 = (5 - Math.sqrt(5)) / 2;
const LOW2 = (5 + Math.sqrt(5)) / 2;

type PlaneP = {
  id: string; x: number; y: number; w: number; h: number; lift?: number; stroke?: number;
  floorLabel?: boolean; yNeg?: number; xlab?: number; dotStart?: number[]; dotNum?: boolean; level?: number; levelLabel?: number;
  glow?: number; arrow?: string; arrowStart?: number; tag?: boolean; start?: number; dotR?: number; mirror?: number;
  kids?: (X: (x: number) => number, Y: (y: number) => number, f: number) => React.ReactNode;
};
const Plane: React.FC<PlaneP> = ({ id, x, y, w, h, lift = 0, stroke = 8, floorLabel = false, yNeg = INF, xlab = INF, dotStart = [0, 0, 0, 0], dotNum = false, level = INF, levelLabel = INF, glow = INF, arrow, arrowStart = 0, tag = false, start = 0, dotR = 13, mirror = INF, kids }) => {
  const f = useCurrentFrame();
  const X = (v: number) => ((v - XR[0]) / (XR[1] - XR[0])) * w;
  const Y = (v: number) => ((YR[1] - v) / (YR[1] - YR[0])) * h;
  const pts: string[] = [];
  for (let v = XR[0]; v <= XR[1] + 1e-9; v += 0.02) pts.push(`${pts.length ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(Q(v) + lift).toFixed(1)}`);
  const d = pts.join('');
  const fy = Y(0);
  const o = ease(f, start, 10);
  const gl = f >= glow ? 0.35 + 0.35 * Math.sin((f - glow) / 6) ** 2 : 0;
  const inWin = (v: number) => Y(v) >= 0 && Y(v) <= h;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o }} width={w} height={h}>
      <defs>
        <clipPath id={`${id}a`}><rect x={0} y={0} width={w} height={fy + stroke / 2 + 1} /></clipPath>
        <clipPath id={`${id}b`}><rect x={0} y={fy + stroke / 2 + 1} width={w} height={Math.max(0, h - fy - stroke / 2 - 1)} /></clipPath>
        <clipPath id={`${id}c`}><rect x={0} y={0} width={w} height={h} /></clipPath>
      </defs>
      <rect x={0} y={0} width={w} height={h} rx={26} fill="#fff" stroke={C.line} strokeWidth={4} />
      <line x1={0} x2={w} y1={fy} y2={fy} stroke="#5b6478" strokeWidth={5} />
      {gl > 0 && <line x1={0} x2={w} y1={fy} y2={fy} stroke={GRN} strokeWidth={22} opacity={gl} strokeLinecap="round" />}
      {floorLabel && <text x={-18} y={fy + 16} fontSize={52} fontWeight={800} fill={C.ink} textAnchor="end">0</text>}
      {f >= yNeg && <g opacity={ease(f, yNeg, 8)}><text x={-18} y={Y(-1) + 16} fontSize={52} fontWeight={800} fill={RED} textAnchor="end">−1</text><line x1={0} x2={14} y1={Y(-1)} y2={Y(-1)} stroke={RED} strokeWidth={4} /></g>}
      {f >= xlab && [1, 2, 3, 4, ...(arrow ? [5] : [])].map((n) => (
        <g key={n} opacity={ease(f, xlab, 10)}>
          <line x1={X(n)} x2={X(n)} y1={n === 5 ? h - 14 : Y(lift)} y2={h} stroke={C.line} strokeWidth={3} strokeDasharray="6 8" />
          <text x={X(n)} y={h + 52} fontSize={52} fontWeight={800} fill={C.ink} textAnchor="middle">{n}</text>
        </g>
      ))}
      {f >= mirror && <g opacity={ease(f, mirror, 10)}><line x1={X(2.5)} x2={X(2.5)} y1={0} y2={h} stroke="#6b7280" strokeWidth={5} strokeDasharray="14 10" /><text x={X(2.5) + 12} y={44} fontSize={48} fontWeight={800} fill="#6b7280">x = 2.5</text></g>}
      {f >= level && inWin(lift) && <g opacity={ease(f, level, 10)}>
        <line x1={0} x2={w} y1={Y(lift)} y2={Y(lift)} stroke={ORG} strokeWidth={5} strokeDasharray="16 10" />
        {f >= levelLabel && <text x={X(4.65)} y={Y(lift) - 16} fontSize={56} fontWeight={900} fill={ORG} textAnchor="middle">c</text>}
      </g>}
      <g clipPath={`url(#${id}a)`}><path d={d} fill="none" stroke={NAVY} strokeWidth={stroke} strokeLinejoin="round" /></g>
      <g clipPath={`url(#${id}b)`}><path d={d} fill="none" stroke={RED} strokeWidth={stroke} strokeLinejoin="round" /></g>
      {[1, 2, 3, 4].map((n, i) => (f >= dotStart[i] && inWin(lift) ? (
        <g key={n} transform={`translate(${X(n)} ${Y(lift)}) scale(${pop(f, dotStart[i])})`}>
          <circle r={dotR} fill={ORG} stroke="#fff" strokeWidth={4} />
          {dotNum && <text y={dotR * 0.38} fontSize={dotR * 1.2} fontWeight={900} fill="#fff" textAnchor="middle">{n}</text>}
        </g>
      ) : null))}
      {arrow && f >= arrowStart && (
        <g opacity={ease(f, arrowStart, 10)}>
          <line x1={X(5)} x2={X(5)} y1={fy} y2={0} stroke={ORG} strokeWidth={5} strokeDasharray="12 10" />
          <path d={`M${X(5)} 0 V-56 l -24 26 m 24 -26 l 24 26`} fill="none" stroke={ORG} strokeWidth={8} strokeLinecap="round" />
          <text x={w} y={-72} fontSize={arrow.length < 5 ? 66 : 52} fontWeight={900} fill={C.ink} textAnchor="end">{arrow}</text>
        </g>
      )}
      {tag && <text x={w - 18} y={h - 18} fontSize={40} fontWeight={700} fill={C.muted} textAnchor="end" fontStyle="italic">sketch</text>}
      <g clipPath={`url(#${id}c)`}>{kids ? kids(X, Y, f) : null}</g>
    </svg>
  );
};

// ---------- building blocks ----------
type Stage = [string, number];
const EqSeq: React.FC<{ x: number; y: number; stages: Stage[]; size?: number; color?: string; center?: boolean; end?: number }> = ({ x, y, stages, size = 60, color = C.ink, center = false, end = INF }) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: ease(f, first, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; end?: number; color?: string; fill?: string; size?: number; weight?: number; fg?: string; pulse?: number; children: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, color = '#cfd4e2', fill = '#fff', size = 56, weight = 900, fg = C.ink, pulse = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, color: fg, border: `6px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: size, fontWeight: weight, lineHeight: 1.15, padding: '4px 10px', whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px) scale(${1 + 0.12 * p})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Ans: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 100, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 999, padding: '6px 46px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(33,196,93,0.35)' }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Number line with labelled ticks and an optional sliding marker. */
const NumLine: React.FC<{ x: number; y: number; w: number; min: number; max: number; ticks: [number, string, string?][]; start: number; end?: number; marker?: { from: number; to: number; at: number; dur: number }; apart?: [number, number, string, number] }> = ({ x, y, w, min, max, ticks, start, end = INF, marker, apart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (v: number) => ((v - min) / (max - min)) * w;
  const mv = marker ? marker.from + (marker.to - marker.from) * ease(f, marker.at, marker.dur) : 0;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={w} height={120}>
      <line x1={0} x2={w} y1={60} y2={60} stroke="#5b6478" strokeWidth={6} strokeLinecap="round" />
      {ticks.map(([v, t, col], i) => (
        <g key={i}>
          <circle cx={P(v)} cy={60} r={11} fill={col ?? NAVY} />
          <text x={P(v)} y={128} fontSize={52} fontWeight={900} fill={col ?? C.ink} textAnchor="middle">{t}</text>
        </g>
      ))}
      {apart && f >= apart[3] && (
        <g opacity={ease(f, apart[3], 10)}>
          <path d={`M${P(apart[0])} 18 H${P(apart[1])}`} stroke={ORG} strokeWidth={6} />
          <text x={(P(apart[0]) + P(apart[1])) / 2} y={4} fontSize={50} fontWeight={900} fill={ORG} textAnchor="middle">{apart[2]}</text>
        </g>
      )}
      {marker && f >= marker.at - 4 && <circle cx={P(mv)} cy={60} r={22} fill={ORG} stroke="#fff" strokeWidth={5} />}
    </svg>
  );
};

// ---------- question card, choice row, sketch ----------
const CHOICES = ['23', '24', '25', '26', '49'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; mDeg?: number; mEq?: number; mReal?: number; mNeg?: number; size?: number }> = ({ x = 60, y, w, mDeg = INF, mEq = INF, mReal = INF, mNeg = INF, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <div>P(x) is a polynomial of {mk(mDeg, 'degree 4')} with {mk(mDeg, 'leading coefficient 1')}.</div>
      <div style={{ margin: '4px 0' }}>{mk(mEq, <Tex tex={T`P(1)=P(2)=P(3)=P(4)`} size={size + 4} />)}</div>
      <div>The equation P(x) = 0 has a {mk(mReal, 'real solution')}, but P(x) is {mk(mNeg, 'never negative')}.</div>
      <div>What is P(5)?</div>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; lit?: [number, number][]; greenAt?: number }> = ({ x, y, size = 52, lit = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  let cur = -1;
  for (const [i, s] of lit) if (f >= s) cur = i;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const on = i === cur;
        return (
          <div key={i} style={{ background: on ? '#fff' : C.card, color: C.ink, border: `5px solid ${on ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${on ? 1.08 : 1})` }}>
            <span style={{ color: C.muted, marginRight: 10 }}>{LET[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
/** The pinned result row: P(5) = 24 + c. */
const Pinned: React.FC<{ x: number; y: number; start: number; toOne?: number; toSum?: number; size?: number }> = ({ x, y, start, toOne = INF, toSum = INF, size = 76 }) => (
  <EqSeq x={x} y={y} size={size} stages={[
    [T`P(5)=24+\textcolor{#f59e0b}{c}`, start],
    [T`P(5)=24+\textcolor{#f59e0b}{1}`, toOne],
    [T`P(5)=24+\textcolor{#f59e0b}{1}=\textcolor{#21c45d}{25}`, toSum],
  ]} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 0, 0.55);
  const l1 = at(scene, 1, 0.45);
  return (
    <>
      <Plane id="in" x={40} y={170} w={940} h={620} lift={1} tag glow={l1} />
      <div style={{ position: 'absolute', left: 1040, top: 270, display: 'flex', alignItems: 'center', fontSize: 130, fontWeight: 900 }}>
        <Tex tex="P(5)=" size={130} />
        <span style={{ position: 'relative', marginLeft: 14 }}>
          <Tex tex="24" size={130} color={f >= s ? RED : C.ink} />
          {f >= s && <div style={{ position: 'absolute', left: -10, top: '52%', width: 'calc(100% + 20px)', transform: 'scaleX(1)', height: 12, borderRadius: 6, background: RED, clipPath: `inset(0 ${100 - 100 * ease(f, s, 12)}% 0 0)` }} />}
        </span>
      </div>
      <Chip x={1450} y={520} start={l1} color={GRN} size={64} center>never negative</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1160} mDeg={at(scene, 0, 0.55)} mEq={at(scene, 1, 0.3)} mReal={at(scene, 2, 0.4)} mNeg={at(scene, 2, 0.75)} />
    <ChoiceRow x={60} y={690} size={52} lit={[[0, at(scene, 4, 0.1)], [1, at(scene, 4, 0.4)], [2, at(scene, 4, 0.7)], [3, at(scene, 5, 0.1)], [4, at(scene, 5, 0.5)]]} />
    <Plane id="qs" x={1290} y={230} w={580} h={470} lift={1} tag stroke={7} arrow="P(5) = ?" arrowStart={at(scene, 3, 0.1)} dotStart={[at(scene, 1, 0.2), at(scene, 1, 0.4), at(scene, 1, 0.6), at(scene, 1, 0.8)]} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Plane id="as" x={60} y={210} w={1000} h={560} lift={1} tag arrow="P(5) = ?" arrowStart={0} xlab={at(scene, 0, 0.15)} level={at(scene, 0, 0.45)} levelLabel={at(scene, 0, 0.6)} glow={at(scene, 1, 0.4)} />
    <Box x={1120} y={230} w={740} h={110} start={at(scene, 1, 0.45)} color={GRN} size={56}>lowest value = 0</Box>
    <Label x={1490} y={400} start={at(scene, 0, 0.6)} size={56} color={ORG} weight={900}>same height: c</Label>
    <Box x={1120} y={560} w={740} h={110} start={0} color={PUR} size={60}>Goal: P(5)</Box>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1160} />
    <ChoiceRow x={60} y={690} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={380} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Shift: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const l2 = c(2, 0);
  const rows = [1, 2, 3, 4];
  const col = [PUR, GRN, GRN, PUR];
  return (
    <>
      <Plane id="s1" x={40} y={170} w={560} h={440} lift={1} tag stroke={7} dotStart={[0, 0, 0, 0]} level={0} />
      {rows.map((n, i) => (
        <div key={n}>
          <Eq x={660} y={135 + i * 86} start={c(0, 0.3 + i * 0.12)} end={l2} tex={T`P(${n})-\textcolor{#f59e0b}{c}=0`} size={56} />
          <Eq x={1280} y={135 + i * 86} start={c(1, 0.2 + i * 0.16)} end={l2} tex={T`\Rightarrow\ \textcolor{${col[i]}}{(x-${n})}`} size={56} />
        </div>
      ))}
      <Eq x={660} y={135} start={l2 + 4} tex={T`x\cdot x\cdot x\cdot x=x^4`} size={56} />
      <Chip x={1300} y={135} start={c(2, 0.45)} color={OK} size={48}>leading coefficient 1 ✓</Chip>
      <EqSeq x={660} y={260} size={56} stages={[[T`P(x)-\textcolor{#f59e0b}{c}=\textcolor{#7b61ff}{(x-1)}\textcolor{#0cc281}{(x-2)(x-3)}\textcolor{#7b61ff}{(x-4)}`, c(2, 0.65)]]} />
      <Eq x={660} y={380} start={c(3, 0.3)} tex={T`P(x)=(x-1)(x-2)(x-3)(x-4)+\textcolor{#f59e0b}{c}`} size={56} />
      <Label x={320} y={625} start={c(3, 0.6)} size={50} color={ORG} weight={900}>c lifts it ↕</Label>
      <Eq x={660} y={500} start={c(4, 0.15)} tex={T`P(5)-c=(5-1)(5-2)(5-3)(5-4)`} size={52} />
      <Eq x={760} y={585} start={c(4, 0.5)} tex={T`=4\cdot3\cdot2\cdot1=24`} size={56} />
      <Pinned x={200} y={700} start={c(5, 0.1)} />
      <Chip x={1400} y={715} start={c(5, 0.55)} color={ORG} size={60}>c = ?</Chip>
    </>
  );
};

const Pair: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Pinned x={1150} y={700} start={0} size={64} />
      <Eq x={60} y={125} start={0} tex={T`\textcolor{#7b61ff}{(x-1)}\textcolor{#0cc281}{(x-2)(x-3)}\textcolor{#7b61ff}{(x-4)}`} size={64} />
      <Chip x={1060} y={130} start={c(0, 0.55)} color={C.muted} size={48} soft>lowest value = ?</Chip>
      <EqSeq x={60} y={225} size={54} stages={[
        [T`\textcolor{#7b61ff}{(x-1)(x-4)}=x^2-4x-x+4=x^2-5x+4`, c(1, 0.3)],
        [T`\textcolor{#7b61ff}{(x-1)(x-4)}=x^2-4x-x+4=\textcolor{#f59e0b}{x^2-5x}+4`, c(3, 0.5)],
      ]} />
      <EqSeq x={60} y={315} size={54} stages={[
        [T`\textcolor{#0cc281}{(x-2)(x-3)}=x^2-3x-2x+6=x^2-5x+6`, c(2, 0.3)],
        [T`\textcolor{#0cc281}{(x-2)(x-3)}=x^2-3x-2x+6=\textcolor{#f59e0b}{x^2-5x}+6`, c(3, 0.5)],
      ]} />
      <Chip x={1500} y={318} start={c(3, 0.7)} color={PUR} size={54}>4 and 6</Chip>
      <NumLine x={100} y={415} w={640} min={3.6} max={6.4} ticks={[[4, '4', PUR], [5, '5', ORG], [6, '6', GRN]]} start={c(4, 0.1)} />
      <Eq x={880} y={440} start={c(4, 0.45)} tex={T`u=x^2-5x+5`} size={64} color={ORG} />
      <Eq x={60} y={630} start={c(5, 0.15)} tex={T`\textcolor{#7b61ff}{x^2-5x+4}=\textcolor{#f59e0b}{u}-1`} size={64} />
      <Eq x={60} y={720} start={c(5, 0.5)} tex={T`\textcolor{#0cc281}{x^2-5x+6}=\textcolor{#f59e0b}{u}+1`} size={64} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const lift = ease(f, c(4, 0.25), 50);
  const hi = f >= c(3, 0.3) && f < c(4, 0);
  return (
    <>
      <EqSeq x={60} y={125} size={58} stages={[
        [T`(u-1)(u+1)=u^2+u-u-1`, c(0, 0.2)],
        [T`(u-1)(u+1)=u^2+\cancel{u}-\cancel{u}-1`, c(0, 0.55)],
        [T`(u-1)(u+1)=u^2-1`, c(0, 0.8)],
      ]} />
      <Eq x={60} y={235} start={c(1, 0.1)} tex={T`u^2\ge0\ \Rightarrow\ u^2-1\ge-1`} size={58} color={RED} />
      <Chip x={60} y={345} start={c(2, 0.3)} color={ORG} size={52}>u = 0 possible?</Chip>
      <Eq x={60} y={430} start={c(3, 0.15)} tex={T`x=1:\ 1-5+5=1`} size={56} />
      <Eq x={60} y={510} start={c(3, 0.5)} tex={T`x=2:\ 4-10+5=-1`} size={56} />
      <NumLine x={100} y={580} w={640} min={-1.4} max={1.4} ticks={[[-1, '−1'], [0, '0'], [1, '1']]} start={c(3, 0.55)} end={c(4, 0)} marker={{ from: 1, to: -1, at: c(3, 0.62), dur: 80 }} />
      <Chip x={520} y={345} start={c(3, 0.9)} color={OK} size={52}>Yes!</Chip>
      <Plane id="lo" x={1010} y={150} w={850} h={620} lift={lift} floorLabel yNeg={c(1, 0.5)} start={c(1, 0.2)} dotStart={[c(1, 0.5), c(1, 0.5), c(1, 0.5), c(1, 0.5)]} level={c(4, 0.05)}
        kids={(X, Y) => (
          <>
            {f >= c(1, 0.5) && f < c(4, 0.9) && <line x1={0} x2={850} y1={Y(-1)} y2={Y(-1)} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={1 - ease(f, c(4, 0.7), 12)} />}
            {hi && <path d={Array.from({ length: 51 }, (_, k) => 1 + k / 50).map((v, k) => `${k ? 'L' : 'M'}${X(v)} ${Y(Q(v))}`).join('')} fill="none" stroke={ORG} strokeWidth={20} opacity={0.35} strokeLinecap="round" />}
            {f >= c(4, 0.1) && <g opacity={ease(f, c(4, 0.1), 10)}>
              <path d={`M${X(2.5)} ${Y(-1) - 4} V${Y(0) + 10} m 0 -10 l -14 18 m 14 -18 l 14 18`} transform={`translate(0 ${-lift * (Y(0) - Y(1)) * 0})`} fill="none" stroke={ORG} strokeWidth={8} strokeLinecap="round" />
              <text x={X(2.5) + 26} y={(Y(-1) + Y(0)) / 2 + 20} fontSize={60} fontWeight={900} fill={ORG}>+1</text>
            </g>}
          </>
        )} />
      <Chip x={1435} y={640} start={c(4, 0.5)} color={ORG} size={60} center>c = 1</Chip>
      <Pinned x={60} y={715} start={0} toOne={c(5, 0.2)} toSum={c(5, 0.6)} size={72} />
      <Chip x={815} y={722} start={c(5, 0.85)} color={OK} size={60}>C ✓</Chip>
      <Confetti x={640} y={760} start={lineEnd(scene, 5)} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const Mirror: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const flip = ease(useCurrentFrame(), c(1, 0.35), 50);
  const dR = (x: number) => x; // helper keeps kids readable
  return (
    <>
      <Plane id="mi" x={60} y={190} w={1000} h={560} lift={1} tag stroke={8} xlab={c(0, 0.2)} level={0} mirror={c(0, 0.05)}
        kids={(X, Y, f) => {
          const half: string[] = [];
          for (let v = 0.4; v <= 2.5 + 1e-9; v += 0.02) half.push(`${half.length ? 'L' : 'M'}${X(v)} ${Y(Q(v) + 1)}`);
          const arc = (a: number, b: number, depth: number, col: string, st: number) => f >= st && (
            <path d={`M${X(a)} ${Y(-2.2)} Q ${(X(a) + X(b)) / 2} ${Y(-2.2) + depth} ${X(b)} ${Y(-2.2)}`} fill="none" stroke={col} strokeWidth={7} opacity={ease(f, st, 10)} strokeLinecap="round" />
          );
          return (
            <>
              {arc(1, 4, -150, PUR, c(0, 0.45))}
              {arc(2, 3, -80, GRN, c(0, 0.7))}
              {f >= c(1, 0.3) && f < c(2, 0) && (
                <path d={half.join('')} fill="none" stroke={PUR} strokeWidth={9} opacity={0.55} transform={`translate(${X(2.5)} 0) scale(${Math.cos(Math.PI * flip)} 1) translate(${-X(2.5)} 0)`} />
              )}
              {f >= c(2, 0.3) && (
                <>
                  <circle cx={X(LOW1)} cy={Y(0)} r={16} fill={ORG} stroke="#fff" strokeWidth={4} />
                  <text x={X(LOW1)} y={Y(0) + 62} fontSize={52} fontWeight={900} fill={ORG} textAnchor="middle">r</text>
                </>
              )}
              {f >= c(2, 0.65) && (
                <>
                  <circle cx={X(LOW2)} cy={Y(0)} r={16} fill={ORG} stroke="#fff" strokeWidth={4} />
                  <text x={X(LOW2)} y={Y(0) + 62} fontSize={52} fontWeight={900} fill={ORG} textAnchor="middle">5 − r</text>
                </>
              )}
              {f >= c(3, 0.2) && (
                <>
                  <line x1={X(2)} x2={X(2.5)} y1={Y(1.5625)} y2={Y(1.5625)} stroke={NAVY} strokeWidth={5} strokeDasharray="10 8" />
                  <circle cx={X(2.5)} cy={Y(1.5625)} r={14} fill={NAVY} stroke="#fff" strokeWidth={4} />
                  <text x={X(2.25)} y={Y(1.5625) - 20} fontSize={52} fontWeight={900} fill={OK} textAnchor="middle">higher</text>
                </>
              )}
            </>
          );
        }} />
      <Eq x={1110} y={130} start={c(1, 0.12)} end={c(3, 0)} tex={T`(5-x)-1=-(x-4)`} size={52} color={PUR} />
      <Eq x={1110} y={210} start={c(1, 0.27)} end={c(3, 0)} tex={T`(5-x)-2=-(x-3)`} size={52} color={GRN} />
      <Eq x={1110} y={290} start={c(1, 0.42)} end={c(3, 0)} tex={T`(5-x)-3=-(x-2)`} size={52} color={GRN} />
      <Eq x={1110} y={370} start={c(1, 0.57)} end={c(3, 0)} tex={T`(5-x)-4=-(x-1)`} size={52} color={PUR} />
      <Chip x={1110} y={470} start={c(1, 0.8)} end={c(3, 0)} color={ORG} size={48} soft>four minus signs cancel</Chip>
      <Label x={1110} y={140} start={c(3, 0.05)} size={50} color={C.muted} center={false}>The product, before adding c:</Label>
      <Eq x={1110} y={215} start={c(3, 0.05)} tex={T`(x-1)(x-2)(x-3)(x-4)`} size={48} />
      <Eq x={1110} y={335} start={c(3, 0.25)} tex={T`\text{at }x=2.5:`} size={56} color={NAVY} />
      <Eq x={1110} y={435} start={c(3, 0.4)} tex={T`(1.5)(0.5)(-0.5)(-1.5)`} size={52} />
      <Eq x={1110} y={525} start={c(3, 0.55)} tex={T`=\dfrac{9}{16}>0`} size={52} color={OK} />
      <Eq x={1110} y={690} start={c(3, 0.8)} tex={T`\text{at }x=2:\ \ 0`} size={56} color={NAVY} />
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const done = lineEnd(scene, 5);
  return (
    <>
      <Eq x={60} y={130} start={c(0, 0.3)} end={c(1, 0)} tex={T`P=(x-r)^2\,(x-(5-r))^2`} size={64} />
      <Chip x={60} y={250} start={c(0, 0.7)} end={c(1, 0)} color={OK} size={52}>2 + 2 = 4 factors ✓ degree 4</Chip>
      <Eq x={60} y={130} start={c(1, 0.15)} tex={T`r+(5-r)=5`} size={58} />
      <Eq x={60} y={215} start={c(1, 0.4)} tex={T`(x-r)(x-(5-r))=x^2-5x+q`} size={58} />
      <Eq x={60} y={300} start={c(1, 0.7)} tex={T`P(x)=(x^2-5x+q)^2`} size={64} color={PUR} />
      <Eq x={60} y={420} start={c(2, 0.2)} tex={T`x=1:\ 1-5+q=q-4`} size={56} />
      <Eq x={60} y={505} start={c(2, 0.6)} tex={T`x=2:\ 4-10+q=q-6`} size={56} />
      <Eq x={60} y={600} start={c(3, 0.15)} tex={T`(q-4)^2=(q-6)^2`} size={58} />
      <NumLine x={1150} y={150} w={700} min={-1.6} max={1.6} ticks={[[-1, '−1', GRN], [0, '0'], [1, '1', PUR]]} start={c(3, 0.3)} apart={[-1, 1, '2 apart', c(3, 0.55)]} />
      <Eq x={1080} y={370} start={c(4, 0.1)} tex={T`q-4=1\ \Rightarrow\ q=5`} size={58} />
      <Eq x={1080} y={460} start={c(4, 0.5)} tex={T`x=5:\ 25-25=0`} size={58} />
      <Eq x={60} y={700} start={c(5, 0.25)} tex={T`P(5)=(0+5)^2=5^2=25`} size={72} color={OK} />
      <Ans x={1100} y={700} start={done} size={80}>25</Ans>
      <Chime start={done} />
      <Box x={1020} y={565} w={840} h={110} start={c(6, 0.5)} color={GRN} size={48}>touches zero at two mirror spots</Box>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const starts = [c(0, 0.3), c(1, 0.1), c(2, 0.1), c(3, 0.1), c(4, 0.1)];
  const lifts = [1, 0, -1, 2, 25];
  let lift = lifts[0];
  for (let i = 1; i < 5; i++) lift += (lifts[i] - lifts[i - 1]) * ease(f, starts[i], 30);
  const rows: [string, string, string, string, string][] = [
    ['C', T`24+1=25`, T`-1+1=0`, '✓', OK],
    ['B', T`24+0=24`, T`-1+0=-1`, 'negative', RED],
    ['A', T`24-1=23`, T`-1-1=-2`, 'negative', RED],
    ['D', T`24+2=26`, T`-1+2=1`, 'never 0', RED],
    ['E', T`24+25=49`, T`-1+25=24`, 'never 0', RED],
  ];
  return (
    <>
      <Label x={60} y={125} start={c(0, 0.1)} size={48} color={C.muted} center={false}>choice = 24 + lift</Label>
      <Label x={520} y={125} start={c(0, 0.1)} size={48} color={C.muted} center={false}>lowest = −1 + lift</Label>
      {rows.map(([L, a, b, v, col], i) => {
        const y = 200 + i * 120;
        return (
          <div key={L}>
            <Label x={60} y={y + 4} start={starts[i]} size={64} color={col} weight={900} center={false}>{L}</Label>
            <Eq x={140} y={y} start={starts[i]} tex={a} size={52} color={i === 0 ? OK : C.ink} />
            <Eq x={520} y={y} start={starts[i] + 8} tex={b} size={52} color={i === 0 ? OK : C.ink} />
            <Chip x={915} y={y + 4} start={starts[i] + 18} color={col} size={44}>{v}</Chip>
          </div>
        );
      })}
      <Plane id="tr" x={1210} y={170} w={650} h={600} lift={lift} stroke={8} dotStart={[0, 0, 0, 0]} level={0}
        kids={(X, Y) => (
          <>
            {f >= starts[3] + 25 && f < starts[4] && (
              <g opacity={ease(f, starts[3] + 25, 10)}>
                <path d={`M${X(LOW1)} ${Y(0) - 3} V${Y(1) + 3}`} stroke={ORG} strokeWidth={8} />
                <text x={X(LOW1) + 20} y={(Y(0) + Y(1)) / 2 + 16} fontSize={48} fontWeight={900} fill={ORG}>gap</text>
              </g>
            )}
            {f >= starts[4] + 20 && (
              <g opacity={ease(f, starts[4] + 20, 10)}>
                <path d={`M${X(2.9)} 150 V30 m 0 0 l -26 30 m 26 -30 l 26 30`} stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" />
                <text x={X(2.9) + 50} y={110} fontSize={52} fontWeight={900} fill={RED}>way up</text>
              </g>
            )}
          </>
        )} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, size, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 800, textAlign: 'center', ...fadeUp(f, 0, 8) }}>
      <div style={{ fontSize: size }}>{mk(m1, 'P has degree 4, leading coefficient 1')}</div>
      <div style={{ marginTop: 10, fontSize: size + 12 }}>{mk(m2, <Tex tex={T`P(1)=P(2)=P(5)=P(6)`} size={size + 12} />)}</div>
      <div style={{ fontSize: size, marginTop: 10 }}>{mk(m3, 'P(x) = 0 has a real solution, P(x) is never negative')}</div>
      <div style={{ fontSize: size + 8, marginTop: 14, color: PUR }}>P(7) = ?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VCard x={160} y={170} w={1600} size={56} m1={at(scene, 0, 0.5)} m2={at(scene, 1, 0.4)} m3={at(scene, 2, 0.15)} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1200} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={380} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const done = lineEnd(scene, 5);
  return (
    <>
      <Eq x={60} y={125} start={c(0, 0.25)} tex={T`\textcolor{#7b61ff}{(x-1)(x-6)}=x^2-7x+6`} size={54} />
      <Eq x={60} y={215} start={c(0, 0.6)} tex={T`\textcolor{#0cc281}{(x-2)(x-5)}=x^2-7x+10`} size={54} />
      <NumLine x={1060} y={130} w={740} min={5.2} max={10.8} ticks={[[6, '6', PUR], [8, '8', ORG], [10, '10', GRN]]} start={c(1, 0.3)} />
      <Eq x={60} y={330} start={c(1, 0.55)} tex={T`u=x^2-7x+8`} size={60} color={ORG} />
      <Eq x={60} y={425} start={c(2, 0.2)} tex={T`(u-2)(u+2)=u^2-4`} size={58} />
      <Chip x={1000} y={300} start={c(2, 0.65)} color={RED} size={50} soft>lowest value −4</Chip>
      <Eq x={60} y={520} start={c(3, 0.15)} tex={T`x=1:\ 1-7+8=2`} size={56} />
      <Eq x={60} y={605} start={c(3, 0.4)} tex={T`x=2:\ 4-14+8=-2`} size={56} />
      <Chip x={1000} y={400} start={c(3, 0.65)} color={OK} size={50}>u = 0 ✓</Chip>
      <Chip x={1300} y={400} start={c(3, 0.85)} color={ORG} size={54}>lift = 4</Chip>
      <Eq x={1000} y={520} start={c(4, 0.1)} tex={T`(7-1)(7-2)(7-5)(7-6)`} size={52} />
      <Eq x={1000} y={600} start={c(4, 0.5)} tex={T`=6\cdot5\cdot2\cdot1=60`} size={56} />
      <Eq x={1000} y={715} start={c(5, 0.15)} tex={T`60+4=64`} size={84} color={OK} />
      <Ans x={1570} y={715} start={done} size={84}>64</Ans>
      <Chime start={done} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={140} center start={c(0, 0.2)} tex={T`P(a)=P(b)=\cdots=c\ \Rightarrow\ P(x)-c=(x-a)(x-b)\cdots`} size={56} />
      <Eq x={960} y={250} center start={c(1, 0.35)} tex={T`(u-1)(u+1)=u^2-1`} size={72} color={PUR} />
      <Plane id="rc" x={560} y={380} w={800} h={400} lift={1} tag stroke={8} start={c(1, 0.4)} dotStart={[0, 0, 0, 0]} />
      <SignOff start={c(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shift': Shift,
  'sol1-pair': Pair,
  'sol1-low': Low,
  'sol2-mirror': Mirror,
  'sol2-square': Square,
  traps: Traps,
  'variant-q': Variant,
  try2: Pause2,
  'variant-a': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the W curve resting on the floor, four numbered dots, the right arm leaving. No answer, no choices, no lift.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>What’s</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Next?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Plane id="th" x={10} y={95} w={600} h={475} lift={1} start={-20} stroke={16} dotNum dotR={28} dotStart={[-20, -20, -20, -20]} arrow="5 ?" arrowStart={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
