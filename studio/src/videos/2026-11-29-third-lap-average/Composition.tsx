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

export const SLUG = '2026-11-29-third-lap-average';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([t, fr]) => t.split('-').map((x): [string, number] => [x, fr]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);



const TEAL = C.primary;
const GAPC = 'rgba(245, 159, 10, 0.22)';
const GREY = '#b6bccb';

// ---------- the track (stadium, not to scale on purpose) ----------
const TP = 2 * 700 + 2 * Math.PI * 170;
const trackPt = (t: number): [number, number] => {
  const R = 170, S = 700, cx = 550, cy = 200;
  const arc = Math.PI * R;
  let d = (((t % 1) + 1) % 1) * TP;
  if (d < S / 2) return [cx + d, cy + R];
  d -= S / 2;
  if (d < arc) { const a = Math.PI / 2 - d / R; return [cx + S / 2 + R * Math.cos(a), cy + R * Math.sin(a)]; }
  d -= arc;
  if (d < S) return [cx + S / 2 - d, cy - R];
  d -= S;
  if (d < arc) { const a = -Math.PI / 2 - d / R; return [cx - S / 2 + R * Math.cos(a), cy + R * Math.sin(a)]; }
  d -= arc;
  return [cx - S / 2 + d, cy + R];
};

type TrackProps = {
  cx: number; cy: number; s: number; accent?: string; runner?: number; hideRunner?: boolean;
  tags?: [string, string, string]; tagStarts?: [number, number, number]; pulse3?: number; lap3Color?: string;
  pill?: { text: string; start: number; size?: number }; glow?: boolean; infield?: React.ReactNode;
};
const Track: React.FC<TrackProps> = ({ cx, cy, s, accent = TEAL, runner = 0, hideRunner = false, tags, tagStarts = [0, 0, 0], pulse3 = INF, lap3Color = VIO, pill, glow = false, infield }) => {
  const f = useCurrentFrame();
  const [rx, ry] = trackPt(runner);
  const hw = 550 * s, hh = 200 * s;
  const pos: [number, number][] = [[cx - hw * 0.55, cy - hh - 55], [cx + hw * 0.55, cy - hh - 55], [cx + hw * 0.55, cy + hh + 55]];
  return (
    <>
      <div style={{ position: 'absolute', left: cx - hw, top: cy - hh, width: 1100, height: 400, transform: `scale(${s})`, transformOrigin: '0 0', filter: glow ? `drop-shadow(0 0 18px ${VIO})` : undefined }}>
        <svg width={1100} height={400} viewBox="0 0 1100 400">
          <rect x={0} y={0} width={1100} height={400} rx={200} fill="#e4e6ec" />
          <rect x={60} y={60} width={980} height={280} rx={140} fill={C.bg} stroke="#d5d9e3" strokeWidth={4} />
          <rect x={30} y={30} width={1040} height={340} rx={170} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="30 24" />
          <rect x={543} y={340} width={14} height={60} fill="#fff" stroke={C.muted} strokeWidth={3} />
          {!hideRunner && <circle cx={rx} cy={ry} r={26} fill={accent} stroke="#fff" strokeWidth={7} />}
        </svg>
      </div>
      {infield && <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}>{infield}</div>}
      {pill && f >= pill.start - 1 && (
        <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${pop(f, pill.start)})`, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${accent}`, color: C.ink, borderRadius: 999, padding: '6px 34px', fontSize: pill.size ?? 56, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>{pill.text}</div>
      )}
      {tags && tags.map((t, i) => {
        if (!t || f < tagStarts[i] - 1) return null;
        const last = i === 2;
        const pls = last && f >= pulse3 ? 1 + 0.07 * Math.sin((f - pulse3) / 4) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: pos[i][0], top: pos[i][1], transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, tagStarts[i])) * pls})`, whiteSpace: 'nowrap',
            background: last ? lap3Color : '#fff', color: last ? '#fff' : C.ink, border: `4px solid ${last ? lap3Color : accent}`, borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{t}</div>
        );
      })}
    </>
  );
};

// ---------- the time strip (to scale) ----------
type Seg = { dy?: number; t0: number; t1: number; color: string; label: string; start: number; end?: number; pulse?: number; kind?: 'seg' | 'gap' | 'ghost'; red?: boolean };
const BAR = 60;
const TimeStrip: React.FC<{ x0: number; y: number; pps: number; segs: Seg[]; budget?: { secs: number; start: number; label: string; end?: number }; left?: { t0: number; t1: number; start: number; label: string; end?: number }; limit?: number; ticks?: boolean }> = ({
  x0, y, pps, segs, budget, left, limit, ticks = true,
}) => {
  const f = useCurrentFrame();
  const vis = (s: { start: number; end?: number }) => f >= s.start - 1 && (s.end === undefined || f < s.end);
  const main = segs.filter((s) => s.kind !== 'ghost' && s.kind !== 'gap' && vis(s));
  const maxT = Math.max(0, ...main.map((s) => s.t1), left && vis(left) ? left.t1 : 0);
  return (
    <>
      {ticks && maxT > 0 && Array.from({ length: Math.floor(maxT) + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x0 + k * pps - 2, top: y + BAR + 4, width: 4, height: 16, borderRadius: 2, background: MET }} />
      ))}
      {segs.map((s, i) => {
        if (!vis(s)) return null;
        const gr = ease(f, s.start, 14);
        const w = (s.t1 - s.t0) * pps * gr;
        const dy = s.dy ?? (s.kind === 'ghost' ? -96 : 0);
        const pl = s.pulse !== undefined && f >= s.pulse ? Math.sin(Math.PI * Math.min(1, (f - s.pulse) / 34)) : 0;
        const gap = s.kind === 'gap';
        const fo = s.end === undefined ? 1 : 1 - ease(f, s.end - 7, 7);
        const redFrom = s.red && limit !== undefined && s.t1 > limit ? (Math.max(s.t0, limit) - s.t0) * pps : -1;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + s.t0 * pps, top: y + dy, width: w, height: BAR, boxSizing: 'border-box', borderRadius: 10, opacity: fo,
            background: gap ? GAPC : s.kind === 'ghost' ? GREY : s.color, border: gap ? `5px dashed ${AMB}` : 'none', transform: `scaleY(${1 + 0.22 * pl})`, boxShadow: pl > 0.05 ? `0 0 ${24 * pl}px ${s.color}` : 'none' }}>
            {redFrom >= 0 && <div style={{ position: 'absolute', left: Math.min(redFrom, w), top: 0, width: Math.max(0, w - redFrom), height: BAR, borderRadius: 10, background: RED }} />}
            <div style={{ position: 'absolute', left: 0, top: 0, width: (s.t1 - s.t0) * pps, height: BAR, display: 'flex', alignItems: 'center', justifyContent: 'center', color: gap ? AMB : '#fff', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s.start + 8, 8) }}>{s.label}</div>
          </div>
        );
      })}
      {left && vis(left) && (
        <>
          <div style={{ position: 'absolute', left: x0 + left.t0 * pps - 4, top: y - 6, width: (left.t1 - left.t0) * pps * ease(f, left.start, 12) + 8, height: BAR + 12, boxSizing: 'border-box', borderRadius: 14, border: `6px dashed ${VIO}`, background: VT, boxShadow: `0 0 ${14 + 12 * Math.sin((f - left.start) / 5)}px ${VIO}` }} />
          <div style={{ position: 'absolute', left: x0 + (budget ? budget.secs : left.t1) * pps + 24, top: y + 2, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, left.start + 6, 10) }}>{left.label}</div>
        </>
      )}
      {budget && vis(budget) && (
        <>
          <div style={{ position: 'absolute', left: x0, top: y - 31, width: budget.secs * pps * ease(f, budget.start, 20), height: 6, borderRadius: 3, background: C.ink }} />
          <div style={{ position: 'absolute', left: x0 - 3, top: y - 42, width: 6, height: 28, borderRadius: 3, background: C.ink, opacity: ease(f, budget.start, 6) }} />
          <div style={{ position: 'absolute', left: x0 + budget.secs * pps - 3, top: y - 42, width: 6, height: 28, borderRadius: 3, background: C.ink, opacity: ease(f, budget.start + 18, 6) }} />
          <div style={{ position: 'absolute', left: x0 + budget.secs * pps + 24, top: y - 62, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, budget.start + 10, 10) }}>{budget.label}</div>
        </>
      )}
    </>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m2b?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Pia runs {mk(m1, '3 laps')} of a track. She runs the {mk(m2, 'first lap at 4 meters per second')} and the {mk(m2b, 'second lap at 6 meters per second')}. How fast must she run the third lap so that {mk(m3, 'her average speed for all 3 laps is 6 meters per second')}?
    </div>
  );
};
const CHOICES = ['6', '8', '10', '12', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center', ...fadeUp(f, start, 8) }}>
      <div style={{ fontSize: size, fontWeight: 800, color: C.muted, marginRight: 4 }}>m/s</div>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Big: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 140, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 40, padding: '6px 54px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Track cx={960} cy={470} s={1} runner={0.002 + (f / scene.frames) * 0.3} tags={['Lap 1: 4 m/s', 'Lap 2: 6 m/s', 'Lap 3: ? m/s']} pulse3={wf(scene, 0, 'how fast')}
      pill={{ text: 'Average: 6 m/s', start: wf(scene, 0, 'six', 0, 0, 0) }} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['six', 'eight', 'ten', 'twelve', 'sixteen'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Track cx={960 - 440 * k} cy={470 - 50 * k} s={1 - 0.4 * k} runner={0.002} tags={['Lap 1: 4 m/s', 'Lap 2: 6 m/s', 'Lap 3: ? m/s']} pill={{ text: 'Average: 6 m/s', start: -50, size: 48 }} />
      <QCard x={960} y={150} w={900} sz={48} m1={wf(scene, 1, 'three laps')} m2={wf(scene, 2, 'first lap')} m2b={wf(scene, 2, 'second lap')} m3={wf(scene, 3, 'average speed')} />
      <ChoiceRow x={120} y={750} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = sq(scene, 0, 'every same length');
  const f = useCurrentFrame();
  const glow = (t: number) => f >= t && f < t + 45;
  return (
    <>
      <Label x={960} y={160} start={0} size={64} weight={900}>What we know</Label>
      <Track cx={420} cy={380} s={0.3} hideRunner glow={glow(g[0])} />
      <Track cx={960} cy={380} s={0.3} hideRunner glow={glow(g[1])} />
      <Track cx={1500} cy={380} s={0.3} hideRunner glow={glow(g[2])} />
      <Label x={690} y={335} start={g[1]} size={90} weight={900}>=</Label>
      <Label x={1230} y={335} start={g[2]} size={90} weight={900}>=</Label>
      <Chip x={960} y={490} center start={wf(scene, 0, 'never told')} color={VIO} soft size={56}>length: ?</Chip>
      <EqSplit x={960} y={620} center parts={[[T`\text{average speed} =`, wf(scene, 1, 'average speed')], [T`\dfrac{\text{total distance}}{\text{total time}}`, wf(scene, 1, 'total distance')]]} size={64} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={590} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TRK = { cx: 420, cy: 300, s: 0.45 };
const RX = 900;
const strip36 = (scene: Scene, now: boolean): Seg[] => [
  { t0: 0, t1: 9, color: TEAL, label: 'Lap 1: 9 s', start: now ? wf(scene, 2, 'takes nine', 1) : -100 },
  { t0: 9, t1: 15, color: VIO, label: 'Lap 2: 6 s', start: now ? wf(scene, 3, 'takes six', 1) : -100 },
];
const Budget: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t36 = wf(scene, 1, 'thirty');
  const blink = 0.55 + 0.45 * Math.sin(f / 4);
  const tags: [string, string, string] = ['4 m/s', '6 m/s', '? m/s'];
  return (
    <>
      <Track cx={TRK.cx} cy={TRK.cy} s={TRK.s} runner={0.002} tags={tags}
        infield={f >= t36 ? <span style={{ fontSize: 56, fontWeight: 900, color: OK, display: 'inline-block', transform: `scale(${pop(f, t36)})` }}>36 m</span>
          : f >= wf(scene, 0, 'lap length') ? <span style={{ fontSize: 52, fontWeight: 900, color: VIO, opacity: blink }}>lap = ?</span> : null} />
      <Chip x={190} y={455} center start={wf(scene, 1, 'both')} color={OK} soft size={52}>4 ✓</Chip>
      <Chip x={350} y={455} center start={sq(scene, 1, 'four six', 'both')[1]} color={OK} soft size={52}>6 ✓</Chip>
      <EqSplit x={RX} y={150} parts={[[T`36\text{ m} \;\div`, wf(scene, 2, 'thirty')], [T`4\text{ m/s} =`, wf(scene, 2, 'at four', 1)], [T`9\text{ s}`, wf(scene, 2, 'takes nine', 1)]]} lastColor={GRN} />
      <EqSplit x={RX} y={240} parts={[[T`36\text{ m} \;\div`, wf(scene, 3, 'thirty')], [T`6\text{ m/s} =`, wf(scene, 3, 'at six', 1)], [T`6\text{ s}`, wf(scene, 3, 'takes six', 1)]]} lastColor={VIO} />
      <EqSplit x={RX} y={330} parts={[[T`3 \times 36 =`, wf(scene, 4, 'three laps')], [T`108\text{ m}`, wf(scene, 4, 'one hundred eight', 2)]]} />
      <EqSplit x={RX} y={420} parts={[[T`108 \div 6 =`, wf(scene, 4, 'eight over six', 1)], [T`18\text{ s}`, wf(scene, 4, 'eighteen')]]} />
      <EqSplit x={RX} y={510} parts={[[T`9 + 6 =`, wf(scene, 5, 'nine plus six')], [T`15\text{ s}`, wf(scene, 5, 'fifteen')]]} />
      <TimeStrip x0={300} y={760} pps={50} segs={strip36(scene, true)}
        budget={{ secs: 18, start: wf(scene, 4, 'eighteen'), label: '18 s budget' }}
        left={{ t0: 15, t1: 18, start: wf(scene, 5, 'three seconds'), label: '3 s left!' }} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'in three');
  const r = ease(f, a, 26);
  const tw = wf(scene, 1, 'twelve');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Track cx={TRK.cx} cy={TRK.cy} s={TRK.s} runner={r === 0 ? 0.002 : r > 0.995 ? 0.002 : r} lap3Color={f >= tw ? OK : VIO}
        tags={['4 m/s', '6 m/s', f >= tw ? '12 m/s' : '? m/s']} infield={<span style={{ fontSize: 56, fontWeight: 900, color: OK }}>36 m</span>} />
      <EqSplit x={RX} y={150} parts={[[T`36\text{ m in } 3\text{ s}`, wf(scene, 0, 'thirty')]]} />
      <Big x={1280} y={330} start={tw} size={130}>12 m/s</Big>
      <Confetti x={1280} y={330} start={end} seed={4} />
      <EqSplit x={RX} y={470} parts={[[T`108\text{ m} \;\div`, wf(scene, 2, 'one hundred eight')], [T`18\text{ s} =`, wf(scene, 2, 'eighteen')], [T`6\text{ m/s}`, wf(scene, 2, 'is six')]]} />
      <Label x={1560} y={472} center={false} size={72} color={OK} weight={900} start={wf(scene, 2, 'it works')}>✓</Label>
      <ChoiceRow x={120} y={580} size={48} greenAt={tw} />
      <TimeStrip x0={300} y={760} pps={50} segs={strip36(scene, false)} budget={{ secs: 18, start: -100, label: '18 s budget' }} left={{ t0: 15, t1: 18, start: -100, label: '3 s left!' }} />
      <Chime start={end} />
    </>
  );
};

const AnyLap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t12 = wf(scene, 0, 'twelve');
  const tg = sq(scene, 0, 'three two', 'laps');
  return (
    <>
      <Track cx={TRK.cx} cy={TRK.cy} s={TRK.s} runner={0.002} tags={['4 m/s', '6 m/s', '? m/s']}
        infield={<span style={{ fontSize: 56, fontWeight: 900, color: f >= t12 ? OK : C.muted, display: 'inline-block' }}>{f >= t12 ? '12 m' : '36 m'}</span>} />
      <TimeStrip x0={300} y={760} pps={150}
        segs={[
          { t0: 0, t1: 3, color: TEAL, label: 'Lap 1: 3 s', start: tg[0] },
          { t0: 3, t1: 5, color: VIO, label: 'Lap 2: 2 s', start: tg[1] },
        ]}
        budget={{ secs: 6, start: wf(scene, 1, 'is six seconds', 1), label: '6 s budget' }}
        left={{ t0: 5, t1: 6, start: wf(scene, 1, 'leaves one'), label: '1 s left!' }} />
      <EqSplit x={RX} y={150} parts={[[T`12\text{ m} \;\div 4\text{ m/s} =`, tg[0]], [T`3\text{ s}`, tg[0]]]} lastColor={TEAL} />
      <EqSplit x={RX} y={240} parts={[[T`12\text{ m} \;\div 6\text{ m/s} =`, tg[1]], [T`2\text{ s}`, tg[1]]]} lastColor={VIO} />
      <EqSplit x={RX} y={330} parts={[[T`3 \times 12 =`, wf(scene, 1, 'three laps')], [T`36\text{ m}`, wf(scene, 1, 'thirty')]]} />
      <EqSplit x={RX} y={420} parts={[[T`36 \div 6 =`, wf(scene, 1, 'is six seconds')], [T`6\text{ s}`, wf(scene, 1, 'is six seconds', 1)]]} />
      <EqSplit x={RX} y={530} parts={[[T`12\text{ m in } 1\text{ s} =`, wf(scene, 2, 'twelve meters in')], [T`12\text{ m/s}`, wf(scene, 2, 'is twelve', 1)]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 2: seconds per meter ----------
const TW = 36, TH = 70, BX = 250;
const BY = (k: number) => 300 + k * 110;
const BCOL = [TEAL, VIO, AMB];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L6 = at(scene, 5), L8 = at(scene, 7);
  const hiAt = wf(scene, 1, 'each meter');
  const lift = wf(scene, 2, 'one piece');
  const ghosts = wf(scene, 2, 'one meter');
  const p = ease(f, lift, 26);
  const PX = 1040, PY = 170, PT = 56;
  const w2 = (i: number, ph: string, sk = 0) => wf(scene, i, ph, sk);
  return (
    <>
      <Win from={0} to={L8}>
        <Chip x={640} y={150} center start={0} color={VIO} size={56}>seconds per meter</Chip>
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <Label x={60} y={BY(k) + 4} center={false} size={48} weight={800} start={0}>Lap {k + 1}</Label>
            <div style={{ position: 'absolute', left: BX, top: BY(k), width: 20 * TW, height: TH, display: 'flex', borderRadius: 12, overflow: 'hidden', opacity: ease(f, 6, 10) }}>
              {Array.from({ length: 20 }, (_, i) => (
                <div key={i} style={{ width: TW, height: TH, boxSizing: 'border-box', background: i === 0 && f >= hiAt ? 'transparent' : NEU, border: i === 0 && f >= hiAt ? `4px dashed ${BCOL[k]}` : '2px solid #fff' }} />
              ))}
            </div>
            {f >= hiAt && (
              <div style={{ position: 'absolute', left: BX + (PX + k * PT - BX) * p, top: BY(k) + (PY - BY(k)) * p, width: TW + (PT - TW) * p, height: TH + (PT - TH) * p, boxSizing: 'border-box', borderRadius: 8, background: BCOL[k], boxShadow: `0 0 ${14 * (1 - p)}px ${BCOL[k]}`, opacity: ease(f, hiAt, 8) }} />
            )}
          </div>
        ))}
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: PX + k * 190, top: PY, width: 3 * PT, height: PT, display: 'flex', opacity: 0.32 * ease(f, ghosts + k * 8, 10) }}>
            {BCOL.map((c, i) => <div key={i} style={{ width: PT, height: PT, background: c, boxSizing: 'border-box', border: '2px solid #fff' }} />)}
          </div>
        ))}
        <Label x={PX + 84} y={PY + 62} size={48} weight={800} start={wf(scene, 3, 'three meters')}>3 m</Label>
        {/* L2 */}
        <Win from={0} to={L3}>
          <EqSplit x={1040} y={230} parts={[[T`4\text{ m/s} \to`, w2(1, 'four meters')], [T`\dfrac14\text{ s per meter}`, w2(1, 'one over four')]]} />
          <EqSplit x={1040} y={410} parts={[[T`6\text{ m/s} \to`, w2(1, 'at six')], [T`\dfrac16\text{ s per meter}`, w2(1, 'one over six')]]} />
        </Win>
        {/* L4-L5 */}
        <Win from={0} to={L6}>
          <EqSplit x={1040} y={300} parts={[[T`3\text{ m at } 6\text{ m/s}:`, w2(3, 'at an average')], [T`\dfrac36 =`, w2(3, 'three over six')], [T`\dfrac12\text{ s}`, w2(3, 'one over two')]]} size={56} />
          <EqSplit x={1040} y={450} parts={[[T`\dfrac14 + \dfrac16 =`, w2(4, 'one over four')], [T`\dfrac{5}{12}`, w2(4, 'five over twelve')]]} />
        </Win>
        {/* L6 */}
        <EqSplit x={1040} y={300} parts={[[T`\dfrac12 =`, w2(5, 'one over two')], [T`\dfrac{6}{12}`, w2(5, 'six over twelve')]]} />
        <EqSplit x={1040} y={470} parts={[[T`\dfrac{6}{12} - \dfrac{5}{12} =`, w2(5, 'so lap')], [T`\dfrac{1}{12}`, w2(5, 'one over twelve')]]} lastColor={OK} />
        <Label x={BX} y={BY(2) + TH + 22} center={false} size={48} weight={800} color={AMB} start={w2(5, 'one over twelve')}>{"lap 3's meter: 1/12 s"}</Label>
        {/* L7 */}
        <EqSplit x={1040} y={660} parts={[[T`1\text{ m in } \dfrac{1}{12}\text{ s} \to`, w2(6, 'a meter')], [T`12\text{ m/s}`, w2(6, 'is twelve', 1)]]} size={60} lastColor={OK} />
      </Win>
      {/* L8 */}
      <Label x={960} y={290} start={L8} size={64} weight={900} color={C.muted}>When to use it</Label>
      <Chip x={960} y={400} center start={L8 + 10} color={VIO} size={64}>equal laps, no friendly length</Chip>
    </>
  );
};

// ---------- traps ----------
const HEADS: [string, number][] = [['B  8', 330], ['A  6', 620], ['C  10', 910], ['E  16', 1220]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A0 = at(scene, 3), C0 = at(scene, 6), E0 = at(scene, 7);
  const starts = [0, A0, C0, E0];
  const ends = [A0, C0, E0, INF];
  const act = f >= E0 ? 3 : f >= C0 ? 2 : f >= A0 ? 1 : 0;
  const w = (i: number, ph: string, sk = 0, off = 0) => wf(scene, i, ph, sk, off);
  const sEnd = [lineEnd(scene, 2), lineEnd(scene, 5), lineEnd(scene, 6), lineEnd(scene, 7)];
  const segs: Seg[] = [
    { t0: 0, t1: 3, color: TEAL, label: 'Lap 1: 3 s', start: -100, pulse: w(1, 'time') },
    { t0: 3, t1: 5, color: VIO, label: 'Lap 2: 2 s', start: -100, pulse: w(1, 'slow', 1) },
    // B: 12 / 8 = 1 1/2 s
    { t0: 5, t1: 6.5, color: AMB, label: '1½ s', start: w(2, 'one and a half'), end: A0, red: true },
    // A: ghost at 6 m/s, then lap 3 at 6 = 2 s
    { t0: 0, t1: 2, color: GREY, label: '6 m/s: 2 s', start: w(4, 'at six'), end: C0, kind: 'ghost' },
    { t0: 2, t1: 3, color: AMB, label: '', start: w(4, 'one second'), end: C0, kind: 'gap', dy: -96 },
    { t0: 5, t1: 7, color: AMB, label: '2 s', start: w(5, 'lap three'), end: C0, red: true },
    // C: 12 / 10 = 1 1/5 s
    { t0: 5, t1: 6.2, color: AMB, label: '1⅕ s', start: w(6, 'one and one fifth'), end: E0, red: true },
    // E: 12 / 16 = 3/4 s, amber gap before the budget line
    { t0: 5, t1: 5.75, color: AMB, label: '¾ s', start: w(7, 'three quarters') },
    { t0: 5.75, t1: 6, color: AMB, label: '', start: w(7, 'three quarters', 0, 12), kind: 'gap' },
  ];
  return (
    <>
      {HEADS.map(([t, x], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 150, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, opacity: act === i ? 1 : 0.3, transform: `scale(${act === i ? 1 : 0.94})` }}>{t}</div>
      ))}
      <Strike x={HEADS[0][1] - 8} y={150 + 38} w={190} start={sEnd[0] - 14} />
      <Strike x={HEADS[1][1] - 8} y={150 + 38} w={190} start={sEnd[1] - 14} />
      <Strike x={HEADS[2][1] - 8} y={150 + 38} w={230} start={sEnd[2] - 14} />
      <Strike x={HEADS[3][1] - 8} y={150 + 38} w={240} start={sEnd[3] - 14} />
      {[0, 1, 2, 3].map((i) => <Card key={i} x={80} y={250} w={1760} h={380} start={starts[i]} end={ends[i]} />)}
      {/* B */}
      <Win from={0} to={A0}>
        <Label x={120} y={268} center={false} size={48} weight={800} color={C.muted} start={w(0, 'average the three')}>average of the speeds</Label>
        <EqSplit x={120} y={330} parts={[[T`(4 + 6 + 8) \div 3 =`, w(0, 'four six and eight')], [T`6`, w(0, 'to six', 1)]]} />
        <Label x={120} y={470} center={false} size={52} weight={800} color={AMB} start={w(1, 'slow lap')}>more time at 4 m/s</Label>
        <EqSplit x={1000} y={330} parts={[[T`12 \div 8 =`, w(2, 'twelve over eight')], [T`1\tfrac12\text{ s}`, w(2, 'one and a half')]]} />
        <EqSplit x={1000} y={450} parts={[[T`3 + 2 + 1\tfrac12 =`, w(2, "that's six")], [T`6\tfrac12\text{ s}`, w(2, 'six and a half')]]} lastColor={RED} />
      </Win>
      {/* A */}
      <Win from={A0} to={C0}>
        <Label x={120} y={300} center={false} size={56} weight={800} start={w(3, 'running at')}>6 m/s = on target?</Label>
        <Label x={1090} y={290} center={false} size={52} weight={800} color={RED} start={w(5, 'never')}>the gap never closes</Label>
        <EqSplit x={1000} y={450} parts={[[T`3 + 2 + 2 =`, w(5, 'at six')], [T`7\text{ s}`, w(5, 'seven')]]} lastColor={RED} />
        <Label x={120} y={470} center={false} size={52} weight={800} color={AMB} start={w(4, 'one second')}>1 s behind</Label>
      </Win>
      {/* C */}
      <Win from={C0} to={E0}>
        <EqSplit x={120} y={330} parts={[[T`12 \div 10 =`, w(6, 'twelve over ten')], [T`1\tfrac15\text{ s}`, w(6, 'one and one fifth')]]} />
        <Label x={120} y={470} center={false} size={52} weight={800} color={RED} start={w(6, 'still too long')}>{'more than 1 s: too long'}</Label>
        <Label x={1250} y={770} center={false} size={52} weight={900} color={RED} start={w(6, 'still too long')}>{'> 1 s'}</Label>
      </Win>
      {/* E */}
      <Win from={E0} to={INF}>
        <EqSplit x={120} y={330} parts={[[T`12 \div 16 =`, w(7, 'is too fast')], [T`\dfrac34\text{ s}`, w(7, 'three quarters')]]} />
        <Label x={120} y={520} center={false} size={52} weight={800} color={AMB} start={w(7, 'beat the')}>finishes under budget</Label>
        <Label x={1250} y={770} center={false} size={52} weight={900} color={AMB} start={w(7, 'beat the')}>average {'> 6'}</Label>
      </Win>
      <Chip x={1580} y={764} start={0} color={C.muted} soft size={48}>12 m laps</Chip>
      <TimeStrip x0={300} y={760} pps={150} segs={segs} limit={6} budget={{ secs: 6, start: -100, label: '6 s budget' }} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f1 = wf(scene, 0, 'three meters'), f2 = wf(scene, 0, 'second is four', 2), f3 = wf(scene, 1, 'lap three');
  const b = (
    <svg width={150} height={80} viewBox="0 0 150 80" style={{ position: 'absolute', left: 960 - 75, top: 330, opacity: ease(f, 0, 10) }}>
      <circle cx={30} cy={52} r={22} fill="none" stroke={AMB} strokeWidth={6} /><circle cx={120} cy={52} r={22} fill="none" stroke={AMB} strokeWidth={6} />
      <path d="M30 52 L58 20 L100 20 L120 52 M58 20 L72 52 L100 20 M72 52 L30 52" fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <>
      <Chip x={960} y={110} center start={0} color={AMB} size={52}>Your turn!</Chip>
      <Track cx={960} cy={500} s={1} accent={AMB} runner={0.002} hideRunner tags={['Lap 1: 3 m/s', 'Lap 2: 4 m/s', 'Lap 3: ? m/s']} tagStarts={[f1, f2, f3]} pulse3={f3}
        pill={{ text: 'Average: 4 m/s', start: wf(scene, 1, 'average'), size: 56 }} />
      {b}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={80} y={140} center={false} size={52} weight={900} start={0}>Your turn! How fast must Jade ride lap 3?</Label>
    <Track cx={560} cy={540} s={0.7} accent={AMB} hideRunner tags={['Lap 1: 3 m/s', 'Lap 2: 4 m/s', 'Lap 3: ? m/s']} tagStarts={[-50, -50, -50]} pill={{ text: 'Average: 4 m/s', start: -50, size: 48 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Track cx={TRK.cx} cy={TRK.cy} s={TRK.s} accent={AMB} hideRunner tags={['3 m/s', '4 m/s', f >= w(3, 'six') ? '6 m/s' : '? m/s']} lap3Color={f >= w(3, 'six') ? OK : VIO}
        infield={<span style={{ fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, w(0, 'twelve meters'), 8) }}>12 m</span>} />
      <Win from={0} to={L4}>
        <EqSplit x={RX} y={150} parts={[[T`12\text{ m} \div 3\text{ m/s} =`, w(0, 'lap one')], [T`4\text{ s}`, w(0, 'four seconds')]]} lastColor={GRN} />
        <EqSplit x={RX} y={240} parts={[[T`12\text{ m} \div 4\text{ m/s} =`, w(0, 'lap two')], [T`3\text{ s}`, w(0, 'takes three', 1)]]} lastColor={VIO} />
        <EqSplit x={RX} y={330} parts={[[T`3 \times 12 =`, w(1, 'three laps')], [T`36\text{ m}`, w(1, 'thirty')]]} />
        <EqSplit x={RX} y={420} parts={[[T`36 \div 4 =`, w(1, 'average of four')], [T`9\text{ s}`, w(1, 'nine seconds')]]} />
        <EqSplit x={RX} y={510} parts={[[T`9 - 4 - 3 =`, w(2, 'nine minus')], [T`2\text{ s}`, w(2, 'two seconds')]]} />
      </Win>
      <TimeStrip x0={300} y={760} pps={100}
        segs={[
          { t0: 0, t1: 4, color: TEAL, label: 'Lap 1: 4 s', start: w(0, 'four seconds') },
          { t0: 4, t1: 7, color: VIO, label: 'Lap 2: 3 s', start: w(0, 'takes three', 1) },
        ]}
        budget={{ secs: 9, start: w(1, 'nine seconds'), label: '9 s budget' }}
        left={{ t0: 7, t1: 9, start: w(2, 'two seconds'), label: '12 m in 2 s' }} />
      <Big x={960} y={330} start={w(3, 'six')} size={150}>6 m/s</Big>
      <Confetti x={960} y={330} start={end} seed={9} />
      <Win from={L4 + 20} to={INF}>
        <Label x={1180} y={470} size={52} weight={800} color={RED} start={w(4, 'averaging')}>averaging speeds → 5 (trap)</Label>
        <Eq x={1180} y={540} center start={w(4, 'give')} tex={T`(3 + 4 + 5) \div 3 = 4`} size={60} color={RED} />
        <Chip x={1720} y={540} center start={w(4, 'five')} color={RED} soft size={56}>5 m/s</Chip>
        <Strike x={1610} y={585} w={220} start={w(4, 'same')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const t2 = wf(scene, 1, 'time budget');
  return (
    <>
      <Chip x={960} y={220} center start={wf(scene, 0, 'big idea')} end={L2} color={GRN} size={60}>A target average speed fixes the total time.</Chip>
      <Chip x={960} y={220} center start={t2} end={L3 + 400} color={VIO} soft size={56}>time budget − time used = time for the last lap</Chip>
      <TimeStrip x0={510} y={560} pps={150} ticks={false}
        segs={[
          { t0: 0, t1: 3, color: TEAL, label: '', start: wf(scene, 1, 'already used') },
          { t0: 3, t1: 5, color: VIO, label: '', start: wf(scene, 1, 'already used') },
          { t0: 5, t1: 6, color: AMB, label: '', start: wf(scene, 1, 'gets') },
        ]}
        budget={{ secs: 6, start: t2, label: '' }} />
      <Label x={510 + 375} y={640} start={wf(scene, 1, 'already used')} size={52} weight={800} color={C.muted}>used</Label>
      <Label x={510 + 825} y={640} start={wf(scene, 1, 'gets')} size={52} weight={800} color={AMB}>left</Label>
      <Label x={960} y={470} start={t2} size={52} weight={800} color={C.ink}>time budget</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep running!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-budget': Budget,
  'sol1-reveal': Reveal,
  'sol1-any-lap': AnyLap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the track with the lap speeds and the target. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Slow', 'Start.', <span key="u" style={{ color: RED }}>Fix It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Track cx={330} cy={300} s={0.58} runner={0.002} tags={['4 m/s', '6 m/s', '? m/s']} tagStarts={[-50, -50, -50]} pill={{ text: 'avg 6 m/s', start: -50, size: 56 }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Badge;
void gc;
void vc;
void rc;
void W;
