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

export const SLUG = '2026-12-24-cubes-sum-by-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- shared pieces ----------
const SUM = T`1^3 + 2^3 + 3^3 + \cdots + 100^3`;
/** Remainder colours: 0 grey, 1 green, 6 violet; the others (variant) ink blue. */
const rcol = (r: number) => (r === 0 ? MET : r === 1 ? GRN : r === 6 ? VIO : C.blue);

const TexC: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 64, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(-50%, ${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.6, textAlign: 'center', ...fadeUp(f, 0, 8) }}>
      What is the {mk(m1, 'remainder')} when <Tex tex={SUM} size={sz + 8} /> is {mk(m2, <>divided by <Tex tex="7" size={sz} /></>)}?
    </div>
  );
};

const VAL = ['0', '1', '2', '3', '5'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ y: number; x?: number; size?: number; pulses?: number[]; greenAt?: number; redAt?: [number, number, number?] }> = ({ y, x = 960, size = 56, pulses = [], greenAt = INF, redAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 26, whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = !!redAt && redAt[0] === i && f >= redAt[1] && f < (redAt[2] ?? INF);
        const bg = green ? OK : red ? RED : C.card;
        return (
          <div key={i} style={{ background: bg, color: green || red ? '#fff' : INK, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** One number's tile: n³, up to two working rows, and its remainder in a circle. */
const Tile: React.FC<{ x: number; y: number; w?: number; n: number; start: number; rows?: [string, number][]; r?: number; rAt?: number; grey?: number; h?: number }> = ({ x, y, w = 232, n, start, rows = [], r, rAt = INF, grey = INF, h = 320 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = ease(f, grey, 12);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: '4px solid #cfd4e2', borderRadius: 22, boxShadow: '0 4px 12px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - 0.65 * g), filter: `grayscale(${g})`, transform: `scale(${Math.min(1.05, pop(f, start))})` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center' }}><Tex tex={`${n}^3`} size={56} /></div>
      {rows.map(([t, s], i) => (
        <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 84 + i * 56, textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', color: i ? C.muted : INK, opacity: ease(f, s, 6) }}>{t}</div>
      ))}
      {r !== undefined && f >= rAt && (
        <div style={{ position: 'absolute', left: w / 2 - 48, bottom: 8, width: 88, height: 88, borderRadius: '50%', background: rcol(r), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${Math.min(1.12, pop(f, rAt))})` }}>{r}</div>
      )}
    </div>
  );
};
const colX = (i: number) => 210 + i * 250;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <TexC x={960} y={270} tex={SUM} start={-20} size={120} />
    <Chip x={960} y={500} center start={wf(scene, 0, 'seven') - 6} color={VIO} size={96}>÷ 7</Chip>
    <Label x={960} y={710} start={wf(scene, 0, 'left')} size={80} weight={900} color={RED}>left over: ?</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = sq(scene, 2, 'one two three hundred');
  const parts: Part[] = [[T`1^3`, s[0]], [T`+\ 2^3`, s[1]], [T`+\ 3^3`, s[2]], [T`+ \cdots + 100^3`, s[3]]];
  const pulses = sq(scene, 4, 'zero one two three five');
  return (
    <>
      <QCard y={180} w={1800} sz={60} m1={wf(scene, 3, 'remainder')} m2={wf(scene, 3, 'divided')} />
      <EqSplit x={960} y={485} center parts={parts} size={80} color={VIO} />
      <ChoiceRow y={680} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 0, 'three cubed');
  const eq = wf(scene, 0, 'twenty-seven');
  const rem = wf(scene, 1, 'take out');
  const gone = wf(scene, 1, 'sevens', 0, 10);
  const six = wf(scene, 1, 'six');
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={170} start={wf(scene, 0, 'number times')} end={t3} size={60}>cube: number × itself × itself</Label>
      <EqSplit x={960} y={160} center parts={[[T`3^3`, t3], [T`= 3 \times 3 \times 3`, t3 + 14], [T`= 27`, eq]]} size={84} />
      {Array.from({ length: 27 }, (_, k) => {
        const row = Math.floor(k / 7), col = k % 7;
        const s = L2 + 4 + k * 2;
        if (f < s) return null;
        const full = row < 3;
        const g = full ? ease(f, gone + row * 8, 10) : 0;
        const left = !full && f >= six;
        return <div key={k} style={{ position: 'absolute', left: 420 + col * 110, top: 360 + row * 105, width: 76, height: 76, borderRadius: '50%', background: full ? (g > 0.5 ? '#cfd4e2' : C.blue) : left ? GRN : C.blue, opacity: ease(f, s, 5), transform: `scale(${left ? Math.min(1.15, pop(f, six)) : 1})` }} />;
      })}
      {[0, 1, 2].map((r) => <Label key={r} x={1320} y={366 + r * 105} start={gone + r * 8} size={56} color={MET}>7</Label>)}
      <Label x={1520} y={470} start={rem} size={52} color={C.muted}>take out 7s</Label>
      <Chip x={1450} y={680} center start={six} color={GRN} size={60}>6 left over</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1220} sz={54} />
    <ChoiceRow x={670} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the cycle ----------
const Blocks: React.FC<{ x: number; y: number; sevens: number; start: number; drop: number; name: string }> = ({ x, y, sevens, start, drop, name }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = ease(f, drop, 20);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, alignItems: 'center', opacity: ease(f, start, 8) }}>
      <div style={{ width: 130, fontSize: 52, fontWeight: 900 }}>{name}</div>
      {Array.from({ length: sevens }, (_, i) => (
        <div key={i} style={{ width: 210, height: 96, borderRadius: 16, background: '#cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: INK, opacity: 1 - 0.85 * d, transform: `translateY(${d * 50}px)` }}>7</div>
      ))}
      <div style={{ width: 170, height: 96, borderRadius: 16, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>left</div>
    </div>
  );
};

const Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const over = wf(scene, 0, 'left over');
  const drop = wf(scene, 1, 'never change');
  const w2 = { one: wf(scene, 2, 'one cubed'), two: wf(scene, 2, 'two cubed'), is8: wf(scene, 2, 'eight'), more: wf(scene, 2, 'one more'), both: wf(scene, 2, 'leave one') };
  const t3 = wf(scene, 3, 'three cubed'), six3 = wf(scene, 3, 'six'), t4 = wf(scene, 3, 'four cubed'), n64 = wf(scene, 3, 'sixty-four'), n63 = wf(scene, 3, 'sixty-three'), one4 = wf(scene, 3, 'leaves one');
  const t5 = wf(scene, 4, 'five cubed'), n125 = wf(scene, 4, 'one hundred twenty-five'), six5 = wf(scene, 4, 'leaves six'), t6 = wf(scene, 4, 'six cubed'), n216 = wf(scene, 4, 'two hundred sixteen'), six6 = wf(scene, 4, 'leaves six', 1, 0, 1);
  const t7 = wf(scene, 5, 'seven cubed'), all7 = wf(scene, 5, 'sevens'), z7 = wf(scene, 5, 'zero');
  const t8 = wf(scene, 6, 'eight'), eq8 = wf(scene, 6, 'plus one'), like = wf(scene, 6, 'acts like');
  const rep = sq(scene, 7, 'one one six one six six zero');
  const Y1 = 160, Y2 = 510;
  const second = [1, 1, 6, 1, 6, 6, 0];
  return (
    <>
      <Win to={L[1]}>
        <TexC x={960} y={240} tex={SUM} start={0} size={110} end={over} />
        <Label x={960} y={260} start={over} size={80} weight={900} color={VIO}>keep only what's left over</Label>
        <div style={{ position: 'absolute', left: 610, top: 500, width: 700, height: 200, borderRadius: 30, border: `6px dashed ${GRN}`, opacity: ease(f, over - 20, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: GRN }}>leftovers</div>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Blocks x={360} y={260} sevens={3} start={L[1]} drop={drop} name="cube" />
        <Blocks x={360} y={470} sevens={2} start={L[1] + 8} drop={drop + 6} name="cube" />
        <Label x={960} y={700} start={wf(scene, 1, 'add up')} size={72} weight={900} color={GRN}>left + left</Label>
      </Win>
      <Win from={L[2]}>
        <Tile x={colX(0)} y={Y1} n={1} start={w2.one} rows={[['= 1', w2.one + 10]]} r={1} rAt={w2.both} />
        <Tile x={colX(1)} y={Y1} n={2} start={w2.two} rows={[['= 8', w2.is8], ['7 + 1', w2.more]]} r={1} rAt={w2.both} />
        <Tile x={colX(2)} y={Y1} n={3} start={t3} rows={[['= 27', t3 + 8], ['21 + 6', six3]]} r={6} rAt={six3} />
        <Tile x={colX(3)} y={Y1} n={4} start={t4} rows={[['= 64', n64], ['63 + 1', n63]]} r={1} rAt={one4} />
        <Tile x={colX(4)} y={Y1} n={5} start={t5} rows={[['= 125', n125], ['119 + 6', six5]]} r={6} rAt={six5} />
        <Tile x={colX(5)} y={Y1} n={6} start={t6} rows={[['= 216', n216], ['210 + 6', six6]]} r={6} rAt={six6} />
        <Tile x={colX(6)} y={Y1} n={7} start={t7} rows={[['= 343', t7 + 10], ['49 × 7', all7]]} r={0} rAt={z7} />
        {second.map((r, i) => (
          <Tile key={i} x={colX(i)} y={Y2} h={240} n={8 + i} start={i === 0 ? t8 : rep[i]} r={r} rAt={i === 0 ? like : rep[i]} />
        ))}
        <TexC x={1180} y={530} tex={T`8 = 7 + 1`} start={eq8} end={L[7]} size={72} />
        <TexC x={1180} y={650} tex={T`8 \times 8 \times 8 \ \text{acts like}\ 1 \times 1 \times 1`} start={like} end={L[7]} size={60} />
        <Label x={960} y={775} start={L[7] + 4} size={56} color={VIO} weight={900}>repeats every 7 numbers</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: add ----------
const R7 = [1, 1, 6, 1, 6, 6, 0];
const AddUp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = sq(scene, 0, 'one one six one six six zero');
  const t21 = wf(scene, 0, 'twenty-one');
  const e21 = wf(scene, 1, 'three sevens');
  const nil = wf(scene, 1, 'nothing');
  const fit = wf(scene, 2, 'full cycles');
  const m = wf(scene, 2, 'seven times'), m14 = wf(scene, 2, 'fourteen'), m98 = wf(scene, 2, 'ninety-eight');
  const grey = wf(scene, 3, 'nothing');
  const n99 = wf(scene, 3, 'ninety-nine cubed'), n100 = wf(scene, 3, 'one hundred cubed');
  const lineUp = wf(scene, 4, 'start a new'), like = wf(scene, 4, 'act like'), each = wf(scene, 4, 'each one', 0);
  const one = wf(scene, 4, 'leaves one', 1);
  const reveal = L[6];
  const mv = ease(f, lineUp, 24);
  const x99 = 1220 + (760 - 1220) * mv, x100 = 1560 + (1160 - 1560) * mv;
  const y99 = 270 + (500 - 270) * mv;
  return (
    <>
      <Win to={L[2]}>
        {R7.map((r, i) => <Tile key={i} x={colX(i)} y={180} h={200} n={i + 1} start={-10} r={r} rAt={-10} grey={nil} />)}
        <EqSplit x={960} y={440} center size={80} parts={[...R7.map((r, i): Part => [`${i ? '+\\ ' : ''}${r}`, w[i]]), [T`= 21`, t21]]} />
        <TexC x={960} y={580} tex={T`21 = 3 \times 7`} start={e21} size={80} />
        <Chip x={960} y={730} center start={nil} color={MET} size={60}>a full cycle leaves 0</Chip>
      </Win>
      <Win from={L[2]} to={L[4]}>
        {Array.from({ length: 14 }, (_, row) => {
          const s = fit + 12 + row * 5;
          if (f < s) return null;
          const g = ease(f, grey + row, 8);
          return (
            <div key={row} style={{ position: 'absolute', left: 160, top: 140 + row * 49, display: 'flex', gap: 6, opacity: ease(f, s, 6) }}>
              {R7.map((r, i) => <div key={i} style={{ width: 70, height: 41, borderRadius: 8, background: g > 0.5 ? '#cfd4e2' : rcol(r) }} />)}
            </div>
          );
        })}
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={1260} y={270} start={fit} size={64}>cycles of 7 in 100?</Label>
        <EqSplit x={1260} y={440} center size={96} parts={[[T`7 \times`, m], [T`14`, m14], [T`= 98`, m98]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Label x={1260} y={680} start={grey} size={60} color={MET}>first 98 cubes leave 0</Label>
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Tile x={x99} y={y99} h={240} n={99} start={n99} r={1} rAt={one} />
        <Tile x={x100} y={y99} h={240} n={100} start={n100} r={1} rAt={one} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <Tile x={760} y={180} h={240} n={1} start={like} r={1} rAt={like + 8} />
        <Tile x={1160} y={180} h={240} n={2} start={like + 6} r={1} rAt={like + 14} />
        <Label x={1500} y={440} start={each} size={52} color={VIO}>new cycle</Label>
      </Win>
      <Win from={L[5]}>
        <Tile x={660} y={170} h={240} n={99} start={L[5]} r={1} rAt={L[5]} />
        <Tile x={1260} y={170} h={240} n={100} start={L[5]} r={1} rAt={L[5]} />
        <EqSplit x={960} y={470} center size={110} parts={[['1', wf(scene, 5, 'one')], [T`+\ 1`, wf(scene, 5, 'one', 0, 0, 1)], [T`= 2`, reveal]]} lastColor={f >= reveal ? OK : undefined} />
        <ChoiceRow y={710} greenAt={wf(scene, 6, 'choice')} />
      </Win>
      <Confetti x={960} y={520} start={reveal} seed={7} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: the cube formula ----------
const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const nine = wf(scene, 1, 'nine'), sq1 = wf(scene, 1, "that's one");
  const t3 = wf(scene, 2, 'add three'), t36 = wf(scene, 2, 'thirty-six'), sq2 = wf(scene, 2, "that's one"), always = wf(scene, 2, 'always');
  const add = wf(scene, 3, 'add the'), pairs = wf(scene, 3, 'fifty pairs'), p101 = wf(scene, 3, 'one hundred one'), tot = wf(scene, 3, 'five thousand');
  const sum = wf(scene, 4, 'five thousand'), rem = wf(scene, 4, 'remainders');
  const m = wf(scene, 5, 'seven times'), e47 = wf(scene, 5, 'five thousand'), lv3 = wf(scene, 5, 'leaves three');
  const extra = wf(scene, 6, 'extra'), only = wf(scene, 6, 'only add'), sqr = wf(scene, 6, 'square the'), n9 = wf(scene, 6, 'nine'), lv2 = wf(scene, 6, 'leaves two'), same = wf(scene, 6, 'same');
  const g = ease(f, only, 14);
  return (
    <>
      <Win to={L[3]}>
        <Chip x={960} y={140} center start={wf(scene, 0, 'another')} color={VIO} size={56}>Sum of cubes</Chip>
        <EqSplit x={960} y={300} center size={76} parts={[[T`1^3 + 2^3`, L[1]], [T`= 9`, nine], [T`= (1+2)^2`, sq1]]} />
        <EqSplit x={960} y={440} center size={76} parts={[[T`1^3 + 2^3 + 3^3`, t3], [T`= 36`, t36], [T`= (1+2+3)^2`, sq2]]} />
        <TexC x={960} y={640} tex={T`1^3 + 2^3 + \cdots + n^3 = (1 + 2 + \cdots + n)^2`} start={always} size={72} color={VIO} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <TexC x={960} y={160} tex={T`1 + 2 + 3 + \cdots + 100`} start={add} size={84} />
        <TexC x={960} y={330} tex={T`1 + 100 = 101`} start={pairs} />
        <TexC x={960} y={430} tex={T`2 + 99 = 101`} start={pairs + 10} />
        <Label x={960} y={505} start={pairs + 18} size={56} color={C.muted}>...</Label>
        <TexC x={960} y={590} tex={T`50 + 51 = 101`} start={p101} />
        <EqSplit x={960} y={720} center size={84} color={VIO} parts={[[T`50 \times 101`, p101 + 20], [T`= 5050`, tot]]} />
      </Win>
      <Win from={L[4]} to={L[7]}>
        <EqSplit x={960} y={160} center size={96} parts={[[T`\text{our sum}`, L[4]], [T`= 5050^2`, sum]]} />
        <Label x={960} y={320} start={rem} end={m} size={60} color={VIO}>only remainders matter</Label>
        <EqSplit x={960} y={320} center size={72} parts={[[T`7 \times 721`, m], [T`= 5047`, e47]]} />
        <EqSplit x={960} y={460} center size={80} parts={[
          [T`5050`, wf(scene, 5, 'five thousand fifty')],
          [T`=`, lv3],
          [<span key="s" style={{ opacity: 1 - 0.65 * g }}><Tex tex={T`5047`} size={80} color={g > 0.5 ? MET : INK} /></span>, lv3],
          [<Tex key="r" tex={T`+\ 3`} size={80} color={GRN} />, lv3],
        ]} />
        <Label x={960} y={580} start={extra} end={sqr} size={56} color={MET}>extra 7s only add more 7s</Label>
        <EqSplit x={960} y={580} center size={80} parts={[[T`3 \times 3`, sqr], [T`= 9`, n9], [T`= 7 + 2`, lv2]]} />
        <Chip x={960} y={730} center start={lv2} color={OK} size={60}>leaves 2{f >= same ? ' ✓' : ''}</Chip>
      </Win>
      <Win from={L[7]}>
        <Card x={310} y={190} w={1300} h={540} start={L[7]} color={VIO} />
        <Label x={960} y={240} start={L[7]} size={76} weight={900} color={VIO}>When to use it?</Label>
        <Label x={960} y={400} start={wf(scene, 7, 'cubes start')} size={64}>✓ the cubes start at 1</Label>
        <Label x={960} y={520} start={wf(scene, 7, 'you know')} size={64}>✓ you know the formula</Label>
        <TexC x={960} y={620} tex={T`(1 + 2 + \cdots + n)^2`} start={wf(scene, 7, 'formula')} size={64} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ start: number; text: string }> = ({ start, text }) => <Label x={960} y={330} start={start} size={64} weight={900} color={RED}>{text}</Label>;
const Traps: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const s98 = wf(scene, 0, 'ninety-eight'), two = wf(scene, 0, 'last two');
  const only = wf(scene, 1, 'only one'), forg = wf(scene, 1, 'forgets');
  const forgot = wf(scene, 2, 'forgot'), upto = wf(scene, 2, 'one plus'), lv3 = wf(scene, 2, 'leaves three');
  const sqd = wf(scene, 3, 'squared'), inst = wf(scene, 3, 'instead');
  const cyc = wf(scene, 4, 'cycle'), nil = wf(scene, 4, 'nothing'), lt = wf(scene, 4, 'last two'), o1 = wf(scene, 4, 'one and'), o4 = wf(scene, 4, 'four'), five = wf(scene, 4, 'five');
  return (
    <>
      <Win to={L[1]}><ChoiceRow y={170} redAt={[0, wf(scene, 0, 'choice')]} /></Win>
      <Win from={L[1]} to={L[2]}><ChoiceRow y={170} redAt={[1, wf(scene, 1, 'choice')]} /></Win>
      <Win from={L[2]}><ChoiceRow y={170} redAt={[3, wf(scene, 2, 'choice'), L[3]]} /></Win>
      <Win from={L[3]}><ChoiceRow y={170} redAt={[4, wf(scene, 3, 'choice')]} /></Win>
      <Win to={L[1]}>
        <Head start={s98} text="stops at 98" />
        <TexC x={680} y={520} tex={T`1^3 + 2^3 + \cdots + 98^3`} start={s98} size={76} />
        <TexC x={680} y={650} tex={T`\text{leaves } 0`} start={s98 + 14} size={64} color={MET} />
        <Card x={1180} y={480} w={540} h={160} start={two} />
        <TexC x={1450} y={515} tex={T`99^3 + 100^3`} start={two} size={72} color={RED} />
        <Label x={1450} y={670} start={wf(scene, 0, 'still count')} size={56} color={RED}>left out!</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Head start={only} text="only the last cube" />
        <TexC x={700} y={530} tex={T`99^3`} start={forg} size={110} color={MET} />
        <Label x={700} y={690} start={forg} size={56} color={RED}>forgotten</Label>
        <TexC x={1220} y={530} tex={T`100^3`} start={only} size={110} />
        <Label x={1220} y={690} start={only + 14} size={60}>leaves 1</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Head start={forgot} text="forgot to cube" />
        <EqSplit x={960} y={480} center size={80} parts={[[T`1 + 2 + \cdots + 100`, upto], [T`= 5050`, upto + 30]]} />
        <EqSplit x={960} y={650} center size={80} parts={[[T`5050 = 5047 + 3`, lv3 - 8]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Head start={sqd} text="squared, not cubed" />
        <TexC x={960} y={520} tex={T`1^2 + 2^2 + \cdots + 100^2`} start={inst} size={90} />
      </Win>
      <Win from={L[4]}>
        <Label x={960} y={320} start={cyc} size={56} color={C.muted}>square remainders, one cycle</Label>
        <EqSplit x={960} y={420} center size={72} parts={[[T`1+4+2+2+4+1+0 = 14`, cyc + 10], [T`= 2 \times 7`, nil]]} />
        <TexC x={680} y={570} tex={T`99^2 \to 1`} start={o1} size={72} />
        <TexC x={1240} y={570} tex={T`100^2 \to 4`} start={o4} size={72} />
        <Label x={960} y={540} start={lt} end={o1} size={52} color={C.muted}>last two</Label>
        <EqSplit x={960} y={700} center size={90} color={RED} parts={[[T`1 + 4`, five - 8], [T`= 5`, five]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VSUM = T`1^3 + 2^3 + \cdots + 52^3`;
const VCard: React.FC<{ x?: number; w?: number; t1?: number; t2?: number }> = ({ x = 960, w = 1500, t1 = 0, t2 = 0 }) => (
  <>
    <Card x={x - w / 2} y={200} w={w} h={470} start={0} color={VIO} />
    <TexC x={x} y={250} tex={VSUM} start={t1} size={92} />
    <Chip x={x} y={420} center start={t2} color={VIO} size={72}>÷ 5</Chip>
    <Label x={x} y={560} start={t2 + 6} size={64} weight={900} color={RED}>remainder = ?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => <VCard t1={wf(scene, 0, 'take')} t2={wf(scene, 1, 'divided')} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={670} w={1180} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const V5 = [[1, 1], [8, 3], [27, 2], [64, 4], [125, 0]];
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = sq(scene, 0, 'one three two four zero');
  const t10 = wf(scene, 1, 'ten'), nil = wf(scene, 1, 'nothing');
  const c10 = wf(scene, 2, 'ten cycles'), c50 = wf(scene, 2, 'fifty'), n51 = wf(scene, 2, 'fifty-one'), l1 = wf(scene, 2, 'leaves one'), n52 = wf(scene, 2, 'fifty-two'), l3 = wf(scene, 2, 'leaves three');
  const reveal = L[4];
  return (
    <>
      <Win to={L[2]}>
        {V5.map(([c, r], i) => <Tile key={i} x={460 + i * 250} y={180} n={i + 1} start={wf(scene, 0, 'first five') + i * 6} rows={[[`= ${c}`, wf(scene, 0, 'first five') + i * 6]]} r={r} rAt={w[i]} grey={nil} />)}
        <EqSplit x={960} y={560} center size={80} parts={[[T`1+3+2+4+0`, L[1]], [T`= 10`, t10], [T`= 2 \times 5`, t10 + 14]]} />
        <Chip x={960} y={720} center start={nil} color={MET} size={60}>a full cycle leaves 0</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={960} y={220} center size={96} parts={[[T`10 \times 5`, c10], [T`= 50`, c50]]} />
        <Tile x={700} y={430} h={300} n={51} start={n51} r={1} rAt={l1} />
        <Tile x={1220} y={430} h={300} n={52} start={n52} r={3} rAt={l3} />
      </Win>
      <Win from={L[3]}>
        <Tile x={660} y={170} h={240} n={51} start={L[3]} r={1} rAt={L[3]} />
        <Tile x={1260} y={170} h={240} n={52} start={L[3]} r={3} rAt={L[3]} />
        <EqSplit x={960} y={520} center size={120} parts={[['1', wf(scene, 3, 'one')], [T`+\ 3`, wf(scene, 3, 'three')], [T`= 4`, reveal + 3]]} lastColor={f >= reveal ? OK : undefined} />
      </Win>
      <Confetti x={960} y={580} start={reveal + 3} seed={11} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={220} center start={wf(scene, 0, 'find')} color={VIO} size={72}>1. find the cycle</Chip>
    <Chip x={960} y={420} center start={wf(scene, 0, 'add up')} color={GRN} size={72}>2. add one cycle</Chip>
    <Chip x={960} y={620} center start={wf(scene, 0, 'then add')} color={C.blue} size={72}>3. add what's left over</Chip>
    <SignOff start={at(scene, 1)} text="Go hunt for a cycle!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cycle': Cycle,
  'sol1-add': AddUp,
  sol2: Formula,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 · Level 5" lines={['Too Big', <span key="t" style={{ color: C.violet }}>to Add?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <Tex tex={T`1^3 + 2^3 + \cdots + 100^3`} size={58} />
      <div style={{ background: C.violet, color: '#fff', borderRadius: 40, padding: '20px 70px', fontSize: 120, fontWeight: 900 }}>÷ 7</div>
      <div style={{ fontSize: 200, fontWeight: 900, color: C.red, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);
