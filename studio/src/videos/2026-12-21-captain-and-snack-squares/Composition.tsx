import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-captain-and-snack-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // captain
const OK = C.green; // correct answer
const VIO = C.violet; // snack leader
const RED = C.red; // traps
const INK = C.ink;
const MUTE = C.muted;
const BLU = '#3c83f6'; // kid who is in the club
const AMB = '#f59f0a';

/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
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
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff', dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- kids ----------
type St = 'plain' | 'in' | 'out';
/** Deterministic in/out flicker (never a smooth count). */
const tog = (i: number, f: number, start: number, stop = INF): St => {
  if (f < start) return 'plain';
  const g = Math.min(f, stop);
  return Math.floor((g - start) / (9 + ((i * 5) % 6)) + i) % 2 === 0 ? 'in' : 'out';
};
type BadgeSpec = { k: 'C' | 'S'; path: [number, number][] }; // [frame, kid index] waypoints
const KidsRow: React.FC<{
  x0?: number; dx?: number; y?: number; r?: number; n?: number; start?: number; end?: number;
  state?: (i: number, f: number) => St; badges?: BadgeSpec[]; nums?: number[];
}> = ({ x0 = 260, dx = 150, y = 330, r = 50, n = 10, start = 0, end = INF, state = () => 'plain', badges = [], nums }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const br = r * 0.62;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {Array.from({ length: n }, (_, i) => {
        const s = state(i, f);
        const cx = x0 + dx * i;
        return (
          <g key={i}>
            <circle cx={cx} cy={y} r={r} fill={s === 'in' ? BLU : s === 'out' ? '#fff' : '#eef1fb'} stroke={s === 'in' ? '#2a63c4' : s === 'out' ? '#c3c9d6' : '#9aa3b5'} strokeWidth={r / 12 + 1} strokeDasharray={s === 'out' ? `${r / 4} ${r / 6}` : undefined} />
            <text x={cx} y={y + r * 0.36} textAnchor="middle" fontSize={r * 0.95} fontWeight={900} fill={s === 'in' ? '#fff' : s === 'out' ? '#b5bccb' : INK}>{nums ? nums[i] : i + 1}</text>
          </g>
        );
      })}
      {badges.map((b, bi) => {
        if (f < b.path[0][0]) return null;
        let cur = b.path[0][1];
        let from = cur;
        let t = 1;
        for (let k = 1; k < b.path.length; k++) {
          if (f >= b.path[k][0]) {
            from = b.path[k - 1][1];
            cur = b.path[k][1];
            t = ease(f, b.path[k][0], 14);
          }
        }
        const px = x0 + dx * (from + (cur - from) * t) + (b.k === 'C' ? -r * 0.72 : r * 0.72);
        const py = y - r * 1.15;
        const col = b.k === 'C' ? GRN : VIO;
        const p = Math.min(1.15, pop(f, b.path[0][0]));
        return (
          <g key={bi} transform={`translate(${px} ${py}) scale(${p})`}>
            <circle r={br} fill={col} stroke="#fff" strokeWidth={3} />
            <text y={br * 0.38} textAnchor="middle" fontSize={br * 1.15} fontWeight={900} fill="#fff">{b.k}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- choices ----------
const CH = ['5120', '23040', '25600', '28160', '56320'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; start?: number; greenAt?: number; reds?: [number, number][]; end?: number; gap?: number }> = ({
  x, y, w, size = 54, start = 0, greenAt = INF, reds = [], end = INF, gap = 18,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        const red = reds.some(([k, a]) => k === i && f >= a);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const SUM = T`1^2\dbinom{10}{1}+2^2\dbinom{10}{2}+3^2\dbinom{10}{3}+\cdots+10^2\dbinom{10}{10}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const SumRow: React.FC<{ size: number; m?: number[] }> = ({ size, m = [INF, INF, INF, INF] }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
    {mk(m[0], <Tex tex={T`1^2\dbinom{10}{1}`} size={size} />)}
    <Tex tex="+" size={size} />
    {mk(m[1], <Tex tex={T`2^2\dbinom{10}{2}`} size={size} />)}
    <Tex tex="+" size={size} />
    <Tex tex={T`3^2\dbinom{10}{3}`} size={size} />
    <Tex tex="+" size={size} />
    {mk(m[2], <Tex tex={T`\cdots`} size={size} />)}
    <Tex tex="+" size={size} />
    {mk(m[3], <Tex tex={T`10^2\dbinom{10}{10}`} size={size} />)}
  </div>
);
const QCard: React.FC<{ y?: number; size?: number; m?: number[]; h?: number }> = ({ y = 140, size = 58, m, h = 250 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      <div style={{ fontSize: 42, fontWeight: 700, color: MUTE, marginBottom: 10 }}>Find the value of</div>
      <SumRow size={size} m={m} />
    </div>
  );
};

// ---------- balance ----------
const Balance: React.FC<{ cx?: number; cy?: number; left: string; right: string; angle: (f: number) => number; start?: number; end?: number; rightGreen?: boolean }> = ({ cx = 960, cy = 520, left, right, angle, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const a = (angle(f) * Math.PI) / 180;
  const L = 430;
  const lx = cx - L * Math.cos(a), ly = cy - L * Math.sin(a);
  const rx = cx + L * Math.cos(a), ry = cy + L * Math.sin(a);
  const card = (x: number, y: number, w: number, t: string, col: string, size: number) => (
    <g>
      <line x1={x} y1={y - 118} x2={x - w / 2 + 20} y2={y - 6} stroke="#9aa3b5" strokeWidth={5} />
      <line x1={x} y1={y - 118} x2={x + w / 2 - 20} y2={y - 6} stroke="#9aa3b5" strokeWidth={5} />
      <rect x={x - w / 2} y={y - 6} width={w} height={110} rx={24} fill="#fff" stroke={col} strokeWidth={7} />
      <text x={x} y={y + 70} textAnchor="middle" fontSize={size} fontWeight={900} fill={col}>{t}</text>
    </g>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <polygon points={`${cx},${cy} ${cx - 90},${cy + 230} ${cx + 90},${cy + 230}`} fill="#dfe3ee" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={24} fill={VIO} />
      {card(lx, ly + 120, 360, left, BLU, 52)}
      {card(rx, ry + 120, 360, right, AMB, 64)}
    </svg>
  );
};

// ---------- the table of Solution 1 ----------
const PASC = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
const KS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SQ = KS.map((k) => k * k);
const PR = KS.map((k, i) => SQ[i] * PASC[k]);
const DONE = -100;
const NONE = INF;
const BX = (b: number) => 60 + b * 930;
const RH = 84;
const HH = 86;
const Table: React.FC<{ ty: number; cS: number[]; sS: number[]; pS: number[]; start?: number; end?: number; hl?: Record<number, [number, number]>; showK2?: boolean; pColor?: string }> = ({ ty, cS, sS, pS, start = 0, end = INF, hl = {} }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const cell = (x: number, y: number, w: number, s: number, content: React.ReactNode, color = INK, h = RH) => (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>{content}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {[0, 1].map((b) => {
        const x0 = BX(b);
        return (
          <div key={b}>
            <div style={{ position: 'absolute', left: x0 - 10, top: ty - 6, width: 880, height: HH + RH * 5 + 12, background: '#fff', border: '5px solid #cfd4e2', borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box' }} />
            {cell(x0 + 60, ty, 100, 0, <span style={{ color: MUTE }}>k</span>, MUTE, HH)}
            {cell(x0 + 280, ty, 220, 0, <Tex tex={T`\binom{10}{k}`} size={52} color={GRN} />, GRN, HH)}
            {cell(x0 + 500, ty, 140, 0, <Tex tex={T`k^2`} size={52} color={VIO} />, VIO, HH)}
            {cell(x0 + 740, ty, 220, 0, <span style={{ fontSize: 42, color: MUTE }}>product</span>, MUTE, HH)}
            {[0, 1, 2, 3, 4].map((r) => {
              const i = b * 5 + r;
              const y = ty + HH + r * RH;
              const h = hl[i];
              const on = h !== undefined && f >= h[0] && f < h[1];
              return (
                <div key={r}>
                  {on && <div style={{ position: 'absolute', left: x0, top: y + 4, width: 860, height: RH - 8, borderRadius: 14, background: 'rgba(123,97,255,0.14)', border: '3px solid rgba(123,97,255,0.8)' }} />}
                  {cell(x0 + 60, y, 100, 0, KS[i])}
                  {cell(x0 + 280, y, 220, cS[i], PASC[KS[i]], GRN)}
                  {cell(x0 + 500, y, 140, sS[i], SQ[i], VIO)}
                  {cell(x0 + 740, y, 220, pS[i], PR[i], INK)}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
const PascalRow: React.FC<{ y: number; start: number[]; end?: number; glow?: Record<number, [number, number]>; arcs?: number[]; label?: number }> = ({ y, start, end = INF, glow = {}, arcs = [], label = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const px = (j: number) => 150 + 162 * j;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        {PASC.map((v, j) => {
          const s = start[j];
          const g = glow[j];
          const on = g !== undefined && f >= g[0] && f < g[1];
          return (
            <g key={j} opacity={ease(f, s, 8)}>
              <rect x={px(j) - 62} y={y - 34} width={124} height={68} rx={18} fill={on ? 'rgba(12,194,129,0.18)' : '#fff'} stroke={on ? GRN : '#cfd4e2'} strokeWidth={on ? 6 : 4} />
              <text x={px(j)} y={y + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill={GRN}>{v}</text>
            </g>
          );
        })}
        {arcs.map((a, n) => {
          const j = n;
          const x1 = px(j), x2 = px(10 - j);
          const span = x2 - x1;
          const off = span * 0.05 + 16;
          const p = ease(f, a, 14);
          return (
            <path key={n} d={`M${x1} ${y - 38} Q${(x1 + x2) / 2} ${y - 38 - off} ${x2} ${y - 38}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray={span * 1.1} strokeDashoffset={span * 1.1 * (1 - p)} opacity={p > 0 ? 1 : 0} />
          );
        })}
      </svg>
    </div>
  );
};

// ================= scenes =================
const SumFull: React.FC<{ size: number; tex?: string }> = ({ size }) => <SumRow size={size} />;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const pulse = 1 + 0.05 * Math.sin(Math.max(0, f - L2) / 5);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 6) }}>
        <SumFull size={64} />
      </div>
      <Balance cy={500} left="the sum" right="30,000" angle={(g) => 4 * Math.sin(g / 10)} start={0} />
      <Label x={960} y={290} center start={0} size={130} weight={900} color={VIO}>?</Label>
      <Chip x={960} y={790} center start={L2 + 4} color={VIO} size={52}>
        <span style={{ display: 'inline-block', transform: `scale(${pulse})` }}>Your guess: bigger or smaller?</span>
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 1);
  const m = [wf(scene, 1, 'one²'), wf(scene, 1, '2² times'), wf(scene, 2, 'and so on'), wf(scene, 2, '10² times')];
  return (
    <>
      <QCard y={140} size={60} m={m} h={260} />
      <Chip x={60} y={425} start={6} color={VIO} soft size={46}>AMC 10-style counting</Chip>
      <ChoiceRow x={60} y={540} w={1800} size={64} start={L4} gap={22} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L8 = at(scene, 1), L9 = at(scene, 2);
  const lit = wf(scene, 0, 'pick k kids');
  const glow = f < L8 ? 0 : 0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, (f - L8) / 60));
  const sq = [1, 4, 8];
  return (
    <>
      <div style={{ position: 'absolute', left: 330, top: 125, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, 2, 8) }}>
        <span style={{ background: `rgba(123,97,255,${0.28 * glow})`, borderRadius: 18, padding: '0 14px', boxShadow: glow > 0.05 ? `0 0 ${40 * glow}px rgba(123,97,255,${0.6 * glow})` : 'none' }}>
          <Tex tex="k^2" size={96} color={VIO} />
        </span>
        <Tex tex={T`\dbinom{10}{k}`} size={96} color={GRN} />
        <span style={{ fontSize: 50, fontWeight: 800, color: MUTE, whiteSpace: 'nowrap', opacity: ease(f, 8, 10) }}>= 10 choose k</span>
      </div>
      <KidsRow y={475} start={6} state={(i, g) => (sq.includes(i) && g >= lit ? 'in' : 'plain')} />
      <Label x={960} y={545} center start={lit} size={58} weight={900} color={BLU}>pick k of 10</Label>
      <Label x={200} y={625} start={L9} size={58} weight={900}>k = 1, 2, …, 10</Label>
      <Label x={1010} y={625} start={wf(scene, 2, 'added')} size={58} weight={900} color={MUTE}>add all 10 terms</Label>
      <Svg>
        {Array.from({ length: 10 }, (_, i) => {
          const s = L9 + 10 + i * 9;
          const x = 200 + i * 172;
          return (
            <g key={i} opacity={ease(f, s, 8)}>
              <rect x={x} y={725} width={110} height={90} rx={22} fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth={5} />
              <text x={x + 55} y={788} textAnchor="middle" fontSize={54} fontWeight={900} fill={VIO}>{i + 1}</text>
              {i < 9 && <text x={x + 141} y={785} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>+</text>}
            </g>
          );
        })}
      </Svg>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} size={56} h={240} />
    <ChoiceRow x={60} y={560} w={1290} size={48} gap={12} />
    <Countdown scene={scene} seconds={5} x={1590} y={630} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Row1: SceneComponent = ({ scene }) => {
  const L12 = at(scene, 1);
  const p13 = [' 10,', '45,', '120,', '210,', '252'].map((p) => wf(scene, 2, p));
  const p14 = ['210,', '120,', '45,', ' 10,', 'and one'].map((p) => wf(scene, 3, p));
  const cS = KS.map((_, i) => (i < 5 ? p13[i] : p14[i - 5]));
  const chipStart = PASC.map((_, j) => L12 + 10 + j * 9);
  const glow: Record<number, [number, number]> = {};
  KS.forEach((k, i) => { glow[k] = [cS[i], cS[i] + 36]; });
  const L15 = wf(scene, 4, 'mirror');
  const arcs = [0, 1, 2, 3, 4].map((n) => L15 + n * 14);
  return (
    <>
      <Table ty={248} cS={cS} sS={KS.map(() => NONE)} pS={KS.map(() => NONE)} start={4} />
      <PascalRow y={190} start={chipStart} glow={glow} arcs={arcs} />
      <Label x={960} y={785} center start={wf(scene, 4, 'because')} size={50} weight={900} color={VIO}>pick k = leave 10 − k out</Label>
    </>
  );
};

const Mult: SceneComponent = ({ scene }) => {
  const L16 = at(scene, 0);
  const sS = KS.map((_, i) => L16 + 22 + i * 7);
  const pS = [
    wf(scene, 1, 'is 10'), wf(scene, 1, '180'), wf(scene, 2, '1080'), wf(scene, 3, '3360'), wf(scene, 4, '6300'),
    wf(scene, 5, '7560'), wf(scene, 5, '5880'), wf(scene, 6, '2880'), wf(scene, 6, '810,'), wf(scene, 6, '100.'),
  ];
  const wk: [string, number, number][] = [
    [T`1\times10=10`, pS[0] - 6, wf(scene, 1, '4 times', -4)],
    [T`4\times45=180`, wf(scene, 1, '4 times', -4), at(scene, 2, 0) - 2],
    [T`9\times120=1080`, at(scene, 2, 0) + 2, at(scene, 3, 0) - 2],
    [T`16\times210=3360`, at(scene, 3, 0) + 2, at(scene, 4, 0) - 2],
    [T`25\times252=6300`, at(scene, 4, 0) + 2, at(scene, 5, 0) - 2],
  ];
  const hl: Record<number, [number, number]> = { 0: [wk[0][1], wk[0][2]], 1: [wk[1][1], wk[1][2]], 2: [wk[2][1], wk[2][2]], 3: [wk[3][1], wk[3][2]], 4: [wk[4][1], wk[4][2]] };
  return (
    <>
      <Table ty={248} cS={KS.map(() => DONE)} sS={sS} pS={pS} start={-100} hl={hl} />
      <PascalRow y={190} start={PASC.map(() => DONE)} />
      {wk.map(([tx, a, b], i) => <EqRow key={i} x={960} y={778} size={58} center end={b} parts={[[tx, a]]} lastColor={VIO} />)}
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L24 = at(scene, 1), L25 = at(scene, 2), L26 = at(scene, 3), L27 = at(scene, 4);
  const endD = lineEnd(scene, 2);
  const rect = (b: number, a: number, e: number) => (
    <div style={{ position: 'absolute', left: BX(b) + 620, top: 215 + HH, width: 240, height: RH * 5 + 4, borderRadius: 20, border: `7px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', boxSizing: 'border-box', opacity: ease(f, a, 8) * (1 - ease(f, e - 7, 7)) }} />
  );
  const off = L26 - 4;
  return (
    <>
      <ChoiceRow x={60} y={120} w={1800} size={46} start={-100} greenAt={endD} gap={16} />
      <Table ty={215} cS={KS.map(() => DONE)} sS={KS.map(() => DONE)} pS={KS.map(() => DONE)} start={-100} end={off} />
      {f >= 0 && f < off && rect(0, 4, L24)}
      {f >= L24 && f < off && rect(1, L24, L25)}
      <EqRow x={960} y={752} size={58} center end={L24} parts={[[T`10+180+1080+3360+6300=10930`, 6]]} lastColor={GRN} />
      <EqRow x={960} y={752} size={58} center start={L24} end={L25} parts={[[T`7560+5880+2880+810+100=17230`, L24 + 6]]} lastColor={GRN} />
      <EqRow x={960} y={752} size={66} center end={off} lastColor={OK} beat={endD} parts={[[T`10930+17230`, L25 + 4], [T`=28160`, wf(scene, 2, '28160')]]} />
      <Confetti x={960} y={752} start={endD} seed={5} />
      <Chime start={endD} />
      <Balance cy={470} left="28,160" right="30,000" angle={(g) => 12 * ease(g, L26 + 26, 26)} start={L26 + 2} end={L27 - 2} />
      <EqRow x={960} y={215} size={90} center start={L26} end={L27 - 2} lastColor={INK} parts={[[T`28{,}160<30{,}000`, L26 + 34]]} />
      <Win from={L27}>
        <div style={{ position: 'absolute', left: 120, top: 250, width: 1680, display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center' }}>
          {PR.map((v, i) => (
            <div key={i} style={{ padding: '4px 26px', borderRadius: 18, background: '#e9ecf4', color: '#9aa3b5', fontSize: 52, fontWeight: 900, opacity: ease(f, L27 + 4 + i * 4, 8) }}>{v}</div>
          ))}
        </div>
      </Win>
      <Chip x={960} y={470} center start={L27 + 30} color={AMB} size={84}>10 big multiplications</Chip>
      <Chip x={960} y={630} center start={wf(scene, 4, 'smarter')} color={GRN} size={84}>smarter way →</Chip>
    </>
  );
};

// ---------- solution 2 ----------
const brace = (x1: number, x2: number, y: number) => {
  const m = (x1 + x2) / 2;
  return `M${x1} ${y} Q${x1} ${y + 24} ${x1 + 18} ${y + 24} L${m - 18} ${y + 24} Q${m} ${y + 24} ${m} ${y + 48} Q${m} ${y + 24} ${m + 18} ${y + 24} L${x2 - 18} ${y + 24} Q${x2} ${y + 24} ${x2} ${y}`;
};
const MEM = [1, 3, 4, 6]; // kids 2, 4, 5, 7 in the sample club (k = 4)
const Story: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L29 = at(scene, 1), L30 = at(scene, 2), L31 = at(scene, 3), L32 = at(scene, 4), L33 = at(scene, 5);
  const form = wf(scene, 0, 'form a club');
  const tC = wf(scene, 1, 'captain'), tS = wf(scene, 1, 'snack leader'), tB = wf(scene, 1, 'One kid may');
  const cyc = (a: number, m: number) => f >= a + m * 11 && f < a + m * 11 + 14;
  const diag = wf(scene, 3, 'ways to fill');
  return (
    <>
      <Win to={L31 - 4}>
        <KidsRow y={330} start={4} state={(i, g) => (MEM.includes(i) && g >= form ? 'in' : 'plain')} />
        <Label x={540} y={440} start={form + 6} size={46} weight={900} color={BLU}>a club of k = 4 kids</Label>
        <Card x={540} y={500} w={840} h={240} start={form + 6} color={BLU} dashed fill="rgba(60,131,246,0.06)" />
        <KidsRow x0={660} dx={200} y={640} r={50} n={4} nums={[2, 4, 5, 7]} start={form + 12} state={() => 'in'}
          badges={[{ k: 'C', path: [[tC, 1], [tB, 2]] }, { k: 'S', path: [[tS, 3], [tB, 2]] }]} />
        <Svg>
          {[0, 1, 2, 3].map((m) => (
            <g key={m}>
              {cyc(wf(scene, 2, 'captain'), m) && <circle cx={660 + 200 * m} cy={640} r={66} fill="none" stroke={GRN} strokeWidth={9} />}
              {cyc(wf(scene, 2, 'snack leader'), m) && <circle cx={660 + 200 * m} cy={640} r={66} fill="none" stroke={VIO} strokeWidth={9} />}
            </g>
          ))}
        </Svg>
        <Chip x={160} y={768} start={wf(scene, 2, 'k choices for captain')} color={GRN} size={48}>captain: 4 choices</Chip>
        <Chip x={780} y={768} start={wf(scene, 2, 'snack leader')} color={VIO} size={48}>snack leader: 4 choices</Chip>
      </Win>
      <Win from={L31} to={L32 - 4}>
        <Label x={470} y={130} start={L31} size={46} weight={900} color={GRN}>captain →</Label>
        <Label x={60} y={225} start={L31} size={46} weight={900} color={VIO}>snack leader ↓</Label>
        {[0, 1, 2, 3].map((c) => (
          <div key={c}>
            <Label x={470 + 190 * c + 95} y={180} center start={L31} size={56} weight={900} color={GRN}>{MEM.map((m) => m + 1)[c]}</Label>
            <Label x={400} y={290 + 92 * c} center start={L31} size={56} weight={900} color={VIO}>{MEM.map((m) => m + 1)[c]}</Label>
          </div>
        ))}
        {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => {
          const s = L31 + 6 + (r * 4 + c) * 4;
          const same = r === c;
          const hi = same && f >= diag;
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: 470 + 190 * c + 4, top: 275 + 92 * r + 4, width: 182, height: 84, boxSizing: 'border-box', borderRadius: 16, background: hi ? 'rgba(245,159,10,0.22)' : '#fff', border: `4px solid ${hi ? AMB : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, opacity: ease(f, s, 8) }}>
              <span style={{ color: GRN }}>{MEM.map((m) => m + 1)[c]}</span>
              <span style={{ color: MUTE }}>,&nbsp;</span>
              <span style={{ color: VIO }}>{MEM.map((m) => m + 1)[r]}</span>
            </div>
          );
        }))}
        <Chip x={1290} y={560} start={diag + 4} color={AMB} soft size={48}>diagonal = same kid</Chip>
        <EqRow x={1290} y={330} size={96} start={wf(scene, 3, 'k times k')} parts={[[T`k\times k=k^2`, wf(scene, 3, 'k times k')]]} lastColor={VIO} />
      </Win>
      <Win from={L32} to={L33 - 4}>
        <div style={{ position: 'absolute', left: 760, top: 235, transform: 'translateX(-50%)', opacity: ease(f, L32, 10) }}><Tex tex="k^2" size={110} color={VIO} /></div>
        <div style={{ position: 'absolute', left: 1020, top: 150, transform: 'translateX(-50%)', opacity: ease(f, L32, 10) }}><Tex tex={T`\dbinom{10}{k}`} size={110} color={GRN} /></div>
        <Svg>
          <path d={brace(690, 830, 440)} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 4, 'each term'), 10)} />
          <path d={brace(880, 1160, 440)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 4, 'clubs'), 10)} />
        </Svg>
        <Label x={1330} y={520} center start={wf(scene, 4, 'clubs')} size={54} weight={900} color={GRN}>clubs of size k</Label>
        <Label x={600} y={520} center start={wf(scene, 4, 'each term')} size={54} weight={900} color={VIO}>ways to fill the jobs</Label>
      </Win>
      <Win from={L33}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', opacity: ease(f, L33, 10) }}><SumRow size={58} /></div>
        <Svg>
          <path d={brace(200, 1720, 420)} fill="none" stroke={BLU} strokeWidth={10} strokeLinecap="round" opacity={ease(f, wf(scene, 5, 'every club'), 12)} />
        </Svg>
        <Label x={960} y={500} center start={wf(scene, 5, 'every club')} size={64} weight={900} color={BLU}>every club + its 2 jobs</Label>
      </Win>
    </>
  );
};

const stackRows = (n: number, x: number, y: number, w: number, rowH: number, gap: number, start: number, step: number, color = '#cfd4e2') => (
  <Svg>
    {Array.from({ length: n }, (_, i) => (
      <TRow key={i} x={x} y={y + i * (rowH + gap)} w={w} h={rowH} s={start + i * step} color={color} />
    ))}
  </Svg>
);
const TRow: React.FC<{ x: number; y: number; w: number; h: number; s: number; color: string }> = ({ x, y, w, h, s, color }) => {
  const f = useCurrentFrame();
  return <rect x={x} y={y} width={w} height={h} rx={Math.min(8, h / 2)} fill="#fff" stroke={color} strokeWidth={Math.min(3, h / 2)} opacity={ease(f, s, 6)} />;
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [S34, S35, S36, S37, S38, S39, S40, S41, S42, S43] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  const endSum = lineEnd(scene, 7);
  const R1 = 270, R2 = 570;
  const t36 = wf(scene, 2, 'other');
  const t39 = wf(scene, 5, 'only');
  const ringAt = (a: number, b: number) => {
    if (f < a || f >= b) return null;
    const i = f >= b - 10 ? 4 : Math.floor((f - a) / 5) % 10;
    return <circle cx={260 + 150 * i} cy={R1} r={66} fill="none" stroke={AMB} strokeWidth={9} />;
  };
  return (
    <>
      <Win to={S35 - 4}>
        <Chip x={250} y={330} start={6} color={MUTE} soft size={56}>club first, then jobs</Chip>
        <Label x={900} y={335} center start={wf(scene, 0, 'first the jobs')} size={80} weight={900} color={GRN}>→</Label>
        <Chip x={980} y={330} start={wf(scene, 0, 'first the jobs')} color={GRN} size={56}>jobs first, then club</Chip>
      </Win>
      <Win from={S35} to={S42 - 2}>
        <Label x={60} y={128} start={S35} size={50} weight={900}>Case 1: one kid does both jobs</Label>
        <KidsRow y={R1} start={S35} state={(i, g) => (i === 4 && g >= S35 + 40 ? 'in' : g >= t36 ? (i === 4 ? 'in' : tog(i, g, t36)) : 'plain')}
          badges={[{ k: 'C', path: [[S35 + 40, 4]] }, { k: 'S', path: [[S35 + 40, 4]] }]} />
        <Svg>{ringAt(S35 + 6, S35 + 40)}</Svg>
        <Chip x={60} y={336} start={S35 + 44} color={INK} soft size={48}>10 choices</Chip>
        <Label x={400} y={340} start={t36} size={46} weight={800} color={MUTE}>9 others: in or out</Label>
        <EqRow x={810} y={330} size={58} start={wf(scene, 2, "That's")} parts={[[T`2^9=512`, wf(scene, 2, "That's")]]} lastColor={GRN} />
        <EqRow x={1220} y={330} size={58} parts={[[T`10\times512=5120`, S37 + 4]]} lastColor={GRN} />

        <Label x={60} y={428} start={S38} size={50} weight={900}>Case 2: two different kids</Label>
        <KidsRow y={R2} start={S38} state={(i, g) => (i === 1 || i === 6 ? (g >= S38 + 30 ? 'in' : 'plain') : g >= t39 ? tog(i, g, t39) : 'plain')}
          badges={[{ k: 'C', path: [[S38 + 30, 1]] }, { k: 'S', path: [[S38 + 50, 6]] }]} />
        <EqRow x={60} y={640} size={58} parts={[[T`10\times9=90`, wf(scene, 4, '90')]]} lastColor={GRN} />
        <Label x={440} y={648} start={t39} size={46} weight={800} color={MUTE}>8 others: in or out</Label>
        <EqRow x={860} y={640} size={58} parts={[[T`2^8=256`, wf(scene, 5, '256')]]} lastColor={GRN} />
        <EqRow x={1240} y={640} size={58} parts={[[T`90\times256=23040`, S40 + 4]]} lastColor={GRN} />
        <Label x={960} y={432} start={t39 + 20} size={44} weight={800} color={BLU}>the 2 job kids stay in</Label>

        <EqRow x={960} y={760} size={72} center beat={endSum} lastColor={OK} parts={[[T`5120+23040`, S41 + 4], [T`=28160`, wf(scene, 7, '28160')]]} />
        <Confetti x={960} y={760} start={endSum} seed={7} />
        <Chime start={endSum} />
      </Win>
      <Win from={S42} to={S43 - 2}>
        {stackRows(10, 560, 190, 560, 46, 8, S42 + 4, 5)}
        <Label x={840} y={740} center start={S42 + 10} size={56} weight={900} color={MUTE}>the table: 10 rows</Label>
      </Win>
      <Win from={S43}>
        {stackRows(50, 220, 190, 300, 6, 2, S43 + 4, 1)}
        {stackRows(50, 560, 190, 300, 6, 2, S43 + 4, 1)}
        <Label x={540} y={620} center start={S43 + 10} size={60} weight={900} color={RED}>100 kids: 100 rows</Label>
        <Label x={1130} y={250} start={wf(scene, 9, 'story')} size={60} weight={900}>the story: still</Label>
        <Chip x={1130} y={360} start={wf(scene, 9, '2 cases')} color={GRN} size={60}>Case 1</Chip>
        <Chip x={1460} y={360} start={wf(scene, 9, '2 cases') + 10} color={VIO} size={60}>Case 2</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; done?: boolean; children?: React.ReactNode }> = ({ x, y, start, letter, value, done, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={880} h={290} start={start} color={RED} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 10, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, start, 8) }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 999, width: 62, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>{letter}</span>
        <span style={{ fontSize: 60, fontWeight: 900 }}>{value}</span>
        {done && <span style={{ fontSize: 44, fontWeight: 900, color: RED }}>✗</span>}
      </div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const X1 = 60, X2 = 980, Y1 = 125, Y2 = 430;
  const end = lineEnd(scene, 5);
  const fin = L[5] + 100;
  const mx = X1 + 70;
  return (
    <>
      <TrapCard x={X1} y={Y1} start={L[0]} letter="A" value="5120">
        <EqRow x={X1 + 30} y={Y1 + 85} size={56} parts={[[T`10\times512`, wf(scene, 0, 'only case one')]]} />
        <Label x={X1 + 30} y={Y1 + 175} start={wf(scene, 0, 'only case one')} size={44} weight={800} color={RED}>case 1 only</Label>
        <Chip x={X1 + 420} y={Y1 + 190} start={wf(scene, 0, 'Case 2 got')} color={RED} soft size={40}>✗ case 2 missing</Chip>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={L[1]} letter="B" value="23040">
        <EqRow x={X2 + 30} y={Y1 + 85} size={56} parts={[[T`90\times256`, wf(scene, 1, 'only case')]]} />
        <Label x={X2 + 30} y={Y1 + 175} start={wf(scene, 1, 'only case')} size={44} weight={800} color={RED}>case 2 only</Label>
        <Chip x={X2 + 380} y={Y1 + 190} start={wf(scene, 1, 'forgets')} color={RED} soft size={40}>✗ one kid, both jobs</Chip>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={L[2]} letter="C" value="25600">
        <EqRow x={X1 + 30} y={Y2 + 80} size={56} parts={[[T`100\times256`, wf(scene, 2, '100 job')]]} />
        <Label x={X1 + 30} y={Y2 + 150} start={wf(scene, 2, '100 job')} end={L[3] - 4} size={48} weight={800} color={RED}>10 × 10 job pairs</Label>
        <KidsRow x0={X1 + 70} dx={84} y={Y2 + 250} r={30} start={L[3]} end={L[4] - 4} state={(i, g) => (i === 8 ? 'in' : tog(i, g, L[3] + 30))}
          badges={[{ k: 'C', path: [[L[3] + 4, 8]] }, { k: 'S', path: [[L[3] + 4, 8]] }]} />
        <Label x={X1 + 30} y={Y2 + 146} start={L[3]} end={L[4] - 4} size={48} weight={800} color={RED}>1 kid, both jobs: 9 left</Label>
        <EqRow x={X1 + 440} y={Y2 + 4} size={56} start={wf(scene, 3, '9 kids')} parts={[[T`2^9\ \text{not}\ 2^8`, wf(scene, 3, '9 kids')]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={L[4]} letter="E" value="56320">
        <Label x={X2 + 30} y={Y2 + 84} start={wf(scene, 4, 'one extra')} size={48} weight={800} color={RED}>one extra in-or-out kid per case</Label>
        <EqRow x={X2 + 30} y={Y2 + 140} size={52} parts={[[T`2^9\ \text{not}\ 2^8,\quad 2^{10}\ \text{not}\ 2^9`, wf(scene, 4, 'one extra') + 12]]} lastColor={RED} />
        <EqRow x={X2 + 30} y={Y2 + 202} size={52} parts={[[T`90\times512+10\times1024`, L[5] + 4], [T`=56320`, L[5] + 40]]} lastColor={RED} />
      </TrapCard>
      <ChoiceRow x={60} y={768} w={1800} size={48} start={fin} greenAt={fin + 14} reds={[[0, fin], [1, fin], [2, fin], [4, fin]]} gap={16} />
      {void end}{void mx}
    </>
  );
};

// ---------- variant ----------
const V6 = T`1^2\dbinom{6}{1}+2^2\dbinom{6}{2}+\cdots+6^2\dbinom{6}{6}`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Card x={60} y={240} w={1800} h={190} start={4} color="#cfd4e2" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', opacity: ease(f, 8, 10) }}><Tex tex={V6} size={72} /></div>
      <KidsRow x0={585} y={620} start={wf(scene, 0, '6 kids')} n={6} />
      <Label x={960} y={700} center start={wf(scene, 0, '6 kids') + 8} size={50} weight={800} color={MUTE}>6 kids</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Card x={60} y={240} w={1260} h={190} start={4} color="#cfd4e2" />
    <div style={{ position: 'absolute', left: 60, width: 1260, top: 276, display: 'flex', justifyContent: 'center' }}><Tex tex={V6} size={54} /></div>
    <KidsRow x0={160} dx={120} y={620} r={42} n={6} start={0} />
    <Countdown scene={scene} seconds={5} x={1590} y={630} tick={TICK} />
  </>
);
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const endTot = lineEnd(scene, 2);
  const t1 = wf(scene, 0, 'times');
  const t2 = wf(scene, 1, 'times 2⁴');
  const cols = [0, 1, 2, 3, 4, 5];
  const pw = [' 6,', ' 60,', ' 180,', ' 240,', ' 150,', 'and 36'].map((p) => wf(scene, 3, p, 6));
  const Ccol = [6, 15, 20, 15, 6, 1];
  const prod = [6, 60, 180, 240, 150, 36];
  const cx = (c: number) => 650 + 190 * c;
  return (
    <>
      <Win to={L[3] - 4}>
        <Label x={60} y={132} start={4} size={50} weight={900}>One kid, both jobs</Label>
        <KidsRow x0={260} y={300} r={50} n={6} start={4} state={(i, g) => (i === 2 ? (g >= L[0] + 24 ? 'in' : 'plain') : g >= t1 ? tog(i, g, t1) : 'plain')}
          badges={[{ k: 'C', path: [[L[0] + 24, 2]] }, { k: 'S', path: [[L[0] + 24, 2]] }]} />
        <EqRow x={1180} y={262} size={60} parts={[[T`6\times2^5`, wf(scene, 0, '6 choices')], [T`=192`, wf(scene, 0, "That's")]]} lastColor={GRN} />
        <Label x={60} y={392} start={L[1]} size={50} weight={900}>Two different kids</Label>
        <KidsRow x0={260} y={560} r={50} n={6} start={L[1]} state={(i, g) => (i === 1 || i === 4 ? (g >= L[1] + 26 ? 'in' : 'plain') : g >= t2 ? tog(i, g, t2) : 'plain')}
          badges={[{ k: 'C', path: [[L[1] + 26, 1]] }, { k: 'S', path: [[L[1] + 40, 4]] }]} />
        <EqRow x={1180} y={522} size={60} parts={[[T`6\times5\times2^4`, wf(scene, 1, '6 × 5')], [T`=480`, wf(scene, 1, "That's")]]} lastColor={GRN} />
        <EqRow x={960} y={712} size={84} center beat={endTot} lastColor={OK} parts={[[T`192+480`, L[2] + 2], [T`=672`, wf(scene, 2, '672')]]} />
        <Confetti x={960} y={712} start={endTot} seed={11} />
        <Chime start={endTot} />
      </Win>
      <Win from={L[3]}>
        <Label x={60} y={175} start={L[3]} size={52} weight={900} color={MUTE}>k</Label>
        <div style={{ position: 'absolute', left: 60, top: 250, opacity: ease(f, L[3], 8) }}><Tex tex={T`\binom{6}{k}`} size={56} color={GRN} /></div>
        <div style={{ position: 'absolute', left: 60, top: 385, opacity: ease(f, L[3], 8) }}><Tex tex="k^2" size={60} color={VIO} /></div>
        <Label x={60} y={505} start={L[3]} size={50} weight={900} color={MUTE}>product</Label>
        {cols.map((c) => (
          <div key={c}>
            <Label x={cx(c)} y={175} center start={L[3] + c * 3} size={56} weight={900} color={MUTE}>{c + 1}</Label>
            <Label x={cx(c)} y={285} center start={L[3] + 6 + c * 3} size={56} weight={900} color={GRN}>{Ccol[c]}</Label>
            <Label x={cx(c)} y={395} center start={L[3] + 10 + c * 3} size={56} weight={900} color={VIO}>{(c + 1) * (c + 1)}</Label>
            <Label x={cx(c)} y={505} center start={pw[c]} size={60} weight={900} color={INK}>{prod[c]}</Label>
          </div>
        ))}
        <EqRow x={960} y={650} size={74} center start={L[4]} lastColor={OK} parts={[[T`6+60+180+240+150+36=672`, wf(scene, 4, 'add')]]} />
        <Label x={1700} y={640} start={wf(scene, 4, '672')} size={110} weight={900} color={OK}>✓</Label>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={60} y={170} w={1800} h={170} start={6} color={VIO} />
      <Label x={110} y={215} start={6} end={L3 + 40} size={50} weight={900} color={VIO}>1</Label>
      <Label x={190} y={215} start={wf(scene, 0, 'k²')} end={L3 + 40} size={64} w={1620} weight={900}>k² = 2 jobs (one kid may do both)</Label>
      <Card x={60} y={400} w={1800} h={170} start={L2 + 2} color={GRN} />
      <Label x={110} y={445} start={L2 + 8} end={L3 + 40} size={50} weight={900} color={GRN}>2</Label>
      <Label x={190} y={445} start={L2 + 8} end={L3 + 40} size={64} w={1620} weight={900}>Jobs first, then every other kid: in or out</Label>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-row': Row1,
  'sol1-mult': Mult,
  'sol1-add': Add,
  'sol2-story': Story,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the big sum, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="t"><span style={{ color: RED }}>30,000</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
      <Tex tex={T`1^2\binom{10}{1}+`} size={76} />
      <Tex tex={T`2^2\binom{10}{2}+`} size={76} />
      <Tex tex={T`3^2\binom{10}{3}+`} size={76} />
      <Tex tex={T`\cdots+`} size={76} />
      <Tex tex={T`10^2\binom{10}{10}`} size={76} />
    </div>
  </ThumbFrame>
);

export type { Scene };
