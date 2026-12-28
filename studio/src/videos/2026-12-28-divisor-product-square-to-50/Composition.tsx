import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-divisor-product-square-to-50';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.green;
const RED = C.red;
const AMB = C.amber;
const MUT = '#6f7a92';
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;

// ---------- spoken-word timing (words.json) ----------
const ALL: Record<string, unknown> = WORDS;
const WS = (s: Scene, i: number): [string, number][] => {
  const v = ALL[`${s.id}:${i}`];
  if (!Array.isArray(v)) throw new Error(`no words for ${s.id}:${i}`);
  return v.flatMap((e: [string, number]) => e[0].split('-').map((p): [string, number] => [p, e[1]]));
};
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. THROWS if absent. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Item: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; bump?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, center = false, bump = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const sc = bump ? pop(f, start) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 8, 8)), transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 18}px) scale(${sc})`, transformOrigin: center ? '50% 50%' : '0 50%' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ tex, size = 60, color, ...r }) => (
  <Item {...r}>
    <Tex tex={tex} size={size} color={color} />
  </Item>
);

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ size = 50, color = C.ink, weight = 800, children, ...r }) => (
  <Item {...r}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </Item>
);

/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, st], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Ok: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={GRN} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const No: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M18 18 L36 36 M36 18 L18 36" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; s?: number }> = ({ ok, s = 54, ...r }) => (
  <Item {...r} bump>
    {ok ? <Ok s={s} /> : <No s={s} />}
  </Item>
);

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; center?: boolean; bump?: boolean; pad?: string; children?: React.ReactNode }> = ({
  w, h, color = C.line, fill = '#fff', dashed = false, pad = '10px 26px', children, ...r
}) => (
  <Item {...r}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, padding: pad, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
  </Item>
);

/** A number chip (plain text, 50 px). */
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; fill?: string; ink?: string; pad?: string; children: React.ReactNode }> = ({ color = VIO, fill = '#fff', ink = C.ink, pad = '2px 20px', children, ...r }) => (
  <Box {...r} color={color} fill={fill} pad={pad}>
    <span style={{ fontSize: 50, fontWeight: 900, color: ink }}>{children}</span>
  </Box>
);

const Num: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; size?: number; color?: string; fill?: string; dashed?: boolean; tex: string; texColor?: string }> = ({
  w, h = 100, size = 60, tex, texColor, ...r
}) => (
  <Box {...r} w={w} h={h} pad="0">
    <Tex tex={tex} size={size} color={texColor} />
  </Box>
);

const PinForm: React.FC<{ start?: number }> = ({ start = -100 }) => (
  <Box x={60} y={128} start={start} color={VIO} pad="4px 26px">
    <Tex tex={T`\text{product}=n^{d/2}`} size={60} />
  </Box>
);
const Pin4: React.FC<{ start?: number }> = ({ start = -100 }) => (
  <Box x={640} y={128} start={start} color={GRN} pad="4px 26px">
    <Tex tex={T`e\cdot d\ \text{is a multiple of }4\text{ for every prime}`} size={60} />
  </Box>
);

const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, depth, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * depth} ${x2} ${y}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 8, 8) }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
    </svg>
  );
};

const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at: a, src, vol = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);

// ---------- the question ----------
const CHOICES = ['17', '19', '21', '23', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={c} style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)`, background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: [number, number, number, number] }> = ({ x, y, w, size, m = [INF, INF, INF, INF] }) => (
  <Item x={x} y={y} start={0}>
    <div style={{ width: w, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      For <Mark on={m[3]}>how many</Mark> positive integers <Mark on={m[0]}>n ≤ 50</Mark> is the <Mark on={m[1]}>product of all positive divisors</Mark> of n a{' '}
      <Mark on={m[2]}>perfect square</Mark>?
    </div>
  </Item>
);

const Compact: React.FC = () => (
  <Lbl x={960} y={130} start={0} center size={48} weight={700}>
    <span style={{ display: 'inline-block', width: 1700, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.3 }}>For how many n ≤ 50 is the product of n&apos;s divisors a perfect square?</span>
  </Lbl>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const rows = [
    { y: 300, chip: T`4=2^2`, divs: T`1\times2\times4`, res: T`=8`, li: 0, ok: false },
    { y: 480, chip: T`6`, divs: T`1\times2\times3\times6`, res: T`=36=6^2`, li: 1, ok: true },
  ];
  return (
    <>
      <Compact />
      {rows.map((r) => (
        <div key={r.li}>
          <Box x={80} y={r.y} w={r.li === 0 ? 270 : 150} h={110} start={wf(s, 0, r.li === 0 ? 'four' : 'six')} color={VIO} pad="0">
            <Tex tex={r.chip} size={70} />
          </Box>
          <EqSplit x={r.li === 0 ? 400 : 280} y={r.y + 6} size={70} parts={[[r.divs, wf(s, 0, r.li === 0 ? 'four' : 'six', 0, 8)], [r.res, wf(s, 0, r.li === 0 ? 'eight' : 'thirty six')]]} />
          <Item x={1260} y={r.y + 14} start={wf(s, 0, 'a square', 1, 0, r.li)} bump>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {r.ok ? <Ok s={64} /> : <No s={64} />}
              <span style={{ fontSize: 56, fontWeight: 900, color: r.ok ? GRN : RED }}>{r.ok ? 'a square' : 'not a square'}</span>
            </div>
          </Item>
        </div>
      ))}
      <ChoiceRow x={200} y={690} start={(i) => wf(s, 0, 'but') + i * 3} />
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={160} y={150} w={1600} size={58} m={[wf(s, 0, 'from'), wf(s, 1, 'multiply'), wf(s, 1, 'perfect'), wf(s, 2, 'how')]} />
    <ChoiceRow x={190} y={600} start={(i) => wf(s, 3, ['seventeen', 'nineteen', 'twenty one', 'twenty three', 'twenty five'][i], 0, -20)} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const dots = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) dots.push([r, c]);
  const t0 = wf(s, 1, 'like');
  return (
    <>
      <Compact />
      <ChoiceRow x={200} y={730} start={() => 0} />
      {dots.map(([r, c]) => (
        <div key={`${r}-${c}`} style={{ position: 'absolute', left: 200 + c * 72, top: 240 + r * 72, width: 44, height: 44, borderRadius: 22, background: VIO, opacity: ease(f, t0 + (r * 6 + c) * 1.2, 8) }} />
      ))}
      <EqSplit x={760} y={250} size={90} parts={[['36', wf(s, 1, 'thirty six')], [T`=6\times6`, wf(s, 1, 'six times six')]]} />
      <Box x={760} y={430} start={wf(s, 2, 'product')} color={GRN} fill="#f1fbf5">
        <span style={{ fontSize: 52, fontWeight: 800 }}>the <Mark on={wf(s, 2, 'product')}>product</Mark> is a square</span>
        <Ok />
      </Box>
      <Box x={760} y={560} start={wf(s, 2, 'not')} color={RED} fill="#fff5f5">
        <span style={{ fontSize: 52, fontWeight: 800, color: MUT }}>n is a square</span>
        <No />
      </Box>
    </>
  );
};

const Pause1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={80} y={150} w={1180} size={50} />
    <ChoiceRow x={80} y={560} start={() => 0} />
    <Countdown scene={s} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolPair: SceneComponent = ({ scene: s }) => {
  const a2 = at(s, 2, 0);
  const a3 = at(s, 3, 0);
  const a4 = at(s, 4, 0);
  const a5 = at(s, 5, 0);
  const c12 = [560, 720, 880, 1040, 1200, 1360];
  const d12 = ['1', '2', '3', '4', '6', '12'];
  const c16 = [640, 800, 960, 1120, 1280];
  const d16 = ['1', '2', '4', '8', '16'];
  const t12 = wf(s, 0, 'twelve');
  return (
    <>
      {d12.map((t, i) => (
        <Num key={t} x={c12[i] - 60} y={520} w={120} start={t12 + i * 3} end={a2} tex={t} />
      ))}
      <Arc x1={c12[0]} x2={c12[5]} y={520} depth={300} start={wf(s, 0, 'one')} end={a2} />
      <Arc x1={c12[1]} x2={c12[4]} y={520} depth={200} start={wf(s, 0, 'two')} end={a2} />
      <Arc x1={c12[2]} x2={c12[3]} y={520} depth={100} start={wf(s, 0, 'three')} end={a2} />
      {[300, 200, 100].map((depth, k) => (
        <Eq key={k} x={960} y={520 - depth - 82} center start={wf(s, 1, 'twelve') + k * 14} end={a2} tex="=12" size={60} color={VIO} />
      ))}
      <EqSplit x={960} y={680} center size={64} end={a2} parts={[[T`12\times12\times12`, wf(s, 1, 'three')], [T`=12^3`, wf(s, 1, 'cubed')]]} />
      {/* the general rule */}
      <Eq x={300} y={250} start={wf(s, 2, 'divisors')} end={a3} tex={T`d=\text{number of divisors}`} size={60} />
      <Eq x={300} y={360} start={wf(s, 2, "that's")} end={a3} tex={T`\dfrac{d}{2}\ \text{pairs, each pair multiplies to } n`} size={60} />
      <Eq x={300} y={540} start={wf(s, 2, 'is n', 1)} end={a3} tex={T`\underbrace{n\cdot n\cdots n}_{d/2\text{ times}}=n^{d/2}`} size={60} />
      <PinForm start={wf(s, 2, 'is n', 1)} />
      {/* sixteen */}
      {d16.map((t, i) => (
        <Num key={t} x={c16[i] - 60} y={540} w={120} start={wf(s, 3, 'sixteen') + i * 3} tex={t} />
      ))}
      <Arc x1={c16[0]} x2={c16[4]} y={540} depth={200} start={wf(s, 3, 'one')} />
      <Arc x1={c16[1]} x2={c16[3]} y={540} depth={100} start={wf(s, 3, 'two')} />
      <Eq x={960} y={540 - 200 - 82} center start={wf(s, 3, 'one') + 22} tex="=16" size={60} color={VIO} />
      <Eq x={960} y={540 - 100 - 82} center start={wf(s, 3, 'two') + 22} tex="=16" size={60} color={VIO} />
      <Box x={c16[2] - 85} y={525} w={170} h={130} start={wf(s, 3, 'four')} color={RED} dashed fill="transparent" />
      <Lbl x={960} y={690} start={wf(s, 3, 'alone')} end={a4} center size={52} color={RED}>
        no partner
      </Lbl>
      <Eq x={620} y={665} start={wf(s, 4, 'sixteen')} end={a5} tex={T`4\times4=16`} size={60} />
      <Lbl x={1000} y={672} start={wf(s, 4, 'half')} end={a5} size={52} color={RED}>
        half a pair
      </Lbl>
      <Eq x={620} y={745} start={wf(s, 4, 'rule')} end={a5} tex={T`16^{5/2}=4^5`} size={60} />
      {/* thirty-two squared */}
      <EqSplit x={960} y={740} center size={60} parts={[[T`1\times2\times4\times8\times16`, a5], [T`=1024`, wf(s, 5, 'thousand')], [T`=32\times32`, wf(s, 5, 'thirty two')]]} />
      <Mk x={1375} y={555} start={wf(s, 5, 'counts')} ok />
    </>
  );
};

const SolRule: SceneComponent = ({ scene: s }) => {
  const a3 = at(s, 3, 0);
  const P = (x: string) => tc(VIO, x);
  const E = (x: string) => tc(GRN, x);
  return (
    <>
      <PinForm />
      <Pin4 start={wf(s, 2, 'multiple')} />
      <Eq x={960} y={240} center start={wf(s, 0, 'prime')} tex={T`n=\cdots\,${P('p')}^{${E('e')}}\cdots`} size={90} />
      <EqSplit x={960} y={365} center size={60} parts={[[T`\text{exponent of }${P('p')}\text{ in the product}`, wf(s, 1, 'exponent')], [T`=${E('e')}\cdot\dfrac{d}{2}`, wf(s, 1, 'e times')]]} />
      <Eq x={300} y={545} start={wf(s, 2, 'even')} end={a3} tex={T`${E('e')}\cdot\dfrac{d}{2}\ \text{is even}`} size={60} />
      <Eq x={300} y={735} start={wf(s, 2, 'e times')} end={a3} tex={T`\Rightarrow\ ${E('e')}\cdot d\ \text{is a multiple of }4`} size={60} />
      <EqSplit x={960} y={650} center size={60} parts={[[T`16=2^4`, wf(s, 3, 'two')], [T`,\ e=4,`, wf(s, 3, 'e is four')], [T`d=5`, wf(s, 3, 'd is five')], [T`\Rightarrow\ 4\times5`, wf(s, 3, 'four times five')], [T`=20`, wf(s, 3, 'twenty')], [<Ok key="ok" s={56} />, wf(s, 3, 'twenty')]]} />
    </>
  );
};

const COL = { shape: 60, d: 340, ex: 440, mk: 1270, num: 1350, cnt: 1760 };
const GREYB = '#eef0f5';
const Header: React.FC<{ start: number; end?: number }> = (r) => (
  <>
    {([[COL.shape, 'shape'], [COL.d, 'd'], [COL.ex, 'e × d'], [COL.num, 'numbers'], [1715, 'count']] as [number, string][]).map(([x, t]) => (
      <Lbl key={t} x={x} y={240} {...r} size={48} color={MUT}>{t}</Lbl>
    ))}
  </>
);

const SolShapes: SceneComponent = ({ scene: s }) => {
  const a1 = at(s, 1, 0);
  const a5 = at(s, 5, 0);
  const R1 = 316;
  const R2 = 402;
  const R3 = 488;
  const even = ['six', 'ten', 'fourteen', 'twenty two', 'twenty six', 'thirty four', 'thirty eight', 'forty six'];
  const evenT = ['6', '10', '14', '22', '26', '34', '38', '46'];
  const odd = ['fifteen', 'twenty one', 'thirty three', 'thirty five', 'thirty nine'];
  const oddT = ['15', '21', '33', '35', '39'];
  return (
    <>
      <PinForm />
      <Pin4 />
      <Eq x={960} y={400} center start={wf(s, 0, 'add')} end={a1} tex={T`d=(e_1+1)(e_2+1)\cdots`} size={64} />
      <Eq x={960} y={520} center start={wf(s, 0, 'multiply')} end={a1} tex={T`6=2^1\times3^1:\ d=2\times2=4`} size={64} />
      <Header start={wf(s, 0, 'sort')} />
      {/* p */}
      <Eq x={COL.shape} y={R1} start={wf(s, 1, 'one prime')} tex="p" size={64} />
      <Eq x={COL.d} y={R1} start={wf(s, 1, 'two')} tex="2" size={64} />
      <EqSplit x={COL.ex} y={R1} size={60} parts={[[T`1\times2`, wf(s, 1, 'times')], [T`=2`, wf(s, 1, 'is two')]]} />
      <Mk x={COL.mk} y={R1 + 14} start={wf(s, 1, 'is two', 1, 8)} ok={false} />
      <Lbl x={COL.num} y={R1 + 6} start={wf(s, 1, 'is two', 1, 8)} size={48} color={MUT}>2, 3, 5, …, 47</Lbl>
      {/* p^2 */}
      <Eq x={COL.shape} y={R2} start={wf(s, 1, 'squared')} tex="p^2" size={64} />
      <Eq x={COL.d} y={R2} start={wf(s, 1, 'three')} tex="3" size={64} />
      <EqSplit x={COL.ex} y={R2} size={60} parts={[[T`2\times3`, wf(s, 1, 'times', 0, 0, 1)], [T`=6`, wf(s, 1, 'six')]]} />
      <Mk x={COL.mk} y={R2 + 14} start={wf(s, 1, 'both')} ok={false} />
      <Lbl x={COL.num} y={R2 + 6} start={wf(s, 1, 'both')} size={48} color={MUT}>4, 9, 25, 49</Lbl>
      {/* p q */}
      <Eq x={COL.shape} y={R3} start={wf(s, 2, 'two')} tex={T`p\cdot q`} size={64} />
      <Eq x={COL.d} y={R3} start={wf(s, 2, 'is four')} tex="4" size={64} />
      <EqSplit x={COL.ex} y={R3} size={60} parts={[[T`1\times4`, wf(s, 2, 'one times four')], [T`=4`, wf(s, 2, 'is four', 1, 0, 1)]]} />
      <Mk x={COL.mk} y={R3 + 14} start={wf(s, 2, 'work')} ok />
      <Lbl x={60} y={585} start={wf(s, 3, 'even')} end={a5} size={50} color={GRN}>8 even</Lbl>
      {evenT.map((t, i) => (
        <Chip key={t} x={300 + i * 118} y={580} w={108} h={78} start={wf(s, 3, even[i])} end={a5} color={GRN} fill="#f1fbf5">{t}</Chip>
      ))}
      <Lbl x={60} y={681} start={wf(s, 4, 'odd')} end={a5} size={50} color={GRN}>5 odd</Lbl>
      {oddT.map((t, i) => (
        <Chip key={t} x={300 + i * 118} y={676} w={108} h={78} start={wf(s, 4, odd[i])} end={a5} color={GRN} fill="#f1fbf5">{t}</Chip>
      ))}
      <EqSplit x={1010} y={678} size={64} end={a5} parts={[[T`8+5`, wf(s, 4, "that's")], [T`=13`, wf(s, 4, 'thirteen')]]} />
      <Eq x={COL.cnt} y={R3} start={wf(s, 4, 'thirteen')} tex="13" size={64} color={GRN} />
      <Lbl x={COL.num} y={R3 + 6} start={wf(s, 4, 'thirteen')} size={48} color={MUT}>13 numbers</Lbl>
      {/* p^3 */}
      <Eq x={COL.shape} y={576} start={wf(s, 5, 'cubed')} tex="p^3" size={64} />
      <Eq x={COL.d} y={576} start={wf(s, 5, 'four', 0, 0, 0)} tex="4" size={64} />
      <EqSplit x={COL.ex} y={576} size={60} parts={[[T`3\times4`, wf(s, 5, 'three times')], [T`=12`, wf(s, 5, 'twelve')]]} />
      <Chip x={COL.num} y={575} w={108} h={74} start={wf(s, 5, 'eight')} color={GRN} fill="#f1fbf5">8</Chip>
      <Chip x={COL.num + 120} y={575} w={108} h={74} start={wf(s, 5, 'twenty seven')} color={GRN} fill="#f1fbf5">27</Chip>
      <Mk x={COL.mk} y={576 + 14} start={wf(s, 5, 'work')} ok />
      <Eq x={COL.cnt} y={576} start={wf(s, 5, 'work')} tex="2" size={64} color={GRN} />
      {/* p^3 q */}
      <Eq x={COL.shape} y={662} start={wf(s, 6, 'cubed')} tex={T`p^3\cdot q`} size={64} />
      <Eq x={COL.d} y={662} start={wf(s, 6, 'is eight', 1)} tex="8" size={64} />
      <Eq x={COL.ex} y={662} start={wf(s, 6, 'is eight', 1)} tex={T`3\times8=24,\ 1\times8=8`} size={60} />
      <Mk x={COL.mk} y={662 + 14} start={wf(s, 6, 'works')} ok />
      <Chip x={COL.num} y={661} w={108} h={74} start={wf(s, 6, 'twenty four')} color={GRN} fill="#f1fbf5">24</Chip>
      <Chip x={COL.num + 120} y={661} w={108} h={74} start={wf(s, 6, 'forty')} color={GRN} fill="#f1fbf5">40</Chip>
      <Eq x={COL.cnt} y={662} start={wf(s, 6, 'forty')} tex="2" size={64} color={GRN} />
      {/* p q r */}
      <Eq x={COL.shape} y={748} start={wf(s, 7, 'primes')} tex={T`p\cdot q\cdot r`} size={64} />
      <Eq x={COL.d} y={748} start={wf(s, 7, 'is eight', 1)} tex="8" size={64} />
      <Eq x={COL.ex} y={748} start={wf(s, 7, 'eight')} tex={T`1\times8=8`} size={60} />
      <Mk x={COL.mk} y={748 + 14} start={wf(s, 7, 'again')} ok />
      <Chip x={COL.num} y={747} w={108} h={74} start={wf(s, 7, 'thirty')} color={GRN} fill="#f1fbf5">30</Chip>
      <Chip x={COL.num + 120} y={747} w={108} h={74} start={wf(s, 7, 'forty two')} color={GRN} fill="#f1fbf5">42</Chip>
      <Eq x={COL.cnt} y={748} start={wf(s, 7, 'work')} tex="2" size={64} color={GRN} />
    </>
  );
};

const SolRest: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a4 = wf(s, 4, 'equals'); // keeps the 48 cross up for 2 s
  return (
    <>
      <PinForm />
      <Pin4 />
      <div style={{ opacity: 1 - ease(f, a4 - 8, 8) }}>
      <Header start={-100} />
      {/* p^4 */}
      <Eq x={COL.shape} y={316} start={wf(s, 0, 'fourth')} tex="p^4" size={64} />
      <Eq x={COL.d} y={316} start={wf(s, 0, 'just')} tex="5" size={64} />
      <Eq x={COL.ex} y={316} start={wf(s, 0, 'just')} tex={T`4\times5=20`} size={60} />
      <Mk x={COL.mk} y={330} start={wf(s, 0, 'works')} ok />
      <Chip x={COL.num} y={315} w={108} h={74} start={wf(s, 0, 'sixteen')} color={GRN} fill="#f1fbf5">16</Chip>
      <Eq x={COL.cnt} y={316} start={wf(s, 0, 'works')} tex="1" size={64} color={GRN} />
      {/* p^2 q */}
      <Eq x={COL.shape} y={400} start={wf(s, 1, 'squared')} tex={T`p^2\cdot q`} size={64} />
      <Eq x={COL.num - 10} y={400} start={wf(s, 1, 'twelve')} tex={T`12=2^2\times3`} size={60} />
      <Eq x={COL.d} y={400} start={wf(s, 1, 'is six')} tex="6" size={64} />
      <EqSplit x={COL.ex} y={400} size={60} parts={[[T`1\times6`, wf(s, 1, 'one times six')], [T`=6`, wf(s, 1, 'is six', 1, 0, 1)]]} />
      <Mk x={COL.mk} y={414} start={wf(s, 1, 'is six', 1, 8, 1)} ok={false} />
      <Lbl x={COL.shape} y={484} start={wf(s, 1, 'is six', 1, 8, 1)} size={48} color={MUT}>same shape, all fail: 18, 20, 28, 44, 45, 50</Lbl>
      {/* p^5 and p^2 q^2 */}
      <Eq x={COL.shape} y={556} start={wf(s, 2, 'thirty two')} tex="p^5" size={64} />
      <Chip x={COL.num} y={555} w={108} h={74} start={wf(s, 2, 'thirty two')} color={C.line} fill={GREYB} ink={MUT}>32</Chip>
      <Eq x={COL.d} y={556} start={wf(s, 2, 'six')} tex="6" size={64} />
      <EqSplit x={COL.ex} y={556} size={60} parts={[[T`5\times6`, wf(s, 2, 'five')], [T`=30`, wf(s, 2, 'thirty')]]} />
      <Mk x={COL.mk} y={570} start={wf(s, 2, 'thirty six', 0, -6)} ok={false} />
      <Eq x={COL.shape} y={642} start={wf(s, 2, 'thirty six')} tex={T`p^2\cdot q^2`} size={64} />
      <Chip x={COL.num} y={641} w={108} h={74} start={wf(s, 2, 'thirty six')} color={C.line} fill={GREYB} ink={MUT}>36</Chip>
      <Eq x={COL.d} y={642} start={wf(s, 2, 'nine')} tex="9" size={64} />
      <EqSplit x={COL.ex} y={642} size={60} parts={[[T`2\times9`, wf(s, 2, 'two times')], [T`=18`, wf(s, 2, 'eighteen')]]} />
      <Mk x={COL.mk} y={656} start={wf(s, 2, 'both')} ok={false} />
      {/* p^4 q */}
      <Eq x={COL.shape} y={728} start={wf(s, 3, 'forty eight')} tex={T`p^4\cdot q`} size={64} />
      <Chip x={COL.num} y={727} w={108} h={74} start={wf(s, 3, 'forty eight')} color={C.line} fill={GREYB} ink={MUT}>48</Chip>
      <Eq x={COL.d} y={728} start={wf(s, 3, 'two')} tex="10" size={64} />
      <EqSplit x={COL.ex} y={728} size={60} parts={[[T`${tc(GRN, T`4\times10=40`)},`, wf(s, 3, 'two')], [tc(RED, T`1\times10=10`), wf(s, 3, 'one times ten')]]} />
      <Mk x={COL.mk} y={742} start={wf(s, 3, 'fails')} ok={false} />
      </div>
      {/* n = 1 */}
      <Eq x={960} y={330} center start={a4} tex={T`n=1:\ \text{no primes}`} size={80} />
      <Box x={960} y={510} center start={wf(s, 4, 'divisor')} color={GRN} fill="#f1fbf5" pad="16px 44px">
        <Tex tex={T`\text{divisors }\{1\},\ \text{product }1=1\times1`} size={72} />
        {f >= wf(s, 4, 'counts') && <Ok s={64} />}
      </Box>
    </>
  );
};

const GROUPS: [string, string, string, number][] = [
  ['pq', '13', 'thirteen', 0],
  ['p^3', '2', 'two', 0],
  ['p^3q', '2', 'two', 1],
  ['pqr', '2', 'two', 2],
];
const Answer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const bs = wf(s, 1, 'choice');
  const t0 = wf(s, 0, 'thirteen');
  const t1 = wf(s, 0, 'two');
  const t2 = wf(s, 0, 'two', 0, 0, 1);
  const t3 = wf(s, 0, 'and two', 1);
  const ts = [t0, t1, t2, t3];
  return (
    <>
      {GROUPS.map(([lab, n], i) => (
        <Box key={lab} x={110 + i * 430} y={140} w={380} h={130} start={ts[i]} color={GRN} fill="#f1fbf5" pad="0">
          <Tex tex={lab} size={60} />
          <span style={{ fontSize: 64, fontWeight: 900, color: GRN }}>{n}</span>
        </Box>
      ))}
      <EqSplit x={960} y={300} center size={72} parts={[['13', t0], ['+2', t1], ['+2', t2], ['+2', t3], ['=19', wf(s, 0, 'nineteen')]]} />
      <Chip x={850} y={430} start={wf(s, 0, 'one')} color={GRN} fill="#f1fbf5">1</Chip>
      <Chip x={970} y={430} start={wf(s, 0, 'sixteen')} color={GRN} fill="#f1fbf5">16</Chip>
      <EqSplit x={960} y={550} center size={80} end={wf(s, 1, 'twenty one')} parts={[[T`19+2`, wf(s, 0, 'two more')], ['=?', wf(s, 0, 'numbers')]]} />
      <Eq x={960} y={550} center start={wf(s, 1, 'twenty one')} tex={T`19+2=21`} size={80} />
      {f >= bs && (
        <div style={{ position: 'absolute', left: 960, top: 690, transform: `translateX(-50%) scale(${pop(f, bs)})`, background: GRN, color: '#fff', borderRadius: 36, padding: '0 70px', fontSize: 100, lineHeight: '110px', fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          C&nbsp;&nbsp;21
        </div>
      )}
      <Sfx at={lineEnd(s, 1)} src={CHIME} />
      <Confetti x={960} y={740} start={bs} seed={7} />
    </>
  );
};

const D4 = ['6', '8', '10', '14', '15', '21', '22', '26', '27', '33', '34', '35', '38', '39', '46'];
const D8 = ['24', '30', '40', '42'];
const Sol2: SceneComponent = ({ scene: s }) => {
  const a1 = at(s, 1, 0);
  const a2 = at(s, 2, 0);
  const a3 = wf(s, 3, 'even');
  const a4 = wf(s, 4, 'square');
  const a5 = wf(s, 5, 'is a square');
  const a6 = wf(s, 6, 'only');
  const t4 = wf(s, 2, 'fifteen');
  const t8 = wf(s, 2, 'eight');
  return (
    <>
      <PinForm />
      <Eq x={60} y={308} start={wf(s, 0, 'four', 0, 0, 0)} end={a1} tex={T`d=4k`} size={64} />
      <Eq x={560} y={270} start={wf(s, 0, 'then')} end={a1} tex={T`\dfrac{d}{2}=2k\ \text{is even}`} size={64} />
      <EqSplit x={60} y={270} size={64} end={a2} parts={[[T`n^{d/2}=n^{2k}`, wf(s, 1, 'n')], [T`=(n^k)^2`, wf(s, 1, 'square')], [<Ok key="ok" s={56} />, wf(s, 1, 'automatically')]]} />
      {/* counting */}
      <Eq x={60} y={330} start={t4} end={a3} tex={T`d=4`} size={64} />
      {D4.map((t, i) => (
        <Chip key={t} x={290 + i * 100} y={334} w={92} h={82} start={t4 + i * 2} end={a3} color={VIO} pad="0">{t}</Chip>
      ))}
      <Eq x={60} y={470} start={t8} end={a3} tex={T`d=8`} size={64} />
      {D8.map((t, i) => (
        <Chip key={t} x={290 + i * 100} y={474} w={92} h={82} start={t8 + i * 3} end={a3} color={VIO} pad="0">{t}</Chip>
      ))}
      <EqSplit x={60} y={620} size={64} end={a3} parts={[[T`15+4`, wf(s, 2, 'nineteen', 0, -16)], [T`=19`, wf(s, 2, 'nineteen')]]} />
      {/* d even, not a multiple of 4 */}
      <EqSplit x={60} y={270} size={64} end={a4} parts={[[T`d\ \text{even, not a multiple of }4`, wf(s, 3, 'even')], [T`\Rightarrow\ \dfrac{d}{2}\ \text{odd}`, wf(s, 3, 'odd')]]} />
      <Eq x={60} y={445} start={wf(s, 3, 'then')} end={a4} tex={T`e\cdot\text{odd}=\text{even}\ \Rightarrow\ e\ \text{even for every prime}`} size={64} />
      <Box x={60} y={590} start={wf(s, 3, 'itself')} end={a4} color={VIO} fill="#f6f4ff" pad="8px 30px">
        <Tex tex={T`n\ \text{is a square}`} size={64} />
      </Box>
      {/* contradiction */}
      <Eq x={60} y={270} start={wf(s, 4, 'square')} end={a5} tex={T`n\ \text{square}\ \Rightarrow\ d\ \text{odd}`} size={64} />
      {[1, 2, 4, 8, 16].map((t, i) => (
        <Num key={t} x={1000 + i * 150} y={255} w={120} h={90} start={wf(s, 4, 'odd')} end={a5} tex={String(t)} size={56} />
      ))}
      <Box x={1000 + 2 * 150 - 12} y={246} w={144} h={108} start={wf(s, 4, 'number')} end={a5} color={RED} dashed fill="transparent" />
      <Box x={60} y={450} start={wf(s, 4, 'that')} end={a5} color={RED} fill="#fff5f5" pad="8px 30px">
        <Tex tex={T`d\ \text{even, not a multiple of }4,\ \text{and }n\text{ a square}`} size={60} />
        <No s={56} />
      </Box>
      <Lbl x={60} y={600} start={wf(s, 4, 'never')} end={a5} size={60} color={RED}>never happens</Lbl>
      {/* d odd */}
      <EqSplit x={60} y={270} size={64} end={a6} parts={[[T`n=r^2,`, wf(s, 5, 'is a square')], [T`\text{product}=r^d`, wf(s, 5, 'product')]]} />
      <Eq x={60} y={400} start={wf(s, 5, 'square', 0, 0, 1)} end={a6} tex={T`16:\ r=4,\ \text{product}=4^5`} size={64} />
      {/* odd power is a square */}
      <Eq x={60} y={270} start={wf(s, 6, 'only')} tex={T`r^{\text{odd}}\ \text{is a square}\ \Rightarrow\ r\ \text{is a square}`} size={64} />
      <EqSplit x={60} y={410} size={64} parts={[[T`r=1\ \text{or}\ 4`, wf(s, 6, 'power')], [T`\Rightarrow\ n=1\ \text{or}\ 16`, wf(s, 6, 'one')]]} />
      <Eq x={60} y={510} start={wf(s, 6, 'sixteen')} tex={T`r=9:\ n=81>50`} size={60} color={MUT} />
      <Eq x={60} y={600} start={wf(s, 6, 'sixteen')} tex={T`r=2:\ n=4,\ \text{product}=2^3=8`} size={60} color={RED} />
      <Mk x={1100} y={612} start={wf(s, 6, 'sixteen')} ok={false} s={50} />
      {/* total */}
      <EqSplit x={60} y={712} size={70} parts={[[T`19+2`, wf(s, 7, 'nineteen')], [T`=21`, wf(s, 7, 'twenty one')]]} />
      <Item x={780} y={728} start={wf(s, 7, 'pick')}>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900 }}>fast if you count divisors</div>
      </Item>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; sum: string; sumAt: number; parts: Part[] }> = ({ y, start, letter, sum, sumAt, parts }) => (
  <>
    <Box x={110} y={y} w={1700} h={130} start={start} color={RED} fill="#fff5f5" />
    <Item x={150} y={y + 25} start={start}>
      <div style={{ position: 'relative', width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    </Item>
    <Eq x={270} y={y + 28} start={sumAt} tex={sum} size={60} />
    <EqSplit x={680} y={y + 28} size={60} parts={parts} />
  </>
);
const Traps: SceneComponent = ({ scene: s }) => (
  <>
    <TrapCard y={140} start={wf(s, 0, 'choice')} letter="B" sum={T`19=15+4`} sumAt={wf(s, 0, 'nineteen')} parts={[[T`\text{misses }1\text{ and }16`, wf(s, 0, 'misses')]]} />
    <TrapCard y={300} start={wf(s, 1, 'choice')} letter="A" sum={T`17=21-4`} sumAt={wf(s, 1, 'seventeen')} parts={[[T`\text{skips }24,\ 30,\ 40,\ 42`, wf(s, 1, 'skipped')]]} />
    <TrapCard y={460} start={wf(s, 2, 'choice')} letter="D" sum={T`23=21+2`} sumAt={wf(s, 2, 'twenty three')} parts={[[T`32\to2^{15},`, wf(s, 2, 'thirty two')], [T`48\to2^{20}\cdot3^5`, wf(s, 2, 'forty eight')]]} />
    <TrapCard y={620} start={wf(s, 3, 'choice')} letter="E" sum={T`25=21+4`} sumAt={wf(s, 3, 'twenty five')} parts={[[T`4\to8,`, wf(s, 3, 'four')], [T`9\to27,`, wf(s, 3, 'nine')], [T`25\to125,`, wf(s, 3, 'twenty five', 0, 0, 1)], [T`49\to343`, wf(s, 3, 'forty nine')]]} />
    <Lbl x={960} y={765} start={wf(s, 2, 'also')} center size={48} color={MUT}>n → the product of its divisors: never a square</Lbl>
  </>
);

const VCard: React.FC<{ y?: number; w?: number; size?: number; m?: [number, number] }> = ({ y = 250, w = 1600, size = 58, m = [INF, INF] }) => (
  <Item x={160} y={y} start={0}>
    <div style={{ width: w, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      For how many positive integers <Mark on={m[0]}>n ≤ 30</Mark> is the product of all positive divisors of n a <Mark on={m[1]}>perfect cube</Mark>?
    </div>
  </Item>
);
const Variant: SceneComponent = ({ scene: s }) => <VCard m={[wf(s, 0, 'thirty'), wf(s, 0, 'cube')]} />;
const Pause2: SceneComponent = ({ scene: s }) => (
  <>
    <Item x={80} y={200} start={0}>
      <div style={{ width: 1180, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: 52, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
        For how many positive integers n ≤ 30 is the product of all positive divisors of n a perfect cube?
      </div>
    </Item>
    <Countdown scene={s} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const bs = wf(s, 3, 'ten');
  const d3 = ['4', '9', '25'];
  const d6 = ['12', '18', '20', '28'];
  return (
    <>
      <EqSplit x={80} y={140} size={60} parts={[[T`e\cdot\dfrac{d}{2}=\text{a multiple of }3`, wf(s, 0, 'e times')], [T`\Rightarrow\ e\cdot d=\text{a multiple of }3`, wf(s, 0, 'so')]]} />
      <Lbl x={80} y={312} start={wf(s, 0, 'too')} size={48} color={MUT}>(the 2 in d over 2 doesn&apos;t matter for multiples of 3)</Lbl>
      <Eq x={80} y={402} start={wf(s, 1, 'multiple')} tex={T`d=3:`} size={60} />
      {d3.map((t, i) => (
        <Chip key={t} x={330 + i * 120} y={400} w={108} h={82} start={wf(s, 1, ['four', 'nine', 'twenty five'][i])} color={GRN} fill="#f1fbf5">{t}</Chip>
      ))}
      <Eq x={80} y={502} start={wf(s, 1, 'twelve')} tex={T`d=6:`} size={60} />
      {d6.map((t, i) => (
        <Chip key={t} x={330 + i * 120} y={500} w={108} h={82} start={wf(s, 1, ['twelve', 'eighteen', 'twenty', 'twenty eight'][i])} color={GRN} fill="#f1fbf5">{t}</Chip>
      ))}
      <Eq x={80} y={605} start={wf(s, 2, 'cubes')} tex={T`1,\ \ 8=2^3,\ \ 27=3^3`} size={60} />
      <Eq x={1060} y={605} start={wf(s, 2, 'cubes')} tex={T`(d=1,\ 4,\ 4)`} size={60} color={MUT} />
      <EqSplit x={80} y={720} size={70} parts={[[T`7+3`, wf(s, 3, 'seven')], [T`=10`, wf(s, 3, 'ten')]]} />
      {f >= bs && (
        <div style={{ position: 'absolute', left: 700, top: 716, transform: `scale(${pop(f, bs)})`, transformOrigin: '0 50%', background: GRN, color: '#fff', borderRadius: 30, padding: '0 50px', fontSize: 80, lineHeight: '100px', fontWeight: 900 }}>10</div>
      )}
      <Sfx at={lineEnd(s, 3)} src={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Box x={960} y={180} center start={wf(s, 0, 'product')} color={VIO} pad="20px 60px">
      <Tex tex={T`\text{product of divisors}=n^{d/2}`} size={80} />
    </Box>
    <Box x={960} y={400} center start={wf(s, 1, 'square')} color={GRN} fill="#f1fbf5" pad="20px 50px">
      <Tex tex={T`\text{square}\iff e\cdot d\ \text{is a multiple of }4\text{ for every prime}`} size={58} />
    </Box>
    <Box x={460} y={620} center start={wf(s, 2, 'one')} color={AMB} fill="#fff9ec" pad="14px 44px">
      <Tex tex={T`n=1`} size={64} />
    </Box>
    <Box x={1200} y={620} center start={wf(s, 2, 'fourth')} color={AMB} fill="#fff9ec" pad="14px 44px">
      <Tex tex={T`p^4\ (16)`} size={64} />
    </Box>
    <SignOff start={at(s, 3, 0.1)} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pair': SolPair,
  'sol1-rule': SolRule,
  'sol1-shapes': SolShapes,
  'sol1-rest': SolRest,
  answer: Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the divisors of 12 multiplied, "= ?^2". No arcs, no answer, no choices.
export const Thumb: React.FC = () => {
  const chip = (t: string) => (
    <div key={t} style={{ minWidth: 120, height: 120, boxSizing: 'border-box', padding: '0 20px', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{t}</div>
  );
  const times = <div style={{ fontSize: 64, fontWeight: 900, color: MUT }}>×</div>;
  const row = (xs: string[]) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      {xs.flatMap((t, i) => (i ? [<span key={`x${t}`}>{times}</span>, chip(t)] : [chip(t)]))}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Ones', <span key="r" style={{ color: RED }}>Work?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        {row(['1', '2', '3'])}
        {row(['4', '6', '12'])}
        <div style={{ fontSize: 150, fontWeight: 900, color: VIO }}>
          <Tex tex={T`=\ ?^{2}`} size={150} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
