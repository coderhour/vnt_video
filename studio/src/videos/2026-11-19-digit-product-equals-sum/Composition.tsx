import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import { W, endV } from './kit';
import { CHIME, Card, ChoiceChip, ChoiceRow, ERR, Eq, EqRev, Fade, MarkIcon, OK, SLUG, Strike, TICK, Tag, VIO, Chime, Say } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const AMB = C.amber;
const BLU = C.blue;
const PROD = C.violet; // product rows
const SUM = C.primary; // sum rows
const interp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));

// ---------- digit tiles ----------
type Kind = 'plain' | 'hi' | 'amber' | 'blue' | 'ok' | 'bad';
const KS: Record<Kind, { bg: string; bd: string; fg: string }> = {
  plain: { bg: '#fff', bd: '#c4cad6', fg: C.ink },
  hi: { bg: C.violet, bd: C.violet, fg: '#fff' },
  amber: { bg: '#fff3d6', bd: AMB, fg: C.ink },
  blue: { bg: '#e3eeff', bd: BLU, fg: C.ink },
  ok: { bg: '#e6f8ec', bd: C.green, fg: C.ink },
  bad: { bg: '#fde8e8', bd: ERR, fg: C.ink },
};

const DT: React.FC<{ ch: string; x: number; y: number; size?: number; o?: number; kind?: Kind; s?: number }> = ({ ch, x, y, size = 110, o = 1, kind = 'plain', s = 1 }) => {
  if (o < 0.01) return null;
  const k = KS[kind];
  const q = ch === '?';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: k.bg, border: `${Math.max(3, size * 0.04)}px solid ${k.bd}`, color: q && kind !== 'hi' ? C.muted : q ? '#fff' : k.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.64, fontWeight: 900, lineHeight: 1, opacity: o, transform: `scale(${s})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      {ch}
    </div>
  );
};

/** A row of tiles. `reveal[i]` = frame where tile i shows its digit (before: "?"); `reset` turns them back to "?". */
const Tiles: React.FC<{ x: number; y: number; size?: number; gap?: number; chars: string[]; kinds?: Kind[]; at?: number; end?: number; reveal?: number[]; reset?: number }> = ({ x, y, size = 110, gap = 18, chars, kinds, at: a = -1, end, reveal, reset }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <>
      {chars.map((c, i) => {
        const shown = !reveal || (f >= reveal[i] && (reset === undefined || f < reset));
        const sc = reveal && shown && c !== '?' ? 0.86 + 0.14 * Math.min(1, pop(f, reveal[i])) : 1;
        return <DT key={i} ch={shown ? c : '?'} x={x + i * (size + gap)} y={y + (1 - o) * 14} size={size} o={o} kind={kinds?.[i] ?? 'plain'} s={sc} />;
      })}
    </>
  );
};

const Sym: React.FC<{ x: number; y: number; start: number; end?: number; sym: string; color: string; size?: number }> = ({ x, y, start, end, sym, color, size = 110 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>
      {sym}
    </div>
  );
};

const SQ = '\\square';
const PROD4 = `${SQ} \\times ${SQ} \\times ${SQ} \\times ${SQ} =`;
const SUM4 = `${SQ} + ${SQ} + ${SQ} + ${SQ} =`;
const PROD5 = `${SQ} \\times ${SQ} \\times ${SQ} \\times ${SQ} \\times ${SQ} =`;
const SUM5 = `${SQ} + ${SQ} + ${SQ} + ${SQ} + ${SQ} =`;

/** A number as big digits, with one digit (index hi) in violet. */
const Num: React.FC<{ s: string; x: number; y: number; size?: number; hi?: number; start: number; end?: number; center?: boolean }> = ({ s, x, y, size = 54, hi, start, end, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 12, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, letterSpacing: 4, opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {[...s].map((c, i) => (
        <span key={i} style={{ color: i === hi ? C.violet : C.ink }}>
          {c}
        </span>
      ))}
    </div>
  );
};

const Pencil: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.01) return null;
  return (
    <svg width={220} height={220} viewBox="0 0 220 220" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <g transform="rotate(-40 110 110)">
        <rect x={40} y={90} width={120} height={40} rx={6} fill={AMB} />
        <rect x={30} y={90} width={20} height={40} rx={6} fill="#f08a8a" />
        <path d="M160 90 L205 110 L160 130 Z" fill="#f4d9a8" />
        <path d="M193 104 L205 110 L193 116 Z" fill={C.ink} />
      </g>
      <path d="M30 190 L180 190" stroke={C.muted} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 14" />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t24 = W(scene, 0, 'Twenty-four');
  const tW = W(scene, 0, 'Write them');
  const beat = 1 + 0.08 * Math.max(0, Math.sin(f / 7)) ** 2;
  return (
    <Bg>
      <Tiles x={300} y={170} size={150} chars={['?', '?', '?', '?']} at={-1} />
      <Eq x={300} y={410} start={-10} tex={`${PROD4} \\;?`} size={76} color={PROD} />
      <Eq x={300} y={620} start={-10} tex={`${SUM4} \\;?`} size={76} color={SUM} />
      <div style={{ position: 'absolute', left: 560, top: 495, width: 120, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.muted, lineHeight: 1, transform: `scale(${beat})` }}>=</div>
      <Tag x={1250} y={230} start={t24} color={ERR} size={90}>24?</Tag>
      <Pencil x={1250} y={400} start={tW} />
      <Say x={1500} y={430} start={tW + 6} size={120} color={ERR} weight={900}>?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const key = ['four,', 'six,', 'twelve,', 'eighteen,', 'twenty-four.'];
  return (
    <Bg>
      <Tiles x={100} y={160} size={110} chars={['?', '?', '?', '?']} at={-1} />
      <Eq x={700} y={150} start={-10} tex={`${PROD4} \\;?`} size={52} color={PROD} />
      <Eq x={700} y={230} start={-10} tex={`${SUM4} \\;?`} size={52} color={SUM} />
      <Card x={100} y={340} w={1560} start={-10} style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.3, padding: '24px 40px' }}>
        How many four-digit numbers have a digit product equal to their digit sum?
      </Card>
      <ChoiceRow x={110} y={620} items={['4', '6', '12', '18', '24']} size={64} start={() => -5} pulse={(i) => W(scene, 1, key[i])} />
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = [W(scene, 0, 'one, two, three, one'), W(scene, 0, 'two, three, one'), W(scene, 0, 'three, one.'), W(scene, 0, 'one. Multiply')];
  const tMul = W(scene, 0, 'Multiply');
  const tAdd = W(scene, 0, 'Add them');
  const tReset = W(scene, 1, 'Our job');
  return (
    <Bg>
      <Tiles x={300} y={160} size={140} chars={['1', '2', '3', '1']} reveal={tr} reset={tReset} at={-1} />
      <EqRev x={300} y={410} start={tMul} revAt={W(scene, 0, 'six')} end={tReset} pre={'1 \\times 2 \\times 3 \\times 1 ='} post={'6'} size={76} color={PROD} />
      <EqRev x={300} y={560} start={tAdd} revAt={W(scene, 0, 'seven')} end={tReset} pre={'1 + 2 + 3 + 1 ='} post={'7'} size={76} color={SUM} />
      <Sym x={1180} y={525} start={W(scene, 0, 'but no')} end={tReset} sym="≠" color={ERR} />
      <Tag x={1290} y={490} start={W(scene, 0, 'So close')} end={tReset} color={AMB} size={50}>
        so close!
      </Tag>
      <Card x={300} y={380} w={1300} start={tReset + 4} color={C.primary} style={{ fontSize: 56, fontWeight: 700, textAlign: 'center' }}>
        Find every 4-digit number with product = sum. Count them.
      </Card>
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- try1 / try2 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={170} w={1150} start={-10} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      How many four-digit numbers have a digit product equal to their digit sum?
    </Card>
    <ChoiceRow x={100} y={520} items={['4', '6', '12', '18', '24']} size={56} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </Bg>
);

// ---------- sol1-bound ----------
const Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'A zero');
  const t0b = W(scene, 0, 'but the first');
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  return (
    <Bg>
      <Tiles x={300} y={165} size={130} chars={['?', '?', '?', '?']} at={-1} />
      {/* the zero tile (L0) */}
      <Fade a={W(scene, 0, 'no digit')} b={l1 - 4}>
        <DT ch="0" x={300 + 2 * 148} y={165} size={130} kind="bad" />
      </Fade>
      {/* L0: zero makes product 0, sum at least 1 */}
      <Fade a={t0} b={l1 - 4}>
        <Eq x={300} y={350} start={t0} tex={'\\text{product} = 0'} size={68} color={PROD} />
        <Eq x={300} y={470} start={t0b} tex={'\\text{sum} \\ge 1'} size={68} color={SUM} />
        <Sym x={880} y={480} start={t0b + 14} sym="≠" color={ERR} />
        <Tag x={300} y={620} start={W(scene, 0, 'First, no')} color={ERR} size={52}>
          No zeros
        </Tag>
      </Fade>
      {/* L1: sort, call the biggest d */}
      <Fade a={l1} b={undefined}>
        <DT ch="?" x={300 + 3 * 148} y={165} size={130} kind="hi" />
        <Say x={300} y={312} start={l1 + 6} size={46} color={C.muted}>smallest</Say>
        <Say x={745} y={312} start={l1 + 6} size={46} color={C.muted}>biggest</Say>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l1 + 6, 10) }}>
          <path d="M510 337 H715" stroke={C.muted} strokeWidth={6} fill="none" />
          <path d="M698 323 L720 337 L698 351" stroke={C.muted} strokeWidth={6} fill="none" />
        </svg>
        <Tag x={720} y={380} start={W(scene, 1, 'call the biggest')} color={VIO} size={46}>
          d = biggest
        </Tag>
      </Fade>
      {/* L2: sum <= 4d */}
      <EqRev x={300} y={490} start={l2 + 4} revAt={W(scene, 2, 'four times d')} pre={'\\text{sum} \\le d + d + d + d ='} post={'4d'} size={64} color={SUM} postColor={SUM} />
      {/* L3: product = (three) x d, so three multiply to 4 or less */}
      <Eq x={300} y={600} start={l3 + 4} tex={`\\text{product} = (${SQ} \\times ${SQ} \\times ${SQ}) \\times d`} size={64} color={PROD} />
      <Card x={300} y={705} w={1100} start={W(scene, 3, 'those three')} color={PROD} style={{ padding: '6px 30px' }}>
        <Tex tex={`${SQ} \\times ${SQ} \\times ${SQ} \\le 4`} size={64} />
      </Card>
    </Bg>
  );
};

// ---------- sol1-test ----------
const TRIOS: { trio: string[]; tex: string; post?: string; note?: React.ReactNode; ok: boolean; needle: [number, string]; eqAt: number; resAt: [number, string] }[] = [
  { trio: ['1', '1', '1'], tex: 'd = d + 3', note: 'never', ok: false, needle: [0, 'one, one, one'], eqAt: 2, resAt: [2, 'Never'] },
  { trio: ['1', '1', '2'], tex: '2d = d + 4', post: '\\Rightarrow d = 4', ok: true, needle: [0, 'one, one, two'], eqAt: 3, resAt: [3, 'So d is four'] },
  { trio: ['1', '1', '3'], tex: '3d = d + 5', post: '\\Rightarrow d = 2.5', note: 'not a digit', ok: false, needle: [0, 'one, one, three'], eqAt: 4, resAt: [4, 'Not a digit'] },
  { trio: ['1', '1', '4'], tex: '4d = d + 6', post: '\\Rightarrow d = 2', note: <Tex tex="d \ge 4" size={50} />, ok: false, needle: [1, 'one, one, four'], eqAt: 5, resAt: [5, 'That fails'] },
  { trio: ['1', '2', '2'], tex: '4d = d + 5', note: 'not whole', ok: false, needle: [1, 'one, two, two'], eqAt: 6, resAt: [6, "That's not a whole"] },
];

const Test: SceneComponent = ({ scene }) => {
  const t7 = W(scene, 7, 'So only');
  const tSet = W(scene, 7, 'one, one, two, four');
  return (
    <Bg>
      <Fade a={-1} b={t7 - 6}>
        {TRIOS.map((r, k) => {
          const y = 175 + k * 128;
          const tChip = W(scene, r.needle[0], r.needle[1]);
          const tEq = at(scene, r.eqAt, 0.04);
          const tRes = W(scene, r.resAt[0], r.resAt[1]);
          const tPost = r.post ? W(scene, r.eqAt, r.ok ? 'So d is' : r.eqAt === 4 ? 'Then d is' : 'so d is') : 0;
          return (
            <div key={k}>
              <Tiles x={100} y={y} size={84} gap={10} chars={r.trio} at={tChip} />
              {r.post ? (
                <EqRev x={420} y={y + 4} start={tEq} revAt={tPost} pre={r.tex} post={r.post} size={56} />
              ) : (
                <Eq x={420} y={y + 4} start={tEq} tex={r.tex} size={56} />
              )}
              <MarkIcon ok={r.ok} x={1110} y={y + 14} start={tRes} />
              {r.note && (
                <Say x={1185} y={y + 8} start={tRes + 2} size={46} color={r.ok ? OK : ERR}>
                  {r.note}
                </Say>
              )}
            </div>
          );
        })}
      </Fade>
      {/* L7: the winning set */}
      <Tiles x={300} y={170} size={150} chars={['1', '1', '2', '4']} kinds={['ok', 'ok', 'ok', 'ok']} reveal={[tSet, tSet + 14, tSet + 28, tSet + 42]} at={t7} />
      <EqRev x={300} y={440} start={t7 + 8} revAt={W(scene, 7, 'eight')} pre={'1 \\times 1 \\times 2 \\times 4 ='} post={'8'} size={76} color={PROD} />
      <EqRev x={300} y={590} start={t7 + 8} revAt={W(scene, 7, 'eight too')} pre={'1 + 1 + 2 + 4 ='} post={'8'} size={76} color={SUM} />
      <Sym x={1100} y={555} start={W(scene, 7, 'eight too')} sym="=" color={OK} />
    </Bg>
  );
};

// ---------- sol1-list ----------
const COLS = [
  { cx: 340, head: '1', nums: ['1124', '1142', '1214', '1241', '1412', '1421'], hi: [-1, -1, -1, -1, -1, -1] },
  { cx: 860, head: '2', nums: ['2411', '2141', '2114'], hi: [1, 2, 3] },
  { cx: 1380, head: '4', nums: ['4211', '4121', '4112'], hi: [1, 2, 3] },
];
const List: SceneComponent = ({ scene }) => {
  const l5 = at(scene, 5, 0);
  const starts = [
    [W(scene, 1, 'the other three'), W(scene, 1, 'Three times')],
    [W(scene, 2, 'the four can'), W(scene, 2, 'last three')],
    [W(scene, 3, 'the two can'), W(scene, 3, 'last three')],
  ];
  const headAt = [W(scene, 1, 'Starting'), W(scene, 2, 'Starting'), W(scene, 3, 'Starting')];
  return (
    <Bg>
      {COLS.map((c, ci) => (
        <div key={ci}>
          <Card x={c.cx - 230} y={165} w={460} start={-10} style={{ height: 575, padding: 0, borderRadius: 32 }} />
          <Tag x={c.cx} y={185} start={headAt[ci]} color={ci === 0 ? C.primary : ci === 1 ? AMB : BLU} size={44} center>
            starts with {c.head}
          </Tag>
          {c.nums.map((n, k) => {
            const [a, b] = starts[ci];
            const t = a + ((b - a) * k) / Math.max(1, c.nums.length);
            return <Num key={k} s={n} x={c.cx} y={265 + k * 62} size={54} hi={c.hi[k]} start={t} center />;
          })}
        </div>
      ))}
      <Eq x={340} y={655} start={W(scene, 1, 'Three times')} tex={'3 \\times 2 \\times 1 = 6'} size={52} center />
      <Tag x={860} y={660} start={W(scene, 2, 'three numbers')} color={AMB} size={44} center>
        3 numbers
      </Tag>
      <Tag x={1380} y={660} start={W(scene, 3, 'Three more')} color={BLU} size={44} center>
        3 more
      </Tag>
      <EqRev x={300} y={762} start={at(scene, 4, 0.05)} revAt={l5 + 4} pre={'6 + 3 + 3 ='} post={'12'} size={66} postColor={OK} />
      <Tag x={900} y={768} start={l5 + 20} color={OK} size={52}>
        Choice C
      </Tag>
      <Confetti x={1760} y={470} start={endV(scene, 5, -8)} seed={5} />
      <Answer x={1760} y={470} value="12" start={endV(scene, 5, -8)} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2 ----------
const SX = (i: number) => 480 + i * 180;
const Place: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = W(scene, 0, 'It has');
  const b0 = at(scene, 0, 0.97);
  const a1 = W(scene, 1, 'picks');
  const b1 = W(scene, 1, 'The matching');
  const c1 = W(scene, 1, 'in just one way');
  // the 4: steps 0,1,2,3 dot to dot, then parks in spot 0
  const idx4 = f < a0 ? 0 : f >= b0 ? 0 : Math.min(3, Math.floor(interp(f, a0, b0) * 4));
  const seen4 = f < a0 ? 0 : f >= b0 ? 3 : idx4;
  // the 2: steps 1,2,3, then parks in spot 1
  const idx2 = f < a1 ? 1 : f >= b1 ? 1 : 1 + Math.min(2, Math.floor(interp(f, a1, b1) * 3));
  const seen2 = f < a1 ? 0 : f >= b1 ? 2 : idx2 - 1;
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const show = (t: number) => (f >= t ? 1 : 0);
  return (
    <Bg>
      <Fade a={-1} b={l3 + 4}>
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: SX(i), top: 190, width: 150, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `4px dashed ${C.muted}` }} />
        ))}
        {/* ghosts of the 4 */}
        {range(4).map((i) => (f >= a0 && f < b0 && i <= seen4 && i !== idx4 ? <DT key={i} ch="4" x={SX(i)} y={190} size={150} kind="hi" o={0.22} /> : null))}
        {f >= a0 && f < b0 && <DT ch="4" x={SX(idx4)} y={190} size={150} kind="hi" />}
        {f >= b0 && <DT ch="4" x={SX(0)} y={190} size={150} kind="hi" />}
        {/* ghosts + the 2 */}
        {range(3).map((i) => (f >= a1 && f < b1 && i < seen2 + 1 && 1 + i !== idx2 ? <DT key={i} ch="2" x={SX(1 + i)} y={190} size={150} kind="amber" o={0.25} /> : null))}
        {f >= a1 && f < b1 && <DT ch="2" x={SX(idx2)} y={190} size={150} kind="amber" />}
        {f >= b1 && <DT ch="2" x={SX(1)} y={190} size={150} kind="amber" />}
        {/* the two 1s drop into the last two spots together */}
        {show(b1) > 0 && <DT ch="1" x={SX(2)} y={190 - 40 * (1 - ease(f, b1, 10))} size={150} o={ease(f, b1, 10)} />}
        {show(b1) > 0 && <DT ch="1" x={SX(3)} y={190 - 40 * (1 - ease(f, b1, 10))} size={150} o={ease(f, b1, 10)} />}
        <Tag x={SX(0)} y={370} start={W(scene, 0, 'four spots')} color={VIO} size={44}>
          4 spots
        </Tag>
        <Tag x={SX(1) + 40} y={370} start={W(scene, 1, 'three spots')} color={AMB} size={44}>
          3 spots
        </Tag>
        <Tag x={SX(2) + 80} y={370} start={c1} color={OK} size={44}>
          1 way
        </Tag>
      </Fade>
      <Fade a={l2} b={l3 + 4}>
        <EqRev x={480} y={520} start={l2} revAt={W(scene, 2, 'twelve')} pre={'4 \\times 3 ='} post={'12'} size={100} />
        <div style={{ position: 'absolute', left: 480, top: 680, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, opacity: ease(f, W(scene, 2, 'Same answer'), 10) }}>
          <MarkIcon ok size={60} />
          Same answer!
        </div>
      </Fade>
      <Card x={200} y={520} w={720} start={l3 + 6} color={C.primary} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>
        List: see every number
      </Card>
      <Card x={1000} y={520} w={720} start={W(scene, 3, 'When a list')} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>
        Place: fast for big counts
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i, 0);
  const E = (a: number, b?: number) => ({ a, b });
  void E;
  const orders = ['1133', '1313', '1331', '3113', '3131', '3311'];
  const tOrd = W(scene, 5, 'six orders');
  return (
    <Bg>
      {/* L0-L1: E 24 */}
      <Fade a={-1} b={l(2) - 2}>
        <ChoiceChip x={100} y={170} letter="E" value="24" start={-1} />
        <Tiles x={100} y={300} size={110} gap={16} chars={['1', '1', '2', '4']} kinds={['amber', 'blue', 'plain', 'plain']} at={W(scene, 0, 'four times three')} />
        <EqRev x={100} y={470} start={W(scene, 0, 'four times three')} revAt={W(scene, 0, 'as if all')} pre={'4 \\times 3 \\times 2 \\times 1 ='} post={'24'} size={80} />
        <Strike x={100} y={520} w={850} start={W(scene, 1, 'counted twice')} />
        <Fade a={W(scene, 1, 'swapping')}>
          <Say x={720} y={318} start={W(scene, 1, 'swapping')} size={90} color={C.muted}>=</Say>
          <Tiles x={830} y={300} size={110} gap={16} chars={['1', '1', '2', '4']} kinds={['blue', 'amber', 'plain', 'plain']} at={W(scene, 1, 'swapping')} />
        </Fade>
        <EqRev x={100} y={620} start={W(scene, 1, 'Twenty-four over')} revAt={W(scene, 1, 'is twelve')} pre={'24 \\div 2 ='} post={'12'} size={80} />
      </Fade>
      {/* L2: B 6 */}
      <Fade a={l(2)} b={l(3) - 2}>
        <ChoiceChip x={100} y={170} letter="B" value="6" start={l(2)} />
        <EqRev x={100} y={330} start={W(scene, 2, 'divided by two')} revAt={W(scene, 2, 'twice')} pre={'24 \\div 2 \\div 2 ='} post={'6'} size={80} />
        <Strike x={100} y={380} w={640} start={W(scene, 2, 'Only the one')} />
        <Tag x={100} y={500} start={W(scene, 2, 'Only the one')} color={AMB} size={46}>
          only the 1 repeats
        </Tag>
      </Fade>
      {/* L3: A 4 */}
      <Fade a={l(3)} b={l(4) - 2}>
        <ChoiceChip x={100} y={170} letter="A" value="4" start={l(3)} />
        {['4112', '1412', '1142', '1124'].map((n, k) => (
          <Card key={k} x={100 + k * 330} y={320} w={290} start={W(scene, 3, 'slid the four') + k * 22} style={{ textAlign: 'center', padding: '10px 0' }}>
            <span style={{ fontSize: 80, fontWeight: 900, letterSpacing: 6 }}>
              {[...n].map((c, i) => (
                <span key={i} style={{ color: i === (k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 3) ? C.violet : C.ink }}>
                  {c}
                </span>
              ))}
            </span>
          </Card>
        ))}
        <Tag x={100} y={520} start={W(scene, 3, 'kept one')} color={AMB} size={46}>
          1, 1, 2 stay in order
        </Tag>
      </Fade>
      {/* L4-L6: D 18 */}
      <Fade a={l(4)}>
        <ChoiceChip x={100} y={170} letter="D" value="18" start={l(4)} />
        <Tiles x={420} y={150} size={100} gap={14} chars={['1', '1', '3', '3']} kinds={['amber', 'blue', 'plain', 'plain']} at={W(scene, 4, 'one, one, three')} />
        <EqRev x={420} y={290} start={W(scene, 5, 'product')} revAt={W(scene, 5, 'nine')} pre={'1 \\times 1 \\times 3 \\times 3 ='} post={'9'} size={64} color={PROD} />
        <EqRev x={420} y={380} start={W(scene, 5, 'sum')} revAt={W(scene, 5, 'eight')} pre={'1 + 1 + 3 + 3 ='} post={'8'} size={64} color={SUM} />
        <Sym x={1135} y={345} start={W(scene, 5, 'eight') + 6} sym="≠" color={ERR} size={100} />
        {orders.map((n, k) => (
          <Num key={k} s={n} x={1250 + (k % 3) * 180} y={290 + Math.floor(k / 3) * 80} size={58} start={tOrd + 8 + k * 14} />
        ))}
        <Tag x={1250} y={455} start={tOrd + 8 + 6 * 14} color={C.primary} size={44}>
          6 orders
        </Tag>
        <EqRev x={420} y={540} start={W(scene, 6, 'Adding')} revAt={W(scene, 6, 'eighteen')} pre={'12 + 6 ='} post={'18'} size={90} />
        <Strike x={420} y={596} w={500} start={W(scene, 6, 'eighteen') + 24} />
      </Fade>
    </Bg>
  );
};

// ---------- variant / try2 ----------
const VQ: React.FC<{ w: number }> = ({ w }) => (
  <>
    <Card x={100} y={170} w={w} start={-10} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      How many 5-digit numbers have a digit product equal to their digit sum?
    </Card>
    <Tiles x={150} y={420} size={120} gap={18} chars={['?', '?', '?', '?', '?']} at={-1} />
    <Eq x={150} y={590} start={-10} tex={`${PROD5} \\;?`} size={56} color={PROD} />
    <Eq x={150} y={680} start={-10} tex={`${SUM5} \\;?`} size={56} color={SUM} />
  </>
);
const Variant: SceneComponent = () => (
  <Bg>
    <VQ w={1560} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ w={1150} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const QUADS: { q: string[]; ok: boolean }[] = [
  { q: ['1', '1', '1', '1'], ok: false },
  { q: ['1', '1', '1', '2'], ok: true },
  { q: ['1', '1', '1', '3'], ok: true },
  { q: ['1', '1', '1', '4'], ok: false },
  { q: ['1', '1', '1', '5'], ok: false },
  { q: ['1', '1', '2', '2'], ok: true },
];
const SETS: { s: string[]; tex: string; at: [number, string]; y: number }[] = [
  { s: ['1', '1', '1', '2', '5'], tex: '10 = 10', at: [2, 'One, one, one, two, five'], y: 390 },
  { s: ['1', '1', '1', '3', '3'], tex: '9 = 9', at: [2, 'One, one, one, three'], y: 510 },
  { s: ['1', '1', '2', '2', '2'], tex: '8 = 8', at: [3, 'one, one, two, two'], y: 650 },
];
const VAns: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  const tTest = W(scene, 1, 'the other four', 10);
  const tEnd = at(scene, 8, 0);
  return (
    <Bg>
      <Eq x={100} y={170} start={at(scene, 0, 0.3)} tex={'\\text{sum} \\le 5d'} size={64} color={SUM} />
      <Eq x={100} y={285} start={W(scene, 1, 'the other four')} tex={`${SQ} \\times ${SQ} \\times ${SQ} \\times ${SQ} \\le 5`} size={60} color={PROD} />
      <Fade a={-1} b={l2 - 4}>
        {QUADS.map((r, k) => {
          const t = tTest + k * 12;
          const y = 170 + k * 100;
          return (
            <div key={k}>
              <Tiles x={1100} y={y} size={64} gap={8} chars={r.q} at={t} />
              <MarkIcon ok={r.ok} x={1420} y={y + 5} start={t + 12} />
            </div>
          );
        })}
      </Fade>
      {SETS.map((r, k) => (
        <div key={k}>
          <Tiles x={100} y={r.y} size={66} gap={8} chars={r.s} kinds={r.s.map(() => 'ok' as Kind)} at={W(scene, r.at[0], r.at[1])} />
          <Eq x={520} y={r.y + 2} start={W(scene, k === 2 ? 3 : 2, k === 0 ? 'makes ten' : k === 1 ? 'makes nine' : 'makes eight') + 4} tex={r.tex} size={56} />
        </div>
      ))}
      {/* counting orders */}
      <EqRev x={820} y={392} start={at(scene, 4, 0.2)} revAt={W(scene, 4, 'twenty')} pre={'5 \\times 4 ='} post={'20'} size={56} />
      <EqRev x={820} y={512} start={W(scene, 5, 'five spots')} revAt={W(scene, 5, 'is ten')} pre={'5 \\times 4 = 20 \\;\\Rightarrow\\; 20 \\div 2 ='} post={'10'} size={56} />
      <Tag x={820} y={590} start={W(scene, 5, 'swapping')} color={AMB} size={36}>
        swap the 3s: same number
      </Tag>
      <EqRev x={820} y={652} start={at(scene, 6, 0.2)} revAt={W(scene, 6, 'Ten more')} pre={'\\text{same way} \\Rightarrow'} post={'10'} size={56} />
      <EqRev x={520} y={765} start={at(scene, 7, 0.05)} revAt={tEnd + 2} pre={'20 + 10 + 10 ='} post={'40'} size={72} postColor={OK} />
      <Confetti x={1600} y={730} start={endV(scene, 8, -8)} seed={9} />
      <Answer x={1600} y={730} value="40" start={endV(scene, 8, -8)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1, 0);
  return (
    <Bg>
      <Fade a={-1} b={l1 - 4}>
        <Tiles x={250} y={160} size={130} gap={18} chars={['?', '?', '?', 'd']} kinds={['plain', 'plain', 'plain', 'hi']} at={-1} />
        <Say x={250 + 3 * 148 - 20} y={305} start={at(scene, 0, 0.25)} size={46} color={VIO}>biggest</Say>
        <Card x={250} y={400} w={1400} start={at(scene, 0, 0.3)} color={PROD} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
          product = sum
        </Card>
        <Card x={250} y={550} w={1400} start={at(scene, 0, 0.55)} color={C.primary} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.25, textWrap: 'balance' }}>
          the other digits multiply to at most the number of digits
        </Card>
      </Fade>
      <Fade a={l1} b={at(scene, 2, 0) - 4}>
        <Card x={300} y={190} w={1300} start={l1 + 4} color={C.primary} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center' }}>
          1. find the digit sets
        </Card>
        <Card x={300} y={350} w={1300} start={W(scene, 1, 'count their')} color={AMB} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center' }}>
          2. count their orders
        </Card>
        <Card x={300} y={510} w={1300} start={W(scene, 1, 'divide out')} color={BLU} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>
          3. divide out swaps of repeated digits
        </Card>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Try six digits next!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bound': Bound,
  'sol1-test': Test,
  'sol1-list': List,
  sol2: Place,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: four blank tiles, a product row and a sum row, "=" between ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Multiply', '= Add?']}>
    <svg viewBox="0 0 680 620" style={{ width: '100%', height: '100%' }}>
      {range(4).map((i) => (
        <g key={i}>
          <rect x={20 + i * 160} y={30} width={140} height={140} rx={28} fill="#fff" stroke="#c4cad6" strokeWidth={6} />
          <text x={90 + i * 160} y={128} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.muted}>?</text>
        </g>
      ))}
      {range(4).map((i) => (
        <g key={i}>
          <rect x={30 + i * 160} y={234} width={64} height={64} rx={14} fill="none" stroke={PROD} strokeWidth={7} />
          {i < 3 && <text x={142 + i * 160} y={298} textAnchor="middle" fontSize={96} fontWeight={900} fill={PROD}>×</text>}
          <rect x={30 + i * 160} y={464} width={64} height={64} rx={14} fill="none" stroke={SUM} strokeWidth={7} />
          {i < 3 && <text x={142 + i * 160} y={528} textAnchor="middle" fontSize={96} fontWeight={900} fill={SUM}>+</text>}
        </g>
      ))}
      <rect x={250} y={340} width={140} height={34} rx={17} fill={C.ink} />
      <rect x={250} y={392} width={140} height={34} rx={17} fill={C.ink} />
    </svg>
  </ThumbFrame>
);
void Chime; void Strike;
void clamp;
