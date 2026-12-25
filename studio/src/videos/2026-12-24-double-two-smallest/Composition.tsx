import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-double-two-smallest';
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
const NEU = '#e8eaf1';

/** Frame (scene-relative) a fraction t into line i. */
const A = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the voice ends in line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + s.lines[i].frames - 20);

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const Tk = <span style={{ color: OK, fontWeight: 900 }}>✓</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Bracket under a run of tiles. */
const Br: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, start, 14), height: 18, boxSizing: 'border-box', borderBottom: `7px solid ${color}`, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderRadius: '0 0 12px 12px', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** Text that reads "?" until `at`, then the value in green. */
const Rev: React.FC<{ at: number; value: string; size?: number }> = ({ at: a, value, size = 64 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  return <span style={{ fontSize: size, fontWeight: 900, color: done ? OK : VIO, display: 'inline-block', transform: `scale(${done ? 0.8 + 0.2 * pop(f, a) : 1})` }}>{done ? value : '?'}</span>;
};

// ---------- the six tiles ----------
type Tone = 'q' | 'x' | 'ok' | 'num' | 'red' | 'amb' | 'grey';
type TS = { text?: string; tone?: Tone; lift?: number; dim?: number; glow?: number; tag?: string; tagTone?: Tone; hide?: boolean; cross?: boolean; pop?: number };
const TONES: Record<Tone, { bg: string; fg: string; bd: string }> = {
  q: { bg: VT, fg: VIO, bd: VIO },
  x: { bg: VT, fg: VIO, bd: VIO },
  ok: { bg: 'rgba(33,196,93,0.16)', fg: OK, bd: OK },
  num: { bg: NEU, fg: C.ink, bd: '#cfd4e2' },
  red: { bg: '#fff', fg: RED, bd: RED },
  amb: { bg: 'rgba(245,159,10,0.16)', fg: '#b86e00', bd: AMB },
  grey: { bg: '#f1f2f6', fg: C.muted, bd: '#d9dce6' },
};
const lifted = (f: number, s: number, e = INF) => ease(f, s, 12) * (1 - ease(f, e, 12));
const tileLeft = (i: number, n: number, cx: number, tw: number, gap: number) => cx - (n * tw + (n - 1) * gap) / 2 + i * (tw + gap);

const TileRow: React.FC<{ cx: number; y: number; n?: number; tw?: number; th?: number; fs?: number; gap?: number; start?: number; end?: number; st: (i: number, f: number) => TS }> = ({
  cx, y, n = 5, tw = 150, th = 110, fs = 56, gap = 22, start = 0, end = INF, st,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {Array.from({ length: n }, (_, i) => {
        const s = st(i, f);
        if (s.hide) return null;
        const t = TONES[s.tone ?? 'q'];
        const left = tileLeft(i, n, cx, tw, gap);
        const lift = s.lift ?? 0;
        const tg = s.tag ? TONES[s.tagTone ?? 'ok'] : null;
        return (
          <div key={i}>
            {lift > 0.05 && <div style={{ position: 'absolute', left, top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${t.bd}`, opacity: 0.55 * lift }} />}
            <div style={{ position: 'absolute', left, top: y, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: fs, fontWeight: 900, background: t.bg, color: t.fg, border: `6px solid ${t.bd}`, fontStyle: s.tone === 'x' ? 'italic' : 'normal', whiteSpace: 'nowrap',
              transform: `translateY(${-lift * 70}px) scale(${s.pop ?? 1})`, opacity: 1 - 0.65 * (s.dim ?? 0), boxShadow: s.glow ? `0 0 ${10 + 22 * s.glow}px ${VIO}` : 'none' }}>
              {s.text ?? '?'}
              {s.cross && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 10, borderRadius: 5, background: RED, transform: 'rotate(-14deg)' }} />}
            </div>
            {tg && s.tag && (
              <div style={{ position: 'absolute', left: left + tw / 2, top: y - 62 - lift * 70, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: tg.bg, color: tg.fg, border: `4px solid ${tg.bd}`, borderRadius: 999, padding: '0 8px', fontSize: 48, fontWeight: 900, lineHeight: '54px' }}>{s.tag}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choice chips ----------

const base = (i: number): TS => ({ tone: i < 2 ? 'q' : i < 4 ? 'grey' : 'amb' });
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 12) }}>
      {mk(m1, 'Five different positive whole numbers')} have {mk(m2, 'mean 12')}. {mk(m3, 'When each of the two smallest numbers is doubled, the mean becomes 14')}. What is the {mk(m4, 'greatest possible value of the largest number')}?
    </div>
  );
};
const CHOICES = ['33', '34', '35', '37', '40'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redAt?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, redAt = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.1, gp)})`, textDecoration: red ? 'line-through' : 'none', textDecorationThickness: 5 }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const IN = { cx: 960, y: 330, tw: 180, th: 140, fs: 64, gap: 28 };
const tl = (i: number, t: { cx: number; tw: number; gap: number }, n = 5) => tileLeft(i, n, t.cx, t.tw, t.gap);
const Intro: SceneComponent = ({ scene }) => {
  const g = A(scene, 0, 0.5);
  return (
    <>
      <Label x={700} y={215} start={A(scene, 0, 0.15)} size={60} color={VIO}>five secret numbers</Label>
      <TileRow {...IN} st={(i, ff) => ({ ...base(i), glow: i === 4 && ff >= g ? 0.5 + 0.5 * Math.sin(ff / 6) : 0 })} />
      <Label x={tl(4, IN) + 90} y={265} start={g} size={52} color={GRN}>▲</Label>
      <Label x={tl(4, IN) + 150} y={265} start={g} center={false} size={52} color={GRN}>how big?</Label>
    </>
  );
};

// ---------- question ----------
const QT = { cx: 565, y: 200, tw: 150, th: 110, fs: 56, gap: 22 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L2 = A(scene, 1, 0.8), L3 = A(scene, 2, 0.35);
  const pulses = [0.1, 0.3, 0.5, 0.68, 0.88].map((t) => A(scene, 4, t));
  return (
    <>
      <TileRow cx={960 - 395 * k} y={330 - 130 * k} tw={180 - 30 * k} th={140 - 30 * k} fs={64 - 8 * k} gap={28 - 6 * k} st={(i, ff) => ({ ...base(i), tag: i < 2 && ff >= L3 ? '×2' : undefined, tagTone: 'x' })} />
      <Chip x={1060} y={222} start={L2} color={VIO} soft size={56}>mean 12</Chip>
      <Chip x={1440} y={222} start={L3} color={RED} soft size={56}>mean 14</Chip>
      <QCard y={350} w={1800} sz={50} m1={A(scene, 1, 0.45)} m2={A(scene, 1, 0.75)} m3={A(scene, 2)} m4={A(scene, 3, 0.2)} />
      <ChoiceRow x={60} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = A(scene, 1, 0.6);
  return (
    <>
      <TileRow {...QT} y={300} st={(i, ff) => ({ ...base(i), tag: i < 2 && ff >= A(scene, 0, 0.6) ? '×2' : undefined, tagTone: 'x', glow: i === 4 && ff >= g ? 0.5 + 0.5 * Math.sin(ff / 6) : 0 })} />
      <Label x={QT.cx - 150} y={440} start={A(scene, 0, 0.1)} size={52} color={VIO}>smallest</Label>
      <Label x={QT.cx + 150} y={440} start={A(scene, 0, 0.1)} size={52} color={C.muted}>→ → →</Label>
      <Label x={tl(4, QT) + 75} y={440} start={A(scene, 0, 0.1)} size={52} color={AMB}>largest</Label>
      <Chip x={1060} y={320} start={A(scene, 1, 0.1)} color={VIO} soft size={56}>all different</Chip>
      <Label x={tl(4, QT) + 75} y={235} start={g} size={52} color={GRN}>▲</Label>
      <Label x={tl(4, QT) + 150} y={235} start={g} center={false} size={52} color={GRN}>as big as possible</Label>
      <Label x={100} y={640} start={A(scene, 0, 0.45)} center={false} size={52} color={VIO}>only the first two are doubled</Label>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <TileRow cx={420} y={690} tw={100} th={80} fs={48} gap={14} st={(i) => base(i)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: totals ----------
const S1 = { cx: 565, y: 330, tw: 150, th: 110, fs: 56, gap: 22 };
const SolTotals: SceneComponent = ({ scene }) => {
  const cp = A(scene, 2, 0.3);
  const sh = (i: number) => tl(i, S1);
  const by = S1.y + S1.th + 16;
  return (
    <>
      <TileRow {...S1} st={(i) => base(i)} />
      <EqSplit x={1050} y={180} parts={[[T`5 \times 12 =`, A(scene, 0, 0.5)], [T`60`, A(scene, 0, 0.75)]]} />
      <EqSplit x={1050} y={280} parts={[[T`5 \times 14 =`, A(scene, 1, 0.2)], [T`70`, A(scene, 1, 0.4)]]} />
      <EqSplit x={1050} y={380} parts={[[T`70 - 60 =`, A(scene, 1, 0.6)], [<Rev key="r" at={A(scene, 1, 0.8)} value="10" size={64} />, A(scene, 1, 0.8)]]} />
      {/* each of the two smallest slides out an identical copy */}
      {[0, 1].map((i) => (
        <CopyTile key={i} x={sh(i)} y={S1.y} tw={S1.tw} th={S1.th} start={cp + i * 6} />
      ))}
      <Chip x={sh(2) - 10} y={170} start={A(scene, 2, 0.5)} color={VIO} soft size={52}>added: 10</Chip>
      <Br x1={sh(0)} x2={sh(1) + S1.tw} y={by} start={A(scene, 2, 0.8)} />
      <EqSplit x={(sh(0) + sh(1) + S1.tw) / 2} y={by + 28} center parts={[[T`10`, A(scene, 2, 0.85)]]} />
      <Label x={(sh(0) + sh(1) + S1.tw) / 2} y={by + 100} start={A(scene, 2, 0.85)} size={48} color={VIO}>two smallest</Label>
    </>
  );
};
/** An identical copy of a tile that slides up and out. */
const CopyTile: React.FC<{ x: number; y: number; tw: number; th: number; start: number }> = ({ x, y, tw, th, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: y - 160 * k, width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, background: VT, color: VIO, border: `6px solid ${VIO}`, opacity: 0.4 + 0.6 * k }}>?</div>
  );
};

// ---------- solution 1: the pair ----------
const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = (i: number) => tl(i, S1);
  const L2 = A(scene, 1), L3 = A(scene, 2), L4 = A(scene, 3), L5 = A(scene, 4);
  const BX = 1060, BW = 700, U = BW / 10;
  // the cut: slides during line 3 without numbers, 5|5 (red) then 4|6 in line 4
  const slide = ease(f, L3 + 6, 90);
  const five = A(scene, 3, 0.25), four = A(scene, 3, 0.55);
  const cut = f < five ? 1 + 4 * slide : f < four ? 5 : 4;
  const shown = f >= five;
  const match = f >= five && f < four;
  const barEnd = L5;
  return (
    <>
      <TileRow {...S1} st={(i, ff) => {
        if (i < 2 && ff >= four + 10) return { text: i === 0 ? '4' : '6', tone: 'ok', pop: 0.9 + 0.1 * pop(ff, four + 10) };
        if ((i === 2 || i === 3) && ff >= L5 + 10 + (i - 2) * 25) return { text: i === 2 ? '7' : '8', tone: 'ok', pop: 0.9 + 0.1 * pop(ff, L5 + 10 + (i - 2) * 25) };
        return base(i);
      }} />
      {/* total 60 over everything */}
      <Br x1={sh(0)} x2={sh(4) + S1.tw} y={S1.y - 112} start={A(scene, 0, 0.1)} />
      <Label x={(sh(0) + sh(4) + S1.tw) / 2} y={S1.y - 190} start={A(scene, 0, 0.1)} size={64} color={C.ink} weight={900}>total 60</Label>
      {[0, 1, 2, 3].map((i) => (
        <Label key={i} x={sh(i) + 75} y={S1.y - 90} start={A(scene, 0, 0.45 + i * 0.1)} size={52} color={GRN}>▼</Label>
      ))}
      {/* pair 10 */}
      <Br x1={sh(0)} x2={sh(1) + S1.tw} y={S1.y + S1.th + 16} start={A(scene, 1, 0.1)} end={L3} />
      <EqSplit x={(sh(0) + sh(1) + S1.tw) / 2} y={S1.y + S1.th + 44} center end={L3} parts={[[T`10`, A(scene, 1, 0.12)]]} />
      {[2, 3].map((i) => (
        <Label key={i} x={sh(i) + 75} y={S1.y + S1.th + 16} start={A(scene, 1, 0.55)} end={L3} size={48} color={GRN}>↑</Label>
      ))}
      <Label x={(sh(2) + sh(3) + S1.tw) / 2} y={S1.y + S1.th + 110} start={A(scene, 1, 0.55)} end={L3} size={48} color={GRN}>must come after tile 2</Label>
      {/* the ten-block with a sliding cut */}
      <Win from={L3} to={barEnd}>
        <Label x={BX + BW / 2} y={170} start={L3} size={56} color={VIO} weight={900}>the two smallest: 10</Label>
        <div style={{ position: 'absolute', left: BX, top: 260, width: BW, height: 100, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${VIO}`, background: 'rgba(123,97,255,0.06)', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: cut * U, height: '100%', background: match ? 'rgba(239,67,67,0.25)' : VT }} />
        </div>
        <div style={{ position: 'absolute', left: BX + cut * U - 5, top: 235, width: 10, height: 150, borderRadius: 5, background: match ? RED : VIO }} />
        {shown && (
          <>
            <Label x={BX + (cut * U) / 2} y={380} start={five} size={64} color={match ? RED : OK} weight={900}>{String(cut)}</Label>
            <Label x={BX + (cut * U + BW) / 2} y={380} start={five} size={64} color={match ? RED : OK} weight={900}>{String(10 - cut)}</Label>
          </>
        )}
        <Label x={BX + BW / 2} y={480} start={five} end={four} size={64} color={RED} weight={900}>match ✗</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const r3 = A(scene, 2, 0.1);
  const end = lineEnd(scene, 2);
  const L4 = A(scene, 3);
  const dbl = A(scene, 3, 0.2);
  return (
    <>
      <TileRow {...S1} y={400} st={(i, ff) => {
        if (i === 4) return ff >= r3 ? { text: '35', tone: 'ok', pop: 0.85 + 0.15 * pop(ff, r3) } : { tone: 'amb' };
        const v = [4, 6, 7, 8][i];
        const d = i < 2 && ff >= dbl;
        return { text: d ? String(v * 2) : String(v), tone: i < 2 ? (d ? 'x' : 'ok') : 'ok', tag: d ? '×2' : undefined, tagTone: 'x' };
      }} />
      <EqSplit x={100} y={160} parts={[[T`4 + 6 + 7 + 8 =`, A(scene, 0, 0.3)], [T`25`, A(scene, 0, 0.7)]]} />
      <EqSplit x={100} y={250} parts={[[T`60 - 25 =`, A(scene, 1, 0.3)], [<Rev key="r" at={r3} value="35" size={64} />, A(scene, 1, 0.6)]]} />
      <EqSplit x={100} y={570} parts={[[T`8 + 12 + 7 + 8 + 35 =`, L4], [T`70`, A(scene, 3, 0.7)], [Tk, A(scene, 3, 0.8)]]} />
      <ChoiceRow x={60} y={700} size={48} greenAt={r3} />
      <Confetti x={1600} y={300} start={end} seed={7} />
      <Badge x={1600} y={300} value="35" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: list the pairs ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = [110, 620, 1160];
  const row = (k: number) => 250 + k * 78;
  const pairs = ['1 + 9', '2 + 8', '3 + 7', '4 + 6'];
  const nxt = ['10, 11', '9, 10', '8, 9', '7, 8'];
  const big = ['29', '31', '33', '35'];
  const pAt = [0.2, 0.4, 0.6, 0.8].map((t) => A(scene, 1, t));
  const nAt = [A(scene, 2, 0.2), A(scene, 3, 0.1), A(scene, 3, 0.55), A(scene, 4, 0.1)];
  const bAt = [A(scene, 2, 0.7), A(scene, 3, 0.3), A(scene, 3, 0.8), A(scene, 4, 0.4)];
  const glow = f >= bAt[3] ? 0.5 + 0.5 * Math.sin(f / 6) : 0;
  return (
    <>
      <Label x={col[0]} y={170} start={A(scene, 0, 0.3)} center={false} size={52} color={VIO} weight={900}>two smallest</Label>
      <Label x={col[1]} y={170} start={A(scene, 0, 0.5)} center={false} size={52} color={C.muted} weight={900}>next two</Label>
      <Label x={col[2]} y={170} start={A(scene, 0, 0.7)} center={false} size={52} color={AMB} weight={900}>largest</Label>
      {pairs.map((p, k) => (
        <div key={k}>
          <Label x={col[0]} y={row(k)} start={pAt[k]} center={false} size={56} color={VIO}>{p}</Label>
          <Label x={col[1]} y={row(k)} start={nAt[k]} center={false} size={56} color={C.ink}>{nxt[k]}</Label>
          <Label x={col[2] - 70} y={row(k)} start={nAt[k]} center={false} size={56} color={C.muted}>→</Label>
          <Label x={col[2]} y={row(k)} start={bAt[k]} center={false} size={56} color={k === 3 ? OK : C.ink} weight={900}>
            <span style={{ display: 'inline-block', padding: '0 14px', borderRadius: 14, boxShadow: k === 3 && glow ? `0 0 ${10 + 22 * glow}px ${OK}` : 'none' }}>{big[k]}</span>
          </Label>
        </div>
      ))}
      <Label x={col[0]} y={row(4)} start={A(scene, 1, 0.85)} center={false} size={56} color={RED}><span style={{ textDecoration: 'line-through', textDecorationThickness: 5 }}>5 + 5</span> repeats</Label>
      <Chip x={960} y={700} center start={A(scene, 5, 0.6)} color={GRN} size={56}>few pairs? list them all</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1), L3 = A(scene, 2), L5 = A(scene, 4), L6 = A(scene, 5), L7 = A(scene, 6);
  const redAt = { 3: 0, 4: L3, 1: L5, 0: L6 };
  const endAll = scene.frames - 8;
  const tr = { cx: 700, tw: 150, th: 110, gap: 22 };
  const list = (vals: string[], tones: Tone[], y: number, start: number, end: number, step: number, gate = 0) => (
    <TileRow cx={tr.cx} y={y} start={start} end={end} st={(i, ff) => ({ text: vals[i], tone: tones[i], hide: ff < start + gate + i * step, pop: 0.9 + 0.1 * pop(ff, start + gate + i * step) })} />
  );
  return (
    <>
      <ChoiceRow x={60} y={160} size={52} greenAt={0} redAt={redAt} />
      {/* D 37: a repeat */}
      <Card x={60} y={270} w={1800} h={540} start={0} end={L3} />
      <Label x={120} y={290} start={A(scene, 0, 0.3)} end={L3} center={false} size={52}>what you&apos;d get if you used 5 + 5, then 6 + 7</Label>
      {list(['5', '5', '6', '7', '37'], ['red', 'red', 'num', 'num', 'amb'], 440, 0, L3, 8, A(scene, 0, 0.5))}
      <Label x={tl(0, tr) + 75 + 86} y={570} start={A(scene, 1, 0.3)} end={L3} size={64} color={RED} weight={900}>✗ two 5s match</Label>
      {/* E 40: not enough left */}
      <Card x={60} y={270} w={1800} h={540} start={L3} end={L5} />
      <EqSplit x={120} y={300} end={L5} parts={[[T`60 - 40 =`, A(scene, 2, 0.15)], [T`20`, A(scene, 2, 0.4)]]} />
      <EqSplit x={120} y={400} end={L5} parts={[[T`20 - 10 =`, A(scene, 2, 0.6)], [T`10`, A(scene, 2, 0.85)], [W('  for the 3rd and 4th'), A(scene, 2, 0.88)]]} />
      <EqSplit x={120} y={500} end={L5} parts={[[T`\text{at least } 7 + 8 =`, A(scene, 3, 0.35)], [T`15`, A(scene, 3, 0.6)]]} />
      <Label x={120} y={620} start={A(scene, 3, 0.75)} end={L5} center={false} size={64} color={RED} weight={900}>10 is less than 15 ✗</Label>
      {/* B 34 and A 33: valid, but smaller */}
      <Card x={60} y={270} w={1800} h={260} start={L5} end={endAll} color={OK} />
      {list(['4', '6', '7', '9', '34'], ['ok', 'ok', 'ok', 'ok', 'amb'], 330, L5, endAll, 7, A(scene, 4, 0.5) - L5)}
      <Label x={1230} y={355} start={A(scene, 4, 0.8)} end={endAll} center={false} size={56} color={OK} weight={900}>✓ valid</Label>
      <Card x={60} y={560} w={1800} h={260} start={L6} end={endAll} color={OK} />
      {list(['3', '7', '8', '9', '33'], ['ok', 'ok', 'ok', 'ok', 'amb'], 620, L6, endAll, 7, A(scene, 5, 0.5) - L6)}
      <Label x={1230} y={645} start={A(scene, 5, 0.8)} end={endAll} center={false} size={56} color={OK} weight={900}>✓ valid</Label>
      <Chip x={1100} y={160} start={L7} end={endAll} color={OK} size={52}>35 beats both</Chip>
    </>
  );
};

// ---------- variant ----------
const V5 = { cx: 960, y: 300, tw: 180, th: 140, fs: 64, gap: 28 };
const Variant: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1);
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={400} y={165} start={0} center={false} size={48} color={VIO}>5 different positive whole numbers</Label>
      <TileRow {...V5} st={(i, ff) => ({ ...base(i), hide: ff < A(scene, 0, 0.35) + i * 7, tag: i < 2 && ff >= L2 ? '×2' : undefined, tagTone: 'x' })} />
      <Chip x={960} y={500} center start={A(scene, 0, 0.7)} color={VIO} soft size={60}>mean 15</Chip>
      <Chip x={960} y={610} center start={A(scene, 1, 0.5)} color={RED} soft size={60}>mean 18</Chip>
      <Label x={960} y={720} start={A(scene, 1, 0.8)} size={64} color={VIO} weight={900}>largest = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Label x={400} y={165} start={0} center={false} size={48} color={VIO}>5 different positive whole numbers</Label>
    <TileRow cx={420} y={340} tw={110} th={90} fs={48} gap={14} st={(i) => ({ ...base(i), tag: i < 2 ? '×2' : undefined, tagTone: 'x' })} />
    <Chip x={60} y={480} start={0} color={VIO} soft size={56}>mean 15 → 18</Chip>
    <Label x={60} y={620} start={0} center={false} size={64} color={VIO} weight={900}>largest = ?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA = { cx: 565, y: 200, tw: 150, th: 110, fs: 56, gap: 22 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const sp = A(scene, 1, 0.75), nx = A(scene, 2, 0.35);
  const r5 = A(scene, 4);
  const end = lineEnd(scene, 4);
  return (
    <>
      <TileRow {...VA} st={(i, ff) => {
        if (i === 4) return ff >= r5 ? { text: '41', tone: 'ok', pop: 0.85 + 0.15 * pop(ff, r5) } : { tone: 'amb' };
        if (i < 2 && ff >= sp) return { text: i === 0 ? '7' : '8', tone: 'ok', pop: 0.9 + 0.1 * pop(ff, sp) };
        if (i >= 2 && ff >= nx + (i - 2) * 25) return { text: i === 2 ? '9' : '10', tone: 'ok', pop: 0.9 + 0.1 * pop(ff, nx + (i - 2) * 25) };
        return base(i);
      }} />
      <EqSplit x={60} y={400} parts={[[T`5 \times 15 =`, A(scene, 0, 0.25)], [T`75`, A(scene, 0, 0.45)]]} />
      <EqSplit x={60} y={490} parts={[[T`5 \times 18 =`, A(scene, 0, 0.6)], [T`90`, A(scene, 0, 0.85)]]} />
      <EqSplit x={60} y={580} parts={[[T`90 - 75 =`, A(scene, 1, 0.15)], [T`15`, A(scene, 1, 0.35)]]} />
      <EqSplit x={1000} y={400} parts={[[T`7 + 8 + 9 + 10 =`, A(scene, 2, 0.5)], [T`34`, A(scene, 2, 0.9)]]} />
      <EqSplit x={1000} y={490} parts={[[T`75 - 34 =`, A(scene, 3, 0.1)], [<Rev key="r" at={r5} value="41" size={64} />, A(scene, 3, 0.4)]]} />
      <Confetti x={1500} y={720} start={end} seed={9} />
      <Badge x={1500} y={720} value="41" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = A(scene, 1), L3 = A(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={A(scene, 0, 0.3)} end={L2} size={64} weight={900}>×2 = one more copy</Label>
      <Label x={960} y={380} start={A(scene, 0, 0.7)} end={L2} size={60} weight={800} color={VIO}>→ the total grows by that much</Label>
      <Label x={960} y={260} start={L2 + 20} end={L3 + 400} size={64} weight={900} color={GRN}>others small</Label>
      <Label x={960} y={380} start={A(scene, 1, 0.55)} end={L3 + 400} size={60} weight={800} color={VIO}>→ the largest gets the rest</Label>
      <SignOff start={A(scene, 2, 0.3)} text="Happy number hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-totals': SolTotals,
  'sol1-pair': SolPair,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five equal "?" tiles, ×2 on the first two, an arrow up on the last. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Top', <span key="u" style={{ color: RED }}>Number?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {Array.from({ length: 5 }, (_, i) => {
        const left = 6 + i * 128;
        const dbl = i < 2, last = i === 4;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: 240, width: 112, height: 140, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, background: dbl ? VT : last ? 'rgba(245,159,10,0.16)' : '#f1f2f6', color: dbl ? VIO : last ? '#b86e00' : C.muted, border: `6px solid ${dbl ? VIO : last ? AMB : '#d9dce6'}`, boxShadow: last ? `0 0 34px ${AMB}` : 'none' }}>?</div>
            {dbl && <div style={{ position: 'absolute', left: left + 56, top: 170, transform: 'translateX(-50%) rotate(-6deg)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 56, fontWeight: 900 }}>×2</div>}
            {last && <div style={{ position: 'absolute', left: left + 56, top: 70, transform: 'translateX(-50%)', fontSize: 150, fontWeight: 900, color: OK, lineHeight: 1 }}>↑</div>}
          </div>
        );
      })}
    </div>
  </ThumbFrame>
);

export type { Scene };
