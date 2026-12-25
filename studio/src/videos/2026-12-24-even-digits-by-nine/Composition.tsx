import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-even-digits-by-nine';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const NEU = '#e8eaf1';

type Part = [React.ReactNode, number, string?];
/** Text parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; weight?: number; color?: string; gap?: number }> = ({
  x, y, parts, size = 60, center = false, end = INF, weight = 900, color = C.ink, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: weight, color: c ?? color }}>{t}</span>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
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

/** A group that appears at `from` and dims to 0.4 at `dimAt` (the voiced trap card is full strength, the others dim). */
const Grp: React.FC<{ from: number; dimAt?: number; children: React.ReactNode }> = ({ from, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - 0.6 * ease(f, dimAt, 10)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const BadgeN: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 145, top: y - 145, width: 290, height: 290, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.05, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 120, fontWeight: 900 }}>{value}</div>
      <div style={{ fontSize: 50, fontWeight: 800 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Up: React.FC<{ c?: string; s?: number }> = ({ c = OK, s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><path d="M8 32 L32 8 M13 8 H32 V27" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Xm: React.FC<{ c?: string; s?: number }> = ({ c = RED, s = 40 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><path d="M9 9 L31 31 M31 9 L9 31" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);


// ---------- digit tiles ----------
type TS = { t: string; color?: string; border?: string; bg?: string; op?: number; dy?: number };
const Tile: React.FC<{ s: TS; size: number }> = ({ s, size }) => {
  const q = s.t === '?';
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.15, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: s.op ?? 1, transform: `translateY(${s.dy ?? 0}px)`,
      background: s.bg ?? (q ? VT : NEU), color: s.color ?? (q ? VIO : C.ink), border: `6px solid ${s.border ?? (q ? VIO : '#cfd4e2')}`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {s.t}
    </div>
  );
};
const Tiles: React.FC<{ x: number; y: number; size?: number; tiles: TS[]; start?: number; end?: number }> = ({ x, y, size = 130, tiles, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((s, i) => <Tile key={i} s={s} size={size} />)}
    </div>
  );
};
/** A boxed text (a set, a number): ok / bad border, optional strike and mark. */
const Box: React.FC<{ x: number; y: number; start: number; end?: number; border?: string; size?: number; strikeAt?: number; mark?: 'x' | 'ok'; markAt?: number; faint?: boolean; glow?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, border = '#cfd4e2', size = 50, strikeAt, mark, markAt, faint, glow, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = markAt ?? start;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (faint ? 0.6 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.05, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10,
      background: '#fff', border: `5px solid ${border}`, borderRadius: 18, padding: '2px 18px', fontSize: size, fontWeight: 900, color: C.ink, boxShadow: glow !== undefined ? `0 0 ${glow}px ${OK}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
      <span>{children}</span>
      {mark && f >= m && <span style={{ transform: `scale(${pop(f, m)})`, display: 'inline-flex' }}>{mark === 'x' ? <Xm s={44} /> : <Up s={44} />}</span>}
      {strikeAt !== undefined && f >= strikeAt && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${100 * ease(f, strikeAt, 10)}% + 12px)`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};
const SetBox: React.FC<Omit<React.ComponentProps<typeof Box>, 'children'> & { d: string }> = ({ d, ...p }) => <Box {...p}>{d}</Box>;
const Tag: React.FC<{ x: number; y: number; n: string; start: number; color?: string }> = ({ x, y, n, start, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: '50%', background: color, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{n}</div>;
};
const DivPill: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 9</div>
  );
};

// ---------- question card and choices ----------
const CH = ['8', '9', '10', '12', '15'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; text?: React.ReactNode }> = ({ x = 60, y = 150, w, sz, start = 0, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {text ?? <>How many three-digit whole numbers are {mk(INF, 'divisible by 9')} and have {mk(INF, 'only even digits')}?</>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Q = at; // Q(scene, line, fraction of the line)
const EV = ['0', '2', '4', '6', '8'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={400} y={260} size={240} tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} />
    <Chip x={420} y={580} start={Q(scene, 0, 0.1)} color={GRN} size={64}>even digits only</Chip>
    <DivPill x={1300} y={300} start={Q(scene, 0, 0.45)} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.42, 0.52, 0.62, 0.74, 0.88].map((t) => Q(scene, 2, t));
  return (
    <>
      <Tiles x={60} y={150} size={100} tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} />
      <DivPill x={440} y={150} start={0} size={80} />
      <Chip x={720} y={160} start={0} color={GRN} soft size={50}>even digits only</Chip>
      <QCard y={330} w={1800} sz={56} start={Q(scene, 1)} />
      <ChoiceRow x={120} y={600} size={60} start={Q(scene, 2)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = Q(scene, 0, 0.55), b = Q(scene, 0, 0.8), L1 = Q(scene, 1);
  const first: TS = f >= z && f < L1 ? { t: '0', color: RED, border: RED, bg: '#fff', dy: -(1 - ease(f, z, 12)) * 60 - 18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - b) / 16))), op: f >= b ? 0.6 : 1 } : { t: '?' };
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={320} size={48} />
      <Label x={100} y={440} center={false} size={50} color={C.muted} start={4}>Even digits</Label>
      {EV.map((d, i) => <Chip key={d} x={100 + i * 150} y={520} start={Q(scene, 0, 0.2 + i * 0.07)} color={GRN} soft size={60}>{d}</Chip>)}
      <Tiles x={1050} y={480} size={130} start={0} tiles={f < L1 ? [first, { t: '?' }, { t: '?' }] : [{ t: '2' }, { t: '2' }, { t: '8' }]} />
      {f >= b && f < L1 && <div style={{ position: 'absolute', left: 1070, top: 505, transform: `scale(${pop(f, b)})` }}><Xm s={80} /></div>}
      <Label x={1180} y={640} size={50} color={C.muted} start={z} end={L1}>0 can't go first</Label>
      <DivPill x={1000} y={680} start={Q(scene, 1, 0.5)} size={80} />
      <div style={{ position: 'absolute', left: 1390, top: 690, opacity: f >= Q(scene, 1, 0.6) ? 1 : 0, transform: `scale(${pop(f, Q(scene, 1, 0.6))})` }}><Xm s={80} /></div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={450} size={48} />
    <Tiles x={100} y={600} size={100} tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} />
    <DivPill x={460} y={610} start={0} size={80} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: digit sum ----------
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = Q(scene, 3);
  const k = Q(scene, 2, 0.9);
  return (
    <>
      <Tiles x={1400} y={150} size={100} tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} />
      <Label x={100} y={160} center={false} size={64} weight={900} color={GRN} start={Q(scene, 0, 0.4)}>digit sum = a multiple of 9</Label>
      <Seq x={100} y={290} size={96} parts={[['8', Q(scene, 1, 0.5)], ['+ 8', Q(scene, 1, 0.6)], ['+ 8', Q(scene, 1, 0.72)], ['= 24', Q(scene, 1, 0.88), RED]]} />
      <Box x={100} y={500} start={Q(scene, 2, 0.35)} size={64} border={f >= Q(scene, 3, 0.66) ? RED : GRN} strikeAt={f >= Q(scene, 3, 0.66) ? Q(scene, 3, 0.66) : undefined}>9</Box>
      <Box x={300} y={500} start={Q(scene, 2, 0.5)} size={64} border={f >= Q(scene, 3, 0.9) ? OK : GRN} glow={f >= Q(scene, 3, 0.9) ? 16 + 10 * Math.sin(f / 5) : undefined}>18</Box>
      <Box x={520} y={500} start={Q(scene, 2, 0.75)} size={64} border={RED} mark="x" markAt={Q(scene, 2, 0.88)}>27</Box>
      <Seq x={100} y={680} size={72} parts={[['even + even + even = even', L3 + 6]]} />
      <Chime start={Q(scene, 3, 1)} />
    </>
  );
};

// ---------- solution 1: sets by the largest digit ----------
const SETS = ['2, 8, 8', '4, 6, 8', '6, 6, 6'];
const Sets: SceneComponent = ({ scene }) => {
  const R = [270, 440, 610];
  const big = (y: number, d: string, s: number) => <Tiles x={80} y={y} size={110} start={s} tiles={[{ t: d }]} />;
  return (
    <>
      <Label x={100} y={140} center={false} size={56} weight={900} color={GRN} start={Q(scene, 0, 0.45)}>3 even digits, sum 18</Label>
      {big(R[0], '8', Q(scene, 1, 0.05))}
      <Label x={230} y={R[0] + 25} center={false} size={50} start={Q(scene, 1, 0.25)}>others add to 10</Label>
      <Box x={760} y={R[0] + 20} start={Q(scene, 1, 0.62)} size={54} border={GRN}>8, 2</Box>
      <Box x={960} y={R[0] + 20} start={Q(scene, 1, 0.85)} size={54} border={GRN}>6, 4</Box>
      {big(R[1], '6', Q(scene, 2, 0.05))}
      <Label x={230} y={R[1] + 25} center={false} size={50} start={Q(scene, 2, 0.3)}>others add to 12</Label>
      <Box x={760} y={R[1] + 20} start={Q(scene, 2, 0.75)} size={54} border={GRN}>6, 6</Box>
      {big(R[2], '4', Q(scene, 3, 0.05))}
      <Seq x={230} y={R[2] + 25} size={56} parts={[['4', Q(scene, 3, 0.3)], ['+ 4', Q(scene, 3, 0.42)], ['+ 4', Q(scene, 3, 0.54)], ['= 12', Q(scene, 3, 0.66), RED]]} />
      <div style={{ position: 'absolute', left: 760, top: R[2] + 10, opacity: useCurrentFrame() >= Q(scene, 3, 0.85) ? 1 : 0 }}><Xm s={80} /></div>
      {SETS.map((s, i) => <SetBox key={s} d={s} x={1330} y={R[i] + 20} start={Q(scene, 4, 0.45 + i * 0.18)} size={56} border={VIO} />)}
    </>
  );
};

// ---------- solution 1: count the orders ----------
const CARD = (k: number) => 60 + k * 500;
const Cnt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = Q(scene, 4, 0.85);
  const hdr = (k: number, s: number, d: string) => <Tiles x={CARD(k) + 30} y={200} size={90} start={s} tiles={d.split(', ').map((t) => ({ t }))} />;
  return (
    <>
      <Card x={CARD(0)} y={170} w={460} h={500} start={0} color={VIO} />
      {hdr(0, 4, '2, 8, 8')}
      {['288', '828', '882'].map((n, i) => <Box key={n} x={CARD(0) + 30} y={310 + i * 92} start={Q(scene, 0, 0.45 + i * 0.1)} size={52} border={GRN}>{n}</Box>)}
      <Label x={CARD(0) + 230} y={590} size={56} weight={900} color={GRN} start={Q(scene, 0, 0.9)}>3 numbers</Label>
      <Card x={CARD(1)} y={170} w={460} h={500} start={Q(scene, 1)} color={VIO} />
      {hdr(1, Q(scene, 1, 0.05), '4, 6, 8')}
      <Seq x={CARD(1) + 30} y={300} size={56} parts={[['3', Q(scene, 1, 0.3)], ['× 2', Q(scene, 1, 0.5)], ['× 1', Q(scene, 1, 0.68)], ['= 6', Q(scene, 1, 0.84), GRN]]} />
      {['468', '486', '648', '684', '846', '864'].map((n, i) => <Box key={n} x={CARD(1) + 30 + (i % 2) * 200} y={380 + Math.floor(i / 2) * 64} start={Q(scene, 1, 0.88 + (i % 3) * 0.02)} size={38} border={GRN}>{n}</Box>)}
      <Label x={CARD(1) + 230} y={590} size={56} weight={900} color={GRN} start={Q(scene, 1, 0.92)}>6 numbers</Label>
      <Card x={CARD(2)} y={170} w={460} h={500} start={Q(scene, 2)} color={VIO} />
      {hdr(2, Q(scene, 2, 0.05), '6, 6, 6')}
      <Box x={CARD(2) + 30} y={360} start={Q(scene, 2, 0.5)} size={56} border={GRN}>666</Box>
      <Label x={CARD(2) + 230} y={590} size={56} weight={900} color={GRN} start={Q(scene, 2, 0.6)}>1 number</Label>
      <Seq x={200} y={740} size={80} parts={[['3', Q(scene, 3, 0.5)], ['+ 6', Q(scene, 3, 0.65)], ['+ 1', Q(scene, 3, 0.78)]]} />
      <Seq x={540} y={740} size={80} parts={[['= ?', Q(scene, 3, 0.9)]]} end={Q(scene, 4, 0.1)} />
      <Seq x={540} y={740} size={80} parts={[['= 10', Q(scene, 4, 0.1), OK]]} />
      <BadgeN x={1715} y={440} value="10" sub="numbers" start={Q(scene, 4, 0.1)} />
      <Chip x={1710} y={710} center start={Q(scene, 4, 0.3)} color={OK} size={48}>Choice C ✓</Chip>
      <Confetti x={1710} y={440} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: by the first digit ----------
const Sol2: SceneComponent = ({ scene }) => {
  const rows: { d: string; rest: string; pairs: string[] }[] = [
    { d: '2', rest: '16', pairs: ['8, 8'] },
    { d: '4', rest: '14', pairs: ['6, 8', '8, 6'] },
    { d: '6', rest: '12', pairs: ['4, 8', '6, 6', '8, 4'] },
    { d: '8', rest: '10', pairs: ['2, 8', '4, 6', '6, 4', '8, 2'] },
  ];
  const Y = (k: number) => 250 + k * 120;
  return (
    <>
      <Label x={100} y={140} center={false} size={56} weight={900} color={GRN} start={Q(scene, 0, 0.6)}>first digit + the other two = 18</Label>
      {rows.map((r, k) => {
        const L = k + 1;
        return (
          <div key={r.d}>
            <Tiles x={80} y={Y(k)} size={100} start={Q(scene, L, 0.05)} tiles={[{ t: r.d }]} />
            <Label x={200} y={Y(k) + 22} center={false} size={50} start={Q(scene, L, 0.2)}>rest {r.rest}</Label>
            {r.pairs.map((p, j) => <Box key={p} x={430 + j * 170} y={Y(k) + 20} start={Q(scene, L, 0.45 + (0.45 * j) / Math.max(1, r.pairs.length))} size={52} border={GRN}>{p}</Box>)}
            <div style={{ position: 'absolute', left: 1150, top: Y(k) + 8, height: 84, width: 100 * (k + 1), borderRadius: 14, background: GRN, opacity: 0.85, transform: `scaleX(${ease(useCurrentFrame(), Q(scene, L, 0.88), 14)})`, transformOrigin: '0 50%', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</div>
          </div>
        );
      })}
      <Seq x={1150} y={745} size={64} parts={[['1', Q(scene, 5, 0.1)], ['+ 2', Q(scene, 5, 0.25)], ['+ 3', Q(scene, 5, 0.4)], ['+ 4', Q(scene, 5, 0.55)], ['= 10', Q(scene, 5, 0.7), OK]]} />
      <Label x={100} y={745} center={false} size={50} color={C.muted} start={Q(scene, 6, 0.55)}>prefer listing numbers? use this</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => Q(scene, i));
  const A = { x: 60, y: 500 }, B = { x: 60, y: 140 }, D = { x: 980, y: 140 }, E = { x: 980, y: 500 };
  const hdr = (x: number, y: number, s: string) => <Label x={x} y={y} center={false} size={56} weight={900} color={RED} start={0}>{s}</Label>;
  return (
    <>
      <Grp from={L[0]} dimAt={L[1]}>
        <Card x={B.x} y={B.y} w={880} h={330} start={L[0]} />
        {hdr(B.x + 30, B.y + 20, 'B  9')}
        <SetBox d="2, 8, 8" x={B.x + 30} y={B.y + 110} start={Q(scene, 0, 0.45)} size={48} border={VIO} />
        <SetBox d="4, 6, 8" x={B.x + 300} y={B.y + 110} start={Q(scene, 0, 0.5)} size={48} border={VIO} />
        <SetBox d="6, 6, 6" x={B.x + 570} y={B.y + 110} start={Q(scene, 0, 0.55)} size={48} border={VIO} strikeAt={Q(scene, 0, 0.62)} />
        <Seq x={B.x + 30} y={B.y + 220} size={64} parts={[['3 + 6 = 9', Q(scene, 0, 0.75), RED]]} />
      </Grp>
      <Grp from={L[1]} dimAt={L[2]}>
        <Card x={D.x} y={D.y} w={880} h={330} start={L[1]} />
        {hdr(D.x + 30, D.y + 20, 'D  12')}
        {[0, 1, 2].map((i) => <Box key={i} x={D.x + 30 + i * 200} y={D.y + 110} start={Q(scene, 1, 0.45 + i * 0.08)} size={52} border={i ? RED : VIO} faint={i > 0} strikeAt={i ? Q(scene, 1, 0.82 + i * 0.05) : undefined}>666</Box>)}
        <Seq x={D.x + 30} y={D.y + 220} size={64} parts={[['3 + 6 + 3 = 12', Q(scene, 1, 0.5), RED]]} />
      </Grp>
      <Grp from={L[2]} dimAt={L[3]}>
        <Card x={A.x} y={A.y} w={880} h={330} start={L[2]} />
        {hdr(A.x + 30, A.y + 20, 'A  8')}
        <SetBox d="2, 8, 8" x={A.x + 30} y={A.y + 110} start={Q(scene, 2, 0.5)} size={48} border={VIO} />
        <SetBox d="4, 6, 8" x={A.x + 300} y={A.y + 110} start={Q(scene, 2, 0.58)} size={48} border={VIO} />
        <Seq x={A.x + 30} y={A.y + 220} size={64} parts={[['3 + 6 = 9', Q(scene, 2, 0.7)], ['> 8', Q(scene, 2, 0.85), RED]]} />
      </Grp>
      <Grp from={L[3]}>
        <Card x={E.x} y={E.y} w={880} h={330} start={L[3]} />
        {hdr(E.x + 30, E.y + 20, 'E  15')}
        <Seq x={E.x + 30} y={E.y + 130} size={72} parts={[['3', Q(scene, 3, 0.45)], ['+ 6', Q(scene, 3, 0.55)], ['+ 1', Q(scene, 3, 0.65)], ['< 15', Q(scene, 3, 0.8), RED]]} />
      </Grp>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={260} w={1800} sz={56} start={4} text={<>How many three-digit numbers are divisible by 9 and have only odd digits?</>} />
    <Tiles x={300} y={560} size={150} tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} />
    <DivPill x={900} y={580} start={Q(scene, 0, 0.55)} />
    <Chip x={1250} y={600} start={Q(scene, 0, 0.8)} color={VIO} soft size={56}>odd digits only</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={250} w={1240} sz={52} text={<>How many three-digit numbers are divisible by 9 and have only odd digits?</>} />
    <Tiles x={100} y={600} size={100} tiles={[{ t: '?' }, { t: '?' }, { t: '?' }]} />
    <DivPill x={460} y={610} start={0} size={80} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = Q(scene, 6, 0.85);
  const X = [100, 400, 700];
  return (
    <>
      <Seq x={100} y={150} size={76} parts={[['9', Q(scene, 0, 0.5)], ['+ 9', Q(scene, 0, 0.58)], ['+ 9', Q(scene, 0, 0.66)], ['= 27', Q(scene, 0, 0.74), VIO]]} />
      <Chip x={1150} y={160} start={Q(scene, 0, 0.82)} color={GRN} soft size={56}>sum 9</Chip>
      <Chip x={1400} y={160} start={Q(scene, 0, 0.94)} color={GRN} soft size={56}>sum 27</Chip>
      <SetBox d="9, 9, 9" x={100} y={280} start={Q(scene, 1, 0.4)} size={56} border={VIO} />
      <Tag x={480} y={310} n="1" start={Q(scene, 1, 0.85)} />
      <Seq x={100} y={400} size={64} parts={[['9 + 0 + 0', Q(scene, 2, 0.55)]]} />
      <div style={{ position: 'absolute', left: 480, top: 395, opacity: useCurrentFrame() >= Q(scene, 2, 0.8) ? 1 : 0 }}><Xm s={64} /></div>
      {['7, 1, 1', '5, 3, 1', '3, 3, 3'].map((s, i) => <SetBox key={s} d={s} x={X[i]} y={500} start={Q(scene, 3, 0.15 + i * 0.3)} size={52} border={VIO} />)}
      {['3', '6', '1'].map((n, i) => <Tag key={n} x={X[i] + 110} y={620} n={n} start={Q(scene, 5, 0.12 + i * 0.2)} />)}
      <Seq x={1050} y={400} size={64} parts={[['1 + 1 + 1 = 3', Q(scene, 4, 0.4)]]} />
      <div style={{ position: 'absolute', left: 1500, top: 395, opacity: useCurrentFrame() >= Q(scene, 4, 0.75) ? 1 : 0 }}><Xm s={64} /></div>
      <Seq x={100} y={740} size={76} parts={[['3', Q(scene, 5, 0.3)], ['+ 6', Q(scene, 5, 0.45)], ['+ 1', Q(scene, 5, 0.6)], ['+ 1', Q(scene, 5, 0.85)], ['= 11', Q(scene, 6, 0.1), OK]]} />
      <BadgeN x={1700} y={600} value="11" sub="numbers" start={Q(scene, 6, 0.1)} />
      <Confetti x={1700} y={600} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = Q(scene, 1);
  const s = Q(scene, 1, 0.5);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 250, width: 240, height: 240, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, Q(scene, 0, 0.3), 10), transform: `scale(${pop(f, Q(scene, 0, 0.3))})` }}>sum</div>
      {SETS.map((t, i) => <SetBox key={t} d={t} x={520} y={230 + i * 100} start={Q(scene, 0, 0.6 + i * 0.1)} size={60} border={VIO} />)}
      <Label x={900} y={330} center={false} size={56} color={GRN} weight={900} start={Q(scene, 0, 0.88)}>then count the orders</Label>
      <div style={{ position: 'absolute', left: 1040, top: 560, opacity: ease(f, s, 8), transform: `rotate(-6deg) scale(${pop(f, s)})`, border: `8px solid ${RED}`, color: RED, borderRadius: 24, padding: '8px 40px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>even or odd?</div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      {L2 < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sum': Sum,
  'sol1-sets': Sets,
  'sol1-count': Cnt,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three "?" tiles, the even digits and a ÷ 9 badge. No sum, no sets, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Makes', <span key="u" style={{ color: RED }}>The Cut?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 60, top: 60 }}>
        <div style={{ display: 'flex', gap: 14 }}>{[0, 1, 2].map((i) => <Tile key={i} s={{ t: '?' }} size={170} />)}</div>
      </div>
      <div style={{ position: 'absolute', left: 40, top: 290, display: 'flex', gap: 14 }}>
        {EV.map((d) => <div key={d} style={{ width: 100, height: 100, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>)}
      </div>
      <div style={{ position: 'absolute', left: 150, top: 440, background: '#f59f0a', color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 120, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 9</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
