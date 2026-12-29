import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-priya-two-right';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
const RING = '#c9cfdd';
const PICKS = [1, 3, 0, 2, 1]; // Priya's grey picks, one column per row
const RIGHT = 2; // the right choice of question 3 (not the column shown wrong in sol1-none)
const VPICKS = [1, 0, 2, 1]; // variant sheet: 4 questions, 3 choices
const VRIGHT = 2; // the right choice of variant question 2
const CH = ['243', '376', '405', '700', '781'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). A phrase that isn't found throws. */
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
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: c }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, textDecoration: strike ? 'line-through' : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * (value.length > 2 ? 0.42 : 0.5), fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A text card (question or variant prompt), 48 px. */
const TextCard: React.FC<{ x: number; y: number; w: number; start?: number; children: React.ReactNode }> = ({ x, y, w, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '18px 30px', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 26, fontSize: 48, fontWeight: 600, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
type QM = Partial<Record<'five' | 'four' | 'one' | 'two', number>>;
const QCard: React.FC<{ x: number; y: number; w: number; m?: QM }> = ({ x, y, w, m = {} }) => (
  <TextCard x={x} y={y} w={w}>
    A quiz has <Mark on={m.five ?? INF}>5</Mark> questions, each with <Mark on={m.four ?? INF}>4</Mark> choices and <Mark on={m.one ?? INF}>exactly one</Mark> right choice.{w > 1500 ? <br /> : ' '}
    Priya picks one choice for every question. In how many ways can she answer so{w > 1500 ? <br /> : ' '}
    that <Mark on={m.two ?? INF}>at least 2</Mark> answers are right?
  </TextCard>
);

/** Choice chips A-E; `on[i]` = frame chip i lights up as it is read; `good` = frame choice B turns green. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; on?: number[]; good?: number }> = ({ x, y, size, on = [], good = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size > 50 ? 26 : 20, ...fadeUp(f, 0, 10) }}>
      {CH.map((c, i) => {
        const h = ease(f, on[i] ?? INF, 10) > 0.5;
        const g = i === 1 && f >= good;
        return (
          <div key={i} style={{ background: g ? OK : h ? C.primarySoft : C.card, color: g ? '#fff' : C.ink, borderRadius: 20, padding: '12px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the answer sheet ----------
/** White ✓ (right) or ✗ (wrong) on a filled bubble, so the meaning never rests on colour alone. */
const Glyph: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) =>
  color === OK || color === RED ? (
    <path d={color === OK ? 'M-0.45 0.05 L-0.12 0.38 L0.48 -0.34' : 'M-0.36 -0.36 L0.36 0.36 M0.36 -0.36 L-0.36 0.36'} transform={`translate(${x} ${y}) scale(${r})`}
      fill="none" stroke="#fff" strokeWidth={0.2} strokeLinecap="round" strokeLinejoin="round" />
  ) : null;
/** A standalone ✓ / ✗ disc centred at (x, y). */
const Stamp: React.FC<{ x: number; y: number; start: number; end?: number; color: string }> = ({ x, y, start, end = INF, color }) => (
  <Win from={start} to={end}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <circle cx={x} cy={y} r={26} fill={color} />
      <Glyph x={x} y={y} r={26} color={color} />
    </svg>
  </Win>
);
type Pick = { col: number; color: string; pulse?: number } | null;
const Sheet: React.FC<{
  cx: number; y0: number; pitch: number; sp: number; r: number; cols: number; rows: number; labelAt?: number; bubblesAt?: number;
  picks?: (row: number, f: number) => Pick; band?: (row: number, f: number) => string | null;
}> = ({ cx, y0, pitch, sp, r, cols, rows, labelAt = -99, bubblesAt = -99, picks, band }) => {
  const f = useCurrentFrame();
  const left = cx - ((cols - 1) * sp) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(rows).map((i) => {
          const y = y0 + pitch * i;
          const bo = ease(f, bubblesAt + i * 4, 8);
          const b = band ? band(i, f) : null;
          const pk = picks ? picks(i, f) : null;
          return (
            <g key={i}>
              {b && <rect x={left - r - 18} y={y - r - 10} width={(cols - 1) * sp + 2 * r + 36} height={2 * r + 20} rx={r + 10} fill={b} opacity={0.22} />}
              {range(cols).map((j) => {
                const x = left + j * sp;
                const pl = pk && pk.col === j && pk.pulse !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pk.pulse) / 20))) : 0;
                return (
                  <g key={j} opacity={bo}>
                    <circle cx={x} cy={y} r={r} fill="#fff" stroke={RING} strokeWidth={5} />
                    {pk && pk.col === j && <circle cx={x} cy={y} r={(r - 4) * (1 + 0.22 * pl)} fill={pk.color} />}
                    {pk && pk.col === j && <Glyph x={x} y={y} r={r} color={pk.color} />}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      {range(rows).map((i) => (
        <div key={i} style={{ position: 'absolute', left: left - r - 22, top: y0 + pitch * i, transform: 'translate(-100%, -50%)', fontSize: 48, fontWeight: 800, color: GREY, opacity: ease(f, labelAt + i * 5, 8) }}>{i + 1}</div>
      ))}
    </>
  );
};
const grey = (row: number): Pick => ({ col: PICKS[row], color: GREY });
const vgrey = (row: number): Pick => ({ col: VPICKS[row], color: GREY });
// sheet geometry for the solution scenes (rows at y 230..630) and its right edge
const S1 = { cx: 330, y0: 230, pitch: 100, sp: 100, r: 34, cols: 4, rows: 5 };
const S1_RIGHT = 560;
const ry1 = (i: number) => S1.y0 + S1.pitch * i;

const SLOT = (k: number) => 290 + 268 * k; // the six "k right" chips

// ---------- scenes ----------
const Intro: SceneComponent = () => (
  <>
    <Label x={960} y={150} start={6} size={72} weight={900}>One short quiz</Label>
    <Sheet cx={960} y0={300} pitch={110} sp={140} r={44} cols={4} rows={5} labelAt={4} bubblesAt={8}
      picks={(row, f) => (f >= 22 + row * 6 ? { col: (row * 2 + Math.floor((f + row * 5) / 22) * 3) % 4, color: GREY } : null)} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const tFive = wf(scene, 1, 'five');
  const tFour = wf(scene, 1, 'four');
  const tPick = wf(scene, 2, 'picks');
  const on = [wf(scene, 4, 'two hundred'), wf(scene, 4, 'three hundred'), wf(scene, 4, 'four hundred'), wf(scene, 4, 'seven hundred'), wf(scene, 4, 'seven hundred eighty')];
  return (
    <>
      <QCard x={60} y={135} w={1800} m={{ five: tFive, four: tFour, one: wf(scene, 1, 'exactly one'), two: wf(scene, 3, 'at least') }} />
      <ChoiceRow x={60} y={372} size={56} on={on} />
      <Sheet cx={960} y0={522} pitch={68} sp={100} r={28} cols={4} rows={5} labelAt={tFive} bubblesAt={tFour}
        picks={(row, f) => (f >= tPick + row * 8 ? grey(row) : null)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const tChange = wf(scene, 0, 'pick');
  const w = sq(scene, 1, 'two three four five', 'means');
  return (
    <>
      <QCard x={60} y={135} w={1800} m={{ two: wf(scene, 1, 'at least') }} />
      <ChoiceRow x={60} y={372} size={56} />
      <Sheet cx={430} y0={515} pitch={64} sp={84} r={24} cols={4} rows={5}
        picks={(row, f) => (row === 2 && f >= tChange ? { col: 3, color: GREY, pulse: tChange } : grey(row))} />
      <Label x={720} y={495} start={wf(scene, 0, 'one full')} center={false} size={56} weight={900}>one sheet = one way</Label>
      <Chip x={720} y={580} start={wf(scene, 0, 'new way')} color={GRN} soft>new way</Chip>
      {w.map((t, i) => (
        <Chip key={i} x={700 + 270 * i} y={700} start={t} color={OK}>{i + 2} right</Chip>
      ))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={135} w={1240} />
    <ChoiceRow x={60} y={440} size={48} />
    <Sheet cx={650} y0={580} pitch={58} sp={90} r={23} cols={4} rows={5} picks={grey} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// -- Solution 1: take away the rest
const Sol1All: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tFour = wf(scene, 1, 'four');
  const a = sq(scene, 2, 'four four four four four');
  const tAll = wf(scene, 2, 'one thousand');
  const tTake = wf(scene, 4, 'take');
  const lift = ease(f, tTake, 14);
  const tAt = wf(scene, 3, 'at least');
  return (
    <>
      <Win to={L(3)}>
        <Sheet {...S1} picks={(row) => grey(row)} />
        {range(5).map((i) => (
          <Label key={i} x={S1_RIGHT} y={ry1(i) - 28} start={tFour + i * 5} end={L(3)} center={false}>4 choices</Label>
        ))}
      </Win>
      <EqSplit x={870} y={300} size={64} parts={[[T`4`, a[0]], [T`\times 4`, a[1]], [T`\times 4`, a[2]], [T`\times 4`, a[3]], [T`\times 4`, a[4]], [T`=1024`, tAll]]} lastColor={VIO} />
      <Label x={870} y={410} start={wf(scene, 2, 'sheets')} center={false} size={56} color={GREY}>sheets in all</Label>
      {[2, 3, 4, 5].map((k, i) => (
        <Chip key={k} x={SLOT(k)} y={520} start={tAt + 6 * i} color={OK} center>{k} right</Chip>
      ))}
      <Label x={(SLOT(2) + SLOT(5)) / 2} y={630} start={wf(scene, 3, 'four cases')} size={56} color={OK}>4 cases</Label>
      <Label x={(SLOT(0) + SLOT(1)) / 2} y={630} end={tTake} start={wf(scene, 3, 'only two', 1)} size={56} color={RED}>2 cases</Label>
      <Chip x={SLOT(0)} y={520 + 130 * lift} start={wf(scene, 3, 'none right')} color={RED} center>0 right</Chip>
      <Chip x={SLOT(1)} y={520 + 130 * lift} start={wf(scene, 3, 'exactly one', 1)} color={RED} center>1 right</Chip>
      <Label x={(SLOT(0) + SLOT(1)) / 2} y={785} start={wf(scene, 4, 'take', 0, 6)} size={60} color={RED} weight={900}>take away</Label>
    </>
  );
};

const Sol1None: SceneComponent = ({ scene }) => {
  const tThree = wf(scene, 0, 'three');
  const tWrong = wf(scene, 0, 'wrong');
  const a = sq(scene, 1, 'three three three three three');
  return (
    <>
      <Sheet {...S1} picks={(row, f) => (f >= tWrong + row * 6 ? { col: PICKS[row], color: RED } : grey(row))} />
      <Chip x={870} y={200} start={wf(scene, 0, 'none right')} color={RED} soft>0 right</Chip>
      {range(5).map((i) => (
        <Label key={i} x={S1_RIGHT} y={ry1(i) - 28} start={tThree + i * 5} center={false} color={RED}>3 wrong</Label>
      ))}
      <EqSplit x={870} y={340} size={64} parts={[[T`3`, a[0]], [T`\times 3`, a[1]], [T`\times 3`, a[2]], [T`\times 3`, a[3]], [T`\times 3`, a[4]], [T`=243`, wf(scene, 1, 'two hundred')]]} lastColor={RED} />
    </>
  );
};

const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const G = 2;
  const t0 = wf(scene, 0, 'which');
  const step = Math.round((wf(scene, 0, 'five') + 12 - t0) / 5);
  const cur = Math.min(4, Math.max(0, Math.floor((f - t0) / step)));
  const tOne = wf(scene, 1, 'one right');
  const tWrong = wf(scene, 1, 'wrong');
  const tWays = wf(scene, 1, 'three');
  const a = sq(scene, 2, 'five three three three three');
  return (
    <>
      <Sheet {...S1}
        band={(row, g) => (g >= t0 && g < L1 ? (row === cur ? OK : null) : g >= L1 && row === G ? OK : null)}
        picks={(row, g) => (row === G && g >= tOne ? { col: RIGHT, color: OK, pulse: tOne } : row !== G && g >= tWrong + row * 4 ? { col: PICKS[row], color: RED } : grey(row))} />
      <Label x={870} y={230} start={t0} end={L1} center={false} size={60} weight={900} color={GRN}>Question {cur + 1}</Label>
      <Chip x={870} y={340} start={wf(scene, 0, 'five ways')} color={GRN} soft>5 ways</Chip>
      <Label x={S1_RIGHT} y={ry1(G) - 28} start={tOne} center={false} color={OK}>1 way</Label>
      {[0, 1, 3, 4].map((i) => (
        <Label key={i} x={S1_RIGHT} y={ry1(i) - 28} start={tWays + i * 4} center={false} color={RED}>3 ways</Label>
      ))}
      <EqSplit x={870} y={480} size={64} parts={[[T`5`, a[0]], [T`\times 3`, a[1]], [T`\times 3`, a[2]], [T`\times 3`, a[3]], [T`\times 3`, a[4]], [T`=405`, wf(scene, 2, 'four hundred')]]} lastColor={GRN} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'two hundred');
  const tSix = wf(scene, 0, 'six hundred');
  const tB = wf(scene, 2, 'three hundred');
  return (
    <>
      <EqSplit x={960} y={190} center size={96} parts={[[T`243`, t0], [T`+`, wf(scene, 0, 'plus')], [T`405`, wf(scene, 0, 'four hundred')], [T`=`, wf(scene, 0, 'is')], [T`648`, tSix]]} lastColor={RED} />
      <Label x={960} y={320} start={wf(scene, 0, 'that')} size={56} color={RED}>sheets that don't count</Label>
      <EqSplit x={960} y={430} center size={96} parts={[[T`1024`, wf(scene, 1, 'one thousand')], [T`-`, wf(scene, 1, 'minus')], [T`648`, wf(scene, 1, 'six hundred')], [T`=`, wf(scene, 1, 'leaves')], [T`376`, tB]]} lastColor={OK} />
      <Badge x={760} y={700} value="376" start={tB} />
      <Chip x={1200} y={670} start={wf(scene, 2, 'choice')} color={OK} size={64}>Choice B</Chip>
      <Confetti x={760} y={700} start={tB} seed={376} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// -- Solution 2: count the good sheets
const PAIRS = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [4, 5]];
const Pairs: React.FC<{ start: number; step: number; color: string; end?: number }> = ({ start, step, color, end = INF }) => (
  <>
    {PAIRS.map(([p, q], k) => (
      <Chip key={k} x={1000 + (k % 5) * 165} y={190 + Math.floor(k / 5) * 100} start={start + k * step} end={end} color={color} soft size={48}>{p},{q}</Chip>
    ))}
  </>
);
const ROW = (i: number) => 170 + 130 * i;

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e1 = sq(scene, 1, 'five times four halved ten');
  const e2 = sq(scene, 2, 'three three each', 'other');
  const m2 = sq(scene, 2, 'ten times twenty is two hundred');
  const m3 = sq(scene, 3, 'ten times three times three is ninety');
  const m4 = sq(scene, 4, 'five times three fifteen');
  const sm = sq(scene, 6, 'two plus ninety plus fifteen plus one three');
  const f = useCurrentFrame();
  const tGood = wf(scene, 0, 'second way');
  const tPlaces = wf(scene, 4, 'five places');
  const tWrong1 = wf(scene, 4, 'wrong one');
  return (
    <>
      {/* table: right | ways */}
      <Chip x={80} y={ROW(0)} start={tGood + 0} color={OK}>2 right</Chip>
      <Chip x={80} y={ROW(1)} start={tGood + 6} color={OK}>3 right</Chip>
      <Chip x={80} y={ROW(2)} start={tGood + 12} color={OK}>4 right</Chip>
      <Chip x={80} y={ROW(3)} start={tGood + 18} color={OK}>5 right</Chip>
      <EqSplit x={360} y={ROW(0) - 4} size={60} parts={[[T`10`, m2[0]], [T`\times`, m2[1]], [T`27`, m2[2]], [T`=`, m2[3]], [T`270`, m2[4]]]} lastColor={VIO} />
      <EqSplit x={360} y={ROW(1) - 4} size={60} parts={[[T`10`, m3[0]], [T`\times 3`, m3[2]], [T`\times 3`, m3[4]], [T`=90`, m3[6]]]} lastColor={VIO} />
      <EqSplit x={360} y={ROW(2) - 4} size={60} parts={[[T`5`, m4[0]], [T`\times 3`, m4[2]], [T`=15`, m4[3]]]} lastColor={VIO} />
      <EqSplit x={360} y={ROW(3) - 4} size={60} parts={[[T`1`, wf(scene, 5, 'one sheet')]]} lastColor={VIO} />
      {/* right panel */}
      <Pairs start={wf(scene, 1, 'pick')} step={8} color={OK} end={L(3)} />
      <Stamp x={1030} y={148} start={wf(scene, 1, 'pick')} end={L(3)} color={OK} />
      <Label x={1072} y={118} start={wf(scene, 1, 'pick')} end={L(3)} center={false} size={48} color={OK}>which 2 are right</Label>
      <EqSplit x={1000} y={420} size={64} end={L(3)} parts={[[T`5`, e1[0]], [T`\times 4`, e1[1]], [T`\div 2`, e1[3]], [T`=10`, e1[4]]]} lastColor={VIO} />
      <EqSplit x={1000} y={560} size={64} end={L(3)} parts={[[T`3`, e2[0]], [T`\times 3`, e2[1]], [T`\times 3`, e2[2]], [T`=27`, wf(scene, 2, 'twenty seven')]]} lastColor={VIO} />
      <Pairs start={wf(scene, 3, 'pick')} step={5} color={RED} end={L(4)} />
      <Stamp x={1030} y={148} start={wf(scene, 3, 'pick')} end={L(4)} color={RED} />
      <Label x={1072} y={118} start={wf(scene, 3, 'pick')} end={L(4)} center={false} size={48} color={RED}>which 2 are wrong</Label>
      {range(5).map((k) => (
        <Chip key={k} x={1000 + k * 150} y={250} start={tPlaces + k * 6} end={L(5)} color={f < tWrong1 ? GREY : k === 2 ? RED : OK} size={48}>{k + 1}</Chip>
      ))}
      {range(5).map((k) => (
        <Stamp key={k} x={1046 + k * 150} y={385} start={tWrong1} end={L(5)} color={k === 2 ? RED : OK} />
      ))}
      <Label x={1000} y={435} start={tWrong1} end={L(5)} center={false} size={52} color={RED}>one of 5 is wrong</Label>
      {/* add up */}
      <EqSplit x={960} y={700} center size={80} end={wf(scene, 7, 'counting')} parts={[[T`270`, sm[0]], [T`+`, sm[1]], [T`90`, sm[2]], [T`+`, sm[3]], [T`15`, sm[4]], [T`+`, sm[5]], [T`1`, sm[6]], [T`=376`, sm[7]]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 6)} />
      <Chip x={500} y={720} start={wf(scene, 7, 'counting')} color={GREY} soft center>4 cases to add</Chip>
      <Chip x={1380} y={720} start={wf(scene, 7, 'side')} color={OK} center>2 cases to remove</Chip>
    </>
  );
};

// -- Traps
const Traps: SceneComponent = ({ scene }) => {
  const trap = (letter: string, val: string, from: number, to: number, line1: React.ReactNode, line2?: React.ReactNode, t1 = from + 6) => (
    <>
      <Card x={240} y={160} w={1440} h={360} start={from} end={to} />
      <Win from={from + 4} to={to}>
        <div style={{ position: 'absolute', left: 300, top: 185, display: 'flex', alignItems: 'center', gap: 28 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 70, fontWeight: 900 }}>{letter}</span>
          <span style={{ fontSize: 96, fontWeight: 900, color: RED, textDecoration: 'line-through', textDecorationThickness: 8 }}>{val}</span>
        </div>
      </Win>
      <Win from={t1} to={to}>
        <div style={{ position: 'absolute', left: 300, top: 335, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap' }}>{line1}</div>
        {line2 && <div style={{ position: 'absolute', left: 300, top: 425, fontSize: 50, fontWeight: 700, color: GREY, whiteSpace: 'nowrap' }}>{line2}</div>}
      </Win>
    </>
  );
  const L = (i: number) => at(scene, i);
  const tD2 = wf(scene, 4, 'four hundred five');
  return (
    <>
      {trap('A', '243', wf(scene, 0, 'two hundred'), L(1), <>= sheets with NO right answer</>, <>but at least 2 right is what we need</>, wf(scene, 0, 'counts'))}
      {trap('C', '405', wf(scene, 1, 'four hundred'), L(2), <>= sheets with exactly ONE right</>, <>but at least 2 right is what we need</>, wf(scene, 1, 'counts'))}
      {trap('E', '781', wf(scene, 2, 'seven hundred'), L(3), <Tex tex={T`1024-243=781`} size={64} />, <>sheets with exactly one right are not removed</>, wf(scene, 2, 'removes'))}
      {trap('D', '700', wf(scene, 3, 'seven hundred'), INF, <Tex tex={T`1024-324=700`} size={64} />, <>so only 324 sheets would not count</>, wf(scene, 3, 'three hundred'))}
      <Card x={240} y={545} w={1440} h={285} start={wf(scene, 4, 'exactly')} color={RED} />
      <Win from={wf(scene, 4, 'exactly') + 4}>
        <Label x={960} y={562} start={wf(scene, 4, 'exactly') + 4} size={52} color={GREY}>exactly one right alone</Label>
      </Win>
      <EqSplit x={960} y={630} center size={70} parts={[[T`405 > 324`, tD2]]} color={RED} />
      <Label x={960} y={740} start={wf(scene, 4, 'seven hundred')} size={48} color={RED}>so 700 is too big</Label>
    </>
  );
};

// -- Variant
const SV = { cx: 960, y0: 530, pitch: 78, sp: 110, r: 30, cols: 3, rows: 4 };
const Variant: SceneComponent = ({ scene }) => {
  const tFour = wf(scene, 0, 'four');
  const tPick = wf(scene, 1, 'pick');
  return (
    <>
      <Chip x={60} y={134} start={0} color={GRN}>Your turn!</Chip>
      <TextCard x={60} y={242} w={1800} start={wf(scene, 0, 'now')}>
        A quiz has 4 questions, each with 3 choices and exactly one right choice. You pick one choice for every question. In how many ways can{' '}
        <Mark on={wf(scene, 1, 'at least')}>at least 2</Mark> answers be right?
      </TextCard>
      <Sheet {...SV} labelAt={tFour} bubblesAt={wf(scene, 0, 'three')} picks={(row, f) => (f >= tPick + row * 8 ? vgrey(row) : null)} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={134} start={0} color={GRN}>Your turn!</Chip>
    <TextCard x={60} y={242} w={1240}>
      A quiz has 4 questions, each with 3 choices and exactly one right choice. You pick one choice for every question. In how many ways can at least 2 answers be right?
    </TextCard>
    <Sheet cx={650} y0={575} pitch={74} sp={110} r={28} cols={3} rows={4} picks={vgrey} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a0 = sq(scene, 0, 'three three three three');
  const a1 = sq(scene, 1, 'two two two two', 'each');
  const a2 = sq(scene, 2, 'four two two two');
  const a3 = sq(scene, 3, 'eighty minus sixteen minus thirty leaves');
  const tWrong = wf(scene, 1, 'wrong');
  const tOne = wf(scene, 2, 'right');
  const tAns = wf(scene, 4, 'thirty');
  const G = 1;
  const X = 700;
  return (
    <>
      <Sheet cx={300} y0={230} pitch={110} sp={90} r={32} cols={3} rows={4}
        picks={(row, f) => (row === G && f >= tOne ? { col: VRIGHT, color: OK, pulse: tOne } : f >= tWrong + row * 6 ? { col: VPICKS[row], color: RED } : vgrey(row))} />
      <EqSplit x={X} y={190} size={64} parts={[[T`3`, a0[0]], [T`\times 3`, a0[1]], [T`\times 3`, a0[2]], [T`\times 3`, a0[3]], [T`=81`, wf(scene, 0, 'eighty')]]} />
      <Label x={1290} y={200} start={wf(scene, 0, 'all the')} center={false} size={48} color={GREY}>all</Label>
      <Label x={1290} y={340} start={wf(scene, 1, 'none right')} center={false} size={48} color={RED}>0 right</Label>
      <Label x={1290} y={480} start={wf(scene, 2, 'exactly one')} center={false} size={48} color={GRN}>1 right</Label>
      <EqSplit x={X} y={330} size={64} parts={[[T`2`, a1[0]], [T`\times 2`, a1[1]], [T`\times 2`, a1[2]], [T`\times 2`, a1[3]], [T`=16`, wf(scene, 1, 'sixteen')]]} lastColor={RED} />
      <EqSplit x={X} y={470} size={64} parts={[[T`4`, a2[0]], [T`\times 2`, a2[1]], [T`\times 2`, a2[2]], [T`\times 2`, a2[3]], [T`=32`, wf(scene, 2, 'thirty')]]} lastColor={GRN} />
      <EqSplit x={X} y={640} size={72} parts={[[T`81`, a3[0]], [T`-`, a3[1]], [T`16`, a3[2]], [T`-`, a3[3]], [T`32`, a3[4]], [T`=`, a3[5]], [T`33`, tAns]]} lastColor={OK} />
      <Badge x={1640} y={440} value="33" start={tAns} size={220} />
      <Confetti x={1640} y={440} start={tAns} seed={33} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// -- Recap
const Recap: SceneComponent = ({ scene }) => {
  const tAt = wf(scene, 0, 'at least');
  return (
    <>
      {[2, 3, 4, 5].map((k, i) => (
        <Chip key={k} x={SLOT(k)} y={300} start={tAt + 5 * i} color={OK} center>{k} right</Chip>
      ))}
      <Chip x={SLOT(0)} y={300} start={wf(scene, 0, 'none right')} color={RED} center strike>0 right</Chip>
      <Chip x={SLOT(1)} y={300} start={wf(scene, 0, 'one right')} color={RED} center strike>1 right</Chip>
      <EqSplit x={960} y={470} center size={82} parts={[[<>remove the sheets with</>, wf(scene, 0, 'remove')], [<>0</>, wf(scene, 0, 'none right')], [<>or 1 right</>, wf(scene, 0, 'one right')]]} />
      <SignOff start={at(scene, 1, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-none': Sol1None,
  'sol1-one': Sol1One,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the blank answer sheet with grey picks. No answer, no count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', 'Every', <span key="s" style={{ color: VIO }}>Sheet?</span>]}>
    <svg width={600} height={600} viewBox="0 0 600 600">
      {range(5).map((i) =>
        range(4).map((j) => (
          <g key={`${i}-${j}`}>
            <circle cx={80 + j * 145} cy={60 + i * 120} r={46} fill="#fff" stroke={RING} strokeWidth={8} />
            {PICKS[i] === j && <circle cx={80 + j * 145} cy={60 + i * 120} r={36} fill={GREY} />}
          </g>
        )),
      )}
    </svg>
  </ThumbFrame>
);

export type { Scene };
