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

export const SLUG = '2026-12-01-three-runners-track';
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
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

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

// ---------- colours: the same for the whole video (4 = teal, 5 = amber, 8 = purple) ----------
const TEAL = '#0cc281';
const AMBR = '#f5a524';
const PURP = '#7b61ff';
const colVar = (v: number) => (v === 8 ? PURP : v === 5 ? AMBR : TEAL);

// ---------- the track ----------
type Dot = { v: number; col: string; t: number; dim?: number };
const TrackG: React.FC<{ cx: number; cy: number; R: number; L: number; dots: Dot[]; ringW?: number; start?: boolean; arrow?: boolean }> = ({ cx, cy, R, L, dots, ringW = 44, start = true, arrow = true }) => {
  const dr = ringW * 0.34;
  const lane = ringW * 0.3;
  const P = (th: number, r: number): [number, number] => [cx + r * Math.cos(th), cy - r * Math.sin(th)];
  const ar = R + ringW / 2 + 30;
  const th0 = (150 * Math.PI) / 180, th1 = (205 * Math.PI) / 180;
  const arc = Array.from({ length: 12 }, (_, i) => P(th0 + ((th1 - th0) * i) / 11, ar));
  const [ax, ay] = P(th1, ar);
  const dx = -Math.sin(th1), dy = -Math.cos(th1);
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e6e8ec" strokeWidth={ringW} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="14 12" />
      {start && <line x1={cx} y1={cy - R - ringW / 2 - 8} x2={cx} y2={cy - R + ringW / 2 + 8} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {start && R >= 150 && <text x={cx} y={cy - R - ringW / 2 - 18} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.ink}>start</text>}
      {arrow && R >= 150 && (
        <>
          <polyline points={arc.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
          <polygon points={`${ax + dx * 22},${ay + dy * 22} ${ax - dy * 15},${ay + dx * 15} ${ax + dy * 15},${ay - dx * 15}`} fill={C.muted} />
        </>
      )}
      {dots.map((d, i) => {
        const th = Math.PI / 2 + 2 * Math.PI * (((d.v * d.t) % L) / L);
        const [x, y] = P(th, R + (i - (dots.length - 1) / 2) * lane);
        return <circle key={i} cx={x} cy={y} r={dr} fill={d.col} stroke="#fff" strokeWidth={4} opacity={d.dim ?? 1} />;
      })}
    </g>
  );
};
const TrackSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const stack = (vs: number[], t = 0, dims: number[] = []): Dot[] => vs.map((v, i) => ({ v, col: colVar(v), t, dim: dims[i] ?? 1 }));
const D458 = (t = 0, dims: number[] = []) => stack([4, 5, 8], t, dims);

/** A speed tag: coloured dot + "8 m/s". */
const Tag: React.FC<{ x: number; y: number; v: number; start: number; center?: boolean }> = ({ x, y, v, start, center = false }) => (
  <Chip x={x} y={y} start={start} color={colVar(v)} soft center={center} size={48}>
    <span style={{ width: 28, height: 28, borderRadius: '50%', background: colVar(v), display: 'inline-block' }} />
    {v} m/s
  </Chip>
);
/** Three speed tags stacked inside the circle. */
const CenterTags: React.FC<{ cx: number; cy: number; vs: number[]; starts: number[] }> = ({ cx, cy, vs, starts }) => (
  <>
    {vs.map((v, i) => (
      <Label key={v} x={cx} y={cy - 92 + i * 66} start={starts[i]} size={52} color={colVar(v)} weight={900}>{v} m/s</Label>
    ))}
  </>
);

const PairChip: React.FC<{ x: number; y: number; hi: number; lo: number; start: number; end?: number; suffix?: React.ReactNode; badge?: string; badgeAt?: number; zero?: boolean; size?: number }> = ({
  x, y, hi, lo, start, end = INF, suffix, badge, badgeAt = INF, zero = false, size = 48,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const dot = (c: string) => <span style={{ width: 30, height: 30, borderRadius: '50%', background: c, display: 'inline-block', flex: 'none' }} />;
  return (
    <>
      <Chip x={x} y={y} start={start} end={end} color={C.line} soft size={size}>
        {dot(colVar(hi))}
        {dot(colVar(lo))}
        <span style={{ color: C.ink }}>{hi} &amp; {lo}</span>
        {suffix}
      </Chip>
      {badge && <Chip x={x + 300} y={y} start={badgeAt} end={end} color={zero ? C.muted : OK} size={size}>{badge}</Chip>}
    </>
  );
};

/** Little pennant flag (a pass). */
const Flag: React.FC<{ x: number; y: number; color: string; h?: number; ghost?: boolean; o?: number }> = ({ x, y, color, h = 64, ghost = false, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - 3, top: y - h, width: 6, height: h, background: ghost ? 'transparent' : color, borderLeft: ghost ? `4px dashed ${RED}` : 'none', opacity: o }}>
    <div style={{ position: 'absolute', left: ghost ? 0 : 6, top: 0, width: 0, height: 0, borderTop: '19px solid transparent', borderBottom: '19px solid transparent', borderLeft: `34px solid ${ghost ? RED : color}`, opacity: ghost ? 0.6 : 1 }} />
  </div>
);

// ---------- the gap bar ----------
type Tick = { m: number; at: number; label?: string; mark?: 'ok' | 'no' | 'flag'; okAt?: number };
type Fill = { from: number; to: number; at: number; dur: number };
const GapBar: React.FC<{ x0: number; x1: number; y: number; max: number; start: number; end?: number; fill?: Fill[]; ticks: Tick[]; color: string; fillText?: { at: number; text: string } }> = ({
  x0, x1, y, max, start, end = INF, fill = [], ticks, color,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (m: number) => x0 + (m / max) * (x1 - x0);
  let v = 0;
  for (const s of fill) if (f >= s.at) v = s.from + (s.to - s.from) * ease(f, s.at, s.dur);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 13, width: x1 - x0, height: 26, borderRadius: 13, background: '#e3e6ee' }} />
      <div style={{ position: 'absolute', left: x0, top: y - 13, width: Math.max(0, px(v) - x0), height: 26, borderRadius: 13, background: color }} />
      {ticks.map((t, i) => {
        const o = ease(f, t.at, 8);
        const done = t.mark === 'flag' && t.okAt !== undefined && f >= t.okAt;
        return (
          <div key={i} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: px(t.m) - 3, top: y - 30, width: 6, height: 60, borderRadius: 3, background: t.mark === 'no' ? C.muted : C.ink }} />
            <div style={{ position: 'absolute', left: px(t.m) - 100, top: y + 34, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 900, color: t.mark === 'no' ? C.muted : C.ink, whiteSpace: 'nowrap' }}>{t.label ?? t.m}</div>
            {t.mark === 'flag' && !done && <Flag x={px(t.m)} y={y - 34} color={color} o={ease(f, t.at, 8)} />}
            {(t.mark === 'ok' || done) && <div style={{ position: 'absolute', left: px(t.m) - 40, top: y - 112, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: OK, transform: `scale(${pop(f, done ? (t.okAt as number) : t.at)})` }}>✓</div>}
            {t.mark === 'no' && <div style={{ position: 'absolute', left: px(t.m) - 40, top: y - 112, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: RED, transform: `scale(${pop(f, t.at)})` }}>✗</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card (the bank's text) and the five choice chips ----------
const CHOICES = ['3', '4', '5', '6', '8'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 120, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const k = (i: number, children: React.ReactNode) => ((m[i] ?? INF) >= INF ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Three runners start together at the same point of a {k(0, 'circular track 360 meters around')} and run {k(1, 'in the same direction')} at {k(2, '4, 5 and 8 meters per second')}. During the {k(3, 'first 340 seconds')}, {k(4, 'how many times does one runner pass another')}? {k(5, 'Do not count the start.')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TrackSvg><TrackG cx={540} cy={470} R={230} L={360} dots={D458(0)} ringW={48} /></TrackSvg>
      <CenterTags cx={540} cy={470} vs={[8, 5, 4]} starts={[8, 16, 24]} />
      <Label x={540} y={760} start={4} size={48} weight={800}>360 m around</Label>
      <Label x={1010} y={290} start={wf(scene, 0, 'how many')} size={104} weight={900} center={false} w={800}>How many passes?</Label>
      <Chip x={1010} y={640} start={wf(scene, 0, 'whistle')} color={GRN} size={64}>340 s</Chip>
      <Label x={1010} y={560} start={wf(scene, 0, 'before')} size={52} color={C.muted} center={false}>until the whistle</Label>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'five'), wf(scene, 4, 'six'), wf(scene, 4, 'eight')];
  const m = [wf(scene, 1, 'circular track'), wf(scene, 2, 'same way'), wf(scene, 2, 'four'), wf(scene, 3, 'first'), wf(scene, 3, 'how many'), wf(scene, 4, 'the start')];
  const tg = sq(scene, 2, 'four five eight');
  return (
    <>
      <QCard w={1800} sz={48} y={120} m={m} />
      <ChoiceRow x={60} y={452} size={54} pulses={pulses} />
      <TrackSvg><TrackG cx={250} cy={700} R={125} L={360} dots={D458(0)} ringW={30} /></TrackSvg>
      <Chip x={470} y={600} start={wf(scene, 1, 'three hundred sixty')} color={C.ink} soft size={48}>360 m around</Chip>
      <Tag x={470} y={710} v={4} start={tg[0]} />
      <Tag x={740} y={710} v={5} start={tg[1]} />
      <Tag x={1010} y={710} v={8} start={tg[2]} />
      <Chip x={900} y={600} start={wf(scene, 3, 'three hundred forty')} color={GRN} size={48}>first 340 s</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'catches');
  const p = ease(f, a0, 120);
  const px = 150 + 780 * p, tx = 520 + 130 * p;
  const pr = sq(scene, 1, 'eight five five');
  void pr;
  const s84 = wf(scene, 1, 'eight and four'), s85 = wf(scene, 1, 'eight and five'), s54 = wf(scene, 1, 'five and four');
  return (
    <>
      <QCard w={1800} sz={48} y={110} />
      <ChoiceRow x={60} y={432} size={48} />
      <Label x={60} y={540} start={0} size={48} center={false} w={1800} color={C.ink}>Pass = a faster runner catches a slower one from behind and moves ahead</Label>
      <div style={{ position: 'absolute', left: 100, top: 758, width: 860, height: 10, borderRadius: 5, background: '#e3e6ee', opacity: ease(f, a0 - 20, 10) }} />
      {f >= a0 - 20 && (
        <>
          <div style={{ position: 'absolute', left: tx - 26, top: 737, width: 52, height: 52, borderRadius: '50%', background: TEAL, border: '4px solid #fff' }} />
          <div style={{ position: 'absolute', left: px - 26, top: 737, width: 52, height: 52, borderRadius: '50%', background: PURP, border: '4px solid #fff' }} />
          <Label x={tx} y={795} start={a0} size={48} color={TEAL}>slower</Label>
          <Label x={px} y={665} start={a0} size={48} color={PURP}>faster</Label>
        </>
      )}
      <PairChip x={1010} y={730} hi={8} lo={4} start={s84} />
      <PairChip x={1300} y={730} hi={8} lo={5} start={s85} />
      <PairChip x={1590} y={730} hi={5} lo={4} start={s54} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={110} />
    <ChoiceRow x={60} y={492} size={48} />
    <TrackSvg><TrackG cx={190} cy={760} R={80} L={360} dots={D458(0)} ringW={22} arrow={false} /></TrackSvg>
    <Tag x={340} y={650} v={4} start={0} />
    <Tag x={600} y={650} v={5} start={0} />
    <Tag x={860} y={650} v={8} start={0} />
    <Chip x={340} y={750} start={0} color={C.ink} soft size={48}>360 m</Chip>
    <Chip x={600} y={750} start={0} color={GRN} soft size={48}>340 s</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TCX = 480, TCY = 500, TR = 200;
const RX = 1000;
const BX0 = 1020, BX1 = 1800, BY = 478;
const SolTrack: React.FC<{ dots: Dot[]; tags?: boolean; label?: string }> = ({ dots, label = '360 m around' }) => (
  <>
    <TrackSvg><TrackG cx={TCX} cy={TCY} R={TR} L={360} dots={dots} ringW={44} /></TrackSvg>
    <Label x={TCX} y={TCY + TR + 36} start={0} size={48} weight={800}>{label}</Label>
  </>
);
const Dim = 0.22;

const Sol1Fast: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const a1 = wf(scene, 1, 'to pass');
  const a1e = L3 - 16;
  const t = interpolate(f, [a1, a1e], [0, 90], clamp);
  const hold = f >= L3 ? 90 : t;
  const passAt = a1e - 6;
  const t720 = wf(scene, 2, 'seven hundred twenty'), t1080 = wf(scene, 2, 'one thousand eighty');
  const fillTo = wf(scene, 3, 'one thousand three hundred sixty');
  return (
    <>
      <SolTrack dots={[{ v: 4, col: TEAL, t: hold }, { v: 5, col: AMBR, t: 0, dim: Dim }, { v: 8, col: PURP, t: hold }]} />
      <PairChip x={RX} y={135} hi={8} lo={4} start={0} badge="3 passes" badgeAt={wf(scene, 5, 'three')} />
      <EqSplit x={RX} y={225} size={56} parts={[[T`8 - 4 =`, wf(scene, 0, 'every second')], [T`4\text{ m each second}`, wf(scene, 0, 'gains four', 1)]]} />
      <Label x={RX} y={302} start={wf(scene, 0, 'every second')} size={48} color={C.muted} center={false}>gap gained so far</Label>
      <GapBar x0={BX0} x1={BX1} y={BY} max={1500} start={wf(scene, 0, 'every second')} color={PURP}
        fill={[{ from: 0, to: 360, at: a1, dur: a1e - a1 }, { from: 360, to: 1360, at: fillTo, dur: 30 }]}
        ticks={[
          { m: 360, at: wf(scene, 1, 'three hundred sixty'), mark: 'flag', okAt: wf(scene, 4, 'three hundred sixty') },
          { m: 720, at: t720, mark: 'flag', okAt: wf(scene, 4, 'seven hundred twenty') },
          { m: 1080, at: t1080, mark: 'flag', okAt: wf(scene, 4, 'one thousand eighty') },
          { m: 1440, at: wf(scene, 4, 'one thousand four hundred forty'), mark: 'no' },
        ]} />
      <Chip x={TCX} y={TCY - 20} center start={passAt} end={L3} color={OK} size={56}>pass!</Chip>
      <EqSplit x={RX} y={650} size={60} parts={[[T`4 \times 340 =`, wf(scene, 3, 'four times')], [T`1360\text{ m}`, fillTo]]} />
      <EqSplit x={RX} y={725} size={60} parts={[[T`1360 <`, wf(scene, 4, 'one thousand four hundred forty') - 20], [T`1440`, wf(scene, 4, 'one thousand four hundred forty')]]} />
      <Label x={1720} y={578} start={wf(scene, 4, 'but not')} size={48} color={RED}>not reached</Label>
    </>
  );
};

const Sol1Others: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const e = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Win from={0} to={L4}>
        <SolTrack dots={[{ v: 4, col: TEAL, t: 0, dim: Dim }, { v: 5, col: AMBR, t: 0 }, { v: 8, col: PURP, t: 0 }]} />
      </Win>
      <Win from={L4} to={INF}>
        <SolTrack dots={[{ v: 4, col: TEAL, t: 0 }, { v: 5, col: AMBR, t: 0 }, { v: 8, col: PURP, t: 0, dim: Dim }]} />
      </Win>
      {/* 8 & 5 */}
      <PairChip x={RX} y={135} hi={8} lo={5} start={0} end={L4} badge="2 passes" badgeAt={e(2, 'two passes')} />
      <EqSplit x={RX} y={225} size={56} end={L4} parts={[[T`8 - 5 =`, e(0, 'next')], [T`3\text{ m each second}`, e(0, 'by three', 1)]]} />
      <Label x={RX} y={302} start={e(0, 'the gap')} end={L4} size={48} color={C.muted} center={false}>gap gained so far</Label>
      <GapBar x0={BX0} x1={BX1} y={BY} max={1500} start={e(0, 'the gap')} end={L4} color={PURP}
        fill={[{ from: 0, to: 1020, at: e(1, 'one thousand twenty'), dur: 36 }]}
        ticks={[
          { m: 360, at: e(2, 'three hundred sixty'), mark: 'ok' },
          { m: 720, at: e(2, 'seven hundred twenty'), mark: 'ok' },
          { m: 1080, at: e(2, 'one thousand eighty'), mark: 'no' },
        ]} />
      <EqSplit x={RX} y={650} size={60} end={L4} parts={[[T`3 \times 340 =`, e(1, 'three times')], [T`1020\text{ m}`, e(1, 'one thousand twenty')]]} />
      <EqSplit x={RX} y={725} size={60} end={L4} parts={[[T`1020 <`, e(2, 'but not') ], [T`1080`, e(2, 'one thousand eighty')]]} />
      {/* 5 & 4 */}
      <PairChip x={RX} y={135} hi={5} lo={4} start={L4} badge="0 passes" zero badgeAt={e(4, 'no pass')} />
      <EqSplit x={RX} y={225} size={56} parts={[[T`5 - 4 =`, e(3, 'last')], [T`1\text{ m each second}`, e(3, 'just one')]]} end={INF} />
      <Label x={RX} y={302} start={e(3, 'the gap')} size={48} color={C.muted} center={false}>gap gained so far</Label>
      <GapBar x0={BX0} x1={BX1} y={BY} max={400} start={e(3, 'the gap')} color={AMBR}
        fill={[{ from: 0, to: 340, at: e(4, 'three hundred forty', 0, 4), dur: 30 }]}
        ticks={[{ m: 360, at: e(4, 'not a full'), mark: 'no', label: '1 lap' }]} />
      <EqSplit x={RX} y={650} size={60} parts={[[T`1 \times 340 =`, e(4, 'after')], [T`340\text{ m}`, e(4, 'three hundred forty', 1)]]} />
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const cols = [330, 960, 1590];
  const pairs: [number, number, string, string, number][] = [
    [8, 4, '3 passes', 'three', 0],
    [8, 5, '2 passes', 'two', 0],
    [5, 4, '0 passes', 'zero', 1],
  ];
  const nums = sq(scene, 0, 'three two zero', 'pairs');
  const five = wf(scene, 1, 'five');
  return (
    <>
      {pairs.map(([h, l, b, , z], i) => (
        <PairChip key={i} x={cols[i] - 150} y={150} hi={h} lo={l} start={nums[i]} size={52} />
      ))}
      {pairs.map(([, , b, , z], i) => (
        <Chip key={i} x={cols[i]} y={250} center start={nums[i] + 4} color={z ? C.muted : OK} size={52}>{b}</Chip>
      ))}
      <EqSplit x={160} y={410} size={110} parts={[[T`3`, nums[0]], [T`+ 2`, nums[1]], [T`+ 0`, nums[2]], [T`= 5`, five]]} lastColor={OK} />
      <Confetti x={1530} y={520} start={end} seed={5} />
      <Badge x={1530} y={520} value="5" start={end} />
      <ChoiceRow x={120} y={690} size={60} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the pass clock ----------
const AX0 = 160, AX1 = 1500, AY = 690;
const sx = (t: number) => AX0 + (t * (AX1 - AX0)) / 340;
const ROW = [330, 450, 570];
const TLabel: React.FC<{ t: number; at: number; color?: string }> = ({ t, at, color = C.ink }) => (
  <Label x={sx(t)} y={AY + 24} start={at} size={48} weight={900} color={color}>{t}</Label>
);
const Pole: React.FC<{ t: number; y0: number; y1?: number; at: number; col: string; moveAt?: number }> = ({ t, y0, y1 = y0, at, col, moveAt = INF }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const y = y0 + (y1 - y0) * ease(f, moveAt, 18);
  const drop = (1 - ease(f, at, 12)) * -40;
  return (
    <>
      <div style={{ position: 'absolute', left: sx(t) - 2, top: y + 34, width: 4, height: AY - y - 34, background: col, opacity: 0.28 * ease(f, at, 8) }} />
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, at, 8), transform: `translateY(${drop}px)` }}><Flag x={sx(t)} y={y + 34} color={col} h={68} /></div>
    </>
  );
};
const Ghost: React.FC<{ y: number; at: number; lateAt: number }> = ({ y, at, lateAt }) => (
  <>
    <Win from={at} to={INF}><Flag x={sx(360)} y={y + 34} color={RED} h={68} ghost /></Win>
    <TLabel t={360} at={at} color={RED} />
    <Label x={sx(360) + 52} y={y - 34} start={lateAt} size={48} color={RED} center={false}>too late</Label>
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const e = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const t90 = e(1, 'ninety'), t180 = e(1, 'one hundred eighty'), t270 = e(1, 'two hundred seventy');
  const t120 = e(2, 'one hundred twenty', 0, 0, 1), t240 = e(2, 'two hundred forty');
  // L4 words: ninety, one twenty, one eighty, two forty, two seventy
  const c90 = e(4, 'ninety'), c120 = e(4, 'one hundred twenty'), c180 = e(4, 'one hundred eighty'), c240 = e(4, 'two hundred forty'), c270 = e(4, 'two hundred seventy');
  const rowsDim = 1 - 0.7 * ease(f, L5, 10);
  const Y = 560;
  return (
    <>
      <div style={{ position: 'absolute', left: AX0, top: AY - 5, width: AX1 - AX0, height: 10, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: AX0 - 4, top: AY - 22, width: 8, height: 44, background: C.ink, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: AX1 - 4, top: AY - 22, width: 8, height: 44, background: C.ink, borderRadius: 4 }} />
      <Label x={AX0} y={AY + 24} start={0} size={48}>0</Label>
      <Label x={AX1} y={AY + 88} start={0} size={48} color={C.muted}>340 s · whistle</Label>
      <div style={{ opacity: rowsDim }}>
        <PairChip x={110} y={ROW[0] - 33} hi={8} lo={4} start={e(0, 'eight')} end={L5 + 10} />
        <PairChip x={110} y={ROW[1] - 33} hi={8} lo={5} start={e(2, 'eight')} end={L5 + 10} />
        <PairChip x={110} y={ROW[2] - 33} hi={5} lo={4} start={e(3, 'five')} end={L5 + 10} />
        <Pole t={90} y0={ROW[0]} y1={Y} at={t90} col={TEAL} moveAt={c90} />
        <Pole t={180} y0={ROW[0]} y1={Y} at={t180} col={TEAL} moveAt={c180} />
        <Pole t={270} y0={ROW[0]} y1={Y} at={t270} col={TEAL} moveAt={c270} />
        <Pole t={120} y0={ROW[1]} y1={Y} at={t120} col={AMBR} moveAt={c120} />
        <Pole t={240} y0={ROW[1]} y1={Y} at={t240} col={AMBR} moveAt={c240} />
        <Ghost y={ROW[0]} at={e(1, 'three hundred sixty')} lateAt={e(1, 'too late')} />
        <Ghost y={ROW[2]} at={e(3, 'three hundred sixty')} lateAt={e(3, 'too late')} />
      </div>
      <TLabel t={90} at={t90} />
      <TLabel t={180} at={t180} />
      <TLabel t={270} at={t270} />
      <TLabel t={120} at={t120} />
      <TLabel t={240} at={t240} />
      <EqSplit x={160} y={185} size={64} end={L3} parts={[[T`360 \div 4 =`, e(0, 'three hundred sixty')], [T`90\text{ s}`, e(0, 'ninety')]]} />
      <Chip x={160} y={185} start={e(2, 'eight')} end={L4} color={AMBR} size={56}>8 &amp; 5: +3 m/s</Chip>
      <EqSplit x={660} y={185} size={64} end={L4} parts={[[T`360 \div 3 =`, e(2, 'a pass')], [T`120\text{ s}`, e(2, 'one hundred twenty', 0, 0, 0)]]} />
      <Chip x={160} y={185} start={e(3, 'one meter')} end={L5} color={TEAL} size={56}>5 &amp; 4: 1 m/s → first pass at 360 s</Chip>
      <Chip x={160} y={185} start={e(4, 'five different')} end={L6} color={GRN} size={56}>5 different moments</Chip>
      <Chip x={160} y={185} start={L6} color={VIO} soft size={60}>Pick this when you need WHEN each pass happens</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 430, CY0 = 125, CH = 715;
const cardX = (i: number) => 60 + i * 450;
/** Wrapper: hidden before `from`, full while voiced, dimmed after `to`. */
const Dimmer: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 8) * (1 - 0.55 * ease(f, to, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Head: React.FC<{ i: number; v: string; start: number; strikeAt?: number }> = ({ i, v, start, strikeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: cardX(i) + CW / 2 - 70, top: CY0 + 14, width: 140, textAlign: 'center', fontSize: 104, fontWeight: 900, color: RED, lineHeight: 1.1, transform: `scale(${pop(f, start)})` }}>{v}</div>
      <Strike x={cardX(i) + CW / 2 - 66} y={CY0 + 66} w={132} start={strikeAt} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const e = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const X = (i: number) => cardX(i) + 22;
  const r = (i: number, y: number, parts: Part[], sz = 52) => <EqSplit x={X(i)} y={y} size={sz} parts={parts} />;
  const f = useCurrentFrame();
  void f;
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={cardX(i)} y={CY0} w={CW} h={CH} start={[0, L(2), L(3), L(4)][i]} />)}
      {/* 8 */}
      <Dimmer from={0} to={L(2)}>
        <Head i={0} v="8" start={e(0, 'eight')} strikeAt={e(1, 'round')} />
        {r(0, 285, [[T`340\text{ m}\to`, e(0, 'rounded')], [T`1`, e(0, 'one')]])}
        {r(0, 355, [[T`1020\text{ m}\to`, e(0, 'each')], [T`3`, e(0, 'three')]])}
        {r(0, 425, [[T`1360\text{ m}\to`, e(0, 'pair')], [T`4`, e(0, 'four')]])}
        <EqSplit x={X(0)} y={585} size={52} parts={[[T`1 + 3 + 4 = 8`, e(0, 'four', 0, 12)]]} />
        <div style={{ position: 'absolute', left: X(0), top: 505, width: 380, height: 22, borderRadius: 11, background: '#e3e6ee', opacity: ease(f, e(1, 'almost'), 8) }} />
        <div style={{ position: 'absolute', left: X(0), top: 505, width: 340 * (380 / 360) * ease(f, e(1, 'almost'), 24), height: 22, borderRadius: 11, background: PURP }} />
        <div style={{ position: 'absolute', left: X(0) + 376, top: 490, width: 6, height: 52, background: C.ink, opacity: ease(f, e(1, 'almost'), 8) }} />
        <Label x={X(0) + 270} y={528} start={e(1, 'a lap')} size={52} center={false} color={C.muted}>1 lap</Label>
        <Label x={X(0)} y={655} start={e(1, 'only')} size={48} center={false} w={380} color={RED}>whole laps only: round down</Label>
      </Dimmer>
      {/* 6 */}
      <Dimmer from={L(2)} to={L(3)}>
        <Head i={1} v="6" start={e(2, 'six')} strikeAt={e(2, 'nobody')} />
        <Label x={X(1)} y={300} start={e(2, 'the start')} size={52} center={false} w={380} color={C.muted}>the start counts as a pass?</Label>
        {r(1, 500, [[T`5 +`, e(2, 'five')], [T`1`, e(2, 'one')], [T`= 6`, e(2, 'one', 0, 10)]], 60)}
        <Label x={X(1)} y={600} start={e(2, 'nobody')} size={52} center={false} w={380} color={RED}>no pass at the start</Label>
      </Dimmer>
      {/* 3 */}
      <Dimmer from={L(3)} to={L(4)}>
        <Head i={2} v="3" start={e(3, 'three')} strikeAt={e(3, 'but')} />
        <TrackSvg><TrackG cx={cardX(2) + CW / 2} cy={395} R={78} L={360} dots={[{ v: 4, col: TEAL, t: 0 }, { v: 5, col: AMBR, t: 0, dim: f >= e(3, 'eight') ? 1 : 0.2 }, { v: 8, col: PURP, t: 0 }]} ringW={26} arrow={false} /></TrackSvg>
        <PairChip x={X(2)} y={525} hi={8} lo={4} start={e(3, 'fastest')} suffix={<span style={{ color: C.ink }}>→ 3</span>} />
        <PairChip x={X(2)} y={625} hi={8} lo={5} start={e(3, 'eight')} suffix={<span style={{ color: RED }}>×2</span>} />
      </Dimmer>
      {/* 4 */}
      <Dimmer from={L(4)} to={INF}>
        <Head i={3} v="4" start={e(4, 'four')} strikeAt={e(5, 'so')} />
        <PairChip x={X(3)} y={290} hi={8} lo={4} start={e(4, 'that one pair')} />
        {r(3, 375, [[T`1360\text{ m}`, e(4, 'its gain')]], 56)}
        <Label x={X(3)} y={450} start={e(4, 'rounded')} size={52} center={false} color={RED}>→ 4 laps?</Label>
        <Strike x={X(3)} y={485} w={210} start={e(5, 'so')} />
        <EqSplit x={X(3)} y={540} size={56} parts={[[T`1360 <`, e(5, 'short')], [T`1440`, e(5, 'one thousand four hundred forty')]]} />
        <Label x={X(3)} y={625} start={e(5, 'four laps')} size={48} center={false} color={C.muted}>4 laps = 1440 m</Label>
        <Chip x={X(3)} y={715} start={e(5, 'three times')} color={OK} size={52}>3 passes</Chip>
      </Dimmer>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const tg = sq(scene, 1, 'three five eight', 'at');
  return (
    <>
      <Chip x={RX} y={150} start={0} color={GRN} size={64}>Your turn!</Chip>
      <TrackSvg><TrackG cx={TCX} cy={TCY} R={TR} L={400} dots={stack([3, 5, 8])} ringW={44} /></TrackSvg>
      <Label x={TCX} y={TCY + TR + 36} start={wf(scene, 0, 'four hundred')} size={48} weight={900}>400 m around</Label>
      <CenterTags cx={TCX} cy={TCY} vs={[8, 5, 3]} starts={[tg[2], tg[1], tg[0]]} />
      <Chip x={RX} y={400} start={wf(scene, 2, 'three hundred')} color={GRN} soft size={64}>first 300 s</Chip>
      <Label x={RX} y={520} start={wf(scene, 2, 'how many')} size={84} weight={900} center={false}>How many passes?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <TrackSvg><TrackG cx={330} cy={520} R={150} L={400} dots={stack([3, 5, 8])} ringW={34} arrow={false} /></TrackSvg>
    <Label x={330} y={720} start={0} size={48}>400 m around</Label>
    <Label x={680} y={330} start={0} size={60} center={false}>speeds 3, 5, 8 m/s</Label>
    <Label x={680} y={430} start={0} size={60} center={false}>first 300 s</Label>
    <Label x={680} y={540} start={0} size={72} center={false} color={GRN} weight={900}>How many passes?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VR = (k: number) => [110, 316, 522][k];
const VA: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const e = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const bx0 = 1000, bx1 = 1860, mx = 1700;
  return (
    <>
      {/* row 1: 8 & 3 */}
      <PairChip x={60} y={VR(0)} hi={8} lo={3} start={e(0, 'eight')} badge="3 passes" badgeAt={e(1, 'three passes')} />
      <EqSplit x={60} y={VR(0) + 72} size={56} parts={[[T`8 - 3 =`, e(0, 'the gap')], [T`5\text{ m/s}`, e(0, 'grows five', 1)]]} />
      <EqSplit x={60} y={VR(0) + 140} size={56} parts={[[T`5 \times 300 =`, e(0, 'five times')], [T`1500\text{ m}`, e(0, 'one thousand five hundred')]]} />
      <GapBar x0={bx0} x1={bx1} y={VR(0) + 118} max={mx} start={e(0, 'five times')} color={PURP}
        fill={[{ from: 0, to: 1500, at: e(0, 'one thousand five hundred'), dur: 30 }]}
        ticks={[
          { m: 400, at: e(1, 'four hundred'), mark: 'ok' },
          { m: 800, at: e(1, 'eight hundred'), mark: 'ok' },
          { m: 1200, at: e(1, 'one thousand two hundred'), mark: 'ok' },
          { m: 1600, at: e(1, 'one thousand six hundred'), mark: 'no' },
        ]} />
      {/* row 2: 8 & 5 */}
      <PairChip x={60} y={VR(1)} hi={8} lo={5} start={e(2, 'eight')} badge="2 passes" badgeAt={e(2, 'two passes')} />
      <EqSplit x={60} y={VR(1) + 72} size={56} parts={[[T`3 \times 300 =`, e(2, 'three times')], [T`900\text{ m}`, e(2, 'nine hundred')]]} />
      <GapBar x0={bx0} x1={bx1} y={VR(1) + 118} max={mx} start={e(2, 'three times')} color={PURP}
        fill={[{ from: 0, to: 900, at: e(2, 'nine hundred'), dur: 30 }]}
        ticks={[{ m: 400, at: e(2, 'four hundred'), mark: 'ok' }, { m: 800, at: e(2, 'eight hundred'), mark: 'ok' }]} />
      {/* row 3: 5 & 3 */}
      <PairChip x={60} y={VR(2)} hi={5} lo={3} start={e(3, 'five')} badge="1 pass" badgeAt={e(3, 'one pass')} />
      <EqSplit x={60} y={VR(2) + 72} size={56} parts={[[T`2 \times 300 =`, e(3, 'two times')], [T`600\text{ m}`, e(3, 'six hundred')]]} />
      <GapBar x0={bx0} x1={bx1} y={VR(2) + 118} max={mx} start={e(3, 'two times')} color={AMBR}
        fill={[{ from: 0, to: 600, at: e(3, 'six hundred'), dur: 30 }]}
        ticks={[{ m: 400, at: e(3, 'four hundred'), mark: 'ok' }]} />
      <EqSplit x={420} y={752} size={72} parts={[[T`3`, e(4, 'three')], [T`+ 2`, e(4, 'two')], [T`+ 1`, e(4, 'one')], [T`= 6`, e(5, 'six')]]} lastColor={OK} />
      <Confetti x={1500} y={780} start={end} seed={6} />
      <Chip x={1330} y={740} start={end} color={OK} size={72}>6 passes</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'two runners')} end={L2} size={72} weight={900}>One pass for every WHOLE lap</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'the faster')} end={L2} size={60} weight={800} color={C.muted}>the faster runner gains</Label>
      <Chip x={960} y={490} center start={wf(scene, 0, 'once')} end={L2} color={GRN} size={62}>one pass</Chip>
      <Label x={960} y={240} start={wf(scene, 1, 'split')} end={L3 + 400} size={72} weight={900} color={GRN}>Split into pairs</Label>
      <Label x={960} y={350} start={wf(scene, 1, 'find')} end={L3 + 400} size={60} weight={800}>gain = speed difference × time</Label>
      <Chip x={960} y={490} center start={wf(scene, 1, 'count')} end={L3 + 400} color={VIO} soft size={62}>count whole laps (round down)</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the finish line!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fast': Sol1Fast,
  'sol1-others': Sol1Others,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the track with three runners and their speeds. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Laps', <span key="u" style={{ color: RED }}>Whom?</span>]}>
    <div style={{ position: 'relative', width: 800, height: 600 }}>
      <svg width={800} height={600} viewBox="0 0 800 600">
        <TrackG cx={380} cy={300} R={170} L={360} ringW={60} arrow={false}
          dots={[{ v: 1, col: TEAL, t: 188 }, { v: 1, col: AMBR, t: 247 }, { v: 1, col: PURP, t: 16 }]} />
        <text x={400} y={565} fontSize={64} fontWeight={900} textAnchor="middle" fill={TEAL}>4 m/s</text>
        <text x={592} y={382} fontSize={60} fontWeight={900} textAnchor="start" fill={AMBR}>5 m/s</text>
        <text x={30} y={140} fontSize={64} fontWeight={900} textAnchor="start" fill={PURP}>8 m/s</text>
        <circle cx={380} cy={250} r={36} fill="none" stroke={GRN} strokeWidth={8} />
        <rect x={368} y={196} width={24} height={10} rx={3} fill={GRN} />
        <line x1={380} y1={250} x2={380} y2={228} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        <line x1={380} y1={250} x2={396} y2={258} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        <text x={380} y={362} fontSize={72} fontWeight={900} textAnchor="middle" fill={GRN}>340 s</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
