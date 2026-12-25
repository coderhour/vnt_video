import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-digits-123-even-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AT = 'rgba(245, 159, 10, 0.20)';

const W = (t: string) => <span>{t}</span>;
const col = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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

const lineEnd = (s: Scene, i: number) => at(s, i, 0.85);
const NX = (s: Scene, i: number) => (i + 1 < s.lines.length ? at(s, i + 1) : s.frames);

// ---------- digit tiles ----------
type Tl = { t: string; at?: number; bd?: string; bg?: string; dashed?: boolean; dim?: boolean; lit?: boolean };
const Tiles: React.FC<{ items: Tl[]; cx: number; y: number; size?: number; start?: number; end?: number }> = ({ items, cx, y, size = 1, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 120 * size, h = 140 * size, g = 14 * size;
  const tot = items.length * w + (items.length - 1) * g;
  return (
    <>
      {items.map((it, i) => {
        const s = it.at ?? start;
        if (f < s) return null;
        const p = pop(f, s);
        const blank = it.t === '';
        const bd = it.lit ? AMB : it.bd ?? '#cfd4e2';
        return (
          <div key={i} style={{ position: 'absolute', left: cx - tot / 2 + i * (w + g), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22 * size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92 * size, fontWeight: 900,
            background: blank ? '#fff' : it.bg ?? NEU, border: `${6 * size}px ${it.dashed || blank ? 'dashed' : 'solid'} ${bd}`, opacity: (it.dim ? 0.4 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${p})`, boxShadow: it.lit ? `0 0 26px ${AMB}` : 'none' }}>
            {it.t}
          </div>
        );
      })}
    </>
  );
};
const digs = (s: string, at0?: number | number[]): Tl[] => s.split('').map((t, i) => ({ t, at: Array.isArray(at0) ? at0[i] : at0 }));
const slots = (n: number): Tl[] => Array.from({ length: n }, () => ({ t: '' }));
const TRI: Tl[] = [{ t: '1', bg: NEU }, { t: '2', bg: NEU }, { t: '3', bg: NEU }];

const Bins: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end }) => (
  <>
    <Chip x={440} y={y} center start={start} end={end} color={GRN} size={64}>evens</Chip>
    <Chip x={1100} y={y} center start={start} end={end} color={VIO} size={64}>odds</Chip>
  </>
);

// ---------- question card and the five choice chips ----------
const CHOICES = ['243', '364', '365', '486', '729'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
// inner 700 = the card's own weight: Mark draws its text lighter until `on`
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; end?: number; gap?: number }> = ({
  x, y, size, center = false, pulses = [], greenAt = INF, red = {}, start = 0, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? { opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) } : { ...fadeUp(f, start, 8), opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {rd && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table: digits | evens | odds ----------
const TX = [100, 330, 980]; // column lefts
const TY0 = 130, TR = 108; // header y, row pitch
const ry = (r: number) => TY0 + 70 + (r - 1) * TR;
const Head: React.FC<{ start: number; end?: number; y?: number }> = ({ start, end, y = TY0 }) => (
  <>
    <Label x={TX[0]} y={y} start={start} end={end} size={52} color={C.muted}>digits</Label>
    <Label x={TX[1]} y={y} start={start} end={end} size={52} color={GRN}>evens</Label>
    <Label x={TX[2]} y={y} start={start} end={end} size={52} color={VIO}>odds</Label>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = [0.0, 0.2, 0.4].map((t) => at(scene, 0, t));
  return (
    <>
      <Tiles items={TRI.map((t, i) => ({ ...t, at: a[i] }))} cx={960} y={190} />
      <Tiles items={slots(6)} cx={960} y={470} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => at(scene, 3, t));
  return (
    <>
      <Win from={0}>
        <QCard x={110} y={250} w={1700} sz={58}>
          How many six-digit numbers use only the digits {mk(at(scene, 2, 0.35), '1, 2 and 3')}, and have {mk(at(scene, 2, 0.65), 'an even digit sum')}?
        </QCard>
      </Win>
      <ChoiceRow x={960} y={560} center size={64} start={L3} pulses={pulses} gap={26} />
      <Chip x={960} y={730} center start={at(scene, 1, 0.5)} color={VIO} soft size={52}>AMC 8-style</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Tiles items={digs('112332', at(scene, 0, 0.1))} cx={960} y={170} size={0.9} />
      <EqSplit x={960} y={400} center size={76} parts={[[T`1+1+2+3+3+2 =`, at(scene, 0, 0.35)], [T`12`, at(scene, 0, 0.6)]]} />
      <Chip x={960} y={510} center start={at(scene, 0, 0.75)} color={GRN} size={64}>even ✓</Chip>
      <Chip x={960} y={620} center start={L2} color={VIO} soft size={56}>repeats are OK</Chip>
      <Chip x={960} y={730} center start={at(scene, 1, 0.5)} color={VIO} soft size={56}>no need to use all three</Chip>
    </>
  );
};

// ---------- pause cards ----------
const PauseQ: React.FC = () => (
  <QCard x={60} y={160} w={1290} sz={52}>
    How many six-digit numbers use only the digits 1, 2 and 3, and have an even digit sum?
  </QCard>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseQ />
    <ChoiceRow x={60} y={470} size={52} gap={16} />
    <Tiles items={[...TRI, { t: '' }, { t: '' }, { t: '' }]} cx={700} y={630} size={0.75} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Bins y={160} start={at(scene, 0, 0.5)} />
      <Win from={L(1)} to={L(2)}>
        {[{ t: '1', bg: VT, bd: VIO }, { t: '2', bg: GT, bd: GRN }, { t: '3', bg: VT, bd: VIO }].map((x, i) => (
          <Tiles key={x.t} items={[{ ...x, at: at(scene, 1, 0.15 + 0.12 * i) }]} cx={500 + 460 * i} y={340} />
        ))}
        <Label x={500} y={510} center start={at(scene, 1, 0.3)} size={56} color={VIO}>flips</Label>
        <Label x={960} y={510} center start={at(scene, 1, 0.55)} size={56} color={GRN}>keeps</Label>
        <Label x={1420} y={510} center start={at(scene, 1, 0.3)} size={56} color={VIO}>flips</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Chip x={260} y={400} start={at(scene, 2, 0.1)} color={GRN} size={60}>even</Chip>
        <Label x={520} y={380} start={at(scene, 2, 0.4)} size={90} color={C.ink}>+</Label>
        <Tiles items={[{ t: '2', bg: GT, bd: GRN, at: at(scene, 2, 0.4) }]} cx={760} y={395} size={0.8} />
        <Label x={900} y={380} start={at(scene, 2, 0.5)} size={90} color={C.ink}>→</Label>
        <Chip x={1060} y={400} start={at(scene, 2, 0.6)} color={GRN} size={60}>even</Chip>
        <Chip x={1460} y={400} start={at(scene, 2, 0.8)} color={OK} soft size={60}>1 way</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Chip x={260} y={570} start={at(scene, 3, 0.1)} color={VIO} size={60}>odd</Chip>
        <Label x={520} y={550} start={at(scene, 3, 0.2)} size={90} color={C.ink}>+</Label>
        <Tiles items={[{ t: '1', bg: VT, bd: VIO, at: at(scene, 3, 0.2) }, { t: '3', bg: VT, bd: VIO, at: at(scene, 3, 0.35) }]} cx={810} y={565} size={0.8} />
        <Label x={990} y={550} start={at(scene, 3, 0.5)} size={90} color={C.ink}>→</Label>
        <Chip x={1100} y={570} start={at(scene, 3, 0.55)} color={GRN} size={60}>even</Chip>
        <Chip x={1460} y={570} start={at(scene, 3, 0.75)} color={OK} soft size={60}>2 ways</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={100} y={380} size={76} parts={[[col(GRN, 'new evens ='), at(scene, 4, 0.1)], [col(GRN, 'old evens'), at(scene, 4, 0.3)], [T`+ 2 \times`, at(scene, 4, 0.55)], [col(VIO, 'old odds'), at(scene, 4, 0.7)]]} />
      </Win>
      <Win from={L(5)}>
        <EqSplit x={100} y={380} size={76} parts={[[col(GRN, 'new evens ='), 0], [col(GRN, 'old evens'), 0], [T`+ 2 \times`, 0], [col(VIO, 'old odds'), 0]]} />
        <EqSplit x={100} y={520} size={76} parts={[[col(VIO, 'new odds ='), at(scene, 5, 0.1)], [col(VIO, 'old odds'), at(scene, 5, 0.3)], [T`+ 2 \times`, at(scene, 5, 0.55)], [col(GRN, 'old evens'), at(scene, 5, 0.7)]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the table ----------
type Row = { r: number; n: string; e: [string, string]; o: [string, string]; ep?: string; op?: string };
const ROWS: Row[] = [
  { r: 1, n: '1', e: ['', '1'], o: ['', '2'] },
  { r: 2, n: '2', e: [T`1 + 2 \times 2 =`, '5'], o: [T`2 + 2 \times 1 =`, '4'] },
  { r: 3, n: '3', e: [T`5 + 2 \times 4 =`, '13'], o: [T`4 + 2 \times 5 =`, '14'] },
  { r: 4, n: '4', e: [T`13 + 2 \times 14 =`, '41'], o: [T`14 + 2 \times 13 =`, '40'], ep: '2 × 14 = 28', op: '2 × 13 = 26' },
  { r: 5, n: '5', e: [T`41 + 2 \times 40 =`, '121'], o: [T`40 + 2 \times 41 =`, '122'], ep: '2 × 40 = 80', op: '2 × 41 = 82' },
];
const Table: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 6);
  return (
    <>
      <Head start={0} />
      {ROWS.map((R, k) => {
        const y = ry(R.r);
        const i = k;
        const first = k === 0;
        return (
          <Win key={R.r} from={at(scene, i)}>
            <Label x={TX[0] + 20} y={y} start={at(scene, i, 0.05)} size={56}>{R.n}</Label>
            {first ? (
              <>
                <Label x={TX[1]} y={y} start={at(scene, i, 0.7)} size={56} color={GRN}>1</Label>
                <Label x={TX[2]} y={y} start={at(scene, i, 0.85)} size={56} color={VIO}>2</Label>
              </>
            ) : (
              <>
                <EqSplit x={TX[1]} y={y} size={56} lastColor={GRN} parts={[[R.e[0], at(scene, i, 0.05)], [R.e[1], at(scene, i, 0.3)]]} />
                <EqSplit x={TX[2]} y={y} size={56} lastColor={VIO} parts={[[R.o[0], at(scene, i, 0.5)], [R.o[1], at(scene, i, 0.78)]]} />
              </>
            )}
            {R.ep && <Label x={TX[1] + 110} y={y + TR} start={at(scene, i, 0.2)} end={at(scene, i + 1)} size={48} color={AMB}>{R.ep}</Label>}
            {R.op && <Label x={TX[2] + 110} y={y + TR} start={at(scene, i, 0.55)} end={at(scene, i + 1)} size={48} color={AMB}>{R.op}</Label>}
          </Win>
        );
      })}
      <Win from={at(scene, 5)}>
        <Label x={TX[0] + 20} y={ry(6)} start={at(scene, 5, 0.05)} size={56}>6</Label>
        <EqSplit x={TX[1]} y={ry(6)} size={56} lastColor={OK} parts={[[T`121 + 2 \times 122 =`, at(scene, 5, 0.3)], [T`365`, at(scene, 6, 0.1)]]} />
        <Label x={TX[2]} y={ry(6)} start={at(scene, 5, 0.3)} size={56} color={C.muted}>(odds not needed)</Label>
      </Win>
      <Confetti x={1660} y={720} start={end} seed={7} />
      <Badge x={1660} y={720} value="365" start={at(scene, 6, 0.1)} />
      <Chip x={1530} y={470} start={at(scene, 6, 0.3)} color={OK} size={60}>C ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: swap partners ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const A = (b: string) => digs(b);
  const rowA: Tl[] = A('312231').map((t, i) => ({ ...t, dim: i === 0, lit: i === 1 }));
  const rowB: Tl[] = A('322231').map((t, i) => ({ ...t, lit: i === 1 }));
  return (
    <>
      <Win from={0} to={L(1)}>
        <EqSplit x={960} y={300} center size={84} parts={[[T`3 \times 3 \times 3 \times 3 \times 3 \times 3 =`, at(scene, 0, 0.3)], [T`729`, at(scene, 0, 0.75)]]} />
        <Tiles items={slots(6)} cx={960} y={470} size={0.8} start={at(scene, 0, 0.1)} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Tiles items={rowA.map((x) => ({ ...x, at: L(1) }))} cx={960} y={300} />
        <Chip x={960} y={540} center start={at(scene, 1, 0.5)} color={AMB} size={64}>1 ↔ 2</Chip>
        <Label x={960} y={650} center start={at(scene, 1, 0.3)} size={52} color={C.muted}>first digit that isn't a 3</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Tiles items={rowA.map((x) => ({ ...x, dim: false, at: L(2) }))} cx={560} y={230} />
        <Tiles items={rowB.map((x) => ({ ...x, at: at(scene, 2, 0.5) }))} cx={560} y={450} />
        <Label x={359} y={385} center start={at(scene, 2, 0.5)} size={64} color={AMB}>↕</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={1020} y={262} size={60} parts={[[W('sum'), at(scene, 3, 0.2)], [T`= 12`, at(scene, 3, 0.2)]]} />
        <Chip x={1330} y={262} start={at(scene, 3, 0.3)} color={GRN} soft size={52}>even</Chip>
        <EqSplit x={1020} y={482} size={60} parts={[[W('sum'), at(scene, 3, 0.55)], [T`= 13`, at(scene, 3, 0.55)]]} />
        <Chip x={1330} y={482} start={at(scene, 3, 0.65)} color={VIO} soft size={52}>odd</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Tiles items={digs('333333', L(4))} cx={960} y={260} />
        <EqSplit x={960} y={470} center size={84} parts={[[T`6 \times 3 =`, at(scene, 4, 0.5)], [T`18`, at(scene, 4, 0.6)]]} />
        <Chip x={1330} y={480} start={at(scene, 4, 0.8)} color={GRN} soft size={60}>even</Chip>
      </Win>
      <Win from={L(5)}>
        <EqSplit x={100} y={200} size={84} parts={[[T`729 - 1 =`, at(scene, 5, 0.1)], [T`728`, at(scene, 5, 0.25)]]} />
        <EqSplit x={100} y={340} size={84} parts={[[T`728 \div 2 =`, at(scene, 5, 0.5)], [T`364`, at(scene, 5, 0.75)]]} />
        <Label x={900} y={350} start={at(scene, 5, 0.75)} size={56} color={VIO}>364 pairs</Label>
      </Win>
      <Win from={L(6)} to={L(7)}>
        <EqSplit x={100} y={510} size={84} lastColor={OK} parts={[[T`364 + 1 =`, at(scene, 6, 0.2)], [T`365`, at(scene, 6, 0.55)]]} />
      </Win>
      <Win from={L(7)}>
        <EqSplit x={100} y={510} size={84} lastColor={OK} parts={[[T`364 + 1 =`, 0], [T`365`, 0]]} />
        <Chip x={960} y={680} center start={at(scene, 7, 0.4)} color={VIO} soft size={52}>a small swap flips even ↔ odd</Chip>
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const N = (i: number) => NX(scene, i);
  const red: Record<number, number> = { 0: at(scene, 0, 0.6), 4: at(scene, 1, 0.6), 3: at(scene, 2, 0.6), 1: at(scene, 4, 0.6) };
  const f5 = [...digs('?????', at(scene, 0, 0.2))].map((x) => ({ ...x, bd: '#cfd4e2' }));
  return (
    <>
      <ChoiceRow x={960} y={150} center size={56} gap={20} red={red} />
      <Win from={at(scene, 0)} to={N(0) + 30}>
        <Tiles items={[...f5, { t: '', at: at(scene, 0, 0.3) }]} cx={960} y={330} size={0.9} />
        <EqSplit x={960} y={520} center size={72} parts={[[T`3^5 =`, at(scene, 0, 0.4)], [T`243`, at(scene, 0, 0.6)]]} lastColor={RED} />
        <Label x={960} y={640} center start={at(scene, 0, 0.7)} size={56} color={RED}>last digit forgotten</Label>
      </Win>
      <Win from={at(scene, 1)} to={N(1) + 30}>
        <EqSplit x={960} y={350} center size={80} parts={[[T`3^6 =`, at(scene, 1, 0.4)], [T`729`, at(scene, 1, 0.6)]]} lastColor={RED} />
        <Label x={960} y={500} center start={at(scene, 1, 0.7)} size={60} color={RED}>every number, no sum check</Label>
      </Win>
      <Win from={at(scene, 2)} to={N(3) + 30}>
        <Card x={260} y={310} w={1400} h={380} start={at(scene, 2, 0.1)} />
        <EqSplit x={330} y={350} size={76} parts={[[T`2 \times 243 =`, at(scene, 2, 0.5)], [T`486`, at(scene, 2, 0.8)]]} lastColor={RED} />
        <Label x={330} y={500} start={at(scene, 3, 0.1)} size={56} color={GRN}>even so far →</Label>
        <Tiles items={[{ t: '2', bg: GT, bd: GRN, at: at(scene, 3, 0.4) }]} cx={900} y={470} size={0.7} />
        <Label x={1000} y={500} start={at(scene, 3, 0.55)} size={56} color={GRN}>only</Label>
        <Label x={330} y={600} start={at(scene, 3, 0.7)} size={56} color={RED}>1 way, not 2</Label>
      </Win>
      <Win from={at(scene, 4)} to={N(5) + 30}>
        <Card x={260} y={310} w={1400} h={330} start={at(scene, 4, 0.1)} />
        <EqSplit x={330} y={350} size={72} parts={[[T`2 \times 121 + 122 =`, at(scene, 4, 0.5)], [T`364`, at(scene, 4, 0.85)]]} lastColor={RED} />
        <Label x={330} y={500} start={at(scene, 5, 0.2)} size={56} color={RED}>that counts the odd sums: 364</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many three-digit numbers use only the digits {mk(m1, '1, 2, 3 and 5')}, and have {mk(m2, 'an even digit sum')}?
  </QCard>
);
const VT4: Tl[] = [{ t: '1' }, { t: '2' }, { t: '3' }, { t: '5' }];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={110} y={290} w={1700} sz={58} m1={at(scene, 0, 0.6)} m2={at(scene, 1, 0.5)} />
    <Tiles items={VT4.map((x, i) => ({ ...x, at: at(scene, 0, 0.3 + 0.12 * i) }))} cx={960} y={520} size={0.8} />
    <Tiles items={slots(3)} cx={960} y={680} size={0.8} start={at(scene, 1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={290} w={1290} sz={52} />
    <Tiles items={VT4} cx={560} y={560} size={0.7} />
    <Tiles items={slots(3)} cx={560} y={720} size={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const FL = { bg: VT, bd: VIO };
  return (
    <>
      <Tiles items={[{ t: '1', ...FL }, { t: '2', bg: GT, bd: GRN }, { t: '3', ...FL }, { t: '5', ...FL }].map((x, i) => ({ ...x, at: at(scene, 0, 0.1 + 0.1 * i) }))} cx={1330} y={110} size={0.7} />
      <Label x={1570} y={110} start={at(scene, 0, 0.35)} size={52} color={VIO}>1, 3, 5 flip</Label>
      <Label x={1570} y={175} start={at(scene, 0, 0.5)} size={52} color={GRN}>2 keeps</Label>
      <Head start={at(scene, 0, 0.6)} y={240} />
      <Win from={0}>
        <Label x={TX[0] + 20} y={ry(2) + 20} start={at(scene, 0, 0.6)} size={56}>1</Label>
        <Label x={TX[1]} y={ry(2) + 20} start={at(scene, 0, 0.7)} size={56} color={GRN}>1</Label>
        <Label x={TX[2]} y={ry(2) + 20} start={at(scene, 0, 0.85)} size={56} color={VIO}>3</Label>
      </Win>
      <Win from={at(scene, 1)}>
        <Label x={TX[0] + 20} y={ry(3) + 20} start={at(scene, 1, 0.05)} size={56}>2</Label>
        <EqSplit x={TX[1]} y={ry(3) + 20} size={56} lastColor={GRN} parts={[[T`1 + 3 \times 3 =`, at(scene, 1, 0.2)], [T`10`, at(scene, 1, 0.45)]]} />
        <EqSplit x={TX[2]} y={ry(3) + 20} size={56} lastColor={VIO} parts={[[T`3 + 3 \times 1 =`, at(scene, 1, 0.55)], [T`6`, at(scene, 1, 0.85)]]} />
      </Win>
      <Win from={at(scene, 2)}>
        <Chip x={TX[1]} y={ry(4) + 40} start={at(scene, 2, 0.25)} color={GRN} soft size={52}>each even × 1</Chip>
        <Chip x={TX[2]} y={ry(4) + 40} start={at(scene, 2, 0.65)} color={VIO} soft size={52}>each odd × 3</Chip>
      </Win>
      <Win from={at(scene, 3)}>
        <EqSplit x={TX[1]} y={ry(5) + 80} size={64} lastColor={OK} parts={[[T`10 + 3 \times 6 =`, at(scene, 3, 0.2)], [T`28`, at(scene, 4, 0.1)]]} />
      </Win>
      <Confetti x={1640} y={640} start={end} seed={11} />
      <Badge x={1640} y={640} value="28" start={at(scene, 4, 0.1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Tiles items={[...slots(5).map((x, i) => ({ ...x, t: '?', at: at(scene, 0, 0.1 + 0.05 * i) })), { t: '?', lit: true, at: at(scene, 0, 0.5) }]} cx={960} y={190} size={0.9} />
        <Label x={1261} y={340} center start={at(scene, 0, 0.5)} size={56} color={AMB}>last digit</Label>
        <Label x={960} y={460} center start={at(scene, 0, 0.7)} end={L2} size={60}>its choices depend on the sum before it</Label>
        <Bins y={560} start={L2} />
        <Label x={960} y={700} center start={at(scene, 1, 0.5)} size={60}>count each group on its own</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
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

// YouTube thumbnail (`<slug>-thumb`): tiles 1, 2, 3 above six slots, a few filled. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill Six', <span key="u" style={{ color: RED }}>Spots!</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {['1', '2', '3'].map((t) => (
          <div key={t} style={{ width: 130, height: 150, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, background: NEU, border: '6px solid #cfd4e2' }}>{t}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {['1', '', '3', '', '', '2'].map((t, i) => (
          <div key={i} style={{ width: 100, height: 130, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, background: t ? NEU : '#fff', border: `6px ${t ? 'solid' : 'dashed'} ${t ? '#cfd4e2' : VIO}` }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
