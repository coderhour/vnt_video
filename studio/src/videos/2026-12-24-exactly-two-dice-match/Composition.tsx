import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-exactly-two-dice-match';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = '#3b82f6';
const DG = '#16a34a'; // the green die
const PUR = '#7b61ff';
const COL = [RED, BLU, DG, PUR];
const NAME = ['red', 'blue', 'green', 'purple'];

/** Scene-relative frame at fraction `fr` (0..1) of line i (no word alignment: lines are short, so timing is proportional). */
const P = (s: Scene, i: number, fr = 0) => s.lines[i].from + Math.round(fr * s.lines[i].frames);
/** Frame just after the spoken end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX; nodes are plain text (size*0.78 px, so use size >= 64). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; opacity?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: opacity * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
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
  return <div style={{ position: 'absolute', left: x, top: y - 5, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, opacity: 1 - ease(f, end - 8, 8) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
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

/** Pops in at `start` (optionally out at `end`); x,y = top-left of the child box. */
const At: React.FC<{ s: number; e?: number; x: number; y: number; rot?: number; slide?: number; children: React.ReactNode }> = ({ s, e = INF, x, y, rot = 0, slide = 0, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const p = pop(f, s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, s, 6) * (1 - ease(f, e - 7, 7)), transform: `translateX(${(1 - ease(f, s, 14)) * slide}px) rotate(${rot}deg) scale(${slide ? 1 : p})` }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]],
};
/** A die: white (plain, purple pips) or painted `color` (tinted face, coloured border, dark pips). v = 0 shows "?". */
const Die: React.FC<{ v: number; size: number; rot?: number; color?: string; ring?: boolean; style?: React.CSSProperties }> = ({ v, size, rot = 0, color, ring = false, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `rotate(${rot}deg)`, overflow: 'visible', filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.18))', ...style }}>
    <rect x={3} y={3} width={94} height={94} rx={24} fill={color ? color + '33' : '#fff'} stroke={color ?? '#d3d7e6'} strokeWidth={color ? 6 : 3} />
    {ring && <rect x={-6} y={-6} width={112} height={112} rx={30} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="10 7" />}
    {v === 0 ? (
      <text x={50} y={52} dominantBaseline="central" fontSize={64} fontWeight={900} textAnchor="middle" fill={color ?? PUR} fontFamily="Nunito, sans-serif">?</text>
    ) : (
      PIPS[v].map(([r, c], i) => <circle key={i} cx={26 + c * 24} cy={26 + r * 24} r={9} fill={color ?? PUR} />)
    )}
  </svg>
);
const Row3: React.FC<{ v: [number, number, number]; size: number; paint?: boolean; ring?: number }> = ({ v, size, paint = true, ring = -1 }) => (
  <div style={{ display: 'flex', gap: size * 0.16 }}>
    {v.map((x, i) => <Die key={i} v={x} size={size} color={paint ? COL[i] : undefined} ring={ring === i} rot={[-4, 3, -2][i]} />)}
  </div>
);
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, start, 12);
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y }}>
      <line x1={8} y1={8} x2={8 + (w - 16) * k} y2={8 + (h - 16) * k} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <line x1={w - 8} y1={8} x2={w - 8 - (w - 16) * k} y2={8 + (h - 16) * k} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; size: number; start: number }> = ({ x, y, size, start }) => (
  <At s={start} x={x} y={y}>
    <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </At>
);
/** A labelled empty/filled slot box. */
const Slot: React.FC<{ x: number; y: number; w: number; label: string; val?: React.ReactNode; start: number; valAt?: number; end?: number; color?: string }> = ({ x, y, w, label, val, start, valAt = INF, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ fontSize: 48, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ marginTop: 8, height: 120, boxSizing: 'border-box', border: `6px ${f >= valAt ? 'solid' : 'dashed'} ${color}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.ink, transform: `scale(${f >= valAt ? pop(f, valAt) : 1})` }}>
        {f >= valAt ? val : ''}
      </div>
    </div>
  );
};

// ---------- the question ----------
const CHOICES = [T`\dfrac{5}{36}`, T`\dfrac{5}{18}`, T`\dfrac{5}{12}`, T`\dfrac{4}{9}`, T`\dfrac{5}{9}`];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Mark on={m1}>Three fair six-sided dice</Mark> are rolled. What is the probability that <Mark on={m2}>exactly two</Mark> of the three numbers are the same?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.85) }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};


// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = P(scene, 0, 0.3);
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 330, ...fadeUp(f, 0, 12) }}><Die v={0} size={230} rot={-5} /></div>
      <div style={{ position: 'absolute', left: 560, top: 345, ...fadeUp(f, 4, 12) }}><Die v={0} size={230} rot={4} /></div>
      <div style={{ position: 'absolute', left: 1180, top: 335, ...fadeUp(f, 8, 12) }}><Die v={0} size={230} rot={-3} /></div>
      {f >= tw && (
        <svg width={620} height={150} style={{ position: 'absolute', left: 230, top: 540, opacity: ease(f, tw, 10) }}>
          <path d="M20 10 L20 100 L580 100 L580 10" stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Label x={540} y={660} start={tw} size={72} color={GRN} weight={900}>twins</Label>
      <Label x={1295} y={600} start={P(scene, 0, 0.5)} size={60} color={VIO}>left out</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.08, 0.28, 0.5, 0.7, 0.88].map((fr) => P(scene, 3, fr));
  return (
    <>
      <QCard y={170} w={1800} sz={52} m1={P(scene, 1, 0.5)} m2={P(scene, 2, 0.35)} />
      <ChoiceRow x={60} y={430} size={58} pulses={pulses} gap={26} />
      <div style={{ position: 'absolute', left: 560, top: 640 }}><Row3 v={[0, 0, 0]} size={160} paint={false} /></div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} />
    <ChoiceRow x={60} y={340} size={48} />
    <At s={P(scene, 0, 0.45)} x={110} y={520}><Row3 v={[4, 4, 1]} size={150} paint={false} /></At>
    <Tick x={640} y={545} size={96} start={P(scene, 0, 0.6)} />
    <Label x={110} y={710} center={false} start={P(scene, 0, 0.65)} size={52} color={GRN}>a pair + 1 different</Label>
    <At s={P(scene, 1, 0.1)} x={1050} y={520}><Row3 v={[4, 4, 4]} size={150} paint={false} /></At>
    <Cross x={1580} y={545} w={96} h={96} start={P(scene, 1, 0.3)} />
    <Label x={1050} y={710} center={false} start={P(scene, 1, 0.45)} size={52} color={RED}>three the same</Label>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={420} size={52} gap={14} />
    <div style={{ position: 'absolute', left: 120, top: 620 }}><Row3 v={[0, 0, 0]} size={150} paint={false} /></div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolAll: SceneComponent = ({ scene }) => {
  const paint = [0.3, 0.5, 0.7].map((fr) => P(scene, 0, fr));
  return (
    <>
      {[0, 1, 2].map((i) => (
        <PaintDie key={i} x={260 + i * 330} y={190} size={230} idx={i} at={paint[i]} />
      ))}
      <EqSplit x={160} y={520} size={80} parts={[[T`6 \times 6 \times 6 =`, P(scene, 1, 0.25)], [T`216`, P(scene, 1, 0.62)]]} lastColor={GRN} />
      <Chip x={1200} y={540} start={P(scene, 1, 0.8)} color={VIO} soft size={52}>rolls, all equally likely</Chip>
    </>
  );
};
const PaintDie: React.FC<{ x: number; y: number; size: number; idx: number; at: number }> = ({ x, y, size, idx, at: a }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y }}><Die v={f >= a ? [4, 2, 5][idx] : 0} size={size} rot={[-4, 3, -2][idx]} color={f >= a ? COL[idx] : undefined} /></div>
      <Label x={x + size / 2} y={y + size + 20} start={a} size={54} color={COL[idx]} weight={900}>{NAME[idx]}</Label>
    </>
  );
};

const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hop = [0.3, 0.55, 0.8].map((fr) => P(scene, 0, fr));
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const ringIdx = f < hop[0] ? -1 : f < hop[1] ? 0 : f < hop[2] ? 1 : f < l1 ? 2 : -1;
  // example roll: red 4, blue 4, green 1
  const vals: [number, number, number] = [f >= P(scene, 1, 0.4) ? 4 : 0, f >= P(scene, 1, 0.4) ? 4 : 0, f >= P(scene, 2, 0.5) ? 1 : 0];
  const ex = f >= l1;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160 }}><Row3 v={ex ? vals : [0, 0, 0]} size={170} ring={ringIdx} /></div>
      {/* six faces, the pair's number struck for the different die */}
      <At s={P(scene, 2, 0.35)} x={1150} y={185}>
        <div style={{ display: 'flex', gap: 10 }}>{[1, 2, 3, 4, 5, 6].map((n) => <Die key={n} v={n} size={98} />)}</div>
      </At>
      <Cross x={1150 + 3 * 108} y={185} w={98} h={98} start={P(scene, 2, 0.6)} />
      <Slot x={100} y={400} w={330} label="which die?" val="3" start={at(scene, 0)} valAt={P(scene, 0, 0.82)} />
      <Slot x={470} y={400} w={330} label="pair number" val="6" start={l1} valAt={P(scene, 1, 0.75)} color={GRN} />
      <Slot x={840} y={400} w={430} label="different number" val="5" start={l2} valAt={P(scene, 2, 0.8)} color={RED} />
      <EqSplit x={100} y={610} size={84} parts={[[T`3 \times 6 \times 5 =`, P(scene, 3, 0.1)], [T`90`, P(scene, 3, 0.55)]]} lastColor={GRN} />
      <Chip x={620} y={760} start={P(scene, 3, 0.8)} end={l4} color={GRN} size={52}>90 good rolls</Chip>
      <Chip x={800} y={630} start={l4} color={VIO} soft size={52} end={INF}>one roll, one set of choices</Chip>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  return (
    <>
      <EqSplit x={160} y={210} size={110} parts={[[T`\dfrac{90}{216}`, P(scene, 0, 0.1)], [T`= \dfrac{5}{12}`, at(scene, 1, 0.1)]]} lastColor={OK} />
      <Chip x={1150} y={250} start={P(scene, 0, 0.6)} end={at(scene, 1)} color={VIO} soft size={56}>÷ 18 top and bottom</Chip>
      <Win from={at(scene, 1)}><ChoiceRow x={60} y={560} size={64} greenAt={end} gap={26} /></Win>
      <Confetti x={1000} y={520} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number, fr = 0) => P(scene, i, fr);
  const l1 = at(scene, 1), l3 = at(scene, 3), l5 = at(scene, 5);
  const bx = (x: number, label: string, s: number, color: string, extra?: { out?: number }) => (
    <Card x={x} y={170} w={540} h={120} start={s} color={color} />
  );
  return (
    <>
      {bx(80, 'all same', l(0, 0.1), VIO)}{bx(690, 'exactly two', l(0, 0.1), GRN)}{bx(1300, 'all different', l(0, 0.1), RED)}
      <Label x={350} y={195} start={l(0, 0.25)} size={56} color={VIO}>all three same</Label>
      <Label x={960} y={195} start={l(0, 0.5)} size={56} color={GRN}>exactly two</Label>
      <Label x={1570} y={195} start={l(0, 0.75)} size={56} color={RED}>all different</Label>
      <Chip x={1570} y={300} center start={l1} end={l5} color={RED} size={44}>don't want</Chip>
      <Chip x={350} y={300} center start={l1} end={l5} color={RED} size={44}>don't want</Chip>
      {/* box 1 */}
      <Eq x={350} y={385} center start={l(1, 0.3)} tex={T`111 \dots 666`} size={60} />
      <Chip x={350} y={465} center start={l(1, 0.85)} color={VIO} size={60}>6 rolls</Chip>
      {/* box 3: slots */}
      <Slot x={1300} y={380} w={170} label="red" val="6" start={l(2, 0.1)} valAt={l(2, 0.2)} color={RED} />
      <Slot x={1485} y={380} w={170} label="blue" val="5" start={l(2, 0.3)} valAt={l(2, 0.5)} color={BLU} />
      <Slot x={1670} y={380} w={170} label="green" val="4" start={l(2, 0.6)} valAt={l(2, 0.8)} color={DG} />
      <EqSplit x={1270} y={590} size={72} end={at(scene, 6)} parts={[[T`6 \times 5 \times 4 =`, l(3, 0.2)], [T`120`, l(3, 0.7)]]} lastColor={RED} />
      <EqSplit x={80} y={650} size={72} parts={[[T`6 + 120 =`, l(4, 0.2)], [T`126`, l(4, 0.75)]]} lastColor={RED} />
      <EqSplit x={80} y={735} size={72} parts={[[T`216 - 126 =`, l(5, 0.2)], [T`90`, l(5, 0.55)]]} lastColor={OK} />
      <Tick x={720} y={738} size={80} start={l(5, 0.8)} />
      <Win from={at(scene, 6)}>
        <Card x={1000} y={590} w={840} h={220} start={at(scene, 6)} color={GRN} />
        <Label x={1420} y={605} start={at(scene, 6, 0.1)} size={54} color={C.ink}>Pick this way when the</Label>
        <Label x={1420} y={670} start={at(scene, 6, 0.1)} size={54} color={C.ink}>unwanted groups</Label>
        <Label x={1420} y={735} start={at(scene, 6, 0.1)} size={54} color={GRN} weight={900}>are quick to count</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; frac: string; from: number; to: number; sub?: string }> = ({ letter, frac, from, to }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 80, top: 160, display: 'flex', alignItems: 'center', gap: 16, background: RED, borderRadius: 32, padding: '10px 34px', color: '#fff', fontSize: 60, fontWeight: 900 }}>{letter}: <Tex tex={frac} size={60} color="#fff" /></div>
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, fr = 0) => P(scene, i, fr);
  const a0 = at(scene, 0), b0 = at(scene, 2), d0 = at(scene, 4), e0 = at(scene, 6);
  return (
    <>
      {/* A */}
      <TrapHead letter="A" frac={T`\dfrac{5}{36}`} from={a0} to={b0} />
      <EqSplit x={80} y={350} size={84} parts={[[T`6 \times 5 =`, l(0, 0.55)], [T`30`, l(0, 0.8)]]} end={b0} lastColor={RED} />
      <EqSplit x={80} y={480} size={84} parts={[[T`\dfrac{30}{216}`, l(0, 0.9)]]} end={b0} />
      <EqSplit x={900} y={390} size={72} parts={[[T`6 \times 5 \times`, l(1, 0.1)], [<span key="s" style={{ display: 'inline-block', border: `6px dashed ${RED}`, borderRadius: 18, padding: '0 28px', color: RED }}>3</span>, l(1, 0.45)]]} end={b0} />
      <Label x={900} y={520} center={false} start={l(1, 0.45)} end={b0} size={52} color={RED}>forgot: which die differs?</Label>
      {/* B */}
      <TrapHead letter="B" frac={T`\dfrac{5}{18}`} from={b0} to={d0} />
      <EqSplit x={80} y={350} size={84} parts={[[T`\dfrac{60}{216}`, l(2, 0.5)]]} end={d0} />
      <Label x={460} y={420} center={false} start={l(2, 0.75)} end={d0} size={52} color={RED}>only 2 spots</Label>
      {[[1, 4, 4], [4, 1, 4], [4, 4, 1]].map((v, i) => (
        <At key={i} s={l(3, [0.2, 0.5, 0.8][i])} e={d0} x={1000} y={300 + i * 170}><Row3 v={v as [number, number, number]} size={130} ring={[0, 1, 2][i]} /></At>
      ))}
      <Chip x={1480} y={450} start={l(3, 0.85)} end={d0} color={GRN} size={52}>3 spots</Chip>
      {/* D */}
      <TrapHead letter="D" frac={T`\dfrac{4}{9}`} from={d0} to={e0} />
      <EqSplit x={80} y={350} size={84} parts={[[T`\dfrac{96}{216}`, l(4, 0.5)]]} end={e0} />
      <Label x={460} y={420} center={false} start={l(4, 0.75)} end={e0} size={52} color={RED}>at least two</Label>
      <EqSplit x={80} y={650} size={80} parts={[[T`90 + 6 =`, l(5, 0.1)], [T`96`, l(5, 0.4)]]} end={e0} />
      <At s={l(5, 0.2)} e={e0} x={1000} y={400}><Row3 v={[4, 4, 4]} size={140} paint={false} /></At>
      <Cross x={1000} y={400} w={500} h={140} start={l(5, 0.7)} end={e0} />
      <Label x={1000} y={580} center={false} start={l(5, 0.7)} end={e0} size={52} color={RED}>"exactly" keeps these out</Label>
      {/* E */}
      <TrapHead letter="E" frac={T`\dfrac{5}{9}`} from={e0} to={INF} />
      <EqSplit x={80} y={350} size={84} parts={[[T`\dfrac{120}{216}`, l(6, 0.35)]]} />
      <At s={l(6, 0.5)} x={1000} y={400}><Row3 v={[2, 5, 3]} size={140} /></At>
      <Label x={1000} y={580} center={false} start={l(6, 0.7)} size={52} color={RED}>all 3 different</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={54}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 420, top: 290, display: 'flex', gap: 28 }}>
      {[0, 1, 2, 3].map((i) => <At key={i} s={P(scene, 0, 0.3 + i * 0.1)} x={i * 300} y={0}><Die v={[3, 5, 2, 6][i]} size={200} rot={[-5, 4, -3, 5][i]} color={i === 3 ? PUR : COL[i]} /></At>)}
    </div>
    <At s={P(scene, 1, 0.05)} x={60} y={560}>
      <div style={{ width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
        Four fair six-sided dice are rolled. What is the probability that <Mark on={P(scene, 1, 0.45)}>exactly three</Mark> of the four numbers are the same?
      </div>
    </At>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={54}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 120, top: 280, display: 'flex', gap: 28 }}>
      {[0, 1, 2, 3].map((i) => <Die key={i} v={0} size={150} rot={[-5, 4, -3, 5][i]} />)}
    </div>
    <div style={{ position: 'absolute', left: 60, top: 520, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Four fair six-sided dice are rolled. What is the probability that exactly three of the four numbers are the same?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, fr = 0) => P(scene, i, fr);
  const end = lineEnd(scene, 5);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 170, display: 'flex', gap: 24 }}>
        {[0, 1, 2, 3].map((i) => <Die key={i} v={i === 3 ? 1 : 4} size={120} color={i === 3 ? PUR : COL[i]} rot={[-4, 3, -2, 4][i]} />)}
      </div>
      <Slot x={80} y={330} w={260} label="which die?" val="4" start={at(scene, 0)} valAt={l(0, 0.8)} />
      <Slot x={380} y={330} w={260} label="repeat" val="6" start={at(scene, 1)} valAt={l(1, 0.4)} color={GRN} />
      <Slot x={680} y={330} w={260} label="different" val="5" start={at(scene, 1)} valAt={l(1, 0.85)} color={RED} />
      <EqSplit x={80} y={560} size={76} parts={[[T`4 \times 6 \times 5 =`, l(2, 0.3)], [T`120`, l(2, 0.65)]]} lastColor={GRN} />
      <EqSplit x={80} y={690} size={68} parts={[[T`6 \times 6 \times 6 \times 6 =`, l(3, 0.25)], [T`1296`, l(3, 0.7)]]} />
      <EqSplit x={1100} y={150} size={90} parts={[[T`\dfrac{120}{1296}`, l(4, 0.1)]]} />
      <Chip x={1100} y={430} start={l(4, 0.55)} end={at(scene, 5)} color={VIO} soft size={52}>÷ 24 top and bottom</Chip>
      <EqSplit x={1100} y={470} size={90} parts={[[T`= \dfrac{5}{54}`, at(scene, 5, 0.1)]]} lastColor={OK} />
      <Confetti x={1700} y={460} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, fr = 0) => P(scene, i, fr);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={200} start={l(0, 0.1)} end={L2} size={72} weight={900} color={GRN}>One choice at a time</Label>
      <Chip x={960} y={340} center start={l(0, 0.6)} end={L2} color={VIO} soft size={64}>then multiply</Chip>
      <Card x={80} y={300} w={560} h={190} start={L2} end={L3 + 400} color={VIO} />
      <Card x={700} y={300} w={560} h={190} start={L2} end={L3 + 400} color={GRN} />
      <Card x={1320} y={300} w={520} h={190} start={L2} end={L3 + 400} color={RED} />
      <Label x={360} y={340} start={l(1, 0.2)} end={L3 + 400} size={56} color={VIO} weight={900}>which die</Label>
      <Label x={360} y={410} start={l(1, 0.2)} end={L3 + 400} size={56} color={VIO} weight={900}>is different</Label>
      <Label x={980} y={340} start={l(1, 0.5)} end={L3 + 400} size={56} color={GRN} weight={900}>which number</Label>
      <Label x={980} y={410} start={l(1, 0.5)} end={L3 + 400} size={56} color={GRN} weight={900}>repeats</Label>
      <Label x={1580} y={340} start={l(1, 0.78)} end={L3 + 400} size={50} color={RED} weight={900}>what the different</Label>
      <Label x={1580} y={410} start={l(1, 0.78)} end={L3 + 400} size={50} color={RED} weight={900}>die shows</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Hunt for twins!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-build': SolBuild,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three white dice showing 5, 2, 5 (a pair and one left out), hook "Spot the Twins". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot the', <span key="u" style={{ color: RED }}>Twins</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <Die v={5} size={200} rot={-6} />
      <Die v={2} size={200} rot={3} />
      <Die v={5} size={200} rot={6} />
    </div>
  </ThumbFrame>
);

export type { Scene };
