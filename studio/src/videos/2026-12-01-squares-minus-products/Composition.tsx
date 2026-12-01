import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-squares-minus-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GR = C.primary; // clue 1
const PU = C.violet; // clue 2
const AMB = '#f59e0b'; // clue 3
const RED = C.red;
const OK = C.green;
const MUTE = '#6b7385';

/** Frame just before a line ends (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

// ---------- basic pieces ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; op?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, op = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center && w ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op }}>
      {children}
    </div>
  );
};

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

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', transform: `scale(${p})`, transformOrigin: '50% 50%' }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={30} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={30} fill={OK} />
      <path d="M17 33 L28 44 L47 21" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number; vol?: number }> = ({ start, vol = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

type ArP = { a: [number, number]; b: [number, number]; color: string; start: number; end?: number; g1?: number; g2?: number; w?: number; dash?: boolean; head?: 'end' | 'start' | 'none'; op?: number; hw?: [number, number]; hh?: [number, number] };
/** Arrow from a to b, trimmed to the chip rectangles (half-width/half-height of each end). */
const Ar: React.FC<ArP> = ({ a, b, color, start, end = INF, g1 = 0, g2 = 0, w = 8, dash = false, head = 'end', op = 1, hw = [0, 0], hh = [0, 0] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const trim = (half: [number, number], gap: number) => {
    const tx = ux === 0 ? INF : half[0] / Math.abs(ux);
    const ty = uy === 0 ? INF : half[1] / Math.abs(uy);
    return Math.min(tx, ty, INF) + gap;
  };
  const t1 = trim([hw[0], hh[0]], g1), t2 = trim([hw[1], hh[1]], g2);
  const p1 = [a[0] + ux * (t1 > 5000 ? g1 : t1), a[1] + uy * (t1 > 5000 ? g1 : t1)];
  const q2 = [b[0] - ux * (t2 > 5000 ? g2 : t2), b[1] - uy * (t2 > 5000 ? g2 : t2)];
  const p = ease(f, start, 14);
  const tip = [p1[0] + (q2[0] - p1[0]) * p, p1[1] + (q2[1] - p1[1]) * p];
  const hs = 24;
  const ang = Math.atan2(q2[1] - p1[1], q2[1] === p1[1] && q2[0] === p1[0] ? 1 : q2[0] - p1[0]);
  const headAt = head === 'start' ? p1 : tip;
  const hAng = head === 'start' ? ang + Math.PI : ang;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op * (1 - ease(f, end - 7, 7)) }} width={1} height={1}>
      <line x1={p1[0]} y1={p1[1]} x2={tip[0]} y2={tip[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
      {head !== 'none' && p > 0.6 && (
        <polygon points={`0,0 ${-hs},${-hs * 0.55} ${-hs},${hs * 0.55}`} fill={color} transform={`translate(${headAt[0]},${headAt[1]}) rotate(${(hAng * 180) / Math.PI})`} />
      )}
    </svg>
  );
};


// ---------- colour helpers for KaTeX ----------
const col = (c: string) => (s: string) => T`\textcolor{${c}}{${s}}`;
const tg = col('#0cc281');
const tp = col('#7b61ff');
const ta = col('#f59e0b');
const tr = col('#ef4343');
const tb = col('#3c83f6');
const CL = [T`x^2-yz=3`, T`y^2-zx=4`, T`z^2-xy=5`];
const CLV = [T`x^2-yz=1`, T`y^2-zx=2`, T`z^2-xy=4`];
const CC = [GR, PU, AMB];
const GOAL = T`x^2+y^2+z^2=\,?`;
const lineEnd2 = lineEnd;

/** An equation row with stages: the latest stage whose time has come is shown. */
const EqS: React.FC<{ x: number; y: number; stages: { t: number; tex: string }[]; end?: number; size?: number; center?: boolean; pulse?: number }> = ({ x, y, stages, end = INF, size = 56, center = false, pulse = INF }) => {
  const f = useCurrentFrame();
  const cur = [...stages].reverse().find((s) => f >= s.t);
  if (!cur || f >= end) return null;
  const t0 = stages[0].t;
  const pl = f >= pulse && f < pulse + 30 ? Math.sin(((f - pulse) / 30) * Math.PI) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, t0, 12)) * 16}px) scale(${1 + 0.08 * pl})`, transformOrigin: '0 50%', opacity: ease(f, t0, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur.tex} size={size} color={C.ink} />
    </div>
  );
};

const ClueCard: React.FC<{ x: number; y: number; k: number; start: number; end?: number; w?: number; h?: number; size?: number; tex?: string; hot?: [number, number]; slide?: number }> = ({
  x, y, k, start, end = INF, w = 620, h = 110, size = 64, tex, hot = [INF, INF], slide = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const on = f >= hot[0] && f < hot[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: on ? `${CC[k]}22` : '#fff', border: `6px solid ${CC[k]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: p * (1 - ease(f, end - 7, 7)), transform: `translateX(${(1 - p) * slide}px)`, boxShadow: on ? `0 0 0 8px ${CC[k]}44, 0 6px 24px rgba(30,40,80,0.1)` : '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex ?? CL[k]} size={size} color={C.ink} />
    </div>
  );
};

const GoalBox: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; size?: number; pulse?: number }> = ({ x, y, w = 1000, h = 140, start, end = INF, size = 80, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const pl = f >= pulse && f < pulse + 36 ? Math.sin(((f - pulse) / 36) * Math.PI) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${GR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${(0.94 + 0.06 * p) * (1 + 0.05 * pl)})`, boxShadow: `0 0 ${10 + 30 * pl}px ${GR}66, 0 6px 24px rgba(30,40,80,0.08)` }}>
      <Tex tex={GOAL} size={size} color={C.ink} />
    </div>
  );
};

const Safe: React.FC<{ x: number; y: number; s?: number; start?: number }> = ({ x, y, s = 1, start = 0 }) => {
  const f = useCurrentFrame();
  const o = start <= 0 ? 1 : ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 520, height: 450, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 520, height: 420, borderRadius: 44, background: 'linear-gradient(160deg,#5b6378,#3a4054)', boxShadow: '0 18px 44px rgba(30,40,80,0.28)' }} />
      <div style={{ position: 'absolute', left: 28, top: 28, width: 464, height: 364, borderRadius: 30, background: '#d9dde8', border: '8px solid #8f97ab', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 60, top: 400, width: 70, height: 40, background: '#3a4054', borderRadius: 8 }} />
      <div style={{ position: 'absolute', left: 390, top: 400, width: 70, height: 40, background: '#3a4054', borderRadius: 8 }} />
      {['x', 'y', 'z'].map((L, i) => (
        <div key={L}>
          <div style={{ position: 'absolute', left: 65 + i * 135, top: 52, width: 130, textAlign: 'center', fontSize: 70, fontWeight: 900, fontStyle: 'italic', fontFamily: 'KaTeX_Math, serif', color: C.ink }}>{L}</div>
          <div style={{ position: 'absolute', left: 78 + i * 135, top: 140, width: 104, height: 104, borderRadius: '50%', background: '#fff', border: '9px solid #555d73', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: MUTE, boxShadow: 'inset 0 3px 10px rgba(0,0,0,0.15)' }}>?</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 226, top: 280, width: 68, height: 68, borderRadius: '50%', background: '#8f97ab', border: '8px solid #555d73', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 250, top: 262, width: 20, height: 104, borderRadius: 10, background: '#555d73' }} />
      <div style={{ position: 'absolute', left: 208, top: 304, width: 104, height: 20, borderRadius: 10, background: '#555d73' }} />
    </div>
  );
};

const SChip: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Pill x={1430} y={112} start={start} end={end} color={PU} size={44}>S = x + y + z</Pill>
);

const Choices5: React.FC<{ x: number; y: number; starts: number[]; win?: number; winFrom?: number; size?: number; dim?: number }> = ({ x, y, starts, win = -1, winFrom = INF, size = 54, dim = 1 }) => {
  const f = useCurrentFrame();
  const items = [T`\dfrac14`, T`\dfrac{47}{12}`, T`\dfrac{97}{12}`, T`\dfrac{25}{3}`, T`\dfrac{49}{4}`];
  const wp = ease(f, winFrom, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: dim }}>
      {items.map((c, i) => {
        const won = i === win && wp > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), display: 'flex', alignItems: 'center', background: won ? OK : '#fff', color: won ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: won ? `4px solid ${OK}` : '4px solid transparent', transform: `scale(${1 + 0.1 * wp * Math.sin(Math.min(1, wp) * Math.PI)})` }}>
            <span style={{ color: won ? '#fff' : C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- number lines ----------
const U = 190;
const X0 = 960;
const px = (v: number) => X0 + v * U;
const Dot: React.FC<{ cx: number; cy: number; start: number; end?: number; color?: string; op?: number }> = ({ cx, cy, start, end = INF, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: cx - 18, top: cy - 18, width: 36, height: 36, borderRadius: '50%', background: color, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', transform: `scale(${pop(f, start)})`, opacity: op }} />;
};
const NLine: React.FC<{ y: number; start: number; end?: number; labels?: number; ticks?: boolean; zero?: boolean }> = ({ y, start, end = INF, labels = INF, ticks = true, zero = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const lo = ease(f, labels, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: px(-3.4), top: y - 3, width: 6.8 * U, height: 6, background: C.ink, borderRadius: 3 }} />
      {ticks && [-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 2, top: y - 14, width: 4, height: 28, background: C.ink }} />
          <div style={{ position: 'absolute', left: px(v) - 50, top: y + 18, width: 100, textAlign: 'center', fontSize: 44, fontWeight: 800, color: MUTE, opacity: lo }}>{v < 0 ? `−${-v}` : v}</div>
        </div>
      ))}
      {!ticks && zero && <div style={{ position: 'absolute', left: px(0) - 2, top: y - 14, width: 4, height: 28, background: C.ink }} />}
    </div>
  );
};
const DotLabel: React.FC<{ cx: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ cx, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translate(-50%, ${(1 - ease(f, start, 10)) * 10}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- scenes ----------
const SafeScene: React.FC<{ scene: Scene; tex: string[]; goal?: boolean }> = ({ scene, tex }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Safe x={90} y={150} />
      {tex.map((t, k) => (
        <ClueCard key={k} x={820} y={160 + k * 150} w={760} h={120} k={k} size={72} tex={t} start={Math.max(4, L(0, 0.08 + 0.3 * k))} slide={140} />
      ))}
      <GoalBox x={430} y={660} w={1060} h={150} start={L(1, 0.12)} size={84} pulse={L(1, 0.5)} />
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => <SafeScene scene={scene} tex={CL} />;
const VariantQ: SceneComponent = ({ scene }) => <SafeScene scene={scene} tex={CLV} />;

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Safe x={60} y={150} s={0.42} />
      <Label x={420} y={128} start={4} size={48} weight={700} center={false} color={MUTE}>Real numbers x, y, z satisfy</Label>
      {[0, 1, 2].map((k) => (
        <ClueCard key={k} x={420} y={200 + k * 125} w={780} h={105} k={k} size={62} start={6 + k * 5} hot={[L(2 + k), L(3 + k)]} />
      ))}
      <GoalBox x={420} y={570} w={780} h={100} start={L(5, 0.0)} size={62} />
      <Choices5 x={300} y={695} starts={[L(5, 0.55), L(6, 0.0), L(6, 0.5), L(7, 0.0), L(7, 0.5)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const on = f >= L(0, 0.2);
  const tex0 = on ? T`${tg(T`\underline{x^2}`)}-${tg(T`\underline{yz}`)}=3` : CL[0];
  return (
    <>
      <ClueCard x={100} y={170} w={700} h={110} k={0} size={66} tex={tex0} start={4} />
      <ClueCard x={100} y={310} w={700} h={110} k={1} size={66} start={8} />
      <ClueCard x={100} y={450} w={700} h={110} k={2} size={66} start={12} />
      <Pill x={880} y={165} start={L(0, 0.2)} color={GR} soft size={40}>x² : one number squared</Pill>
      <Pill x={880} y={245} start={L(0, 0.35)} color={GR} soft size={40}>yz : the other two, multiplied</Pill>
      <GoalBox x={860} y={400} w={960} h={150} start={L(0, 0.6)} size={80} pulse={L(0, 0.65)} />
    </>
  );
};

const PauseScene: React.FC<{ scene: Scene; tex: string[] }> = ({ scene, tex }) => (
  <>
    {tex.map((t, k) => <ClueCard key={k} x={80} y={160 + k * 130} w={720} h={110} k={k} size={62} tex={t} start={4} />)}
    <GoalBox x={80} y={570} w={720} h={130} start={8} size={70} />
    <Countdown scene={scene} seconds={5} x={1360} y={540} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseScene scene={scene} tex={CL} />;
const Pause2: SceneComponent = ({ scene }) => <PauseScene scene={scene} tex={CLV} />;

const Subtract: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const BL = '#3c83f6';
  const gone = L(4, 0.03);
  return (
    <>
      <ClueCard x={60} y={150} w={640} h={100} k={0} size={58} start={L(0, 0.25)} end={gone} />
      <ClueCard x={60} y={330} w={640} h={100} k={1} size={58} start={L(0, 0.45)} end={gone} />
      <Pill x={350} y={253} start={L(0, 0.65)} end={gone} color={C.ink} size={44} center>−</Pill>
      <EqS x={780} y={150} end={gone} stages={[{ t: L(1, 0.3), tex: T`x^2-y^2+zx-yz=${tg('3')}-${tp('4')}=-1` }]} />
      <EqS x={780} y={270} end={gone} stages={[{ t: L(2, 0.15), tex: T`x^2-y^2` }, { t: L(2, 0.5), tex: T`x^2-y^2=(x-y)(x+y)` }, { t: L(3, 0.4), tex: T`x^2-y^2=${tb('(x-y)')}(x+y)` }]} />
      <EqS x={780} y={390} end={gone} stages={[{ t: L(3, 0.1), tex: T`zx-yz` }, { t: L(3, 0.4), tex: T`zx-yz=z\,${tb('(x-y)')}` }]} />
      <EqS x={560} y={270} stages={[{ t: L(4, 0.1), tex: T`(x-y)(x+y+z)=-1` }, { t: L(4, 0.4), tex: T`(x-y)\,\boxed{x+y+z}=-1` }, { t: L(4, 0.78), tex: T`(x-y)\,S=-1` }]} pulse={L(4, 0.78)} />
      <SChip start={L(4, 0.55)} />
      <EqS x={560} y={400} stages={[{ t: L(5, 0.3), tex: T`(y-z)\,S=${tp('4')}-${ta('5')}=-1` }]} />
      <EqS x={560} y={530} stages={[{ t: L(6, 0.3), tex: T`(z-x)\,S=${ta('5')}-${tg('3')}=2` }]} />
    </>
  );
};

const SumScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const gone = L(5, 0.02);
  const sq = T`2x^2+2y^2+2z^2`;
  const pr = T`-2xy-2yz-2zx`;
  return (
    <>
      <SChip start={0} />
      <EqS x={100} y={190} end={gone} size={50} stages={[
        { t: L(0, 0.1), tex: T`${tg('(x^2-yz)')}+${tp('(y^2-zx)')}+${ta('(z^2-xy)')}` },
        { t: L(0, 0.55), tex: T`${tg('(x^2-yz)')}+${tp('(y^2-zx)')}+${ta('(z^2-xy)')}=x^2+y^2+z^2-xy-yz-zx` },
      ]} />
      <EqS x={100} y={300} end={gone} stages={[{ t: L(1, 0.2), tex: T`\text{right side}=${tg('3')}+${tp('4')}+${ta('5')}=12` }]} />
      <EqS x={100} y={410} end={gone} size={50} stages={[{ t: L(2, 0.3), tex: T`x^2+y^2+z^2-xy-yz-zx=\dfrac12\left[(x-y)^2+(y-z)^2+(z-x)^2\right]` }]} />
      <EqS x={100} y={560} end={gone} size={48} stages={[
        { t: L(3, 0.1), tex: T`(x-y)^2+(y-z)^2+(z-x)^2=${sq}-2xy-2yz-2zx` },
        { t: L(3, 0.5), tex: T`(x-y)^2+(y-z)^2+(z-x)^2=${tg(sq)}-2xy-2yz-2zx` },
        { t: L(4, 0.15), tex: T`(x-y)^2+(y-z)^2+(z-x)^2=${tg(sq)}${tp(pr)}` },
      ]} />
      <Pill x={960} y={670} start={L(4, 0.5)} end={gone} color={GR} size={48} center>÷ 2 gives the left side</Pill>
      <EqS x={100} y={200} size={60} stages={[
        { t: L(5, 0.1), tex: T`x-y=-\dfrac1S` },
        { t: L(5, 0.35), tex: T`x-y=-\dfrac1S,\qquad y-z=-\dfrac1S` },
        { t: L(5, 0.65), tex: T`x-y=-\dfrac1S,\qquad y-z=-\dfrac1S,\qquad z-x=\dfrac2S` },
      ]} />
      <EqS x={100} y={380} size={54} stages={[
        { t: L(6, 0.08), tex: T`(x-y)^2+(y-z)^2+(z-x)^2` },
        { t: L(6, 0.3), tex: T`(x-y)^2+(y-z)^2+(z-x)^2=\dfrac1{S^2}+\dfrac1{S^2}+\dfrac4{S^2}` },
        { t: L(6, 0.7), tex: T`(x-y)^2+(y-z)^2+(z-x)^2=\dfrac1{S^2}+\dfrac1{S^2}+\dfrac4{S^2}=\dfrac6{S^2}` },
      ]} />
      <EqS x={100} y={600} size={60} pulse={L(7, 0.5)} stages={[
        { t: L(7, 0.08), tex: T`\dfrac12\cdot\dfrac6{S^2}=\dfrac3{S^2}=12` },
        { t: L(7, 0.5), tex: T`\dfrac12\cdot\dfrac6{S^2}=\dfrac3{S^2}=12\;\Rightarrow\;${tg(T`\boxed{S^2=\dfrac14}`)}` },
      ]} />
    </>
  );
};

const NumbersScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const Y = 810;
  const gone = L(5, 0.0);
  const shift = ease(f, L(3, 0.55), 14) * (1 / 6); // placeholders sit 1/6 to the left until y is known
  const yv = shift; // placeholder y = 0 -> 1/6
  const xs = [yv - 2, yv, yv + 2];
  const dots = [px(xs[0]), px(xs[1]), px(xs[2])];
  const Y2 = 520;
  const mir = [11 / 6, -1 / 6, -13 / 6];
  return (
    <>
      <SChip start={0} end={L(8, 0.35)} />
      <EqS x={100} y={135} end={gone} stages={[{ t: L(0, 0.1), tex: T`S=\dfrac12\ \text{or}\ S=-\dfrac12` }, { t: L(0, 0.75), tex: T`S=${tg(T`\dfrac12`)}\ \text{or}\ \textcolor{#b0b6c6}{S=-\dfrac12}` }]} />
      <EqS x={100} y={265} end={gone} stages={[{ t: L(1, 0.1), tex: T`(x-y)\cdot\dfrac12=-1` }, { t: L(1, 0.6), tex: T`(x-y)\cdot\dfrac12=-1\;\Rightarrow\;x-y=-2` }]} />
      <EqS x={100} y={400} end={gone} stages={[{ t: L(2, 0.08), tex: T`y-z=-2` }, { t: L(2, 0.5), tex: T`y-z=-2,\ \ x=y-2,\ \ z=y+2` }]} />
      <EqS x={100} y={480} end={gone} stages={[{ t: L(3, 0.08), tex: T`x+y+z=3y` }, { t: L(3, 0.45), tex: T`x+y+z=3y=\dfrac12\;\Rightarrow\;y=\dfrac16` }]} />

      <NLine y={Y} start={L(2, 0.05)} end={L(8, 0.35)} labels={L(4, 0.05)} />
      {[0, 1, 2].map((i) => <Dot key={i} cx={dots[i]} cy={Y} start={L(2, 0.5 + 0.05 * i)} end={L(8, 0.35)} />)}
      <DotLabel cx={dots[0]} y={Y - 110} start={L(2, 0.55)} end={L(4, 0.15)} tex="x" size={64} />
      <DotLabel cx={dots[0]} y={Y - 175} start={L(4, 0.15)} end={L(8, 0.35)} tex={T`-\dfrac{11}6`} />
      <DotLabel cx={dots[1]} y={Y - 110} start={L(2, 0.6)} end={L(3, 0.55)} tex="y" size={64} />
      <DotLabel cx={dots[1]} y={Y - 175} start={L(3, 0.55)} end={L(8, 0.35)} tex={T`\dfrac16`} />
      <DotLabel cx={dots[2]} y={Y - 110} start={L(2, 0.65)} end={L(4, 0.5)} tex="z" size={64} />
      <DotLabel cx={dots[2]} y={Y - 175} start={L(4, 0.5)} end={L(8, 0.35)} tex={T`\dfrac{13}6`} />
      <Pill x={(dots[0] + dots[1]) / 2} y={Y - 72} start={L(2, 0.75)} end={L(4, 0.3)} color={GR} soft size={40} center>+2</Pill>
      <Pill x={(dots[1] + dots[2]) / 2} y={Y - 72} start={L(2, 0.85)} end={L(4, 0.3)} color={GR} soft size={40} center>+2</Pill>

      <EqS x={100} y={150} size={58} stages={[{ t: L(5, 0.12), tex: T`x^2-yz=\dfrac{121}{36}-\dfrac{13}{36}` }, { t: L(5, 0.5), tex: T`x^2-yz=\dfrac{121}{36}-\dfrac{13}{36}=\dfrac{108}{36}=${tg('3')}` }]} end={L(8, 0.35)} />
      <Tick x={1180} y={200} start={L(5, 0.8)} end={L(8, 0.35)} />
      <EqS x={100} y={320} size={58} end={L(8, 0.35)} stages={[{ t: L(6, 0.1), tex: T`x^2+y^2+z^2=\dfrac{121+1+169}{36}` }]} />
      <EqS x={100} y={480} size={58} end={L(8, 0.35)} stages={[{ t: L(7, 0.1), tex: T`=\dfrac{291}{36}=\dfrac{97}{12}` }]} />
      <Win from={at(scene, 7, 0.75)} to={L(8, 0.35)}><Badge x={1500} y={450} value="C" start={at(scene, 7, 0.75)} /></Win>
      <Chime start={at(scene, 7, 0.75)} />
      <Confetti x={1500} y={450} start={at(scene, 7, 0.75)} seed={7} />

      {/* L9: S = -1/2 mirror */}
      <Label x={700} y={125} start={L(8, 0.43)} size={60} w={900}><Tex tex={T`S=-\dfrac12`} size={64} /></Label>
      <Label x={1330} y={170} start={L(8, 0.52)} size={52} color={MUTE} w={900}>every sign flips</Label>
      <NLine y={Y2} start={L(8, 0.43)} ticks={false} />
      <div style={{ position: 'absolute', left: px(0) - 2, top: Y2 - 90, width: 0, height: Y - Y2 + 140, borderLeft: `4px dashed ${C.line}`, opacity: ease(f, L(8, 0.46), 10) * (f >= L(8, 0.43) ? 1 : 0) }} />
      {mir.map((v, i) => <Dot key={i} cx={px(v)} cy={Y2} start={L(8, 0.5 + 0.06 * i)} color={C.ink} />)}
      <DotLabel cx={px(mir[0])} y={Y2 - 175} start={L(8, 0.58)} tex={T`\dfrac{11}6`} />
      <DotLabel cx={px(mir[1])} y={Y2 - 175} start={L(8, 0.64)} tex={T`-\dfrac16`} />
      <DotLabel cx={px(mir[2])} y={Y2 - 175} start={L(8, 0.70)} tex={T`-\dfrac{13}6`} />
      <Label x={960} y={610} start={L(8, 0.76)} size={46} color={GR} w={1500}>the squares stay the same</Label>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const card = (x: number, y: number, w: number, h: number, start: number, color = C.line) => (
    f >= start ? <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${color}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} /> : null
  );
  return (
    <>
      <EqS x={960} y={250} center size={120} end={L(1, 0.0)} stages={[{ t: L(0, 0.1), tex: T`x,\ \ y,\ \ z` }]} />
      {f >= L(0, 0.45) && f < L(1, 0.0) && (
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <line x1={700} y1={330} x2={700 + 520 * ease(f, L(0, 0.45), 14)} y2={330} stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
      )}
      <Label x={960} y={440} start={L(0, 0.55)} end={L(1, 0)} size={54} color={RED} w={1400}>we never need these</Label>

      <Pill x={100} y={140} start={L(1, 0.2)} color={GR} size={52}>P</Pill>
      <EqS x={210} y={138} stages={[{ t: L(1, 0.2), tex: T`=x^2+y^2+z^2` }]} />
      <Pill x={100} y={215} start={L(1, 0.55)} color={PU} soft size={52}>Q</Pill>
      <EqS x={210} y={213} stages={[{ t: L(1, 0.55), tex: T`=xy+yz+zx` }]} />

      {card(900, 130, 960, 150, L(2, 0.05), GR)}
      <Label x={940} y={138} start={L(2, 0.1)} size={38} color={MUTE} center={false}>Fact 1 (from adding the clues)</Label>
      <EqS x={940} y={185} size={64} stages={[{ t: L(2, 0.15), tex: T`P-Q=12` }]} />
      {card(900, 300, 960, 315, L(3, 0.05), PU)}
      <Label x={940} y={308} start={L(3, 0.1)} size={38} color={MUTE} center={false}>Fact 2</Label>
      <EqS x={940} y={355} size={54} stages={[{ t: L(3, 0.15), tex: T`S^2=(x+y+z)^2=P+2Q` }]} />
      <EqS x={940} y={455} size={64} stages={[{ t: L(3, 0.55), tex: T`P+2Q=\dfrac14` }]} />

      <EqS x={100} y={320} size={56} stages={[{ t: L(4, 0.05), tex: T`2(P-Q)=24` }, { t: L(4, 0.2), tex: T`2P-2Q=24` }, { t: L(4, 0.55), tex: T`2P-${tr(T`\cancel{2Q}`)}=24` }]} />
      <EqS x={100} y={395} size={56} stages={[{ t: L(4, 0.3), tex: T`+\;P+2Q=\dfrac14` }, { t: L(4, 0.55), tex: T`+\;P+${tr(T`\cancel{2Q}`)}=\dfrac14` }]} />
      {f >= L(4, 0.45) && <div style={{ position: 'absolute', left: 100, top: 550, width: 700 * ease(f, L(4, 0.45), 10), height: 6, background: C.ink, borderRadius: 3 }} />}
      <EqS x={100} y={565} size={56} stages={[{ t: L(4, 0.8), tex: T`3P` }, { t: L(5, 0.1), tex: T`3P=24+\dfrac14=\dfrac{97}4` }]} />
      <EqS x={100} y={695} size={60} stages={[{ t: L(5, 0.6), tex: T`P=\dfrac{97}{12}` }]} pulse={L(5, 0.6)} />
      <Pill x={470} y={720} start={L(5, 0.75)} color={OK} soft size={46}>choice C</Pill>
      <Chime start={lineEnd(scene, 5)} vol={0.12} />

      {card(900, 645, 960, 170, L(6, 0.1), OK)}
      <Label x={940} y={660} start={L(6, 0.15)} size={52} center={false} w={880}>Asked for a total?</Label>
      <Label x={940} y={735} start={L(6, 0.35)} size={52} center={false} w={880} color={GR}>Skip finding each number.</Label>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; val: string }> = ({ x, y, start, letter, val }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 350, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 42, fontWeight: 900 }}>Choice {letter}: {val}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={60} y={118} start={L(0, 0.0)} letter="A" val="1/4" />
      <EqS x={100} y={215} size={54} stages={[{ t: L(0, 0.2), tex: T`\dfrac14=S^2=(x+y+z)^2` }]} />
      <EqS x={100} y={350} size={54} stages={[{ t: L(0, 0.6), tex: T`\neq x^2+y^2+z^2` }]} />

      <TrapCard x={990} y={118} start={L(1, 0.0)} letter="B" val="47/12" />
      <EqS x={1030} y={185} size={50} stages={[{ t: L(1, 0.15), tex: T`Q=P-12=\dfrac{97}{12}-\dfrac{144}{12}` }]} />
      <EqS x={1030} y={322} size={54} stages={[{ t: L(1, 0.55), tex: T`=${tr(T`\boxed{-}`)}\dfrac{47}{12}` }]} />
      <Pill x={1400} y={340} start={L(1, 0.7)} color={RED} soft size={38}>sign dropped</Pill>

      <TrapCard x={60} y={478} start={L(2, 0.0)} letter="E" val="49/4" />
      <EqS x={100} y={565} size={54} stages={[{ t: L(2, 0.2), tex: T`12+\dfrac14=\dfrac{49}{4}` }]} />
      <EqS x={100} y={712} size={54} stages={[{ t: L(3, 0.15), tex: T`P=12+${tr(T`\cancel{Q}`)}\,${tr('S^2')}` }]} />
      <Pill x={560} y={703} start={L(3, 0.45)} color={RED} soft size={38}>mix-up</Pill>

      <TrapCard x={990} y={478} start={L(4, 0.0)} letter="D" val="25/3" />
      <EqS x={1030} y={565} size={52} stages={[{ t: L(4, 0.2), tex: T`\text{if }S^2=1\ (\text{not }\dfrac14)` }]} />
      <EqS x={1030} y={693} size={52} stages={[{ t: L(5, 0.12), tex: T`3P=24+1=25` }, { t: L(5, 0.5), tex: T`3P=24+1=25\Rightarrow P=\dfrac{25}{3}` }]} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gone = L(4, 0.0);
  const Y = 560;
  const vals = [-1, 0, 2];
  return (
    <>
      <EqS x={100} y={160} end={gone} stages={[{ t: L(0, 0.2), tex: T`P-Q=${tg('1')}+${tp('2')}+${ta('4')}=7` }]} />
      <EqS x={100} y={270} end={gone} size={54} stages={[{ t: L(1, 0.15), tex: T`(x-y)S=-1,\quad (y-z)S=-2,\quad (z-x)S=3` }]} />
      <EqS x={100} y={380} end={gone} size={54} stages={[{ t: L(2, 0.1), tex: T`(-1)^2+(-2)^2+3^2=1+4+9=14` }]} />
      <EqS x={100} y={490} end={gone} size={58} stages={[{ t: L(2, 0.5), tex: T`\dfrac12\cdot\dfrac{14}{S^2}=\dfrac7{S^2}=7\;\Rightarrow\;S^2=1` }]} />
      <EqS x={100} y={640} end={L(4, 0.3)} size={60} stages={[{ t: L(3, 0.1), tex: T`3P=14+1=15\;\Rightarrow\;P=5` }]} />
      <Win from={at(scene, 3, 0.6)} to={L(4, 0.3)}><Badge x={1550} y={540} value="5" start={at(scene, 3, 0.6)} /></Win>
      <Chime start={at(scene, 3, 0.6)} />

      <EqS x={960} y={190} center size={60} stages={[{ t: L(4, 0.6), tex: T`x^2+y^2+z^2=1+0+4=5` }]} />
      <Tick x={1500} y={225} start={L(4, 0.85)} />
      <NLine y={Y} start={L(4, 0.02)} labels={L(4, 0.02)} />
      {vals.map((v, i) => <Dot key={i} cx={px(v)} cy={Y} start={L(4, 0.15 + 0.15 * i)} />)}
      {['x', 'y', 'z'].map((s, i) => <DotLabel key={s} cx={px(vals[i])} y={Y - 110} start={L(4, 0.2 + 0.15 * i)} tex={s} size={64} />)}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      {f >= L(0, 0.05) && f < L(2, 0.0) && (
        <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, height: 330, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `6px solid ${GR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, ...fadeUp(f, L(0, 0.05)) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 76, fontWeight: 900 }}>Shared factor <Tex tex="x+y+z" size={84} />?</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: GR }}>Find the sum first.</div>
        </div>
      )}
      <Ar a={[760, 540]} b={[560, 650]} color={C.ink} start={L(1, 0.1)} end={L(2, 0)} />
      <Ar a={[1160, 540]} b={[1360, 650]} color={C.ink} start={L(1, 0.4)} end={L(2, 0)} />
      <Pill x={560} y={670} start={L(1, 0.15)} end={L(2, 0)} color={GR} size={54} center>find each number</Pill>
      <Pill x={1360} y={670} start={L(1, 0.45)} end={L(2, 0)} color={PU} size={54} center>combine two facts</Pill>
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-subtract': Subtract,
  'sol1-sum': SumScene,
  'sol1-numbers': NumbersScene,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the safe with dials x, y, z over the three colour-coded clues. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Crack This', <span key="m" style={{ color: PU }}>Safe?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Safe x={187} y={0} s={0.56} />
      {[0, 1, 2].map((k) => (
        <ClueCard key={k} x={10} y={262 + k * 118} w={640} h={106} k={k} size={66} start={-30} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
