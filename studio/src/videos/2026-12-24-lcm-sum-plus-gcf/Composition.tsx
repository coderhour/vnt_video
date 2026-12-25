import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lcm-sum-plus-gcf';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = '#0cc281'; // g
const VIO = '#7b61ff'; // x, y
const RED = C.red;
const OK = C.green;
const AMB = C.amber;
const MUT = '#8a91a0';
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const g = col(GRN, 'g');
const x = col(VIO, 'x');
const y = col(VIO, 'y');
const LCM = T`\text{least common multiple}`;
const X = T`\times`;

// ---------------------------------------------------------------- cues (throw when a phrase or line is missing)
const line = (s: Scene, i: number) => {
  const l = s.lines[i];
  if (!l) throw new Error(`no line ${i} in ${s.id}`);
  return l;
};
const L = (s: Scene, i: number) => line(s, i).from;
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i (words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const raw = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  const ws = raw.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return L(s, i) + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const pulse = (f: number, a: number, b: number) => F(f, a, 8) * (1 - F(f, b, 10));

// ---------------------------------------------------------------- text and maths pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({
  x: px, y: py, start, end, size = 50, color = C.ink, weight = 800, w = 900, center, children,
}) => {
  const f = useCurrentFrame();
  const p = F(f, start, 14);
  const o = p * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? px - w / 2 : px, top: py, width: w, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - p) * 24}px)` }}>
      {children}
    </div>
  );
};

/** One maths row; each [tex, startFrame] part fades in on its own word. */
const Eq: React.FC<{ x: number; y: number; end?: number; parts: [string, number][]; size?: number; color?: string; box?: boolean; edge?: string }> = ({
  x: px, y: py, end, parts, size = 56, color = C.ink, box, edge,
}) => {
  const f = useCurrentFrame();
  const p0 = F(f, Math.min(...parts.map((p) => p[1])), 14);
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (p0 <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, opacity: p0 * o, transform: `translateY(${(1 - p0) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '6px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: `5px solid ${edge ?? 'transparent'}` }) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: F(f, s, 12) }}><Tex tex={t} size={size} color={color} /></span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; color?: string; size?: number; border?: string; children: React.ReactNode }> = ({ x: px, y: py, start, end, bg = '#fff', color = C.ink, size = 50, border, children }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', background: bg, color, borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44"><circle cx={22} cy={22} r={22} fill={RED} /><path d="M14 14 L30 30 M30 14 L14 30" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
);
const Tick: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const Verdict: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; children?: React.ReactNode }> = ({ x: px, y: py, start, end, ok, children }) => (
  <Chip x={px} y={py} start={start} end={end} size={48} color={ok ? OK : RED} border={ok ? OK : RED}>
    {ok ? <Tick /> : <Cross />}
    {children}
  </Chip>
);

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x: px, y: py, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: px, top: py, background: OK, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', display: 'flex', alignItems: 'center', gap: 22 }}>
          {children}
        </div>
      )}
    </>
  );
};

const Burst: React.FC<{ x: number; y: number; start: number; seed: number }> = ({ x: px, y: py, start, seed }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 60) return null;
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const colors = [C.primary, C.violet, C.blue, C.amber, C.red];
  return (
    <Stage>
      {range(34).map((i) => {
        const ang = rand() * Math.PI * 2;
        const v = 5 + rand() * 9;
        const qx = px + Math.cos(ang) * v * t;
        const qy = py + Math.sin(ang) * v * t * 0.8 + 0.3 * t * t;
        return <rect key={i} x={qx} y={qy} width={16} height={9} rx={3} fill={colors[i % colors.length]} opacity={1 - t / 60} transform={`rotate(${t * 9 + i * 40} ${qx} ${qy})`} />;
      })}
    </Stage>
  );
};

// ---------------------------------------------------------------- block bars
const BW = 110;
const BlockRow: React.FC<{ x: number; y: number; n: number; label?: string; start: number; end?: number }> = ({ x: px, y: py, n, label = 'g', start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', gap: 10, opacity: o }}>
      {range(n).map((i) => {
        const s = pop(f, start + i * 6);
        return (
          <div key={i} style={{ width: BW, height: 80, borderRadius: 10, background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, s)})`, opacity: s > 0.01 ? 1 : 0 }}>
            {label}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- dot grids
const DOT = 22;
/**
 * A rows × cols grid of dots. `cut` 0..1: the top row and left column are red; `lift` 0..1 moves them away.
 * `fade` = generic grid: the right columns and bottom rows fade out and end in "…", so it can't be counted.
 */
const Grid: React.FC<{ x: number; y: number; cols: number; rows: number; sp?: number; start: number; end?: number; cut?: number; lift?: number; corner?: number; fade?: boolean; rest?: string; border?: number }> = ({
  x: px, y: py, cols, rows, sp = 76, start, end, cut = 0, lift = 0, corner = 0, fade, rest = GRN, border = 1,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  const fo = (i: number, n: number) => (fade ? Math.min(1, (n - i) / 3) : 1);
  return (
    <Stage>
      <g opacity={o}>
        {range(rows).flatMap((j) =>
          range(cols).map((i) => {
            const out = i === 0 || j === 0;
            const dx = out && i === 0 ? -55 * lift : 0;
            const dy = out && j === 0 ? -55 * lift : 0;
            return (
              <circle key={`${i}-${j}`} cx={px + i * sp + dx} cy={py + j * sp + dy} r={DOT} fill={out && cut > 0.5 ? RED : rest}
                opacity={fo(i, cols) * fo(j, rows) * (out ? border : 1)} />
            );
          }),
        )}
        {corner > 0 && <circle cx={px - 55 * lift} cy={py - 55 * lift} r={DOT + 12} fill="none" stroke={C.ink} strokeWidth={7} opacity={corner} />}
        {fade && (
          <>
            <text x={px + cols * sp - 10} y={py + sp + 14} fontSize={64} fontWeight={900} fill={MUT}>…</text>
            <text x={px + sp} y={py + rows * sp + 14} fontSize={64} fontWeight={900} fill={MUT}>…</text>
          </>
        )}
      </g>
    </Stage>
  );
};

// ---------------------------------------------------------------- question card + choices
type Seg = [string, number];
const SEGS_Q: Seg[] = [
  ['Two positive integers have ', -1],
  ['least common multiple equal to their sum plus their greatest common factor.', 1],
  [' ', -1],
  ['Their sum is 45.', 0],
  [' ', -1],
  ['What is their product?', 2],
];
const VARIANT_Q: Seg[] = [
  ['Two positive integers have ', -1],
  ['least common multiple equal to their sum plus three times their greatest common factor.', 1],
  [' ', -1],
  ['Their sum is 56.', 0],
  [' ', -1],
  ['What is their product?', 2],
];

const QCard: React.FC<{ y: number; size: number; hi?: number[]; text?: Seg[]; w?: number }> = ({ y: py, size, hi = [0, 0, 0], text = SEGS_Q, w = 1640 }) => (
  <div style={{ position: 'absolute', left: 960 - w / 2, top: py, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
    {text.map(([t, k], i) => (
      <span key={i} style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(k >= 0 ? hi[k] ?? 0 : 0) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{t}</span>
    ))}
  </div>
);

const CH = ['360', '450', '486', '500', '506'];
const Choices5: React.FC<{ y: number; size?: number; glow?: number[]; green?: number }> = ({ y: py, size = 60, glow = [], green = 0 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: py, display: 'flex', justifyContent: 'center', gap: 28 }}>
    {CH.map((c, i) => {
      const gl = glow[i] ?? 0;
      const ok = i === 2 && green > 0.5;
      return (
        <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, borderRadius: 18, padding: '6px 30px', fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 0 ${6 * gl}px ${AMB}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * gl})` }}>
          <span style={{ color: ok ? '#fff' : C.muted, marginRight: 16 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);

// ---------------------------------------------------------------- scenes
const Tile: React.FC<{ size?: number; children?: React.ReactNode }> = ({ size = 130, children = '?' }) => (
  <div style={{ width: size * 1.15, height: size, borderRadius: 26, border: `6px dashed ${VIO}`, background: '#fff', color: VIO, fontSize: size * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = F(f, wf(scene, 0, 'two'));
  const sum = F(f, wf(scene, 0, 'forty'));
  const clue = wf(scene, 0, 'one clue');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, fontSize: 120, fontWeight: 900 }}>
        <div style={{ opacity: two }}><Tile size={170} /></div>
        <span style={{ opacity: two }}>+</span>
        <div style={{ opacity: two }}><Tile size={170} /></div>
        <span style={{ opacity: sum }}>= 45</span>
      </div>
      <Tx x={960} y={480} center w={1400} start={clue} size={52} color={MUT}>one clue:</Tx>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 570, display: 'flex', justifyContent: 'center', opacity: F(f, clue + 6) }}>
        <div style={{ background: '#fff', borderRadius: 28, border: `6px solid ${GRN}`, padding: '20px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          least common multiple = sum + greatest common factor
        </div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = [F(f, wf(scene, 1, 'add'), 18), F(f, L(scene, 2), 18), F(f, wf(scene, 2, 'what'), 18)];
  const at = ['a', 'b', 'c', 'd', 'e'].map((k) => wf(scene, 3, k));
  return (
    <>
      <QCard y={170} size={60} hi={hi} />
      <Choices5 y={610} size={64} glow={at.map((a) => pulse(f, a, a + 30))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} size={48} w={1760} />
    <Choices5 y={350} size={52} />
    <div style={{ position: 'absolute', left: 260, top: 560 }}>
      <Tile size={120}>10</Tile>
    </div>
    <div style={{ position: 'absolute', left: 430, top: 560 }}>
      <Tile size={120}>35</Tile>
    </div>
    <Chip x={660} y={500} start={wf(scene, 0, 'greatest')} color={GRN} border={GRN} size={48}>greatest common factor 5</Chip>
    <Chip x={660} y={610} start={wf(scene, 0, 'least')} size={48}>least common multiple 70</Chip>
    <Eq x={430} y={730} parts={[['45 + 5', wf(scene, 1, 'forty')], ['= 50', wf(scene, 1, 'fifty')]]} />
    <Eq x={980} y={730} parts={[[T`70 \ne 50`, wf(scene, 1, 'seventy')]]} color={RED} />
    <Verdict x={1320} y={725} start={wf(scene, 1, 'fails')}>fails</Verdict>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} size={48} w={1760} />
    <Choices5 y={325} size={52} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={635} tick={TICK} />
    </div>
  </>
);

const Blocks: SceneComponent = ({ scene }) => {
  const bs = wf(scene, 0, 'numbers');
  const cancel = wf(scene, 4, 'cancel');
  const gg = T`\cancel{${g}}`;
  const sumRow = (k: string): [string, number][] => [
    [`${k} ${X} ${x} ${X} ${y}`, wf(scene, 3, 'clue')],
    [`= ${k} ${X} ${x}`, wf(scene, 3, 'sum')],
    [`{}+ ${k} ${X} ${y}`, wf(scene, 3, 'plus', 0)],
    [`{}+ ${k}`, wf(scene, 3, 'plus', 1)],
  ];
  return (
    <>
      <Chip x={160} y={160} start={wf(scene, 0, 'greatest')} size={52} color={GRN} border={GRN}>greatest common factor = g</Chip>
      <BlockRow x={160} y={270} n={2} start={bs} />
      <Tx x={410} y={266} start={bs + 12} size={64} color={MUT} w={60}>…</Tx>
      <Chip x={490} y={274} start={bs + 16} size={48} color={VIO} border={VIO}>x blocks</Chip>
      <BlockRow x={160} y={370} n={4} start={bs + 12} />
      <Tx x={650} y={366} start={bs + 34} size={64} color={MUT} w={60}>…</Tx>
      <Chip x={730} y={374} start={bs + 38} size={48} color={VIO} border={VIO}>y blocks</Chip>
      <Eq x={1120} y={275} parts={[[`${g} ${X} ${x}`, wf(scene, 0, 'times', 0)]]} size={60} />
      <Eq x={1120} y={375} parts={[[`${g} ${X} ${y}`, wf(scene, 0, 'times', 1)]]} size={60} />
      <Chip x={160} y={500} start={L(scene, 1)} end={L(scene, 2) - 10} size={50}>x and y share no factor bigger than 1</Chip>
      <Tx x={160} y={620} start={wf(scene, 1, 'or g')} end={L(scene, 2) - 10} color={MUT} w={1400}>(or g wouldn't be the greatest)</Tx>
      <Eq x={160} y={490} parts={[[LCM, wf(scene, 2, 'least')], [`= ${g} ${X} ${x} ${X} ${y}`, wf(scene, 2, "that's")]]} />
      <Eq x={160} y={600} end={cancel} parts={sumRow(g)} size={58} />
      <Eq x={160} y={600} parts={sumRow(gg).map(([t]): [string, number] => [t, cancel])} size={58} />
      <Eq x={600} y={705} parts={[[`${x} ${X} ${y} = ${x} + ${y} + 1`, wf(scene, 4, 'equals')]]} size={62} box edge={GRN} />
    </>
  );
};

const GX = 330;
const GY = 365;
const DotGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = F(f, wf(scene, 1, 'row'), 8);
  const lift = F(f, wf(scene, 1, 'so'), 25);
  const two = wf(scene, 3, 'two dots');
  const back = wf(scene, 4, 'row');
  const gen = 1 - F(f, two, 10);
  return (
    <>
      {gen > 0 && <Grid x={GX} y={GY} cols={7} rows={5} start={L(scene, 0)} end={two} cut={cut} lift={lift} corner={pulse(f, wf(scene, 1, 'corner'), L(scene, 2))} fade />}
      <Chip x={GX - 20} y={185} start={wf(scene, 0, 'y')} end={two} size={48} color={VIO}>y dots in each row</Chip>
      <Tx x={50} y={GY + 120} start={wf(scene, 0, 'x')} end={two} color={VIO} w={180}>x rows</Tx>
      {/* the two left-over dots, then the row and column put back: a 2 by 3 grid */}
      <Grid x={GX} y={GY} cols={3} rows={2} sp={110} start={two} border={F(f, back, 18)} cut={1} />
      <Chip x={GX + 40} y={520} start={wf(scene, 3, 'one by two')} end={back} size={52}>1 by 2</Chip>
      <Chip x={GX + 40} y={520} start={wf(scene, 4, 'two by three')} size={52}>2 by 3</Chip>
      <Eq x={970} y={200} end={L(scene, 3) - 8} parts={[[`${x} ${X} ${y}`, wf(scene, 0, 'times')], [`= ${x} + ${y} + 1`, wf(scene, 0, 'so')], [T`\text{ dots}`, wf(scene, 0, 'so')]]} size={60} />
      <Eq x={970} y={330} end={L(scene, 3) - 8} parts={[[T`\text{take away } ${x} + ${y} - 1`, wf(scene, 1, 'x')]]} size={56} color={RED} />
      <Eq x={970} y={490} end={L(scene, 3) - 8} parts={[[`(${x} + ${y} + 1)`, wf(scene, 2, 'one', 0)], [`{}- (${x} + ${y} - 1)`, wf(scene, 2, 'took')], ['= 2', wf(scene, 2, 'two')]]} size={56} />
      <Chip x={970} y={620} start={wf(scene, 2, 'two')} end={L(scene, 3) - 8} size={56} color={GRN} border={GRN}>2 dots left</Chip>
      <Tx x={900} y={240} start={L(scene, 3)} end={L(scene, 4) - 8} size={56}>What's left is a smaller grid.</Tx>
      <Tx x={900} y={340} start={wf(scene, 3, 'only')} end={L(scene, 4) - 8} size={56} color={GRN}>2 dots: only 1 by 2</Tx>
      <Eq x={900} y={240} parts={[[`${x} = 2`, wf(scene, 4, 'two', 1)], [T`\quad ${y} = 3`, wf(scene, 4, 'three', 1)]]} size={72} />
      <Verdict x={900} y={400} ok start={wf(scene, 4, 'no')}>no shared factor bigger than 1</Verdict>
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const nine = L(scene, 1);
  const reveal = L(scene, 4);
  const f = useCurrentFrame();
  return (
    <>
      <BlockRow x={160} y={190} n={2} start={4} end={nine} />
      <BlockRow x={160} y={290} n={3} start={14} end={nine} />
      <BlockRow x={160} y={190} n={2} label="9" start={nine - 12} />
      <BlockRow x={160} y={290} n={3} label="9" start={nine - 12} />
      <Eq x={760} y={180} parts={[[`2${g} + 3${g}`, wf(scene, 0, 'two')], [`= 5${g}`, wf(scene, 0, 'five')], ['= 45', wf(scene, 0, 'forty')]]} size={64} />
      <Eq x={760} y={295} parts={[[`${g} = 9`, wf(scene, 0, 'nine')]]} size={72} box edge={GRN} />
      <Eq x={160} y={430} parts={[[`9 ${X} 2`, wf(scene, 1, 'nine', 0)], ['= 18', wf(scene, 1, 'eighteen')]]} size={64} />
      <Eq x={760} y={430} parts={[[`9 ${X} 3`, wf(scene, 1, 'nine', 1)], ['= 27', wf(scene, 1, 'twenty')]]} size={64} />
      <Eq x={160} y={545} parts={[[`${LCM} = 54`, wf(scene, 2, 'fifty')]]} />
      <Eq x={1060} y={545} parts={[['45 + 9', wf(scene, 2, 'plus')], ['= 54', wf(scene, 2, 'nine')]]} />
      <Verdict x={1460} y={540} ok start={wf(scene, 2, 'fits')} />
      <Eq x={360} y={705} parts={[[`18 ${X} 27`, wf(scene, 3, 'eighteen')], ['=', wf(scene, 3, 'is')]]} size={76} />
      <Burst x={1100} y={750} start={reveal} seed={486} />
      {f >= reveal && (
        <Badge x={830} y={700} start={reveal}>
          <span>C</span>
          <span>486</span>
        </Badge>
      )}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const early = L(scene, 4) - 10;
  const match = wf(scene, 7, 'eighty');
  const rows: [string, number, string, number, number, boolean][] = [
    [T`1 \times 46 = 46`, wf(scene, 5, 'one'), 'no', 200, 530, false],
    [T`3 \times 48 = 144`, wf(scene, 5, 'three'), 'no', 200, 630, false],
    [T`5 \times 50 = 250`, wf(scene, 6, 'five'), 'no', 200, 730, false],
    [T`15 \times 60 = 900`, wf(scene, 6, 'fifteen'), 'no', 1060, 530, false],
    [T`9 \times 54 = 486`, wf(scene, 7, 'nine'), 'yes', 1060, 630, true],
  ];
  const verdictAt = [wf(scene, 5, 'not'), wf(scene, 5, 'not'), wf(scene, 6, 'not'), wf(scene, 6, 'not'), match];
  return (
    <>
      <Choices5 y={145} size={56} green={f >= match ? 1 : 0} />
      <Eq x={520} y={250} end={early} parts={[[`(${g} ${X} ${x}) ${X} (${g} ${X} ${y})`, wf(scene, 0, 'product')]]} size={68} />
      <Eq x={520} y={360} end={early} parts={[[`= ${g} ${X} \\underbrace{(${g} ${X} ${x} ${X} ${y})}_{\\mathclap{\\text{least common multiple}}}`, wf(scene, 1, "that's")]]} size={70} />
      <Eq x={520} y={600} end={early} parts={[[`${LCM} = 45 + ${g}`, wf(scene, 2, 'least')]]} size={56} />
      <Eq x={520} y={680} end={early} parts={[[T`\text{product} = ${g} \times (45 + ${g})`, wf(scene, 2, 'so')]]} size={56} />
      <Eq x={520} y={280} parts={[[T`\text{product} = ${g} \times (45 + ${g})`, L(scene, 4) - 6]]} size={60} box edge={GRN} />
      <Tx x={960} y={770} center w={1600} start={wf(scene, 3, 'divides')} end={early} size={52} color={GRN}>g divides both numbers, so g divides 45</Tx>
      {[1, 3, 5, 9, 15, 45].map((v, i) => {
        const s = v === 45 ? wf(scene, 4, 'forty') : wf(scene, 4, ['one', 'three', 'five', 'nine', 'fifteen'][i]);
        return (
          <Chip key={v} x={400 + i * 200} y={405} start={s} size={52} color={v === 45 ? MUT : GRN} border={v === 45 ? RED : GRN}>
            {v}
            {v === 45 && <Cross size={44} />}
          </Chip>
        );
      })}
      <Tx x={300} y={416} start={L(scene, 4)} size={52} color={GRN} w={90}>g</Tx>
      <Tx x={960} y={545} center w={1700} start={wf(scene, 4, 'too')} end={L(scene, 5) - 8} size={52} color={RED}>45 is too big: 45 + 45 = 90, already more than 45</Tx>
      {rows.map(([tex, s, , px, py, ok], i) => (
        <Eq key={i} x={px} y={py} parts={[[tex, s]]} color={ok && f >= match ? OK : C.ink} />
      ))}
      {rows.map(([, , , px, py, ok], i) => (
        <Verdict key={i} x={px + 520} y={py - 6} ok={ok} start={verdictAt[i]}>{ok ? 'C' : undefined}</Verdict>
      ))}
      <Chip x={900} y={725} start={L(scene, 8)} size={48} border={VIO} color={VIO}>Use it: choices + few values to try</Chip>
    </>
  );
};

const TrapHead: React.FC<{ x: number; y: number; letter: string; val: string; start: number; end?: number; glow?: number }> = ({ x: px, y: py, letter, val, start, end, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', alignItems: 'center', gap: 16, opacity: o, whiteSpace: 'nowrap' }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px ${AMB}` : undefined }}>{letter}</div>
      <div style={{ background: '#fff', borderRadius: 22, padding: '4px 26px', border: `4px solid ${RED}`, fontSize: 56, fontWeight: 800 }}>{val}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lA = wf(scene, 5, 'fits') - 14;
  const row = (i: number, py: number, a: number, b: number, lcm: number, k: number, nums: string, last: string) => (
    <>
      <Eq x={420} y={py} end={lA} parts={[[`${a} + ${b} = 45`, L(scene, i) + 4]]} />
      <Eq x={420} y={py + 70} end={lA} parts={[[`${a} ${X} ${b} = ${a * b}`, wf(scene, i, nums)]]} />
      <Eq x={870} y={py} end={lA} parts={[[`${LCM} = ${lcm}`, wf(scene, i, 'least')]]} />
      <Eq x={870} y={py + 70} end={lA} parts={[[`\\text{clue wants } 45 + ${k}`, wf(scene, i, 'plus')], [`= ${45 + k}`, wf(scene, i, last)]]} />
      <Verdict x={1745} y={py + 32} start={wf(scene, i, last)} end={lA} />
    </>
  );
  const line6 = L(scene, 6);
  const X0 = (v: number) => 300 + (v - 340) * 30;
  const jumps = wf(scene, 6, 'jumps');
  return (
    <>
      <Chip x={440} y={160} start={wf(scene, 1, 'wants')} end={lA} size={48} border={GRN}>clue: 45 + greatest common factor</Chip>
      <TrapHead x={100} y={320} letter="B" val="450" start={wf(scene, 0, 'b')} end={lA} glow={pulse(f, L(scene, 2), L(scene, 3))} />
      <TrapHead x={100} y={500} letter="D" val="500" start={wf(scene, 0, 'd')} end={lA} glow={pulse(f, L(scene, 3), L(scene, 4))} />
      <TrapHead x={100} y={680} letter="E" val="506" start={wf(scene, 0, 'e')} end={lA} glow={pulse(f, L(scene, 4), lA)} />
      <Tx x={1150} y={470} center w={1300} start={wf(scene, 0, 'skipped')} end={L(scene, 1) - 8} size={56} color={RED}>They add to 45, but skip the clue</Tx>
      {row(2, 300, 15, 30, 30, 15, 'fifteen', 'sixty')}
      {row(3, 480, 20, 25, 100, 5, 'twenty', 'fifty')}
      {row(4, 660, 22, 23, 506, 1, 'twenty', 'one')}
      <TrapHead x={160} y={160} letter="A" val="360" start={lA + 8} />
      <Verdict x={560} y={170} start={wf(scene, 5, 'fits')}>fits no pair</Verdict>
      <Tx x={960} y={340} center w={1700} start={wf(scene, 5, 'closer')} end={line6 - 6} size={60}>sum 45: closer numbers → bigger product</Tx>
      {f >= line6 - 6 && (
        <Stage>
          <g opacity={F(f, line6, 12)}>
            <line x1={200} y1={520} x2={1700} y2={520} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <circle cx={X0(360)} cy={520} r={22} fill={C.bg} stroke={RED} strokeWidth={8} />
            <text x={X0(360)} y={440} fontSize={60} fontWeight={900} textAnchor="middle" fill={RED}>360</text>
            <g opacity={F(f, wf(scene, 6, 'fifty'))}>
              <circle cx={X0(350)} cy={520} r={22} fill={C.ink} />
              <text x={X0(350)} y={610} fontSize={60} fontWeight={900} textAnchor="middle" fill={C.ink}>350</text>
              <text x={X0(350)} y={680} fontSize={48} fontWeight={800} textAnchor="middle" fill={MUT}>10 × 35</text>
            </g>
            <g opacity={F(f, wf(scene, 6, 'seventy'))}>
              <circle cx={X0(374)} cy={520} r={22} fill={C.ink} />
              <text x={X0(374)} y={610} fontSize={60} fontWeight={900} textAnchor="middle" fill={C.ink}>374</text>
              <text x={X0(374)} y={680} fontSize={48} fontWeight={800} textAnchor="middle" fill={MUT}>11 × 34</text>
            </g>
            <path d={`M ${X0(350)} 490 Q ${(X0(350) + X0(374)) / 2} 225 ${X0(374)} 490`} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="1200" strokeDashoffset={1200 * (1 - F(f, jumps, 24))} />
          </g>
        </Stage>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = [F(f, wf(scene, 0, 'fifty'), 18), F(f, L(scene, 1), 18), F(f, wf(scene, 1, 'find'), 18)];
  return <QCard y={260} size={60} hi={hi} text={VARIANT_Q} />;
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} size={52} text={VARIANT_Q} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
    </div>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e0 = L(scene, 1) - 8;
  const e2 = L(scene, 3) + 32; // 'works' stays 2 s
  const e3 = L(scene, 5);
  const full2 = F(f, wf(scene, 1, 'three'), 18);
  const full5 = F(f, wf(scene, 2, 'x is'), 18);
  const bs = L(scene, 4);
  const reveal = L(scene, 5);
  return (
    <>
      <Eq x={160} y={170} end={e0} parts={[[`${x} ${X} ${y} = ${x} + ${y} + 3`, wf(scene, 0, 'x')]]} size={64} box edge={GRN} />
      <Grid x={300} y={420} cols={7} rows={5} start={L(scene, 0)} end={e0} cut={F(f, wf(scene, 0, 'take'), 8)} lift={F(f, wf(scene, 0, 'take'), 25)} fade />
      <Eq x={960} y={420} end={e0} parts={[[`(${x} + ${y} + 3)`, wf(scene, 0, 'take')], [`{}- (${x} + ${y} - 1)`, wf(scene, 0, 'minus')], ['= 4', wf(scene, 0, 'four')]]} />
      <Chip x={960} y={540} start={wf(scene, 0, 'four')} end={e0} size={56} color={GRN} border={GRN}>4 dots left</Chip>
      {/* 2 by 2 */}
      <Tx x={460} y={170} center w={700} start={wf(scene, 1, 'two')} end={e2} size={60}>2 by 2?</Tx>
      {f < e2 + 10 && <Grid x={350} y={350} cols={3} rows={3} sp={100} start={wf(scene, 1, 'two')} end={e2} border={full2} cut={1} />}
      <Eq x={300} y={620} end={e2} parts={[[`${x} = 3,\\; ${y} = 3`, wf(scene, 1, 'three')]]} />
      <Verdict x={240} y={720} start={wf(scene, 1, 'sharing')} end={e2}>share a factor of 3</Verdict>
      {/* 1 by 4 */}
      <Tx x={1420} y={170} center w={700} start={L(scene, 2)} end={e2} size={60}>1 by 4?</Tx>
      <Grid x={1200} y={400} cols={5} rows={2} sp={100} start={wf(scene, 2, 'one')} end={e2} border={full5} cut={1} />
      <Eq x={1260} y={620} end={e2} parts={[[`${x} = 2,`, wf(scene, 2, 'two')], [`${y} = 5`, wf(scene, 2, 'five')]]} />
      <Verdict x={1360} y={720} ok start={wf(scene, 2, 'works')} end={e2}>works</Verdict>
      {/* the numbers */}
      <BlockRow x={160} y={200} n={2} label={f >= bs ? '8' : 'g'} start={L(scene, 3) + 40} />
      <BlockRow x={160} y={300} n={5} label={f >= bs ? '8' : 'g'} start={L(scene, 3) + 48} />
      <Eq x={900} y={190} parts={[['2 + 5', e2], ['= 7', wf(scene, 3, 'seven')]]} size={60} />
      <Eq x={900} y={300} parts={[[`7 ${X} ${g}`, wf(scene, 3, 'seven', 1)], ['= 56', wf(scene, 3, 'fifty')]]} size={60} />
      <Eq x={1450} y={300} parts={[[`${g} = 8`, wf(scene, 3, 'eight', 1)]]} size={64} box edge={GRN} />
      <Eq x={160} y={460} parts={[[`8 ${X} 2`, wf(scene, 4, 'eight', 0)], ['= 16', wf(scene, 4, 'sixteen', 0)]]} size={64} />
      <Eq x={900} y={460} parts={[[`8 ${X} 5`, wf(scene, 4, 'eight', 1)], ['= 40', wf(scene, 4, 'forty', 0)]]} size={64} />
      <Eq x={420} y={660} parts={[[`16 ${X} 40`, wf(scene, 4, 'sixteen', 1)], ['=', wf(scene, 4, 'is')]]} size={76} />
      <Burst x={1200} y={700} start={reveal} seed={640} />
      {f >= e3 && <Badge x={940} y={650} start={reveal}>640</Badge>}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const grid = wf(scene, 0, 'grid');
  return (
    <>
      <BlockRow x={160} y={200} n={2} start={wf(scene, 0, 'numbers')} />
      <BlockRow x={160} y={300} n={3} start={wf(scene, 0, 'numbers') + 10} />
      <Tx x={620} y={200} start={wf(scene, 0, 'greatest')} size={52} w={1280}>numbers = blocks of the <span style={{ color: GRN }}>greatest common factor</span></Tx>
      <Eq x={160} y={460} parts={[[`${x} ${X} ${y} = ${x} + ${y} + 1`, wf(scene, 0, 'cancel')]]} size={64} box edge={GRN} />
      <Grid x={1200} y={460} cols={3} rows={2} sp={110} start={grid} cut={1} />
      <Chip x={1140} y={660} start={grid} size={50}>a small grid</Chip>
      <SignOff start={wf(scene, 1, 'keep')} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-blocks': Blocks,
  'sol1-grid': DotGrid,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two hidden numbers and the clue; never the answer, the pair or a choice.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack', 'the', <span key="p" style={{ color: GRN }}>Pair</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <Tile />
        <span>+</span>
        <Tile />
        <span>= 45</span>
      </div>
      <div style={{ background: '#fff', borderRadius: 28, padding: '20px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${GRN}`, fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>
        LCM = sum + GCF
      </div>
    </div>
  </ThumbFrame>
);
