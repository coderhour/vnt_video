import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-ones-twos-by-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // digit 1
const VIO = C.violet; // digit 2
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (tokens as in words.json, hyphens kept) in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ').filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a word to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const k = ws.findIndex((w) => w[0] === after);
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + 1;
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const Wc: React.FC<{ c?: string; children: React.ReactNode }> = ({ c, children }) => <span style={{ color: c }}>{children}</span>;
const D1 = <span style={{ color: GRN }}>1</span>;
const D2 = <span style={{ color: VIO }}>2</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Give a part that starts or ends with an operator the binary-operator spacing (an empty group on that side). */
const sp = (t: string) => (/^\s*(\\times|\\div|\\approx|\+|=)/.test(t) ? '{}' : '') + t + (/(\\times|\\div|\+|=)\s*$/.test(t) ? '{}' : '');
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
          {typeof t === 'string' ? <Tex tex={sp(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "?" box that becomes the green answer at `reveal`. */
const QBox: React.FC<{ reveal: number; value: string; start?: number }> = ({ reveal, value, start = 0 }) => {
  const f = useCurrentFrame();
  const shown = f >= reveal;
  const bump = shown ? 1 + 0.3 * Math.max(0, 1 - (f - reveal) / 18) : 1;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 150, height: 108, padding: '0 22px', boxSizing: 'border-box', borderRadius: 24, fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap',
      background: shown ? OK : '#fff', color: shown ? '#fff' : VIO, border: `6px solid ${shown ? OK : VIO}`, transform: `scale(${bump})`, opacity: ease(f, start, 8), boxShadow: shown ? '0 10px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {shown ? value : '?'}
    </span>
  );
};

const Lock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={64} height={76} viewBox="0 0 64 76" style={{ position: 'absolute', left: x - 32, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '50% 50%' }}>
      <path d="M16 34 V24 a16 16 0 0 1 32 0 V34" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={6} y={32} width={52} height={38} rx={9} fill={AMB} />
      <circle cx={32} cy={50} r={6} fill="#fff" />
    </svg>
  );
};

// ---------- the digit strip ----------
type TV = '1' | '2' | '?' | '_';
type TS = { v: TV; ghost?: boolean; flip?: number };
type Box = { a: number; b: number; from: number; to?: number; color: string };
const geo = (cx: number, ts: number, n: number) => {
  const gap = Math.round(ts * 0.12);
  const W = n * ts + (n - 1) * gap;
  const left = cx - W / 2;
  return { gap, W, left, x: (i: number) => left + i * (ts + gap) };
};
const Strip: React.FC<{ n?: number; cx: number; y: number; ts: number; start?: number; end?: number; get: (i: number, f: number) => TS; boxes?: Box[] }> = ({
  n = 8, cx, y, ts, start = 0, end = INF, get, boxes = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = geo(cx, ts, n);
  const font = Math.max(48, Math.round(ts * 0.74));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {boxes.map((b, k) => f >= b.from && (
        <div key={k} style={{ position: 'absolute', left: g.x(b.a) - 12, top: y - 12, width: g.x(b.b) + ts - g.x(b.a) + 24, height: ts + 24, boxSizing: 'border-box', border: `6px solid ${b.color}`, borderRadius: 24, background: 'rgba(245,159,10,0.10)', opacity: ease(f, b.from, 8) * (1 - ease(f, (b.to ?? INF) - 8, 8)) }} />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const t = get(i, f);
        const flipS = t.flip !== undefined && f >= t.flip ? 1 + 0.22 * Math.max(0, 1 - (f - t.flip) / 14) : 1;
        const bg = t.ghost ? (t.v === '1' ? 'rgba(123, 97, 255, 0.16)' : 'rgba(12, 194, 129, 0.16)') : t.v === '1' ? GRN : t.v === '2' ? VIO : t.v === '?' ? NEU : 'transparent';
        const bd = t.ghost ? `5px dashed ${t.v === '1' ? VIO : GRN}` : t.v === '_' ? '5px dashed #b4bbd0' : t.v === '?' ? '5px solid #cfd4e2' : `5px solid ${bg}`;
        return (
          <div key={i} style={{ position: 'absolute', left: g.x(i), top: y, width: ts, height: ts, boxSizing: 'border-box', borderRadius: Math.round(ts * 0.18), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900,
            background: bg, opacity: t.ghost ? 0.45 : 1, color: t.ghost ? (t.v === '1' ? GRN : VIO) : t.v === '?' ? C.ink : '#fff', border: bd, transform: `scale(${flipS})` }}>
            {t.v === '_' ? '' : t.v}
          </div>
        );
      })}
    </div>
  );
};
const Q: (i: number, f: number) => TS = () => ({ v: '?' });
/** Deterministic flicker between 1 and 2 (never settles on "1 2" at the end). */
const flk = (n: number) => (i: number, f: number): TS => {
  const h = (k: number) => (Math.imul(Math.floor(f / 9) * 7 + k * 13 + 3, 2654435761) >>> 17) & 1;
  let v: TV = h(i) ? '1' : '2';
  if (i === n - 1 && v === '2' && h(i - 1)) v = '1';
  return { v };
};

// ---------- question card and the five choices ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      An {mk(m1, 'eight-digit')} number uses {mk(m2, <>only the digits {D1} and {D2}</>)}. How many such numbers are {mk(m3, 'divisible by 12')}?
    </div>
  );
};
const CHOICES = ['20', '21', '22', '24', '32'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Strip cx={760} y={360} ts={120} get={flk(8)} />
      <div style={{ position: 'absolute', left: 1370, top: 352, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }}>÷ 12</div>
      <Chip x={760} y={240} center start={wf(scene, 0, 'yusuf')} color={VIO} soft size={56}>Yusuf's rule</Chip>
      <Chip x={600} y={590} center start={wf(scene, 0, 'ones')} color={GRN} size={64}>1</Chip>
      <Chip x={920} y={590} center start={wf(scene, 0, 'twos')} color={VIO} size={64}>2</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['twenty', 'twenty-one', 'twenty-two', 'twenty-four', 'thirty-two'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Strip cx={760 + 200 * k} y={360 - 235 * k} ts={120 - 44 * k} get={Q} />
      <QCard y={235} w={1800} sz={56} m1={wf(scene, 1, 'eight-digit')} m2={wf(scene, 1, 'only')} m3={wf(scene, 2, 'divisible')} />
      <ChoiceRow x={480} y={470} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [t1, t2, t3] = [wf(scene, 0, 'eight'), wf(scene, 0, 'one'), wf(scene, 0, 'two')];
  return (
    <>
      <Strip cx={960} y={125} ts={76} get={Q} />
      <QCard y={215} w={1800} sz={48} />
      <ChoiceRow x={480} y={405} size={48} />
      <Chip x={100} y={520} start={wf(scene, 0, 'each')} color={C.ink} soft size={52}>What we know</Chip>
      <EqSplit x={100} y={615} size={72} parts={[[<Wc key="a">8 places, each</Wc>, t1], [<Wc key="b" c={GRN}>1</Wc>, t2], [<Wc key="c">or</Wc>, wf(scene, 0, 'or')], [<Wc key="d" c={VIO}>2</Wc>, t3]]} />
      <EqSplit x={100} y={715} size={72} parts={[[<Wc key="a">12</Wc>, wf(scene, 0, 'twelve')], [<Wc key="b">goes in evenly</Wc>, wf(scene, 0, 'go')], [<Wc key="c" c={C.muted}>(no remainder)</Wc>, wf(scene, 0, 'nothing')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={420} size={48} />
    <Strip cx={640} y={540} ts={84} get={Q} />
    <div style={{ position: 'absolute', left: 1060, top: 530, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '2px 30px', fontSize: 72, fontWeight: 900 }}>÷ 12</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split twelve ----------
const Split: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Strip cx={960} y={125} ts={76} get={Q} />
      <Win from={0} to={L3 - 4}>
        <EqSplit x={960} y={240} center size={100} parts={[[T`12 =`, w(0, 'twelve')], [T`4`, w(0, 'four')], [T`\times`, w(0, 'times')], [T`3`, w(0, 'three')]]} />
        <Chip x={960} y={385} center soft start={w(0, 'share')} color={GRN} size={56}>4 and 3 share no factor</Chip>
        <Chip x={330} y={520} center start={w(1, 'twelve')} color={VIO} size={60}>÷ 12</Chip>
        <Label x={700} y={528} start={w(1, 'exactly')} size={52}>exactly when</Label>
        <Chip x={1030} y={520} center start={w(1, 'four')} color={GRN} size={60}>÷ 4</Chip>
        <Label x={1230} y={528} start={w(1, 'and')} size={56} color={AMB} weight={900}>AND</Label>
        <Chip x={1430} y={520} center start={w(1, 'three')} color={GRN} size={60}>÷ 3</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={250} center size={84} color={C.muted} parts={[[T`2`, w(2, 'two')], [T`\times`, w(2, 'times')], [T`6`, w(2, 'six')], [T`= 12`, w(2, 'twelve')]]} />
        <EqSplit x={960} y={400} center size={80} parts={[[T`18`, w(3, 'eighteen')], [T`\div 2`, w(3, 'two')], [<Wc key="a" c={OK}>✓</Wc>, w(3, 'two', 0, 10)]]} />
        <EqSplit x={960} y={510} center size={80} parts={[[T`18 \div 6`, w(3, 'six')], [<Wc key="a" c={OK}>✓</Wc>, w(3, 'six', 0, 10)]]} />
        <EqSplit x={960} y={620} center size={80} parts={[[T`18 \div 12`, w(3, 'twelve')], [<Wc key="a" c={RED}>✗</Wc>, w(3, 'twelve', 0, 10)]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the ending ----------
const EndCard: React.FC<{ cx: number; d: string; start: number; oddAt?: number; redAt?: number; okAt?: number }> = ({ cx, d, start, oddAt = INF, redAt = INF, okAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const bd = f >= okAt ? OK : f >= redAt ? RED : '#cfd4e2';
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 115, top: 330, width: 230, height: 140, boxSizing: 'border-box', background: '#fff', border: `6px solid ${bd}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 90, fontWeight: 900, whiteSpace: 'nowrap',
        opacity: ease(f, start, 8) * (1 - 0.65 * ease(f, oddAt, 14)), transform: `scale(${Math.min(1.05, pop(f, start))})` }}>
        {d.split('').map((c, i) => <span key={i} style={{ color: c === '1' ? GRN : VIO }}>{c}</span>)}
        {f >= okAt && <span style={{ color: OK, fontSize: 70, marginLeft: 6 }}>✓</span>}
      </div>
      <Chip x={cx} y={485} center start={oddAt} color={RED} size={50}>odd</Chip>
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const k = ease(f, L4, 24);
  const ts = 76 + 34 * k;
  const y = 125 + 175 * k;
  const g = geo(960, ts, 8);
  const one = w(3, 'one'), two = w(3, 'two');
  const frontMid = (g.x(0) + g.x(5) + ts) / 2;
  const endMid = (g.x(6) + g.x(7) + ts) / 2;
  return (
    <>
      <Strip cx={960} y={y} ts={ts} get={(i): TS => (i === 6 && f >= one ? { v: '1', flip: one } : i === 7 && f >= two ? { v: '2', flip: two } : { v: '?' })}
        boxes={[{ a: 6, b: 7, from: w(0, 'last'), to: L4, color: AMB }]} />
      <Chip x={330} y={150} center start={w(0, 'four')} end={L4} color={GRN} size={60}>÷ 4</Chip>
      <Label x={(g.x(6) + g.x(7) + 76) / 2} y={215} start={w(0, 'last')} end={L4} size={52} color={AMB} weight={900}>last 2 digits</Label>
      <Win from={0} to={L4}>
        <EndCard cx={400} d="11" start={w(1, 'eleven')} oddAt={w(2, 'odd')} />
        <EndCard cx={740} d="12" start={w(1, 'twelve')} okAt={w(2, 'only')} />
        <EndCard cx={1080} d="21" start={w(1, 'twenty-one')} oddAt={w(2, 'odd')} />
        <EndCard cx={1420} d="22" start={w(1, 'twenty-two')} redAt={w(2, 'twenty-two')} />
        <EqSplit x={960} y={590} center size={80} color={RED} parts={[[T`22 =`, w(2, 'twenty-two')], [T`4`, w(2, 'four')], [T`\times`, w(2, 'times')], [T`5`, w(2, 'five')], [T`+`, w(2, 'plus')], [T`2`, w(2, 'two')]]} />
        <Chip x={960} y={705} center soft start={w(2, 'two', 0, 6)} color={RED} size={56}>remainder 2</Chip>
      </Win>
      <Win from={L4 + 20} to={INF}>
        <Label x={frontMid} y={y - 100} start={w(3, 'six')} size={56} color={C.ink}>front: 6 free digits</Label>
        <div style={{ position: 'absolute', left: g.x(0), top: y - 28, width: g.x(5) + ts - g.x(0), height: 10, borderRadius: 5, background: GRN }} />
        <Lock x={endMid} y={y + ts + 24} start={w(3, 'two') + 6} />
      </Win>
    </>
  );
};

// ---------- solution 1: the digit sum ----------
const Three: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ts = 84;
  const g = geo(960, ts, 8);
  const fillAt = (i: number) => w(3, 'ones') + 2 * i;
  const flipAt = w(3, 'two');
  const endMid = (g.x(6) + g.x(7) + ts) / 2;
  return (
    <>
      <Strip cx={960} y={125} ts={ts} get={(i, f): TS => {
        if (i === 6) return { v: '1' };
        if (i === 7) return { v: '2' };
        if (f >= fillAt(i)) return i === 2 && f >= flipAt ? { v: '2', flip: flipAt } : { v: '1', flip: fillAt(i) };
        return { v: '?' };
      }} />
      <Chip x={330} y={150} center start={w(0, 'three')} color={GRN} size={60}>÷ 3</Chip>
      <EqSplit x={100} y={310} size={72} parts={[[<Wc key="a">÷ 3</Wc>, w(0, 'three', 0, 0, 1)], [<Wc key="b" c={C.muted}>when</Wc>, w(0, 'when')], [<Wc key="c" c={GRN}>digit sum ÷ 3</Wc>, w(0, 'digit')]]} />
      <EqSplit x={endMid} y={222} center size={80} parts={[[T`1 + 2 =`, w(1, 'one')], [T`3`, w(1, 'three')]]} lastColor={GRN} />
      <Chip x={100} y={395} start={w(1, 'adding')} color={GRN} soft size={52}>adding 3 keeps the test the same</Chip>
      <Bracket scene={scene} g={g} ts={ts} />
      <EqSplit x={100} y={495} size={72} parts={[[<Wc key="a">front sum =</Wc>, w(2, 'first')], [<Wc key="b" c={GRN}>multiple of 3</Wc>, w(2, 'multiple')]]} />
      <EqSplit x={100} y={580} size={72} parts={[[T`1+1+1+1+1+1 =`, w(3, 'ones')], [T`6`, w(3, 'six', 0, 0, 1)]]} lastColor={GRN} />
      <Label x={g.x(2) + ts / 2} y={236} start={w(3, 'adds')} size={56} color={VIO} weight={900}>+1</Label>
      <EqSplit x={100} y={662} size={72} parts={[[<Wc key="a">front sum =</Wc>, w(4, 'adds')], [T`6`, w(4, 'six')], [T`+`, w(4, 'plus')], [<Wc key="b" c={VIO}>(number of twos)</Wc>, w(4, 'number')]]} />
      <Chip x={100} y={752} start={w(5, 'zero')} color={GRN} size={56}>0 twos</Chip>
      <Chip x={410} y={752} start={w(5, 'three', 0, 0, 1)} color={GRN} size={56}>3 twos</Chip>
      <Chip x={720} y={752} start={w(5, 'six')} color={GRN} size={56}>6 twos</Chip>
    </>
  );
};
const Bracket: React.FC<{ scene: Scene; g: ReturnType<typeof geo>; ts: number }> = ({ scene, g, ts }) => {
  const f = useCurrentFrame();
  const s = wf(scene, 2, 'first');
  if (f < s) return null;
  return <div style={{ position: 'absolute', left: g.x(0), top: 125 + ts + 10, width: (g.x(5) + ts - g.x(0)) * ease(f, s, 12), height: 10, borderRadius: 5, background: GRN }} />;
};

// ---------- solution 1: counting ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6);
  const ts = 64;
  const mid = geo(960, ts, 8);
  const drops = [w(2, 'six'), w(2, 'five'), w(2, 'four')];
  const slots = [0, 2, 3];
  const hoverX = [830, 928, 1026];
  const orders = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'].map((o) => o.split(''));
  const gs = geo(100 + geo(0, ts, 6).W / 2, ts, 6);
  const gridStart = w(3, 'shows');
  return (
    <>
      <Strip cx={960} y={118} ts={ts} get={(i): TS => (i === 6 ? { v: '1' } : i === 7 ? { v: '2' } : { v: '?' })} />
      <Win from={0} to={L4}>
        <Label x={360} y={205} start={w(0, 'zero')} size={56} color={GRN} weight={900}>0 twos</Label>
        <Label x={960} y={205} start={w(1, 'three')} size={56} color={VIO} weight={900}>3 twos</Label>
        <Label x={1560} y={205} start={w(0, 'six')} size={56} color={VIO} weight={900}>6 twos</Label>
        <Strip cx={360} y={380} ts={ts} start={w(0, 'zero', 0, 6)} get={(i): TS => ({ v: i === 7 ? '2' : '1' })} />
        <Strip cx={1560} y={380} ts={ts} start={w(0, 'six', 0, 4)} get={(i): TS => ({ v: i >= 6 ? (i === 6 ? '1' : '2') : '2' })} />
        <Chip x={360} y={470} center start={w(0, 'one')} color={OK} size={52}>1 number</Chip>
        <Chip x={1560} y={470} center start={w(0, 'one', 0, 6)} color={OK} size={52}>1 number</Chip>
        <Strip cx={960} y={380} ts={ts} start={w(1, 'three')} get={(i, ff): TS => {
          if (i === 6) return { v: '1' };
          if (i === 7) return { v: '2' };
          const k = slots.indexOf(i);
          return k >= 0 && ff >= drops[k] + 14 ? { v: '2', flip: drops[k] + 14 } : { v: '_' };
        }} />
        {[0, 1, 2].map((k) => {
          const t0 = drops[k];
          const p = ease(f, t0, 14);
          if (f < w(1, 'three') || f >= t0 + 14) return null;
          const bob = f < t0 ? 6 * Math.sin(f / 5 + k * 2) : 0;
          const sx = mid.x(slots[k]);
          return (
            <div key={k} style={{ position: 'absolute', left: hoverX[k] + (sx - hoverX[k]) * p, top: 290 + bob + (380 - 290 - bob) * p, width: ts, height: ts, boxSizing: 'border-box', borderRadius: 12, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
          );
        })}
        <Label x={mid.x(0) + ts / 2} y={462} start={drops[0] + 14} size={48} color={VIO} weight={900}>6 choices</Label>
        <Label x={mid.x(2) + ts / 2} y={462} start={drops[1] + 14} size={48} color={VIO} weight={900}>5</Label>
        <Label x={mid.x(3) + ts / 2} y={462} start={drops[2] + 14} size={48} color={VIO} weight={900}>4</Label>
        <EqSplit x={960} y={540} center size={84} parts={[[T`6`, w(2, 'six')], [T`\times 5`, w(2, 'five')], [T`\times 4`, w(2, 'four')], [T`= 120`, w(2, 'twenty')]]} />
        <Label x={960} y={650} start={w(2, 'picks')} size={52} color={C.muted}>picks in order</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Strip n={6} cx={100 + geo(0, ts, 6).W / 2} y={235} ts={ts} start={w(3, 'group')} get={(i): TS => ({ v: i === 0 || i === 2 || i === 3 ? '2' : '_' })} />
        {['a', 'b', 'c'].map((ch, k) => (
          <Label key={ch} x={gs.x([0, 2, 3][k]) + ts / 2} y={176} start={w(3, 'group')} size={48} color={C.muted} weight={900}>{ch}</Label>
        ))}
        {orders.map((o, k) => (
          <div key={k} style={{ position: 'absolute', left: 100 + (k % 3) * 238, top: 325 + Math.floor(k / 3) * 84, display: 'flex', gap: 8, opacity: ease(f, gridStart + k * 10, 8), transform: `scale(${Math.min(1.1, pop(f, gridStart + k * 10))})`, transformOrigin: '0 50%' }}>
            {o.map((n, j) => <div key={j} style={{ width: ts, height: ts, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: '4px solid #cfd4e2', color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>)}
          </div>
        ))}
        <EqSplit x={100} y={495} size={72} parts={[[T`3`, w(3, 'three', 0, 0, 1)], [T`\times 2`, w(3, 'two')], [T`\times 1`, w(3, 'one')], [T`= 6`, w(3, 'six')]]} />
        <EqSplit x={1400} y={400} center size={100} lastColor={OK} parts={[[T`120 \div`, w(4, 'divide')], [T`6 =`, w(4, 'six')], [T`20`, w(4, 'twenty')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={605} center size={96} parts={[[T`1 +`, w(5, 'one')], [T`20 +`, w(5, 'twenty')], [T`1 =`, w(5, 'one', 0, 0, 1)], [<QBox key="q" reveal={L6} value="22" />, w(5, 'multiples')]]} />
        <Confetti x={960} y={660} start={L6} seed={22} />
      </Win>
      <ChoiceRow x={560} y={755} size={48} start={L5} greenAt={L6} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: the remainder table ----------
const COLX = [640, 1000, 1360];
const ROWY = (r: number) => 268 + r * 78;
const VALS = [[0, 1, 1], [2, 1, 1], [2, 3, 3], [6, 5, 5], [10, 11, 11], [22, 21, 21]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tableAt = w(0, 'time');
  const r1 = sq(scene, 3, 'zero one one');
  const r2a = sq(scene, 4, 'two', 'digits')[0];
  const r2 = [r2a, r2a + 24, r2a + 44];
  const r3 = sq(scene, 4, 'two three three', 'then');
  const r4 = sq(scene, 5, 'six five five');
  const r5 = sq(scene, 5, 'ten eleven eleven');
  const r6 = sq(scene, 5, 'twenty-two twenty-one twenty-one');
  const times = [r1, r2, r3, r4, r5, r6];
  const hdr = [w(1, 'zero'), w(1, 'one'), w(1, 'two')];
  const L4 = at(scene, 3);
  const circ = w(6, 'twenty-two');
  const vals = [1, 2, 2, 1, 1, 2];
  return (
    <>
      <Strip n={6} cx={960} y={118} ts={64} get={(i, ff): TS => (ff >= w(0, 'build') + 10 * i ? { v: vals[i] === 1 ? '1' : '2', flip: w(0, 'build') + 10 * i } : { v: '_' })} />
      <Label x={1480} y={140} start={w(1, 'three')} end={at(scene, 2)} size={52} color={C.muted}>sums ÷ 3</Label>
      {[0, 1, 2].map((c) => (
        <Label key={c} x={COLX[c]} y={200} start={hdr[c]} size={48} weight={900} color={C.ink}>remainder {c}</Label>
      ))}
      {VALS.map((row, r) => (
        <div key={r}>
          <Label x={100} y={ROWY(r) + 4} center={false} start={r === 0 ? w(0, 'digit') : times[r][0]} size={48} color={C.muted}>{r + 1} digit{r ? 's' : ''}</Label>
          {row.map((v, c) => {
            const filled = f >= times[r][c];
            const src = r < 5 && [0, 1, 2].some((c2) => c2 !== c && f >= times[r + 1][c2] - 4 && f < times[r + 1][c2] + 22);
            const hot = r === 5 && c === 0 && f >= circ;
            return (
              <div key={c} style={{ position: 'absolute', left: COLX[c] - 160, top: ROWY(r), width: 320, height: 58, boxSizing: 'border-box', borderRadius: 18, display: f >= tableAt ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
                background: filled ? '#fff' : 'transparent', border: hot ? `7px solid ${OK}` : src ? `6px solid ${AMB}` : filled ? '4px solid #cfd4e2' : '4px dashed #cfd4e2', color: hot ? OK : C.ink, transform: `scale(${hot ? 1 + 0.12 * Math.max(0, 1 - (f - circ) / 16) : filled ? Math.min(1.08, pop(f, times[r][c])) : 1})` }}>
                {filled ? v : ''}
              </div>
            );
          })}
        </div>
      ))}
      {/* L3: the rule, as two sentences under the table */}
      <Label x={200} y={730} center={false} start={w(2, 'other')} end={L4} size={48} weight={800}>old remainder 1, add a <Wc c={VIO}>2</Wc> → new remainder 0</Label>
      <Label x={200} y={792} center={false} start={w(2, 'old')} end={L4} size={48} weight={800}>old remainder 2, add a <Wc c={GRN}>1</Wc> → new remainder 0</Label>
      <Chip x={960} y={745} center start={w(6, 'same')} end={at(scene, 7)} color={OK} size={56}>Same answer!</Chip>
      <EqSplit x={960} y={745} center size={72} parts={[[<Wc key="a" c={GRN}>When to use it:</Wc>, w(7, 'pick')], [<Wc key="b">long numbers, like 20 digits.</Wc>, w(8, 'long')], [<Wc key="c" c={C.muted}>Just add more rows.</Wc>, w(8, 'just')]]} />
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ cx: number; letter: string; value: string; start: number; active: boolean }> = ({ cx, letter, value, start, active }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 120, top: 125, width: 240, textAlign: 'center', boxSizing: 'border-box', borderRadius: 999, padding: '4px 0', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap',
      background: active ? RED : '#fff', color: active ? '#fff' : C.muted, border: `4px solid ${active ? RED : '#cfd4e2'}`, opacity: ease(f, start, 8) * (active ? 1 : 0.45), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {letter} {value}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [B0, E0, D0] = [at(scene, 1), at(scene, 4), at(scene, 5)];
  const act = f < B0 ? 0 : f < E0 ? 1 : f < D0 ? 2 : 3;
  const aS = w(0, 'twenty'), bS = w(1, 'twenty-one'), eS = w(4, 'thirty-two'), dS = w(5, 'twenty-four');
  const cellsAt = [w(3, 'twenty-two'), w(3, 'twenty-one'), w(3, 'twenty-one', 0, 0, 1)];
  return (
    <>
      <TrapChip cx={330} letter="A" value="20" start={aS} active={act === 0} />
      <TrapChip cx={700} letter="B" value="21" start={bS} active={act === 1} />
      <TrapChip cx={1070} letter="E" value="32" start={eS} active={act === 2} />
      <TrapChip cx={1440} letter="D" value="24" start={dS} active={act === 3} />
      {/* A */}
      <Win from={0} to={B0}>
        <Card x={100} y={250} w={1000} h={112} start={aS} />
        <Label x={140} y={272} center={false} start={aS} size={56} color={RED} weight={900}>20 = only the middle group</Label>
        <Strip cx={384} y={400} ts={64} start={w(0, 'all', 0, 0, 0)} get={(i): TS => ({ v: i === 7 ? '2' : '1' })} />
        <Strip cx={384} y={500} ts={64} start={w(0, 'all', 0, 0, 1)} get={(i): TS => ({ v: i >= 6 ? (i === 6 ? '1' : '2') : '2' })} />
        <Chip x={720} y={395} start={w(0, 'zero')} color={OK} size={52}>0 twos</Chip>
        <Chip x={720} y={495} start={w(0, 'six')} color={OK} size={52}>6 twos</Chip>
        <Chip x={100} y={620} start={w(0, 'multiples')} color={OK} soft size={52}>0 and 6 are multiples of 3</Chip>
      </Win>
      {/* B */}
      <Win from={B0} to={E0}>
        <Card x={100} y={250} w={1100} h={112} start={bS} />
        <EqSplit x={140} y={262} size={72} parts={[[<Wc key="a" c={RED}>a third of the</Wc>, w(1, 'third')], [T`64`, w(1, 'sixty-four')], [<Wc key="b" c={RED}>fronts?</Wc>, w(1, 'front')]]} />
        <Strike x={130} y={304} w={1030} start={w(3, "isn't")} />
        <Label x={100} y={375} center={false} start={w(2, 'six')} size={48} color={C.muted}>6 free places, 2 choices each</Label>
        <EqSplit x={100} y={425} size={72} parts={[[T`2 \times 2 \times 2 \times 2 \times 2 \times 2 =`, w(2, 'two')], [T`64`, w(2, 'sixty-four')]]} />
        <EqSplit x={100} y={510} size={72} parts={[[T`64 \div 3`, w(2, 'sixty-four', 0, 0, 1)], [T`\approx 21.3`, w(2, 'about')]]} />
        <Chip x={100} y={605} start={w(2, 'twenty-one')} color={RED} soft size={52}>about 21</Chip>
        {[0, 1, 2].map((c) => (
          <Label key={c} x={100 + c * 230} y={712} center={false} start={cellsAt[c]} size={64} weight={900} color={c === 0 ? OK : C.ink}>{['22', '21', '21'][c]}</Label>
        ))}
        <Chip x={800} y={705} start={w(3, 'even')} color={RED} soft size={52}>not an even split</Chip>
      </Win>
      {/* E */}
      <Win from={E0} to={D0}>
        <Card x={100} y={250} w={1100} h={112} start={eS} />
        <EqSplit x={140} y={262} size={72} parts={[[<Wc key="a" c={RED}>half the</Wc>, w(4, 'half')], [T`64`, w(4, 'sixty-four')], [<Wc key="b" c={RED}>fronts?</Wc>, w(4, 'front')]]} />
        <Strike x={130} y={304} w={1030} start={w(4, 'work')} />
        <EqSplit x={100} y={420} size={84} parts={[[T`64 \div 2 =`, w(4, 'sixty-four')], [T`32`, w(4, 'sixty-four', 0, 10)]]} lastColor={RED} />
      </Win>
      {/* D */}
      <Win from={D0} to={INF}>
        <Card x={100} y={250} w={1100} h={112} start={dS} />
        <Label x={140} y={272} center={false} start={w(5, 'too')} size={56} color={RED} weight={900}>24: too many</Label>
        <EqSplit x={100} y={430} size={90} parts={[[<Wc key="a" c={OK}>complete list:</Wc>, w(6, 'complete')], [T`22`, w(6, 'twenty-two')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Strip n={7} cx={780} y={235} ts={100} get={flk(7)} />
      <Chip x={1250} y={240} start={w(1, 'twelve')} color={VIO} size={80}>÷ 12</Chip>
      <div style={{ position: 'absolute', left: 260, top: 425, width: 1400, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />
      <EqSplit x={960} y={455} center size={82} parts={[[<Wc key="a">7 digits,</Wc>, w(0, 'seven')], [<Wc key="b">only</Wc>, w(0, 'only')], [<Wc key="c" c={GRN}>1s</Wc>, w(0, 'ones')], [<Wc key="d">and</Wc>, w(0, 'and')], [<Wc key="e" c={VIO}>2s.</Wc>, w(0, 'twos')]]} />
      <EqSplit x={960} y={565} center size={82} parts={[[<Wc key="a">How many are divisible by</Wc>, w(1, 'how')], [<Wc key="b" c={VIO}>12?</Wc>, w(1, 'twelve')]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 240, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        7 digits, only {D1}s and {D2}s. How many are divisible by 12?
      </div>
      <Strip n={7} cx={650} y={500} ts={90} get={Q} />
      <div style={{ position: 'absolute', left: 1040, top: 500, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '2px 30px', fontSize: 72, fontWeight: 900 }}>÷ 12</div>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const ts = 84;
  const g = geo(960, ts, 7);
  const one = w(0, 'one'), two = w(0, 'two');
  const frontMid = (g.x(0) + g.x(4) + ts) / 2;
  const endMid = (g.x(5) + g.x(6) + ts) / 2;
  const c1 = w(3, 'five');
  const c2 = w(3, 'five', 0, 0, 1);
  const pos1 = f < c1 ? 0 : Math.min(4, Math.floor((f - c1) / 9));
  const pos2 = f < c2 ? 0 : Math.min(4, Math.floor((f - c2) / 8));
  const cnt1 = f < c1 ? 0 : pos1 + 1;
  const cnt2 = f < c2 ? 0 : pos2 + 1;
  return (
    <>
      <Strip n={7} cx={960} y={125} ts={ts} get={(i): TS => (i === 5 && f >= one ? { v: '1', flip: one } : i === 6 && f >= two ? { v: '2', flip: two } : { v: '?' })} />
      <Lock x={endMid} y={125 + ts + 16} start={two + 6} />
      <Label x={frontMid} y={236} start={w(0, 'five')} size={52}>front: 5 free digits</Label>
      <div style={{ position: 'absolute', left: g.x(0), top: 125 + ts + 12, width: (g.x(4) + ts - g.x(0)) * ease(f, w(0, 'five'), 12), height: 10, borderRadius: 5, background: GRN }} />
      <Win from={0} to={L4}>
        <EqSplit x={100} y={330} size={72} parts={[[T`1+1+1+1+1 =`, w(1, 'ones')], [T`5`, w(1, 'five', 0, 0, 1)]]} lastColor={GRN} />
        <EqSplit x={100} y={420} size={72} parts={[[T`5 + 3 =`, w(1, 'three')], [T`8`, w(1, 'eight')]]} lastColor={GRN} />
        <EqSplit x={100} y={510} size={72} parts={[[<Wc key="a">digit sum =</Wc>, w(1, "that's")], [T`8`, w(1, 'eight')], [T`+`, w(1, 'plus')], [<Wc key="b" c={VIO}>(number of twos)</Wc>, w(1, 'two')]]} />
        <EqSplit x={1090} y={330} size={72} parts={[[T`8 + 1 =`, w(2, 'one')], [T`9`, w(2, 'nine')], [<Wc key="a" c={OK}>✓</Wc>, w(2, 'nine', 0, 8)]]} />
        <EqSplit x={1090} y={420} size={72} parts={[[T`8 + 4 =`, w(2, 'four')], [T`12`, w(2, 'twelve')], [<Wc key="a" c={OK}>✓</Wc>, w(2, 'twelve', 0, 8)]]} />
        <EqSplit x={1090} y={510} size={72} parts={[[T`8 + 7 =`, w(2, 'seven')], [rc('15'), w(2, 'seven', 0, 4)]]} />
        <Chip x={1090} y={610} start={w(2, 'twos')} color={RED} soft size={52}>needs 7 twos: only 5 places</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <Label x={480} y={300} start={w(3, 'two')} size={60} color={VIO} weight={900}>1 two</Label>
        <Strip n={5} cx={480} y={380} ts={72} start={w(3, 'one')} get={(i): TS => (i === pos1 ? { v: '2', flip: f >= c1 ? c1 + 9 * pos1 : undefined } : { v: '1', ghost: f >= c1 && i < pos1 })} />
        <Label x={480} y={475} start={c1} size={64} color={VIO} weight={900}>× {cnt1}</Label>
        <Label x={1440} y={300} start={w(3, 'four')} size={60} color={GRN} weight={900}>4 twos</Label>
        <Strip n={5} cx={1440} y={380} ts={72} start={w(3, 'four')} get={(i): TS => (i === pos2 ? { v: '1', flip: f >= c2 ? c2 + 8 * pos2 : undefined } : { v: '2', ghost: f >= c2 && i < pos2 })} />
        <Label x={1440} y={475} start={c2} size={64} color={GRN} weight={900}>× {cnt2}</Label>
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={570} center size={96} parts={[[T`5 +`, w(4, 'five')], [T`5 =`, w(4, 'five', 0, 0, 1)], [<QBox key="q" reveal={L6} value="10" />, w(4, 'answer')]]} />
        <Chip x={960} y={742} center start={L6 + 8} color={OK} size={64}>10 numbers</Chip>
        <Confetti x={900} y={650} start={L6} seed={10} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <EqSplit x={960} y={250} center size={120} parts={[[T`12 =`, w(0, 'twelve')], [T`4`, w(0, 'four')], [T`\times`, w(0, 'into', 0, 6)], [T`3`, w(0, 'three')]]} />
      <Chip x={960} y={450} center soft start={w(0, 'share')} color={GRN} size={60}>share no factor</Chip>
      <Chip x={960} y={580} center start={w(1, 'last')} color={GRN} size={60}>last 2 digits → ÷ 4</Chip>
      <Chip x={960} y={690} center start={w(1, 'digit')} color={VIO} size={60}>digit sum → ÷ 3</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have a great one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-four': Four,
  'sol1-three': Three,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8 tiles in ONE row (an eight-digit number) with a few "?" tiles, a big "÷ 12". No answer, no choices, no ending lock.
const THUMB_TILES: TV[] = ['1', '2', '?', '1', '?', '2', '2', '?'];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Ones', <span key="u" style={{ color: RED }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {THUMB_TILES.map((t, i) => (
          <div key={i} style={{ width: 74, height: 74, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
            background: t === '1' ? GRN : t === '2' ? VIO : NEU, color: t === '?' ? C.ink : '#fff', border: t === '?' ? '5px solid #cfd4e2' : 'none' }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 150, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 12</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
