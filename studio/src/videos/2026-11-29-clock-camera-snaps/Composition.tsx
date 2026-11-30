import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-clock-camera-snaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const BEZEL = '#5b5f8a';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of one word (exact words.json token) in line i. */
const wd = (s: Scene, i: number, tok: string, nth = 0): number => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === tok && seen++ === nth) return s.lines[i].from + fr;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; dim?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, start, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A wrapping rounded box with text (for two-line pills). */
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, color: C.ink,
      boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A small label pinned on a point (a badge next to a tick). */
const Pt: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 6, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the clock (60 ticks; hands at their true angles) ----------
const rad = (a: number) => (a * Math.PI) / 180;
const PT = (a: number, r: number): [number, number] => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
/** Absolute screen point of tick k (0-59) at radius r*R. */
const tickPos = (cx: number, cy: number, R: number, k: number, mult: number): [number, number] => {
  const [x, y] = PT(6 * k, R * mult);
  return [cx + x, cy + y];
};
const arcPath = (a0: number, a1: number, r: number) => {
  const [x0, y0] = PT(a0, r);
  const [x1, y1] = PT(a1, r);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 >= a0 ? 1 : 0} ${x1} ${y1}`;
};
type ArcD = { a0: number; a1: number; color: string; w?: number };

const Clock: React.FC<{
  cx: number; cy: number; R: number; h?: number; m?: number; hour?: boolean; minute?: boolean; numerals?: boolean; numSize?: number;
  lit?: number; litColor?: string; dots?: Record<number, string>; arcs?: ArcD[]; hl?: Record<number, string>; ra?: boolean; line?: boolean; opacity?: number;
}> = ({ cx, cy, R, h = 12, m = 0, hour = true, minute = true, numerals = true, numSize = 48, lit = 0, litColor = VIO, dots = {}, arcs = [], hl = {}, ra = false, line = false, opacity = 1 }) => {
  const ha = 30 * (h % 12) + m / 2;
  const ma = 6 * m;
  const E = R * 1.4;
  const s = R * 0.22;
  const [ux, uy] = PT(ha, s);
  const [vx, vy] = PT(ma, s);
  const dr = Math.max(7, R * 0.05);
  return (
    <svg style={{ position: 'absolute', left: cx - E, top: cy - E, overflow: 'visible', opacity }} width={2 * E} height={2 * E} viewBox={`${-E} ${-E} ${2 * E} ${2 * E}`}>
      <circle r={R} fill="#fff" stroke={BEZEL} strokeWidth={Math.max(R * 0.04, 5)} />
      {arcs.map((a, i) => <path key={i} d={arcPath(a.a0, a.a1, R * 1.09)} fill="none" stroke={a.color} strokeWidth={a.w ?? Math.max(R * 0.04, 8)} strokeLinecap="round" />)}
      {Array.from({ length: 60 }, (_, k) => {
        const major = k % 5 === 0;
        const on = k < lit;
        const [x0, y0] = PT(6 * k, R * (major ? 0.85 : 0.9));
        const [x1, y1] = PT(6 * k, R * 0.96);
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={on ? litColor : major ? '#3d4160' : '#a3abbd'} strokeWidth={on ? (major ? 8 : 6) : major ? Math.max(R * 0.02, 5) : Math.max(R * 0.01, 3)} strokeLinecap="round" />;
      })}
      {Object.entries(dots).map(([k, col]) => {
        const [x, y] = PT(6 * Number(k), R * 0.915);
        return <circle key={k} cx={x} cy={y} r={dr} fill={col} stroke="#fff" strokeWidth={2} />;
      })}
      {Object.entries(hl).map(([n, col]) => {
        const [x, y] = PT(30 * Number(n), R * 0.7);
        return <circle key={n} cx={x} cy={y} r={numSize * 0.7} fill={col} fillOpacity={0.28} stroke={col} strokeWidth={4} />;
      })}
      {numerals && Array.from({ length: 12 }, (_, i) => {
        const [x, y] = PT(30 * i, R * 0.7);
        return <text key={i} x={x} y={y} fontSize={numSize} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={C.ink} style={{ fontFamily: 'inherit' }}>{i === 0 ? 12 : i}</text>;
      })}
      {line && (() => {
        const [x0, y0] = PT(ma, R * 0.9);
        const [x1, y1] = PT(ma + 180, R * 0.9);
        return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={OK} strokeOpacity={0.4} strokeWidth={R * 0.1} strokeLinecap="round" />;
      })()}
      {ra && <path d={`M0 0 L${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy} Z`} fill="rgba(33,196,93,0.38)" stroke={OK} strokeWidth={Math.max(R * 0.025, 3)} strokeLinejoin="round" />}
      {minute && (() => {
        const [x, y] = PT(ma, R * 0.82);
        const [tx, ty] = PT(ma + 180, R * 0.1);
        return <line x1={tx} y1={ty} x2={x} y2={y} stroke="#333" strokeWidth={Math.max(R * 0.032, 4)} strokeLinecap="round" />;
      })()}
      {hour && (() => {
        const [x, y] = PT(ha, R * 0.5);
        const [tx, ty] = PT(ha + 180, R * 0.08);
        return <line x1={tx} y1={ty} x2={x} y2={y} stroke={GRN} strokeWidth={Math.max(R * 0.052, 6)} strokeLinecap="round" />;
      })()}
      <circle r={Math.max(R * 0.04, 5)} fill="#333" />
    </svg>
  );
};

/** Minutes after `from`, stepping one whole minute per `per` frames from `start`, until `to`. */
const stepM = (f: number, start: number, per: number, from: number, to: number) =>
  f < start ? from : Math.min(to, from + 1 + Math.floor((f - start) / per));
const two = (n: number) => String(n).padStart(2, '0');

// ---------- question card and choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many times {mk(m1, <>from 12:00 noon up to (but not including) 12:00 midnight</>)} are the hands of a clock at {mk(m2, 'exactly a right angle')} at a time with {mk(m3, 'a whole number of minutes and zero seconds')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many times from {mk(m1, '12:00 noon up to midnight')} are the hands {mk(m2, 'exactly opposite, in one straight line')}, at a whole minute?
    </div>
  );
};
const CHOICES = ['0', '2', '4', '22', '44'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{LETTERS[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Small corner icon: a dashed quarter-turn corner (or a straight line when `straight`). */
const CornerIcon: React.FC<{ x: number; y: number; start: number; s?: number; straight?: boolean; label: string }> = ({ x, y, start, s = 150, straight = false, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, display: 'flex', alignItems: 'center', gap: 20 }}>
      <svg width={s} height={s * 0.8} viewBox="0 0 150 120" style={{ overflow: 'visible' }}>
        {straight ? (
          <>
            <line x1={0} y1={90} x2={150} y2={90} stroke={AMB} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
            <circle cx={0} cy={90} r={11} fill={GRN} /><circle cx={150} cy={90} r={11} fill="#333" />
          </>
        ) : (
          <>
            <line x1={10} y1={110} x2={10} y2={0} stroke={AMB} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
            <line x1={10} y1={110} x2={140} y2={110} stroke={AMB} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
            <path d="M10 70 L50 70 L50 110" fill="none" stroke={AMB} strokeWidth={7} />
          </>
        )}
      </svg>
      <div style={{ fontSize: 72, fontWeight: 900, color: AMB }}>{label}</div>
    </div>
  );
};

const CameraIcon: React.FC<{ x: number; y: number; flash: number; size?: number }> = ({ x, y, flash, size = 170 }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size }}>
    <svg width={size} height={size} viewBox="0 0 170 170" style={{ overflow: 'visible' }}>
      <rect x={10} y={40} width={150} height={100} rx={22} fill="#3d4160" />
      <rect x={30} y={22} width={46} height={26} rx={8} fill="#3d4160" />
      <circle cx={85} cy={92} r={38} fill="#fff" /><circle cx={85} cy={92} r={26} fill={VIO} /><circle cx={76} cy={83} r={7} fill="#fff" fillOpacity={0.8} />
      <circle cx={138} cy={62} r={7} fill={AMB} />
      {flash > 0 && <circle cx={85} cy={92} r={90} fill="#fff" fillOpacity={0.85 * flash} />}
    </svg>
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = Math.floor(f / 14);
  const m = Math.min(n, 59);
  const flash = f % 14 < 3 ? 1 - (f % 14) / 3 : 0;
  return (
    <>
      <Clock cx={960} cy={470} R={330} h={12} m={m} />
      <CameraIcon x={1500} y={230} flash={flash} />
      <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.22, pointerEvents: 'none' }} />
      <Label x={1500} y={340} start={0} size={96} weight={900} color={C.ink}>{`12:${two(m)}`}</Label>
      <Label x={1500} y={470} start={0} size={56} color={VIO}>{`shots: ${n + 1}`}</Label>
      <CornerIcon x={190} y={400} start={wd(scene, 0, 'perfect')} label="90°?" />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'zero'), wd(scene, 3, 'two'), wd(scene, 3, 'four'), wd(scene, 3, 'twenty-two'), wd(scene, 3, 'forty-four')];
  return (
    <>
      <Clock cx={960 - 400 * k} cy={470} R={330 - 30 * k} />
      <QCard x={940} y={150} w={940} sz={48} m1={wd(scene, 1, 'twelve')} m2={wd(scene, 2, 'exactly')} m3={wd(scene, 2, 'whole')} />
      <ChoiceRow x={940} y={640} size={48} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Readout: React.FC<{ x: number; y: number; start: number; ok: boolean; secAt?: number }> = ({ x, y, start, ok, secAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sec = ok ? '00' : '30';
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, fontSize: 64, fontWeight: 900, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <span>4:20:<span style={{ color: ok ? OK : RED, background: ok ? 'rgba(33,196,93,0.16)' : 'rgba(239,67,67,0.16)', borderRadius: 10, padding: '0 8px', opacity: ok ? 1 : ease(f, secAt ?? start, 8) }}>{sec}</span></span>
      <span style={{ color: ok ? OK : RED, fontSize: 72, transform: `scale(${pop(f, start + 8)})`, display: 'inline-block' }}>{ok ? '✓' : '✗'}</span>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s420 = wd(scene, 1, 'four');
  const m = f < s420 ? 0 : Math.min(260, Math.round(260 * ease(f, s420, 24)));
  return (
    <>
      <QCard y={140} w={1800} sz={48} />
      <ChoiceRow x={60} y={400} size={48} />
      <Clock cx={330} cy={680} R={150} h={Math.floor(m / 60) % 12 || 12} m={m % 60} numerals={false} />
      <CornerIcon x={640} y={540} start={wd(scene, 0, 'right')} s={110} label="" />
      <EqSplit x={770} y={545} size={62} parts={[[W('Right angle ='), wd(scene, 0, 'right')], [W('a quarter turn'), wd(scene, 0, 'quarter')], [W('apart ='), wd(scene, 0, 'apart')], [W('90°'), wd(scene, 0, 'ninety')]]} />
      <Readout x={680} y={630} start={wd(scene, 1, 'four')} ok />
      <Readout x={680} y={730} start={wd(scene, 1, 'thirty') - 8} ok={false} secAt={wd(scene, 1, 'thirty')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the ticks ----------
const CX1 = 620, CY1 = 470, R1 = 320;
const Ticks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t60 = wd(scene, 0, 'sixty'), t6 = wd(scene, 0, 'six'), l2 = at(scene, 1), l3 = at(scene, 2), l4 = at(scene, 3);
  const lit = Math.round(60 * ease(f, wd(scene, 0, 'little') - 4, 40));
  const fade = f >= l2 ? 0 : 1; // the sweep lights go out when line 2 starts
  const k1 = wd(scene, 0, 'tick', 0);
  const minAt = wd(scene, 2, 'minute', 1), dotAt = wd(scene, 2, 'tick');
  const f15 = wd(scene, 1, 'fifteen');
  const armAt = wd(scene, 3, 'another');
  const dots: Record<number, string> = {};
  if (f >= dotAt) dots[20] = VIO;
  if (f >= armAt + 6) dots[35] = VIO;
  const arcs: ArcD[] = [];
  if (f >= f15 && f < l3) arcs.push({ a0: 240, a1: 240 + 90 * ease(f, f15, 20), color: AMB });
  if (f >= wd(scene, 3, 'fifteen')) arcs.push({ a0: 120, a1: 120 + 90 * ease(f, wd(scene, 3, 'fifteen'), 20), color: AMB });
  const wedge: ArcD[] = f >= wd(scene, 0, 'each') && f < l2 ? [{ a0: -3, a1: 3, color: AMB, w: 22 }] : [];
  return (
    <>
      <Clock cx={CX1} cy={CY1} R={R1} hour={false} minute={f >= minAt} m={20} lit={fade ? lit : 0} dots={dots} arcs={[...arcs, ...wedge]} />
      <Label x={1440} y={190} start={t60} end={l2} size={64} weight={900} color={VIO}>60 ticks</Label>
      <EqSplit x={1140} y={320} size={64} end={l2} parts={[[T`360^\circ \div 60 =`, wd(scene, 0, 'three')], [T`6^\circ`, t6]]} lastColor={VIO} />
      <EqSplit x={1100} y={200} size={72} end={l3} parts={[[T`90 \div 6 =`, wd(scene, 1, 'ninety')], [T`15`, f15]]} lastColor={GRN} />
      <Label x={1440} y={340} start={wd(scene, 1, 'fifteen', 1)} end={l3} size={64} weight={900} color={AMB}>15 ticks</Label>
      <Label x={1060} y={500} start={armAt} end={l4 + 2000} size={56} weight={900} color={VIO} center={false}>hour hand here?</Label>
      <Box x={1060} y={620} w={800} start={wd(scene, 3, 'must')} color={VIO} size={52}>Hour hand must sit ON a tick</Box>
      <Label x={1060} y={190} start={minAt} end={l4} size={52} weight={800} color={C.ink} center={false}>minute hand on a tick</Label>
      <Label x={1060} y={360} start={wd(scene, 3, 'fifteen')} end={l4 + 2000} size={64} weight={900} color={AMB} center={false}>15 ticks</Label>
      <span style={{ display: 'none' }}>{k1}</span>
    </>
  );
};

const Hour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1);
  const s0 = wd(scene, 0, 'takes'), s1 = wd(scene, 0, 'ticks') + 14;
  const tt = Math.min(1, Math.max(0, (f - s0) / (s1 - s0)));
  const mm = f >= l2 ? [0, 12, 24, 36, 48][Math.min(4, [wd(scene, 1, 'zero'), wd(scene, 1, 'twelve'), wd(scene, 1, 'twenty-four'), wd(scene, 1, 'thirty-six'), wd(scene, 1, 'forty-eight')].filter((x) => f >= x).length - 1)] ?? 0 : 60 * tt;
  const shown = f >= l2 ? Math.max(0, mm) : mm;
  const dots: Record<number, string> = {};
  for (let k = 20; k <= 24; k++) if (f >= l2 ? shown === (k - 20) * 12 : shown >= (k - 20) * 12 - 0.01 && f >= s0) dots[k] = VIO;
  if (f < l2 && f >= s0) dots[25] = shown >= 59.9 ? VIO : '#c9cdda';
  const c = [wd(scene, 1, 'zero'), wd(scene, 1, 'twelve'), wd(scene, 1, 'twenty-four'), wd(scene, 1, 'thirty-six'), wd(scene, 1, 'forty-eight')];
  return (
    <>
      <Clock cx={CX1} cy={CY1} R={R1} h={4} m={shown} minute={false} dots={dots} hl={{ 4: GRN, 5: GRN }} />
      <Label x={1060} y={190} start={s0} end={l2} size={64} weight={900} color={VIO} center={false}>{`${Math.round(shown)} min`}</Label>
      <EqSplit x={1060} y={300} size={64} end={l2} parts={[[T`60 \text{ min} \to`, wd(scene, 0, 'sixty')], [T`5 \text{ ticks}`, wd(scene, 0, 'five')]]} />
      <EqSplit x={1060} y={410} size={64} end={l2} parts={[[T`60 \div 5 =`, wd(scene, 0, 'so')], [T`12`, wd(scene, 0, 'twelve')]]} lastColor={GRN} />
      <Label x={1060} y={520} start={wd(scene, 0, 'one')} end={l2} size={56} weight={900} color={GRN} center={false}>1 tick every 12 min</Label>
      {[':00', ':12', ':24', ':36', ':48'].map((t, i) => (
        <Chip key={t} x={1070 + i * 150} y={320} start={c[i]} color={VIO} soft size={50}>{t}</Chip>
      ))}
      <Label x={1060} y={450} start={c[0]} size={50} weight={800} color={C.muted} center={false}>hour hand sits on a tick</Label>
    </>
  );
};

// ---------- solution 1: same ticks past a number? ----------
const CX2 = 560, CY2 = 470, R2 = 300;
const ROWY = [410, 490, 570, 650];
const Offset: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4)];
  const t12 = wd(scene, 2, 'twelve');
  const t24 = wd(scene, 3, 'twenty-four'), t36 = wd(scene, 3, 'thirty-six'), t48 = wd(scene, 3, 'forty-eight');
  // clock time
  let m = 0;
  if (f >= t48) m = 48; else if (f >= t36) m = 36; else if (f >= t24) m = 24; else if (f >= t12) m = 12;
  const swing = wd(scene, 4, 'twelve');
  const mm = f >= swing ? 0 : m;
  const mmShown = f >= swing ? Math.max(0, 48 - Math.min(48, Math.floor(((f - swing) / 8)) * 12)) : mm;
  const hourK = 20 + Math.floor(mm / 12);
  const dots: Record<number, string> = {};
  if (f >= t12 && f < swing) { dots[hourK] = GRN; dots[mm] = VIO; }
  const hl: Record<number, string> = {};
  if (f >= L[0] && f < L[1]) { [0, 1, 2, 3].forEach((n) => (hl[n] = AMB)); }
  const rimArc: ArcD[] = f >= wd(scene, 0, 'fifteen') && f < L[1] ? [{ a0: 0, a1: 90 * ease(f, wd(scene, 0, 'fifteen'), 20), color: AMB }] : [];
  const bracketDots: Record<number, string> = {};
  if (f >= wd(scene, 0, 'apart') && f < L[1]) [0, 5, 10, 15].forEach((k) => (bracketDots[k] = AMB));
  const dotsAll = f >= L[2] ? dots : bracketDots;
  const hlAll = f >= L[2] ? (f < swing ? (mm === 12 ? { 4: GRN, 2: VIO } : {}) : {}) : hl;
  const col = { a: 990, b: 1210, c: 1560 };
  const shake = (i: number) => (f >= wd(scene, 4, 'never') && f < wd(scene, 4, 'never') + 20 ? Math.sin(f * 2.2 + i) * 8 : 0);
  const rowDim = f >= wd(scene, 4, 'twelve') ? 0.35 : 1;
  const rows = [
    { y: ROWY[0], a: '12', b: '+1', c: '+2', s: [t12, wd(scene, 2, 'one'), wd(scene, 2, 'two')] },
    { y: ROWY[1], a: '24', b: '+2', c: '+4', s: [t24, wd(scene, 3, 'two'), wd(scene, 3, 'four')] },
    { y: ROWY[2], a: '36', b: '+3', c: '+1', s: [t36, wd(scene, 3, 'three'), wd(scene, 3, 'one')] },
    { y: ROWY[3], a: '48', b: '+4', c: '+3', s: [t48, wd(scene, 3, 'four', 1), wd(scene, 3, 'three', 1)] },
  ];
  // badges next to the dial
  const hp = (k: number) => tickPos(CX2, CY2, R2, k, 1.2);
  const tag = (k: number, txt: string, start: number, end: number, color: string, key: string) => {
    const [x, y] = hp(k);
    return <Pt key={key} x={x} y={y} start={start} end={end} color={color}>{txt}</Pt>;
  };
  return (
    <>
      <Clock cx={CX2} cy={CY2} R={R2} h={4} m={mmShown} minute={f >= L[2] || f >= L[0]} hour dots={dotsAll} hl={hlAll} arcs={rimArc} />
      <Label x={960} y={280} start={wd(scene, 0, 'five')} end={L[1]} size={56} weight={900} color={AMB} center={false}>5 ticks apart</Label>
      <Label x={960} y={180} start={wd(scene, 0, 'fifteen')} end={L[1]} size={56} weight={900} color={AMB} center={false}>15 ticks = 3 numbers</Label>
      <Box x={950} y={140} w={930} start={L[1] + 2} color={VIO} size={52}>Both hands: SAME number of ticks past a number</Box>
      {/* table */}
      <Label x={col.a} y={330} start={L[2]} size={48} weight={800} color={C.muted} center={false}>minutes</Label>
      <Label x={col.b} y={330} start={L[2]} size={48} weight={800} color={C.muted} center={false}>hour hand</Label>
      <Label x={col.c - 60} y={330} start={L[2]} size={48} weight={800} color={C.muted} center={false}>minute hand</Label>
      {rows.map((r, i) => (
        <div key={r.a} style={{ opacity: rowDim, transform: `translateX(${shake(i)}px)` }}>
          <Label x={col.a + 20} y={r.y} start={r.s[0]} size={56} weight={900} center={false}>{r.a}</Label>
          <Label x={col.b + 30} y={r.y} start={r.s[1]} size={56} weight={900} color={GRN} center={false}>{r.b}</Label>
          <Label x={col.c + 30} y={r.y} start={r.s[2]} size={56} weight={900} color={VIO} center={false}>{r.c}</Label>
          <Label x={1420} y={r.y - 4} start={r.s[2] + 8} size={64} weight={900} color={RED} center={false}>≠</Label>
        </div>
      ))}
      {/* badges at the hands */}
      {f >= t12 && f < t24 && tag(21, '+1', wd(scene, 2, 'one'), t24, GRN, 'h12')}
      {f >= t12 && f < t24 && tag(12, '+2', wd(scene, 2, 'two'), t24, VIO, 'm12')}
      {f >= t24 && f < t36 && tag(22, '+2', wd(scene, 3, 'two'), t36, GRN, 'h24')}
      {f >= t24 && f < t36 && tag(24, '+4', wd(scene, 3, 'four'), t36, VIO, 'm24')}
      {f >= t36 && f < t48 && tag(23, '+3', wd(scene, 3, 'three'), t48, GRN, 'h36')}
      {f >= t36 && f < t48 && tag(36, '+1', wd(scene, 3, 'one'), t48, VIO, 'm36')}
      {f >= t48 && f < swing && tag(24, '+4', wd(scene, 3, 'four', 1), swing, GRN, 'h48')}
      {f >= t48 && f < swing && tag(48, '+3', wd(scene, 3, 'three', 1), swing, VIO, 'm48')}
      <Chip x={960} y={740} start={wd(scene, 4, 'only')} color={GRN} size={50}>only o&apos;clock times</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const hopAt = wd(scene, 0, 'hour', 1) - 4;
  const hops = Math.min(11, Math.max(0, Math.floor((f - hopAt) / 9)));
  const hl: Record<number, string> = {};
  if (f >= hopAt && f < L[1]) for (let n = 0; n <= hops; n++) hl[n] = GRN;
  const t3 = wd(scene, 1, 'three', 1), t9 = wd(scene, 1, 'nine');
  const hh = f >= t9 ? 9 : f >= t3 ? 3 : 12;
  const ra = f >= t3 && f < L[2];
  const arcs: ArcD[] = [];
  if (f >= L[1] && f < L[2]) {
    arcs.push({ a0: 0, a1: 90 * ease(f, wd(scene, 1, 'three'), 22), color: AMB });
    if (f >= t3 - 6) arcs.push({ a0: 0, a1: -90 * ease(f, wd(scene, 1, 'the', 1) , 22) , color: VIO });
  }
  const mini = (cx: number, h: number, start: number, lab: string) => (
    <Win from={start} to={L[3]}>
      <Clock cx={cx} cy={330} R={130} h={h} m={0} numerals={false} ra />
      <Label x={cx} y={490} start={start} size={56} weight={900} color={OK}>{lab}</Label>
    </Win>
  );
  const x0 = 1000, x1 = 1840, sy = 650;
  const px = (t: number) => x0 + ((x1 - x0) * t) / 720;
  const s0 = wd(scene, 2, 'noon'), s1 = wd(scene, 2, 'midnight');
  return (
    <>
      <Clock cx={CX1} cy={CY1} R={R1} h={hh} m={0} hl={hl} ra={ra} arcs={arcs} />
      {mini(1240, 3, wd(scene, 1, 'three', 2), '3:00')}
      {mini(1620, 9, wd(scene, 1, 'nine', 1), '9:00')}
      {/* noon-to-midnight strip */}
      <Win from={s0} to={INF}>
        <div style={{ position: 'absolute', left: x0, top: sy - 5, width: (x1 - x0) * ease(f, s0, 24), height: 10, borderRadius: 5, background: MET }} />
        <Label x={x0} y={sy + 18} start={s0} size={50} weight={900}>12</Label>
        <Label x={x1} y={sy + 18} start={s1} size={50} weight={900}>12</Label>
        {[[180, '3:00', wd(scene, 2, 'each')], [540, '9:00', wd(scene, 2, 'one')]].map(([t, lab, st]) => (
          <div key={lab as string}>
            <div style={{ position: 'absolute', left: px(t as number) - 20, top: sy - 20, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${pop(f, st as number)})` }} />
            <Label x={px(t as number)} y={sy + 18} start={st as number} size={50} weight={900} color={OK}>{lab as string}</Label>
          </div>
        ))}
      </Win>
      <ChoiceRow x={940} y={760} size={48} start={L[2]} greenAt={L[3]} />
      <Win from={L[3]} to={INF}>
        <Confetti x={1420} y={330} start={L[3]} seed={3} />
        <Badge x={1420} y={330} value="2" start={L[3]} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: time the gaps ----------
const GAP = 360 / 11;
const TX0 = 160, TX1 = 1760, TY = 750;
const tx = (t: number) => TX0 + (1600 * t) / 720;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 9 }, (_, i) => at(scene, i));
  // clock motion
  let h = 12, m = 0, ra = false;
  if (f < L[2]) { h = 12; m = 12 * ease(f, L[0], L[2] - L[0] - 6); }
  else {
    const sw = wd(scene, 2, 'half');
    const t = 180 + GAP * ease(f, sw, 50);
    h = Math.floor(t / 60) % 12 || 12; m = t % 60;
    ra = f < L[2] + 14 || f >= sw + 54;
    if (f < L[2] + 14) { h = 3; m = 0; }
  }
  const shown = f >= L[3] ? { h: 3, m: GAP * 1 + 0 } : { h, m };
  void shown;
  // timeline marks
  const gapAt: number[] = [];
  const gStart = wd(scene, 4, 'gap');
  gapAt[1] = wd(scene, 4, 'eight');
  gapAt[2] = wd(scene, 4, 'sixteen');
  gapAt[3] = wd(scene, 4, 'twenty-four');
  const so = wd(scene, 4, 'so');
  for (let g = 4; g <= 6; g++) gapAt[g] = so + (g - 4) * 8;
  const q0 = wd(scene, 5, 'eight', 0);
  const q1 = wd(scene, 5, 'only');
  const pul = (g: number) => q0 + ((g - 4) * (q1 - q0)) / 7;
  for (let g = 7; g <= 10; g++) gapAt[g] = pul(g);
  gapAt[11] = wd(scene, 5, 'gaps');
  const g11 = gapAt[11];
  const lbl = (g: number) => ['', '8/11', '16/11', '24/11'][g];
  const dotsL = [-1];
  void dotsL;
  const t300 = wd(scene, 4, 'three');
  const tl = L[4] + 2;
  const lineW = ease(f, tl, 22);
  const back = Array.from({ length: 11 }, (_, i) => i + 1);
  return (
    <>
      <Clock cx={480} cy={385} R={215} h={h} m={m} ra={ra} />
      {/* L1 rows */}
      <EqSplit x={960} y={170} size={64} end={L[3]} parts={[[W('minute hand:'), wd(scene, 0, 'minute', 1)], [T`6^\circ \text{ per min}`, wd(scene, 0, 'six')]]} />
      <EqSplit x={960} y={260} size={64} end={L[3]} parts={[[W('hour hand:'), wd(scene, 0, 'hour')], [W('½° per min'), wd(scene, 0, 'half')]]} />
      <EqSplit x={960} y={350} size={64} color={C.muted} end={L[3]} parts={[[T`6^\circ - \tfrac12^\circ =`, wd(scene, 1, 'gains')], [T`5\tfrac12^\circ \text{ per min}`, wd(scene, 1, 'five')]]} />
      <EqSplit x={960} y={440} size={64} end={L[3]} parts={[[W('minute hand gains'), wd(scene, 1, 'gains')], [W('11°'), wd(scene, 1, 'eleven')], [W('every 2 min'), wd(scene, 1, 'every')]]} />
      <EqSplit x={960} y={530} size={64} end={L[3]} parts={[[W('half a turn ='), wd(scene, 2, 'half')], [W('180°'), wd(scene, 2, 'eighty')]]} lastColor={VIO} />
      {/* L4 build */}
      <EqSplit x={960} y={180} size={56} color={C.muted} end={L[4]} parts={[[T`180^\circ \div 11^\circ \times 2 \text{ min}`, wd(scene, 3, 'takes')]]} />
      <EqSplit x={960} y={270} size={76} end={L[4]} parts={[[T`= \dfrac{360}{11}`, wd(scene, 3, 'over')], [T`\text{min}`, wd(scene, 3, 'minutes')]]} />
      <EqSplit x={960} y={470} size={76} end={INF} parts={[[T`= 32`, wd(scene, 3, 'thirty-two')], [T`\tfrac{8}{11}`, wd(scene, 3, 'eight')], [T`\text{min}`, wd(scene, 3, 'elevenths')]]} lastColor={GRN} start={wd(scene, 3, 'thirty-two')} />
      {/* timeline */}
      <div style={{ position: 'absolute', left: TX0, top: TY - 5, width: 1600 * lineW, height: 10, borderRadius: 5, background: MET, opacity: f >= tl ? 1 : 0 }} />
      <Label x={TX0} y={TY + 30} start={tl} size={50} weight={900} color={C.muted}>noon</Label>
      <Label x={TX1 - 60} y={TY + 30} start={tl} size={50} weight={900} color={C.muted}>midnight</Label>
      {/* 3:00 */}
      <Win from={t300} to={INF}>
        <div style={{ position: 'absolute', left: tx(180) - 18, top: TY - 18, width: 36, height: 36, borderRadius: '50%', background: OK, transform: `scale(${pop(f, t300)})` }} />
        <Label x={tx(180)} y={TY - 108} start={t300} size={50} weight={900} color={OK}>3:00</Label>
      </Win>
      {/* gap marks */}
      {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => {
        const st = gapAt[g];
        if (st === undefined || f < st) return null;
        const x = tx(180 + GAP * g);
        const last = g === 11;
        return (
          <div key={g}>
            <div style={{ position: 'absolute', left: x - (last ? 18 : 12), top: TY - (last ? 18 : 12), width: last ? 36 : 24, height: last ? 36 : 24, borderRadius: '50%', background: last && f >= wd(scene, 5, 'eighty-eight') ? OK : VIO, transform: `scale(${pop(f, st)})` }} />
            {g >= 4 && g <= 10 && (
              <Label x={x} y={TY - 66} start={pul(g)} end={pul(g) + 22} size={52} weight={900} color="#9aa1b3">✗</Label>
            )}
            {g <= 3 && (
              <Label x={x} y={g % 2 === 1 ? TY + 24 : TY - 96} start={st} size={50} weight={900} color={VIO}>{lbl(g)}</Label>
            )}
          </div>
        );
      })}
      <Label x={tx(180 + GAP * 11)} y={TY + 24} start={wd(scene, 5, 'eighty-eight')} end={L[6]} size={50} weight={900} color={OK}>88/11 = 8</Label>
      {/* L7 */}
      <EqSplit x={960} y={270} size={72} start={L[6]} end={L[7]} parts={[[T`11 \text{ gaps} =`, wd(scene, 6, 'eleven')], [T`6 \text{ hours}`, wd(scene, 6, 'six')]]} lastColor={GRN} />
      <Win from={wd(scene, 6, 'nine')} to={L[7]}>
        <Label x={tx(540)} y={TY - 108} start={wd(scene, 6, 'nine')} size={50} weight={900} color={OK}>9:00</Label>
      </Win>
      <Arrow x0={tx(540)} x1={1900} y={TY - 50} start={wd(scene, 6, 'six', 1)} end={L[7]} color={GRN} label="+6 hours" />
      {/* L8 */}
      <Arrow x0={tx(180)} x1={60} y={TY - 50} start={wd(scene, 7, 'eleven')} end={L[8]} color={VIO} label="11 gaps" />
      <Label x={110} y={TY - 165} start={wd(scene, 7, 'nine')} end={L[8]} size={50} weight={900} color={RED}>9 AM</Label>
      <Chip x={1450} y={580} start={wd(scene, 7, 'only')} end={L[8]} color={OK} size={56}>only 2</Chip>
      {/* L9 */}
      <Box x={950} y={170} w={930} start={L[8]} color={VIO} size={52}>
        Moments at a steady beat, but the beat is messy → find when the leftovers come out whole
      </Box>
      <span style={{ display: 'none' }}>{gStart}{g11}{back.length}</span>
    </>
  );
};

const Arrow: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; color: string; label: string }> = ({ x0, x1, y, start, end = INF, color, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 24);
  const x = x0 + (x1 - x0) * p;
  const dir = x1 > x0 ? 1 : -1;
  const left = Math.min(x0, x);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left, top: y - 5, width: Math.abs(x - x0), height: 10, borderRadius: 5, background: color }} />
      <div style={{ position: 'absolute', left: x - 14, top: y - 22, width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', [dir > 0 ? 'borderLeft' : 'borderRight']: `34px solid ${color}`, transform: `translateX(${dir > 0 ? 0 : -20}px)` }} />
      <div style={{ position: 'absolute', left: dir < 0 ? x0 - 340 : Math.min(1500, (x0 + x1) / 2 - 150), top: y - 76, fontSize: 50, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; dimAt: number; letter: string; val: string; l1: string; l2: string }> = ({ y, start, dimAt, letter, val, l1, l2 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - 0.55 * ease(f, dimAt, 10));
  return (
    <div style={{ position: 'absolute', left: 50, top: y, width: 860, height: 135, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      <div style={{ position: 'absolute', left: 20, top: 26, background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{letter} {val}</div>
      <div style={{ position: 'absolute', left: 216, top: 6, fontSize: 48, fontWeight: 800, lineHeight: 1.2, color: C.ink, whiteSpace: 'nowrap' }}>{l1}<br />{l2}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 6 }, (_, i) => at(scene, i));
  // L2: the 22 marks (n = -5 .. 16)
  const x0 = 1000, x1 = 1840, ty = 560;
  const px = (t: number) => x0 + ((x1 - x0) * t) / 720;
  const m0 = wd(scene, 1, 'twenty-two') - 2;
  const dEnd = L[2];
  // C strip: noon to next noon (24 h)
  const cs0 = 1000, cs1 = 1840, cy = 440;
  const cx24 = (h: number) => cs0 + ((cs1 - cs0) * h) / 24;
  const stopAt = wd(scene, 3, 'stop');
  return (
    <>
      <TrapCard y={150} start={wd(scene, 0, 'twenty-two')} dimAt={L[2]} letter="D" val="22" l1="every right angle," l2="whole minute or not" />
      <TrapCard y={300} start={wd(scene, 2, 'forty-four')} dimAt={L[3]} letter="E" val="44" l1="a whole day," l2="twice as many" />
      <TrapCard y={450} start={wd(scene, 3, 'four')} dimAt={L[4]} letter="C" val="4" l1="whole day: 3:00 and 9:00," l2="twice = 4" />
      <TrapCard y={600} start={wd(scene, 4, 'zero')} dimAt={INF} letter="A" val="0" l1="no right angle" l2="on the dot?" />
      {/* D: timeline of all 22 right angles */}
      <Win from={wd(scene, 0, 'every')} to={dEnd}>
        <div style={{ position: 'absolute', left: x0, top: ty - 5, width: x1 - x0, height: 10, borderRadius: 5, background: MET }} />
        <Label x={x0} y={ty + 100} start={0} size={50} weight={900} color={C.muted}>noon</Label>
        <Label x={1650} y={ty + 100} start={0} size={50} weight={900} color={C.muted} center={false}>midnight</Label>
        {Array.from({ length: 22 }, (_, i) => i - 5).map((n, i) => {
          const st = m0 + i * 4;
          if (f < st) return null;
          const t = 180 + GAP * n;
          const green = (n === 0 || n === 11) && f >= wd(scene, 1, 'only');
          return <div key={n} style={{ position: 'absolute', left: px(t) - (green ? 13 : 9), top: ty - (green ? 13 : 9), width: green ? 26 : 18, height: green ? 26 : 18, borderRadius: '50%', background: green ? OK : MET, transform: `scale(${pop(f, st)})` }} />;
        })}
        <Label x={px(180)} y={ty + 24} start={wd(scene, 1, 'only')} size={50} weight={900} color={OK}>3:00</Label>
        <Label x={px(540)} y={ty + 24} start={wd(scene, 1, 'only')} size={50} weight={900} color={OK}>9:00</Label>
        {/* brace over the 11 gaps */}
        <div style={{ position: 'absolute', left: px(180), top: ty - 70, width: px(540) - px(180), height: 24, borderTop: `6px solid ${VIO}`, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderRadius: '12px 12px 0 0', opacity: ease(f, wd(scene, 1, 'eleven'), 10) }} />
        <Label x={(px(180) + px(540)) / 2} y={ty - 140} start={wd(scene, 1, 'eleven')} size={50} weight={900} color={VIO}>11 gaps = 6 hours</Label>
        <EqSplit x={1400} y={190} size={80} center parts={[[T`11`, wd(scene, 1, 'eleven')], [T`+ 11`, wd(scene, 1, 'twice')], [T`= 22`, wd(scene, 1, 'twice') + 10]]} lastColor={RED} />
        <Label x={1400} y={310} start={wd(scene, 1, 'only')} size={56} weight={900} color={OK}>only 2 on the dot</Label>
      </Win>
      {/* E */}
      <Win from={wd(scene, 2, 'whole')} to={L[3]}>
        <EqSplit x={1400} y={250} size={84} center parts={[[T`22 \times 2`, wd(scene, 2, 'twenty-two')], [T`= 44`, wd(scene, 2, 'twice')]]} lastColor={RED} />
        <Label x={1400} y={420} start={wd(scene, 2, 'still')} size={56} weight={900} color={RED}>still needs whole minutes</Label>
      </Win>
      {/* C */}
      <Win from={wd(scene, 3, 'whole')} to={L[4]}>
        <div style={{ position: 'absolute', left: cs0, top: cy - 5, width: cs1 - cs0, height: 10, borderRadius: 5, background: MET }} />
        <Label x={cs0} y={cy + 110} start={0} size={50} weight={900} color={C.muted}>noon</Label>
        <Label x={cs1 - 80} y={cy + 110} start={0} size={50} weight={900} color={C.muted} center={false}>noon</Label>
        {[[3, '3:00', wd(scene, 3, 'three'), false], [9, '9:00', wd(scene, 3, 'nine'), false], [15, '3 AM', wd(scene, 3, 'both'), true], [21, '9 AM', wd(scene, 3, 'both') + 8, true]].map(([h, lab, st, morning], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx24(h as number) - 15, top: cy - 15, width: 30, height: 30, borderRadius: '50%', background: morning && f >= stopAt ? '#c9cdda' : OK, transform: `scale(${pop(f, st as number)})` }} />
            <Label x={cx24(h as number)} y={cy + 24} start={st as number} size={48} weight={900} color={morning && f >= stopAt ? C.muted : OK}>{lab as string}</Label>
            {morning && <Strike x={cx24(h as number) - 50} y={cy + 52} w={100} start={stopAt + 6} />}
          </div>
        ))}
        <div style={{ position: 'absolute', left: cx24(12) - 6, top: cy - 90, width: 12, height: 180 * ease(f, stopAt, 10), background: RED, borderRadius: 6 }} />
        <Label x={cx24(12)} y={cy - 160} start={stopAt} size={52} weight={900} color={RED}>stop at midnight</Label>
        <Label x={1420} y={180} start={wd(scene, 3, 'whole')} size={56} weight={900} color={C.ink}>noon to noon: a whole day</Label>
      </Win>
      <Strike x={262} y={552} w={232} start={stopAt + 4} end={INF} />
      {/* A */}
      <Win from={wd(scene, 4, 'zero')} to={L[5]}>
        <Chip x={1400} y={380} center start={wd(scene, 4, 'zero')} color={RED} soft size={120}>0 times?</Chip>
      </Win>
      <Win from={L[5] + 2} to={INF}>
        <Clock cx={1260} cy={400} R={140} h={3} m={0} numerals={false} ra />
        <Label x={1650} y={340} start={wd(scene, 5, 'three')} size={96} weight={900} color={OK}>3:00:<span style={{ opacity: ease(f, wd(scene, 5, 'zero'), 8) }}>00</span></Label>
        <Label x={1650} y={470} start={wd(scene, 5, 'seconds')} size={90} weight={900} color={OK}>✓</Label>
        <Label x={1650} y={600} start={wd(scene, 5, 'seconds')} size={50} weight={900} color={OK}>0 seconds</Label>
      </Win>
      <Strike x={256} y={650} w={330} start={wd(scene, 5, 'seconds') + 8} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={500} cy={470} R={300} h={12} m={0} />
    <VCard x={940} y={150} w={940} sz={48} m1={wd(scene, 0, 'noon')} m2={wd(scene, 1, 'opposite')} />
    <CornerIcon x={960} y={590} start={wd(scene, 1, 'straight')} straight s={260} label="180°?" />
    <Chip x={1450} y={720} start={wd(scene, 1, 'how')} color={VIO} size={60}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1100} sz={48} y={150} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 4 }, (_, i) => at(scene, i));
  const s6 = wd(scene, 2, 'six'), thr = wd(scene, 2, 'the', 1);
  const arcs: ArcD[] = [];
  if (f >= L[2]) {
    const p = ease(f, s6, 40);
    arcs.push({ a0: 0, a1: 180 * p, color: AMB }, { a0: 0, a1: -180 * p, color: VIO });
  }
  const done = f >= L[3];
  const hl: Record<number, string> = f >= L[2] ? { 0: GRN, 6: GRN } : {};
  void thr;
  return (
    <>
      <Clock cx={CX1} cy={CY1} R={R1} h={done ? 6 : 12} m={0} hl={hl} arcs={arcs} line={done} />
      <EqSplit x={1060} y={190} size={68} end={L[2]} parts={[[T`180^\circ \div 6^\circ =`, wd(scene, 0, 'eighty')], [T`30 \text{ ticks}`, wd(scene, 0, 'thirty')]]} />
      <EqSplit x={1060} y={300} size={68} end={L[2]} parts={[[T`30 \text{ ticks} =`, wd(scene, 0, 'or')], [T`6 \text{ numbers}`, wd(scene, 0, 'six')]]} lastColor={GRN} />
      <Box x={1020} y={430} w={860} start={wd(scene, 1, 'both')} end={L[2]} color={VIO} size={50}>Both hands on ticks, same ticks past a number → o&apos;clock only</Box>
      <Label x={1060} y={190} start={L[2]} end={L[3]} size={60} weight={900} color={AMB} center={false}>6 numbers either way</Label>
      <Win from={L[3]} to={INF}>
        <Confetti x={1450} y={330} start={L[3]} seed={6} />
        <Badge x={1450} y={330} value="1" start={L[3]} />
        <Label x={1450} y={500} start={L[3] + 6} size={64} weight={900} color={OK}>6:00</Label>
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wd(scene, 0, 'find')} end={L2} size={84} weight={900} color={VIO}>Find WHEN it happens.</Label>
      <Label x={960} y={380} start={wd(scene, 0, 'then')} end={L2} size={64} weight={800}>Then check which times are whole minutes.</Label>
      <Label x={960} y={190} start={wd(scene, 1, 'both')} end={L3 + 400} size={72} weight={900} color={GRN}>Both hands on ticks</Label>
      <Label x={960} y={290} start={wd(scene, 1, 'only')} end={L3 + 400} size={72} weight={900}>→ only 3:00 and 9:00</Label>
      <Win from={wd(scene, 1, 'three')} to={L3 + 400}>
        <Clock cx={640} cy={620} R={140} h={3} m={0} numerals={false} ra />
        <Label x={640} y={785} start={wd(scene, 1, 'three')} size={56} weight={900} color={OK}>3:00</Label>
      </Win>
      <Win from={wd(scene, 1, 'nine')} to={L3 + 400}>
        <Clock cx={1280} cy={620} R={140} h={9} m={0} numerals={false} ra />
        <Label x={1280} y={785} start={wd(scene, 1, 'nine')} size={56} weight={900} color={OK}>9:00</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have a fun afternoon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ticks': Ticks,
  'sol1-hour': Hour,
  'sol1-offset': Offset,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the clock at 12:00, a camera flash and a dashed "90°?" corner.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Snap', 'Every', <span key="u" style={{ color: RED }}>Minute!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Clock cx={290} cy={285} R={210} h={12} m={0} numerals={false} />
      <svg style={{ position: 'absolute', left: 470, top: -10, overflow: 'visible' }} width={180} height={150} viewBox="0 0 180 150">
        {[[-30, 20, -52, 4], [-6, -4, -10, -30], [26, -4, 38, -30], [54, 20, 78, 6]].map(([a, b, c, d], i) => (
          <line key={i} x1={90 + a} y1={50 + b} x2={90 + c} y2={50 + d} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        ))}
      </svg>
      <CameraIcon x={560} y={110} flash={0} size={150} />
      <div style={{ position: 'absolute', left: 6, top: 540, display: 'flex', alignItems: 'center', gap: 14 }}>
        <svg width={90} height={72} viewBox="0 0 150 120">
          <line x1={10} y1={110} x2={10} y2={0} stroke={AMB} strokeWidth={12} strokeDasharray="20 14" strokeLinecap="round" />
          <line x1={10} y1={110} x2={140} y2={110} stroke={AMB} strokeWidth={12} strokeDasharray="20 14" strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 84, fontWeight: 900, color: AMB }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
