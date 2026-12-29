import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gcf-six-smallest-sum';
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

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Cue finder of a scene: frame where a phrase of line i is spoken; throws if the phrase is not there. */
const cues = (s: Scene) => (i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Just after the last spoken word of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

/** Confetti for one second only; put it FIRST in a scene, so it stays behind the working. */
const Burst: React.FC<{ x: number; y: number; start: number; seed: number }> = (p) => <Win from={p.start} to={p.start + 30}><Confetti {...p} /></Win>;

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question, choices ----------
/** Highlight sweep like lib Mark, but with a constant weight, so the card never re-wraps. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two positive integers have <Hi on={m1}>{`greatest common factor ${variant ? 10 : 6}`}</Hi> and <Hi on={m2}>{`least common multiple ${variant ? 360 : 180}`}</Hi>. What is the <Hi on={m3}>{'smallest possible sum'}</Hi> of the two numbers?
    </div>
  );
};
const CHOICES = ['36', '66', '78', '102', '186'];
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

/** A hidden number: a white "?" tile. */
const Hidden: React.FC<{ x: number; y: number; s?: number; color: string; start?: number; shrink?: number }> = ({ x, y, s = 150, color, start = -20, shrink = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.18, background: '#fff', border: `${s * 0.045}px solid ${color}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, transform: `scale(${pop(f, start) * (1 - 0.3 * ease(f, shrink, 24))})`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>?</div>
  );
};
/** "? + ?" */
const HiddenSum: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 150 }) => (
  <>
    <Hidden x={x} y={y} s={s} color={GRN} />
    <div style={{ position: 'absolute', left: x + s, top: y, width: s * 0.6, height: s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.55, fontWeight: 900 }}>+</div>
    <Hidden x={x + s * 1.6} y={y} s={s} color={VIO} />
  </>
);

/** A pair as one bar of two parts (px per unit = k): the shorter the bar, the smaller the sum. */
const PairBar: React.FC<{ x: number; y: number; a: number; b: number; k: number; h?: number; start: number; end?: number; labels?: boolean; ca?: string; cb?: string; ring?: number; onlyB?: boolean }> = ({ x, y, a, b, k, h = 70, start, end = INF, labels = false, ca = GRN, cb = VIO, ring = INF, onlyB = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const part = (v: number, c: string, faint: boolean) => (
    <div style={{ width: v * k, flexShrink: 0, boxSizing: 'border-box', background: faint ? '#e8eaf1' : c, color: faint ? C.ink : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{labels ? v : ''}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: (a + b) * k * p, height: h, overflow: 'hidden', borderRadius: 14, display: 'flex', opacity: 1 - ease(f, end - 7, 7), boxShadow: f >= ring ? `0 0 0 ${8 * ease(f, ring, 10)}px ${OK}` : 'none' }}>
      {part(a, ca, onlyB)}{part(b, cb, false)}
    </div>
  );
};

// ---------- intro ----------
const Envelope: React.FC<{ x: number; y: number; start: number; n: number }> = ({ x, y, start, n }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 340, transform: `scale(${pop(f, start)})`, textAlign: 'center' }}>
      <svg width={340} height={230} viewBox="0 0 340 230">
        <rect x={6} y={6} width={328} height={218} rx={22} fill="#fff" stroke={AMB} strokeWidth={10} />
        <path d="M12 18 L170 130 L328 18" fill="none" stroke={AMB} strokeWidth={10} strokeLinejoin="round" />
        <circle cx={170} cy={128} r={34} fill={RED} />
      </svg>
      <div style={{ fontSize: 56, fontWeight: 900 }}>clue {n}</div>
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  return (
    <>
      <Envelope x={100} y={300} start={-6} n={1} />
      <Envelope x={1480} y={300} start={c(0, 'clues')} n={2} />
      <Hidden x={560} y={260} s={330} color={GRN} start={c(0, 'two', 1)} shrink={c(0, 'small')} />
      <Label x={960} y={335} size={130} weight={900} start={c(0, 'numbers')}>+</Label>
      <Hidden x={1030} y={260} s={330} color={VIO} start={c(0, 'hidden')} shrink={c(0, 'small')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  const pulses = ['a', 'b', 'c', 'd', 'e'].map((w) => c(4, w));
  return (
    <>
      <QCard y={130} w={1800} sz={56} m1={c(1, 'greatest')} m2={c(2, 'least')} m3={c(3, 'smallest')} />
      <HiddenSum x={120} y={440} s={190} />
      <Label x={660} y={480} center={false} size={90} weight={900} start={c(3, 'smallest')}>= smallest</Label>
      <Chip x={1300} y={430} start={c(1, 'six')} color={GRN} size={64}>GCF 6</Chip>
      <Chip x={1300} y={545} start={c(2, 'one')} color={VIO} size={64}>LCM 180</Chip>
      <ChoiceRow x={120} y={690} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
/** Blank example bars, NOT to scale (left part, right part in px). verify.py checks they give nothing away. */
const BLANK = [[260, 640], [270, 1130], [230, 350]];
const Asked: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={312} size={48} />
      <HiddenSum x={1430} y={335} />
      <Chip x={60} y={430} start={c(0, 'biggest')} color={GRN} soft>GCF = biggest number that goes into both</Chip>
      <Chip x={60} y={528} start={c(1, 'smallest')} color={VIO} soft>LCM = smallest positive number both go into</Chip>
      {BLANK.map(([p, q], i) => (
        <PairBar key={i} x={60} y={626 + i * 68} a={p} b={q} k={1} h={52} start={c(2, ['several', 'pairs', 'fit'][i])} ring={i === 2 ? c(2, 'smallest') : INF} />
      ))}
      <Label x={670} y={757} center={false} size={52} weight={900} color={OK} start={c(2, 'smallest')}>smallest sum?</Label>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <QCard w={1240} sz={48} y={135} variant={variant} />
    <HiddenSum x={100} y={490} />
    <Chip x={600} y={475} start={-20} color={GRN} size={54}>GCF {variant ? 10 : 6}</Chip>
    <Chip x={600} y={575} start={-20} color={VIO} size={54}>LCM {variant ? 360 : 180}</Chip>
    {!variant && <ChoiceRow x={60} y={715} size={48} />}
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Dot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => <Label x={x} y={y} size={80} weight={900} start={start}>·</Label>;
const it = (t: string) => <Tex tex={t} size={76} color="#fff" />;

const SolSplit: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  const x0 = c(0, 'x'), y0 = c(0, 'y'), six = c(0, 'six'), clear = c(3, 'six');
  return (
    <>
      <Label x={80} y={155} center={false} size={52} start={six}>one number =</Label>
      <Label x={80} y={305} center={false} size={52} start={six}>other number =</Label>
      <Block x={500} y={135} color={GRN} start={six}>6</Block>
      <Block x={500} y={285} color={GRN} start={six}>6</Block>
      <Dot x={655} y={140} start={x0} />
      <Dot x={655} y={290} start={y0} />
      <Block x={680} y={135} color={VIO} start={x0}>{it('x')}</Block>
      <Block x={680} y={285} color={AMB} start={y0}>{it('y')}</Block>
      <Chip x={80} y={435} start={c(1, 'share')} color={VIO} soft size={52}><span><i>x</i> and <i>y</i> share no factor bigger than 1</span></Chip>
      <Win to={clear}>
        <Label x={850} y={155} center={false} size={56} color={RED} start={c(2, 'even')}>has a 2</Label>
        <Label x={850} y={305} center={false} size={56} color={RED} start={c(2, 'even')}>has a 2</Label>
        <EqSplit x={1200} y={140} size={84} parts={[[T`6 \times 2 = 12`, c(2, 'twelve')]]} color={RED} />
        <Label x={1200} y={250} center={false} size={52} start={c(2, 'into')}>goes into both numbers</Label>
        <Chip x={1200} y={330} start={c(2, 'bigger')} color={RED} size={52}>bigger than 6 ✗</Chip>
      </Win>
      <Label x={80} y={630} center={false} size={72} weight={900} start={c(3, 'least')}>LCM =</Label>
      <Block x={340} y={620} color={GRN} start={c(3, 'six')}>6</Block>
      <Block x={530} y={620} color={VIO} start={c(3, 'x')}>{it('x')}</Block>
      <Block x={720} y={620} color={AMB} start={c(3, 'y')}>{it('y')}</Block>
      <Dot x={500} y={625} start={c(4, 'times')} />
      <Dot x={690} y={625} start={c(4, 'times', 1)} />
      <EqSplit x={1080} y={570} size={84} parts={[[T`6 \cdot xy`, c(5, 'six')], [T`= 180`, c(5, 'one')]]} />
      <EqSplit x={1080} y={705} size={84} parts={[[T`xy = 180 \div 6`, c(5, 'x', 1)], [T`= 30`, c(5, 'thirty')]]} lastColor={OK} />
    </>
  );
};

const SPLITS: [number, number][] = [[1, 30], [2, 15], [3, 10], [5, 6]];
const SolSums: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cues(scene);
  const said = [c(1, 'one'), c(1, 'two'), c(1, 'three'), c(1, 'five')];
  const summed = [c(3, 'thirty one'), c(3, 'seventeen'), c(3, 'thirteen'), c(3, 'eleven')];
  const best = c(3, 'smallest');
  const R = (k: number) => 235 + k * 92;
  return (
    <>
      <Burst x={1620} y={500} start={lineEnd(scene, 5)} seed={3} />
      <EqSplit x={80} y={125} size={72} parts={[[T`6x + 6y`, c(0, 'six')], [T`= 6\,(x + y)`, c(0, 'six', 2)]]} />
      <Chip x={870} y={128} start={c(0, 'want')} color={GRN} size={52}><span>make <i>x</i> + <i>y</i> small</span></Chip>
      {SPLITS.map(([p, q], k) => (
        <div key={k}>
          <Chip x={80} y={R(k)} start={said[k]} color={VIO} soft size={48}>{p} and {q}</Chip>
          <PairBar x={390} y={R(k) + 8} a={p} b={q} k={26} h={62} start={summed[k]} ca={VIO} cb={AMB} ring={k === 3 ? best : INF} />
          <Label x={390 + (p + q) * 26 + 24} y={R(k) + 4} center={false} size={56} weight={900} color={k === 3 && f >= best ? OK : C.ink} start={summed[k]}>{p + q}</Label>
        </div>
      ))}
      <Label x={800} y={R(3) + 6} center={false} size={52} weight={900} color={OK} start={best}>smallest!</Label>
      <EqSplit x={1370} y={250} size={64} parts={[[T`30 = 2`, c(2, 'thirty')], [T`\times\, 3`, c(2, 'three')], [T`\times\, 5`, c(2, 'five')]]} />
      <Label x={1370} y={345} center={false} size={50} color={C.ink} start={c(2, 'each')}>each just once</Label>
      <EqSplit x={80} y={615} size={72} parts={[[T`6 \times 5 = 30`, c(4, 'thirty')]]} />
      <EqSplit x={560} y={615} size={72} parts={[[T`6 \times 6 = 36`, c(4, 'thirty six')]]} />
      <EqSplit x={1080} y={600} size={96} parts={[[T`30 + 36 =`, c(4, 'together')], [T`66`, c(5, 'sixty six')]]} lastColor={OK} />
      <ChoiceRow x={80} y={735} size={48} greenAt={c(5, 'choice')} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const AREA = 324 * 36;
const RECTS = [[80, 324], [835, 216], [1410, 117]]; // x, width; the height keeps the area fixed, the line below is the true perimeter
const NX = (v: number) => 160 + (v - 6) * 44;
const Gap: React.FC<{ a: number; start: number; end?: number; color: string }> = ({ a, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = NX(a), x2 = NX(a + 6);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
        <path d={`M${x1} 562 Q${(x1 + x2) / 2} 490 ${x2} 562`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={(x1 + x2) / 2} y={458} size={52} weight={900} color={color} start={start} end={end}>6 apart</Label>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cues(scene);
  const l4 = c(4, 'equal'), l5 = c(5, 'multiples');
  const shown = [c(3, 'rectangles'), c(3, 'fixed'), c(3, 'closer')];
  const hit = [c(6, 'thirty'), c(6, 'thirty six')];
  return (
    <>
      <EqSplit x={80} y={125} size={76} parts={[[T`6x \cdot 6y`, c(0, 'six')], [T`= 6 \cdot 6xy`, c(0, 'six', 2)]]} />
      <Chip x={900} y={132} start={c(0, 'six', 3)} color={VIO} soft size={52}><span>6<i>xy</i> is the LCM</span></Chip>
      <EqSplit x={80} y={235} size={76} parts={[[W('product ='), c(1, 'multiply')], [T`6 \times 180`, c(1, 'six')], [T`= 1080`, c(1, 'one', 1)]]} />
      <Chip x={80} y={350} start={c(2, 'fixed')} color={GRN} size={54}>same product: closest pair, smallest sum</Chip>
      <Win to={l4}>
        {RECTS.map(([x, w], i) => {
          const h = AREA / w, trip = 2 * (w + h), o = ease(f, shown[i], 10);
          return (
            <div key={i} style={{ opacity: o }}>
              <div style={{ position: 'absolute', left: x, top: 690 - h, width: w, height: h, boxSizing: 'border-box', background: C.violetSoft, border: `7px solid ${VIO}` }} />
              <div style={{ position: 'absolute', left: x, top: 720, width: trip * ease(f, shown[i] + 6, 18), height: 12, borderRadius: 6, background: VIO }} />
            </div>
          );
        })}
        <Label x={80} y={742} center={false} size={50} start={shown[0]}>trip around</Label>
        <Label x={835} y={742} center={false} size={50} start={shown[1]}>shorter</Label>
        <Label x={1410} y={742} center={false} size={50} color={OK} weight={900} start={c(3, 'shorter')}>shortest</Label>
      </Win>
      <Win from={l4} to={l5}>
        <Block x={80} y={520} w={170} h={170} color={GRN} start={l4}><Tex tex="n" size={96} color="#fff" /></Block>
        <Block x={280} y={520} w={170} h={170} color={GRN} start={l4}><Tex tex="n" size={96} color="#fff" /></Block>
        <EqSplit x={540} y={510} size={76} parts={[[T`\mathrm{GCF} = n`, c(4, 'have')]]} />
        <EqSplit x={540} y={620} size={76} parts={[[T`\mathrm{LCM} = n`, c(4, 'have')]]} />
        <Chip x={1040} y={560} start={c(4, 'same')} color={RED} size={58}>but 6 is not 180 ✗</Chip>
      </Win>
      <Win from={l5}>
        <div style={{ position: 'absolute', left: 80, top: 576, width: 1760, height: 8, borderRadius: 4, background: '#c9cedb' }} />
        {[6, 12, 18, 24, 30, 36, 42].map((v) => {
          const on = (v === 30 && f >= hit[0]) || (v === 36 && f >= hit[1]);
          const r = on ? 20 : 13;
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: NX(v) - r, top: 580 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: on ? OK : C.muted }} />
              <Label x={NX(v)} y={604} size={52} weight={on ? 900 : 700} color={on ? OK : C.ink} start={l5}>{v}</Label>
            </div>
          );
        })}
        <Gap a={12} start={c(5, 'six', 1)} end={c(6, 'exactly')} color={VIO} />
        <Gap a={30} start={c(6, 'exactly')} color={OK} />
        <EqSplit x={80} y={705} size={72} parts={[[T`30 \times 36`, hit[0]], [T`= 1080`, c(6, 'one')]]} />
        <Chip x={690} y={708} start={c(7, 'six')} color={GRN} size={52}>GCF 6 ✓</Chip>
        <Chip x={970} y={708} start={c(7, 'both')} color={VIO} size={52}>LCM 180 ✓</Chip>
        <EqSplit x={1340} y={700} size={76} parts={[[T`30 + 36`, c(7, 'sum')], [T`= 66`, c(7, 'sixty six')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TY = (k: number) => 120 + k * 181;
/** One wrong choice per row, each with its pair as a bar on ONE scale (8 px per unit), so the rows are sorted by sum. */
const TrapRow: React.FC<{ k: number; letter: string; value: string; pair: [number, number]; from: number; valueAt: number; barAt: number; strikeAt: number; onlyB?: boolean; ring?: number; children: React.ReactNode }> = ({ k, letter, value, pair, from, valueAt, barAt, strikeAt, onlyB, ring, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const y = TY(k);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) }}>
      <div style={{ position: 'absolute', left: 50, top: y, width: 1820, height: 172, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26 }} />
      <Label x={82} y={y + 42} center={false} size={68} weight={900} color={RED} start={from}>{letter}</Label>
      <Label x={148} y={y + 42} center={false} size={68} weight={900} color={RED} start={valueAt}>{value}</Label>
      <Strike x={142} y={y + 80} w={value.length * 40 + 14} start={strikeAt} />
      <PairBar x={330} y={y + 92} a={pair[0]} b={pair[1]} k={8} h={64} labels start={barAt} onlyB={onlyB} ring={ring} />
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  const E = (k: number) => ({ x: 330, y: TY(k) + 6, size: 58 });
  return (
    <>
      <TrapRow k={0} letter="A" value="36" pair={[30, 36]} onlyB from={c(0, 'choice')} valueAt={c(0, 'thirty six')} barAt={c(0, 'gave')} strikeAt={c(0, 'not')} ring={c(4, 'smallest')}>
        <Label x={330} y={TY(0) + 14} center={false} size={52} start={c(0, 'only')}>only the bigger number</Label>
        <Label x={1000} y={TY(0) + 14} center={false} size={52} color={RED} start={c(0, 'not')}>not the sum</Label>
        <Label x={890} y={TY(0) + 92} center={false} size={52} weight={900} color={OK} start={c(4, 'smallest')}>30 + 36 = 66, the smallest</Label>
      </TrapRow>
      <TrapRow k={1} letter="C" value="78" pair={[18, 60]} from={c(1, 'choice')} valueAt={c(1, 'seventy eight')} barAt={c(1, 'eighteen')} strikeAt={c(1, 'beat')}>
        <Label x={990} y={TY(1) + 14} center={false} size={52} start={c(1, 'three')}>from 3 and 10</Label>
        <EqSplit {...E(1)} parts={[[T`18`, c(1, 'eighteen')], [T`+\ 60 = 78`, c(1, 'sixty')]]} />
        <Label x={1420} y={TY(1) + 14} center={false} size={52} color={RED} start={c(1, 'beat')}>5 and 6 win</Label>
      </TrapRow>
      <TrapRow k={2} letter="D" value="102" pair={[12, 90]} from={c(2, 'choice')} valueAt={c(2, 'one')} barAt={c(2, 'twelve')} strikeAt={c(2, 'farther')}>
        <Label x={990} y={TY(2) + 14} center={false} size={52} start={c(2, 'two', 1)}>from 2 and 15</Label>
        <EqSplit {...E(2)} parts={[[T`12`, c(2, 'twelve')], [T`+\ 90 = 102`, c(2, 'ninety')]]} />
        <Label x={1420} y={TY(2) + 14} center={false} size={52} color={RED} start={c(2, 'farther')}>farther apart</Label>
      </TrapRow>
      <TrapRow k={3} letter="E" value="186" pair={[6, 180]} from={c(3, 'choice')} valueAt={c(3, 'one')} barAt={c(4, 'pair')} strikeAt={c(4, 'biggest')}>
        <Label x={990} y={TY(3) + 14} center={false} size={52} start={c(3, 'adds')}>adds the clues</Label>
        <EqSplit {...E(3)} parts={[[T`6`, c(3, 'six', 1)], [T`+\ 180 = 186`, c(3, 'one', 1)]]} />
        <Label x={1420} y={TY(3) + 14} center={false} size={52} weight={900} color={RED} start={c(4, 'biggest')}>biggest sum</Label>
      </TrapRow>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  return (
    <>
      <QCard y={150} w={1800} sz={60} variant m1={c(0, 'greatest')} m2={c(0, 'least')} m3={c(1, 'smallest')} />
      <HiddenSum x={200} y={500} s={210} />
      <Chip x={900} y={495} start={c(0, 'ten')} color={GRN} size={64}>GCF 10</Chip>
      <Chip x={900} y={615} start={c(0, 'three')} color={VIO} size={64}>LCM 360</Chip>
      <Chip x={1300} y={550} start={c(1, 'watch')} color={RED} soft size={56} rot={-3}>sneaky split!</Chip>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = cues(scene);
  const win = c(2, 'smaller');
  const bad: [string, number, string, number][] = [
    ['6 and 6', c(1, 'six'), 'share a 6', c(1, 'share')],
    ['3 and 12', c(1, 'three'), 'share a 3', c(1, 'share', 1)],
    ['2 and 18', c(1, 'two'), 'share a 2', c(1, 'share', 2)],
  ];
  return (
    <>
      <Burst x={1750} y={130} start={lineEnd(scene, 4)} seed={7} />
      <EqSplit x={80} y={125} size={76} parts={[[T`360 \div 10`, c(0, 'three')], [T`= 36`, c(0, 'thirty six')]]} />
      <EqSplit x={1000} y={125} size={76} parts={[[T`xy = 36`, c(0, 'x')]]} color={VIO} />
      {bad.map(([t, s, why, w], k) => (
        <div key={t}>
          <Chip x={80} y={245 + k * 105} start={s} color={f >= w ? RED : VIO} soft size={52}>{t}</Chip>
          <Strike x={90} y={286 + k * 105} w={k ? 262 : 232} start={w} />
          <Label x={400} y={256 + k * 105} center={false} size={52} color={RED} start={w}>{why} ✗</Label>
        </div>
      ))}
      <Chip x={1000} y={245} start={c(2, 'four')} color={f >= win ? OK : VIO} soft size={52}>4 and 9</Chip>
      <PairBar x={1000} y={345} a={4} b={9} k={20} h={44} ca={VIO} cb={AMB} start={c(2, 'nine')} />
      <EqSplit x={1290} y={245} size={66} parts={[[T`4 + 9`, win], [T`= 13`, c(2, 'thirteen')]]} lastColor={OK} />
      <Chip x={1000} y={415} start={c(2, 'one')} color={VIO} soft size={52}>1 and 36</Chip>
      <PairBar x={1000} y={515} a={1} b={36} k={20} h={44} ca={VIO} cb={AMB} start={c(2, 'thirty six')} />
      <EqSplit x={80} y={605} size={72} parts={[[T`10 \times 4 = 40`, c(3, 'forty')]]} />
      <EqSplit x={660} y={605} size={72} parts={[[T`10 \times 9 = 90`, c(3, 'ninety')]]} />
      <PairBar x={80} y={735} a={40} b={90} k={6} h={80} labels start={c(3, 'ninety')} />
      <EqSplit x={1000} y={710} size={104} parts={[[T`40 + 90 =`, c(3, 'sum')], [T`130`, c(4, 'one')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = cues(scene);
  const g = c(0, 'greatest'), p = c(0, 'partner');
  return (
    <>
      {[0, 1].map((k) => (
        <div key={k}>
          <Label x={260} y={180 + k * 170} center={false} size={64} start={c(0, 'number')}>{k ? 'other number' : 'one number'} =</Label>
          <Block x={800} y={165 + k * 170} w={260} color={GRN} start={g}>GCF</Block>
          <Dot x={1095} y={170 + k * 170} start={c(0, 'times')} />
          <Block x={1130} y={165 + k * 170} w={340} color={k ? AMB : VIO} start={p}>partner</Block>
        </div>
      ))}
      <Chip x={960} y={540} center start={c(1, 'closest')} color={GRN} size={60}>closest partners</Chip>
      <Chip x={960} y={670} center start={c(1, 'share')} color={VIO} soft size={60}>that share no factor bigger than 1</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-split': SolSplit,
  'sol1-sums': SolSums,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} variant />,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two hidden numbers and the two clues. No pairs, no sums.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Low', 'Can It', <span key="g" style={{ color: RED }}>Go?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <HiddenSum x={5} y={30} s={250} />
      <div style={{ position: 'absolute', left: 20, top: 370, background: GRN, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 64, fontWeight: 900 }}>GCF 6</div>
      <div style={{ position: 'absolute', left: 300, top: 370, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 64, fontWeight: 900 }}>LCM 180</div>
    </div>
  </ThumbFrame>
);
