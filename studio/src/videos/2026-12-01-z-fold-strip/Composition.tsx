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

export const SLUG = '2026-12-01-z-fold-strip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const TOPC = '#7b61ff';
const MIDC = '#555555';
const BOTC = '#0cc281';
const BANDC = '#ffd166';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i. */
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
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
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

const pulse = (f: number, s: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

/** Horizontal bracket x1..x2 at y with a label (below or above the line). */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; label?: React.ReactNode; side?: 'below' | 'above'; color?: string; size?: number; dashed?: boolean }> = ({
  x1, x2, y, start, end = INF, label, side = 'below', color = C.ink, size = 48, dashed = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const w = (x2 - x1) * p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x1, top: y - 3, width: w, height: 0, borderTop: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: x1 - 3, top: y - 14, width: 6, height: 28, borderRadius: 3, background: color }} />
      <div style={{ position: 'absolute', left: x1 + w - 3, top: y - 14, width: 6, height: 28, borderRadius: 3, background: color, opacity: p > 0.98 ? 1 : 0 }} />
      {label !== undefined && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: side === 'below' ? y + 20 : y - 20 - size * 1.25, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, lineHeight: 1.2, color, opacity: ease(f, start + 6, 10) }}>{label}</div>
      )}
    </div>
  );
};

// ---------- the Z side view ----------
type ZP = {
  a: number; c: number; u: number; x0: number; y: number; L?: number;
  hl?: [number, number, number]; dim?: [number, number, number]; band?: number; foldGlow?: number; W?: number; H?: number; sw?: number; g?: number;
};
const ZFold: React.FC<ZP> = ({ a, c, u, x0, y, L = 16, hl = [0, 0, 0], dim = [1, 1, 1], band = 0, foldGlow = 0, W = 1920, H = 1080, sw = 14, g = 34 }) => {
  const xr = x0 + L * u;
  const xt = x0 + (L - a) * u;
  const xb = x0 + c * u;
  const r = g / 2;
  const wT = sw + 10 * hl[0];
  const wM = sw + 12 * hl[1];
  const wB = sw + 10 * hl[2];
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {band > 0 && c > L - a && <rect x={xt} y={y - g - sw - 4} width={xb - xt} height={2 * g + 2 * sw + 8} rx={8} fill={BANDC} opacity={0.45 * band} />}
      {foldGlow > 0 && (
        <>
          <path d={`M ${xr} ${y - g} A ${r} ${r} 0 0 1 ${xr} ${y}`} fill="none" stroke={AMB} strokeWidth={36} opacity={0.55 * foldGlow} strokeLinecap="round" />
          <path d={`M ${x0} ${y} A ${r} ${r} 0 0 0 ${x0} ${y + g}`} fill="none" stroke={AMB} strokeWidth={36} opacity={0.55 * foldGlow} strokeLinecap="round" />
        </>
      )}
      <path d={`M ${x0} ${y + g} H ${xb}`} fill="none" stroke={BOTC} strokeWidth={wB} strokeLinecap="round" opacity={dim[2]} />
      <path d={`M ${x0} ${y} A ${r} ${r} 0 0 0 ${x0} ${y + g}`} fill="none" stroke={BOTC} strokeWidth={sw} strokeLinecap="round" opacity={dim[2]} />
      <path d={`M ${xt} ${y - g} H ${xr} A ${r} ${r} 0 0 1 ${xr} ${y}`} fill="none" stroke={TOPC} strokeWidth={wT} strokeLinecap="round" strokeLinejoin="round" opacity={dim[0]} />
      <path d={`M ${xr} ${y} H ${x0}`} fill="none" stroke={hl[1] > 0.05 ? '#222' : MIDC} strokeWidth={wM} strokeLinecap="round" opacity={dim[1]} />
    </svg>
  );
};

/** Points along the strip (side view, from the top flap's free end) for the tracing arrow. */
const zPoints = (a: number, c: number, u: number, x0: number, y: number, L = 16, g = 34) => {
  const xr = x0 + L * u;
  const r = g / 2;
  const pts: [number, number][] = [[x0 + (L - a) * u, y - g], [xr, y - g]];
  const n = 14;
  for (let k = 1; k <= n; k++) { const t = -Math.PI / 2 + (Math.PI * k) / n; pts.push([xr + r * Math.cos(t), y - r + r * Math.sin(t)]); }
  pts.push([x0, y]);
  for (let k = 1; k <= n; k++) { const t = -Math.PI / 2 - (Math.PI * k) / n; pts.push([x0 + r * Math.cos(t), y + r + r * Math.sin(t)]); }
  pts.push([x0 + c * u, y + g]);
  return pts;
};
const cum = (pts: [number, number][]) => {
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return d;
};
/** Amber trail + dot along the strip, progress 0..1 (by length). */
const Trace: React.FC<{ pts: [number, number][]; p: number; opacity?: number }> = ({ pts, p, opacity = 1 }) => {
  const d = cum(pts);
  const tot = d[d.length - 1];
  const s = p * tot;
  const out: [number, number][] = [pts[0]];
  let pos: [number, number] = pts[0];
  for (let i = 1; i < pts.length; i++) {
    if (d[i] <= s) { out.push(pts[i]); pos = pts[i]; } else {
      const t = (s - d[i - 1]) / (d[i] - d[i - 1]);
      pos = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      out.push(pos);
      break;
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <polyline points={out.map((q) => q.join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      <circle cx={pos[0]} cy={pos[1]} r={18} fill={AMB} stroke="#fff" strokeWidth={5} />
    </svg>
  );
};

/** "?" bracket above the drawn overlap [lo, hi] cm of a figure. */
const QBracket: React.FC<{ u: number; x0: number; y: number; lo: number; hi: number; start: number; end?: number; text?: string }> = ({ u, x0, y, lo, hi, start, end = INF, text = '?' }) => {
  const f = useCurrentFrame();
  const k = 1 + 0.08 * pulse(f, start, 30);
  return (
    <>
      <Bracket x1={x0 + lo * u} x2={x0 + hi * u} y={y - 84} start={start} end={end} color={VIO} />
      <Label x={x0 + ((lo + hi) / 2) * u} y={y - 84 - 100} start={start} end={end} size={84} weight={900} color={VIO}>
        <span style={{ display: 'inline-block', transform: `scale(${k})` }}>{text}</span>
      </Label>
    </>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['8', '12', '16', '20', '24'];
const QCard: React.FC<{ x?: number; y?: number; w: number; marks?: number[]; end?: number }> = ({ x = 60, y = 150, w, marks = [], end = INF }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (marks[i] === undefined ? <span>{children}</span> : <Mark on={marks[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * (1 - ease(f, end - 7, 7)) }}>
      A paper strip {mk(0, '40 cm long')} is {mk(1, 'folded at two places into a Z shape')}. The folded strip is {mk(2, '16 cm long')}, and {mk(3, 'no part sticks out past its ends')}. How long is the part of the folded strip that is {mk(4, 'three layers thick')}, in cm?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], 26);
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const OFF = { a: 14, c: 13 };
const Intro: SceneComponent = ({ scene }) => {
  const q = wf(scene, 0, 'three layer');
  return (
    <>
      <ZFold a={OFF.a} c={OFF.c} u={50} x0={560} y={500} />
      <QBracket u={50} x0={560} y={500 - 34 - 7 + 40} lo={2} hi={13} start={q} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const U = 50 - 16 * k, X0 = 560 + 620 * k, Y = 500 - 30 * k;
  const marks = [wf(scene, 1, 'forty'), wf(scene, 1, 'folded'), wf(scene, 2, 'sixteen'), wf(scene, 2, 'no part'), wf(scene, 3, 'three layers')];
  const pulses = sq(scene, 3, 'eight twelve sixteen twenty twenty');
  return (
    <>
      <ZFold a={OFF.a} c={OFF.c} u={U} x0={X0} y={Y} />
      <QCard w={1060} marks={marks} />
      <ChoiceRow x={60} y={600} start={20} pulses={pulses} />
      <Bracket x1={1180} x2={1180 + 16 * 34} y={470 + 34 + 7 + 30} start={marks[2]} label="16 cm" />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const U = 34 + 16 * k, X0 = 1180 - 620 * k, Y = 470 + 30 * k;
  const [tRuns, tRight, tFolds, , tLeft, tFolds2, tAgain, , tRight2] = sq(scene, 0, 'runs right folds back left folds again runs right', 'the strip');
  const pts = zPoints(OFF.a, OFF.c, 50, 560, 500);
  const d = cum(pts);
  const tot = d[d.length - 1];
  const idxAt = (n: number) => d[n] / tot;
  const pTopEnd = idxAt(1);
  const pMidEnd = idxAt(2 + 14 + 1);
  const pBotStart = idxAt(2 + 14 + 1 + 14);
  const p = interpolate(f, [tRuns, tRight + 14, tFolds + 8, tLeft + 6, tAgain, tRight2 + 14], [0, pTopEnd, pTopEnd, pMidEnd, pBotStart, 1], clamp);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = ease(f, wf(scene, 1, 'two folds'), 12) * pulse(f, wf(scene, 1, 'two folds'), 70);
  const yb = 500;
  return (
    <>
      <ZFold a={OFF.a} c={OFF.c} u={U} x0={X0} y={Y} foldGlow={f >= L2 ? Math.max(g, 0.25 * ease(f, L2, 20) * (1 - ease(f, L3, 12))) : 0} />
      <Label x={960} y={125} start={0} size={50} weight={800}>40 cm strip · folded into a Z · 16 cm long</Label>
      <Win from={tRuns - 8} to={L2}><Trace pts={pts} p={p} /></Win>
      <Bracket x1={560} x2={1360} y={yb + 34 + 7 + 30} start={wf(scene, 1, 'sixteen')} label="16 cm" />
      <Label x={450} y={yb - 24} start={wf(scene, 1, 'two folds')} size={48} color={AMB}>fold</Label>
      <Label x={1470} y={yb - 24} start={wf(scene, 1, 'two ends')} size={48} color={AMB}>fold</Label>
      <Win from={wf(scene, 1, 'nothing')} to={L3}>
        <div style={{ position: 'absolute', left: 560 - 40, top: yb - 62, width: 10, height: 124, borderRadius: 5, background: C.ink }} />
        <div style={{ position: 'absolute', left: 1360 + 30, top: yb - 62, width: 10, height: 124, borderRadius: 5, background: C.ink }} />
        <Label x={500} y={yb - 160} start={0} size={48}>no poking out</Label>
        <Label x={1400} y={yb - 160} start={0} size={48}>no poking out</Label>
      </Win>
      <QBracket u={50} x0={560} y={yb - 34 - 7 + 40} lo={2} hi={13} start={L3 + 6} text="?" />
      <Label x={960} y={yb - 34 - 7 - 255} start={wf(scene, 2, 'three layers')} size={60} weight={900}>3 layers = ?</Label>
    </>
  );
};

// ---------- pause (try1 / try2) ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} />
    <ChoiceRow x={60} y={650} />
    <ZFold a={OFF.a} c={OFF.c} u={30} x0={1300} y={190} />
    <Bracket x1={1300} x2={1300 + 480} y={190 + 34 + 7 + 26} start={0} label="16 cm" />
    <Countdown scene={scene} seconds={5} x={1550} y={590} tick={TICK} />
  </>
);

// ---------- sol1-middle ----------
const FY = 330;
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const cFlap = 13 - 3 * ease(f, 0, 30);
  const m = ease(f, 4, 12);
  const finger = ease(f, wf(scene, 0, 'runs'), 70);
  const [tTop, tBot] = [wf(scene, 2, 'top flap'), wf(scene, 2, 'bottom flap')];
  const hlT = pulse(f, tTop, 40), hlB = pulse(f, tBot, 40);
  const t4 = at(scene, 3);
  const [fortyF, minusF, sixteenF, isF, tfF] = sq(scene, 3, 'forty minus sixteen is twenty four');
  const flapsF = wf(scene, 3, 'twenty four', 0, 0, 1);
  return (
    <>
      <ZFold a={14} c={cFlap} u={50} x0={560} y={FY} hl={[hlT, m * (f < L3 ? 1 : 0.4), hlB]} />
      <Win from={wf(scene, 0, 'runs')} to={L2 + 30}>
        <div style={{ position: 'absolute', left: 560 + 800 * finger - 16, top: FY - 16, width: 32, height: 32, borderRadius: '50%', background: AMB, border: '5px solid #fff', boxShadow: '0 3px 10px rgba(0,0,0,0.25)' }} />
      </Win>
      <Label x={1440} y={FY - 30} center={false} start={wf(scene, 1, 'sixteen')} size={48} color={MIDC}>middle = 16 cm</Label>
      <Label x={1010} y={FY - 34 - 7 - 90} start={tTop} end={t4} size={48} color={TOPC}>top flap</Label>
      <Label x={810} y={FY + 34 + 7 + 22} start={tBot} end={t4} size={48} color={BOTC}>bottom flap</Label>
      {/* unfolded strip */}
      <Win from={t4} to={INF}>
        {[[560, 280, TOPC, 0], [840, 320, MIDC, 10], [1160, 200, BOTC, 20]].map(([x, w, col, d], i) => (
          <div key={i} style={{ position: 'absolute', left: x as number, top: 650, width: w as number, height: 56, background: col as string, borderRadius: i === 0 ? '28px 6px 6px 28px' : i === 2 ? '6px 28px 28px 6px' : 6, opacity: ease(f, t4 + (d as number), 10) }} />
        ))}
      </Win>
      <Bracket x1={840} x2={1160} y={625} side="above" start={sixteenF} label="16" />
      <Bracket x1={560} x2={840} y={736} start={flapsF} color={C.ink} />
      <Bracket x1={1160} x2={1360} y={736} start={flapsF} color={C.ink} />
      <Bracket x1={840} x2={1160} y={736} start={flapsF} color={C.ink} dashed label="24" />
      <EqSplit x={1420} y={600} parts={[[T`40`, fortyF], [T`-`, minusF], [T`16`, sixteenF], [T`=`, isF], [T`24`, tfF]]} />
    </>
  );
};

// ---------- sol1-overlap ----------
const FY2 = 330;
const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const u = 50, x0 = 560;
  // flap lengths: 14/10 -> 12/12 (line 8) -> 16/8 (line 9)
  const s8 = wf(scene, 7, 'twelve', 0, -6);
  const s9 = wf(scene, 8, 'any', 0, 0);
  const e1 = ease(f, s8, 26), e2 = ease(f, s9, 28);
  const a = 14 - 2 * e1 + 4 * e2;
  const c = 10 + 2 * e1 - 4 * e2;
  const bandOn = ease(f, wf(scene, 3, 'overlap', 0, 0, 1), 14);
  const tTopG = pulse(f, L(0) + 20, 50), tBotG = pulse(f, L(1) + 4, 50);
  const ghostIn = wf(scene, 2, 'twenty four');
  const slide = ease(f, L(3), 22);
  const gy = 590 - 110 * slide;
  const ghostO = ease(f, ghostIn, 10) * (1 - slide);
  const [twF, minusF, sxF] = sq(scene, 3, 'twenty four minus sixteen', 'length');
  const eightF = wf(scene, 6, 'eight');
  const end7 = lineEnd(scene, 6);
  const bx = x0 + ((16 - a) + c) * u / 2;
  const show8 = f >= L(5);
  const flapLabels = f >= wf(scene, 7, 'fourteen') && ease(f, s9, 28) < 0.05;
  const topLen = e2 > 0.5 ? 16 : e1 > 0.5 ? 12 : 14;
  const botLen = e2 > 0.5 ? 8 : e1 > 0.5 ? 12 : 10;
  return (
    <>
      <ZFold a={a} c={c} u={u} x0={x0} y={FY2} band={bandOn} hl={[Math.max(pulse(f, L(0) + 20, 50) * (f < L(1) ? 1 : 0), 0), 0, f >= L(1) && f < L(2) ? tBotG : 0]} />
      {/* track ruler */}
      <Win from={L(0)} to={L(4)}>
        <Bracket x1={x0} x2={x0 + 16 * u} y={470} start={L(0) + 2} label="16 cm" />
      </Win>
      <Label x={x0 + 16 * u - 10} y={FY2 - 34 - 7 - 90} start={L(0) + 24} end={L(1)} size={48} color={TOPC}>from the right fold</Label>
      {/* L2: stops */}
      <Win from={L(1) + 30} to={L(2)}>
        <div style={{ position: 'absolute', left: x0 - 42, top: FY2 - 34 - 24, width: 10, height: 48, borderRadius: 5, background: RED }} />
        <div style={{ position: 'absolute', left: x0 + 16 * u + 32, top: FY2 + 34 - 24, width: 10, height: 48, borderRadius: 5, background: RED }} />
        <Label x={x0 - 140} y={FY2 - 34 - 30} start={0} size={48} color={RED}>stop</Label>
        <Label x={x0 + 16 * u + 120} y={FY2 + 34 - 30} start={0} size={48} color={RED}>stop</Label>
      </Win>
      {/* L3: ghost row */}
      <div style={{ position: 'absolute', inset: 0, opacity: ghostO, transform: `translateY(${-(110 * slide)}px)` }}>
        <div style={{ position: 'absolute', left: x0, top: 590, width: 14 * u, height: 48, background: TOPC, borderRadius: '24px 6px 6px 24px', opacity: 0.9 }} />
        <div style={{ position: 'absolute', left: x0 + 14 * u, top: 590, width: 10 * u, height: 48, background: BOTC, borderRadius: '6px 24px 24px 6px', opacity: 0.9 }} />
        <div style={{ position: 'absolute', left: x0 + 16 * u, top: 584, width: 8 * u, height: 60, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 14, opacity: ease(f, wf(scene, 2, 'fit'), 10) }} />
        <Label x={x0 + 12 * u} y={656} start={ghostIn} size={56} weight={900}>24 cm</Label>
        <Label x={x0 + 20 * u} y={656} start={wf(scene, 2, 'fit')} size={48} color={RED}>sticks out</Label>
      </div>
      <EqSplit x={1430} y={290} parts={[[T`24`, twF], [T`-`, minusF], [T`16`, sxF]]} />
      {/* L5 cross-section */}
      <Win from={L(4)} to={INF}>
        <div style={{ position: 'absolute', left: x0 + 8 * u - 2 - 100, top: FY2 - 62, width: 4, height: 124, background: C.ink, opacity: f < L(7) ? 1 : 0 }} />
        {[[FY2 - 34, TOPC], [FY2, MIDC], [FY2 + 34, BOTC]].map(([yy, col], i) => (
          <div key={i} style={{ position: 'absolute', left: x0 + 8 * u - 100 - 14, top: (yy as number) - 14, width: 28, height: 28, borderRadius: '50%', background: col as string, border: '4px solid #fff', opacity: f < L(7) ? 1 : 0 }} />
        ))}
      </Win>
      <Label x={bx} y={FY2 - 34 - 7 - 110} start={L(4) + 4} end={L(5)} size={52} weight={900}>3 layers</Label>
      <Label x={bx} y={FY2 - 34 - 7 - 110} start={L(5)} end={eightF} size={52} weight={900}>3-layer part = ?</Label>
      {/* reveal */}
      {show8 && (
        <ChoiceRow x={300} y={745} start={L(5)} greenAt={eightF} />
      )}
      <Label x={bx} y={FY2 - 34 - 7 - 110} start={eightF} end={L(7)} size={56} weight={900} color={OK}>8 cm</Label>
      <Label x={bx} y={FY2 + 34 + 7 + 22} start={L(7)} size={56} weight={900} color={OK}>8 cm</Label>
      <Chip x={1430} y={400} start={eightF} color={OK} size={64}>= 8 cm</Chip>
      <Confetti x={1560} y={420} start={end7} seed={5} />
      <Chime start={end7} />
      {/* L8-L9 flap lengths */}
      {flapLabels && (
        <>
          <Label x={x0 + (16 - a / 2) * u} y={FY2 - 34 - 7 - 66} start={wf(scene, 7, 'fourteen')} size={56} weight={900} color={TOPC}>{topLen}</Label>
          <Label x={x0 - 80} y={FY2 + 34 - 30} start={wf(scene, 7, 'ten')} size={56} weight={900} color={BOTC}>{botLen}</Label>
        </>
      )}
      <Label x={960} y={650} start={wf(scene, 8, 'neither')} size={56} weight={900} color={C.ink}>each flap ≤ 16</Label>
    </>
  );
};

// ---------- sol2 ----------
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const x0 = 560, u = 50, y = 470;
  const cellsIn = wf(scene, 0, 'every spot');
  const midF = wf(scene, 1, 'middle covers');
  const startF = wf(scene, 1, 'start');
  const endF = wf(scene, 1, 'ends', 0, 8);
  const mark = wf(scene, 2, 'two layers');
  const thirdF = wf(scene, 2, 'third');
  const cnt = (k: number) => {
    let n = 0;
    if (f >= midF + (k / 15) * 22) n++;
    if (k >= 2 && f >= startF + ((15 - k) / 13) * (endF - startF)) n++;
    if (k < 10 && f >= startF + (k / 9) * (endF - startF)) n++;
    return f < thirdF ? Math.min(n, 2) : n;
  };
  const t2 = wf(scene, 3, 'two times'), t16 = wf(scene, 3, 'sixteen', 0, 0, 1), t32 = wf(scene, 3, 'thirty');
  const [a4, m4, th32, i4] = [wf(scene, 4, 'forty', 0, 0, 1), wf(scene, 4, 'minus'), wf(scene, 4, 'thirty'), wf(scene, 4, 'is', 0, 0, 1)];
  return (
    <>
      <ZFold a={14} c={10} u={u} x0={x0} y={FY} band={ease(f, mark, 16)} />
      {/* cells */}
      <Win from={cellsIn} to={L6}>
        {Array.from({ length: 16 }, (_, k) => {
          const n = cnt(k);
          const inband = k >= 2 && k < 10;
          const marked = f >= mark;
          const bg = marked ? (inband ? 'rgba(245,159,10,0.40)' : 'rgba(60,131,246,0.18)') : n === 0 ? 'transparent' : '#fff';
          const bd = marked ? (inband ? AMB : '#9db8e8') : '#cfd4e2';
          return (
            <div key={k} style={{ position: 'absolute', left: x0 + k * u + 2, top: y, width: u - 4, height: 66, boxSizing: 'border-box', borderRadius: 10, background: bg, border: `4px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: marked && inband ? '#9a5b00' : C.ink }}>
              {n > 0 ? n : ''}
            </div>
          );
        })}
      </Win>
      <Label x={x0 + 8 * u} y={y + 76} start={cellsIn + 6} end={L6} size={48} color={C.muted}>layers on each cm</Label>
      <Label x={1430} y={FY - 30} center={false} start={wf(scene, 1, 'twenty four')} end={L3} size={56} weight={900}><Tex tex={T`24 > 16`} size={56} /></Label>
      <Chip x={1430} y={440} start={mark} end={L6} soft color="#3c83f6" size={48}>2 layers</Chip>
      <Chip x={1430} y={525} start={wf(scene, 2, 'third')} end={L6} soft color={AMB} size={48}>3 layers</Chip>
      <EqSplit x={x0} y={640} end={L6} parts={[[T`2`, t2], [T`\times`, wf(scene, 3, 'times', 0, 0, 0)], [T`16`, t16], [T`=`, t32 - 8], [T`32`, t32]]} />
      <EqSplit x={x0} y={730} end={L6} parts={[[T`40`, a4], [T`-`, m4], [T`32`, th32], [T`=`, i4], [T`8`, wf(scene, 4, 'eight')]]} lastColor={OK} />
      <Label x={x0 + 8 * u} y={FY - 34 - 7 - 110} start={wf(scene, 4, 'eight')} end={L6} size={56} weight={900} color={OK}>8 cm</Label>
      <Chip x={1330} y={735} start={wf(scene, 4, 'same')} end={L6} color={OK} size={56}>Same answer!</Chip>
      {/* L6 card */}
      <Card x={360} y={460} w={1200} h={330} start={L6} color={GRN} />
      <Label x={960} y={490} start={L6 + 4} size={60} weight={900} color={GRN}>When to pick it</Label>
      <Label x={960} y={590} start={wf(scene, 5, 'folded')} size={52} weight={800}>folded or stacked paper</Label>
      <Label x={960} y={680} start={wf(scene, 5, 'count')} size={52} weight={800}>count layers, match the length</Label>
    </>
  );
};

// ---------- traps ----------
const TF = { u: 30, x0: 1340, y: 270 };
const TrapHead: React.FC<{ letter: string; value: string; s1: number; s2: number; strike?: number; end?: number }> = ({ letter, value, s1, s2, strike = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s1 || f >= end) return null;
  const sk = ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: 120, top: 190, transform: `scale(${pop(f, s1)})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 36px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span>{letter}</span>
      <span style={{ opacity: ease(f, s2, 8) }}>· {value}</span>
      <div style={{ position: 'absolute', left: 14, top: '50%', width: `${sk * 100 - 4}%`, height: 10, marginTop: -5, borderRadius: 5, background: C.ink, transform: 'rotate(-3deg)' }} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const { u, x0, y } = TF;
  // figure state
  const bandC = f >= wf(scene, 1, 'three layers') ? 1 : 0;
  let a = 14, c = 10, band = 0;
  let hl: [number, number, number] = [0, 0, 0];
  let dim: [number, number, number] = [1, 1, 1];
  if (f >= L(0) && f < L(2)) { band = bandC ? ease(f, wf(scene, 1, 'three layers'), 14) : 0; }
  else if (f >= L(2) && f < L(4)) {
    if (f < L(3) + 20) { hl = [pulse(f, wf(scene, 2, 'flaps'), 50), 0, pulse(f, wf(scene, 2, 'flaps'), 50)]; }
    else { band = ease(f, wf(scene, 3, 'overlap'), 14); dim = [0.35, 0.35, 0.35]; }
  } else if (f >= L(4) && f < L(6)) { band = f >= L(5) ? ease(f, L(5), 14) : 0; }
  else if (f >= L(6)) {
    const e = ease(f, wf(scene, 6, 'split'), 24);
    a = 14 - 2 * e; c = 10 + 2 * e;
    band = f >= wf(scene, 7, 'share') ? ease(f, wf(scene, 7, 'share'), 14) : 0;
  }
  const cardEnds = [L(2), L(4), L(6), INF];
  const cardStarts = [L(0), L(2), L(4), L(6)];
  const reasons = [
    [L(0) + 30, 'The whole folded strip, not just the thick part.'],
    [L(1), 'Only the overlap is the thick part.'],
    [L(2) + 30, 'The two flaps added together.'],
    [L(3), 'But the flaps are longer than the track.'],
    [L(4) + 30, 'Cutting the whole strip in half.'],
    [L(5), 'Halving ignores the 16 cm length.'],
    [L(6) + 30, 'Split the flaps evenly and take one flap.'],
    [L(7), 'But the overlap is only what the flaps share.'],
  ] as [number, string][];
  const letters = [
    { l: 'C', v: '16', s1: wf(scene, 0, 'choice c'), s2: wf(scene, 0, 'sixteen'), st: L(1) + 20 },
    { l: 'E', v: '24', s1: wf(scene, 2, 'choice e'), s2: wf(scene, 2, 'twenty four'), st: L(3) + 20 },
    { l: 'D', v: '20', s1: wf(scene, 4, 'choice d'), s2: wf(scene, 4, 'twenty'), st: L(5) + 10 },
    { l: 'B', v: '12', s1: wf(scene, 6, 'choice b'), s2: wf(scene, 6, 'twelve'), st: L(7) + 6 },
  ];
  const cut = wf(scene, 4, 'cut');
  const half = wf(scene, 4, 'half');
  return (
    <>
      <ZFold a={a} c={c} u={u} x0={x0} y={y} band={band} hl={hl} dim={dim} sw={12} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <Card x={80} y={150} w={1120} h={330} start={cardStarts[k]} end={cardEnds[k]} />
          <TrapHead letter={letters[k].l} value={letters[k].v} s1={letters[k].s1} s2={letters[k].s2} strike={letters[k].st} end={cardEnds[k]} />
          {[2 * k, 2 * k + 1].map((j) => (
            <Label key={j} x={120} y={330} w={1040} center={false} start={reasons[j][0]} end={j % 2 === 0 ? L(2 * k + 1) : cardEnds[k]} size={50} weight={700}>{reasons[j][1]}</Label>
          ))}
        </div>
      ))}
      {/* C: bracket and layer digits */}
      <Win from={L(0)} to={L(2)}>
        <Bracket x1={x0} x2={x0 + 16 * u} y={y - 84} side="above" start={wf(scene, 0, 'folded')} label="16 cm" color={RED} />
        <Label x={x0 + 1 * u} y={y + 62} start={wf(scene, 1, 'two')} size={52} weight={900} color="#3c83f6">2</Label>
        <Label x={x0 + 6 * u} y={y + 62} start={wf(scene, 1, 'three layers')} size={52} weight={900} color="#9a5b00">3</Label>
        <Label x={x0 + 13 * u} y={y + 62} start={wf(scene, 1, 'two')} size={52} weight={900} color="#3c83f6">2</Label>
      </Win>
      {/* E */}
      <Label x={120} y={620} center={false} start={wf(scene, 2, 'two flaps')} end={L(4)} size={52} weight={800}>top flap + bottom flap = 24</Label>
      {/* D */}
      <Win from={L(4)} to={L(6)}>
        <div style={{ position: 'absolute', left: 120, top: 640, width: 240, height: 48, background: TOPC, borderRadius: '24px 4px 4px 24px', opacity: ease(f, wf(scene, 4, 'forty'), 10) }} />
        <div style={{ position: 'absolute', left: 360, top: 640, width: 240, height: 48, background: BOTC, borderRadius: '4px 24px 24px 4px', opacity: ease(f, half, 10) }} />
        <div style={{ position: 'absolute', left: 357, top: 620, height: 90, borderLeft: `6px dashed ${RED}`, opacity: ease(f, cut, 8) }} />
        <Label x={360} y={560} start={wf(scene, 4, 'forty')} size={52} weight={800}>40 cm</Label>
      </Win>
      <EqSplit x={680} y={625} end={L(6)} parts={[[T`40`, wf(scene, 4, 'forty'), ], [T`\div 2`, half], [T`=`, half + 10], [T`20`, half + 14]]} />
      {/* B */}
      <Label x={120} y={620} center={false} start={wf(scene, 6, 'took')} end={L(7)} size={52} weight={800}>one flap = 12</Label>
      <Win from={wf(scene, 6, 'twelve', 0, 0, 1)} to={L(7)}>
        <Label x={x0 + (16 - 6) * u} y={y - 34 - 7 - 70} start={0} size={48} weight={900} color={TOPC}>12</Label>
        <Label x={x0 + 6 * u} y={y + 34 + 7 + 8} start={0} size={48} weight={900} color={BOTC}>12</Label>
      </Win>
      <EqSplit x={120} y={620} parts={[[T`12`, wf(scene, 7, 'twelve')], [T`+`, wf(scene, 7, 'plus')], [T`12`, wf(scene, 7, 'twelve', 0, 0, 1)], [T`-`, wf(scene, 7, 'minus')], [T`16`, wf(scene, 7, 'sixteen')], [T`=`, wf(scene, 7, 'eight') - 8], [T`8`, wf(scene, 7, 'eight')]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ marks?: number[] }> = ({ marks = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (marks[i] === undefined ? <span>{children}</span> : <Mark on={marks[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A strip {mk(0, '50 cm long')} is folded into a Z {mk(1, '18 cm long')}. {mk(2, 'No part sticks out')} past its ends. How long is the {mk(3, '3-layer part')}?
    </div>
  );
};
const VAR = { a: 13, c: 14, L: 18, u: 30, x0: 1260, y: 330 };
const Variant: SceneComponent = ({ scene }) => {
  const e = wf(scene, 0, 'eighteen');
  const marks = [wf(scene, 0, 'fifty'), e, wf(scene, 1, 'no part'), wf(scene, 1, 'three layer')];
  return (
    <>
      <VCard marks={marks} />
      <ZFold a={VAR.a} c={VAR.c} L={VAR.L} u={VAR.u} x0={VAR.x0} y={VAR.y} />
      <Bracket x1={VAR.x0} x2={VAR.x0 + VAR.L * VAR.u} y={VAR.y + 34 + 7 + 26} start={e} label="18 cm" />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <ZFold a={VAR.a} c={VAR.c} L={VAR.L} u={28} x0={1290} y={190} />
    <Bracket x1={1290} x2={1290 + 18 * 28} y={190 + 34 + 7 + 26} start={0} label="18 cm" />
    <Countdown scene={scene} seconds={5} x={1480} y={625} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const u = 44, x0 = 564, y = FY;
  const bx = x0 + 8 * u;
  const [fiftyF, minusF, eighteenF, isF] = sq(scene, 0, 'fifty minus eighteen leaves', 'middle layer is eighteen');
  const [t32, tm, t18] = sq(scene, 1, 'thirty two minus eighteen', 'extra');
  const end4 = lineEnd(scene, 3);
  const w4 = wf(scene, 3, 'fourteen');
  const two = wf(scene, 4, 'two times'), e18 = wf(scene, 4, 'eighteen'), t36 = wf(scene, 4, 'thirty six'), f50 = wf(scene, 4, 'fifty');
  const t36b = wf(scene, 4, 'thirty six', 0, 0, 1), f14 = wf(scene, 4, 'fourteen');
  return (
    <>
      <ZFold a={17} c={15} L={18} u={u} x0={x0} y={y} band={ease(f, wf(scene, 1, 'overlap'), 14)} hl={[pulse(f, L(0) + 120, 40), 0, pulse(f, L(0) + 120, 40)]} />
      <Bracket x1={x0} x2={x0 + 18 * u} y={y + 34 + 7 + 26} start={wf(scene, 0, 'eighteen')} label="18 cm" />
      <EqSplit x={1440} y={290} parts={[[T`50`, fiftyF], [T`-`, minusF], [T`18`, eighteenF], [T`=`, isF - 2], [T`32`, wf(scene, 0, 'thirty')]]} />
      <EqSplit x={1440} y={390} parts={[[T`32`, t32], [T`-`, tm], [T`18`, t18]]} />
      <Label x={bx} y={y - 34 - 7 - 110} start={L(2)} end={w4} size={56} weight={900}>thick part = ?</Label>
      <Label x={bx} y={y - 34 - 7 - 110} start={w4} size={60} weight={900} color={OK}>14 cm</Label>
      <Chip x={1440} y={490} start={w4} color={OK} size={64}>= 14 cm</Chip>
      <Confetti x={1620} y={520} start={end4} seed={7} />
      <Chime start={end4} />
      <EqSplit x={x0} y={600} parts={[[T`2`, two], [T`\times`, two + 6], [T`18`, e18], [T`=`, t36 - 8], [T`36`, t36]]} />
      <EqSplit x={x0} y={690} parts={[[T`50`, f50], [T`-`, f50 + 12], [T`36`, t36b], [T`=`, f14 - 8], [T`14`, f14]]} lastColor={OK} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <ZFold a={14} c={10} u={50} x0={560} y={FY} band={ease(f, wf(scene, 0, 'overlap'), 14)} />
        <Label x={1440} y={FY - 30} center={false} start={wf(scene, 0, 'middle layer')} size={48} color={MIDC}>folded length</Label>
        <Label x={860} y={FY - 34 - 7 - 110} start={wf(scene, 0, 'extra')} size={52} weight={900} color="#9a5b00">flaps' extra</Label>
        <Label x={960} y={540} start={wf(scene, 1, 'overlap')} size={56} weight={800}>overlap = flap total − track length</Label>
        <Label x={960} y={650} start={wf(scene, 1, 'two')} size={56} weight={800} color={GRN}>layers: 2 everywhere + a third on the overlap</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Fold your own Z. Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-middle': Middle,
  'sol1-overlap': Overlap,
  sol2: Layers,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale Z with "?" over the middle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Where's It", <span key="u" style={{ color: RED }}>Thickest?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 20, width: 660, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>40 cm strip</div>
      <ZFold a={14} c={13} u={36} x0={42} y={290} W={660} H={560} sw={22} g={52} />
      <div style={{ position: 'absolute', left: 42 + 2 * 36, top: 112, width: 11 * 36, textAlign: 'center', fontSize: 110, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      <div style={{ position: 'absolute', left: 42, top: 372, width: 16 * 36, borderTop: `8px solid ${C.ink}` }} />
      <div style={{ position: 'absolute', left: 42, top: 390, width: 16 * 36, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>16 cm</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
