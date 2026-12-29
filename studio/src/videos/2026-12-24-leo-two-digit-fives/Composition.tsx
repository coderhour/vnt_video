import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leo-two-digit-fives';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G = '#0cc281'; // multiples of 5 (7)
const PU = '#7b61ff'; // multiples of 25 (49)
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const GREY = '#aeb5c4';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws when the phrase is not in the line). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    cur = -1;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- building blocks ----------
const vis = (f: number, start: number, end = INF) => ease(f, start, 10) * (1 - ease(f, end - 8, 8));

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; box?: string }> = ({ x, y, parts, size = 64, center = false, color = INK, end = INF, box }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7), ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={color} />
        </span>
      ))}
    </div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; box?: string }> = ({ x, y, tex, start, end = INF, size = 64, color = INK, center, box }) => (
  <EqSplit x={x} y={y} parts={[[tex, start]]} size={size} color={color} center={center} end={end} box={box} />
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, rot = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: 800, color, opacity: vis(f, start, end) }}>{children}</div>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dashed?: boolean; r?: number }> = ({ x, y, w, h, color, start, end = INF, dashed, r = 16 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o, transform: `scale(${1.12 - 0.12 * o})` }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end = INF, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{text}</div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the ruler 10..99 (to scale) ----------
const RX0 = 160, RP = 18.5, RBASE = 380;
const rx = (n: number) => RX0 + (n - 10) * RP;
const Ruler: React.FC<{ step: number; start: number; dimAt: number; hi?: { n: number; color: string; start: number }[]; ends?: boolean }> = ({ step, start, dimAt, hi = [], ends }) => {
  const f = useCurrentFrame();
  const sh = vis(f, start);
  if (sh <= 0.01) return null;
  const dim = ease(f, dimAt, 14);
  const ns = Array.from({ length: 90 }, (_, i) => 10 + i);
  return (
    <>
      <div style={{ position: 'absolute', left: RX0 - 10, top: RBASE, width: 90 * RP + 20 + (ends ? 30 : 0), height: 6, borderRadius: 3, background: '#c9cfdd', opacity: sh }} />
      {ns.map((n) => {
        const m = n % step === 0;
        const h = hi.find((q) => q.n === n);
        const hv = h ? ease(f, h.start, 10) : 0;
        const th = (m ? 34 + 36 * dim : 34) + 50 * hv;
        const col = hv > 0.02 ? h!.color : m && dim > 0.02 ? G : GREY;
        return <div key={n} style={{ position: 'absolute', left: rx(n) - 4, top: RBASE - th, width: 8, height: th, borderRadius: 4, background: col, opacity: sh * (m || hv > 0 ? 1 : 1 - 0.65 * dim) }} />;
      })}
    </>
  );
};
const RLab: React.FC<{ n: number; start: number; end?: number; color?: string }> = ({ n, start, end, color = INK }) => (
  <Label x={rx(n)} y={RBASE + 16} start={start} end={end} color={color} size={48}>{n}</Label>
);

// ---------- the 1..99 bar ----------
const BX = 160, BW = 1600, BH = 90;
const bx = (n: number) => BX + ((n - 1) * BW) / 99;
const Bar: React.FC<{ y: number; start: number; end?: number; cutAt?: number }> = ({ y, start, end = INF, cutAt = INF }) => {
  const f = useCurrentFrame();
  const sh = vis(f, start, end);
  if (sh <= 0.01) return null;
  const c = ease(f, cutAt, 24);
  const split = bx(10);
  return (
    <>
      <div style={{ position: 'absolute', left: BX, top: y, width: split - BX - 5 * c, height: BH, borderRadius: '24px 0 0 24px', background: c > 0.02 ? GREY : '#d9dff0', opacity: sh }} />
      <div style={{ position: 'absolute', left: split + 5 * c, top: y, width: BX + BW - split - 5 * c, height: BH, borderRadius: '0 24px 24px 0', background: c > 0.02 ? G : '#d9dff0', opacity: sh }} />
    </>
  );
};

// ---------- layer rows ----------
const LRow: React.FC<{ y: number; color: string; label: string; value?: string; tLabel: number; tValue?: number; end?: number; dim?: boolean }> = ({ y, color, label, value, tLabel, tValue = INF, end = INF, dim }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={160} y={y} start={tLabel} end={end} color={color} size={48} soft={dim}>{label}</Chip>
      {value && f >= tValue && <Label x={720} y={y - 8} start={tValue} end={end} center={false} size={80} color={color}>{value}</Label>}
    </>
  );
};

// ---------- question card ----------
const QCARD_CH = ['17', '18', '19', '21', '22'];
const STRIP = T`10 \times 11 \times 12 \times \cdots \times 99`;
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: { largest: number; pow: number; prod: number } }> = ({ x, y, w, size, marks }) => {
  const M = (on: number | undefined, node: React.ReactNode) => (on === undefined ? <>{node}</> : <Mark on={on}>{node}</Mark>);
  const tx = (s: string) => <Tex tex={s} size={size * 1.1} />;
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.5, padding: '14px 30px 22px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 800, marginBottom: 6 }}>AMC 8-style</div>
      <div>
        Leo multiplies all the two-digit numbers, from 10 to 99. What is the {M(marks?.largest, 'largest')} whole number {tx('k')} such that {M(marks?.pow, tx('5^k'))} divides {M(marks?.prod, "Leo's product")}?
      </div>
    </Card>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulseAt?: (i: number) => number }> = ({ x, y, size, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {QCARD_CH.map((c, i) => {
        const fu = fadeUp(f, i * 2, 10);
        const s = pulseAt ? 1 + 0.2 * Math.max(0, 1 - Math.abs(f - pulseAt(i) - 8) / 10) : 1;
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.8), fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tHow = wf(scene, 0, 'how many');
  const tHid = wf(scene, 0, 'hiding');
  const G5: [number, number, number][] = [[330, 430, -8], [700, 470, 6], [1060, 425, -5], [1420, 470, 8]];
  return (
    <>
      <Tx x={960} y={230} center tex={STRIP} start={-8} size={104} />
      {G5.map(([x, y, r], k) => (
        <Chip key={k} x={x} y={y} start={tHid + k * 6} color={PU} soft size={56} rot={r}>5?</Chip>
      ))}
      <Label x={960} y={650} start={tHow} size={72}>How many 5s are hiding inside?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const prod = wf(scene, 1, 'ten');
  return (
    <>
      <QCard x={60} y={140} w={1800} size={50} marks={{ largest: wf(scene, 2, 'largest'), pow: wf(scene, 2, 'five to the k'), prod: wf(scene, 2, "leo's product") }} />
      <Tx x={960} y={500} center tex={STRIP} start={0} size={80} />
      <Ring x={450} y={490} w={1020} h={120} color={G} start={prod} end={wf(scene, 2, 'what')} r={24} />
      <ChoiceRow x={60} y={680} size={64} pulseAt={(i) => [wf(scene, 3, 'seventeen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'nineteen'), wf(scene, 3, 'twenty one'), wf(scene, 3, 'twenty two')][i]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={138} w={1800} size={48} />
    <Tx x={1010} y={443} tex={STRIP} start={0} size={64} />
    <ChoiceRow x={60} y={440} size={52} />
    <Tx x={80} y={575} tex={T`5^k = \underbrace{5 \times 5 \times \cdots \times 5}_{k\ \text{fives}}`} start={wf(scene, 0, 'five to the k')} size={76} />
    <Chip x={1010} y={620} start={wf(scene, 1, 'how many')} color={G} size={50}>k = how many 5s inside</Chip>
  </>
);

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={138} w={1220} size={48} />
    <ChoiceRow x={60} y={560} size={52} />
    <Tx x={60} y={690} tex={STRIP} start={0} size={72} />
    <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
  </>
);

// ---------- sol1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const tMult = wf(scene, 0, 'multiples of five');
  const [t10, t95] = [wf(scene, 1, 'ten'), wf(scene, 1, 'ninety five')];
  const [tF2, tF19] = [wf(scene, 1, 'five times two'), wf(scene, 1, 'five times nineteen')];
  const tA = wf(scene, 2, 'nineteen minus two');
  const tPlus = wf(scene, 2, 'plus one');
  const [t5a, t5b] = sq(scene, 3, 'five five', 'three times');
  const t75 = wf(scene, 3, 'seventy five');
  return (
    <>
      <Ruler step={5} start={-6} dimAt={tMult} hi={[{ n: 75, color: PU, start: t75 }]} />
      <Chip x={160} y={150} start={tMult} end={at(scene, 1, 0)} color={G} size={52}>only multiples of 5 matter</Chip>
      <RLab n={10} start={-6} end={t10} color={MUT} />
      <RLab n={99} start={-6} end={t95} color={MUT} />
      <RLab n={75} start={t75} color={PU} />
      <RLab n={10} start={t10} color={G} />
      <RLab n={95} start={t95} color={G} />
      <Ring x={rx(10) - 26} y={RBASE - 110} w={52} h={120} color={G} start={t10} r={14} />
      <Ring x={rx(95) - 26} y={RBASE - 110} w={52} h={120} color={G} start={t95} r={14} />
      <EqSplit x={160} y={478} parts={[[T`10`, t10], [T`= 5 \times 2`, tF2]]} size={64} end={at(scene, 2, 0)} />
      <EqSplit x={1000} y={478} parts={[[T`95`, t95], [T`= 5 \times 19`, tF19]]} size={64} end={at(scene, 2, 0)} />
      <EqSplit x={160} y={150} parts={[[T`19 - 2`, tA], [T`= 17`, wf(scene, 2, 'seventeen')]]} size={72} end={tPlus} />
      <EqSplit x={160} y={150} parts={[[T`19 - 2 + 1`, tPlus], [T`= \color{${G}}{18}`, wf(scene, 2, 'eighteen')]]} size={72} />
      <LRow y={605} color={G} label="multiples of 5" value="18" tLabel={tPlus} tValue={wf(scene, 2, 'eighteen')} />
      <EqSplit x={160} y={478} parts={[[T`75`, t75], [T`= 3 \;\times`, wf(scene, 3, 'three times')], [T`\color{${G}}{5}`, t5a], [T`\times\, \color{${PU}}{5}`, t5b]]} size={72} />
      <Ring x={rx(75) - 26} y={RBASE - 130} w={52} h={140} color={PU} start={t75} r={14} />
      <Chip x={1180} y={483} start={wf(scene, 3, 'two fives')} color={PU} size={52}>two 5s!</Chip>
    </>
  );
};

// ---------- sol1-second ----------
const Sol1b: SceneComponent = ({ scene }) => {
  const [t25, t50, t75] = [wf(scene, 1, 'twenty five'), wf(scene, 1, 'fifty'), wf(scene, 1, 'seventy five')];
  const t100 = wf(scene, 1, 'one hundred');
  const l3 = at(scene, 3, 0);
  const tAns = wf(scene, 4, 'twenty one');
  const [t18, tP3, tSo] = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'plus three'), wf(scene, 3, 'so k')];
  const f = useCurrentFrame();
  const tick100 = ease(f, t100, 10);
  return (
    <>
      <Ruler step={5} start={-6} dimAt={-99} hi={[{ n: 25, color: PU, start: t25 }, { n: 50, color: PU, start: t50 }, { n: 75, color: PU, start: -99 }]} ends />
      <RLab n={25} start={t25} color={PU} />
      <RLab n={50} start={t50} color={PU} />
      <RLab n={75} start={t75} color={PU} />
      {tick100 > 0.02 && <div style={{ position: 'absolute', left: rx(100) - 4, top: RBASE - 50, width: 8, height: 50, borderRadius: 4, background: GREY, opacity: tick100 * 0.6 }} />}
      <Label x={rx(100)} y={RBASE + 16} start={t100} color={MUT} size={48}>100</Label>
      <Chip x={1600} y={480} start={wf(scene, 1, 'three digits')} end={l3} color={RED} size={52} soft>3 digits</Chip>
      <LRow y={605} color={G} label="multiples of 5" value="18" tLabel={-99} tValue={-99} />
      <LRow y={710} color={PU} label="multiples of 25" value="3" tLabel={wf(scene, 0, 'multiples of twenty five')} tValue={wf(scene, 1, 'three extra')} />
      <EqSplit x={160} y={478} parts={[[T`5 \times 5 \times 5`, wf(scene, 2, 'five times five times five')], [T`= \color{${MUT}}{\cancel{125}}`, wf(scene, 2, 'one hundred twenty')]]} size={72} end={l3} />
      <Chip x={900} y={483} start={wf(scene, 2, 'too big')} end={l3} color={RED} size={52}>too big</Chip>
      <EqSplit x={160} y={478} parts={[[T`\color{${G}}{18}`, t18], [T`+\, \color{${PU}}{3}`, tP3], [T`=`, tSo], [T`\color{${OK}}{21}`, tAns]]} size={80} />
      <Confetti x={1560} y={520} start={tAns} seed={5} />
      <Badge x={1560} y={640} text="D" start={wf(scene, 4, 'choice d')} />
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- sol2 ----------
const BY = 300;
const Sol2: SceneComponent = ({ scene }) => {
  const [t1, t99] = [wf(scene, 0, 'one times'), wf(scene, 0, 'ninety nine')];
  const tCut = wf(scene, 0, 'splits');
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0);
  const t19 = wf(scene, 2, 'nineteen');
  const t22 = wf(scene, 3, 'twenty two');
  const t5 = wf(scene, 4, 'number five');
  const t21 = wf(scene, 5, 'twenty one');
  return (
    <>
      <Tx x={160} y={165} tex={T`1 \times 2 \times \cdots \times 99`} start={t1} end={l1} size={76} />
      <Tx x={160} y={165} tex={T`(1 \times \cdots \times 9) \times (10 \times \cdots \times 99)`} start={l1} size={62} />
      <Bar y={BY} start={t1} cutAt={tCut} />
      <Label x={bx(1)} y={BY + BH + 12} start={t1} end={l1} size={48}>1</Label>
      <Label x={bx(99) + BW / 99 - 12} y={BY + BH + 12} start={t99} size={48}>99</Label>
      <Label x={(bx(1) + bx(10)) / 2} y={BY + BH + 12} start={wf(scene, 1, 'one to nine')} size={48} color={MUT}>1–9</Label>
      <Label x={(bx(10) + bx(99)) / 2 + 120} y={BY + BH + 12} start={wf(scene, 1, "leo's product")} size={48} color={G}>10–99: Leo's product</Label>
      <Tx x={160} y={500} tex={T`\text{Leo's 5s} = (\text{5s to } 99) - (\text{5s to } 9)`} start={wf(scene, 1, 'so count')} end={l2} size={56} />
      <EqSplit x={160} y={510} parts={[[T`99 \div 5`, wf(scene, 2, 'ninety nine divided')], [T`= \color{${G}}{19}`, t19], [T`\text{ r } 4`, wf(scene, 2, 'remainder')]]} size={64} />
      <EqSplit x={160} y={605} parts={[[T`\color{${G}}{19} + \color{${PU}}{3}`, wf(scene, 3, 'three multiples')], [T`= 22`, t22]]} size={64} />
      <Chip x={bx(5) + 8} y={BY - 1} start={t5} color={INK} center size={56}>5</Chip>
      <EqSplit x={1000} y={510} parts={[[T`\text{5s to } 9`, wf(scene, 4, 'one to nine')], [T`= 1`, wf(scene, 4, 'take away one', 2)]]} size={64} />
      <EqSplit x={1000} y={605} parts={[[T`22 - 1`, wf(scene, 5, 'twenty two')], [T`= \color{${OK}}{21}`, t21]]} size={64} />
      <Confetti x={1500} y={640} start={t21} seed={13} />
      <Chime at={lineEnd(scene, 5)} />
      <Chip x={960} y={725} start={at(scene, 6, 0.1)} color={PU} center size={52}>Start isn't 1? Count from 1, cut the front</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; num: string; start: number; end?: number }> = ({ letter, num, start, end }) => (
  <Card x={60} y={150} w={560} start={start} end={end} color={RED} style={{ height: 150, padding: '16px 30px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 96, lineHeight: 1.1, fontWeight: 900, color: RED }}>{num}</div>
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [e0, e1, e2] = [at(scene, 1, 0), at(scene, 2, 0), at(scene, 4, 0)];
  const [t25, t50, t75] = [wf(scene, 0, 'twenty five'), wf(scene, 0, 'fifty'), wf(scene, 0, 'seventy five')];
  const tMiss = wf(scene, 0, 'misses');
  return (
    <>
      {/* B */}
      <TrapCard letter="B" num="18" start={at(scene, 0, 0.03)} end={e0} />
      <LRow y={370} color={G} label="multiples of 5" value="18" tLabel={at(scene, 0, 0.1)} tValue={wf(scene, 0, 'eighteen')} end={e0} />
      <LRow y={490} color={PU} label="multiples of 25" tLabel={tMiss} end={e0} dim />
      {[t25, t50, t75].map((t, k) => (
        <Chip key={k} x={760 + k * 190} y={490} start={t} end={e0} color={RED} size={52}>{['25', '50', '75'][k]}</Chip>
      ))}
      <Label x={1000} y={600} start={tMiss + 10} end={e0} size={52} color={RED}>not counted!</Label>
      {/* A */}
      <TrapCard letter="A" num="17" start={at(scene, 1, 0.03)} end={e1} />
      <Tx x={140} y={400} tex={T`19 - 2 = 17`} start={wf(scene, 1, 'forgot')} end={e1} size={84} box={RED} />
      <Label x={140} y={560} start={wf(scene, 1, 'plus one')} end={e1} center={false} size={56} color={RED}>forgot the + 1, so the 10 is lost</Label>
      {/* C */}
      <TrapCard letter="C" num="19" start={at(scene, 2, 0.03)} end={e2} />
      <Tx x={140} y={400} tex={T`5,\ 10,\ 15,\ \ldots,\ 95`} start={wf(scene, 2, 'multiples of five')} end={e2} size={84} box={RED} />
      <Chip x={140} y={560} start={wf(scene, 3, 'one digit')} end={e2} color={RED} size={52} soft>5 has one digit: not in the product</Chip>
      <Chip x={140} y={675} start={wf(scene, 3, 'extra fives')} end={e2} color={RED} size={52} soft>no extra 5s from 25, 50, 75</Chip>
      {/* E */}
      <TrapCard letter="E" num="22" start={at(scene, 4, 0.03)} />
      <Tx x={140} y={330} tex={T`19 + 3 = 22`} start={wf(scene, 4, 'twenty two')} size={84} box={RED} />
      <Bar y={500} start={at(scene, 4, 0.15)} cutAt={at(scene, 4, 0.15)} />
      <Ring x={BX - 12} y={488} w={bx(10) - BX + 14} h={BH + 24} color={RED} dashed start={wf(scene, 4, 'forgot')} r={20} />
      <Label x={bx(1)} y={612} start={wf(scene, 4, 'forgot')} center={false} size={52} color={RED}>1 to 9 never taken away</Label>
    </>
  );
};

// ---------- variant / try2 ----------
const STRIPV = T`10 \times 11 \times 12 \times \cdots \times 99`;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={180} w={1600} start={0} color={PU} style={{ textAlign: 'center', padding: '30px 30px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 800, marginBottom: 14 }}>Your turn</div>
      <div><Tex tex={STRIPV} size={92} /></div>
    </Card>
    <Label x={960} y={520} start={wf(scene, 1, 'seven')} size={84}>How many factors of <span style={{ color: PU, fontSize: 130 }}>7</span>?</Label>
    <Label x={960} y={710} start={wf(scene, 1, 'counting')} size={60} color={MUT}>(counting repeats)</Label>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={200} w={1200} start={0} color={PU} style={{ textAlign: 'center', padding: '36px 30px' }}>
      <Tex tex={STRIPV} size={66} />
      <div style={{ fontSize: 60, fontWeight: 800, marginTop: 20 }}>How many factors of <span style={{ color: PU, fontSize: 80 }}>7</span>?</div>
      <div style={{ fontSize: 52, fontWeight: 700, color: MUT }}>(counting repeats)</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const [t14, t98a] = [wf(scene, 0, 'fourteen'), wf(scene, 0, 'ninety eight')];
  const [t49, t98] = [wf(scene, 2, 'forty nine'), wf(scene, 2, 'ninety eight')];
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const t15 = wf(scene, 5, 'fifteen');
  return (
    <>
      <Ruler step={7} start={-6} dimAt={wf(scene, 0, 'seven')} hi={[{ n: 49, color: PU, start: t49 }, { n: 98, color: PU, start: t98 }]} />
      <RLab n={14} start={t14} color={G} />
      <RLab n={98} start={t98a} end={t98 + 8} color={G} />
      <RLab n={98} start={t98} color={PU} />
      <RLab n={49} start={t49} color={PU} />
      <EqSplit x={160} y={478} parts={[[T`14`, t14], [T`= 7 \times 2`, wf(scene, 0, 'seven times two')]]} size={64} end={at(scene, 1, 0)} />
      <EqSplit x={1000} y={478} parts={[[T`98`, t98a], [T`= 7 \times 14`, wf(scene, 0, 'seven times fourteen')]]} size={64} end={at(scene, 1, 0)} />
      <EqSplit x={160} y={150} parts={[[T`14 - 2 + 1`, wf(scene, 1, 'fourteen minus two')], [T`= \color{${G}}{13}`, wf(scene, 1, 'thirteen')]]} size={72} end={l2} />
      <LRow y={605} color={G} label="multiples of 7" value="13" tLabel={wf(scene, 1, 'thirteen')} tValue={wf(scene, 1, 'thirteen')} />
      <LRow y={710} color={PU} label="multiples of 49" value="2" tLabel={wf(scene, 2, 'multiples of forty nine')} tValue={wf(scene, 2, 'two extra')} />
      <EqSplit x={160} y={478} parts={[[T`7 \times 7 \times 7`, wf(scene, 3, 'seven times seven times seven')], [T`= \color{${MUT}}{\cancel{343}}`, wf(scene, 3, 'three hundred')]]} size={72} end={l4} />
      <Chip x={960} y={483} start={wf(scene, 3, 'too big')} end={l4} color={RED} size={52}>too big</Chip>
      <EqSplit x={160} y={478} parts={[[T`\color{${G}}{13} + \color{${PU}}{2}`, wf(scene, 4, 'thirteen plus two')], [T`=`, wf(scene, 4, 'is')], [T`\color{${OK}}{15}`, t15]]} size={80} />
      <Confetti x={1560} y={520} start={t15} seed={31} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const e = at(scene, 2, 0.05);
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Card x={160} y={150} w={1100} start={wf(scene, 0, 'layers')} end={e} color={G} style={{ fontSize: 56, fontWeight: 800 }}>
        Count the <span style={{ color: G }}>5s</span> in layers
      </Card>
      <Card x={160} y={310} w={1600} start={wf(scene, 0, 'multiples of five')} end={e} color={PU} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.45 }}>
        <div><span style={{ color: G }}>multiples of 5</span> → one 5 each</div>
        <div style={{ opacity: ease(useCurrentFrame(), wf(scene, 0, 'multiples of twenty five'), 10) }}><span style={{ color: PU }}>multiples of 25</span> → one more</div>
      </Card>
      <Bar y={600} start={l1} end={e} cutAt={wf(scene, 1, 'take away')} />
      <Label x={bx(1)} y={700} start={wf(scene, 1, 'count from one')} end={e} center={false} size={52} color={G}>count from 1…</Label>
      <Label x={bx(1) + 640} y={700} start={wf(scene, 1, 'take away')} end={e} center={false} size={52} color={MUT}>…then take away the front</Label>
      <SignOff start={e} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-second': Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: a giant product with a 5 peeking out ----------
export const Thumb: React.FC = () => {
  const tile = (x: number, y: number, w: number, t: string) => (
    <g key={x + '-' + y}>
      <rect x={x} y={y} width={w} height={130} rx={26} fill="#fff" stroke={G} strokeWidth={8} />
      <text x={x + w / 2} y={y + 94} fontSize={90} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">{t}</text>
    </g>
  );
  const x = (px: number, py: number) => <text key={px + '-' + py} x={px} y={py} fontSize={80} fontWeight={900} fill={MUT} textAnchor="middle" fontFamily="Nunito, sans-serif">×</text>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Leo's Giant", <span key="a" style={{ color: RED }}>Product</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {tile(10, 90, 180, '10')}{x(225, 190)}{tile(260, 90, 180, '11')}{x(475, 190)}{tile(510, 90, 180, '12')}
        {x(60, 400)}{tile(100, 300, 190, '…')}{x(330, 400)}{tile(370, 300, 190, '99')}
        <circle cx={430} cy={540} r={80} fill={PU} />
        <text x={430} y={575} fontSize={100} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">5</text>
        <text x={590} y={575} fontSize={90} fontWeight={900} fill={PU} textAnchor="middle" fontFamily="Nunito, sans-serif">×?</text>
      </svg>
    </ThumbFrame>
  );
};
