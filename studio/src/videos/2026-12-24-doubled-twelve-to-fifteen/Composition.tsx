import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-doubled-twelve-to-fifteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const LIME = '#8ccf2d';
const MET = '#8d9ab3';
const BLU = C.blue;
const PNK = '#ec4899';
const a = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the spoken end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, at(s, i, 0.92));

const W = (t: string) => <span>{t}</span>;
const Ni = () => <i style={{ fontWeight: 900 }}>n</i>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill whose text grows part by part (each part shows when it is spoken). Left-anchored unless `center`. */
const PartChip: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; color: string; size?: number; soft?: boolean; center?: boolean; end?: number }> = ({
  x, y, parts, color, size = 50, soft = true, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const p = pop(f, parts[0][1]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1, p)})`, transformOrigin: '0 50%', opacity: ease(f, parts[0][1], 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {parts.map(([t, s], i) => (f >= s ? <span key={i} style={{ opacity: ease(f, s, 6) }}>{t}</span> : null))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => (
  <PartChip x={x} y={y} parts={[[children, start]]} color={color} size={size} soft={soft} center={center} end={end} />
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; fs?: number }> = ({ x, y, value, start, fs = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A big rounded tile ("n", "3n"). */
const Tile: React.FC<{ x: number; y: number; w?: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, w = 260, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 220, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color, transform: `scale(${Math.min(1.08, pop(f, start))})`, boxShadow: '0 8px 26px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

// ---------- block stacks: one stack per prime, one block per power ----------
const GAP = 6;
const Stack: React.FC<{ x: number; base: number; bs?: number; starts: number[]; color: string; recolor?: [number, string]; drop?: number[]; lift?: number; label?: React.ReactNode; labelAt?: number; labelColor?: string }> = ({
  x, base, bs = 70, starts, color, recolor, drop = [], lift, label, labelAt = 0, labelColor,
}) => {
  const f = useCurrentFrame();
  const col = recolor && f >= recolor[0] ? recolor[1] : color;
  return (
    <>
      {starts.map((s, k) => {
        if (f < s) return null;
        const isDrop = drop.includes(k);
        const dy = isDrop ? (1 - ease(f, s, 14)) * -260 : 0;
        const liftOn = lift !== undefined && k === starts.length - 1;
        const ly = liftOn ? -ease(f, lift!, 16) * 170 : 0;
        const lo = liftOn ? 1 - ease(f, lift! + 4, 14) : 1;
        if (lo <= 0) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: x - bs / 2, top: base - (k + 1) * bs - k * GAP + dy + ly, width: bs, height: bs, borderRadius: 12, background: col, opacity: (isDrop ? ease(f, s, 6) : 1) * lo, transform: `scale(${isDrop ? 1 : Math.min(1, pop(f, s))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }} />
        );
      })}
      {label !== undefined && f >= labelAt && (
        <div style={{ position: 'absolute', left: x - 100, top: base + 12, width: 200, textAlign: 'center', fontSize: 56, fontWeight: 900, color: labelColor ?? col, opacity: ease(f, labelAt, 8) }}>{label}</div>
      )}
    </>
  );
};

const Lock: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: 'translateX(-50%)' }}>
      <svg width={52} height={64} viewBox="0 0 52 64"><path d="M12 28 V18 a14 14 0 0 1 28 0 V28" fill="none" stroke={MET} strokeWidth={7} /><rect x={4} y={28} width={44} height={32} rx={8} fill={MET} /></svg>
      <span style={{ fontSize: 52, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>unchanged</span>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The number <Ni /> has {mk(m1, 'only 2 and 3')} as prime factors. The number <Ni /> has {mk(m2, '12 positive divisors')} and {mk(m3, <>2<Ni /> has 15 positive divisors</>)}. What is <Ni />?
    </div>
  );
};
const CHOICES = ['48', '72', '96', '108', '144'];
const ChoiceRow: React.FC<{ x?: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, top: y, width: x === undefined ? 1920 : undefined, justifyContent: x === undefined ? 'center' : 'flex-start', display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the divisor grid ----------
const PX0 = 700, PX1 = 1450, PY0 = 250, CH = 90;
const COLX = [825, 1075, 1325];
const ROWY = [0, 1, 2, 3].map((k) => PY0 + 45 + k * CH);
const VRY = PY0 + 4 * CH + 45;
const wavyPath = (x0: number, y0: number, x1: number, y1: number) => {
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 10) p.push(`${x},${y0 + 7 * Math.sin(x / 37)}`);
  for (let y = y0; y <= y1; y += 10) p.push(`${x1 + 7 * Math.sin(y / 29)},${y}`);
  for (let x = x1; x >= x0; x -= 10) p.push(`${x},${y1 + 7 * Math.sin(x / 41)}`);
  for (let y = y1; y >= y0; y -= 10) p.push(`${x0 + 7 * Math.sin(y / 31)},${y}`);
  return 'M' + p.join(' L') + ' Z';
};
/** The panel: a wavy-edged blob until `cleanAt`, then a plain rectangle. */
const Panel: React.FC<{ x0?: number; x1?: number; y0?: number; y1?: number; from?: number; cleanAt?: number }> = ({ x0 = PX0, x1 = PX1, y0 = PY0, y1 = PY0 + 4 * CH, from = 0, cleanAt = INF }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const o = ease(f, from, 10);
  const c = ease(f, cleanAt, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={wavyPath(x0, y0, x1, y1)} fill="#fff" stroke={GRN} strokeWidth={6} opacity={o * (1 - c)} />
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={4} fill="#fff" stroke={GRN} strokeWidth={6} opacity={o * c} />
    </svg>
  );
};
/** A cut line that draws itself from (x1,y1) to (x2,y2). */
const Cut: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; dur?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = GRN, dur = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </svg>
  );
};
const Rect: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; slide?: [number, number, number]; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, color, start, end = INF, slide, fill, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = slide ? 1 - ease(f, start, slide[2]) : 0;
  return (
    <div style={{ position: 'absolute', left: x + (slide ? slide[0] * p : 0), top: y + (slide ? slide[1] * p : 0), width: w, height: h, boxSizing: 'border-box', background: fill ?? `${color}26`, border: `6px solid ${color}`, borderRadius: 6, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color }}>
      {children}
    </div>
  );
};
const Num: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; size?: number }> = ({ x, y, v, start, end = INF, color = C.ink, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 100, top: y - 36, width: 200, textAlign: 'center', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{v}</div>;
};
const Head: React.FC<{ x: number; y: number; tex: string; start: number; color: string; end?: number }> = ({ x, y, tex, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}><Tex tex={tex} size={56} color={color} /></div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = a(scene, 0, 0.32);
  const ap = ease(f, t2, 16);
  const chips = [a(scene, 0, 0.55), a(scene, 0, 0.64), a(scene, 0, 0.73)];
  return (
    <>
      <Tile x={460} y={235} start={0} color={GRN}>?</Tile>
      {f >= t2 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g stroke={VIO} fill={VIO} strokeWidth={10} opacity={ap}>
            <line x1={640} y1={345} x2={640 + 300 * ap} y2={345} strokeLinecap="round" />
            <polygon points={`${950 + 300 * ap - 300},345 ${926 + 300 * ap - 300},327 ${926 + 300 * ap - 300},363`} />
          </g>
        </svg>
      )}
      <Chip x={790} y={225} center start={t2} color={VIO} size={64}>× 2</Chip>
      <Tile x={1180} y={235} start={t2 + 12} color={VIO}>?</Tile>
      {chips.map((s, k) => (
        <Chip key={k} x={960 + k * 220} y={560} center start={s} color={VIO} soft size={64}>?</Chip>
      ))}
      <Label x={1400} y={680} start={a(scene, 0, 0.8)} size={72} color={VIO} weight={900}>+3</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.2, 0.38, 0.52, 0.66, 0.86].map((t) => a(scene, 3, t));
  return (
    <>
      <QCard w={1800} sz={54} y={170} m1={a(scene, 1, 0.55)} m2={a(scene, 2, 0.1)} m3={a(scene, 2, 0.4)} />
      <Chip x={100} y={500} start={a(scene, 2, 0.2)} color={GRN} soft size={60}><span>n: 12 divisors</span></Chip>
      <Chip x={720} y={500} start={a(scene, 2, 0.5)} color={VIO} soft size={60}><span>2n: 15 divisors</span></Chip>
      <Chip x={1380} y={500} start={a(scene, 2, 0.85)} color={AMB} soft size={60}><span>n = ?</span></Chip>
      <ChoiceRow y={680} size={64} start={a(scene, 3, 0.05)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const row = (y: number, color: string, v: string, s0: number, sq: number) => (
    <>
      {[0, 1, 2].map((k) => (
        <Rect key={k} x={330 + k * 150} y={y} w={120} h={120} color={color} start={s0 + k * 6} slide={[0, -40, 10]} fill="#fff">{v}</Rect>
      ))}
      <Label x={800} y={y + 25} center={false} start={sq} size={64} color={C.muted}>…</Label>
      <Label x={900} y={y + 25} center={false} start={sq + 8} size={64} color={VIO} weight={900}>how many?</Label>
    </>
  );
  return (
    <>
      <EqSplit x={100} y={280} size={72} parts={[[T`n =`, 6]]} />
      {row(260, BLU, '2', a(scene, 0, 0.25), a(scene, 0, 0.68))}
      <Label x={100} y={450} center={false} size={72} color={C.muted} start={a(scene, 0, 0.4)}>×</Label>
      {row(520, AMB, '3', a(scene, 0, 0.45), a(scene, 0, 0.86))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the recipe on 20 ----------
const Rule: SceneComponent = ({ scene }) => {
  const B = 640;
  return (
    <>
      <EqSplit x={620} y={170} center size={76} parts={[[T`20 =`, a(scene, 0, 0.55)], [T`2^2`, a(scene, 0, 0.72)], [T`\times 5`, a(scene, 0, 0.86)]]} />
      <Stack x={420} base={B} starts={[a(scene, 0, 0.74), a(scene, 0, 0.8)]} color={BLU} label="2" labelAt={a(scene, 0, 0.74)} />
      <Stack x={820} base={B} starts={[a(scene, 0, 0.88)]} color={PNK} label="5" labelAt={a(scene, 0, 0.88)} />
      <PartChip x={160} y={320} color={BLU} parts={[['0,', a(scene, 1, 0.18)], ['1', a(scene, 1, 0.26)], ['or 2 twos', a(scene, 1, 0.36)], ['→ 3', a(scene, 1, 0.46)]]} />
      <PartChip x={610} y={440} color={PNK} parts={[['take or skip', a(scene, 1, 0.6)], ['→ 2', a(scene, 1, 0.9)]]} />
      <EqSplit x={1150} y={240} parts={[[T`3 \times 2 =`, a(scene, 2, 0.04)], [T`6`, a(scene, 2, 0.2)], [W('divisors'), a(scene, 2, 0.26)]]} lastColor={GRN} />
      <PartChip x={1150} y={400} color={GRN} soft={false} parts={[['add 1 to each power,', a(scene, 2, 0.55)]]} />
      <PartChip x={1150} y={490} color={GRN} soft={false} parts={[['then multiply', a(scene, 2, 0.8)]]} />
    </>
  );
};

// ---------- solution 1: draw the grid ----------
const GridScene: SceneComponent = ({ scene }) => {
  const clean = a(scene, 3, 0.78);
  return (
    <>
      <Panel from={a(scene, 0, 0.3)} cleanAt={clean} />
      <Label x={60} y={310} center={false} w={600} start={a(scene, 0, 0.55)} size={56} color={BLU}>rows = choices of twos</Label>
      <Label x={1075} y={170} start={a(scene, 1, 0.05)} size={52} color={AMB}>columns = choices of threes</Label>
      <PartChip x={60} y={560} color={VIO} parts={[['rows × columns', a(scene, 1, 0.6)], ['= 12', a(scene, 1, 0.86)]]} />
      <Chip x={60} y={165} start={a(scene, 2, 0.05)} color={VIO} size={64}>× 2</Chip>
      <Rect x={PX0} y={PY0 + 4 * CH} w={PX1 - PX0} h={CH} color={VIO} start={a(scene, 2, 0.42)} slide={[0, 160, 18]} />
      <Label x={1490} y={PY0 + 4 * CH + 20} center={false} start={a(scene, 2, 0.58)} size={56} color={VIO} weight={900}>+1 row</Label>
      <PartChip x={1490} y={300} color={VIO} parts={[['12 → 15', a(scene, 3, 0.1)]]} />
      <Label x={1490} y={420} center={false} start={a(scene, 3, 0.4)} size={72} color={VIO} weight={900}>+3</Label>
      <Cut x1={950} y1={PY0 + 4 * CH} x2={950} y2={PY0 + 5 * CH} start={a(scene, 3, 0.6)} color={VIO} dur={8} />
      <Cut x1={1200} y1={PY0 + 4 * CH} x2={1200} y2={PY0 + 5 * CH} start={a(scene, 3, 0.64)} color={VIO} dur={8} />
      <Cut x1={950} y1={PY0 + 4 * CH} x2={950} y2={PY0} start={clean} dur={14} />
      <Cut x1={1200} y1={PY0 + 4 * CH} x2={1200} y2={PY0} start={clean + 4} dur={14} />
      <Chip x={1490} y={560} start={a(scene, 3, 0.92) - 0} color={AMB} soft size={52}>3 columns</Chip>
    </>
  );
};

// ---------- solution 1: read off the grid ----------
const Find: SceneComponent = ({ scene }) => {
  const L4 = a(scene, 4);
  const rev = lineEnd(scene, 3);
  const vals = [[1, 3, 9], [2, 6, 18], [4, 12, 36], [8, 24, 72]];
  return (
    <>
      <Panel from={0} cleanAt={0} />
      <Cut x1={950} y1={PY0} x2={950} y2={PY0 + 4 * CH} start={0} dur={1} />
      <Cut x1={1200} y1={PY0} x2={1200} y2={PY0 + 4 * CH} start={0} dur={1} />
      <Rect x={PX0} y={PY0 + 4 * CH} w={PX1 - PX0} h={CH} color={VIO} start={0} end={a(scene, 1, 0.25)} />
      <Cut x1={950} y1={PY0 + 4 * CH} x2={950} y2={PY0 + 5 * CH} start={0} dur={1} end={a(scene, 1, 0.25)} color={VIO} />
      <Cut x1={1200} y1={PY0 + 4 * CH} x2={1200} y2={PY0 + 5 * CH} start={0} dur={1} end={a(scene, 1, 0.25)} color={VIO} />
      {[0, 1, 2].map((k) => (
        <Head key={k} x={COLX[k]} y={175} tex={T`3^${k}`} start={a(scene, 0, 0.2 + k * 0.18)} color={AMB} />
      ))}
      <Chip x={1490} y={185} start={a(scene, 0, 0.85)} color={AMB} soft size={52}>two 3s</Chip>
      {[1, 2, 3].map((k) => (
        <Cut key={k} x1={PX0} y1={PY0 + k * CH} x2={PX1} y2={PY0 + k * CH} start={a(scene, 1, 0.3 + (k - 1) * 0.07)} dur={10} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <Head key={k} x={625} y={ROWY[k] - 36} tex={T`2^${k}`} start={a(scene, 1, 0.55 + k * 0.08)} color={BLU} />
      ))}
      <Chip x={60} y={400} start={a(scene, 1, 0.9)} color={BLU} soft size={52}>three 2s</Chip>
      {/* the cell we want */}
      <Rect x={PX0 + 500} y={PY0 + 3 * CH} w={250} h={CH} color={GRN} start={a(scene, 2, 0.5)} fill="rgba(12,194,129,0.12)" />
      <EqSplit x={60} y={560} size={64} end={a(scene, 4, 0.45)} parts={[[T`2^3 \times 3^2`, a(scene, 2, 0.1)]]} />
      <EqSplit x={60} y={645} size={64} end={a(scene, 4, 0.45)} parts={[[T`= 8 \times 9`, a(scene, 2, 0.48)]]} />
      <EqSplit x={60} y={730} size={64} end={rev} parts={[[T`= \;?`, a(scene, 2, 0.7)]]} color={VIO} />
      <EqSplit x={60} y={730} size={64} end={a(scene, 4, 0.45)} parts={[[T`= 72`, rev]]} color={OK} />
      <Num x={1325} y={ROWY[3]} v="?" start={a(scene, 2, 0.5)} end={rev} color={VIO} />
      <ChoiceRow x={700} y={735} size={48} start={a(scene, 3, 0.02)} greenAt={rev} />
      {/* fill the grid */}
      {vals.map((r, ri) => r.map((v, ci) => (
        <Num key={`${ri}${ci}`} x={COLX[ci]} y={ROWY[ri]} v={String(v)} start={ri === 3 && ci === 2 ? rev : L4 + (ri * 3 + ci) * 7} color={ri === 3 && ci === 2 ? OK : C.ink} />
      )))}
      <Rect x={PX0} y={PY0 + 4 * CH} w={PX1 - PX0} h={CH} color={VIO} start={L4 + 90} />
      <Cut x1={950} y1={PY0 + 4 * CH} x2={950} y2={PY0 + 5 * CH} start={L4 + 90} dur={1} color={VIO} />
      <Cut x1={1200} y1={PY0 + 4 * CH} x2={1200} y2={PY0 + 5 * CH} start={L4 + 90} dur={1} color={VIO} />
      <Head x={625} y={VRY - 36} tex={T`2^4`} start={L4 + 90} color={VIO} />
      {[16, 48, 144].map((v, k) => (
        <Num key={v} x={COLX[k]} y={VRY} v={String(v)} start={L4 + 96 + k * 8} color={VIO} />
      ))}
      <EqSplit x={60} y={560} size={60} parts={[[T`144 = 2^4 \times 3^2`, a(scene, 4, 0.5)]]} />
      <EqSplit x={60} y={645} size={60} parts={[[T`5 \times 3 = 15`, a(scene, 4, 0.7)], [W('✓'), a(scene, 4, 0.78)]]} lastColor={OK} />
      <Confetti x={1660} y={480} start={rev} seed={5} />
      <Badge x={1660} y={480} value="B" start={rev} />
      <Chime start={rev} />
    </>
  );
};

// ---------- solution 2: what do the counts share? ----------
const Part: React.FC<{ x: number; y: number; w: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, color, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 96, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>{children}</div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = a(scene, 1), L2 = a(scene, 2), L3 = a(scene, 3), L4 = a(scene, 4), L5 = a(scene, 5);
  const R1 = 320, R2 = 470;
  const three = a(scene, 3, 0.3);
  return (
    <>
      <EqSplit x={100} y={165} end={L1} size={60} parts={[[W('divisors ='), a(scene, 0, 0.05)], [T`(\text{power of } 2 + 1)`, a(scene, 0, 0.2)], [T`\times`, a(scene, 0, 0.3)], [T`(\text{power of } 3 + 1)`, a(scene, 0, 0.4)]]} />
      <PartChip x={100} y={330} color={AMB} end={L1} parts={[['threes part', a(scene, 0, 0.66)], ['= power of 3, plus 1', a(scene, 0, 0.78)]]} />
      {/* L1 - L4: the two rows */}
      <Win from={L1} to={L5}>
        <Label x={100} y={R1 + 10} center={false} start={a(scene, 1, 0.05)} size={64}>12 =</Label>
        <Part x={280} y={R1} w={400} color={BLU} start={a(scene, 1, 0.08)} end={L4 + 0}>twos part</Part>
        <Part x={280} y={R1} w={400} color={BLU} start={L4} >4</Part>
        <Label x={700} y={R1 + 8} center={false} start={a(scene, 1, 0.12)} size={64} color={C.muted}>×</Label>
        <Part x={780} y={R1} w={360} color={AMB} start={a(scene, 1, 0.16)} end={three}>threes part</Part>
        <Part x={780} y={R1} w={360} color={AMB} start={three}>3</Part>
        <Label x={100} y={R2 + 10} center={false} start={a(scene, 1, 0.28)} size={64}>15 =</Label>
        <Part x={280} y={R2} w={400} color={BLU} start={a(scene, 1, 0.3)}>twos part + 1</Part>
        <Label x={700} y={R2 + 8} center={false} start={a(scene, 1, 0.34)} size={64} color={C.muted}>×</Label>
        <Part x={780} y={R2} w={360} color={AMB} start={a(scene, 1, 0.38)} end={three}>threes part</Part>
        <Part x={780} y={R2} w={360} color={AMB} start={three}>3</Part>
        <Rect x={762} y={R1 - 22} w={396} h={R2 - R1 + 140} color={AMB} start={a(scene, 1, 0.55)} fill="transparent" />
      </Win>
      <Win from={L2} to={L3}>
        <PartChip x={1230} y={310} color={VIO} parts={[['goes into both:', a(scene, 2, 0.04)]]} />
        <PartChip x={1230} y={410} color={VIO} soft={false} parts={[['1 or 3', a(scene, 2, 0.15)]]} />
        <PartChip x={1230} y={520} color={RED} parts={[['1 = no threes', a(scene, 2, 0.45)]]} />
        <Strike x={1220} y={575} w={440} start={a(scene, 2, 0.62)} />
        <PartChip x={1230} y={630} color={OK} parts={[['3 is a prime of n', a(scene, 2, 0.8)]]} />
      </Win>
      <PartChip x={1230} y={310} color={AMB} end={L4} parts={[['3 = power + 1', a(scene, 3, 0.15)], ['→ two 3s', a(scene, 3, 0.62)]]} />
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={640} size={64} parts={[[T`12 \div 3 =`, a(scene, 4, 0.18)], [T`4`, a(scene, 4, 0.3)]]} />
        <Chip x={880} y={640} start={a(scene, 4, 0.52)} color={BLU} soft size={52}>three 2s</Chip>
        <EqSplit x={100} y={740} size={64} parts={[[T`2^3 \times 3^2 =`, a(scene, 4, 0.78)], [T`72`, a(scene, 4, 0.88)]]} lastColor={OK} />
      </Win>
      <Win from={L5} to={INF}>
        <Card x={300} y={230} w={1320} h={440} start={L5} color={VIO} />
        <Label x={960} y={270} start={L5 + 6} size={62} weight={900}>When to use it</Label>
        <Label x={960} y={400} start={a(scene, 5, 0.4)} size={60} weight={900} color={VIO}>two counts share one part</Label>
        <Label x={960} y={520} start={a(scene, 5, 0.7)} size={60} weight={900} color={GRN}>→ it divides both counts</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => a(scene, i);
  const hdr = (letter: string, num: string, s: number, e: number) => (
    <PartChip x={150} y={185} color={RED} soft={false} size={60} end={e} parts={[[letter + ':', s], [num, s + 6]]} />
  );
  const NX = 160, DX = 1010;
  const col = (x: number, title: string, tcol: string, eq: string, cnt: string, verdict: React.ReactNode, vcol: string, s: number, e: number, li: number, f: number[]) => (
    <Win from={s - 2} to={e}>
      <Label x={x} y={295} center={false} size={56} color={tcol} start={s}>{title}</Label>
      <EqSplit x={x} y={375} size={64} parts={[[eq, a(scene, li, f[0])]]} />
      <EqSplit x={x} y={470} size={64} parts={[[cnt, a(scene, li, f[1])]]} />
      <Label x={x} y={570} center={false} size={56} color={vcol} start={a(scene, li, f[2])}>{verdict}</Label>
    </Win>
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} end={L(6)} />
      {hdr('A', '48', 0, L(1))}
      {hdr('C', '96', L(1), L(3))}
      {hdr('D', '108', L(3), L(5))}
      {hdr('E', '144', L(5), L(6))}
      {col(NX, 'n', C.ink, T`48 = 2^4 \times 3`, T`5 \times 2 = 10`, 'not 12', RED, L(0), L(1), 0, [.25,.58,.90])}
      {col(NX, 'n', C.ink, T`96 = 2^5 \times 3`, T`6 \times 2 = 12`, '✓ 12', OK, L(1), L(3), 1, [.22,.53,.75])}
      {col(DX, '2n', C.ink, T`192 = 2^6 \times 3`, T`7 \times 2 = 14`, 'not 15', RED, L(2), L(3), 2, [.15,.44,.85])}
      {col(NX, 'n', C.ink, T`108 = 2^2 \times 3^3`, T`3 \times 4 = 12`, '✓ 12', OK, L(3), L(5), 3, [.43,.72,.85])}
      {col(DX, '2n', C.ink, T`216 = 2^3 \times 3^3`, T`4 \times 4 = 16`, 'not 15', RED, L(4), L(5), 4, [.15,.51,.85])}
      {col(DX, '2n', C.ink, T`144 = 2^4 \times 3^2`, T`5 \times 3 = 15`, 'this is 2n', VIO, L(5), L(6), 5, [.17,.70,.85])}
      <Win from={L(5) - 2} to={L(6)}>
        <Label x={NX} y={295} center={false} size={56} color={C.muted} start={L(5) + 20}>n = ?</Label>
      </Win>
      <Win from={L(6)} to={INF}>
        <Card x={300} y={230} w={1320} h={440} start={L(6)} color={VIO} />
        <Label x={960} y={270} start={L(6) + 6} size={62} weight={900}>The habit</Label>
        <Label x={960} y={400} start={a(scene, 6, 0.35)} size={60} weight={900} color={VIO}>check BOTH clues</Label>
        <Label x={960} y={520} start={a(scene, 6, 0.65)} size={60} weight={900} color={GRN}>check which number is asked</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ s: Scene | null }> = ({ s }) => (
  <>
    <Card x={160} y={265} w={1600} h={530} start={0} color={GRN} />
    <Label x={240} y={295} center={false} size={64} color={C.muted} start={0}>n has only 2 and 3 as prime factors</Label>
    <EqSplit x={240} y={405} size={72} parts={s ? [[T`n:`, a(s, 1, 0.12)], [T`10 \text{ divisors}`, a(s, 1, 0.22)]] : [[T`n: 10 \text{ divisors}`, 0]]} />
    <EqSplit x={240} y={515} size={72} parts={s ? [[T`3n:`, a(s, 1, 0.45)], [T`12 \text{ divisors}`, a(s, 1, 0.58)]] : [[T`3n: 12 \text{ divisors}`, 0]]} />
    <Label x={240} y={640} center={false} size={72} color={VIO} start={s ? a(s, 1, 0.8) : 0}>n = ?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard s={scene} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72)', transformOrigin: '0 0', left: 0, top: 90 }}><VarCard s={null} /></div>
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const X0 = 560, X1 = 1310, VX1 = 1470, RH = 200;
  const Y0 = PY0, Y1 = PY0 + 2 * RH;
  const end = lineEnd(scene, 4);
  const xs = [710, 860, 1010, 1160];
  return (
    <>
      <Panel x0={X0} x1={X1} y0={Y0} y1={Y1} from={0} cleanAt={a(scene, 1, 0.5)} />
      <Chip x={60} y={165} start={a(scene, 0, 0.1)} color={VIO} size={64}>× 3</Chip>
      <Rect x={X1} y={Y0} w={VX1 - X1} h={Y1 - Y0} color={VIO} start={a(scene, 0, 0.5)} slide={[200, 0, 18]} />
      <Label x={X1 + 90} y={Y1 + 20} start={a(scene, 0, 0.7)} size={52} color={VIO} weight={900}>+1 column</Label>
      <PartChip x={1500} y={260} color={VIO} parts={[['10 → 12', a(scene, 1, 0.08)]]} />
      <Label x={1500} y={380} center={false} start={a(scene, 1, 0.3)} size={72} color={VIO} weight={900}>+2</Label>
      <Cut x1={X1} y1={Y0 + RH} x2={VX1} y2={Y0 + RH} start={a(scene, 1, 0.38)} color={VIO} dur={8} />
      <Cut x1={X1} y1={Y0 + RH} x2={X0} y2={Y0 + RH} start={a(scene, 1, 0.5)} dur={14} />
      {[0, 1].map((k) => (
        <Head key={k} x={480} y={Y0 + RH / 2 + k * RH - 36} tex={T`2^${k}`} start={a(scene, 1, 0.62 + k * 0.1)} color={BLU} />
      ))}
      <Chip x={60} y={330} start={a(scene, 1, 0.84)} color={BLU} soft size={52}>one 2</Chip>
      {xs.map((x, k) => (
        <Cut key={k} x1={x} y1={Y1} x2={x} y2={Y0} start={a(scene, 2, 0.12 + k * 0.08)} dur={10} />
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <Head key={k} x={X0 + 75 + k * 150} y={Y0 - 80} tex={T`3^${k}`} start={a(scene, 2, 0.5 + k * 0.07)} color={AMB} />
      ))}
      <Chip x={1500} y={590} start={a(scene, 2, 0.8)} color={AMB} soft size={52}>four 3s</Chip>
      <PartChip x={1500} y={485} color={AMB} parts={[['5 columns', a(scene, 2, 0.4)]]} />
      <EqSplit x={X0} y={730} size={64} end={end} parts={[[T`2 \times 3^4 =`, a(scene, 3, 0.1)], [T`2 \times 81 =`, a(scene, 3, 0.45)], [T`?`, a(scene, 3, 0.7)]]} />
      <EqSplit x={X0} y={730} size={72} parts={[[T`2 \times 81 =`, end], [T`162`, end]]} lastColor={OK} />
      <Confetti x={250} y={600} start={end} seed={9} />
      <Badge x={250} y={600} value="162" start={end} fs={84} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = a(scene, 2), L1 = a(scene, 1);
  return (
    <>
      <Win from={0} to={L1}>
        <Chip x={160} y={200} start={a(scene, 0, 0.15)} color={VIO} size={72}>× 2</Chip>
        <Part x={160} y={380} w={420} color={BLU} start={a(scene, 0, 0.35)}>twos part</Part>
        <Chip x={620} y={390} start={a(scene, 0, 0.55)} color={BLU} size={52}>+ 1</Chip>
        <Part x={960} y={380} w={420} color={AMB} start={a(scene, 0, 0.35)}>threes part</Part>
        <Lock x={1170} y={510} start={a(scene, 0, 0.65)} />
        <Label x={960} y={640} start={a(scene, 0, 0.8)} size={60} weight={900} color={GRN}>only the twos part changes</Label>
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={160} y={260} size={76} parts={[[T`15 - 12 =`, a(scene, 1, 0.12)], [T`3`, a(scene, 1, 0.3)]]} lastColor={VIO} />
        <PartChip x={160} y={420} color={AMB} parts={[['3 = the threes part', a(scene, 1, 0.6)]]} />
      </Win>
      <Label x={960} y={260} start={a(scene, 2, 0.05)} end={a(scene, 2, 0.5)} size={70} weight={900} color={GRN}>Double a number of your own!</Label>
      <SignOff start={a(scene, 2, 0.55)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-grid': GridScene,
  'sol1-find': Find,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): ? -> x2 -> ? and three new "?" divisors. No grid, no choices, no answer.
const TQ: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ width: 190, height: 190, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>?</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', <span key="u" style={{ color: RED }}>appeared?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <TQ color={GRN} />
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>× 2</div>
        <TQ color={VIO} />
      </div>
      <div style={{ display: 'flex', gap: 22 }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: 84, fontWeight: 900 }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
