import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-hands-55-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN = '#0cc281'; // minute hand
const HRC = '#7b61ff'; // hour hand
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';

const M1 = 310 / 11; // first 55 deg moment (minutes after 7:00)
const M2 = 530 / 11; // second moment
const MEET = 420 / 11; // hands together

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, t] of raw) for (const p of toks(w)) out.push([p, t]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = word index inside the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const FR = T`5\dfrac{1}{2}`;
const HALF = T`\dfrac{1}{2}`;
const F2 = T`\dfrac{2}{11}`;

// ---------- clock ----------
const rad = (a: number) => (a * Math.PI) / 180;
const P = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
type Wedge = { start: number; sweep: number; color?: string; stroke?: string; label?: string; op?: number };
const wedgePath = (cx: number, cy: number, r: number, start: number, sweep: number) => {
  const s = Math.min(sweep, 359.9);
  const [x0, y0] = P(cx, cy, r, start);
  const [x1, y1] = P(cx, cy, r, start + s);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${s > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};
type Arrow = { a0: number; a1: number; p: number };
const ClockFace: React.FC<{ cx: number; cy: number; r: number; h: number; m: number; nums?: boolean; wedges?: Wedge[]; pulse?: 'min' | 'hr' | null; rings?: [number, string][]; arrow?: Arrow; op?: number }> = ({
  cx, cy, r, h, m, nums = true, wedges = [], pulse = null, rings = [], arrow, op = 1,
}) => {
  const aM = 6 * m;
  const aH = 30 * h + 0.5 * m;
  const k = r / 300;
  const [mx, my] = P(cx, cy, 0.86 * r, aM);
  const [hx, hy] = P(cx, cy, 0.54 * r, aH);
  const [mtx, mty] = P(cx, cy, -0.12 * r, aM);
  const ringR = Math.max(30, r * 0.125);
  let arrowEl: React.ReactNode = null;
  if (arrow && arrow.p > 0.01) {
    const ar = 0.64 * r;
    const aEnd = arrow.a0 + (arrow.a1 - arrow.a0) * arrow.p;
    const [x0, y0] = P(cx, cy, ar, arrow.a0);
    const [x1, y1] = P(cx, cy, ar, aEnd);
    const dx = Math.cos(rad(aEnd));
    const dy = Math.sin(rad(aEnd));
    const hl = 36 * Math.max(0.7, k);
    const hw = 20 * Math.max(0.7, k);
    arrowEl = (
      <g>
        <path d={`M ${x0} ${y0} A ${ar} ${ar} 0 ${aEnd - arrow.a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} stroke={MIN} strokeWidth={10 * Math.max(0.7, k)} fill="none" strokeLinecap="round" />
        <polygon points={`${x1 + dx * hl},${y1 + dy * hl} ${x1 - dy * hw},${y1 + dx * hw} ${x1 + dy * hw},${y1 - dx * hw}`} fill={MIN} />
      </g>
    );
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8 * Math.max(0.6, k)} />
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        const [x0, y0] = P(cx, cy, r * (big ? 0.89 : 0.94), i * 6);
        const [x1, y1] = P(cx, cy, r * 0.985, i * 6);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={big ? C.ink : MET} strokeWidth={(big ? 6 : 3) * Math.max(0.6, k)} strokeLinecap="round" />;
      })}
      {wedges.map((w, i) => (w.sweep > 0.3 ? (
        <path key={i} d={wedgePath(cx, cy, r * 0.97, w.start, w.sweep)} fill={w.color ?? VT} stroke={w.stroke ?? HRC} strokeWidth={3} opacity={w.op ?? 1} strokeLinejoin="round" />
      ) : null))}
      {rings.map(([n, col], i) => {
        const [x, y] = P(cx, cy, 0.76 * r, 30 * n);
        return <circle key={i} cx={x} cy={y} r={ringR} fill="none" stroke={col} strokeWidth={7} />;
      })}
      {nums && Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const [x, y] = P(cx, cy, 0.76 * r, 30 * n);
        return <text key={n} x={x} y={y} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>;
      })}
      {!nums && Array.from({ length: 12 }, (_, i) => {
        const [x, y] = P(cx, cy, 0.74 * r, 30 * (i + 1));
        return <circle key={i} cx={x} cy={y} r={Math.max(4, r * 0.03)} fill={C.ink} />;
      })}
      {arrowEl}
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={HRC} strokeWidth={18 * Math.max(0.6, k) * (pulse === 'hr' ? 1.5 : 1)} strokeLinecap="round" opacity={pulse === 'hr' ? 0.55 : 1} />
      {pulse === 'hr' && <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={HRC} strokeWidth={18 * Math.max(0.6, k)} strokeLinecap="round" />}
      <line x1={mtx} y1={mty} x2={mx} y2={my} stroke={MIN} strokeWidth={10 * Math.max(0.6, k) * (pulse === 'min' ? 1.5 : 1)} strokeLinecap="round" opacity={pulse === 'min' ? 0.55 : 1} />
      {pulse === 'min' && <line x1={mtx} y1={mty} x2={mx} y2={my} stroke={MIN} strokeWidth={10 * Math.max(0.6, k)} strokeLinecap="round" />}
      <circle cx={cx} cy={cy} r={Math.max(8, 14 * k)} fill={C.ink} />
      {wedges.map((w, i) => {
        if (!w.label || w.sweep <= 0.3) return null;
        const [x, y] = P(cx, cy, r + 66, w.start + Math.min(w.sweep, 359) / 2);
        return <text key={i} x={x} y={y} fontSize={56} fontWeight={900} fill={w.stroke ?? HRC} textAnchor="middle" dominantBaseline="central" opacity={w.op ?? 1}>{w.label}</text>;
      })}
    </svg>
  );
};

// gap wedge: clockwise from the minute hand to the hour hand
const gapWedge = (h: number, m: number, label?: string, op = 1): Wedge => ({ start: 6 * m, sweep: (((30 * h + 0.5 * m - 6 * m) % 360) + 360) % 360, label, op });
// ahead wedge: clockwise from the hour hand to the minute hand
const aheadWedge = (h: number, m: number, label?: string, op = 1): Wedge => ({ start: 30 * h + 0.5 * m, sweep: (((6 * m - 30 * h - 0.5 * m) % 360) + 360) % 360, label, op });

// ---------- building blocks ----------
type RP = { t: string | React.ReactNode; s: number; strike?: number; color?: string; slash?: boolean };
/** A row of parts on one baseline; each part fades in at its own frame (shown == said). Strings are KaTeX. */
const R: React.FC<{ x: number; y: number; parts: RP[]; size?: number; gap?: number; end?: number; center?: boolean; color?: string; strike?: number }> = ({
  x, y, parts, size = 60, gap = 12, end = INF, center = false, color = C.ink, strike,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p.s));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const sp = p.strike !== undefined && f >= p.strike ? ease(f, p.strike, 10) : 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, p.s, 8) * (1 - 0.55 * sp), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: p.color ?? color }}>
            {typeof p.t === 'string' ? <Tex tex={p.t} size={size} color={p.color ?? color} /> : p.t}
            {sp > 0 && (p.slash
              ? <span style={{ position: 'absolute', left: '50%', top: '50%', width: 150 * sp, height: 9, borderRadius: 5, background: RED, transform: 'translate(-50%, -50%) rotate(-55deg)' }} />
              : <span style={{ position: 'absolute', left: -4, top: '50%', width: `calc(${sp * 100}% + 8px)`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />)}
          </span>
        );
      })}
      {strike !== undefined && f >= strike && <span style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${ease(f, strike, 12) * 100}% + 12px)`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "minute hand gains 5½° each minute", pinned top-right (below the level badge). */
const GainPill: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', right: 60, top: 128, transform: `scale(${p})`, transformOrigin: '100% 50%', opacity: ease(f, start, 6), background: MIN, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      minute hand gains 5½° each minute
    </div>
  );
};

// ---------- race strip: the minute hand's position relative to the hour hand ----------
const Race: React.FC<{ cx: number; y: number; half: number; V: number; start: number; end?: number; runner?: number; ghost?: number; lit?: [number, number]; lo?: number; mid?: number; hi?: number; desc?: [string, string, string]; runnerAt?: number }> = ({
  cx, y, half, V, start, end = INF, runner, ghost, lit, lo = INF, mid = INF, hi = INF, desc, runnerAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => cx + (v / V) * half;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={cx - half} y1={y} x2={cx + half} y2={y} stroke={MET} strokeWidth={10} strokeLinecap="round" />
      {lit && <line x1={px(lit[0])} y1={y} x2={px(lit[1])} y2={y} stroke={MIN} strokeWidth={14} strokeLinecap="round" />}
      {[-V, 0, V].map((v, i) => <line key={i} x1={px(v)} y1={y - 22} x2={px(v)} y2={y + 22} stroke={MET} strokeWidth={8} strokeLinecap="round" />)}
      {ghost !== undefined && <circle cx={px(ghost)} cy={y} r={32} fill={GT} stroke={MIN} strokeWidth={6} strokeDasharray="10 8" />}
      {runner !== undefined && f >= runnerAt && <circle cx={px(runner)} cy={y} r={32} fill={MIN} stroke="#fff" strokeWidth={5} />}
      {[[-V, lo, `−${V}°`], [0, mid, '0°'], [V, hi, `+${V}°`]].map(([v, s, t], i) => (
        <text key={i} x={px(v as number)} y={y + 78} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" opacity={ease(f, s as number, 8)}>{t as string}</text>
      ))}
      {desc && desc.map((t, i) => (
        <text key={i} x={px([-V, 0, V][i])} y={y - 50} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle" opacity={ease(f, [lo, mid, hi][i], 8)}>{t}</text>
      ))}
    </svg>
  );
};

// ---------- question card and choices ----------
const CH = [10, 20, 22, 30, 40];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Between 7:00 and 8:00')}, the hands of a clock form a {mk(m2, '55° angle')} {mk(m3, 'exactly twice')}. {mk(m4, 'How many minutes pass between')} these two times?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? HRC : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Badge: wedge icon + angle, with "x 2". */
const AngleBadge: React.FC<{ x: number; y: number; deg: number; start: number; twiceAt: number }> = ({ x, y, deg, start, twiceAt }) => {
  const f = useCurrentFrame();
  const [ex, ey] = P(60, 60, 52, deg);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, border: `5px solid ${C.line}`, borderRadius: 36, padding: '12px 36px 12px 24px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})` }}>
        <svg width={120} height={120} viewBox="0 0 120 120" style={{ flexShrink: 0, display: 'block' }}>
          <path d={`M 60 60 L 60 8 A 52 52 0 0 1 ${ex} ${ey} Z`} fill={VT} stroke={HRC} strokeWidth={4} />
          <line x1={60} y1={60} x2={60} y2={8} stroke={MIN} strokeWidth={8} strokeLinecap="round" />
          <line x1={60} y1={60} x2={ex} y2={ey} stroke={HRC} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 110, fontWeight: 900 }}>{deg}°</span>
      </div>
      <div style={{ fontSize: 100, fontWeight: 900, color: HRC, opacity: ease(f, twiceAt, 8), transform: `scale(${pop(f, twiceAt)})` }}>× 2</div>
    </div>
  );
};

const TimeTags: React.FC<{ x: number; y: number; t: string; start: number; mid: number; chipAt: number }> = ({ x, y, t, start, mid, chipAt }) => (
  <>
    <Chip x={x} y={y} start={start} color={HRC} soft size={56}>{t}</Chip>
    <Label x={x + 270} y={y + 6} center={false} size={56} start={start} color={MET}>⟷</Label>
    <Chip x={x + 360} y={y} start={chipAt} color={MIN} size={56}>? min</Chip>
    <Label x={x + 620} y={y + 6} center={false} size={56} start={start} color={MET}>⟷</Label>
    <Chip x={x + 710} y={y} start={mid} color={HRC} soft size={56}>{t}</Chip>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, k = 0) => wf(scene, 0, p, k);
  return (
    <>
      <ClockFace cx={540} cy={480} r={280} h={7} m={0} />
      <Label x={540} y={122} start={0} size={52} weight={900} color={HRC}>Hiro's clock</Label>
      <Label x={540} y={780} start={w('between')} size={56} weight={900}>7:00 → 8:00</Label>
      <AngleBadge x={1000} y={230} deg={55} start={w('fifty five')} twiceAt={w('twice')} />
      <div style={{ opacity: ease(f, w('how long'), 10) }}>
        <TimeTags x={1000} y={470} t="7:??" start={w('how long')} mid={w('how long')} chipAt={w('how long', 1)} />
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 4, 'ten twenty twenty thirty forty');
  return (
    <>
      <ClockFace cx={540 - 240 * k} cy={480 + 130 * k} r={280 - 40 * k} h={7} m={0} />
      <QCard w={1800} sz={48} y={150} m1={wf(scene, 1, 'between')} m2={wf(scene, 2, 'fifty five')} m3={wf(scene, 2, 'exactly twice')} m4={wf(scene, 3, 'how')} />
      <ChoiceRow x={700} y={560} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sm = wf(scene, 0, 'smaller opening');
  const sh = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sm) / 70)));
  return (
    <>
      <ClockFace cx={480} cy={490} r={290} h={7} m={0} wedges={[{ start: 210, sweep: 150, color: 'rgba(138,145,160,0.30)', stroke: MET, op: sh }]} />
      <Label x={960} y={140} start={0} center={false} size={56} weight={900} color={HRC}>What we know</Label>
      <Label x={960} y={235} start={wf(scene, 0, 'the angle')} center={false} w={880} size={52}>angle = the smaller opening between the hands</Label>
      <Label x={960} y={440} start={wf(scene, 1, 'we want')} center={false} w={880} size={52}>find: minutes from the 1st 55° moment to the 2nd</Label>
      <Chip x={1000} y={620} start={wf(scene, 1, 'first')} color={HRC} soft size={56}>1st ?</Chip>
      <Chip x={1500} y={620} start={wf(scene, 1, 'second')} color={HRC} soft size={56}>2nd ?</Chip>
      <div style={{ position: 'absolute', left: 1050, top: 725, width: 600, height: 10, borderRadius: 5, background: MIN, opacity: ease(f, wf(scene, 1, 'second'), 14) }} />
      <Label x={1350} y={745} start={wf(scene, 1, 'second')} size={52} color={MIN} weight={900}>minutes?</Label>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <QCard w={1180} sz={48} y={150} />
    {variant ? null : <ChoiceRow x={60} y={430} size={48} />}
    <ClockFace cx={280} cy={680} r={140} h={variant ? 5 : 7} m={0} nums={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;

// ---------- solution 1: speeds ----------
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pMin = f >= at(scene, 1) && f < at(scene, 2) ? 'min' : null;
  const pHr = f >= at(scene, 2) && f < at(scene, 3) ? 'hr' : null;
  const l1 = wf(scene, 0, 'how fast');
  const a = sq(scene, 1, 'three sixty a');
  const b = sq(scene, 2, 'thirty sixty half a');
  const c = sq(scene, 3, 'six a five');
  return (
    <>
      <ClockFace cx={480} cy={480} r={280} h={7} m={0} pulse={pMin ?? pHr} />
      <Chip x={960} y={235} start={l1} color={MIN} soft size={52}>minute hand: ?</Chip>
      <Chip x={960} y={440} start={l1} color={HRC} soft size={52}>hour hand: ?</Chip>
      <R x={960} y={325} color={MIN} parts={[
        { t: T`360^\circ`, s: a[0] }, { t: T`\div 60 =`, s: wf(scene, 1, 'in sixty') }, { t: T`6^\circ`, s: wf(scene, 1, 'six degrees') }, { t: <span>per minute</span>, s: wf(scene, 1, 'a minute') },
      ]} />
      <R x={960} y={530} color={HRC} parts={[
        { t: T`30^\circ`, s: b[0] }, { t: T`\div 60 =`, s: wf(scene, 2, 'in sixty') }, { t: T`\dfrac{1}{2}^\circ`, s: wf(scene, 2, 'half') }, { t: <span>per minute</span>, s: wf(scene, 2, 'a minute') },
      ]} />
      <R x={960} y={670} parts={[
        { t: T`6 -`, s: c[0] }, { t: T`\dfrac{1}{2} =`, s: wf(scene, 3, 'a half') }, { t: FR, s: wf(scene, 3, 'five and') },
      ]} />
      <GainPill start={wf(scene, 3, 'gains')} />
    </>
  );
};

// ---------- solution 1: first moment ----------
const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const tr = wf(scene, 1, 'trails');
  const mk_ = wf(scene, 1, 'marks');
  const prog = interpolate(f, [tr, mk_], [0, 1], clamp);
  const m = M1 * ease(f, wf(scene, 3, 'shrinks', 0, -6), 48);
  const landed = f >= wf(scene, 3, 'shrinks', 0, 42);
  const rings: [number, string][] = [];
  if (f >= wf(scene, 0, 'the twelve')) rings.push([12, MIN]);
  if (f >= wf(scene, 0, 'the seven')) rings.push([7, HRC]);
  if (f >= L2 && f < L3) for (let n = 1; n <= 6; n++) if (30 * n <= 210 * prog + 1) rings.push([n, HRC]);
  const wedges: Wedge[] = [];
  let arrow: Arrow | undefined;
  if (f >= tr && f < L3) wedges.push({ start: 0, sweep: 210 * prog, label: f >= wf(scene, 1, 'two hundred ten') ? '210°' : undefined });
  if (f >= L3 && f < L4) {
    wedges.push({ start: 0, sweep: 210, label: '210°', op: 0.4 });
    const t150 = wf(scene, 2, 'one hundred fifty');
    if (f >= t150) wedges.push({ start: 210, sweep: 150, color: 'rgba(138,145,160,0.30)', stroke: MET, label: '150°', op: 1 });
    arrow = { a0: 12, a1: 192, p: ease(f, wf(scene, 2, 'chases'), 40) };
  }
  if (f >= L4) wedges.push({ ...gapWedge(7, m, landed ? '55°' : undefined) });
  const pulse = f < L2 ? (f >= wf(scene, 0, 'the twelve') && f < wf(scene, 0, 'the seven') ? 'min' : f >= wf(scene, 0, 'the seven') && f < wf(scene, 0, 'the seven') + 50 ? 'hr' : null) : null;
  const a = sq(scene, 3, 'two minus one');
  const e5 = sq(scene, 4, 'divided double three divided');
  return (
    <>
      <ClockFace cx={480} cy={470} r={280} h={7} m={f >= L4 ? m : 0} wedges={wedges} rings={rings} arrow={arrow} pulse={pulse} />
      <GainPill start={0} />
      <R x={960} y={235} parts={[
        { t: T`7 \times 30 =`, s: wf(scene, 1, 'seven times') }, { t: T`210`, s: wf(scene, 1, 'two hundred ten') },
      ]} end={L3} />
      <Chip x={960} y={345} start={wf(scene, 2, 'one hundred fifty')} end={L4} color={MET} soft size={52}>we see: 150°</Chip>
      <Chip x={960} y={450} start={wf(scene, 2, 'chases')} end={L4} color={MIN} soft size={52}>minute hand chases this way ↻</Chip>
      <R x={960} y={235} parts={[
        { t: T`210`, s: wf(scene, 3, 'two hundred ten') }, { t: T`- 55 =`, s: wf(scene, 3, 'minus') }, { t: T`155`, s: wf(scene, 3, 'one hundred fifty five') },
      ]} end={L4 + 100000} />
      <R x={960} y={320} parts={[
        { t: T`155 \div ${FR}`, s: e5[0] },
      ]} />
      <R x={960} y={470} parts={[
        { t: T`= 310 \div 11`, s: wf(scene, 4, 'three hundred ten') },
      ]} />
      <Chip x={1540} y={430} start={wf(scene, 4, 'double')} color={HRC} soft size={48}>×2 both</Chip>
      <R x={960} y={545} parts={[
        { t: T`310 \div 11 =`, s: at(scene, 5) + 2 }, { t: T`28${F2}`, s: wf(scene, 5, 'twenty eight') },
      ]} />
      <Chip x={960} y={705} start={wf(scene, 5, 'seven twenty eight')} color={HRC} soft size={52}>
        <span>1st moment</span><Tex tex={T`7{:}28 + ${F2}\text{ min}`} size={48} color={HRC} />
      </Chip>
    </>
  );
};

// ---------- solution 1: second moment ----------
const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L2x = at(scene, 1);
  const t0 = wf(scene, 0, 'passes');
  const mv = ease(f, t0 - 4, 70);
  const m = M1 + (M2 - M1) * mv;
  const done = f >= t0 + 66;
  const wedge = m <= MEET ? gapWedge(7, m, undefined) : aheadWedge(7, m, done ? '55°' : undefined);
  if (f < t0 - 4) {
    wedge.label = '55°';
  }
  const e2 = sq(scene, 1, 'two hundred ten plus');
  void e2;
  const sub = wf(scene, 3, 'subtract');
  const cancel = wf(scene, 3, 'cancel');
  return (
    <>
      <ClockFace cx={480} cy={470} r={280} h={7} m={m} wedges={[wedge]} />
      <GainPill start={0} />
      <Chip x={960} y={235} start={wf(scene, 0, 'ahead')} end={L2x} color={HRC} soft size={52}>minute hand AHEAD</Chip>
      <R x={960} y={235} end={L4} parts={[
        { t: T`210 + 55 =`, s: wf(scene, 1, 'now') + 6 }, { t: T`265`, s: wf(scene, 1, 'sixty five', 0, 0) },
      ]} />
      <R x={960} y={340} end={L4} parts={[
        { t: T`265 \div ${FR}`, s: at(scene, 2) + 4 }, { t: T`= 530 \div 11`, s: wf(scene, 2, 'five hundred thirty') },
      ]} />
      <R x={960} y={450} end={L4} parts={[
        { t: T`530 \div 11 =`, s: wf(scene, 2, "that's") }, { t: T`48`, s: wf(scene, 2, 'forty eight') }, { t: F2, s: wf(scene, 2, 'two over eleven') },
      ]} gap={6} />
      <Chip x={960} y={560} start={wf(scene, 2, 'minutes')} end={L4} color={HRC} soft size={52}><span>2nd moment</span><Tex tex={T`7{:}48${F2}`} size={48} color={HRC} /></Chip>
      <Label x={960} y={232} center={false} start={wf(scene, 3, 'both are')} size={56} weight={900} color={OK} end={INF}>both before 8:00 ✓</Label>
      <Chip x={960} y={305} start={wf(scene, 3, 'both')} color={HRC} soft size={52} end={INF}><span>1st</span><Tex tex={T`28${F2}`} size={48} color={HRC} /></Chip>
      <Chip x={1330} y={305} start={wf(scene, 3, 'both')} color={HRC} soft size={52} end={INF}><span>2nd</span><Tex tex={T`48${F2}`} size={48} color={HRC} /></Chip>
      <R x={960} y={460} parts={[
        { t: T`48`, s: sub }, { t: F2, s: sub, strike: cancel, slash: true }, { t: T`-`, s: sub }, { t: T`28`, s: sub }, { t: F2, s: sub, strike: cancel, slash: true },
      ]} gap={10} />
      <R x={960} y={595} size={110} color={OK} parts={[{ t: T`= 20`, s: L5 }]} />
      <ChoiceRow x={960} y={755} size={48} start={sub} greenAt={L5} />
      <Chime start={lineEnd(scene, 4)} />
      <Confetti x={1400} y={600} start={L5} seed={5} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const fade = 1 - ease(f, 12, 18) * 0.0;
  void fade;
  const sl = interpolate(f, [wf(scene, 2, 'gains') - 4, wf(scene, 2, 'gains') + 50], [-55, 55], clamp);
  const rn = f < L3 ? -55 : sl;
  const t55 = sq(scene, 1, 'behind ahead');
  const inset = ease(f, 0, 30);
  return (
    <>
      <ClockFace cx={960 - 730 * inset} cy={470 - 170 * inset} r={280 - 160 * inset} h={7} m={0} nums={inset < 0.5} op={f < 30 ? 1 : 1} />
      <GainPill start={0} />
      <Label x={230} y={440} start={L5} size={52} color={C.muted}>7:00</Label>
      <div style={{ position: 'absolute', left: 150, top: 470, width: 160 * ease(f, L5 + 6, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
      <Label x={380} y={270} start={wf(scene, 4, 'never')} end={L6} center={false} size={52} color={C.muted}>never used</Label>
      <Race cx={1060} y={600} half={500} V={55} start={wf(scene, 0, 'watch')} runner={rn} runnerAt={L2} ghost={f >= t55[1] && f < L3 ? 55 : f >= L3 ? 55 : undefined}
        lo={t55[0]} mid={t55[1]} hi={t55[1]} desc={['behind', 'together', 'ahead']} />
      <Chip x={1060 - 500} y={410} center start={t55[0]} color={MIN} soft size={48}>1st moment</Chip>
      <Chip x={1060 + 500} y={410} center start={t55[1]} color={MIN} soft size={48}>2nd moment</Chip>
      <div style={{ position: 'absolute', left: 560, top: 745, width: 1000 * ease(f, wf(scene, 2, 'plus'), 14), height: 10, borderRadius: 5, background: HRC }} />
      <R x={1060} y={765} center size={64} parts={[
        { t: T`55 + 55 =`, s: wf(scene, 2, 'fifty five plus') }, { t: T`110`, s: wf(scene, 2, 'one hundred ten') },
      ]} />
      <R x={820} y={230} end={L5} size={64} parts={[
        { t: T`110 \div ${FR} =`, s: wf(scene, 3, 'one hundred ten') }, { t: T`20`, s: wf(scene, 3, 'twenty') },
      ]} />
      <Chip x={1330} y={245} start={wf(scene, 3, 'same')} end={L5} color={OK} size={52}>Same answer!</Chip>
      <Chip x={1090} y={235} center start={wf(scene, 4, 'both')} end={L6} color={OK} soft size={48}>both moments inside the hour ✓</Chip>
      <Label x={1090} y={222} start={L6} size={56} weight={900} color={HRC}>When to use it</Label>
      <Label x={1090} y={285} start={wf(scene, 5, 'time')} w={1300} size={50} weight={800}>time BETWEEN two moments, not the moments</Label>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; dimAt?: number; letter: string; value: number; children: React.ReactNode }> = ({ x, y, start, dimAt = INF, letter, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - 0.62 * ease(f, dimAt, 14));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 20, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 900 }}>{letter} {value}</div>
      {children}
    </div>
  );
};
const MiniRace: React.FC<{ x: number; y: number; lit: [number, number] | null; start: number }> = ({ x, y, lit, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const px = (v: number) => 450 + (v / 55) * 350;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) }} width={900} height={150} viewBox="0 0 900 150">
      <line x1={px(-55)} y1={40} x2={px(55)} y2={40} stroke={MET} strokeWidth={10} strokeLinecap="round" />
      {lit && <line x1={px(lit[0])} y1={40} x2={px(lit[1])} y2={40} stroke={MIN} strokeWidth={14} strokeLinecap="round" />}
      {[-55, 0, 55].map((v) => <line key={v} x1={px(v)} y1={18} x2={px(v)} y2={62} stroke={MET} strokeWidth={8} strokeLinecap="round" />)}
      {[[-55, '−55°'], [0, '0°'], [55, '+55°']].map(([v, t]) => <text key={t as string} x={px(v as number)} y={115} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle">{t as string}</text>)}
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const s = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const gx = [30, 990];
  const gy = [135, 490];
  const lit1 = wf(scene, 1, 'from fifty five');
  return (
    <>
      {/* A 10 */}
      <TCard x={gx[0]} y={gy[0]} start={s[0]} dimAt={s[2]} letter="A" value={10}>
        <R x={290} y={10} size={56} strike={wf(scene, 1, 'not')} parts={[{ t: T`55 \div ${FR} = 10`, s: wf(scene, 0, 'fifty five') }]} />
        <MiniRace x={0} y={125} start={wf(scene, 0, 'one side')} lit={f >= lit1 ? [-55, 55] : [-55, 0]} />
        <R x={80} y={248} size={56} parts={[{ t: T`-55 \to +55 = 110^\circ`, s: wf(scene, 1, 'one hundred ten') }]} />
      </TCard>
      {/* C 22 */}
      <TCard x={gx[1]} y={gy[0]} start={s[2]} dimAt={s[4]} letter="C" value={22}>
        <R x={290} y={20} size={56} strike={wf(scene, 3, 'extra')} parts={[{ t: T`110 \div 5 = 22`, s: wf(scene, 2, 'one hundred ten') }]} />
        <Label x={40} y={115} start={wf(scene, 2, 'rounding')} center={false} size={52} color={RED}>5½ → 5 ?</Label>
        <R x={40} y={172} size={56} parts={[{ t: T`${HALF} \times 20 = 10^\circ`, s: wf(scene, 3, 'over twenty') }, { t: <span style={{ color: RED }}>lost!</span>, s: wf(scene, 3, 'ten whole') }]} />
      </TCard>
      {/* E 40 */}
      <TCard x={gx[0]} y={gy[1]} start={s[4]} dimAt={s[6]} letter="E" value={40}>
        <R x={290} y={20} size={56} strike={wf(scene, 5, 'doubling')} parts={[{ t: T`2 \times 110 = 220`, s: wf(scene, 4, 'doubling') }]} />
        <R x={40} y={105} size={56} parts={[{ t: T`220 \div ${FR} = 40`, s: wf(scene, 4, 'dividing') }]} />
        <Label x={40} y={262} start={wf(scene, 5, 'already')} center={false} size={52} color={RED}>110 already = 55 + 55</Label>
      </TCard>
      {/* D 30 */}
      <TCard x={gx[1]} y={gy[1]} start={s[6]} letter="D" value={30}>
        <R x={290} y={10} size={56} parts={[{ t: T`30 \times ${FR} = 165`, s: wf(scene, 6, 'hundred sixty') }]} />
        <R x={40} y={140} size={56} parts={[{ t: T`165 > 110`, s: wf(scene, 6, 'hundred sixty') + 10 }]} />
        <Label x={40} y={235} start={wf(scene, 6, 'too long')} center={false} size={52} color={RED}>too long!</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  return (
    <>
      <ClockFace cx={540} cy={480} r={280} h={5} m={0} />
      <Label x={540} y={780} start={w(0, 'five')} size={56} weight={900}>5:00 → 6:00</Label>
      <AngleBadge x={1000} y={230} deg={44} start={w(0, 'forty four')} twiceAt={w(0, 'twice')} />
      <Chip x={1000} y={500} start={w(1, 'how many')} color={MIN} size={60}>? min</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
        Between 5:00 and 6:00, the hands form a 44° angle exactly twice. How many minutes pass between these two times?
      </div>
      <ClockFace cx={280} cy={600} r={140} h={5} m={0} nums={false} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const mA = 212 / 11;
  const mB = 388 / 11;
  const tn = wf(scene, 4, 'nineteen');
  const tt = wf(scene, 4, 'thirty five');
  const m = f < tn - 40 ? 0 : f < tt - 40 ? mA * ease(f, tn - 40, 36) : mA + (mB - mA) * ease(f, tt - 40, 40);
  const slide = interpolate(f, [wf(scene, 0, 'behind') + 10, wf(scene, 0, 'ahead')], [-44, 44], clamp);
  const e = sq(scene, 0, 'forty forty eighty');
  void e;
  return (
    <>
      <Race cx={560} y={330} half={400} V={44} start={0} end={L5} runner={slide} runnerAt={0} lit={[-44, slide]}
        lo={wf(scene, 0, 'forty four')} mid={wf(scene, 0, 'ahead') - 10} hi={wf(scene, 0, 'ahead')} desc={['behind', 'together', 'ahead']} />
      <R x={100} y={150} end={L5} parts={[{ t: T`44 + 44 =`, s: wf(scene, 0, 'gains') }, { t: T`88`, s: wf(scene, 0, 'eighty eight') }]} />
      <R x={100} y={450} end={L5} parts={[{ t: T`88 \div ${FR}`, s: wf(scene, 1, 'eighty eight') }]} />
      <R x={100} y={605} end={L5} parts={[{ t: T`= 176 \div 11`, s: wf(scene, 1, 'one hundred seventy six') }]} />
      <Chip x={700} y={520} start={wf(scene, 1, 'double')} end={L5} color={HRC} soft size={48}>×2 both</Chip>
      <R x={100} y={730} end={L5} size={100} color={OK} parts={[{ t: T`= 16`, s: at(scene, 3) }]} />
      <Chip x={480} y={750} start={at(scene, 3)} end={L5} color={OK} size={56}>16 minutes</Chip>
      <Chime start={lineEnd(scene, 3)} />
      <ClockFace cx={1480} cy={470} r={230} h={5} m={m} op={ease(f, L5, 10)} />
      <Chip x={1250} y={740} center start={tn} color={HRC} soft size={56}>≈ 5:19</Chip>
      <Chip x={1690} y={740} center start={tt} color={HRC} soft size={56}>≈ 5:35</Chip>
      <Label x={1480} y={170} start={wf(scene, 4, 'both fit')} size={56} weight={900} color={OK}>inside 5:00–6:00 ✓</Label>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  return (
    <>
      <Chip x={960} y={200} center start={wf(scene, 0, 'five and')} end={L3} color={MIN} size={60}><span>Minute hand gains 5½° every minute</span></Chip>
      <R x={960} y={380} center end={L3} parts={[
        { t: T`\theta \text{ behind} \to \theta \text{ ahead}:`, s: wf(scene, 1, 'from some') }, { t: T`\text{gain } 2\theta`, s: wf(scene, 1, 'double') },
      ]} />
      <Chip x={960} y={510} center start={wf(scene, 1, 'divide')} end={L3} color={HRC} soft size={56}><span>then ÷ 5½</span></Chip>
      <div style={{ opacity: ease(f, wf(scene, 1, 'from some'), 10) * (1 - ease(f, L3 - 7, 7)) }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <line x1={560} y1={720} x2={1360} y2={720} stroke={MET} strokeWidth={10} strokeLinecap="round" />
          <line x1={560} y1={720} x2={1360} y2={720} stroke={MIN} strokeWidth={14} strokeLinecap="round" opacity={ease(f, wf(scene, 1, 'double'), 20)} />
          {[560, 960, 1360].map((x) => <line key={x} x1={x} y1={698} x2={x} y2={742} stroke={MET} strokeWidth={8} strokeLinecap="round" />)}
          <circle cx={560 + 800 * ease(f, wf(scene, 1, 'double'), 28)} cy={720} r={30} fill={MIN} stroke="#fff" strokeWidth={5} />
        </svg>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next tick!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-speeds': Speeds,
  'sol1-first': First,
  'sol1-second': Second,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the clock at 7:00 + two ghost 55 degree wedges. No answer, no times.
const GhostWedge: React.FC<{ s: number; tilt: number }> = ({ s, tilt }) => {
  const [ex, ey] = P(s / 2, s / 2, s * 0.46, tilt + 55);
  const [sx, sy] = P(s / 2, s / 2, s * 0.46, tilt);
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      <path d={`M ${s / 2} ${s / 2} L ${sx} ${sy} A ${s * 0.46} ${s * 0.46} 0 0 1 ${ex} ${ey} Z`} fill={VT} stroke={HRC} strokeWidth={5} strokeDasharray="12 9" strokeLinejoin="round" />
      <line x1={s / 2} y1={s / 2} x2={sx} y2={sy} stroke={MIN} strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      <line x1={s / 2} y1={s / 2} x2={ex} y2={ey} stroke={HRC} strokeWidth={12} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
};
export const Thumb: React.FC = () => {
  const cx = 230, cy = 260, r = 200;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Minutes', <span key="u" style={{ color: RED }}>Apart?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', alignItems: 'center', gap: 10 }}>
        <svg width={460} height={520} viewBox="0 0 460 520">
          <circle cx={cx} cy={cy + 20} r={r} fill="#fff" stroke={C.line} strokeWidth={10} />
          {Array.from({ length: 12 }, (_, i) => {
            const [x0, y0] = P(cx, cy + 20, r * 0.84, i * 30);
            const [x1, y1] = P(cx, cy + 20, r * 0.97, i * 30);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
          })}
          {[12, 3, 6, 9].map((n) => {
            const [x, y] = P(cx, cy + 20, r * 0.66, 30 * n);
            return <text key={n} x={x} y={y} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>;
          })}
          <line x1={cx} y1={cy + 20} x2={cx} y2={cy + 20 - r * 0.8} stroke={MIN} strokeWidth={14} strokeLinecap="round" />
          <line x1={cx} y1={cy + 20} x2={P(cx, cy + 20, r * 0.5, 210)[0]} y2={P(cx, cy + 20, r * 0.5, 210)[1]} stroke={HRC} strokeWidth={24} strokeLinecap="round" />
          <circle cx={cx} cy={cy + 20} r={16} fill={C.ink} />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <GhostWedge s={170} tilt={-20} />
          <div style={{ fontSize: 64, fontWeight: 900, color: HRC }}>55°</div>
          <GhostWedge s={170} tilt={-20} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void gc;
void vc;
