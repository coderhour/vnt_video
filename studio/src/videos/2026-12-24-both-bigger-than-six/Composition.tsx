import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-both-bigger-than-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const W = (t: string) => <span>{t}</span>;

/** Frame just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const TrapCard: React.FC<{ x: number; y: number; value: string; from: number; to: number; children?: React.ReactNode }> = ({ x, y, value, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.62 * ease(f, to, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 345, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 8, fontSize: 80, fontWeight: 900, color: RED }}>{value}</div>
      {children}
    </div>
  );
};

// ---------- question, choices, cards ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; lo?: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, lo = 6, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const g = variant ? 4 : 6;
  const l = variant ? 840 : 180;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two whole numbers <i>a</i> and <i>b</i>, with {mk(m1, `${lo} < a < b`)}, have {mk(m2, `greatest common factor ${g}`)} and {mk(m3, `least common multiple ${l}`)}. How many {variant ? '' : 'such '}pairs <span style={{ whiteSpace: 'nowrap' }}>(<i>a</i>, <i>b</i>)</span> are there?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A coloured block with a label (a factor piece). */
const Block: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 130, h = 110, color, start, end = INF, size = 64, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

/** A face-down card (violet back). */
const Back: React.FC<{ x: number; y: number; w: number; h: number; start?: number }> = ({ x, y, w, h, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: VIO, border: '10px solid #fff', outline: `5px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.4, fontWeight: 900, color: 'rgba(255,255,255,0.85)', transform: `scale(${pop(f, start)})`, boxShadow: '0 10px 30px rgba(30,40,80,0.18)' }}>?</div>
  );
};

/** One deal: from frame `at`, prime i sits in hand to[i] (0 left, 1 right). */
type Deal = { at: number; to: number[] };
const MOVE = 16;
/** Two hands (boxes) with the GCF card in each and prime cards dealt in the middle. */
const HX = [90, 1270], HW = 560, HY = 250, HH = 290;
const Hands: React.FC<{ gcf: number; primes: number[]; start: number; end?: number; cardAt: number; dupAt?: number; dupEnd?: number; arrowAt?: number; deals?: Deal[]; y?: number }> = ({ gcf, primes, start, end = INF, cardAt, dupAt = INF, dupEnd = INF, arrowAt = INF, deals = [], y = HY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const cw = 110, gap = 40, mid = 960 - (primes.length * cw + (primes.length - 1) * gap) / 2;
  // Prime i's place after each deal; right-movers arc up and left-movers arc down, so swapping cards never overlap.
  const spot = (i: number, to: number[]) => HX[to[i]] + 40 + (1 + to.slice(0, i).filter((h) => h === to[i]).length) * (cw + 14);
  const place = (i: number) => {
    let px = mid + i * (cw + gap), dy = 0;
    for (const d of deals) {
      const t = ease(f, d.at, MOVE), dx = spot(i, d.to) - px;
      dy += -Math.sign(dx) * 80 * Math.sin(Math.PI * t) * (Math.abs(dx) > 300 ? 1 : 0);
      px += dx * t;
    }
    return { px, dy };
  };
  const dealt = deals.filter((d) => f >= d.at).pop();
  const value = (k: number) => (dealt && f >= dealt.at + MOVE ? ` = ${primes.reduce((v, p, i) => (dealt.to[i] === k ? v * p : v), gcf)}` : '');
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {HX.map((hx, k) => (
        <div key={k} style={{ position: 'absolute', left: hx, top: y, width: HW, height: HH, boxSizing: 'border-box', borderRadius: 34, border: `6px dashed ${k === 0 ? GRN : AMB}`, background: '#fff' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', fontSize: 48, fontWeight: 800, color: value(k) ? C.ink : C.muted }}>{k === 0 ? 'one number' : 'other number'}{value(k)}</div>
        </div>
      ))}
      {HX.map((hx, k) => (
        <Block key={k} x={hx + 40} y={y + 100} w={cw} h={150} color={GRN} start={cardAt} size={80}>{gcf}</Block>
      ))}
      {primes.map((p, i) => (
        <Block key={p} x={place(i).px} y={y + 100 + place(i).dy} w={cw} h={150} color={VIO} start={cardAt + 8 + i * 5} size={80}>{p}</Block>
      ))}
      {dupAt < INF && HX.map((hx, k) => <Block key={k} x={hx + 40 + cw + 30} y={y + 100} w={cw} h={150} color={RED} start={dupAt + k * 6} end={dupEnd} size={80}>{primes[0]}</Block>)}
      {arrowAt < INF && primes.map((p, i) => (
        <Label key={p} x={mid + i * (cw + gap) + cw / 2} y={y + 222} size={130} color={C.ink} start={arrowAt + i * 8} end={deals[0]?.at}>{'↔'}</Label>
      ))}
    </div>
  );
};

const Bad: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 90 }) => (
  <Label x={x} y={y} start={start} end={end} size={size} weight={900} color={RED}>✗</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Back x={520} y={230} w={330} h={430} />
    <Back x={1070} y={230} w={330} h={430} start={6} />
    <Chip x={960} y={400} center start={at(scene, 0, 0.35)} color={RED} size={84} rot={-4}>bigger than 6</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.36, 0.47, 0.6, 0.73, 0.85].map((t) => at(scene, 4, t));
  return (
    <>
      <QCard y={130} w={1800} sz={54} m1={at(scene, 1, 0.45)} m2={at(scene, 2, 0.45)} m3={at(scene, 3, 0.25)} />
      <Chip x={100} y={450} start={at(scene, 2, 0.1)} end={at(scene, 3, 0)} color={VIO} soft size={50}>a is the smaller one</Chip>
      <ChoiceRow x={120} y={640} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const NX = (i: number) => 140 + i * 120;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={325} size={48} />
      <Chip x={100} y={435} start={a(0, 0.3)} color={GRN} soft size={48}>GCF = the biggest number that goes into both</Chip>
      <Chip x={100} y={535} start={a(1, 0.3)} color={VIO} soft size={48}>LCM = the smallest number both go into</Chip>
      <Win from={a(2, 0.15)}>
        <div style={{ position: 'absolute', left: NX(0) - 20, top: 700, width: NX(14) - NX(0) + 20, height: 8, borderRadius: 4, background: C.line }} />
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: NX(i) - 2, top: 690, width: 4, height: 28, background: C.muted }} />
            <div style={{ position: 'absolute', left: NX(i) - 40, top: 722, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: i === 6 ? RED : C.ink }}>{i}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: NX(6) - 20, top: 684, width: 40, height: 40, borderRadius: '50%', boxSizing: 'border-box', border: `7px solid ${RED}`, background: '#fff' }} />
        <div style={{ position: 'absolute', left: NX(6) + 22, top: 696, width: (NX(13) - NX(6)) * ease(f, a(2, 0.4), 20), height: 12, borderRadius: 6, background: GRN }} />
        <Label x={NX(11)} y={625} size={56} color={GRN} start={a(2, 0.5)}>a is bigger than 6</Label>
      </Win>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; choices?: boolean; variant?: boolean }> = ({ scene, choices = true, variant = false }) => (
  <>
    <QCard w={1240} sz={48} y={150} variant={variant} lo={variant ? 4 : 6} />
    {choices && <ChoiceRow x={60} y={640} size={48} />}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const L3 = a(3, 0);
  return (
    <>
      <Label x={100} y={140} center={false} size={70} color={GRN} start={a(0, 0.3)} end={L3}>a =</Label>
      <Label x={100} y={290} center={false} size={70} color={AMB} start={a(0, 0.45)} end={L3}>b =</Label>
      <Block x={260} y={130} color={GRN} start={a(0, 0.18)} end={L3}>6</Block>
      <Block x={260} y={280} color={GRN} start={a(0, 0.2)} end={L3}>6</Block>
      <Block x={410} y={130} color={VIO} start={a(0, 0.55)} end={L3}>x</Block>
      <Block x={410} y={280} color={AMB} start={a(0, 0.8)} end={L3}>y</Block>
      <Chip x={100} y={440} start={a(1, 0.3)} end={L3} color={VIO} soft size={50}>x and y share no factor bigger than 1</Chip>
      <Block x={580} y={140} w={90} h={90} color={RED} start={a(2, 0.12)} end={L3} size={56}>2</Block>
      <Block x={580} y={290} w={90} h={90} color={RED} start={a(2, 0.2)} end={L3} size={56}>2</Block>
      <EqSplit x={100} y={560} size={80} end={L3} parts={[[T`6 \times 2`, a(2, 0.4)], [T`= 12`, a(2, 0.6)]]} lastColor={RED} />
      <Chip x={100} y={700} start={a(2, 0.72)} end={L3} color={RED} soft size={50}>12 goes into both: too big</Chip>
      <Bad x={900} y={560} start={a(2, 0.8)} end={L3} />
      <Label x={100} y={170} center={false} size={64} color={C.ink} start={a(3, 0.25)}>LCM =</Label>
      <Block x={330} y={160} color={GRN} start={a(3, 0.3)} size={64}>6</Block>
      <Block x={480} y={160} color={VIO} start={a(3, 0.5)}>x</Block>
      <Block x={630} y={160} color={AMB} start={a(3, 0.7)}>y</Block>
      <EqSplit x={100} y={340} size={90} parts={[[T`\mathrm{LCM} =`, a(4, 0.2)], [T`6`, a(4, 0.45)], [T`\times x`, a(4, 0.6)], [T`\times y`, a(4, 0.75)]]} />
      <EqSplit x={100} y={490} size={90} parts={[[T`6 \times xy`, a(5, 0.15)], [T`= 180`, a(5, 0.3)]]} />
      <EqSplit x={100} y={640} size={90} parts={[[T`xy = 180 \div 6`, a(5, 0.62)], [T`= 30`, a(5, 0.82)]]} lastColor={OK} />
    </>
  );
};

const SPLITS: [number, number][] = [[1, 30], [2, 15], [3, 10], [5, 6]];
const SolPairs: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const end = lineEnd(scene, 6);
  const R = (k: number) => 280 + k * 95;
  return (
    <>
      {SPLITS.map(([p, q], k) => (
        <Chip key={k} x={100} y={140 + k * 100} start={a(0, [0.35, 0.5, 0.65, 0.82][k])} color={VIO} soft size={56}>{p} × {q}</Chip>
      ))}
      <Chip x={100} y={560} start={a(1, 0.25)} color={C.muted} soft size={50}>6 × 5 = the flip of 5 × 6</Chip>
      <Chip x={100} y={650} start={a(1, 0.65)} color={GRN} size={50}>list done</Chip>
      <EqSplit x={800} y={140} size={80} parts={[[T`30 = 2 \times 3 \times 5`, a(2, 0.3)]]} />
      <EqSplit x={800} y={R(0)} size={72} parts={[[T`(6, 180)`, a(3, 0.45)]]} end={INF} />
      <Strike x={790} y={R(0) + 48} w={290} start={a(3, 0.75)} />
      <Chip x={1150} y={R(0) + 14} start={a(3, 0.7)} end={a(4, 0)} color={RED} soft size={48}>6 is not bigger than 6</Chip>
      <EqSplit x={800} y={R(1)} size={72} parts={[[T`(12, 90)`, a(4, 0.1)], [T`\checkmark`, a(4, 0.28)]]} lastColor={OK} />
      <EqSplit x={800} y={R(2)} size={72} parts={[[T`(18, 60)`, a(4, 0.6)], [T`\checkmark`, a(4, 0.78)]]} lastColor={OK} />
      <EqSplit x={800} y={R(3)} size={72} parts={[[T`(30, 36)`, a(5, 0.3)], [T`\checkmark`, a(5, 0.6)]]} lastColor={OK} />
      <ChoiceRow x={800} y={700} size={48} greenAt={a(6, 0.5)} />
      <Chip x={1250} y={R(2) + 14} start={a(6, 0.3)} color={OK} size={54}>3 pairs</Chip>
      <Confetti x={1650} y={430} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const SolDeal: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <EqSplit x={960} y={110} center size={90} parts={[[T`180 = 6`, a(0, 0.25)], [T`\times 2`, a(0, 0.45)], [T`\times 3`, a(0, 0.65)], [T`\times 5`, a(0, 0.85)]]} />
      <Hands gcf={6} primes={[2, 3, 5]} start={a(1, 0.05)} cardAt={a(1, 0.2)} dupAt={a(2, 0.25)} dupEnd={a(3, 0)} arrowAt={a(3, 0.1)} y={230}
        deals={[{ at: a(3, 0.92), to: [1, 1, 0] }, { at: a(4, 0.2), to: [0, 0, 1] }, { at: a(5, 0.05), to: [1, 1, 1] }]} />
      <Chip x={960} y={560} center start={a(2, 0.6)} end={a(3, 0)} color={RED} soft size={52}>common factor grows to 12 ✗</Chip>
      <Label x={960} y={345} size={60} color={VIO} weight={900} start={a(4, 0.4)} end={a(5, 0)}>same pair</Label>
      <EqSplit x={100} y={590} size={84} parts={[[T`2 \times 2 \times 2 =`, a(3, 0.4)], [T`8`, a(3, 0.75)]]} />
      <EqSplit x={840} y={590} size={84} parts={[[T`8 \div 2 = 4`, a(4, 0.5)]]} />
      <EqSplit x={1400} y={590} size={84} parts={[[T`4 - 1 = 3`, a(5, 0.75)]]} color={OK} />
      <EqSplit x={100} y={730} size={70} parts={[[T`(6, 180)`, a(5, 0.2)]]} />
      <Strike x={90} y={776} w={290} start={a(5, 0.6)} />
      <Label x={440} y={745} size={52} color={RED} center={false} start={a(5, 0.35)}>no primes: stays at 6</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const P: [number, number][] = [[60, 125], [990, 125], [60, 485], [990, 485]];
  const row = (c: number, k: number): [number, number] => [P[c][0] + 34, P[c][1] + 100 + k * 100];
  return (
    <>
      <TrapCard x={P[0][0]} y={P[0][1]} value="C  4" from={a(0, 0.1)} to={a(2, 0)}>
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1]} size={62} end={a(1, 0)} parts={[[T`(6, 180)`, a(0, 0.3)], [W('+ 3 pairs'), a(0, 0.5)]]} />
        <EqSplit x={row(0, 1)[0]} y={row(0, 1)[1]} size={62} end={a(1, 0)} parts={[[T`1 + 3 =`, a(0, 0.7)], [T`4`, a(0, 0.85)]]} lastColor={RED} />
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1] - 10} size={56} parts={[[T`\mathrm{GCF}\ 6`, a(1, 0.15)], [T`\checkmark`, a(1, 0.25)]]} lastColor={OK} />
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1] + 70} size={56} parts={[[T`\mathrm{LCM}\ 180`, a(1, 0.4)], [T`\checkmark`, a(1, 0.5)]]} lastColor={OK} />
        <EqSplit x={row(0, 0)[0]} y={row(0, 0)[1] + 150} size={56} parts={[[T`a > 6`, a(1, 0.65)], [T`\times`, a(1, 0.75)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={P[1][0]} y={P[1][1]} value="D  6" from={a(2, 0.1)} to={a(4, 0)}>
        <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} end={a(3, 0)} parts={[[W('both orders:'), a(2, 0.35)]]} />
        <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={62} end={a(3, 0)} parts={[[T`3 \times 2 =`, a(2, 0.65)], [T`6`, a(2, 0.85)]]} lastColor={RED} />
        <EqSplit x={row(1, 0)[0]} y={row(1, 0)[1]} size={62} parts={[[T`a < b`, a(3, 0.3)]]} />
        <EqSplit x={row(1, 1)[0]} y={row(1, 1)[1]} size={62} parts={[[W('so just one order'), a(3, 0.55)]]} />
      </TrapCard>
      <TrapCard x={P[2][0]} y={P[2][1]} value="E  8" from={a(4, 0.1)} to={a(5, 0)}>
        <EqSplit x={row(2, 0)[0]} y={row(2, 0)[1]} size={62} parts={[[W('both mistakes:'), a(4, 0.35)]]} />
        <EqSplit x={row(2, 1)[0]} y={row(2, 1)[1]} size={62} parts={[[T`4 \times 2 =`, a(4, 0.65)], [T`8`, a(4, 0.85)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={P[3][0]} y={P[3][1]} value="A  2" from={a(5, 0.1)} to={INF}>
        <EqSplit x={row(3, 0)[0]} y={row(3, 0)[1]} size={62} parts={[[T`1 \times 30,\ 2 \times 15,\ 3 \times 10`, a(5, 0.35)]]} />
        <EqSplit x={row(3, 1)[0]} y={row(3, 1)[1]} size={62} parts={[[W('5 × 6 missing'), a(5, 0.6)]]} lastColor={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard y={200} w={1800} sz={60} variant lo={4} m1={at(scene, 0, 0.5)} m2={at(scene, 1, 0.1)} m3={at(scene, 1, 0.45)} />
    <Label x={960} y={560} size={70} weight={900} start={at(scene, 1, 0.8)}>How many pairs?</Label>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const end = lineEnd(scene, 5);
  const LIST = ['(8, 420)', '(12, 280)', '(20, 168)', '(24, 140)', '(28, 120)', '(40, 84)', '(56, 60)'];
  return (
    <>
      <EqSplit x={960} y={100} center size={80} parts={[[T`840 \div 4 = 210`, a(0, 0.3)], [T`= 2 \times 3 \times 5 \times 7`, a(0, 0.6)]]} />
      <Hands gcf={4} primes={[2, 3, 5, 7]} start={a(1, 0.05)} end={a(3, 0)} cardAt={a(1, 0.2)} y={230} />
      <EqSplit x={90} y={545} size={72} parts={[[T`2 \times 2 \times 2 \times 2 = 16`, a(2, 0.35)]]} />
      <EqSplit x={900} y={545} size={72} parts={[[T`16 \div 2 = 8`, a(2, 0.75)]]} />
      <EqSplit x={1490} y={545} size={72} parts={[[T`8 - 1`, a(4, 0.3)], [T`= 7`, a(5, 0.3)]]} lastColor={OK} />
      <EqSplit x={780} y={670} size={70} parts={[[T`(4, 840)`, a(3, 0.2)]]} end={a(5, 0)} />
      <Strike x={770} y={716} w={270} start={a(3, 0.5)} end={a(5, 0)} />
      {LIST.slice(0, 4).map((t, k) => <Label key={t} x={360 + k * 400} y={705} size={52} color={C.ink} start={a(5, 0.45 + k * 0.05)}>{t}</Label>)}
      {LIST.slice(4).map((t, k) => <Label key={t} x={560 + k * 400} y={775} size={52} color={C.ink} start={a(5, 0.6 + k * 0.05)}>{t}</Label>)}
      <Confetti x={1650} y={330} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Hands gcf={6} primes={[2, 3, 5]} start={0} end={a(1, 0.55)} cardAt={a(0, 0.1)} y={200} />
      <Chip x={960} y={600} center start={a(1, 0.15)} end={a(1, 0.55)} color={GRN} size={58}>no prime in both hands</Chip>
      <SignOff start={a(1, 0.6)} text="Happy dealing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-split': SolSplit,
  'sol1-pairs': SolPairs,
  sol2: SolDeal,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} choices={false} variant />,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two face-down cards behind a "> 6" sign, GCF and LCM chips. No pairs, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who’s', <span key="u" style={{ color: RED }}>Hiding?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Back x={20} y={40} w={290} h={400} start={-20} />
      <Back x={340} y={40} w={290} h={400} start={-20} />
      <div style={{ position: 'absolute', left: 190, top: 190, background: RED, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: 110, fontWeight: 900, transform: 'rotate(-5deg)', boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }}>&gt; 6</div>
      <div style={{ position: 'absolute', left: 20, top: 480, background: GRN, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>GCF 6</div>
      <div style={{ position: 'absolute', left: 330, top: 480, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>LCM 180</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
