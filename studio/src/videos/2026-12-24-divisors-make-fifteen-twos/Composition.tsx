import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-divisors-make-fifteen-twos';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;

/** Frame (scene-relative) a fraction t of the way through line i. */
const wd = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the voice finishes line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; radius?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, radius = 999, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: radius, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? (w ? `-${w / 2}px` : '-50%') : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- divisor cards: a number with its twos as green dots ----------
const CW = 185, CH = 250, PITCH = 215;
const sx = (k: number) => 60 + k * PITCH;
const DC: React.FC<{ x: number; y?: number; label: React.ReactNode; dots?: number; start: number; end?: number; dotAt?: number; faceAt?: number; green?: boolean; hi?: boolean; ghost?: boolean; dotColor?: string }> = ({
  x, y = 170, label, dots, start, end = INF, dotAt, faceAt, green = false, hi = false, ghost = false, dotColor = GRN,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const flipped = faceAt === undefined || f >= faceAt;
  const sc = faceAt !== undefined && f >= faceAt ? Math.min(1.1, pop(f, faceAt)) : Math.min(1.1, pop(f, start));
  const col = green ? OK : hi ? AMB : VIO;
  const d0 = dotAt ?? start + 8;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 26, border: `${ghost ? 5 : 6}px ${ghost ? 'dashed' : 'solid'} ${col}`, background: green ? OK : ghost ? 'transparent' : '#fff',
      boxShadow: ghost ? 'none' : '0 6px 22px rgba(30,40,80,0.10)', transform: `scale(${sc})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ textAlign: 'center', marginTop: 20, fontSize: 90, fontWeight: 900, lineHeight: 1.1, color: green ? '#fff' : col }}>{ghost ? '' : flipped ? label : '?'}</div>
      {dots !== undefined && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: dots >= 5 ? 4 : 8, height: 40 }}>
          {dots === 0
            ? <span style={{ fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, d0, 8) }}>0</span>
            : Array.from({ length: dots }, (_, j) => (
              <div key={j} style={{ width: 26, height: 26, borderRadius: 13, background: green ? '#fff' : dotColor, opacity: f >= d0 + 6 * j ? 1 : 0, transform: `scale(${f >= d0 + 6 * j ? pop(f, d0 + 6 * j) : 0})` }} />
            ))}
        </div>
      )}
    </div>
  );
};

/** A tile with one prime in it ("2" / "3"), popping in at `start`. */
const Tile: React.FC<{ x: number; y: number; n: string; start: number; end?: number; color?: string; w?: number; h?: number; size?: number }> = ({ x, y, n, start, end = INF, color = GRN, w = 76, h = 92, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${color}`, background: color === GRN ? GT : VT, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>{n}</div>
  );
};
/** A row of `n` tiles with × between them, each appearing at starts[i]. */
const TileRow: React.FC<{ x: number; y: number; n: number; label: string; color?: string; at0: number; span: number; end?: number; w?: number; gap?: number }> = ({ x, y, n, label, color = GRN, at0, span, end = INF, w = 76, gap = 44 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const s = at0 + Math.round((span * i) / n);
      return (
        <div key={i}>
          <Tile x={x + i * (w + gap)} y={y} n={label} start={s} end={end} color={color} w={w} />
          {i > 0 && <Label x={x + i * (w + gap) - gap / 2} y={y + 16} size={44} color={C.muted} start={s} end={end}>×</Label>}
        </div>
      );
    })}
  </>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, start, 8) }}>
      {children}
    </div>
  );
};
const Q2 = (prime: string, e: string, who: string, at15: number) => (
  <span>The product of all the positive divisors of {who} is{' '}<Mark on={at15}><Tex tex={`${prime}^{${e}}`} size={52} /></Mark>. What is {who === 'a number n' ? 'n' : 'the number'}?</span>
);
const CHOICES = ['8', '16', '32', '64', '128'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LETTERS[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <DC x={810} y={130} label="?" start={0} ghost={false} />
    <TileRow x={110} y={470} n={15} label="2" at0={wd(scene, 0, 0.05)} span={wd(scene, 0, 0.6)} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.18, 0.36, 0.52, 0.7, 0.86].map((t) => wd(scene, 3, t));
  return (
    <>
      <QCard y={140} w={1800} sz={50} start={0}>
        The product of all the positive divisors of a number n is{' '}
        <Mark on={wd(scene, 2, 0.45)}><Tex tex="2^{15}" size={56} /></Mark>. What is n?
      </QCard>
      <TileRow x={110} y={420} n={15} label="2" at0={wd(scene, 2, 0.3)} span={wd(scene, 2, 0.6) - wd(scene, 2, 0.3)} />
      <ChoiceRow x={90} y={740} size={58} pulses={pulses} start={wd(scene, 3, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    {[1, 2, 3, 6].map((n, i) => <DC key={n} x={sx(i)} y={150} label={n} start={wd(scene, 0, 0.4 + 0.12 * i)} />)}
    <Label x={sx(4) + 20} y={230} center={false} size={52} color={C.muted} start={wd(scene, 0, 0.35)}>the divisors of 6</Label>
    <EqSplit x={100} y={470} size={72} end={at(scene, 1)} parts={[[T`n \div \text{divisor} \to \text{remainder } 0`, 0]]} />
    <EqSplit x={100} y={470} size={80} parts={[[T`1 \times 2 \times 3 \times 6 = 36`, wd(scene, 1, 0.1)]]} />
    <EqSplit x={100} y={620} size={80} parts={[[T`\text{for } n:\; 2^{15}`, wd(scene, 1, 0.7)]]} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48}>{Q2('2', '15', 'a number n', 0)}</QCard>
    <ChoiceRow x={60} y={640} size={52} gap={14} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1a: only twos ----------
const SolTwos: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const f = useCurrentFrame();
  const drop = ease(f, L2, 22);
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={380} y={225} size={72} parts={[[T`n = 3 \times \;?`, wd(scene, 0, 0.5)]]} />
        <div style={{ position: 'absolute', left: 100 + drop * 540, top: 170 + drop * 375 }}>
          <Tile x={0} y={0} n="3" start={wd(scene, 0, 0.35)} color={VIO} w={100} h={110} size={76} />
        </div>
        <EqSplit x={100} y={560} size={64} parts={[[T`\text{product} = \cdots \times`, L2]]} />
        <EqSplit x={780} y={560} size={64} parts={[[T`\times \cdots`, L2 + 12]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={200} size={80} parts={[[T`\text{product} = 2^{15}`, wd(scene, 2, 0.1)]]} />
        <Chip x={100} y={340} color={GRN} size={64} start={wd(scene, 2, 0.35)}>only twos</Chip>
        {['3', '5', '7', '…'].map((p, i) => (
          <div key={p}>
            <Chip x={100 + i * 190} y={500} soft color={VIO} size={72} start={wd(scene, 2, 0.6 + 0.08 * i)}>{p}</Chip>
            {p !== '…' && <Strike x={92 + i * 190} y={548} w={110} start={wd(scene, 2, 0.8 + 0.06 * i)} />}
          </div>
        ))}
      </Win>
      <EqSplit x={100} y={210} size={80} parts={[[T`n = 2 \times 2 \times \cdots \times 2`, wd(scene, 3, 0.35)]]} />
      {[1, 2, 4].map((n, i) => <DC key={n} x={sx(i)} y={400} label={n} start={wd(scene, 4, 0.5 + 0.1 * i)} />)}
      <Label x={sx(3) + CW / 2} y={455} size={90} weight={900} color={VIO} start={wd(scene, 4, 0.65)}>…</Label>
      <DC x={sx(4)} y={400} label="n" start={wd(scene, 4, 0.8)} hi />
      <Label x={100} y={322} center={false} size={52} color={C.muted} start={L5 + 4}>the divisors</Label>
    </>
  );
};

// ---------- solution 1b: the table ----------
const Table: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 5);
  const dotT = (i: number) => wd(scene, 1, 0.12 + 0.1 * i);
  return (
    <>
      {[1, 2, 4, 8].map((n, i) => <DC key={n} x={sx(i)} label={n} dots={i} start={wd(scene, 0, 0.35 + 0.15 * i)} dotAt={dotT(i)} />)}
      {/* L3: doubling brings one new card */}
      <DC x={sx(4)} label="" ghost start={wd(scene, 2, 0.2)} end={L4} />
      <Chip x={sx(4) - 60} y={435} soft color={AMB} size={52} start={wd(scene, 2, 0.35)} end={L5}>double → 1 new card</Chip>
      <DC x={sx(4)} label={16} dots={4} start={L4 + 4} dotAt={wd(scene, 3, 0.4)} />
      <DC x={sx(5)} label="32" dots={5} start={wd(scene, 4, 0.1)} dotAt={wd(scene, 4, 0.3)} faceAt={L6 + 6} green={false} />
      {/* totals */}
      <EqSplit x={100} y={520} size={72} end={L4} parts={[[T`\text{twos: } 6`, wd(scene, 1, 0.7)]]} />
      <Chip x={1500} y={525} color={AMB} size={56} start={wd(scene, 1, 0.88)} end={L7}>goal: 15</Chip>
      <EqSplit x={100} y={520} size={72} end={L5} parts={[[T`6 + 4 = 10`, wd(scene, 3, 0.5)]]} />
      <EqSplit x={100} y={520} size={72} end={L7} parts={[[T`10 + 5 = 15`, wd(scene, 4, 0.45)]]} />
      <EqSplit x={100} y={650} size={80} end={L7} parts={[[T`n = 2^5`, wd(scene, 4, 0.8)]]} />
      <Chip x={420} y={655} color={OK} size={64} start={end}>C ✓</Chip>
      <Chime start={end} />
      {/* L7: the totals climb */}
      <Win from={L7} to={INF}>
        {[6, 10, 15].map((n, i) => (
          <Chip key={n} x={100 + i * 300} y={530} soft color={VIO} size={64} start={wd(scene, 6, 0.15 + 0.2 * i)}>{n}</Chip>
        ))}
        <svg style={{ position: 'absolute', left: 1020, top: 500, overflow: 'visible' }} width={300} height={170}>
          <path d="M 10 150 L 250 20" stroke={GRN} strokeWidth={16} strokeLinecap="round" fill="none" opacity={1} />
          <polygon points="285,5 210,12 252,68" fill={GRN} />
        </svg>
      </Win>
    </>
  );
};

// ---------- solution 2: forward and backward ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const top = ['0', '1', '2', '\\cdots', 'k'];
  const bot = ['k', 'k-1', 'k-2', '\\cdots', '0'];
  const cx = (i: number) => 170 + i * 250;
  return (
    <>
      <Label x={60} y={150} center={false} size={48} color={C.muted} start={wd(scene, 0, 0.5)}>n = 2<sup>k</sup>: the twos in each divisor</Label>
      {top.map((t, i) => (
        <EqSplit key={'t' + i} x={cx(i)} y={225} size={72} center parts={[[t, wd(scene, 0, 0.55 + 0.08 * i)]]} color={GRN} />
      ))}
      {bot.map((t, i) => (
        <EqSplit key={'b' + i} x={cx(i)} y={345} size={64} center parts={[[t, wd(scene, 1, 0.3 + 0.08 * i)]]} color={VIO} />
      ))}
      <Win from={wd(scene, 1, 0.7)} to={L4}>
        {top.map((t, i) => (t === '\\cdots'
          ? <Label key={i} x={cx(i)} y={455} size={64} color={C.muted} start={wd(scene, 1, 0.75)}>…</Label>
          : <EqSplit key={i} x={cx(i)} y={455} size={72} center parts={[['k', wd(scene, 1, 0.75 + 0.03 * i)]]} color={AMB} />))}
      </Win>
      <Win from={wd(scene, 2, 0.1)} to={L4}>
        <div style={{ position: 'absolute', left: cx(0) - 100, top: 560, width: cx(4) - cx(0) + 200, height: 30, boxSizing: 'border-box', border: `8px solid ${AMB}`, borderTop: 'none', borderRadius: '0 0 20px 20px' }} />
        <Label x={cx(2)} y={610} size={72} color={AMB} start={wd(scene, 2, 0.3)}>k + 1 columns</Label>
      </Win>
      <EqSplit x={100} y={470} size={76} parts={[[T`15 + 15 = 30`, wd(scene, 3, 0.1)]]} />
      <EqSplit x={100} y={595} size={76} parts={[[T`k(k+1) = 30`, wd(scene, 3, 0.65)]]} />
      <EqSplit x={1000} y={470} size={76} parts={[[T`5 \times 6 = 30`, wd(scene, 4, 0.1)]]} />
      <EqSplit x={1000} y={595} size={76} parts={[[T`k = 5`, wd(scene, 4, 0.45)]]} />
      <EqSplit x={1000} y={720} size={76} parts={[[T`2^5 = 32`, wd(scene, 4, 0.75)]]} />
      <Chip x={100} y={730} start={L6 + 6} color={VIO} size={52}>big power? use this one</Chip>
    </>
  );
};

// ---------- traps ----------
const CardRow: React.FC<{ n: number; start: number; end?: number; y?: number; hiFirst?: number }> = ({ n, start, end = INF, y = 250, hiFirst }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <DC key={i} x={sx(i)} y={y} label={2 ** i} dots={i} start={start + 7 * i} end={end} dotAt={start + 7 * i + 8} hi={hiFirst !== undefined && i === 0 && false} />
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  return (
    <>
      <Win from={0} to={L3}>
        <Chip x={60} y={140} soft color={RED} size={56} start={0}>B · 16</Chip>
        <CardRow n={5} start={wd(scene, 0, 0.55)} y={262} />
        <Label x={sx(5) + 10} y={342} center={false} size={52} color={RED} start={wd(scene, 0, 0.8)}>5 cards</Label>
        <EqSplit x={100} y={560} size={76} parts={[[T`0+1+2+3+4 = 10`, wd(scene, 1, 0.35)]]} />
        <Chip x={1050} y={565} color={AMB} size={56} start={wd(scene, 1, 0.6)}>goal: 15</Chip>
      </Win>
      <Win from={L3} to={L5}>
        <Chip x={60} y={140} soft color={RED} size={56} start={0}>D · 64</Chip>
        <CardRow n={6} start={wd(scene, 2, 0.4)} y={262} />
        <Label x={sx(0)} y={525} center={false} size={56} color={RED} start={wd(scene, 2, 0.7)}>6 cards → 6?</Label>
        <Chip x={100} y={615} color={OK} size={64} start={wd(scene, 3, 0.45)}>power 5, not 6</Chip>
        <Label x={640} y={623} center={false} size={52} color={C.muted} start={wd(scene, 3, 0.3)}>card 1 has 0 twos</Label>
      </Win>
      <Win from={L5} to={L6}>
        <Chip x={60} y={140} soft color={RED} size={56} start={0}>A · 8</Chip>
        <CardRow n={4} start={wd(scene, 4, 0.2)} y={262} />
        <EqSplit x={100} y={560} size={76} parts={[[T`0+1+2+3 = 6`, wd(scene, 4, 0.55)]]} />
        <Chip x={1050} y={565} color={AMB} size={56} start={wd(scene, 4, 0.7)}>goal: 15</Chip>
      </Win>
      <Win from={L6} to={INF}>
        <Chip x={60} y={140} soft color={RED} size={56} start={0}>E · 128</Chip>
        <EqSplit x={100} y={330} size={84} parts={[[T`0+1+2+\cdots+7 = 28`, wd(scene, 5, 0.45)]]} />
        <Chip x={100} y={500} color={RED} size={64} start={wd(scene, 5, 0.7)}>too far: 28, not 15</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <EqSplit x={500} y={140} size={80} parts={[[T`3^{10}`, wd(scene, 0, 0.55)]]} />
    <TileRow x={110} y={330} n={10} label="3" color={VIO} at0={wd(scene, 0, 0.5)} span={wd(scene, 0, 0.95) - wd(scene, 0, 0.5)} />
    <DC x={810} y={500} label="" start={wd(scene, 1, 0.1)} faceAt={INF} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150}>{Q2('3', '10', 'a number', 0)}</QCard>
    <TileRow x={110} y={470} n={10} label="3" color={VIO} at0={0} span={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 3);
  return (
    <>
      <DC x={sx(0)} label={1} start={wd(scene, 0, 0.3)} dots={0} dotAt={wd(scene, 1, 0.1)} dotColor={VIO} />
      <DC x={sx(1)} label={3} start={wd(scene, 0, 0.5)} dots={1} dotAt={wd(scene, 1, 0.2)} dotColor={VIO} />
      <DC x={sx(2)} label={9} start={wd(scene, 0, 0.7)} dots={2} dotAt={wd(scene, 1, 0.3)} dotColor={VIO} />
      <Label x={sx(3) + CW / 2} y={225} size={90} weight={900} color={VIO} start={wd(scene, 0, 0.85)} end={L2}>…</Label>
      <DC x={sx(3)} label={27} start={L2 + 6} dots={3} dotAt={wd(scene, 1, 0.4)} dotColor={VIO} />
      <DC x={sx(4)} label={81} dots={4} start={wd(scene, 1, 0.7)} dotAt={wd(scene, 1, 0.78)} dotColor={VIO} faceAt={L4 + 6} green={false} />
      <EqSplit x={100} y={470} size={76} end={wd(scene, 1, 0.7)} parts={[[T`\text{threes: } 6`, wd(scene, 1, 0.55)]]} />
      <EqSplit x={100} y={470} size={76} end={L3} parts={[[T`6 + 4 = 10`, wd(scene, 1, 0.85)]]} />
      <EqSplit x={100} y={470} size={76} end={L4} parts={[[T`n = 3^4`, wd(scene, 2, 0.15)]]} />
      <EqSplit x={100} y={590} size={76} end={L4} parts={[[T`3 \times 3 = 9`, wd(scene, 2, 0.5)]]} />
      <EqSplit x={100} y={710} size={76} end={L4} parts={[[T`9 \times 9`, wd(scene, 2, 0.8)]]} />
      <Chip x={100} y={470} color={OK} size={64} start={end}>n = 81 ✓</Chip>
      <Chime start={end} />
      <EqSplit x={100} y={620} size={76} parts={[[T`0+1+2+3+4 = 10`, wd(scene, 4, 0.55)]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <TileRow x={110} y={250} n={6} label="2" at0={wd(scene, 0, 0.2)} span={wd(scene, 0, 0.5) - wd(scene, 0, 0.2)} gap={90} w={110} />
        <Label x={110} y={420} center={false} size={56} color={C.muted} start={wd(scene, 0, 0.45)}>one prime only</Label>
        <EqSplit x={110} y={520} size={84} parts={[[T`\text{a power of that prime}`, wd(scene, 0, 0.7)]]} />
      </Win>
      <Win from={L2} to={L3}>
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k}>
            {Array.from({ length: k }, (_, j) => (
              <div key={j} style={{ position: 'absolute', left: 230 + k * 200, top: 540 - j * 70, width: 52, height: 52, borderRadius: 26, background: GRN, opacity: ease(useCurrentFrame(), wd(scene, 1, 0.1 + 0.12 * k) + 4 * j, 6) }} />
            ))}
            <Label x={256 + k * 200} y={620} size={64} color={C.ink} start={wd(scene, 1, 0.1 + 0.12 * k)}>{k}</Label>
          </div>
        ))}
        <Label x={100} y={170} center={false} size={56} color={C.muted} start={wd(scene, 1, 0.1)}>twos in each divisor</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twos': SolTwos,
  'sol1-table': Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a "?" card and a pile of 2-tiles with 2^15. No divisors, no 32, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only', 'Twos', <span key="u" style={{ color: RED }}>Inside!</span>]}>
    <div style={{ position: 'relative', width: 620, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <div style={{ width: 200, height: 230, boxSizing: 'border-box', borderRadius: 30, border: `8px solid ${VIO}`, background: '#fff', color: VIO, fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.15)' }}>?</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', width: 560 }}>
        {Array.from({ length: 15 }, (_, i) => (
          <div key={i} style={{ width: 96, height: 96, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${GRN}`, background: GT, color: GRN, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
