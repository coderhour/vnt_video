import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-flip-or-subtract';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GR = C.primary; // subtract / +1
const PU = C.violet; // flip
const AMB = '#f5a524'; // big (> 1)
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

// ---------- number chips, arrows, chains ----------
type NodeP = { x: number; y: number; tex: string; start?: number; end?: number; ring?: number; pulse?: number; border?: string; size?: number; op?: number; fill?: string; color?: string };
const Node: React.FC<NodeP> = ({ x, y, tex, start = 0, end = INF, ring = INF, pulse = INF, border = '#b9bfd0', size = 52, op = 1, fill = '#fff', color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = ease(f, ring, 10);
  const pl = f >= pulse && f < pulse + 36 ? Math.sin(((f - pulse) / 36) * Math.PI) : 0;
  const sc = pop(f, start) * (1 + 0.16 * pl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * op,
      minWidth: size * 1.7, padding: '4px 14px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 26, background: fill,
      border: `${5 + 2 * r}px solid ${r > 0.01 ? AMB : border}`, boxShadow: r > 0.01 || pl > 0 ? `0 0 ${18 + 26 * pl}px rgba(245,165,36,${0.45 + 0.4 * pl})` : '0 4px 12px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={color} />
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

/** A chain of number chips joined by arrows, each with its S / F letter under it. */
const Strip: React.FC<{ x: number; y: number; nodes: string[]; letters?: string[]; pitch?: number; starts: number[]; rev?: number; size?: number; dim?: number; showLetters?: boolean }> = ({
  x, y, nodes, letters = [], pitch = 235, starts, rev = INF, size = 52, dim = 1, showLetters = true,
}) => {
  const f = useCurrentFrame();
  const reversed = f >= rev;
  const lo = reversed ? 0.3 : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      {nodes.map((t, i) => (
        <Node key={`n${i}`} x={x + i * pitch} y={y} tex={t} start={starts[i]} size={size} />
      ))}
      {letters.map((L, i) => {
        const s = starts[i + 1] - 4;
        const col = L === 'S' ? GR : PU;
        return (
          <div key={`a${i}`}>
            <Ar a={[x + i * pitch, y]} b={[x + (i + 1) * pitch, y]} color={col} start={s} hw={[58, 58]} hh={[56, 56]} g1={8} g2={8} head={reversed ? 'start' : 'end'} />
            {showLetters && f >= s && (
              <div style={{ position: 'absolute', left: x + (i + 0.5) * pitch - 30, top: y + 62, width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, s + 4, 8) * lo }}>{L}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- calculator ----------
type Press = { t: number; key: 'S' | 'F' | null; tex: string };
const Calc: React.FC<{ x: number; y: number; init: string; presses?: Press[]; scale?: number; start?: number; pulseAt?: number }> = ({ x, y, init, presses = [], scale = 1, start = 0 }) => {
  const f = useCurrentFrame();
  let tex = init;
  let lit: 'S' | 'F' | null = null;
  for (const p of presses) {
    if (f >= p.t) {
      tex = p.tex;
      if (p.key && f < p.t + 9) lit = p.key;
    }
  }
  const o = start <= 0 ? 1 : ease(f, start, 8);
  const btn = (k: 'S' | 'F') => {
    const on = lit === k;
    const col = k === 'S' ? GR : PU;
    return (
      <div style={{ width: 176, height: 150, borderRadius: 26, background: col, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.9 : 1})`, filter: on ? 'brightness(1.25)' : 'none', boxShadow: on ? `0 0 34px ${col}` : '0 8px 0 rgba(0,0,0,0.25)', fontWeight: 900 }}>
        {k === 'S' ? <div style={{ fontSize: 84, lineHeight: 1 }}>−1</div> : (<><div style={{ fontSize: 54, lineHeight: 1 }}>flip</div><div style={{ lineHeight: 1 }}><Tex tex={T`\tfrac{1}{x}`} size={50} color="#fff" /></div></>)}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 600, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: o, borderRadius: 44, background: '#2f3447', boxShadow: '0 18px 44px rgba(30,40,80,0.28)', padding: 20, boxSizing: 'border-box' }}>
      <div style={{ height: 250, borderRadius: 26, background: '#eaf6f0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px', overflow: 'hidden', boxSizing: 'border-box', border: '6px solid #1d2130' }}>
        {tex === '?' ? <span style={{ fontSize: 150, fontWeight: 900, color: MUTE }}>?</span> : <Tex tex={tex} size={96} color={C.ink} />}
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 30, justifyContent: 'center' }}>{btn('S')}{btn('F')}</div>
      <div style={{ marginTop: 26, display: 'flex', gap: 14, justifyContent: 'center' }}>
        {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 80, height: 40, borderRadius: 14, background: '#454b63' }} />)}
      </div>
    </div>
  );
};

// ---------- rule box ----------
const RuleBox: React.FC<{ x: number; y: number; w?: number; start: number; stopAt?: number; op?: number }> = ({ x, y, w = 680, start, stopAt = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * op;
  if (f < start) return null;
  const row = (c: string, tex: string, k: number) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: k ? 18 : 0, background: c === GR ? 'rgba(12,194,129,0.12)' : 'rgba(123,97,255,0.12)', borderRadius: 20, padding: '6px 22px', border: `4px solid ${c}` }}>
      <Tex tex={tex} size={52} color={c} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${C.line}`, padding: '20px 26px', opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: MUTE, marginBottom: 12 }}>The rule</div>
      {row(GR, T`x \ge 1 \;\to\; x-1`, 0)}
      {row(PU, T`0<x<1 \;\to\; \dfrac{1}{x}`, 1)}
      <div style={{ marginTop: 14, fontSize: 48, fontWeight: 900, opacity: ease(f, stopAt, 10) }}>stop at 0</div>
    </div>
  );
};

// ---------- choices ----------
const CH = ['55', '89', '144', '233', '377'];
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; win?: number; winFrom?: number; dim?: number; gap?: number }> = ({ x, y, starts, win = -1, winFrom = INF, dim = 1, gap = 22 }) => {
  const f = useCurrentFrame();
  const wp = ease(f, winFrom, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: dim }}>
      {CH.map((c, i) => {
        const won = i === win && wp > 0;
        const lit = f >= starts[i] && f < starts[i] + 24;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: won ? OK : '#fff', color: won ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 900, boxShadow: lit ? `0 0 0 6px ${GR}55, 0 4px 14px rgba(30,40,80,0.07)` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * wp * Math.sin(Math.min(1, wp) * Math.PI)})` , border: won ? `4px solid ${OK}` : '4px solid transparent' }}>
            <span style={{ color: won ? '#fff' : C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slot bar (S/F words) ----------
type Lock = { slot: number; letter: 'S' | 'F'; start: number; red?: boolean };
const Padlock: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={s} height={s} viewBox="0 0 24 24">
    <path d="M7 10 V7 a5 5 0 0 1 10 0 V10" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
    <rect x={4.5} y={10} width={15} height={11} rx={2.5} fill="#fff" />
  </svg>
);
const Bar: React.FC<{ x: number; y: number; n: number; sw?: number; sh?: number; start?: number; locks?: Lock[]; nums?: boolean; free?: { from: number; to: number; label: string; start: number; color?: string; size?: number }; redSlot?: { slot: number; start: number }; fs?: number }> = ({
  x, y, n, sw = 120, sh = 110, start = 0, locks = [], nums = true, free, redSlot, fs,
}) => {
  const f = useCurrentFrame();
  const gap = Math.round(sw * 0.1);
  const pitch = sw + gap;
  const letter = fs ?? Math.round(sh * 0.6);
  const small = sw < 80;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, k) => {
        const slot = k + 1;
        const lk = locks.find((l) => l.slot === slot);
        const locked = lk && f >= lk.start;
        const lp = lk ? pop(f, lk.start) : 0;
        const col = lk ? (lk.letter === 'S' ? GR : PU) : C.line;
        const redOn = redSlot && redSlot.slot === slot && f >= redSlot.start;
        return (
          <div key={slot} style={{ opacity: ease(f, start + k * 2, 8) }}>
            {nums && <div style={{ position: 'absolute', left: x + k * pitch, top: y - (small ? 34 : 44), width: sw, textAlign: 'center', fontSize: small ? 26 : 36, fontWeight: 800, color: MUTE }}>{slot}</div>}
            <div style={{ position: 'absolute', left: x + k * pitch, top: y, width: sw, height: sh, boxSizing: 'border-box', borderRadius: small ? 12 : 20, background: locked ? col : redOn ? 'rgba(239,67,67,0.12)' : '#fff', border: `${small ? 4 : 5}px ${locked ? 'solid' : 'dashed'} ${locked ? col : redOn ? RED : '#c4c9d8'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: letter, fontWeight: 900, transform: locked ? `scale(${0.9 + 0.1 * lp})` : 'none' }}>
              {locked && lk!.letter}
              {redOn && <span style={{ color: RED, fontSize: letter * 0.8 }}>?</span>}
              {locked && !small && <Padlock x={sw - 34} y={6} s={26} />}
            </div>
          </div>
        );
      })}
      {free && f >= free.start && (
        <div style={{ opacity: ease(f, free.start, 12) }}>
          <div style={{ position: 'absolute', left: x + (free.from - 1) * pitch, top: y + sh + 18, width: (free.to - free.from + 1) * pitch - gap, height: 12, borderRadius: 6, background: free.color ?? AMB }} />
          <div style={{ position: 'absolute', left: x + (free.from - 1) * pitch, top: y + sh + 34, width: (free.to - free.from + 1) * pitch - gap, textAlign: 'center', fontSize: free.size ?? 48, fontWeight: 900, color: free.color ?? AMB, whiteSpace: 'nowrap' }}>{free.label}</div>
        </div>
      )}
    </div>
  );
};

// ---------- counter chips ----------
const CounterRow: React.FC<{ x: number; y: number; vals: (string | number)[]; starts: number[]; labels?: (string | number)[]; pitch?: number; w?: number; last?: number; lastColor?: string; dim?: number; size?: number }> = ({
  x, y, vals, starts, labels, pitch = 176, w = 160, last = INF, lastColor = OK, dim = 1, size = 64,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      {vals.map((v, i) => {
        const isLast = i === vals.length - 1 && f >= last;
        return f >= starts[i] ? (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: w, textAlign: 'center', opacity: ease(f, starts[i], 8), transform: `scale(${pop(f, starts[i])})` }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: MUTE, marginBottom: 4 }}>{labels ? labels[i] : i + 1}</div>
            <div style={{ height: 100, borderRadius: 22, background: isLast ? lastColor : '#fff', color: isLast ? '#fff' : C.ink, border: `4px solid ${isLast ? lastColor : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{v}</div>
          </div>
        ) : null;
      })}
    </div>
  );
};

// ---------- backward tree ----------
const ROWY = [150, 268, 388, 510, 634, 758];
type TN = { id: string; tex: string; x: number; r: number; big?: boolean; small?: boolean };
const TN_LIST: TN[] = [
  { id: '0', tex: '0', x: 612, r: 0 },
  { id: '1', tex: '1', x: 612, r: 1 },
  { id: '2', tex: '2', x: 612, r: 2, big: true },
  { id: '3', tex: '3', x: 395, r: 3, big: true },
  { id: 'h', tex: '1/2', x: 830, r: 3, small: true },
  { id: '4', tex: '4', x: 250, r: 4, big: true },
  { id: 't', tex: '1/3', x: 540, r: 4, small: true },
  { id: 'c', tex: '3/2', x: 830, r: 4, big: true },
  { id: '5', tex: '5', x: 160, r: 5, big: true },
  { id: 'q', tex: '1/4', x: 340, r: 5, small: true },
  { id: 'd', tex: '4/3', x: 540, r: 5, big: true },
  { id: 'e', tex: '5/2', x: 740, r: 5, big: true },
  { id: 'g', tex: '2/3', x: 920, r: 5, small: true },
];
const TE: [string, string, 'G' | 'P'][] = [
  ['0', '1', 'G'], ['1', '2', 'G'], ['2', '3', 'G'], ['2', 'h', 'P'], ['3', '4', 'G'], ['3', 't', 'P'], ['h', 'c', 'G'],
  ['4', '5', 'G'], ['4', 'q', 'P'], ['t', 'd', 'G'], ['c', 'e', 'G'], ['c', 'g', 'P'],
];
const tn = (id: string) => TN_LIST.find((n) => n.id === id)!;
const isFrac = (n: TN) => n.tex.includes('/');
const halfOf = (n: TN): [number, number] => (isFrac(n) ? [62, 42] : [46, 42]);

const Tree: React.FC<{ rowStart: number[]; ring?: number; ringStep?: number; greenHL?: number; flash?: number; pulse?: number; match?: number; stub?: number; dim?: number; tagSmall?: number }> = ({
  rowStart, ring = INF, ringStep = 6, greenHL = INF, flash = INF, pulse = INF, match = INF, stub = INF, dim = 1, tagSmall = INF,
}) => {
  const f = useCurrentFrame();
  const stagger = (id: string) => TN_LIST.filter((n) => n.r === tn(id).r).findIndex((n) => n.id === id) * 5;
  const nstart = (id: string) => rowStart[tn(id).r] + stagger(id);
  const bigs = TN_LIST.filter((n) => n.big);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      {TE.map(([p, c, k]) => {
        const P = tn(p), Cn = tn(c);
        const hlGreen = k === 'G' && f >= greenHL && P.r >= 1;
        const hlMatch = k === 'G' && f >= match && P.r === 3 && Cn.r === 4;
        const col = hlMatch ? AMB : k === 'G' ? GR : PU;
        return (
          <Ar key={`${p}${c}`} a={[P.x, ROWY[P.r]]} b={[Cn.x, ROWY[Cn.r]]} color={col} start={nstart(c) + 4} w={hlGreen || hlMatch ? 12 : 8}
            hw={[halfOf(P)[0], halfOf(Cn)[0]]} hh={[halfOf(P)[1], halfOf(Cn)[1]]} g1={4} g2={6} />
        );
      })}
      {TN_LIST.map((n) => {
        const bi = bigs.findIndex((b) => b.id === n.id);
        const fl = n.small && f >= flash && f < flash + 40;
        return (
          <Node key={n.id} x={n.x} y={ROWY[n.r]} tex={n.tex} start={nstart(n.id)} size={56}
            ring={n.big ? ring + Math.max(0, bi) * ringStep : INF} pulse={n.id === 'c' ? pulse : INF}
            border={fl ? PU : '#b9bfd0'} fill={fl ? 'rgba(123,97,255,0.14)' : '#fff'} />
        );
      })}
      {/* "< 1" tags beside the small chips */}
      {TN_LIST.filter((n) => n.small).map((n, i) => (
        <div key={`tg${n.id}`}>
          {f >= tagSmall + i * 5 && <div style={{ position: 'absolute', left: n.x + 20, top: ROWY[n.r] - 108, background: PU, color: '#fff', borderRadius: 999, padding: '0 14px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, tagSmall + i * 5, 8), transform: `scale(${pop(f, tagSmall + i * 5)})` }}>{'<1'}</div>}
        </div>
      ))}
      {/* crossed flip stub on 1 */}
      {f >= stub && (
        <>
          <Ar a={[612, ROWY[1]]} b={[790, ROWY[2] - 10]} color={PU} start={stub} dash op={0.6} hw={[46, 6]} hh={[42, 6]} g1={4} g2={0} />
          <Cross x={706} y={ROWY[1] + 62} start={stub + 10} size={58} />
          <Label x={760} y={ROWY[1] + 20} start={stub + 14} size={48} color={RED} center={false}>{'1 is not > 1'}</Label>
        </>
      )}
    </div>
  );
};

const COUNTS = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
const ADD: Record<number, string> = { 3: '1+1', 4: '1+2', 5: '2+3', 6: '3+5', 7: '5+8', 8: '8+13', 9: '13+21', 10: '21+34', 11: '34+55', 12: '55+89' };
const CX1 = 1070, CX2 = 1440;
const CountCol: React.FC<{ starts: number[]; y0?: number; step?: number; addends?: boolean; boxRow?: number; boxAt?: number; hl?: Record<number, string>; dim?: number; header?: boolean }> = ({
  starts, y0 = 200, step = 84, addends = false, boxRow = -1, boxAt = INF, hl = {}, dim = 1, header = true,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
      {header && <div style={{ position: 'absolute', left: CX1, top: y0 - 74, fontSize: 40, fontWeight: 800, color: MUTE, opacity: ease(f, starts[0], 10) }}>row → count</div>}
      {COUNTS.map((c, i) => {
        const n = i + 1;
        if (f < starts[i]) return null;
        const col = n <= 6 ? 0 : 1;
        const k = n <= 6 ? i : i - 6;
        const x = col === 0 ? CX1 : CX2;
        const y = y0 + k * step;
        const boxed = boxRow === n && f >= boxAt;
        const color = hl[n];
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 12}px)`, whiteSpace: 'nowrap' }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: color ?? '#e6e9f2', color: color ? '#fff' : MUTE, fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <div style={{ fontSize: 66, fontWeight: 900, color: color ?? C.ink, minWidth: 100, padding: boxed ? '0 14px' : 0, border: boxed ? `6px solid ${OK}` : '6px solid transparent', borderRadius: 18 }}>{c}</div>
            {addends && ADD[n] && <div style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>= {ADD[n]}</div>}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// scenes
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const t = [at(scene, 0, 0.3), at(scene, 0, 0.5), at(scene, 0, 0.7), at(scene, 0, 0.88)];
  const presses: Press[] = [
    { t: t[0], key: 'S', tex: T`\dfrac{1}{2}` },
    { t: t[1], key: 'F', tex: '2' },
    { t: t[2], key: 'S', tex: '1' },
    { t: t[3], key: 'S', tex: '0' },
    { t: L2 + 4, key: null, tex: '?' },
  ];
  return (
    <>
      <Calc x={130} y={190} init={T`\dfrac{3}{2}`} presses={presses} />
      <Win from={0} to={L2 + 6}>
        <Strip x={800} y={400} nodes={[T`\dfrac{3}{2}`, T`\dfrac{1}{2}`, '2', '1', '0']} letters={['S', 'F', 'S', 'S']} pitch={235} starts={[2, t[0], t[1], t[2], t[3]]} showLetters={false} />
      </Win>
      <Win from={L2}>
        <Node x={800} y={400} tex="?" start={L2 + 6} size={64} />
        <Node x={1235} y={400} tex={T`\cdots`} start={L2 + 12} size={64} />
        <Node x={1670} y={400} tex="0" start={L2 + 18} size={64} />
        <Ar a={[800, 400]} b={[1235, 400]} color={C.ink} start={L2 + 10} hw={[58, 58]} hh={[56, 56]} g1={8} g2={8} />
        <Ar a={[1235, 400]} b={[1670, 400]} color={C.ink} start={L2 + 16} hw={[58, 58]} hh={[56, 56]} g1={8} g2={8} />
        <Pill x={1235} y={240} start={L2 + 22} color={AMB} size={64} center>12 moves</Pill>
        <Label x={1235} y={560} start={L2 + 40} size={56} color={C.ink} w={1000}>How many numbers take exactly 12 moves?</Label>
      </Win>
    </>
  );
};

const HL: React.FC<{ x: number; y: number; w: number; h: number; from: number; to: number }> = ({ x, y, w, h, from, to }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 30, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)), boxShadow: '0 0 24px rgba(245,165,36,0.45)' }} />;
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const chain = [T`\dfrac{3}{2}`, T`\dfrac{1}{2}`, '2', '1', '0'];
  const cs = [L(2, 0.35), L(2, 0.5), L(2, 0.65), L(2, 0.78), L(2, 0.9)];
  return (
    <>
      <Label x={60} y={135} center={false} start={2} size={50} weight={800}>Start with a positive rational number <Mark on={L(0, 0.3)}><span style={{ fontStyle: 'italic' }}>x</span></Mark>.</Label>
      <Label x={60} y={205} center={false} start={2} size={50} weight={800} w={1080}>
        How many positive rationals reach 0 in <Mark on={L(3, 0.6)}>exactly 12 steps</Mark>?
      </Label>
      <RuleBox x={1180} y={135} start={2} stopAt={2} />
      <HL x={1166} y={121} w={708} h={344} from={L(1, 0.05)} to={L(2, 0.05)} />
      <Strip x={150} y={470} nodes={chain} letters={['S', 'F', 'S', 'S']} pitch={215} starts={[2, 4, 6, 8, 10]} size={48} showLetters={false} />
      <HL x={60} y={395} w={1050} h={160} from={L(2, 0.05)} to={L(3, 0.05)} />
      {/* 4-steps brace */}
      <Win from={L(3, 0.05)}>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <path d="M 150 622 Q 150 640 170 640 L 460 640 Q 480 640 480 660 Q 480 640 500 640 L 840 640 Q 860 640 860 622" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <Label x={505} y={662} start={L(3, 0.05)} size={56} color={AMB} weight={900}>4 steps</Label>
      </Win>
      <ChoiceRow x={60} y={740} starts={[2, 2, 2, 2, 2]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <RuleBox x={60} y={150} w={640} start={0} stopAt={0} />
      <Strip x={900} y={260} nodes={[T`\dfrac{3}{2}`, T`\dfrac{1}{2}`, '2', '1', '0']} letters={['S', 'F', 'S', 'S']} pitch={215} starts={[0, 2, 4, 6, 8]} size={48} dim={0.5} showLetters={false} />
      <Pill x={1265} y={440} center start={L(0, 0.35)} color={PU} soft size={48}>one rule each time</Pill>
      <Label x={1265} y={540} start={L(0, 0.55)} size={56} color={C.ink}>→ one path per number</Label>
      <Pill x={960} y={690} center start={L(1, 0.3)} color={GR} size={54}>count starts whose path has length 12</Pill>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Label x={60} y={135} center={false} start={0} size={46} w={1250}>Exactly 12 steps to 0: how many starting numbers?</Label>
    <RuleBox x={60} y={215} w={640} start={4} stopAt={4} />
    <ChoiceRow x={60} y={730} starts={[6, 9, 12, 15, 18]} gap={14} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Undo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1), L2 = L(2), L5 = L(5);
  const f = useCurrentFrame();
  return (
    <>
      {/* L13: the chain runs backwards */}
      <Win from={0} to={L1}>
        <Strip x={250} y={400} nodes={[T`\dfrac{3}{2}`, T`\dfrac{1}{2}`, '2', '1', '0']} letters={['S', 'F', 'S', 'S']} pitch={300} starts={[0, 3, 6, 9, 12]} rev={L(0, 0.35)} showLetters={false} />
        <Label x={850} y={600} start={L(0, 0.4)} size={64} color={AMB} weight={900}>work backwards from 0</Label>
      </Win>
      {/* L14: only 1 comes before 0 */}
      <Win from={L1} to={L2}>
        <Node x={700} y={620} tex="0" start={L1 + 4} size={64} />
        <Node x={700} y={340} tex="1" start={L(1, 0.2)} size={64} />
        <Ar a={[700, 620]} b={[700, 340]} color={GR} start={L(1, 0.25)} hw={[46, 46]} hh={[46, 46]} g1={6} g2={8} w={10} />
        <Label x={790} y={462} start={L(1, 0.3)} size={60} color={GR} center={false} weight={900}>+1</Label>
        <Eq x={980} y={320} start={L(1, 0.4)} tex={T`1-1=0`} size={72} color={GR} />
        <Node x={1180} y={620} tex={T`\dfrac{1}{x}`} start={L(1, 0.65)} size={56} fill="#fff" border={PU} op={0.6} />
        <Ar a={[1180, 620]} b={[700, 620]} color={PU} start={L(1, 0.7)} dash op={0.7} hw={[56, 46]} hh={[56, 46]} g1={6} g2={8} />
        <Cross x={940} y={620} start={L(1, 0.8)} />
        <Label x={1180} y={715} start={L(1, 0.8)} size={48} color={RED}>never 0</Label>
        <Label x={700} y={200} start={L(1, 0.1)} size={48} color={MUTE} center>before</Label>
      </Win>
      {/* L15-17: any number y has two possible "befores" */}
      <Win from={L2} to={L5}>
        <Node x={960} y={640} tex="y" start={L2 + 4} size={64} />
        <Node x={500} y={330} tex={T`y+1`} start={L(3, 0.1)} size={56} border={GR} />
        <Ar a={[960, 640]} b={[500, 330]} color={GR} start={L(3, 0.05)} hw={[56, 70]} hh={[46, 46]} g1={6} g2={8} w={10} />
        <Node x={1420} y={330} tex={T`\dfrac{1}{y}`} start={L(4, 0.1)} size={56} border={PU} />
        <Ar a={[960, 640]} b={[1420, 330]} color={PU} start={L(4, 0.05)} hw={[56, 70]} hh={[46, 46]} g1={6} g2={8} w={10} />
        {/* empty slots before they fill */}
        {f < L(3, 0.1) && <div style={{ position: 'absolute', left: 500 - 80, top: 330 - 46, width: 160, height: 92, borderRadius: 26, border: '5px dashed #c4c9d8', opacity: ease(f, L2 + 10, 8) }} />}
        {f < L(4, 0.1) && <div style={{ position: 'absolute', left: 1420 - 80, top: 330 - 46, width: 160, height: 92, borderRadius: 26, border: '5px dashed #c4c9d8', opacity: ease(f, L2 + 10, 8) }} />}
        <Label x={500} y={430} start={L(3, 0.35)} size={52} color={GR} weight={900}>always ✓</Label>
        <Eq x={500} y={510} center start={L(3, 0.5)} tex={T`(y+1)-1=y`} size={52} color={GR} />
        <Pill x={1420} y={432} center start={L(4, 0.35)} color={PU} size={52}>{'y > 1'}</Pill>
        <Label x={1420} y={525} start={L(4, 0.6)} size={48} color={PU}>needs y bigger than 1</Label>
        <Label x={960} y={190} start={L2 + 10} size={48} color={MUTE}>before</Label>
      </Win>
      {/* L18: flips land above 1 */}
      <Win from={L5}>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <line x1={300} y1={560} x2={1620} y2={560} stroke="#9aa1b5" strokeWidth={8} strokeLinecap="round" />
          {[300, 960, 1620].map((px) => <line key={px} x1={px} y1={540} x2={px} y2={580} stroke="#9aa1b5" strokeWidth={8} strokeLinecap="round" />)}
          {f >= L5 + 40 && (
            <path d="M 630 535 Q 1125 250 1620 535" fill="none" stroke={PU} strokeWidth={10} strokeLinecap="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - ease(f, L5 + 40, 30)} />
          )}
        </svg>
        {[['0', 300], ['1', 960], ['2', 1620]].map(([t, px]) => (
          <div key={t} style={{ position: 'absolute', left: Number(px) - 40, top: 598, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>{t}</div>
        ))}
        <Pill x={630} y={700} center start={L5 + 4} color={PU} soft size={48}>{'below 1'}</Pill>
        {f >= L5 + 6 && <div style={{ position: 'absolute', left: 630 - 20, top: 560 - 20, width: 40, height: 40, borderRadius: '50%', background: PU, opacity: 1 - ease(f, L5 + 40, 6) }} />}
        {f >= L5 + 70 && <div style={{ position: 'absolute', left: 1620 - 24, top: 560 - 24, width: 48, height: 48, borderRadius: '50%', background: PU, transform: `scale(${pop(f, L5 + 70)})` }} />}
        <Pill x={1620} y={700} center start={L5 + 76} color={AMB} size={48}>above 1</Pill>
        <Label x={960} y={180} start={L5 + 56} size={64} color={PU} weight={900}>flips land above 1</Label>
      </Win>
    </>
  );
};

const TreeScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rs = [L(0, 0.35), L(0, 0.6), L(1, 0.4), L(2, 0.35), L(3, 0.35), L(4, 0.35)];
  const starts = [rs[1] + 4, rs[2] + 4, rs[3] + 4, rs[4] + 6, rs[5] + 8, INF, INF, INF, INF, INF, INF, INF];
  return (
    <>
      <Label x={60} y={150} center={false} start={4} size={44} color={MUTE} weight={800} w={400}>arrow points to what came before</Label>
      <Pill x={60} y={265} start={8} color={GR} size={44}>+1</Pill>
      <Label x={190} y={268} center={false} start={8} size={48} color={GR}>undo subtract</Label>
      <Pill x={60} y={340} start={12} color={PU} size={44}>1/y</Pill>
      <Label x={190} y={343} center={false} start={12} size={48} color={PU}>undo flip</Label>
      <Tree rowStart={rs} pulse={L(3, 0.55)} stub={L(1, 0.75)} />
      <CountCol starts={starts} y0={200} step={84} />
      <Pill x={1715} y={250} center start={L(5, 0.2)} color={AMB} size={58} soft>Fibonacci?</Pill>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const starts = [0, 0, 0, 0, 0, INF, INF, INF, INF, INF, INF, INF];
  const L5 = L(5);
  return (
    <>
      <Tree rowStart={[0, 0, 0, 0, 0, 0]} ring={L(0, 0.25)} ringStep={8} greenHL={L(0, 0.5)} flash={L(1, 0.2)} tagSmall={L(1, 0.2)} match={L(2, 0.2)} />
      <CountCol starts={starts} y0={200} step={84} />
      {f < L(4, 0.6)
        ? <Pill x={1715} y={250} center start={0} color={AMB} size={58} soft>Fibonacci?</Pill>
        : <Pill x={1715} y={250} center start={L(4, 0.6)} color={OK} size={58} soft>Fibonacci ✓</Pill>}
      <Label x={60} y={150} center={false} start={L(0, 0.2)} size={44} color={AMB} w={400}>big = more than 1</Label>
      <Label x={1350} y={345} center={false} start={L(2, 0.35)} size={48} color={AMB}>2 big = 2 above</Label>
      <Label x={1100} y={632} center={false} start={L(3, 0.2)} end={L5} size={48} weight={800}>row n = row n−1 + bigs above</Label>
      <Label x={1100} y={688} center={false} start={L(4, 0.1)} end={L5} size={48} weight={800} color={AMB}>bigs above = row n−2</Label>
      {f >= L(4, 0.5) && <div style={{ position: 'absolute', left: 1100, top: 752, border: `6px solid ${OK}`, borderRadius: 20, padding: '6px 26px', opacity: ease(f, L(4, 0.5), 10) }}><Tex tex={T`c_n = c_{n-1} + c_{n-2}`} size={50} color={C.ink} /></div>}
      <Eq x={1520} y={512} start={L(4, 0.4)} tex={T`=\,3+2`} size={56} color={OK} />
      <Label x={1100} y={632} center={false} start={L5 + 6} size={48} weight={900} color={OK} w={800}>one forward path → no repeats</Label>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const a = [0.12, 0.24, 0.36, 0.5, 0.62, 0.74, 0.84, 0.94].map((t) => L(0, t));
  const b = [L(1, 0.1), L(1, 0.22), L(1, 0.36), L(1, 0.84)];
  const starts = [...a, ...b];
  const end = lineEnd(scene, 2);
  return (
    <>
      <Tree rowStart={[0, 0, 0, 0, 0, 0]} dim={0.16} />
      <CountCol starts={starts} y0={200} step={96} addends boxRow={12} boxAt={b[3] + 6} />
      <ChoiceRow x={60} y={770} starts={[L(2, 0.05), L(2, 0.1), L(2, 0.15), L(2, 0.2), L(2, 0.25)]} win={2} winFrom={end} gap={16} />
      {f >= end && <Confetti x={800} y={420} start={end} seed={7} />}
      <Badge x={960} y={430} value="144" start={end} size={84} />
      <Chime start={end} />
    </>
  );
};

const WordTiles: React.FC<{ x: number; y: number; word: string; start: number; size?: number; step?: number }> = ({ x, y, word, start, size = 96, step = 8 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {word.split('').map((ch, i) => {
        const col = ch === 'S' ? GR : PU;
        const s = start + i * step;
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (size * 1.25), top: y, width: size * 1.1, height: size * 1.25, borderRadius: 24, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, s)})`, boxShadow: '0 6px 0 rgba(0,0,0,0.18)' }}>{ch}</div>
        );
      })}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const chain = [T`\dfrac{3}{2}`, T`\dfrac{1}{2}`, '2', '1', '0'];
  const n10 = [2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
  const cstarts = n10.map((_, i) => L(9, 0.04 + i * 0.075));
  const c10 = L(9, 0.78);
  return (
    <>
      {/* L34: the chain with its letters */}
      <Win from={0} to={L(1)}>
        <Strip x={250} y={400} nodes={chain} letters={['S', 'F', 'S', 'S']} pitch={300} starts={[0, L(0, 0.45), L(0, 0.55), L(0, 0.68), L(0, 0.8)]} />
        <Pill x={260} y={620} start={L(0, 0.2)} color={GR} size={52}>S = subtract</Pill>
        <Pill x={780} y={620} start={L(0, 0.25)} color={PU} size={52}>F = flip</Pill>
      </Win>
      {/* L35: the word */}
      <Win from={L(1)} to={L(2)}>
        <Strip x={250} y={250} nodes={chain} letters={['S', 'F', 'S', 'S']} pitch={300} starts={[0, 0, 0, 0, 0]} dim={0.55} />
        <WordTiles x={560} y={470} word="SFSS" start={L(1, 0.3)} size={110} step={18} />
        <Label x={1160} y={500} start={L(1, 0.35)} center={false} size={56} color={MUTE}>the word of 3/2</Label>
      </Win>
      {/* L36: no two flips */}
      <Win from={L(2)} to={L(3)}>
        <WordTiles x={620} y={250} word="FF" start={L(2, 0.1)} size={130} step={14} />
        <Cross x={800} y={220} start={L(2, 0.3)} size={80} />
        <Pill x={960} y={520} center start={L(2, 0.45)} color={AMB} soft size={52}>after a flip the number is above 1</Pill>
        <Pill x={960} y={640} center start={L(2, 0.65)} color={GR} size={56}>so the next move is a subtract</Pill>
      </Win>
      {/* L37-38: the 12-slot bar */}
      <Win from={L(3)} to={L(5)}>
        <Bar x={150} y={300} n={12} sw={120} sh={110} start={L(3, 0.0)}
          locks={[{ slot: 12, letter: 'S', start: L(3, 0.4) }, { slot: 11, letter: 'S', start: L(3, 0.75) }]}
          free={{ from: 1, to: 10, label: 'free · no two F in a row', start: L(4, 0.2), size: 52 }} />
        <Label x={960} y={520} start={L(3, 0.6)} end={L(4)} size={52} color={PU}>a flip never lands exactly on 1</Label>
      </Win>
      {/* L39: word -> undo -> one start */}
      <Win from={L(5)} to={L(6)}>
        <Bar x={150} y={230} n={12} sw={120} sh={110} start={0} nums={false}
          locks={[{ slot: 12, letter: 'S', start: 0 }, { slot: 11, letter: 'S', start: 0 }]} />
        <Ar a={[960, 400]} b={[960, 560]} color={AMB} start={L(5, 0.15)} g1={0} g2={0} w={10} />
        <Label x={1020} y={440} start={L(5, 0.2)} center={false} size={52} color={AMB}>undo it from 0</Label>
        <Pill x={960} y={600} center start={L(5, 0.5)} color={OK} size={58}>exactly one start number</Pill>
      </Win>
      {/* L40-41: the two endings */}
      <Win from={L(6)} to={L(8)}>
        <Label x={100} y={170} center={false} start={L(6, 0.1)} size={48} color={MUTE}>count words of length n</Label>
        <div style={{ position: 'absolute', left: 100, top: 270, display: 'flex', gap: 16, alignItems: 'center', opacity: ease(f, L(6, 0.2), 10) }}>
          <div style={{ border: `5px solid ${C.line}`, background: '#fff', borderRadius: 20, padding: '4px 22px' }}><Tex tex={T`w_{n-1}`} size={56} /></div>
        </div>
        <WordTiles x={410} y={262} word="S" start={L(6, 0.25)} size={64} />
        <Label x={560} y={282} center={false} start={L(6, 0.3)} size={48} color={GR}>ends in S</Label>
        <Eq x={880} y={272} start={L(6, 0.4)} tex={T`\to\ w_{n-1}\text{ words}`} size={52} />
        <div style={{ position: 'absolute', left: 100, top: 430, display: 'flex', gap: 16, alignItems: 'center', opacity: ease(f, L(6, 0.55), 10) }}>
          <div style={{ border: `5px solid ${C.line}`, background: '#fff', borderRadius: 20, padding: '4px 22px' }}><Tex tex={T`w_{n-2}`} size={56} /></div>
        </div>
        <WordTiles x={410} y={422} word="SF" start={L(6, 0.6)} size={64} />
        <Label x={640} y={442} center={false} start={L(6, 0.65)} size={48} color={PU}>ends in S then F</Label>
        <Eq x={1060} y={432} start={L(6, 0.75)} tex={T`\to\ w_{n-2}\text{ words}`} size={52} />
        <Eq x={960} y={640} center start={L(7, 0.35)} tex={T`w_n = w_{n-1} + w_{n-2}`} size={84} color={C.ink} />
        {f >= L(7, 0.35) && <div style={{ position: 'absolute', left: 500, top: 616, width: 920, height: 140, border: `6px solid ${OK}`, borderRadius: 24, opacity: ease(f, L(7, 0.35), 10) }} />}
      </Win>
      {/* L42: the first counts */}
      <Win from={L(8)} to={L(9)}>
        <Label x={100} y={190} center={false} start={L(8, 0.05)} size={52} color={MUTE}>1 letter</Label>
        <WordTiles x={380} y={170} word="S" start={L(8, 0.1)} size={64} step={0} />
        <div style={{ position: 'absolute', left: 480, top: 170, opacity: 1 }}><WordTiles x={0} y={0} word="F" start={L(8, 0.15)} size={64} step={0} /></div>
        <Pill x={660} y={180} start={L(8, 0.2)} color={OK} size={52}>2 words</Pill>
        <Label x={100} y={400} center={false} start={L(8, 0.4)} size={52} color={MUTE}>2 letters</Label>
        <WordTiles x={380} y={380} word="SS" start={L(8, 0.45)} size={64} step={4} />
        <div style={{ position: 'absolute', left: 560, top: 0 }}><WordTiles x={0} y={380} word="SF" start={L(8, 0.55)} size={64} step={4} /></div>
        <div style={{ position: 'absolute', left: 740, top: 0 }}><WordTiles x={0} y={380} word="FS" start={L(8, 0.65)} size={64} step={4} /></div>
        <div style={{ position: 'absolute', left: 920, top: 0, opacity: 0.55 }}><WordTiles x={0} y={380} word="FF" start={L(8, 0.75)} size={64} step={4} /></div>
        <Cross x={1090} y={430} start={L(8, 0.8)} size={56} />
        <Pill x={1180} y={390} start={L(8, 0.7)} color={OK} size={52}>3 words</Pill>
        <Label x={960} y={600} start={L(8, 0.85)} size={48} color={MUTE}>keep adding the two before</Label>
      </Win>
      {/* L43-45: the counter, the answer, the tip */}
      <Win from={L(9)}>
        <Label x={100} y={190} center={false} start={L(9, 0.0)} end={L(11, 0.1)} size={52} color={MUTE}>letters → words</Label>
        <CounterRow x={110} y={320} vals={n10} starts={cstarts} pitch={176} w={160} last={L(10, 0.0)} lastColor={OK} />
        <Eq x={960} y={540} center start={L(10, 0.25)} tex={T`10 \text{ free letters} \to 144`} size={72} />
        {f >= L(10, 0.25) && <div style={{ position: 'absolute', left: 520, top: 518, width: 880, height: 120, border: `6px solid ${OK}`, borderRadius: 24, opacity: ease(f, L(10, 0.25), 10) }} />}
        <ChoiceRow x={330} y={700} starts={[L(10, 0.5), L(10, 0.52), L(10, 0.54), L(10, 0.56), L(10, 0.58)]} win={2} winFrom={lineEnd(scene, 10)} gap={14} />
        <Pill x={960} y={170} center start={L(11, 0.2)} color={GR} size={52}>forced moves → spell the path, count the words</Pill>
      </Win>
      <Chime start={lineEnd(scene, 10)} vol={0.14} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => (
  <>
    <Card x={x} y={y} w={880} h={320} start={start} color={RED} />
    <Label x={x + 30} y={y + 14} center={false} start={start + 4} size={60} color={RED} weight={900}>{head}</Label>
    {children}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const A = L(0), B = L(1), D = L(2), E = L(3);
  const chips = [['8', 21], ['9', 34], ['10', 55], ['11', 89], ['12', 144]] as const;
  return (
    <>
      <TrapCard x={50} y={140} start={A} head="A  55">
        {chips.map(([r, v], i) => {
          const isTen = r === '10';
          return (
            <div key={r} style={{ position: 'absolute', left: 80 + i * 160, top: 220, width: 140, textAlign: 'center', opacity: ease(f, A + 10 + i * 4, 8) * (r === '12' ? 0.45 : 1) }}>
              <div style={{ fontSize: 34, fontWeight: 800, color: isTen ? RED : MUTE }}>row {r}</div>
              <div style={{ fontSize: 56, fontWeight: 900, borderRadius: 18, border: `4px solid ${isTen ? RED : C.line}`, background: isTen ? 'rgba(239,67,67,0.12)' : '#fff', color: isTen ? RED : C.ink }}>{v}</div>
            </div>
          );
        })}
        <Label x={80} y={365} center={false} start={L(0, 0.55)} size={48} color={RED}>55 = row 10 → 10 steps, not 12</Label>
      </TrapCard>
      <TrapCard x={990} y={140} start={B} head="B  89">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 1020 + i * 69, top: 240, width: 52, height: 52, borderRadius: '50%', background: '#fff', border: `5px solid ${RED}`, opacity: ease(f, B + 8 + i * 4, 8) }} />
            {i < 11 && <div style={{ position: 'absolute', left: 1020 + i * 69 + 52, top: 262, width: 17, height: 8, background: C.ink, borderRadius: 4, opacity: ease(f, B + 12 + i * 4, 8) }} />}
          </div>
        ))}
        <Label x={1020} y={320} center={false} start={L(1, 0.5)} size={48} color={RED} w={820}>12 numbers = 11 moves → row 11 = 89</Label>
      </TrapCard>
      <TrapCard x={50} y={490} start={D} head="D  233">
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <Bar x={80} y={590} n={12} sw={56} sh={64} start={D + 6} nums={false} fs={38} locks={[{ slot: 12, letter: 'S', start: D + 20 }]} redSlot={{ slot: 11, start: D + 40 }} />
        </div>
        <Label x={80} y={690} center={false} start={L(2, 0.55)} size={48} color={RED} w={800}>only slot 12 locked<br />→ 11 free letters = 233</Label>
      </TrapCard>
      <TrapCard x={990} y={490} start={E} head="E  377">
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <Bar x={1020} y={590} n={12} sw={56} sh={64} start={E + 6} nums={false} fs={38} />
        </div>
        <Label x={1020} y={710} center={false} start={L(3, 0.55)} size={48} color={RED} w={820}>no locks → 12 free letters = 377</Label>
      </TrapCard>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Calc x={110} y={170} init="?" />
      <RuleBox x={640} y={170} w={640} start={L(0, 0.3)} stopAt={L(0, 0.3)} />
      <Label x={1340} y={190} center={false} start={L(1, 0.05)} size={52} color={C.ink} w={540}>Same game, same rules</Label>
      <Label x={640} y={670} center={false} start={L(1, 0.1)} size={56} w={1220}>
        How many positive rationals <Mark on={L(1, 0.35)}>LESS than 1</Mark> reach 0 in <Mark on={L(1, 0.6)}>exactly 9 steps</Mark>?
      </Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={60} y={150} center={false} start={0} size={56} w={1100}>
      How many rationals <span style={{ color: PU }}>less than 1</span> take exactly 9 steps?
    </Label>
    <RuleBox x={60} y={330} w={640} start={4} stopAt={4} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const v5 = [2, 3, 5, 8, 13];
  const cs = v5.map((_, i) => L(2, 0.1 + i * 0.1));
  const end = lineEnd(scene, 2);
  return (
    <>
      <Bar x={150} y={220} n={9} sw={170} sh={120} start={0} nums
        locks={[{ slot: 1, letter: 'F', start: L(0, 0.35) }, { slot: 2, letter: 'S', start: L(0, 0.6) }, { slot: 8, letter: 'S', start: L(1, 0.3) }, { slot: 9, letter: 'S', start: L(1, 0.45) }]}
        free={{ from: 3, to: 7, label: '5 free', start: L(1, 0.6), size: 52 }} />
      <Label x={150} y={420} center={false} start={L(0, 0.4)} end={L(1)} size={46} color={PU} w={860}>below 1 → flip first</Label>
      <Label x={1000} y={420} center={false} start={L(0, 0.65)} end={L(1)} size={46} color={GR} w={860}>flips land above 1 → subtract</Label>
      <Win from={L(2)}>
        <Label x={110} y={440} center={false} start={L(2, 0.0)} size={48} color={MUTE}>5 free letters, no two F in a row</Label>
        <CounterRow x={150} y={510} vals={v5} starts={cs} pitch={176} w={160} last={end} lastColor={OK} />
      </Win>
      <Pill x={1160} y={570} start={end} color={OK} size={64}>answer 13</Pill>
      <Chime start={end} />
      <Win from={L(3)}>
        <div style={{ position: 'absolute', left: 150, top: 700, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, opacity: ease(f, L(3, 0.1), 10), whiteSpace: 'nowrap' }}>
          <span style={{ color: MUTE, fontSize: 44 }}>row 9:</span>
          <span>34</span><span style={{ color: MUTE }}>=</span>
          <span style={{ color: AMB }}>21 big</span><span style={{ color: MUTE }}>+</span>
          <span style={{ color: OK }}>13 small</span>
        </div>
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = ['1', '1', '2', '3', '5', '…', '144'];
  return (
    <>
      <Label x={960} y={300} start={L(0, 0.05)} end={L(1)} size={70} weight={900} w={1500}>Forced moves?</Label>
      <Label x={960} y={430} start={L(0, 0.3)} end={L(1)} size={64} weight={800} color={GR} w={1500}>Run it backwards, count the branches</Label>
      <Eq x={960} y={238} center start={L(1, 0.1)} end={L(2)} tex={T`c_n = c_{n-1} + c_{n-2}`} size={100} />
      {f >= L(1, 0.1) && f < L(2) && (
        <div style={{ position: 'absolute', left: 490, top: 225, width: 940, height: 160, border: `6px solid ${OK}`, borderRadius: 26 }} />
      )}
      {vals.map((v, i) => f >= L(1, 0.35 + i * 0.07) && f < L(2) ? (
        <div key={i} style={{ position: 'absolute', left: 260 + i * 200, top: 520, width: 150, height: 120, borderRadius: 24, background: i === 6 ? OK : '#fff', color: i === 6 ? '#fff' : C.ink, border: `4px solid ${i === 6 ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, L(1, 0.35 + i * 0.07), 8) }}>{v}</div>
      ) : null)}
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-undo': Undo,
  'sol1-tree': TreeScene,
  'sol1-why': Why,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): calculator with "?" and its two buttons, plus "? → … → 0" with a 12 badge. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Flip or', <span key="m" style={{ color: PU }}>Minus 1?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Calc x={150} y={0} init="?" scale={0.8} />
      <div style={{ position: 'absolute', left: 0, top: 545, width: 660, height: 110 }}>
        <div style={{ position: 'absolute', left: 10, top: 10, width: 100, height: 100, borderRadius: 26, background: '#fff', border: `6px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900 }}>?</div>
        <div style={{ position: 'absolute', left: 110, top: 52, width: 130, height: 12, background: C.ink, borderRadius: 6 }} />
        <div style={{ position: 'absolute', left: 240, top: 10, width: 180, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900 }}>…</div>
        <div style={{ position: 'absolute', left: 420, top: 52, width: 130, height: 12, background: C.ink, borderRadius: 6 }} />
        <div style={{ position: 'absolute', left: 550, top: 10, width: 100, height: 100, borderRadius: 26, background: '#fff', border: `6px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900 }}>0</div>
        <div style={{ position: 'absolute', left: 280, top: -26, width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>12</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
