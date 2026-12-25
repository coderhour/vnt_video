import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-divisors-of-144-total';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const ROWC = [GRN, VIO, AMB];
const ROWT = ['rgba(12,194,129,0.14)', 'rgba(123,97,255,0.14)', 'rgba(245,159,10,0.16)'];

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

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

type Part = [string, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the divisor grid ----------
const GX = 220, GY = 260, CW = 150, CH = 110, GG = 14;
const gx = (c: number) => GX + c * (CW + GG);
const gy = (r: number) => GY + r * (CH + GG);
const V144 = [[1, 2, 4, 8, 16], [3, 6, 12, 24, 48], [9, 18, 36, 72, 144]];
const V100 = [[1, 2, 4], [5, 10, 20], [25, 50, 100]];

type GridProps = {
  vals?: number[][];
  rowAt?: number[]; // frame the row's cells start to pop in
  dimAt?: number[]; // frame a row dims (its sum became a bar)
  drop?: Record<string, number>; // "r,c" -> frame the cell drops out
  hot?: { r: number; c: number; from: number; color: string }[];
  end?: number;
};
const Grid: React.FC<GridProps> = ({ vals = V144, rowAt = [0, 0, 0], dimAt = [], drop = {}, hot = [], end = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {vals.map((row, r) =>
        row.map((v, c) => {
          const s = rowAt[r] + c * 5;
          if (f < s) return null;
          const dim = dimAt[r] !== undefined ? ease(f, dimAt[r], 12) : 0;
          const d = drop[`${r},${c}`];
          const dd = d !== undefined ? ease(f, d, 16) : 0;
          const h = hot.find((q) => q.r === r && q.c === c && f >= q.from);
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: gx(c), top: gy(r) + dd * 16, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 22, background: ROWT[r], border: `5px solid ${dd > 0 ? RED : h ? h.color : ROWC[r]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: dd > 0 ? RED : C.ink,
              transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) * (1 - 0.8 * dim) * (1 - 0.7 * dd), boxShadow: h ? `0 0 18px ${h.color}` : 'none' }}>
              {v}
            </div>
          );
        }),
      )}
    </div>
  );
};

const ColHead: React.FC<{ vals: string[]; start: number; color: string; end?: number }> = ({ vals, start, color, end = INF }) => (
  <>
    {vals.map((v, c) => (
      <Eq key={c} x={gx(c) + CW / 2} y={GY - 66} center size={56} color={color} start={start + c * 4} end={end} tex={v} />
    ))}
  </>
);
const RowHead: React.FC<{ vals: string[]; start: number; end?: number }> = ({ vals, start, end = INF }) => (
  <>
    {vals.map((v, r) => (
      <Eq key={r} x={150} y={gy(r) + 24} center size={56} color={ROWC[r]} start={start + r * 8} end={end} tex={v} />
    ))}
  </>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, <>The positive divisors of <Tex tex="12" size={sz} /> add up to <Tex tex="28" size={sz} />.</>)} {mk(m2, <>What is the sum of the positive divisors of <Tex tex="144" size={sz} />?</>)}
    </div>
  );
};
const CHOICES = ['56', '259', '402', '403', '784'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Card x={170} y={330} w={560} h={300} start={at(scene, 0, 0.05)} color={VIO} />
    <Label x={450} y={400} size={96} weight={900} start={at(scene, 0, 0.1)}>12 → 28</Label>
    <Label x={450} y={530} size={48} color={C.muted} start={at(scene, 0, 0.1)}>divisor sum</Label>
    <Card x={900} y={290} w={860} h={380} start={at(scene, 0, 0.45)} color={GRN} />
    <Label x={1330} y={380} size={130} weight={900} color={GRN} start={at(scene, 0, 0.5)}>144 → ?</Label>
    <Label x={1330} y={560} size={48} color={C.muted} start={at(scene, 0, 0.5)}>divisor sum</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard y={200} w={1800} sz={54} start={0} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.2)} />
      <ChoiceRow x={150} y={520} size={64} start={at(scene, 1, 0.5)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} sz={46} y={140} />
      <Chip x={300} y={400} center start={L(0, 0.45)} color={GRN} size={64}>1 counts</Chip>
      <Chip x={900} y={400} center start={L(0, 0.75)} color={VIO} size={64}>the number counts</Chip>
      <Eq x={960} y={520} center start={L(1, 0.2)} tex={T`1 + 2 + 3 + 4 + 6 + 12 = 28`} size={70} />
      <Chip x={1620} y={530} start={L(1, 0.5)} color={OK} size={56}>✓</Chip>
      <Label x={960} y={680} size={72} weight={900} color={GRN} start={L(1, 0.8)}>144: ?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={510} size={54} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GridScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lb = (i: number, t: string, c: string) => <Label x={1100} y={GY + (i - 2) * (CH + GG) + 28} center={false} size={50} weight={900} color={c} start={L(i, 0.5)}>{t}</Label>;
  return (
    <>
      <Eq x={960} y={330} center start={L(0, 0.3)} end={L(1)} tex={T`144 = 16 \times 9 = 2^4 \times 3^2`} size={84} />
      <Eq x={220} y={650} start={L(1, 0.1)} tex={T`144 = 16 \times 9 = 2^4 \times 3^2`} size={56} />
      <ColHead vals={['2^0', '2^1', '2^2', '2^3', '2^4']} start={L(1, 0.15)} color={C.muted} />
      <RowHead vals={['3^0', '3^1', '3^2']} start={L(1, 0.55)} />
      <Grid rowAt={[L(2, 0.1), L(3, 0.1), L(4, 0.1)]} />
      {lb(2, 'no threes', GRN)}
      {lb(3, '3 × the top row', VIO)}
      {lb(4, '9 × the top row', AMB)}
      <Label x={1100} y={650} center={false} size={60} weight={900} color={GRN} start={L(5, 0.2)}>5 × 3 = 15 divisors</Label>
    </>
  );
};

const SumScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const bars: { r: number; k: number; s: number }[] = [];
  [[0, 1, L(0, 0.93)], [1, 3, L(1, 0.45)], [2, 9, L(1, 0.65)]].forEach(([r, n, s]) => { for (let k = 0; k < n; k++) bars.push({ r, k, s: s + k * 4 }); });
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-90px)' }}>
      <Grid dimAt={[L(0, 0.93), L(1, 0.42), L(1, 0.6)]} />
      {bars.map(({ r, k, s }) => f >= s && (
        <div key={`${r}-${k}`} style={{ position: 'absolute', left: 1095 + k * 86, top: gy(r) + 10, width: 82, height: 90, boxSizing: 'border-box', borderRadius: 14, background: ROWC[r], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, s))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.15)' }}>31</div>
      ))}
      <Eq x={220} y={625} start={L(2, 0.1)} tex={T`1 + 3 + 9 = 13`} size={60} />
      <Eq x={1100} y={625} start={L(2, 0.6)} tex={T`13 \times 31`} size={60} />
      <EqSplit x={220} y={695} parts={[[T`310`, L(3, 0.2)], [T`{}+ 93`, L(3, 0.65)]]} size={60} />
      <EqSplit x={1100} y={695} parts={[[T`=`, end - 4], [T`403`, end]]} size={64} lastColor={OK} />
      {f >= end && <Confetti x={1560} y={720} start={end} seed={4} />}
      </div>
      <ChoiceRow x={220} y={735} size={48} greenAt={L(5, 0.35)} start={L(4, 0.9)} />
      <Chime start={end} />
    </>
  );
};

const PAIRS: [number, number][] = [[1, 144], [2, 72], [3, 48], [4, 36], [6, 24], [8, 18], [9, 16]];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 6);
  const f = useCurrentFrame();
  const py = (k: number) => 180 + k * 92;
  const st = (k: number) => (k < 4 ? L(1, 0.15 + k * 0.2) : L(2, 0.1 + (k - 4) * 0.28));
  const sumAt = (k: number) => (k < 4 ? L(4, 0.1 + k * 0.17) : L(5, 0.1 + (k - 4) * 0.2));
  return (
    <>
      {PAIRS.map(([a, b], k) => (
        <div key={k}>
          <Chip x={150} y={py(k)} start={st(k)} color={VIO} soft size={50}>{a} + {b}</Chip>
          <Label x={560} y={py(k) + 8} center={false} size={54} weight={900} color={C.ink} start={sumAt(k)}>= {a + b}</Label>
        </div>
      ))}
      <Label x={820} y={py(1) + 20} center={false} size={72} weight={900} color={GRN} start={L(4, 0.7)}>310</Label>
      <Label x={820} y={py(5) + 20} center={false} size={72} weight={900} color={GRN} start={L(5, 0.7)}>81</Label>
      <Eq x={1000} y={300} start={L(0, 0.45)} end={L(3)} tex={T`\text{partner} \times \text{partner} = 144`} size={64} />
      <Eq x={1000} y={420} start={L(0, 0.8)} end={L(3)} tex={T`1 \times 144 = 144`} size={64} />
      <Chip x={1100} y={180} start={L(3, 0.1)} color={AMB} size={64}>12</Chip>
      <Label x={1290} y={190} center={false} size={48} color={AMB} start={L(3, 0.2)}>its own partner</Label>
      <Eq x={1100} y={310} start={L(3, 0.5)} tex={T`7 \times 2 + 1 = 15`} size={60} />
      <Chip x={1620} y={316} start={L(3, 0.8)} color={OK} size={50}>✓</Chip>
      <EqSplit x={1000} y={470} parts={[[T`310 + 81 + 12`, L(6, 0.15)], [T`= 403`, end]]} size={64} lastColor={OK} />
      <Win from={L(7)}>
        <Card x={1000} y={640} w={800} h={190} start={L(7, 0.1)} color={VIO} />
        <Label x={1400} y={660} size={52} weight={900} color={C.ink} start={L(7, 0.2)}>few divisors: list them</Label>
        <Label x={1400} y={740} size={52} weight={900} color={GRN} start={L(7, 0.55)}>lots of divisors: grid</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TX0 = 120, TY0 = 250, TW = 112, TH = 76;
const HEADS = [1, 2, 3, 4, 6, 12];
const Table: React.FC<{ start: number; end: number; lit: [number, number, number][]; flash: number }> = ({ start, end, lit, flash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pulse = flash > 0 ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 30)))) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {HEADS.map((h, i) => (
        <div key={`h${i}`}>
          <div style={{ position: 'absolute', left: TX0 + (i + 1) * TW, top: TY0, width: TW, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: VIO }}>{h}</div>
          <div style={{ position: 'absolute', left: TX0, top: TY0 + (i + 1) * TH, width: TW, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: VIO }}>{h}</div>
        </div>
      ))}
      {HEADS.map((a, i) => HEADS.map((b, j) => {
        const is12 = a * b === 12;
        const lt = lit.find(([x, y]) => x === i && y === j);
        const on = lt && f >= lt[2];
        const fl = is12 ? pulse : 0;
        return (
          <div key={`${i}${j}`} style={{ position: 'absolute', left: TX0 + (j + 1) * TW, top: TY0 + (i + 1) * TH, width: TW, height: TH, boxSizing: 'border-box', border: `3px solid ${on || fl > 0.1 ? AMB : C.line}`, background: on || fl > 0.1 ? `rgba(245,159,10,${0.25 + 0.3 * Math.max(fl, on ? 1 : 0)})` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>{a * b}</div>
        );
      }))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (letter: string, val: string, s: number, e: number) => <Chip x={100} y={140} start={s} end={e} color={RED} size={54}>{letter} {val}</Chip>;
  const gridDrop = (k: string, s: number, e: number) => (
    <Win from={s} to={e}><Grid drop={{ [k]: s + 14 }} /></Win>
  );
  return (
    <>
      {hdr('E', '784', L(0, 0.1), L(4))}
      {hdr('A', '56', L(4, 0.05), L(5))}
      {hdr('B', '259', L(5, 0.05), L(6))}
      {hdr('C', '402', L(6, 0.05), INF)}
      <Eq x={560} y={165} start={L(0, 0.5)} end={L(1)} tex={T`28 \times 28 = 784\ ?`} size={64} />
      <Label x={600} y={180} center={false} size={48} color={C.muted} start={L(1, 0.2)} end={L(4)}>times table of the divisors of 12</Label>
      <Table start={L(1, 0.3)} end={L(4)} lit={[[0, 5, L(2, 0.25)], [1, 4, L(2, 0.5)], [2, 3, L(2, 0.75)]]} flash={L(3, 0.3)} />
      <Label x={1380} y={420} size={60} weight={900} color={AMB} start={L(3, 0.45)} end={L(4)}>12, counted again and again</Label>
      <Eq x={1000} y={330} start={L(4, 0.5)} end={L(5)} tex={T`28 + 28 = 56`} size={72} />
      <Eq x={1000} y={450} start={L(4, 0.63)} end={L(5)} tex={T`144 > 56`} size={72} color={RED} />
      {gridDrop('2,4', L(5, 0.3), L(6))}
      <Eq x={1100} y={680} start={L(5, 0.55)} end={L(6)} tex={T`403 - 144 = 259`} size={64} />
      {gridDrop('0,0', L(6, 0.3), INF)}
      <Eq x={1100} y={680} start={L(6, 0.55)} tex={T`403 - 1 = 402`} size={64} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={150} y={300} w={760} h={320} start={at(scene, 0, 0.2)} color={VIO} />
    <Label x={530} y={400} size={100} weight={900} start={at(scene, 0, 0.25)}>10 → 18</Label>
    <Label x={530} y={530} size={48} color={C.muted} start={at(scene, 0, 0.25)}>divisor sum</Label>
    <Card x={1010} y={300} w={760} h={320} start={at(scene, 1, 0.1)} color={GRN} />
    <Label x={1390} y={400} size={100} weight={900} color={GRN} start={at(scene, 1, 0.15)}>100 → ?</Label>
    <Label x={1390} y={530} size={48} color={C.muted} start={at(scene, 1, 0.15)}>divisor sum</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 50, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      The positive divisors of <Tex tex="10" size={50} /> add up to <Tex tex="18" size={50} />. What is the sum of the positive divisors of <Tex tex="100" size={50} />?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={800} y={190} start={L(0, 0.3)} tex={T`100 = 4 \times 25 = 2^2 \times 5^2`} size={64} />
      <Grid vals={V100} rowAt={[L(1, 0.15), L(2, 0.05), L(2, 0.3)]} />
      <Label x={gx(0) + 80} y={GY - 66} size={50} weight={900} color={C.muted} start={L(1, 0.1)}>1</Label>
      <Label x={gx(1) + 80} y={GY - 66} size={50} weight={900} color={C.muted} start={L(1, 0.2)}>2</Label>
      <Label x={gx(2) + 80} y={GY - 66} size={50} weight={900} color={C.muted} start={L(1, 0.3)}>4</Label>
      <Chip x={gx(2) + CW + 60} y={gy(0) + 20} start={L(1, 0.75)} color={GRN} size={64}>7</Chip>
      <Eq x={900} y={330} start={L(2, 0.5)} tex={T`1 + 5 + 25 = 31`} size={64} />
      <Eq x={900} y={450} start={L(2, 0.9)} tex={T`31 \times 7`} size={72} />
      {f >= end && <Confetti x={1480} y={640} start={end} seed={9} />}
      <Badge x={1480} y={640} value="217" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hot = [
    ...[0, 1, 2, 3, 4].map((c) => ({ r: 0, c, from: L(1, 0.3), color: OK })),
    ...[1, 2].map((r) => ({ r, c: 0, from: L(1, 0.65), color: OK })),
  ];
  return (
    <>
      <Win from={0} to={L(2) + 4}>
        <Grid rowAt={[L(0, 0.2), L(0, 0.3), L(0, 0.4)]} hot={hot} end={L(2) + 4} />
        <Label x={1100} y={280} center={false} size={56} weight={900} color={GRN} start={L(1, 0.35)} end={L(2) + 4}>top row: 31</Label>
        <Label x={gx(0) + CW / 2} y={gy(2) + CH + 12} size={56} weight={900} color={VIO} start={L(1, 0.7)} end={L(2) + 4}>13</Label>
        <Eq x={1100} y={460} start={L(1, 0.85)} end={L(2) + 4} tex={T`31 \times 13`} size={80} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': GridScene,
  'sol1-sum': SumScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big 144 with a stream of "1 + 2 + 3 + …". No grid, no total.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Total Them', <span key="u" style={{ color: RED }}>All</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ background: GRN, color: '#fff', borderRadius: 48, padding: '0 56px', fontSize: 260, fontWeight: 900, lineHeight: 1.15, boxShadow: '0 12px 30px rgba(30,40,80,0.2)' }}>144</div>
      <div style={{ fontSize: 76, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>1 + 2 + 3 + …</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
