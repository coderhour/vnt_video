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

export const SLUG = '2026-12-24-lcm-minus-gcf-84';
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

// ---------------------------------------------------------------- question card + choices
type Seg = [string, number];
const SEGS_Q: Seg[] = [
  ['Two positive integers have ', -1],
  ['sum 48', 0],
  [', and their ', -1],
  ['least common multiple minus their greatest common factor is 84.', 1],
  [' ', -1],
  ['What is their product?', 2],
];
const VARIANT_Q: Seg[] = [
  ['Two positive integers have ', -1],
  ['sum 35', 0],
  [', and their ', -1],
  ['least common multiple minus their greatest common factor is 45.', 1],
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

const CH = ['420', '540', '560', '576', '588'];
const Choices5: React.FC<{ y: number; size?: number; glow?: number[]; green?: boolean }> = ({ y: py, size = 60, glow = [], green }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: py, display: 'flex', justifyContent: 'center', gap: 28 }}>
    {CH.map((c, i) => {
      const gl = glow[i] ?? 0;
      const ok = i === 1 && green;
      return (
        <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, borderRadius: 18, padding: '6px 30px', fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 0 ${6 * gl}px ${AMB}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * gl})` }}>
          <span style={{ color: ok ? '#fff' : C.muted, marginRight: 16 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);

// ---------------------------------------------------------------- the table of g values and the panel of pairs to try
const ROW_Y = [372, 451, 530, 609, 688, 767];
type RowT = { g: number; s: number; p: number; at: [number, number, number, number]; ok?: boolean }; // at: g, sum, product, verdict
const Table: React.FC<{ sum: number; diff: number; heads: [number, number]; rows: RowT[]; end?: number }> = ({ sum, diff, heads, rows, end }) => (
  <>
    <Eq x={60} y={262} end={end} parts={[[g, heads[0]]]} />
    <Eq x={150} y={262} end={end} parts={[[T`${x} + ${y} = ${sum} \div ${g}`, heads[0]]]} />
    <Eq x={640} y={262} end={end} parts={[[T`${x} \times ${y} - 1 = ${diff} \div ${g}`, heads[1]]]} />
    {rows.map((r, i) => (
      <div key={r.g}>
        <Eq x={60} y={ROW_Y[i]} end={end} parts={[[`${r.g}`, r.at[0]]]} color={GRN} />
        <Eq x={330} y={ROW_Y[i]} end={end} parts={[[`${r.s}`, r.at[1]]]} />
        <Eq x={690} y={ROW_Y[i]} end={end} parts={[[`${r.p - 1} + 1 = ${r.p}`, r.at[2]]]} />
        <Mark x={1090} y={ROW_Y[i] + 6} start={r.at[3]} end={end} ok={r.ok} />
      </div>
    ))}
  </>
);

const Mark: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean }> = ({ x: px, y: py, start, end, ok }) => {
  const f = useCurrentFrame();
  const o = F(f, start) * (end === undefined ? 1 : 1 - F(f, end, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: px, top: py, opacity: o }}>{ok ? <Tick size={56} /> : <Cross size={56} />}</div>;
};

/** Pairs with one fixed sum, smallest product first; the "want" row sits where the wanted product belongs. */
type Item = { parts: [string, number][]; want?: boolean; color?: string };
const Panel: React.FC<{ sum: number; start: number; end?: number; items: Item[] }> = ({ sum, start, end, items }) => {
  const f = useCurrentFrame();
  const o = F(f, start) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1270, top: 245, width: 570, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 40px 26px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o }}>
      <div style={{ height: 88 }}><Tex tex={`${x} + ${y} = ${sum}`} size={56} /></div>
      {items.map((it, i) => (
        <div key={i} style={{ height: 88, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: F(f, Math.min(...it.parts.map((p) => p[1]))), ...(it.want && { borderTop: `5px dashed ${VIO}`, borderBottom: `5px dashed ${VIO}`, boxSizing: 'border-box' as const }) }}>
          {it.parts.map(([t, s], k) => (
            <span key={k} style={{ opacity: F(f, s) }}><Tex tex={t} size={56} color={it.want ? VIO : it.color ?? C.ink} /></span>
          ))}
        </div>
      ))}
    </div>
  );
};
const want = (p: number, s: number): Item => ({ want: true, parts: [[T`\text{want } ${p}`, s]] });
const pair = (a: number, b: number, s: number, s2 = s, color?: string): Item => ({ color, parts: [[`${a} ${X} ${b}`, s], [`= ${a * b}`, s2]] });

// ---------------------------------------------------------------- scenes
const Tile: React.FC<{ size?: number; children?: React.ReactNode }> = ({ size = 130, children = '?' }) => (
  <div style={{ width: size * 1.15, height: size, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${VIO}`, background: '#fff', color: VIO, fontSize: size * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sum = F(f, wf(scene, 0, 'forty-eight'));
  const which = pulse(f, wf(scene, 0, 'which'), scene.frames);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, fontSize: 120, fontWeight: 900 }}>
        <div style={{ transform: `scale(${1 + 0.1 * which})` }}><Tile size={170} /></div>
        <span>+</span>
        <div style={{ transform: `scale(${1 + 0.1 * which})` }}><Tile size={170} /></div>
        <span style={{ opacity: sum }}>= 48</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 540, display: 'flex', justifyContent: 'center', opacity: F(f, wf(scene, 0, 'eighty-four')) }}>
        <div style={{ background: '#fff', borderRadius: 28, border: `6px solid ${GRN}`, padding: '20px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          least common multiple − greatest common factor = 84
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
      <QCard y={190} size={60} hi={hi} />
      <Choices5 y={580} size={64} glow={at.map((a) => pulse(f, a, a + 45))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = F(f, wf(scene, 0, 'thirty-two'));
  return (
    <>
      <QCard y={140} size={48} w={1760} />
      <Choices5 y={340} size={52} />
      <div style={{ position: 'absolute', left: 130, top: 550, display: 'flex', alignItems: 'center', gap: 22, fontSize: 80, fontWeight: 900 }}>
        <div style={{ opacity: F(f, wf(scene, 0, 'sixteen')) }}><Tile size={120}>16</Tile></div>
        <span style={{ opacity: b }}>+</span>
        <div style={{ opacity: b }}><Tile size={120}>32</Tile></div>
        <span style={{ opacity: F(f, wf(scene, 0, 'forty-eight')) }}>= 48</span>
      </div>
      <Chip x={860} y={500} start={wf(scene, 1, 'sixteen')} color={GRN} border={GRN} size={52}>greatest common factor 16</Chip>
      <Chip x={860} y={610} start={wf(scene, 1, 'thirty-two')} size={52}>least common multiple 32</Chip>
      <Eq x={860} y={735} parts={[['32 - 16', wf(scene, 1, "that's")], ['= 16', wf(scene, 1, 'sixteen', 1)]]} size={64} />
      <Verdict x={1340} y={733} start={wf(scene, 1, 'not')}>not 84</Verdict>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} size={48} w={1760} />
    <Choices5 y={325} size={52} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={635} tick={TICK} />
    </div>
  </>
);

/** Generic bars: a few g blocks, then "…". */
const Bars: React.FC<{ y: number; start: number }> = ({ y: py, start }) => (
  <>
    <BlockRow x={160} y={py} n={2} start={start} />
    <Tx x={410} y={py - 4} start={start + 12} size={64} color={MUT} w={60}>…</Tx>
    <Chip x={490} y={py + 2} start={start + 16} size={48} color={VIO} border={VIO}>x blocks</Chip>
    <BlockRow x={160} y={py + 100} n={4} start={start + 12} />
    <Tx x={650} y={py + 96} start={start + 34} size={64} color={MUT} w={60}>…</Tx>
    <Chip x={730} y={py + 102} start={start + 38} size={48} color={VIO} border={VIO}>y blocks</Chip>
  </>
);

const Blocks: SceneComponent = ({ scene }) => (
  <>
    <Chip x={160} y={150} start={wf(scene, 0, 'greatest')} size={52} color={GRN} border={GRN}>greatest common factor = g</Chip>
    <Bars y={260} start={wf(scene, 0, 'numbers')} />
    <Eq x={1120} y={265} parts={[[`${g} ${X} ${x}`, wf(scene, 0, 'times', 0)]]} size={60} />
    <Eq x={1120} y={365} parts={[[`${g} ${X} ${y}`, wf(scene, 0, 'times', 1)]]} size={60} />
    <Chip x={160} y={500} start={L(scene, 1)} end={L(scene, 2) - 10} size={50}>x and y share no factor bigger than 1</Chip>
    <Tx x={160} y={620} start={wf(scene, 1, 'or g')} end={L(scene, 2) - 10} color={MUT} w={1400}>(or g wouldn't be the greatest)</Tx>
    <Eq x={160} y={490} parts={[[LCM, wf(scene, 2, 'least')], [`= ${g} ${X} ${x} ${X} ${y}`, wf(scene, 2, "that's")]]} />
    <Eq x={160} y={600} size={58} parts={[
      [`${g} ${X} ${x}`, wf(scene, 3, 'g', 0)],
      [`+\\; ${g} ${X} ${y}`, wf(scene, 3, 'plus')],
      [`= ${g} ${X} (${x} + ${y})`, wf(scene, 3, 'is')],
      ['= 48', wf(scene, 4, 'forty-eight')],
    ]} />
    <Eq x={160} y={715} size={58} parts={[
      ['84', wf(scene, 4, 'eighty-four')],
      [`= ${g} ${X} ${x} ${X} ${y}`, wf(scene, 4, 'g', 1)],
      [`-\\; ${g}`, wf(scene, 4, 'minus')],
      [`= ${g} ${X} (${x} ${X} ${y} - 1)`, wf(scene, 4, 'so', 1)],
    ]} />
    <Chip x={1370} y={595} start={wf(scene, 4, 'divides', 0)} size={52} color={GRN} border={GRN}>g divides 48</Chip>
    <Chip x={1370} y={710} start={wf(scene, 4, 'divides', 1)} size={52} color={GRN} border={GRN}>g divides 84</Chip>
  </>
);

const GChips: React.FC<{ vals: [number, number][]; note: string; noteAt: number; end?: number }> = ({ vals, note, noteAt, end }) => (
  <>
    <Eq x={60} y={146} end={end} parts={[[`${g} =`, 0]]} size={60} />
    {vals.map(([v, s], i) => <Chip key={v} x={190 + i * 125} y={135} start={s} end={end} size={54} color={GRN} border={GRN}>{v}</Chip>)}
    <Tx x={220 + vals.length * 125 + 40} y={148} start={noteAt} end={end} size={54} w={800}>{note}</Tx>
  </>
);

const List: SceneComponent = ({ scene }) => {
  const [a, b] = [2, 3];
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <GChips vals={[[1, w(0, 'one')], [2, w(0, 'two')], [3, w(0, 'three')], [4, w(0, 'four')], [6, w(0, 'six')], [12, w(0, 'twelve')]]} note="divide both 48 and 84" noteAt={w(0, 'only')} />
      <Table sum={48} diff={84} heads={[w(1, 'x', 0), w(1, 'x', 1)]} rows={[
        { g: 12, s: 4, p: 8, at: [w(a, 'twelve'), w(a, 'four'), w(a, 'seven'), w(a, 'missed')] },
        { g: 6, s: 8, p: 15, at: [w(b, 'six'), w(b, 'eight'), w(b, 'fourteen'), w(b, 'fit')], ok: true },
      ]} />
      <Panel sum={4} start={w(a, 'four')} end={w(b, 'eight') - 12} items={[
        pair(2, 2, w(a, 'two times two'), w(a, 'four', 1)),
        { color: RED, parts: [[T`\text{the most}`, w(a, 'most')]] },
        want(8, w(a, 'eight')),
      ]} />
      <Panel sum={8} start={w(b, 'eight')} items={[
        want(15, w(b, 'fifteen')),
        pair(3, 5, w(b, 'three'), w(b, 'five'), OK),
        { color: OK, parts: [['3 + 5 = 8', w(b, 'fit')]] },
      ]} />
    </>
  );
};

const Others: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const p = [1, 2, 3, 4].map((i) => w(i, 'product'));
  const cl = w(0, 'closer');
  return (
    <>
      <Tx x={60} y={148} start={w(0, 'fixed')} size={56} w={1500}>Same sum: closer numbers → bigger product</Tx>
      <Table sum={48} diff={84} heads={[-30, -30]} rows={[
        { g: 12, s: 4, p: 8, at: [-30, -30, -30, -30] },
        { g: 6, s: 8, p: 15, at: [-30, -30, -30, -30], ok: true },
        { g: 4, s: 12, p: 22, at: [w(1, 'four'), w(1, 'twelve'), w(1, 'twenty-two'), w(1, 'jumps')] },
        { g: 3, s: 16, p: 29, at: [w(2, 'three'), w(2, 'sixteen'), w(2, 'twenty-nine'), w(2, 'missed')] },
        { g: 2, s: 24, p: 43, at: [w(3, 'two'), w(3, 'twenty-four'), w(3, 'forty-three'), w(3, 'missed')] },
        { g: 1, s: 48, p: 85, at: [w(4, 'one'), w(4, 'forty-eight'), w(4, 'eighty-five'), w(4, 'ninety-two') + 12] },
      ]} />
      {/* the panel sol1-list ended on, until the list of pairs replaces it */}
      <Panel sum={8} start={-30} end={w(0, 'fixed') - 12} items={[want(15, -30), pair(3, 5, -30, -30, OK), { color: OK, parts: [['3 + 5 = 8', -30]] }]} />
      <Panel sum={8} start={w(0, 'fixed')} end={p[0] - 12} items={[pair(1, 7, cl), pair(2, 6, cl + 14), pair(3, 5, cl + 28), pair(4, 4, cl + 42)]} />
      <Panel sum={12} start={p[0]} end={p[1] - 12} items={[pair(2, 10, w(1, 'two times'), w(1, 'is twenty', 0)), want(22, w(1, 'twenty-two')), pair(3, 9, w(1, 'three times'), w(1, 'twenty-seven'))]} />
      <Panel sum={16} start={p[1]} end={p[2] - 12} items={[pair(1, 15, w(2, 'fifteen')), pair(2, 14, w(2, 'twenty-eight')), want(29, w(2, 'twenty-nine')), pair(3, 13, w(2, 'thirty-nine'))]} />
      <Panel sum={24} start={p[2]} end={p[3] - 12} items={[pair(1, 23, w(3, 'twenty-three')), want(43, w(3, 'forty-three')), pair(2, 22, w(3, 'forty-four'))]} />
      <Panel sum={48} start={p[3]} items={[pair(1, 47, w(4, 'forty-seven')), want(85, w(4, 'eighty-five')), pair(2, 46, w(4, 'ninety-two'))]} />
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const reveal = L(scene, 3);
  return (
    <>
      <Eq x={160} y={150} parts={[[T`\text{only } ${g} = 6 \text{ works}`, w(0, 'g')]]} size={60} box edge={GRN} />
      <BlockRow x={160} y={280} n={3} label="6" start={w(0, 'six times three')} />
      <BlockRow x={160} y={380} n={5} label="6" start={w(0, 'six times five')} />
      <Eq x={860} y={282} parts={[[`6 ${X} 3`, w(0, 'six times three')], ['= 18', w(0, 'eighteen')]]} size={64} />
      <Eq x={860} y={382} parts={[[`6 ${X} 5`, w(0, 'six times five')], ['= 30', w(0, 'thirty')]]} size={64} />
      <Eq x={160} y={505} parts={[['18 + 30', w(1, 'add')], ['= 48', w(1, 'forty-eight')]]} size={60} />
      <Mark x={600} y={513} ok start={w(1, 'forty-eight') + 10} />
      <Eq x={160} y={605} parts={[[`${LCM} = 90`, w(1, 'ninety')]]} size={60} />
      <Eq x={1120} y={605} parts={[['90 - 6', w(1, 'minus')], ['= 84', w(1, 'eighty-four')]]} size={60} />
      <Mark x={1530} y={613} ok start={w(1, 'eighty-four') + 10} />
      <Eq x={360} y={735} parts={[[`18 ${X} 30`, w(2, 'eighteen')], ['=', w(2, 'is')]]} size={76} />
      <Burst x={1100} y={770} start={reveal} seed={540} />
      {f >= reveal && <Badge x={830} y={730} start={reveal}><span>B</span><span>540</span></Badge>}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const early = L(scene, 3) - 10;
  const small = w(3, 'smaller');
  const choice = w(5, 'choice');
  const rows: [number, number, number, number][] = [ // g, shown, product shown, mark
    [1, small, small + 12, small + 24],
    [2, small, small + 12, small + 24],
    [3, small, small + 12, small + 24],
    [4, w(3, 'four', 1), w(3, 'three hundred'), w(3, 'below')],
    [6, w(5, 'six', 1), w(5, 'five hundred'), choice],
    [12, w(4, 'twelve', 1), w(4, 'one thousand'), w(4, 'above')],
  ];
  return (
    <>
      <Choices5 y={128} size={56} green={f >= choice} />
      <Eq x={480} y={250} end={early} parts={[[T`\text{product} = (${g} \times ${x}) \times (${g} \times ${y})`, w(0, 'product')]]} size={64} />
      <Eq x={480} y={370} end={early} parts={[[T`\phantom{\text{product}} = ${g} \times \underbrace{(${g} \times ${x} \times ${y})}_{\mathclap{\text{least common multiple}}}`, w(1, 'g', 0)]]} size={68} />
      <Eq x={480} y={590} end={early} parts={[[`${LCM} = 84 + ${g}`, w(2, 'least')]]} size={56} />
      <Eq x={480} y={680} end={early} parts={[[T`\text{product} = ${g} \times (84 + ${g})`, w(2, 'plus') + 20]]} size={60} />
      <Tx x={960} y={775} center w={1500} start={w(2, 'test')} end={L(scene, 4) - 10} size={52} color={GRN}>values of g: 1, 2, 3, 4, 6, 12</Tx>
      <Eq x={560} y={242} parts={[[T`\text{product} = ${g} \times (84 + ${g})`, L(scene, 3) - 6]]} size={58} box edge={GRN} />
      {rows.map(([v, s, sp, m], i) => (
        <div key={v}>
          <Eq x={v < 12 ? 368 : 340} y={370 + i * 78} parts={[[`${v} ${X} ${84 + v}`, s], [`= ${v * (84 + v)}`, sp]]} color={v === 6 && f >= choice ? OK : C.ink} />
          <Mark x={860} y={376 + i * 78} start={m} ok={v === 6} />
        </div>
      ))}
      <Tx x={960} y={604} start={w(3, 'below')} color={RED} size={52}>below every choice</Tx>
      <Tx x={960} y={682} start={choice} color={OK} size={52}>choice B</Tx>
      <Tx x={960} y={762} start={w(4, 'above')} color={RED} size={52}>above every choice</Tx>
      <Tx x={960} y={448} start={small} color={RED} size={52}>smaller g, even less</Tx>
    </>
  );
};

const TrapHead: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 160, display: 'flex', alignItems: 'center', gap: 16, opacity: o, whiteSpace: 'nowrap' }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ background: '#fff', borderRadius: 22, padding: '4px 26px', border: `4px solid ${RED}`, fontSize: 56, fontWeight: 800 }}>{val}</div>
    </div>
  );
};

/** One product on a number line at y = 560: the dot, the value above, the pair below; `hollow` = no pair gives it. */
const Dot: React.FC<{ x: number; v: number; note?: string; start: number; hollow?: boolean }> = ({ x: px, v, note, start, hollow }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={F(f, start)}>
      <circle cx={px} cy={560} r={22} fill={hollow ? C.bg : C.ink} stroke={hollow ? RED : C.ink} strokeWidth={8} />
      <text x={px} y={650} fontSize={60} fontWeight={900} textAnchor="middle" fill={hollow ? RED : C.ink}>{v}</text>
      {note && <text x={px} y={722} fontSize={52} fontWeight={800} textAnchor="middle" fill={MUT}>{note}</text>}
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const [e0, e2, e3] = [1, 3, 4].map((i) => L(scene, i) - 8);
  const X0 = (v: number) => 950 + (v - 420) * 40;
  return (
    <>
      {/* A: no pair */}
      <TrapHead letter="A" val="420" start={0} end={e0} />
      <Verdict x={520} y={168} start={w(0, 'fits')} end={e0}>fits no pair that adds to 48</Verdict>
      {f < e0 + 10 && (
        <Stage>
          <g opacity={F(f, w(0, 'eleven') - 14) * (1 - F(f, e0, 10))}>
            <line x1={220} y1={560} x2={1680} y2={560} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <Dot x={X0(420)} v={420} start={w(0, 'eleven') - 14} hollow />
            <Dot x={X0(407)} v={407} note="11 × 37" start={w(0, 'four hundred seven')} />
            <Dot x={X0(432)} v={432} note="12 × 36" start={w(0, 'four hundred thirty-two')} />
            <path d={`M ${X0(407)} 520 Q ${(X0(407) + X0(432)) / 2} 200 ${X0(432)} 520`} fill="none" stroke={VIO} strokeWidth={8} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - F(f, w(0, 'four hundred thirty-two') + 6, 24)} opacity={f >= w(0, 'four hundred thirty-two') + 6 ? 1 : 0} />
          </g>
        </Stage>
      )}
      {/* C: only the first clue */}
      <TrapHead letter="C" val="560" start={L(scene, 1)} end={e2} />
      <Eq x={160} y={310} end={e2} parts={[[`20 ${X} 28 = 560`, w(1, 'twenty-eight')]]} size={64} />
      <Eq x={860} y={310} end={e2} parts={[['20 + 28 = 48', w(1, 'twenty-eight') + 12]]} size={64} />
      <Mark x={1330} y={322} ok start={w(1, 'twenty-eight') + 20} end={e2} />
      <Chip x={160} y={460} start={w(1, 'skipped')} end={w(2, 'one hundred forty') - 10} size={56} color={RED} border={RED}>second clue: skipped</Chip>
      <Eq x={160} y={450} end={e2} parts={[[`${LCM} = 140`, w(2, 'one hundred forty')]]} size={60} />
      <Eq x={160} y={550} end={e2} parts={[[T`\text{greatest common factor} = 4`, w(2, 'four', 0)]]} size={60} />
      <Eq x={160} y={680} end={e2} parts={[['140 - 4', w(2, "that's")], ['= 136', w(2, 'one hundred thirty-six')]]} size={68} />
      <Verdict x={720} y={682} start={w(2, 'apart')} end={e2}>not 84</Verdict>
      {/* D: two equal numbers */}
      <TrapHead letter="D" val="576" start={L(scene, 3)} end={e3} />
      <Eq x={160} y={310} end={e3} parts={[[`24 ${X} 24 = 576`, w(3, 'twenty-four', 0)]]} size={64} />
      <Eq x={160} y={450} end={e3} parts={[[`${LCM} = 24`, w(3, 'equal')]]} size={60} />
      <Eq x={160} y={550} end={e3} parts={[[T`\text{greatest common factor} = 24`, w(3, 'numbers')]]} size={60} />
      <Eq x={160} y={680} end={e3} parts={[['24 - 24', w(3, 'second')], ['= 0', w(3, 'zero')]]} size={68} />
      <Verdict x={620} y={682} start={w(3, 'zero') + 10} end={e3}>not 84</Verdict>
      {/* E: past the biggest product */}
      <TrapHead letter="E" val="588" start={L(scene, 4)} />
      <Verdict x={520} y={168} start={w(4, 'too')}>too big</Verdict>
      <Tx x={160} y={330} start={w(4, 'sum')} size={60} w={1500}>products of two numbers with sum 48:</Tx>
      {f >= L(scene, 4) && (
        <Stage>
          <g opacity={F(f, w(4, 'sum'))}>
            <line x1={220} y1={560} x2={1050} y2={560} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <Dot x={1050} v={576} note="24 × 24" start={w(4, 'twenty-four', 0)} />
            <Dot x={1500} v={588} start={w(4, 'sum')} hollow />
          </g>
          <text x={1050} y={505} fontSize={56} fontWeight={900} textAnchor="middle" fill={VIO} opacity={F(f, w(4, 'most'))}>the most</text>
        </Stage>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = [F(f, wf(scene, 0, 'add'), 18), F(f, L(scene, 1), 18), F(f, wf(scene, 1, 'what'), 18)];
  return <QCard y={280} size={64} hi={hi} text={VARIANT_Q} />;
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} size={52} text={VARIANT_Q} w={1760} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 660px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const end = L(scene, 3) + 12;
  const reveal = L(scene, 4);
  return (
    <>
      <GChips vals={[[1, w(0, 'one')], [5, w(0, 'five')]]} note="divide both 35 and 45" noteAt={w(0, 'divide')} end={end} />
      <Table sum={35} diff={45} heads={[w(0, 'so'), w(0, 'so') + 10]} end={end} rows={[
        { g: 5, s: 7, p: 10, at: [w(1, 'five'), w(1, 'seven'), w(1, 'nine'), w(1, 'fit')], ok: true },
        { g: 1, s: 35, p: 46, at: [w(2, 'one'), w(2, 'thirty-five'), w(2, 'forty-six'), w(2, 'sixty-six') + 12] },
      ]} />
      <Panel sum={7} start={w(1, 'seven')} end={w(2, 'product') - 12} items={[
        want(10, w(1, 'ten')),
        pair(2, 5, w(1, 'two'), w(1, 'five', 1), OK),
        { color: OK, parts: [['2 + 5 = 7', w(1, 'fit')]] },
      ]} />
      <Panel sum={35} start={w(2, 'product')} end={end} items={[pair(1, 34, w(2, 'thirty-four')), want(46, w(2, 'forty-six')), pair(2, 33, w(2, 'sixty-six'))]} />
      <BlockRow x={160} y={200} n={2} label="5" start={w(3, 'five times two')} />
      <BlockRow x={160} y={320} n={5} label="5" start={w(3, 'five times five')} />
      <Eq x={860} y={202} parts={[[`5 ${X} 2`, w(3, 'five times two')], ['= 10', w(3, 'ten', 0)]]} size={64} />
      <Eq x={860} y={322} parts={[[`5 ${X} 5`, w(3, 'five times five')], ['= 25', w(3, 'twenty-five', 0)]]} size={64} />
      <Eq x={420} y={580} parts={[[`10 ${X} 25`, w(3, 'ten', 1)], ['=', w(3, 'is')]]} size={76} />
      <Burst x={1200} y={620} start={reveal} seed={250} />
      {f >= reveal && <Badge x={910} y={574} start={reveal}>250</Badge>}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const arrows = F(f, w(1, 'divides'), 18);
  return (
    <>
      <Bars y={150} start={w(0, 'numbers')} />
      <Tx x={1060} y={150} start={w(0, 'greatest')} size={52} w={820}>
        numbers = <span style={{ color: GRN }}>greatest common factor</span> × two numbers sharing no factor bigger than 1
      </Tx>
      {arrows > 0 && (
        <Stage>
          {[[890, 505, 640, 655], [1030, 505, 1280, 655]].map(([x1, y1, x2, y2], i) => {
            const [ex, ey] = [x1 + (x2 - x1) * arrows, y1 + (y2 - y1) * arrows];
            const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
            return (
              <g key={i} stroke={GRN} strokeWidth={9} strokeLinecap="round" fill="none">
                <line x1={x1} y1={y1} x2={ex} y2={ey} />
                <path d="M -24 -16 L 0 0 L -24 16" transform={`translate(${ex} ${ey}) rotate(${a})`} />
              </g>
            );
          })}
        </Stage>
      )}
      <Chip x={908} y={420} start={L(scene, 1)} size={64} color={GRN} border={GRN}>g</Chip>
      <Eq x={350} y={680} parts={[[`48 = ${g} ${X} (${x} + ${y})`, w(1, 'both')]]} size={60} box />
      <Eq x={1010} y={680} parts={[[`84 = ${g} ${X} (${x} ${X} ${y} - 1)`, w(1, 'clues')]]} size={60} box />
      <Tx x={1140} y={430} start={w(1, 'few')} size={52} w={740}>only a few values to test</Tx>
      <SignOff start={L(scene, 2)} text="Go hunt down a secret pair!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-blocks': Blocks,
  'sol1-list': List,
  'sol1-others': Others,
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

// YouTube thumbnail (`<slug>-thumb`): two hidden numbers and the clues; never the answer, the pair or a choice.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find the', 'Secret', <span key="p" style={{ color: RED }}>Pair</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <Tile />
        <span>+</span>
        <Tile />
        <span>= 48</span>
      </div>
      <div style={{ background: '#fff', borderRadius: 28, padding: '20px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${GRN}`, fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>
        LCM − GCF = 84
      </div>
    </div>
  </ThumbFrame>
);
