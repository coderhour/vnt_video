import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLUE, Card, Chime, ChoiceRow, DT, ERR, Fx, GREY, GRN, MarkIcon, OK, Rw, SLUG, TICK, Tag, VIO, Vis, X } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame where the spoken phrase starts in line i (nth occurrence); throws if missing. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const am = (s: string | number) => tc(AMB, s);

// ---------- shared figures ----------
type StairProps = {
  cx: number; base: number; d: string[]; w?: number; h?: number; size?: number; gap?: number; step?: number;
  color?: string | string[]; start?: number | number[]; border?: string; dashed?: boolean; o?: number;
};
const stairX = (cx: number, n: number, i: number, w: number, gap: number) => cx + (i - (n - 1) / 2) * (w + gap);
const Stair: React.FC<StairProps> = ({ cx, base, d, w = 110, h = 130, size = 84, gap = 14, step = 36, color = BLUE, start, border, dashed, o = 1 }) => (
  <>
    {d.map((t, i) => (
      <DT key={i} x={stairX(cx, d.length, i, w, gap)} y={base - i * step} w={w} h={h} size={size} t={t} o={o}
        color={Array.isArray(color) ? color[i] : color} start={Array.isArray(start) ? start[i] : start} border={border} dashed={dashed} />
    ))}
  </>
);
const Q5 = ['?', '?', '?', '?', '?'];

/** A set of digits in a coloured rounded box: left edge x, centre y. */
const SetChip: React.FC<{ x: number; y: number; d: string[]; color: string; start?: number; dashed?: boolean }> = ({ x, y, d, color, start, dashed }) => {
  const f = useCurrentFrame();
  const a = start === undefined ? 1 : ease(f, start, 10);
  if (a < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 41, height: 82, boxSizing: 'border-box', padding: '3px 10px', display: 'flex', gap: 6, alignItems: 'center', borderRadius: 18, background: dashed ? 'rgba(239,67,67,0.06)' : `${color}26`, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: a, whiteSpace: 'nowrap' }}>
      {d.map((t, i) => (
        <div key={i} style={{ width: 52, height: 66, borderRadius: 12, background: '#fff', color: BLUE, fontSize: 52, fontWeight: 900, lineHeight: '66px', textAlign: 'center' }}>{t}</div>
      ))}
    </div>
  );
};

/** Text at (x, y): left edge / middle, or centred with `c`. */
const T: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, c, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', whiteSpace: 'nowrap' }}>
    <Fx start={start} end={end} style={{ fontSize: size, fontWeight: 900, color }}>{children}</Fx>
  </div>
);
/** A boxed label centred at (x, y). */
const Box: React.FC<{ x: number; y: number; w: number; color: string; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w, color, start, size = 54, children }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - 38, width: w }}>
    <Fx start={start} style={{ display: 'block', textAlign: 'center', background: `${color}22`, border: `4px solid ${color}`, borderRadius: 20, fontSize: size, fontWeight: 900, color: C.ink, lineHeight: '68px' }}>{children}</Fx>
  </div>
);
/** Amber extra blocks stacked on tile i of a 5- or 4-tile staircase. */
const Blocks: React.FC<{ n: number; i: number; len: number; cx: number; base: number; start: number; end?: number; o?: number }> = ({ n, i, len, cx, base, start, end, o: dim = 1 }) => {
  const f = useCurrentFrame();
  const o = dim * ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 6));
  if (o < 0.002) return null;
  const x = stairX(cx, len, i, 130, 20);
  const top = base - i * 40 - 75;
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x - 50, top: top - 6 - (k + 1) * 36, width: 100, height: 30, borderRadius: 8, background: AMB, opacity: o * ease(f, start + k * 3, 8) }} />
      ))}
    </>
  );
};
const BigStair: React.FC<{ cx: number; base: number; d: string[]; start?: number | number[]; color?: string | string[]; border?: string }> = (p) => (
  <Stair {...p} w={130} h={150} gap={20} step={40} size={p.d.some((t) => t.length > 1) ? 82 : 96} />
);

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number }> = ({ a = 1e9, b: bb = 1e9, c = 1e9 }) => (
  <>
    How many <Mark on={a}>five-digit</Mark> numbers have digits that get <Mark on={bb}>larger from left to right</Mark> and <Mark on={c}>add up to 20</Mark>?
  </>
);
const VPrompt = () => <>How many four-digit numbers have rising digits that add up to 16?</>;
const QCard: React.FC<{ size?: number; children: React.ReactNode }> = ({ size = 54, children }) => (
  <Card x={120} y={140} w={1680} start={-99} style={{ padding: '18px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.3, textWrap: 'balance' } as React.CSSProperties}>
    {children}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={520} y={150} w={880} start={-99} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900 }}>Rising digits</Card>
    <Stair cx={960} base={660} d={Q5} w={170} h={200} gap={24} step={44} size={130} dashed border={BLUE} start={[-99, 8, 16, 24, 32]} />
    <Tag x={960} y={738} c start={wf(scene, 0, 'twenty')} color={VIO} size={56}>sum = 20</Tag>
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard><Prompt a={wf(scene, 1, 'five digit')} b={wf(scene, 2, 'larger')} c={wf(scene, 2, 'add up')} /></QCard>
    <ChoiceRow cx={960} y={360} size={56} pulse={['five', 'six', 'seven', 'eight', 'twelve'].map((w) => wf(scene, 3, w))} />
    <Stair cx={960} base={720} d={Q5} w={130} h={150} gap={20} step={36} size={96} dashed border={BLUE} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const rep = wf(scene, 0, 'no repeats');
  const zero = wf(scene, 0, 'no zero');
  const p = ease(f, rep + 10, 16);
  const z = ease(f, zero + 6, 20);
  const BASE = 600;
  const x = (i: number) => stairX(1010, 5, i, 130, 20);
  const grey = p > 0.5;
  return (
    <Bg>
      <QCard size={54}><Prompt a={-99} b={-99} c={-99} /></QCard>
      <Vis b={l(1, 0)}>
        {['1', '3', '5', '7'].map((t, i) => (
          <DT key={t} x={x(i)} y={BASE - i * 36} w={130} h={150} size={96} t={t} />
        ))}
        <DT x={x(4)} y={BASE - 36 * (4 - p)} w={130} h={150} size={96} t={grey ? '7' : '8'} color={grey ? GREY : BLUE} bg={grey ? '#eceef3' : '#fff'} />
        <MarkIcon ok={false} x={x(4) + 40} y={BASE - 36 * 3 - 110} start={rep + 26} size={70} />
        <Tag x={x(4)} y={BASE - 10} c start={rep + 20} color={ERR} size={48}>no repeats</Tag>
        <DT x={x(0) - 200} y={BASE + 36 * z} w={130} h={150} size={96} t="0" color={GREY} bg="#eceef3" o={z} />
        <div style={{ position: 'absolute', left: x(0) - 280, top: BASE + 33, width: 160 * ease(f, zero + 30, 12), height: 8, background: ERR, borderRadius: 4 }} />
        <Tag x={x(0) - 200} y={BASE + 130} c start={zero + 36} color={ERR} size={48}>no zero</Tag>
      </Vis>
      <Vis a={l(1, 0)}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d, i) => (
          <DT key={d} x={960 + (i - 4) * 140} y={450} w={118} h={140} size={90} t={d} start={wf(scene, 1, 'from one') + i * 4} />
        ))}
        <Tag x={960} y={580} c start={wf(scene, 1, 'five different')} color={BLUE} size={56}>pick 5 different digits</Tag>
        <Tag x={960} y={700} c start={wf(scene, 1, 'sum')} color={VIO} size={56}>sum 20</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={180} w={1180} start={0} style={{ padding: '30px 40px', fontSize: 56, fontWeight: 600, lineHeight: 1.35 }}>
      <Prompt a={-99} b={-99} c={-99} />
    </Card>
    <ChoiceRow cx={690} y={620} size={56} starts={4} />
    <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
  </Bg>
);

// ---------- solution 1: sets ----------
const TableHead: React.FC<{ start: number }> = ({ start }) => (
  <>
    <T x={110} y={200} start={start} size={48} color={C.muted}>biggest digit</T>
    <T x={470} y={200} start={start} size={48} color={C.muted}>the others</T>
    <T x={1600} y={200} start={start} size={48} color={C.muted}>sets</T>
    <Fx start={start} style={{ position: 'absolute', left: 100, top: 238, width: 1720, height: 5, background: '#c9cfdb' }}>{null}</Fx>
  </>
);
const Sets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const like = wf(scene, 0, 'like');
  const order = ['six', 'one', 'nine', 'two', 'four'];
  const tl = WS(scene, 0);
  const afterLike = tl.findIndex(([w]) => w === 'like');
  const when = order.map((w) => scene.lines[0].from + tl.find(([x], k) => k > afterLike && x === w)![1]);
  const loose: [string, number, number][] = [['6', 480, 420], ['1', 720, 560], ['9', 960, 400], ['2', 1200, 570], ['4', 1440, 430]];
  const rank: Record<string, number> = { '1': 0, '2': 1, '4': 2, '6': 3, '9': 4 };
  const slide = ease(f, wf(scene, 1, 'order'), 26);
  return (
    <Bg>
      <Vis b={l(2, 0)}>
        <Tag x={960} y={180} c start={like - 20} end={l(1, 0)} color={BLUE} size={52}>any 5 different digits</Tag>
        {loose.map(([d, x, y], k) => (
          <DT key={`q${d}`} x={x} y={y} t="?" w={130} h={150} size={96} dashed border={BLUE} end={when[k]} start={4 + k * 4} />
        ))}
        {loose.map(([d, x, y], k) => (
          <DT key={d} x={x + (stairX(960, 5, rank[d], 130, 20) - x) * slide} y={y + (600 - rank[d] * 40 - y) * slide} t={d} w={130} h={150} size={96} start={when[k]} />
        ))}
        <T x={960} y={740} c start={wf(scene, 1, 'one two four six nine')} size={90} color={BLUE}>12469</T>
        <Tag x={960} y={195} c start={wf(scene, 1, 'so each')} color={VIO} size={56}>1 set → 1 number</Tag>
      </Vis>
      <Vis a={l(2, 0)}>
        <TableHead start={l(2, 0)} />
        {[0, 1, 2, 3, 4].map((r) => (
          <Fx key={r} start={wf(scene, 2, 'organized') + r * 5} style={{ position: 'absolute', left: 100, top: 345 + r * 100, width: 1720, height: 3, background: '#e1e5ee' }}>{null}</Fx>
        ))}
      </Vis>
    </Bg>
  );
};

// ---------- list20 ----------
const RY = (i: number) => 300 + 100 * i;
const SX = [760, 1160];
const ROWS: { big: string; add: number; sets: string[][] }[] = [
  { big: '9', add: 11, sets: [['1', '2', '3', '5']] },
  { big: '8', add: 12, sets: [['1', '2', '3', '6'], ['1', '2', '4', '5']] },
  { big: '7', add: 13, sets: [['1', '2', '4', '6'], ['1', '3', '4', '5']] },
  { big: '6', add: 14, sets: [['2', '3', '4', '5']] },
];
const List20: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const rowAt = [0, 2, 3, 4];
  const chipAt = [
    [wf(scene, 1, 'one two three five')],
    [wf(scene, 2, 'one two three six'), wf(scene, 2, 'one two four five')],
    [wf(scene, 3, 'one two four six'), wf(scene, 3, 'one three four five')],
    [wf(scene, 4, 'two three four five')],
  ];
  const countAt = [wf(scene, 1, 'one set'), wf(scene, 2, 'two sets'), wf(scene, 3, 'two sets'), wf(scene, 4, 'one set')];
  const only = wf(scene, 1, 'only');
  const grow = wf(scene, 1, 'grow');
  const six = wf(scene, 7, 'six');
  const chime = lineEnd(scene, 7);
  return (
    <Bg>
      <TableHead start={-99} />
      {ROWS.map((r, k) => {
        const li = rowAt[k];
        return (
          <div key={r.big}>
            <DT x={230} y={RY(k)} w={90} h={88} size={60} t={r.big} start={wf(scene, li, 'biggest digit')} />
            <T x={470} y={RY(k)} start={wf(scene, li, 'the other' + (k === 0 ? '' : 's'))} size={48}>add to {r.add}</T>
            {r.sets.map((s, j) => (
              <SetChip key={j} x={SX[j]} y={RY(k)} d={[...s, r.big]} color={GRN} start={chipAt[k][j]} />
            ))}
            <T x={1650} y={RY(k)} c start={countAt[k]} size={64} color={GRN}>{r.sets.length}</T>
          </div>
        );
      })}
      {/* row 9 work panel */}
      <Vis b={l(2, 0)}>
        <Vis b={only}>
          <Rw x={820} y={560} c><X tex={`${b(1)} + ${b(2)} + ${b(3)} + ${b(4)}`} size={88} start={wf(scene, 0, 'one two three four')} /><X tex="= 10" size={88} start={wf(scene, 0, 'ten')} /></Rw>
          <Box x={1420} y={560} w={160} color={AMB} start={wf(scene, 0, 'one more')} size={60}>+1</Box>
        </Vis>
        <Vis a={only}>
          {['1', '2', '3', '4'].map((d, i) => {
            const last = i === 3;
            const x = 540 + i * 270;
            const up = last ? ease(f, grow + 4, 14) : 0;
            return (
              <div key={d}>
                <DT x={x} y={660} w={130} h={150} size={96} t={up > 0.5 ? '5' : d} color={up > 0.5 ? GRN : BLUE} border={up > 0.5 ? GRN : undefined} />
                <T x={x} y={520} c start={last ? grow : wf(scene, 1, 'without') + i * 5} size={56} color={last ? AMB : GREY}>{last ? '+1' : `+1 → ${i + 2}`}</T>
                {!last && <MarkIcon ok={false} x={x - 32} y={752} start={wf(scene, 1, 'repeat') + i * 4} size={64} />}
              </div>
            );
          })}
          <Tag x={190} y={746} start={wf(scene, 1, 'repeat')} color={ERR} size={48}>repeats</Tag>
        </Vis>
      </Vis>
      {/* biggest digit 5: too small */}
      <Vis a={l(5, 0)}>
        <DT x={230} y={RY(4)} w={90} h={88} size={60} t="5" start={wf(scene, 5, 'biggest digit')} color={GREY} />
        <Rw x={760} y={RY(4)}><X tex="1 + 2 + 3 + 4 + 5 = 15" size={64} color={GREY} start={wf(scene, 5, 'one two three')} /></Rw>
        <Tag x={1552} y={RY(4) - 40} start={wf(scene, 5, 'too small')} color={ERR} size={48}>too small</Tag>
      </Vis>
      <Vis a={l(6, 0)}>
        <Rw x={110} y={800} gap={14}>
          <X tex="1" size={70} start={wf(scene, 6, 'one')} />
          <X tex="+\;2" size={70} start={wf(scene, 6, 'two')} />
          <X tex="+\;2" size={70} start={wf(scene, 6, 'two', 1)} />
          <X tex="+\;1" size={70} start={wf(scene, 6, 'one', 1)} />
          <X tex={`=${tc(OK, 6)}`} size={76} start={six} />
        </Rw>
        {f >= six && <Confetti x={440} y={740} start={six} seed={5} />}
        <ChoiceRow cx={1420} y={760} size={56} starts={l(6, 0)} lit={1} litAt={wf(scene, 7, 'choice b')} />
      </Vis>
      <Chime at={chime} />
    </Bg>
  );
};

// ---------- solution 2: staircase ----------
const BX = 500;
const BB = 660;
const DIG = ['1', '2', '3', '4', '5'];
const Bottom: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const waiting = wf(scene, 1, 'five');
  const chips: [string, number, number, number, number][] = [
    ['5', 1110, 340, wf(scene, 4, 'five by itself'), 200],
    ['4+1', 1380, 340, wf(scene, 4, 'four one'), 240],
    ['3+2', 1670, 340, wf(scene, 4, 'three two'), 240],
    ['3+1+1', 1220, 460, wf(scene, 4, 'three one one'), 340],
    ['2+2+1', 1600, 460, wf(scene, 4, 'two two one'), 340],
    ['2+1+1+1', 1410, 580, wf(scene, 4, 'two one one one'), 440],
    ['1+1+1+1+1', 1410, 700, wf(scene, 4, 'five ones'), 560],
  ];
  return (
    <Bg>
      {DIG.map((d, i) => (
        <DT key={`q${d}`} x={stairX(BX, 5, i, 130, 20)} y={BB - i * 40} w={130} h={150} size={96} t="?" dashed border={BLUE} start={4 + i * 4}
          end={wf(scene, 0, d === '5' ? 'five' : ['one', 'two', 'three', 'four'][i], d === '5' ? 1 : 0)} />
      ))}
      <BigStair cx={BX} base={BB} d={DIG} start={['one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 0, w, w === 'five' ? 1 : 0))} />
      <Tag x={BX} y={750} c start={wf(scene, 0, 'fifteen')} color={BLUE} size={52}>sum 15</Tag>
      <Vis b={l(2, 0)}>
        <Rw x={1420} y={340} c><X tex={`${tc(VIO, 20)} - ${b(15)}`} size={96} start={wf(scene, 1, 'we need')} /><X tex={`= ${am(5)}`} size={96} start={waiting} /></Rw>
        <T x={1420} y={460} c start={waiting} size={56} color={AMB}>5 extra steps</T>
        {Array.from({ length: 5 }, (_, k) => (
          <Fx key={k} start={waiting + k * 3} style={{ position: 'absolute', left: 1150 + k * 112, top: 540, width: 100, height: 34, borderRadius: 8, background: AMB }}>{null}</Fx>
        ))}
      </Vis>
      <Vis a={l(2, 0)} b={l(4, 0)}>
        <Card x={990} y={300} w={880} start={wf(scene, 2, 'digit never')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>extras never go down, left to right</Card>
        <Vis b={l(3, 0)}>
          <Rw x={1430} y={505} c gap={110}><X tex={`${b(3)} + ${am(1)} = 4`} size={72} start={wf(scene, 2, 'fewer')} /><X tex={`${b(4)} + ${am(0)} = 4`} size={72} start={wf(scene, 2, 'fewer') + 10} /></Rw>
          <Tag x={1430} y={580} c start={wf(scene, 2, 'to its left')} color={ERR} size={52}>a repeat!</Tag>
        </Vis>
        {/* a sample stack: taller to the right */}
        {[[2, 1], [3, 2], [4, 2]].map(([i, n], k) => (
          <Blocks key={i} len={5} cx={BX} base={BB} i={i} n={n} start={wf(scene, 3, 'parts') + k * 8} />
        ))}
        <Tag x={1430} y={560} c start={wf(scene, 3, 'biggest')} color={AMB} size={52}>biggest parts on the right</Tag>
        <T x={1430} y={700} c start={wf(scene, 3, 'each way')} size={56}>one split → one number</T>
      </Vis>
      <Vis a={l(4, 0)}>
        <T x={1420} y={200} c start={wf(scene, 4, 'splits')} size={56}>splits of <span style={{ color: AMB }}>5</span></T>
        {chips.map(([s, x, y, a, w]) => (
          <Box key={s} x={x} y={y} w={w} color={AMB} start={a}>{s}</Box>
        ))}
      </Vis>
    </Bg>
  );
};

// ---------- bottom-check ----------
const SPLITS = ['5', '4+1', '3+2', '3+1+1', '2+2+1', '2+1+1+1', '1+1+1+1+1'];
const EXTRA = [[0, 0, 0, 0, 5], [0, 0, 0, 1, 4], [0, 0, 0, 2, 3], [0, 0, 1, 1, 3], [0, 0, 1, 2, 2], [0, 1, 1, 1, 2], [1, 1, 1, 1, 1]];
const NUMS = ['', '12359', '12368', '12458', '12467', '13457', '23456'];
const BottomCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const ten = wf(scene, 0, 'ten');
  // [split appears / becomes current, number is read]
  const cue: [number, number][] = [
    [wf(scene, 0, 'five by itself'), ten],
    [wf(scene, 1, 'four one'), wf(scene, 1, 'one two three five nine')],
    [wf(scene, 1, 'three two'), wf(scene, 1, 'one two three six eight')],
    [wf(scene, 2, 'three one one'), wf(scene, 2, 'one two four five eight')],
    [wf(scene, 2, 'two two one'), wf(scene, 2, 'one two four six seven')],
    [wf(scene, 3, 'two one one one'), wf(scene, 3, 'one three four five seven')],
    [wf(scene, 3, 'five ones'), wf(scene, 3, 'two three four five six')],
  ];
  let cur = -1;
  cue.forEach(([a], k) => { if (f >= a) cur = k; });
  const done = cur >= 0 && f >= cue[cur][1];
  const d = DIG.map((x, i) => (done ? String(Number(x) + EXTRA[cur][i]) : x));
  const bad = cur === 0 && f >= ten;
  const same = wf(scene, 4, 'very same');
  const tip = wf(scene, 5, 'when the') - 12;
  const RY7 = (k: number) => 240 + 88 * k;
  return (
    <Bg>
      <Vis b={tip}>
        <Tag x={BX} y={150} c start={wf(scene, 0, 'seven')} color={AMB} size={56}>7 splits</Tag>
        <BigStair cx={BX} base={BB} d={d} color={d.map((x) => (x === '10' ? ERR : BLUE))} border={done && cur > 0 ? GRN : undefined} />
        {cur >= 0 && EXTRA[cur].map((n, i) => (n ? <Blocks key={`${cur}-${i}`} len={5} cx={BX} base={BB} i={i} n={n} start={cue[cur][0]} o={done ? 0.35 : 1} /> : null))}
        {bad && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <polyline points={`${stairX(BX, 5, 4, 130, 20) - 20},${BB - 235} ${stairX(BX, 5, 4, 130, 20) + 18},${BB - 185} ${stairX(BX, 5, 4, 130, 20) - 14},${BB - 140} ${stairX(BX, 5, 4, 130, 20) + 20},${BB - 90}`} fill="none" stroke={ERR} strokeWidth={8} opacity={ease(f, ten + 4, 10)} />
          </svg>
        )}
        <Rw x={BX} y={790} c><X tex={`5 + 5 = 10`} size={72} start={ten} end={l(1, 0)} /></Rw>
        {SPLITS.map((s, k) => (
          <div key={s}>
            <Box x={1190} y={RY7(k)} w={440} color={k === 0 && f >= ten ? GREY : AMB} start={cue[k][0]} size={52}>{s}</Box>
            {k === 0 ? (
              <T x={1480} y={RY7(k)} start={ten + 8} size={52} color={ERR}>10 isn't a digit</T>
            ) : (
              <>
                <T x={1480} y={RY7(k)} start={cue[k][1]} size={60} color={GRN}>→ {NUMS[k]}</T>
                <MarkIcon ok x={1780} y={RY7(k) - 28} start={same + k * 3} size={56} />
              </>
            )}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 960, top: RY7(0) - 4, width: 460 * ease(f, ten + 12, 12), height: 8, background: ERR, borderRadius: 4 }} />
        <Vis a={l(4, 0)}>
          <Rw x={BX} y={790} c><X tex="7 - 1" size={88} start={wf(scene, 4, 'seven')} /><X tex={`= ${tc(OK, 6)}`} size={88} start={wf(scene, 4, 'six')} /></Rw>
        </Vis>
      </Vis>
      <Vis a={tip}>
        <Stair cx={490} base={640} d={DIG} w={100} h={120} gap={14} step={30} size={76} start={tip} />
        <Stair cx={1430} base={640} d={['5', '6', '7', '8', '9']} w={100} h={120} gap={14} step={30} size={76} start={tip} />
        <T x={490} y={760} c start={wf(scene, 5, 'smallest')} size={60} color={AMB}>smallest</T>
        <T x={1430} y={760} c start={wf(scene, 5, 'biggest')} size={60} color={AMB}>biggest</T>
        <T x={960} y={260} c start={wf(scene, 5, 'when the')} size={60}>sum near the smallest or the biggest</T>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const cur = f < l(1, 0) ? 0 : f < l(2, 0) ? 2 : f < l(4, 0) ? 3 : 4;
  const G = [['1', '2', '3', '6', '8'], ['1', '2', '4', '5', '8'], ['1', '2', '4', '6', '7'], ['1', '3', '4', '5', '7'], ['2', '3', '4', '5', '6']];
  const miss = wf(scene, 0, 'one two three five nine');
  const stairY = (ranks: number[]) => ranks.map((r) => 560 - r * 44);
  return (
    <Bg>
      {['5', '6', '7', '8', '12'].map((v, i) => {
        const active = cur === i;
        return (
          <div key={v} style={{ position: 'absolute', left: 90, top: 220 + i * 116, width: 270, background: active ? 'rgba(239,67,67,0.10)' : C.card, outline: active ? `4px solid ${ERR}` : undefined, borderRadius: 18, padding: '8px 24px', fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 1 ? 0.55 : 1, display: 'flex', alignItems: 'center' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>
            {v}
            {i === 1 && <span style={{ marginLeft: 'auto', color: OK, fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
      <Vis b={l(1, 0)}>
        <T x={1160} y={220} c start={wf(scene, 0, 'choice a')} size={60} color={ERR}>only 5 sets listed</T>
        {G.map((s, k) => (
          <SetChip key={k} x={k % 2 ? 1220 : 700} y={350 + Math.floor(k / 2) * 120} d={s} color={GRN} start={wf(scene, 0, 'choice a') + 4 + k * 4} />
        ))}
        <SetChip x={1220} y={590} d={['1', '2', '3', '5', '9']} color={ERR} dashed start={miss} />
        <Tag x={1180} y={720} c start={wf(scene, 0, 'only one')} color={ERR} size={52}>left out: the only one with a 9</Tag>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Box x={1160} y={240} w={360} color={AMB} start={wf(scene, 1, 'split')} size={56}>split: 5</Box>
        <Stair cx={1160} base={620} d={['1', '2', '3', '4', '10']} w={140} h={160} gap={20} step={44} size={90} color={[BLUE, BLUE, BLUE, BLUE, ERR]} start={l(1, 0.05)} />
        <div style={{ position: 'absolute', left: stairX(1160, 5, 4, 140, 20) - 90, top: 620 - 4 * 44 - 5, width: 180 * ease(f, wf(scene, 1, 'ten'), 12), height: 10, background: ERR, borderRadius: 5 }} />
        <Tag x={1160} y={750} c start={wf(scene, 1, 'no digit')} color={ERR} size={52}>no digit goes past 9</Tag>
      </Vis>
      <Vis a={l(2, 0)} b={l(4, 0)}>
        <T x={1160} y={220} c start={wf(scene, 2, 'choice d')} size={60} color={ERR}>6 sets + 2 more?</T>
        {([['1', '2', '5', '6', '6'], ['1', '3', '4', '6', '6']]).map((d, n) => {
          const cx = n ? 1510 : 800;
          const a = wf(scene, 2, n ? 'one three four six six' : 'one two five six six');
          return (
            <div key={n}>
              {stairY([0, 1, 2, 3, 3]).map((y, i) => (
                <DT key={i} x={stairX(cx, 5, i, 104, 16)} y={y} w={104} h={130} size={84} t={d[i]} start={a + i * 3} border={i > 2 && f >= l(3, 0) ? ERR : undefined} />
              ))}
              <T x={cx} y={680} c start={wf(scene, 3, 'twenty')} size={56}>sum = 20</T>
            </div>
          );
        })}
        <Tag x={1160} y={750} c start={wf(scene, 3, 'repeated')} color={ERR} size={52}>a repeated 6 doesn't rise</Tag>
      </Vis>
      <Vis a={l(4, 0)}>
        <T x={840} y={220} c start={wf(scene, 4, 'choice e')} size={60} color={GRN}>rising</T>
        <T x={1480} y={220} c start={wf(scene, 4, 'backward')} size={60} color={ERR}>backward</T>
        {['1', '2', '3', '5', '9'].map((t, i) => (
          <DT key={i} x={stairX(840, 5, i, 100, 14)} y={560 - i * 44} w={100} h={130} size={84} t={t} color={GRN} start={wf(scene, 4, 'counted') + i * 3} />
        ))}
        {['9', '5', '3', '2', '1'].map((t, i) => (
          <DT key={i} x={stairX(1480, 5, i, 100, 14)} y={384 + i * 44} w={100} h={130} size={84} t={t} color={ERR} start={wf(scene, 4, 'backward') + i * 3} />
        ))}
        <T x={1160} y={470} c start={wf(scene, 4, 'backward')} size={80} color={C.muted}>↔</T>
        <Rw x={1160} y={730} c><X tex="6 + 6 = 12" size={72} start={wf(scene, 4, 'too')} /></Rw>
        <Tag x={1480} y={640} c start={wf(scene, 4, 'but those')} color={ERR} size={52}>falls!</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard><VPrompt /></QCard>
    <Stair cx={960} base={650} d={['?', '?', '?', '?']} w={150} h={180} gap={24} step={48} size={120} dashed border={BLUE} start={[0, 8, 16, 24]} />
    <Tag x={960} y={728} c start={wf(scene, 0, 'sixteen')} color={VIO} size={56}>sum = 16</Tag>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={240} w={1180} start={0} style={{ padding: '30px 40px', fontSize: 60, fontWeight: 700, lineHeight: 1.35 }}>
      <VPrompt />
    </Card>
    <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VROWS: { big: string; line: number; items: [string, string, string][] }[] = [
  { big: '5', line: 3, items: [['5+1', 'five one', '1249']] },
  { big: '4', line: 3, items: [['4+2', 'four two', '1258'], ['4+1+1', 'four one one', '1348']] },
  { big: '3', line: 4, items: [['3+3', 'three three', '1267'], ['3+2+1', 'three two one', '1357'], ['3+1+1+1', 'three one one one', '2347']] },
  { big: '2', line: 5, items: [['2+2+2', 'two two two', '1456'], ['2+2+1+1', 'two two one one', '2356']] },
];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const eight = wf(scene, 7, 'eight');
  const nth: Record<string, number> = { 'three three': 1 };
  const cAt = [wf(scene, 6, 'one'), wf(scene, 6, 'two'), wf(scene, 6, 'three'), wf(scene, 6, 'two', 1)];
  const y = (r: number) => 250 + 100 * r;
  return (
    <Bg>
      <Vis b={l(3, 0)}>
        <BigStair cx={480} base={660} d={['1', '2', '3', '4']} start={['one', 'two', 'three', 'four'].map((w) => wf(scene, 0, w))} />
        <Tag x={480} y={750} c start={wf(scene, 0, 'ten')} color={BLUE} size={52}>sum 10</Tag>
        <Vis b={l(1, 0)}>
          <Rw x={1380} y={340} c><X tex={`${tc(VIO, 16)} - ${b(10)}`} size={96} start={wf(scene, 0, 'so we')} /><X tex={`= ${am(6)}`} size={96} start={wf(scene, 0, 'six')} /></Rw>
          <T x={1380} y={460} c start={wf(scene, 0, 'six')} size={56} color={AMB}>6 extra steps</T>
          {Array.from({ length: 6 }, (_, k) => (
            <Fx key={k} start={wf(scene, 0, 'six') + k * 3} style={{ position: 'absolute', left: 1210 + (k % 3) * 120, top: 530 + Math.floor(k / 3) * 50, width: 100, height: 34, borderRadius: 8, background: AMB }}>{null}</Fx>
          ))}
        </Vis>
        <Vis a={l(1, 0)} b={l(2, 0)}>
          <Card x={1000} y={380} w={800} start={wf(scene, 1, 'split')} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}>at most 4 parts</Card>
        </Vis>
        <Vis a={l(2, 0)}>
          <Rw x={1380} y={360} c><X tex={`${b(4)} + ${am(5)} = 9`} size={96} start={wf(scene, 2, 'four plus')} /></Rw>
          <T x={1380} y={500} c start={wf(scene, 2, 'no digit')} size={60} color={AMB}>max 5 extras</T>
          <Fx start={wf(scene, 2, 'nine')} style={{ position: 'absolute', left: 170, top: 660 - 120 - 75 - 6 - 5 * 36 - 3, width: 700, height: 0, borderTop: `6px dashed ${ERR}` }}>{null}</Fx>
          <T x={890} y={660 - 120 - 75 - 6 - 5 * 36 - 3} start={wf(scene, 2, 'nine')} size={60} color={ERR}>9</T>
          <Blocks len={4} cx={480} base={660} i={3} n={5} start={wf(scene, 2, 'five')} />
        </Vis>
      </Vis>
      <Vis a={l(3, 0)}>
        {VROWS.map((r, k) => (
          <div key={r.big}>
            <T x={110} y={y(k)} start={wf(scene, r.line, 'biggest part ' + ({ '5': 'five', '4': 'four', '3': 'three', '2': 'two' } as Record<string, string>)[r.big])} size={52}>biggest {r.big}</T>
            {r.items.map(([s, ph, num], j) => {
              const x = 390 + j * 440;
              const a = wf(scene, r.line, ph, nth[ph] ?? 0);
              return (
                <div key={s}>
                  <Box x={x + 135} y={y(k)} w={270} color={AMB} start={a}>{s}</Box>
                  <T x={x + 292} y={y(k)} start={l(6, 0) + j * 4} size={48} color={GRN}>{num}</T>
                </div>
              );
            })}
            <T x={1780} y={y(k)} c start={cAt[k]} size={64} color={GRN}>{r.items.length}</T>
          </div>
        ))}
        <Vis a={wf(scene, 5, 'all ones')}>
          <T x={110} y={y(4)} size={52} color={GREY}>biggest 1</T>
          <Box x={720} y={y(4)} w={660} color={GREY} start={wf(scene, 5, 'all ones')}>1+1+1+1+1+1</Box>
          <div style={{ position: 'absolute', left: 390, top: y(4) - 4, width: 660 * ease(f, wf(scene, 5, 'would'), 12), height: 8, background: ERR, borderRadius: 4 }} />
          <Tag x={1100} y={y(4) - 37} start={wf(scene, 5, 'six digits')} color={ERR} size={48}>needs 6 digits</Tag>
        </Vis>
        <Vis a={l(6, 0)}>
          <Rw x={960} y={795} c gap={18}>
            <X tex="1" size={80} start={cAt[0]} />
            <X tex="+\;2" size={80} start={cAt[1]} />
            <X tex="+\;3" size={80} start={cAt[2]} />
            <X tex="+\;2" size={80} start={cAt[3]} />
            <X tex={`=${tc(OK, 8)}`} size={88} start={eight} />
          </Rw>
        </Vis>
        {f >= eight && <Confetti x={960} y={720} start={eight} seed={9} />}
      </Vis>
      <Chime at={lineEnd(scene, 7)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Card x={200} y={300} w={1520} start={4} color={GRN} style={{ textAlign: 'center', fontSize: 68, fontWeight: 900, padding: '44px 40px', lineHeight: 1.35 }}>
          Digits must rise → each set makes one number. Count the sets.
        </Card>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Card x={260} y={160} w={1400} start={l(1, 0)} color={AMB} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900 }}>Fixed sum? Start smallest, hand out the extras.</Card>
        <BigStair cx={960} base={720} d={DIG} start={wf(scene, 1, 'smallest')} />
        {[[2, 1], [3, 2], [4, 2]].map(([i, n], k) => (
          <Blocks key={i} len={5} cx={960} base={720} i={i} n={n} start={wf(scene, 1, 'extra') + k * 6} />
        ))}
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="Keep climbing!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sets: Sets,
  list20: List20,
  bottom: Bottom,
  'bottom-check': BottomCheck,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Climb to</span>, <span key="b" style={{ color: ERR }}>Twenty?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      {Q5.map((t, i) => (
        <DT key={i} x={330 + (i - 2) * 126} y={390 - i * 60} w={114} h={150} size={100} t={t} color={BLUE} border={BLUE} dashed />
      ))}
      <div style={{ position: 'absolute', left: 330, top: 510, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '0 44px', fontSize: 56, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>sum 20</div>
    </div>
  </ThumbFrame>
);
