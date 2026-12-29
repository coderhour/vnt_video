import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop as spring, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-largest-plus-smallest';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const BIG = C.primary;
const MID = C.violet;
const SML = '#e8850c'; // orange, dark enough for white text
const HL = C.blue; // column outlines and carries
const OK = C.green;
const RED = C.red;
const NEU = '#5b6b8c'; // before the pause every card is this colour: matching colours would show that the rows mirror each other
const ROLE = [BIG, MID, SML];

/** pop with a small overshoot, so neighbouring cards never touch. */
const pop = (f: number, s: number) => Math.min(1.05, spring(f, s));

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (`skip` words into it, `nth` match). Throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- small pieces ----------
const B = <span style={{ color: BIG }}>big</span>;
const M = <span style={{ color: MID }}>middle</span>;
const S = <span style={{ color: SML }}>small</span>;
const BS = <>{B} + {S}</>;

/** One row of text; each part fades in at its own frame. */
type Part = [React.ReactNode, number, string?];
const Line: React.FC<{ x: number; y: number; parts: Part[]; size?: number; box?: string }> = ({ x, y, parts, size = 58, box }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, fontSize: size, fontWeight: 800, lineHeight: 1.25, ...(box && { background: C.card, border: `5px solid ${box}`, borderRadius: 24, padding: '4px 28px', marginLeft: -33, marginTop: -9, opacity: ease(f, parts[0][1], 8) }) }}>
      {parts.map(([node, s, color], i) => (
        <span key={i} style={{ color, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{node}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '2px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Red cross or green tick, centred on (x, y). */
const Sign: React.FC<{ x: number; y: number; start: number; ok?: boolean; r?: number }> = ({ x, y, start, ok = false, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={2 * r} height={2 * r} viewBox="0 0 60 60" style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${pop(f, start)})` }}>
      <circle cx={30} cy={30} r={29} fill={ok ? OK : RED} stroke="#fff" strokeWidth={3} />
      <path d={ok ? 'M17 31 L27 41 L44 21' : 'M20 20 L40 40 M40 20 L20 40'} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <span style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 52, fontWeight: 900, lineHeight: 1 }}>sets</span>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const cardStyle = (color: string, w: number, h = w): React.CSSProperties => ({
  width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: h * 0.72, fontWeight: 900, lineHeight: 1, boxShadow: '0 4px 12px rgba(30,40,80,0.16)',
});

/** Digit cards in a row, each popping in at its own frame. */
const Cards: React.FC<{ x: number; y: number; items: [string, number][]; colors?: string[]; size?: number; gap?: number }> = ({ x, y, items, colors = ROLE, size = 90, gap = 12 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([t, s], i) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: x + i * (size + gap), top: y, ...cardStyle(colors[i], size), opacity: ease(f, s, 6), transform: `scale(${pop(f, s)})` }}>{t}</div>
      ))}
    </>
  );
};
const trio = (t: string, a: number, b = a, c = a): [string, number][] => [[t[0], a], [t[1], b], [t[2], c]];

// ---------- the stack: three cards over three cards over the total ----------
const TW = 170, TH = 120, PITCH = 182, ROWP = 134, SUMY = 284, BW = 3 * PITCH - 12, BH = SUMY + 110;
type Step = [string, number]; // text from a frame on; the last one reached is shown, none = empty slot
type Hl = { c: number; r?: number; w?: number; s: number; e?: number };
const TOPW: Step[][] = [[['big', -99]], [['middle', -99]], [['small', -99]]];
const BOTW: Step[][] = [[['small', -99]], [['middle', -99]], [['big', -99]]];
const withMid = (rows: Step[][], d: string, s: number): Step[][] => [rows[0], [...rows[1], [d, s]], rows[2]];

const Board: React.FC<{ x?: number; y?: number; top?: Step[][]; bot?: Step[][]; sum?: string; sumAt?: number; hl?: Hl[]; children?: React.ReactNode }> = ({ x = 236, y = 290, top = TOPW, bot = BOTW, sum = '1332', sumAt = -99, hl = [], children }) => {
  const f = useCurrentFrame();
  const cell = (r: number, i: number) => {
    const cur = [...(r ? bot : top)[i]].reverse().find(([, s]) => f >= s);
    const color = ROLE[r ? 2 - i : i];
    const pos: React.CSSProperties = { position: 'absolute', left: i * PITCH, top: r * ROWP };
    if (!cur) return <div key={`${r}${i}`} style={{ ...pos, width: TW, height: TH, boxSizing: 'border-box', border: `5px dashed ${C.muted}`, borderRadius: 22 }} />;
    return (
      <div key={`${r}${i}`} style={{ ...pos, ...cardStyle(color, TW, TH), fontSize: cur[0].length > 1 ? 48 : 96, letterSpacing: cur[0].length > 1 ? -2 : 0, transform: `scale(${0.8 + 0.2 * ease(f, cur[1], 8)})` }}>{cur[0]}</div>
    );
  };
  const p = ease(f, sumAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BW, height: BH }}>
      {hl.filter((h) => h.r === undefined && f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={k} style={{ position: 'absolute', left: h.c * PITCH - 9, top: -14, width: TW + 18, height: BH + 22, boxSizing: 'border-box', border: `7px solid ${HL}`, borderRadius: 28, background: 'rgba(60,131,246,0.12)', opacity: ease(f, h.s, 8) }} />
      ))}
      {[0, 1].flatMap((r) => range(3).map((i) => cell(r, i)))}
      <div style={{ position: 'absolute', left: -84, top: ROWP - 6, fontSize: 100, fontWeight: 900, lineHeight: 1.2, color: C.ink, opacity: p }}>+</div>
      <div style={{ position: 'absolute', left: -PITCH + 30, top: ROWP + TH + 12, width: (BW + PITCH - 30) * p, height: 8, borderRadius: 4, background: C.ink }} />
      {sum.split('').map((d, i) => (
        <div key={'s' + i} style={{ position: 'absolute', left: (i - 1) * PITCH, top: SUMY, width: TW, textAlign: 'center', fontSize: 112, fontWeight: 900, lineHeight: '110px', opacity: p }}>{d}</div>
      ))}
      {hl.filter((h) => h.r !== undefined && f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'h' + k} style={{ position: 'absolute', left: h.c * PITCH + (h.r === 2 ? 14 : -8), top: [0, ROWP, SUMY][h.r!] - 6, width: TW + ((h.w ?? 1) - 1) * PITCH + (h.r === 2 ? -28 : 16), height: (h.r === 2 ? 110 : TH) + 12, boxSizing: 'border-box', border: `8px solid ${HL}`, borderRadius: 26, opacity: ease(f, h.s, 8) }} />
      ))}
      {children}
    </div>
  );
};
/** The carried 1: rises out of column c's total and lands above column c - 1 (inside a Board). */
const Carry: React.FC<{ c: number; s?: number }> = ({ c, s = -99 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const k = ease(f, s, 22);
  const x = c * PITCH + TW / 2 - PITCH * k;
  const y = -54 - 30 * Math.sin(Math.PI * k);
  return <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: HL, color: '#fff', fontSize: 52, fontWeight: 900, lineHeight: '68px', textAlign: 'center', opacity: ease(f, s, 5) }}>1</div>;
};
const ColLabel: React.FC<{ c: number; s: number; e?: number; children: React.ReactNode }> = ({ c, s, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: c * PITCH + TW / 2 - 200, width: 400, textAlign: 'center', top: BH + 14, fontSize: 50, fontWeight: 900, lineHeight: 1.2, color: HL, opacity: ease(f, s, 8) }}>{children}</div>;
};

// ---------- before the pause: two number frames side by side (never stacked) ----------
const Frames: React.FC<{ x: number; y: number; a?: string; b?: string; total: string; sa?: number; sb?: number; st?: number; labels?: boolean; size?: number }> = ({ x, y, a = '???', b = '???', total, sa = -99, sb = -99, st = -99, labels = true, size = 100 }) => {
  const f = useCurrentFrame();
  const P = size + 10, W = 3 * P - 10, top = labels ? y + 64 : y;
  const num = (left: number, t: string, s: number, label: string) => f >= s && (
    <div style={{ position: 'absolute', left, top: 0, opacity: ease(f, s, 8) }}>
      {labels && <div style={{ position: 'absolute', left: 0, top: y, width: W, textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.1, color: NEU }}>{label}</div>}
      {t.split('').map((d, i) => <div key={i} style={{ position: 'absolute', left: i * P, top, ...cardStyle(NEU, size), transform: `scale(${pop(f, s + i * 4)})` }}>{d}</div>)}
    </div>
  );
  const op = (left: number, s: number, t: string) => <div style={{ position: 'absolute', left, top, width: 90, height: size, lineHeight: `${size}px`, textAlign: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, s, 8) }}>{t}</div>;
  return (
    <>
      {num(x, a, sa, 'largest')}
      {op(x + W, sb, '+')}
      {num(x + W + 90, b, sb, 'smallest')}
      {op(x + 2 * W + 90, st, '=')}
      <div style={{ position: 'absolute', left: x + 2 * W + 190, top, height: size, lineHeight: `${size}px`, fontSize: size * 1.1, fontWeight: 900, opacity: ease(f, st, 8) }}>{total}</div>
    </>
  );
};
/** Three face-down cards, then the digits 1 to 9 they come from. */
const Pool: React.FC<{ y: number; s: number; s9: number }> = ({ y, s, s9 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Cards x={60} y={y} items={range(3).map((i): [string, number] => ['?', s < 0 ? s : s + i * 4])} colors={[NEU, NEU, NEU]} size={90} />
      <div style={{ position: 'absolute', left: 390, top: y + 12, display: 'flex', alignItems: 'center', gap: 12, fontSize: 52, fontWeight: 800, ...fadeUp(f, s9, 10) }}>
        <span style={{ marginRight: 8 }}>from</span>
        {range(9).map((i) => <span key={i} style={{ width: 66, height: 66, lineHeight: '66px', textAlign: 'center', background: C.card, borderRadius: 16, boxShadow: '0 3px 10px rgba(30,40,80,0.1)' }}>{i + 1}</span>)}
      </div>
    </>
  );
};

/** `st` / `sq` = when the total's sentence and the question appear (the variant's card builds up with the voice). */
const QCard: React.FC<{ w: number; sz: number; y?: number; total?: string; st?: number; sq?: number }> = ({ w, sz, y = 130, total = '1332', st = -99, sq = -99 }) => {
  const f = useCurrentFrame();
  return (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35 }}>
    Three different digits from 1 to 9 are used to make the largest and the smallest possible <span style={{ whiteSpace: 'nowrap' }}>three-digit</span> numbers. <span style={{ opacity: ease(f, st, 8) }}>These two numbers add up to {total}.</span> <span style={{ opacity: ease(f, sq, 8) }}>How many sets of three digits work?</span>
  </div>
  );
};
/** Fixed-width chips, so nothing shifts when one is highlighted. `red` = the trap chip. */
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; red?: number }> = ({ x, y, pulses = [], greenAt = INF, start = -99, red }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[2, 3, 4, 5, 6].map((c, i) => {
        const t = pulses[i] === undefined ? 0 : Math.min(1, Math.max(0, (f - pulses[i]) / 26));
        const p = Math.sin(Math.PI * t);
        const green = i === 1 && f >= greenAt;
        const bad = red === i;
        const fill = green ? OK : bad ? RED : null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 172, top: y, width: 150, height: 76, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: fill ?? C.card, color: fill ? '#fff' : C.ink, border: `4px solid ${fill ?? (p > 0.01 ? MID : 'transparent')}`, borderRadius: 18, fontSize: 54, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: fill ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
      <Sign x={x + 172 + 146} y={y + 4} start={greenAt} ok r={26} />
    </>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Cards x={705} y={190} items={range(3).map((): [string, number] => ['?', -99])} colors={[NEU, NEU, NEU]} size={160} gap={15} />
    <Frames x={420} y={510} total="?" labels={false} size={130} sa={wf(scene, 0, 'two numbers')} sb={wf(scene, 0, 'two numbers') + 10} st={wf(scene, 0, 'one total')} />
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={52} />
    <ChoiceRow x={60} y={400} pulses={['two', 'three', 'four', 'five', 'six'].map((w) => wf(scene, 3, w))} />
    <Pool y={515} s={wf(scene, 1, 'three different')} s9={wf(scene, 1, 'from one')} />
    <Frames x={60} y={640} total="1332" sa={wf(scene, 1, 'largest')} sb={wf(scene, 1, 'smallest')} st={wf(scene, 2, 'one thousand')} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} />
    <ChoiceRow x={60} y={385} />
    <Cards x={60} y={559} items={[['1', wf(scene, 0, 'one two')], ['2', wf(scene, 0, 'two and')], ['5', wf(scene, 0, 'five the')]]} colors={[NEU, NEU, NEU]} size={100} gap={10} />
    <Line x={60} y={495} parts={[['digits', wf(scene, 0, 'digits'), NEU]]} size={50} />
    <Frames x={520} y={495} a="521" b="125" total="646" sa={wf(scene, 0, 'five hundred')} sb={wf(scene, 0, 'one hundred')} st={wf(scene, 1, 'six hundred')} />
    <Chip x={520} y={720} start={wf(scene, 1, 'too small')} color={RED} soft>646 is too small</Chip>
    <Chip x={1060} y={720} start={wf(scene, 1, 'the total')} color={BIG}>the total must be 1332</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1290} sz={52} />
    <ChoiceRow x={60} y={475} />
    <Frames x={60} y={600} total="1332" />
    <Countdown scene={scene} seconds={5} x={1625} y={480} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const RX = 880;
const Sol1: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const f = useCurrentFrame();
  const names: [string, number][] = [['big', L(0, 'big')], ['middle', L(0, 'middle')], ['small', L(0, 'small')]];
  return (
    <>
      <Board
        top={[[['big', L(1, 'reads big', 1)]], [['middle', L(1, 'middle small')]], [['small', L(1, 'middle small', 1)]]]}
        bot={[[['small', L(1, 'reads small', 1)]], [['middle', L(1, 'middle big')]], [['big', L(1, 'middle big', 1)]]]}
        sumAt={L(2, 'stack')}
        hl={[{ c: 2, s: L(2, 'ones') }, { c: 0, s: L(2, 'hundreds') }]}
      >
        <ColLabel c={2} s={L(2, 'ones')}>ones</ColLabel>
        <ColLabel c={0} s={L(2, 'hundreds')}>hundreds</ColLabel>
      </Board>
      <Line x={800} y={315} parts={[['largest', L(1, 'largest')]]} size={52} />
      <Line x={800} y={449} parts={[['smallest', L(1, 'smallest')]]} size={52} />
      {names.map(([t, s], i) => (
        <div key={t} style={{ position: 'absolute', left: 1130 + i * 240, top: 170, ...cardStyle(f >= s ? ROLE[i] : NEU, 180, 126), fontSize: f >= s ? 50 : 96, transform: `scale(${0.8 + 0.2 * ease(f, f >= s ? s : -99, 8)})` }}>{f >= s ? t : '?'}</div>
      ))}
      {[0, 1].map((i) => <Line key={i} x={1328 + i * 240} y={196} parts={[['>', names[i + 1][1]]]} size={58} />)}
      <Line x={1130} y={430} parts={[['ones:', L(2, 'ones'), HL], [S, L(2, 'small')], ['+', L(2, 'plus')], [B, L(2, 'big')]]} />
      <Line x={1130} y={530} parts={[['hundreds:', L(2, 'hundreds'), HL], [BS, L(2, 'hundreds')]]} />
    </>
  );
};

const Ones: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  return (
    <>
      <Board hl={[{ c: 2, s: -99 }, { c: 2, r: 2, s: L(0, 'end in two', 2), e: L(1, 'two') }, { c: 2, r: 2, s: L(3, 'write') }]}>
        <ColLabel c={2} s={-99}>ones</ColLabel>
        <Carry c={2} s={L(3, 'carry')} />
      </Board>
      <Line x={RX} y={180} parts={[[B, L(0, 'big')], ['+', L(0, 'plus')], [S, L(0, 'small')], ['ends in 2', L(0, 'end')]]} />
      <Line x={RX} y={280} parts={[['two digits: at most 18', L(1, 'at most')]]} />
      <Line x={RX} y={380} parts={[[BS, L(1, 'so')], ['=', L(1, "it's")], ['2', L(1, 'two or')], ['or', L(1, 'or')], ['12', L(1, 'twelve')]]} />
      <Strike x={RX + 366} y={424} w={52} start={L(2, 'two is')} />
      <Line x={RX} y={480} parts={[[<>{B} is at least 3</>, L(2, 'big')]]} />
      <Line x={RX} y={560} parts={[[<>{S} is at least 1</>, L(2, 'small')]]} />
      <Chip x={RX + 590} y={515} start={L(2, 'too little')} color={RED} soft>2 is too little</Chip>
      <Line x={RX + 33} y={690} parts={[[BS, L(3, 'big')], ['=', L(3, 'is')], ['12', L(3, 'twelve')]]} size={64} box={HL} />
    </>
  );
};

const Tens: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const L1 = scene.lines[1].from, six = L(2, 'six');
  return (
    <>
      <Board top={withMid(TOPW, '6', six)} bot={withMid(BOTW, '6', six)}
        hl={[{ c: 0, s: -99, e: L(1, 'tens') }, { c: -1, r: 2, w: 2, s: L(0, 'thirteen'), e: L1 }, { c: 1, s: L(1, 'tens') }, { c: 1, r: 2, s: L(1, 'a three', 1), e: L(2, 'middle') }]}>
        <ColLabel c={0} s={-99} e={L(1, 'tens')}>hundreds</ColLabel>
        <ColLabel c={1} s={L(1, 'tens')}>tens</ColLabel>
        <Carry c={2} />
        <Carry c={1} s={L(1, 'carried')} />
      </Board>
      <Line x={RX} y={170} parts={[['hundreds:', -99, HL], [BS, L(0, 'big')], ['=', L(0, 'is')], ['12', L(0, 'twelve')]]} />
      <Line x={RX} y={260} parts={[['the total has 13 hundreds', L(0, 'thirteen')]]} />
      <Line x={RX} y={350} parts={[['12 + 1 = 13', L(1, 'one')], ['(1 carried)', L(1, 'one'), HL]]} />
      <Line x={RX} y={470} parts={[['tens:', L(1, 'tens', 0, 1), HL], ['column makes 13', L(1, 'made')]]} />
      <Line x={RX} y={560} parts={[[M, L(2, 'middle')], ['+', L(2, 'plus')], [M, L(2, 'plus middle', 1)], ['+ 1', L(2, 'carried')], ['= 13', L(2, 'is thirteen')]]} />
      <Line x={RX} y={650} parts={[[<>2 × {M}</>, L(2, 'two middles')], ['= 12', L(2, 'twelve')]]} />
      <Line x={RX + 33} y={755} parts={[[<>{M} = 6</>, six]]} size={60} box={MID} />
    </>
  );
};

const SETS = ['963', '864', '765'];
const List: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const a = L(3, 'nine hundred'), b = L(3, 'three hundred'), ans = L(4, 'three');
  const say = [['nine and three'], ['eight and four'], ['seven and five']].map(([p]) => [L(1, p), L(1, p, 2)]);
  const step = (rows: Step[][], n: string, s: number): Step[][] => rows.map((c, i): Step[] => [...c, [n[i], s]]);
  return (
    <>
      <Board top={step(withMid(TOPW, '6', -99), '963', a)} bot={step(withMid(BOTW, '6', -99), '369', b)}>
        <Carry c={2} />
        <Carry c={1} />
      </Board>
      <Line x={RX} y={160} parts={[[BS, L(0, 'two digits')], ['= 12,', L(0, 'twelve')], [<><span style={{ color: MID }}>6</span> in between</>, L(0, 'six')]]} />
      {SETS.map((t, k) => <Cards key={t} x={RX} y={260 + k * 102} items={trio(t, say[k][0], say[k][0], say[k][1])} />)}
      <Cards x={RX} y={566} items={trio('666', L(2, 'six and six'), L(2, 'six and six'), L(2, 'six and six', 2))} />
      <Sign x={RX + 350} y={611} start={L(2, 'must')} />
      <Chip x={RX + 400} y={574} start={L(2, 'different')} color={RED} soft>digits must differ</Chip>
      <Line x={250} y={730} parts={[['963', a], ['+ 369', b], ['= 1332', L(3, 'one thousand')]]} size={62} />
      <Badge x={1590} y={400} value="3" start={ans} />
      <ChoiceRow x={RX} y={715} start={scene.lines[3].from + 245} greenAt={ans} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const f = useCurrentFrame();
  const L1e = L(1, 'so does'), L2 = L(2, 'middle');
  return (
    <>
      <Board hl={[
        { c: 0, r: 0, s: L(1, 'hundreds'), e: L1e }, { c: 2, r: 1, s: L(1, 'ones'), e: L1e },
        { c: 2, r: 0, s: L1e, e: L2 }, { c: 0, r: 1, s: L1e, e: L2 },
        { c: 1, r: 0, s: L2 }, { c: 1, r: 1, s: L2 },
      ]}>
        {['× 100', '× 10', '× 1'].map((t, i) => <div key={t} style={{ position: 'absolute', left: i * PITCH - 20, top: -84, width: TW + 40, textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.2, color: HL, opacity: ease(f, L(0, 'add up') + i * 6, 8) }}>{t}</div>)}
      </Board>
      <Line x={RX} y={180} parts={[['What is each digit worth?', L(0, 'what')]]} />
      <Line x={RX} y={300} parts={[[<>{B}:</>, L(1, 'big')], ['100', L(1, 'hundreds')], ['+ 1', L(1, 'ones')], ['= 101 times', L(1, 'one hundred')]]} />
      <Line x={RX} y={400} parts={[[<>{S}:</>, L(1, 'small') - 5], ['101 times too', L(1, 'small')]]} />
      <Line x={RX} y={500} parts={[[<>{M}:</>, L2], ['10 + 10', L(2, 'tens')], ['= 20 times', L(2, 'twenty')]]} />
      <Line x={RX + 33} y={650} parts={[[<>101 × ({BS}) + 20 × {M}</>, L(2, 'twenty times', 1)]]} size={54} box={HL} />
    </>
  );
};

const Fit: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const X2 = 600, X3 = 1090, XS = 1840;
  const row = (y: number, n: string, s: number, prod: string, sp: number) => (
    <Line x={60} y={y} parts={[[<span style={{ display: 'inline-block', width: X2 - 76 }}>{BS} = {n}</span>, s], [`101 × ${n} ${prod}`, sp]]} />
  );
  return (
    <>
      <Line x={60} y={142} parts={[[<>101 × ({BS}) + 20 × {M} = 1332</>, -99]]} size={62} />
      <Line x={60} y={240} parts={[[<>{M} is at most 8:</>, L(0, 'middle')], ['adds at most 160', L(0, 'one hundred')]]} />
      {row(345, '11', L(1, 'big'), '= 1111', L(1, 'one thousand'))}
      <Line x={X3} y={345} size={52} parts={[['over 200 short', L(1, 'over'), RED]]} />
      <Sign x={XS} y={381} start={L(1, 'short')} />
      {row(435, '13', L(2, 'thirteen'), '= 1313', L(2, 'one thousand'))}
      <Line x={X3} y={435} size={52} parts={[['19 left,', L(2, 'nineteen'), RED], ['not a multiple of 20', L(2, 'multiple'), RED]]} />
      <Sign x={XS} y={471} start={L(2, 'twenty')} />
      {/* the voice says "fourteen" 14 frames before its whisper frame (read off the waveform) */}
      {row(525, '14', L(2, 'fourteen') - 14, '> 1332', L(2, 'over'))}
      <Line x={X3} y={525} size={52} parts={[['over the total', L(2, 'over'), RED]]} />
      <Sign x={XS} y={561} start={L(2, 'total')} />
      {row(615, '12', L(3, 'twelve'), '= 1212', L(3, 'one thousand'))}
      <Line x={X3} y={615} size={52} parts={[['120 left', L(3, 'one hundred'), OK], ['= 20 × 6', L(3, 'twenty times'), OK]]} />
      <Sign x={XS} y={651} start={L(3, 'six')} ok />
      {SETS.map((t, k) => <Cards key={t} x={60 + k * 330} y={730} items={trio(t, L(3, 'same') + k * 6)} />)}
      <Chip x={1080} y={742} start={L(4, 'when the carrying', 2)} color={MID} soft size={50}>when carrying gets confusing</Chip>
    </>
  );
};

// ---------- traps: chip row on top, the right sets on the left, the wrong idea on the right ----------
const makeTrap = (k: number): SceneComponent => ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const f = useCurrentFrame();
  const TX = 780, Y0 = 285;
  const left = (n: number) => SETS.slice(0, n).map((t, i) => <Cards key={t} x={160} y={Y0 + i * 130} items={trio(t, -99)} size={110} />);
  const merge = k === 3 ? ease(f, L(0, 'same'), 20) : 0;
  const p2 = (i: number) => ({ left: TX + 440 + i * 134 + ((1 - i) * 134 - 440 - i * 134) * merge, top: 420 });
  return (
    <>
      <ChoiceRow x={160} y={150} red={k ? k + 1 : 0} />
      {k === 0 && (
        <>
          {left(2)}
          <div style={{ position: 'absolute', left: 148, top: Y0 + 252, width: 378, height: 134, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 28 }} />
          <Cards x={160} y={Y0 + 264} items={trio('765', L(0, 'seven'), L(0, 'six'), L(0, 'five'))} size={110} />
          <Line x={TX} y={Y0} parts={[['one pair missed', -99, RED]]} size={66} />
          <Line x={TX} y={Y0 + 285} parts={[[<>← <span style={{ color: MID }}>6</span> fits between 7 and 5</>, L(0, 'six')]]} size={62} />
        </>
      )}
      {k === 1 && (
        <>
          {left(3)}
          <Line x={TX} y={Y0} parts={[['one set too many', -99, RED]]} size={66} />
          {/* "six, six, six": two of the three share a whisper frame; real onsets read off the waveform */}
          <Cards x={TX} y={Y0 + 120} items={trio('666', L(0, 'six') + 4, L(0, 'six') + 12, L(0, 'six') + 19)} size={130} />
          <Line x={TX} y={Y0 + 290} parts={[['666 + 666 = 1332', L(0, 'total')]]} size={62} />
          <Chip x={TX} y={Y0 + 390} start={L(0, 'digits')} color={RED} soft size={56}>the digits repeat</Chip>
        </>
      )}
      {k === 2 && (
        <>
          {left(3)}
          <Line x={TX} y={Y0} parts={[['two pairs too many', -99, RED]]} size={66} />
          {([['11', '1', 'eleven', 'one'], ['10', '2', 'ten', 'two']] as const).map(([a, b, wa, wb], i) => (
            <div key={a}>
              <Cards x={TX} y={Y0 + 110 + i * 150} items={[[a, L(0, wa)]]} colors={[BIG]} size={120} />
              <Line x={TX + 145} y={Y0 + 130 + i * 150} parts={[['+', L(0, wb)]]} size={64} />
              <Cards x={TX + 210} y={Y0 + 110 + i * 150} items={[[b, L(0, wb)]]} colors={[SML]} size={120} />
              <Line x={TX + 360} y={Y0 + 130 + i * 150} parts={[['= 12', L(0, wb)]]} size={64} />
              <Sign x={TX + 118} y={Y0 + 114 + i * 150} start={L(0, 'not')} />
            </div>
          ))}
          <Chip x={TX} y={Y0 + 415} start={L(0, 'not')} color={RED} soft size={56}>11 and 10 are not digits</Chip>
        </>
      )}
      {k === 3 && (
        <>
          {left(3)}
          <Line x={TX} y={Y0} parts={[['every pair counted twice', -99, RED]]} size={66} />
          {(['three', 'nine'] as const).map((w, i) => {
            const s = L(0, i ? 'three and nine' : 'three and', i ? 2 : 0);
            return f >= s && <div key={w} style={{ position: 'absolute', ...p2(i), ...cardStyle(i ? BIG : SML, 122), transform: `scale(${pop(f, s)})` }}>{i ? 9 : 3}</div>;
          })}
          <Cards x={TX} y={420} items={[['9', L(0, 'nine')], ['3', L(0, 'three')]]} colors={[BIG, SML]} size={122} />
          <Chip x={TX} y={590} start={L(0, 'same')} color={OK} soft size={56}>the same set</Chip>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const NewTotal: React.FC<{ s9?: number; sa?: number; sb?: number; st?: number; sq?: number }> = ({ s9 = -99, sa, sb, st, sq = -99 }) => (
  <>
    <QCard w={1290} sz={52} total="1453" st={st} sq={sq} />
    <Pool y={465} s={-99} s9={s9} />
    <Frames x={60} y={580} total="1453" sa={sa} sb={sb} st={st} size={120} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <NewTotal s9={wf(scene, 0, 'from one')} sa={wf(scene, 0, 'largest')} sb={wf(scene, 0, 'smallest')} st={wf(scene, 1, 'one thousand')} sq={wf(scene, 1, 'how many')} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <NewTotal />
    <Countdown scene={scene} seconds={5} x={1625} y={480} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, nth);
  const f = useCurrentFrame();
  const L1 = scene.lines[1].from, L3 = scene.lines[3].from;
  const seven = L(2, 'seven'), ans = L(5, 'two');
  return (
    <>
      <Board sum="1453" top={withMid(TOPW, '7', seven)} bot={withMid(BOTW, '7', seven)}
        hl={[{ c: 2, s: -99, e: L1 }, { c: 0, s: L1, e: L(1, 'tens') }, { c: 1, s: L(1, 'tens'), e: L3 }, { c: 1, r: 2, s: L(1, 'five'), e: scene.lines[2].from }]}>
        <ColLabel c={2} s={-99} e={L1}>ones</ColLabel>
        <ColLabel c={0} s={L1} e={L(1, 'tens')}>hundreds</ColLabel>
        <ColLabel c={1} s={L(1, 'tens')} e={L3}>tens</ColLabel>
        <Carry c={1} s={L(1, 'carried')} />
        <Carry c={2} s={L(2, 'carried')} />
      </Board>
      {f < L1 && (
        <>
          <Line x={RX} y={180} parts={[[B, L(0, 'big')], ['+', L(0, 'plus')], [S, L(0, 'small')], ['ends in 3', L(0, 'ends')]]} />
          <Line x={RX} y={290} parts={[[<>{B} is at least 3</>, L(0, 'big is')]]} />
          <Line x={RX} y={420} parts={[['3', L(0, 'three is')], ['too little', L(0, 'too little'), RED]]} size={64} />
          <Strike x={RX - 8} y={464} w={54} start={L(0, 'too little')} />
          <Line x={RX} y={520} parts={[['23', L(0, 'twenty')], ['too big', L(0, 'too big'), RED]]} size={64} />
          <Strike x={RX - 8} y={566} w={90} start={L(0, 'too big')} />
          <Line x={RX} y={620} parts={[['13', L(0, 'thirteen'), OK]]} size={64} />
        </>
      )}
      {f >= L1 && <Line x={RX} y={170} parts={[[<>{BS} = 13</>, -99]]} />}
      <Line x={1440} y={170} parts={[[<>{M} = 7</>, seven]]} box={MID} />
      {f >= L1 && f < L3 && (
        <>
          <Line x={RX} y={280} parts={[['14 hundreds', L(1, 'fourteen')], ['= 13 + 1', L(1, 'one')], ['(1 carried)', L(1, 'one'), HL]]} />
          <Line x={RX} y={390} parts={[['tens:', L(1, 'tens'), HL], ['column makes 15', L(1, 'made')]]} />
          <Line x={RX} y={500} parts={[['15 − 1', L(2, 'one')], ['= 14', L(2, 'fourteen')], [<>= 2 × {M}</>, L(2, 'fourteen')]]} />
        </>
      )}
      {f >= L3 && (
        <>
          <Cards x={RX} y={290} items={trio('974', L(3, 'nine'), L(3, 'nine'), L(3, 'four'))} size={110} />
          <Cards x={RX} y={420} items={trio('875', L(3, 'eight'), L(3, 'eight'), L(3, 'five'))} size={110} />
          <Cards x={RX} y={550} items={trio('776', L(3, 'seven and'), L(3, 'seven and'), L(3, 'six'))} size={110} />
          <Sign x={RX + 410} y={605} start={L(3, 'fails')} />
          <Chip x={RX} y={690} start={L(3, 'already')} color={RED} soft>7 is already the middle</Chip>
          <Badge x={1580} y={440} value="2" start={ans} />
        </>
      )}
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p: string) => wf(scene, i, p);
  const o = L(1, 'outer'), m = L(1, 'middle column');
  return (
    <>
      <Board y={290} hl={[{ c: 0, s: o, e: m }, { c: 2, s: o, e: m }, { c: 1, s: m }]} />
      <Line x={RX} y={200} parts={[['The big idea', L(0, 'big idea'), BIG]]} size={72} />
      <Line x={RX} y={320} parts={[['Let each column tell you something', L(0, 'let each')]]} size={54} />
      <Line x={RX} y={450} parts={[['outer columns:', o, HL], [BS, L(1, 'big')]]} />
      <Line x={RX} y={550} parts={[['middle column:', m, HL], [<span key="m" style={{ color: MID }}>middle digit</span>, L(1, 'middle digit')]]} />
      <Chip x={RX} y={680} start={L(2, 'try your')} color={BIG} size={56}>Try your own 3 digits!</Chip>
      <SignOff start={L(2, 'until')} text="Until the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  sol1: Sol1, 'sol1-ones': Ones, 'sol1-tens': Tens, 'sol1-list': List,
  sol2: Sol2, 'sol2-fit': Fit, traps: makeTrap(0), 'traps-c': makeTrap(1), 'traps-d': makeTrap(2), 'traps-e': makeTrap(3),
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): face-down cards over the total. No digit filled in, all one colour.
export const Thumb: React.FC = () => {
  const row = <div style={{ display: 'flex', gap: 14 }}>{range(3).map((i) => <div key={i} style={cardStyle(NEU, 145)}>?</div>)}</div>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Crack', 'the', <span key="d" style={{ color: BIG }}>Digits</span>]}>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 18 }}>
        {row}
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', right: '100%', marginRight: 18, top: 0, fontSize: 120, fontWeight: 900, lineHeight: '145px' }}>+</div>
          {row}
        </div>
        <div style={{ width: 580, height: 10, background: C.ink, borderRadius: 5 }} />
        <div style={{ fontSize: 190, fontWeight: 900, lineHeight: 1, letterSpacing: 12 }}>1332</div>
      </div>
    </ThumbFrame>
  );
};
