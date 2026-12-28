import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-one-integer-solution-6k';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const AMB = '#f59f0a';
const AMT = '#b87400';
const AM = '\\color{#f59f0a}';
const INK = '\\color{#333333}';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; throws when the phrase isn't there. */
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
/** A maths line at (x, y) that fades up at `start`; fades out from `out`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; dim?: number }> = ({ x, y, tex, start, size = 58, color = C.ink, out, dim = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, dim));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several KaTeX parts on one baseline, each showing at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; out?: number; dim?: number }> = ({ x, y, parts, size = 58, color = C.ink, out, dim = 0 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  const o = out === undefined ? 1 : fadeTo(f, out, dim);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', ...fadeUp(f, s, 8) }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; out?: number }> = ({ x, y, w, h, start, color = C.green, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : fadeTo(f, out, 0));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: o }} />;
};

const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0));
  return <div style={{ ...s, opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number }> = ({ x, y, w, h, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, start, 14) }} />;
};

/** The choice chips, with an optional green one. */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; good?: { i: number; from: number }; said?: (i: number) => number }> = ({ x, y, start, good, said }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = good !== undefined && good.i === i && f >= good.from;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, outline: said && f >= said(i) ? `5px solid ${C.primary}` : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QText: React.FC<{ m: number; eq?: number; on?: number; size?: number }> = ({ m, eq = INF, on = INF, size = 56 }) => (
  <>
    For how many integers <Tex tex="k" size={size} /> does <span style={{ whiteSpace: 'nowrap' }}><Mark on={eq}><Tex tex={`x^2-kx+${m}k=0`} size={size} /></Mark></span> have <Mark on={on}>at least one integer solution</Mark>?
  </>
);

/** The full question with its choices: slides in at the end of the intro, stays through the question scene. */
const QCard: React.FC<{ start: number; eq?: number; on?: number; said?: (i: number) => number }> = ({ start, eq, on, said }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={140} y={170} w={1640} h={320} start={start} />
      <div style={{ position: 'absolute', left: 210, top: 225, width: 1520, fontSize: 56, fontWeight: 700, lineHeight: 1.7, ...fadeUp(f, start) }}><QText m={6} eq={eq} on={on} size={60} /></div>
      <ChoiceRow x={360} y={610} start={(i) => start + 6 + 3 * i} said={said} />
    </>
  );
};

export const CH = [5, 8, 9, 10, 18];
const val = (v: number) => (v < 0 ? `-${-v}` : `${v}`);

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nl = (v: number) => 360 + v * 60;
  const t25 = wf(scene, 0, 'twenty five');
  const sol = wf(scene, 0, 'solutions');
  const ten = wf(scene, 0, 'ten');
  const fif = wf(scene, 0, 'fifteen');
  const both = wf(scene, 0, 'both');
  const l1 = at(scene, 1);
  return (
    <>
      <div style={{ opacity: fadeTo(f, l1, 0, 8) }}>
      <Eq x={300} y={150} tex="x^2-kx+6k=0" start={4} size={84} out={t25} dim={0.35} />
      <Fade start={t25}>
        <Pill x={1250} y={158} color={AMB} style={{ fontSize: 56 }}>k = 25</Pill>
      </Fade>
      <Eq x={300} y={270} tex="x^2-25x+150=0" start={t25 + 4} size={84} out={sol} dim={0.35} />
      <Eq x={300} y={390} tex="(x-10)(x-15)=0" start={ten} size={84} />
      <Stage>
        <line x1={nl(-0.6)} y1={640} x2={nl(20.6)} y2={640} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(21).map((i) => (
          <line key={i} x1={nl(i)} y1={628} x2={nl(i)} y2={652} stroke={C.ink} strokeWidth={4} opacity={0.6} />
        ))}
        {[10, 15].map((v) => {
          const s = ease(f, v === 10 ? ten : fif, 12);
          return <circle key={v} cx={nl(v)} cy={640} r={20 * s} fill={v === 10 ? C.primary : C.violet} />;
        })}
        {[10, 15].map((v) => (
          <path key={v} d={`M ${nl(v) - 22} ${570} l 16 18 l 30 -34`} stroke={C.green} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, both + 4, 10)} />
        ))}
      </Stage>
      {[0, 5, 10, 15, 20].map((v) => (
        <Text key={v} x={nl(v)} y={668} w={120} size={48} weight={800} align="center" color={v === 10 ? C.primary : v === 15 ? C.violet : C.muted} style={fadeUp(f, v === 10 ? ten : v === 15 ? fif : 6)}>
          {v}
        </Text>
      ))}
      <Text x={960} y={750} w={900} size={52} weight={800} align="center" color={C.ink} style={fadeUp(f, fif)}>
        roots 10, 15
      </Text>
      </div>
      <QCard start={l1 + 6} />
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => (
  <QCard
    start={-60}
    eq={wf(scene, 1, 'x squared')}
    on={wf(scene, 2, 'at least')}
    said={(i) => wf(scene, 3, ['five', 'eight', 'nine', 'ten', 'eighteen'][i], 0, 0, i === 0 ? 1 : 0)}
  />
);

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nl = (v: number) => 960 + v * 180;
  return (
    <>
      <Card x={80} y={135} w={1760} h={200} start={-60} />
      <div style={{ position: 'absolute', left: 120, top: 145, width: 1680, fontSize: 50, fontWeight: 700, lineHeight: 1.7 }}><QText m={6} /></div>
      <ChoiceRow x={360} y={365} start={() => -60} />
      <Stage>
        <line x1={150} y1={540} x2={1770} y2={540} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(9).map((i) => (
          <circle key={i} cx={nl(i - 4)} cy={540} r={13} fill={C.primary} opacity={ease(f, 12 + i * 3, 10)} />
        ))}
        <text x={110} y={552} fontSize={60} fontWeight={900} fill={C.muted} textAnchor="middle">…</text>
        <text x={1810} y={552} fontSize={60} fontWeight={900} fill={C.muted} textAnchor="middle">…</text>
      </Stage>
      {range(9).map((i) => (
        <Text key={i} x={nl(i - 4)} y={562} w={140} size={52} weight={800} align="center" style={fadeUp(f, 16 + i * 3)}>
          {i < 4 ? `−${4 - i}` : i - 4}
        </Text>
      ))}
      <Pill x={120} y={700} color={C.primary} style={{ ...fadeUp(f, wf(scene, 0, 'k must')), fontSize: 50 }}>
        k: integer
      </Pill>
      <Pill x={490} y={700} color={C.violet} style={{ ...fadeUp(f, wf(scene, 1, 'one integer')), fontSize: 50 }}>
        at least one
      </Pill>
      <Pill x={910} y={700} color={AMB} style={{ ...fadeUp(f, wf(scene, 1, 'counting')), fontSize: 50 }}>
        count values of k
      </Pill>
      <Text x={1470} y={707} w={330} size={50} weight={800} color={C.muted} style={{ ...fadeUp(f, wf(scene, 1, 'not solutions')), textDecoration: 'line-through' }}>
        solutions
      </Text>
    </>
  );
};

// ---------- pause cards ----------

const makePause = (m: number, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={80} y={150} w={1000} h={withChoices ? 400 : 440} />
      <div style={{ position: 'absolute', left: 120, top: 180, width: 920, fontSize: 52, fontWeight: 700, lineHeight: 1.6, ...fadeUp(f, 4) }}><QText m={m} /></div>
      {withChoices && <ChoiceRow x={100} y={610} start={() => 6} />}
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
    </>
  );
};

// ---------- sumprod ----------

const SumProd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 720;
  const l3 = at(scene, 3);
  const l5 = at(scene, 5);
  const sOk = wf(scene, 4, 'integer', 0, 0, 1);
  return (
    <>
      <Text x={80} y={150} w={600} size={52} weight={900} color={C.muted} style={fadeUp(f, wf(scene, 0, 'solutions'))}>solutions = roots</Text>
      <Pill x={80} y={260} color={C.primary} style={{ ...fadeUp(f, wf(scene, 0, 'say r')), fontSize: 50 }}>r: integer ✓</Pill>
      <Pill x={80} y={380} color={f >= sOk ? C.violet : C.muted} style={{ ...fadeUp(f, wf(scene, 0, 'and s')), fontSize: 50 }}>{f >= sOk ? 's: integer ✓' : 's: ?'}</Pill>
      <Eq x={R} y={150} tex="x^2-kx+6k=(x-r)(x-s)" start={wf(scene, 1, 'x minus')} out={l5} />
      <EqSplit x={R} y={240} out={l5} parts={[['=x^2', wf(scene, 2, 'x squared')], ['{}-(r+s)', wf(scene, 2, 'sum')], ['x', wf(scene, 2, 'times x', 1)], ['{}+rs', wf(scene, 2, 'product')]]} />
      <Text x={R + 150} y={330} w={200} size={48} weight={800} color={C.primary} style={{ ...fadeUp(f, wf(scene, 2, 'sum')), opacity: ease(f, wf(scene, 2, 'sum'), 10) * fadeTo(f, l5, 0) }}>sum</Text>
      <Text x={R + 440} y={330} w={300} size={48} weight={800} color={C.violet} style={{ ...fadeUp(f, wf(scene, 2, 'product')), opacity: ease(f, wf(scene, 2, 'product'), 10) * fadeTo(f, l5, 0) }}>product</Text>
      <Eq x={R} y={430} tex={`x^2-${AM}k${INK}x+${AM}6k`} start={l3} out={l5} />
      <Eq x={R} y={510} tex={`x^2-(r+s)x+rs`} start={l3 + 6} out={l5} />
      <Eq x={R} y={600} tex={`r+s=${AM}k`} start={wf(scene, 3, 'is k')} out={l5} color={C.primary} />
      <Eq x={R + 440} y={600} tex={`rs=${AM}6k`} start={wf(scene, 3, 'is six')} out={l5} color={C.violet} />
      <Eq x={R} y={700} tex="s=k-r" start={wf(scene, 4, 'so s')} out={l5} />
      <EqSplit x={R} y={150} parts={[['rs=6k', wf(scene, 5, 'since k')], ['{}=6(r+s)', wf(scene, 5, 'r plus')], ['{}=6r+6s', wf(scene, 5, 'six r')]]} />
      <EqSplit x={R} y={290} size={72} parts={[['rs', wf(scene, 6, 'r s')], ['{}-6r', wf(scene, 6, 'minus six r')], ['{}-6s', wf(scene, 6, 'minus six s')], ['{}=0', wf(scene, 6, 'all equal')]]} />
      <Box x={R - 20} y={270} w={680} h={120} start={wf(scene, 6, 'all equal')} />
    </>
  );
};

// ---------- trick ----------

const Trick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GX = 300;
  const GY = 230;
  const S = 220;
  const cells = [
    { c: 0, r: 0, t: 'rs', col: C.violet, at: wf(scene, 1, 'r s') },
    { c: 0, r: 1, t: '−6r', col: C.primary, at: wf(scene, 1, 'minus six r') },
    { c: 1, r: 0, t: '−6s', col: C.primary, at: wf(scene, 1, 'minus six s') },
    { c: 1, r: 1, t: '+36', col: AMB, at: wf(scene, 1, 'thirty six') },
  ];
  const l2 = wf(scene, 2, 'add');
  const grid = wf(scene, 0, 'grid');
  const glow = ease(f, wf(scene, 3, 'equals'), 12);
  return (
    <>
      <Text x={GX + S / 2} y={140} w={200} size={56} weight={900} align="center" color={C.primary} style={fadeUp(f, wf(scene, 0, 'multiply'))}>r</Text>
      <Text x={GX + S * 1.5} y={140} w={200} size={56} weight={900} align="center" style={fadeUp(f, wf(scene, 0, 'six'))}>−6</Text>
      <Text x={GX - 120} y={GY + S / 2 - 34} w={100} size={56} weight={900} align="center" color={C.violet} style={fadeUp(f, wf(scene, 0, 's minus'))}>s</Text>
      <Text x={GX - 120} y={GY + S * 1.5 - 34} w={100} size={56} weight={900} align="center" style={fadeUp(f, wf(scene, 0, 'minus six', 0, 0, 1))}>−6</Text>
      <Stage>
        {cells.map((c, i) => {
          const hot = i === 3 ? ease(f, l2, 10) : 0;
          return (
            <rect key={i} x={GX + c.c * S} y={GY + c.r * S} width={S} height={S} fill={c.col} fillOpacity={0.1 + 0.3 * hot + 0.15 * ease(f, c.at, 10)} stroke={C.ink} strokeWidth={5} opacity={ease(f, grid + i * 3, 12)} />
          );
        })}
        <rect x={GX - 6} y={GY - 6} width={2 * S + 12} height={2 * S + 12} fill="none" stroke={C.green} strokeWidth={10} rx={8} opacity={glow} />
      </Stage>
      {cells.map((c, i) => (
        <Text key={i} x={GX + c.c * S + S / 2} y={GY + c.r * S + S / 2 - 34} w={S} size={60} weight={900} align="center" color={c.col === AMB ? AMT : c.col} style={{ opacity: ease(f, c.at, 10) }}>
          {c.t}
        </Text>
      ))}
      <Eq x={1000} y={190} tex="(r-6)(s-6)" start={wf(scene, 0, 'multiply')} size={64} out={wf(scene, 3, 'now')} dim={0.3} />
      <Eq x={1000} y={330} tex="rs-6r-6s=0" start={0} out={l2} size={60} />
      <Eq x={1000} y={330} tex={`rs-6r-6s+${AM}36${INK}=0+${AM}36`} start={wf(scene, 2, 'thirty six')} size={60} />
      <Eq x={1000} y={480} tex="(r-6)(s-6)=36" start={wf(scene, 3, 'equals')} size={72} color={C.green} />
      <Box x={980} y={460} w={820} h={130} start={wf(scene, 3, 'thirty six')} />
      <EqSplit x={1000} y={650} size={60} parts={[['(-6)(-6)', wf(scene, 1, 'negative six times')], ['{}=+36', wf(scene, 1, 'thirty six')]]} />
    </>
  );
};

// ---------- count ----------

const POS: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];
const KPOS = [49, 32, 27, 25, 24];
const KNEG = [-25, -8, -3, -1, 0];
const RY = (i: number) => 205 + i * 74;

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const posAt = [
    wf(scene, 1, 'one'),
    wf(scene, 1, 'two'),
    wf(scene, 1, 'three'),
    wf(scene, 1, 'four'),
    wf(scene, 1, 'six and six'),
  ];
  const negAt = (i: number) => wf(scene, 3, 'so there') + 7 * i;
  const l7 = at(scene, 7);
  const kAt = (side: 'p' | 'n', i: number) => {
    if (side === 'p' && i === 3) return wf(scene, 5, 'twenty five');
    if (side === 'n' && i === 4) return wf(scene, 6, 'k is', 1);
    return wf(scene, 7, 'fill') + 14 + (side === 'p' ? 0 : 5) * 8 + 8 * i;
  };
  const l4 = at(scene, 4);
  const l5 = at(scene, 5);
  const l6 = at(scene, 6);
  const l8 = at(scene, 8);
  const R = 1040;
  const done = lineEnd(scene, 8);
  const ten = wf(scene, 8, 'is ten');
  return (
    <>
      <Text x={60} y={126} w={260} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>positive</Text>
      <Text x={330} y={126} w={100} size={48} weight={800} color={AMB} style={fadeUp(f, 4)}>k</Text>
      <Text x={470} y={126} w={260} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, negAt(0) - 8, 10) }}>negative</Text>
      <Text x={850} y={126} w={100} size={48} weight={800} color={AMB} style={{ opacity: ease(f, negAt(0) - 8, 10) }}>k</Text>
      <Box x={40} y={RY(3) + 2} w={400} h={76} start={l5} out={l6} color={C.violet} />
      <Box x={450} y={RY(4) + 2} w={490} h={76} start={l6} out={l7} color={C.violet} />
      {POS.map(([u, v], i) => (
        <div key={i}>
          <Eq x={60} y={RY(i)} tex={`${u}\\times${v}`} start={posAt[i]} size={56} />
          <Eq x={470} y={RY(i)} tex={`(-${u})(-${v})`} start={negAt(i)} size={56} color={C.blue} />
          <Eq x={330} y={RY(i)} tex={val(KPOS[i])} start={kAt('p', i)} size={56} color={AMB} />
          <Eq x={850} y={RY(i)} tex={val(KNEG[i])} start={kAt('n', i)} size={56} color={AMB} />
        </div>
      ))}
      <Pill x={60} y={RY(5) + 10} color={C.primary} style={{ ...fadeUp(f, wf(scene, 1, 'five pairs')), fontSize: 48, padding: '6px 22px' }}>5 pairs</Pill>
      <Pill x={470} y={RY(5) + 10} color={C.blue} style={{ ...fadeUp(f, wf(scene, 3, 'five negative')), fontSize: 48, padding: '6px 22px' }}>5 more</Pill>
      <Text x={60} y={RY(5) + 120} w={860} size={50} weight={800} color={C.primary} style={{ ...fadeUp(f, wf(scene, 7, 'all different')), opacity: ease(f, wf(scene, 7, 'all different'), 14) * fadeTo(f, l8, 0) }}>all different, every pair its own k</Text>
      {/* right panel */}
      <Eq x={R + 40} y={150} tex="(r-6)(s-6)=36" start={wf(scene, 0, 'both')} out={l4} size={60} />
      <Pill x={R} y={260} color={C.violet} style={{ ...fadeUp(f, wf(scene, 0, 'integers')), fontSize: 48, opacity: ease(f, wf(scene, 0, 'integers'), 12) * fadeTo(f, l4, 0) }}>both integers</Pill>
      <Eq x={R} y={370} tex="4\times9\ \leftrightarrow\ 9\times4" start={wf(scene, 2, 'swaps')} out={l4} size={60} />
      <Pill x={R + 120} y={470} color={C.primary} style={{ fontSize: 48, ...fadeUp(f, wf(scene, 2, 'same equation')), opacity: ease(f, wf(scene, 2, 'same equation'), 12) * fadeTo(f, l4, 0) }}>same k</Pill>
      <Eq x={R} y={150} tex="r=u+6,\ \ s=v+6" start={wf(scene, 4, 'plus six')} out={l8} size={60} />
      <Eq x={R} y={250} tex="k=r+s=12+(u+v)" start={wf(scene, 4, 'k is')} out={l8} size={60} />
      <Eq x={R} y={390} tex="4+9=13" start={wf(scene, 5, 'thirteen')} out={l6} size={60} />
      <Eq x={R} y={480} tex="k=12+13=25" start={wf(scene, 5, 'twenty five')} out={l6} size={60} color={AMB} />
      <Text x={R} y={580} w={820} size={48} weight={800} color={C.violet} style={{ opacity: ease(f, wf(scene, 5, 'our opening'), 10) * fadeTo(f, l6, 0) }}>
        roots 10, 15: our opening example!
      </Text>
      <Eq x={R} y={390} tex="-6-6=-12" start={wf(scene, 6, 'make both')} out={l7} size={60} />
      <Eq x={R} y={480} tex="k=12-12=0" start={wf(scene, 6, 'k is', 1)} out={l7} size={60} color={AMB} />
      <Eq x={R} y={580} tex="x^2=0" start={wf(scene, 6, 'roots zero')} out={l7} size={60} />
      <Text x={R + 270} y={588} w={560} size={48} weight={800} color={C.violet} style={{ opacity: ease(f, wf(scene, 6, 'roots zero'), 10) * fadeTo(f, l7, 0) }}>roots 0, 0</Text>
      <Eq x={R} y={300} tex="5+5=10" start={ten} size={96} color={C.green} />
      <ChoiceRow x={R - 20} y={460} start={() => wf(scene, 8, 'choice')} good={{ i: 3, from: wf(scene, 8, 'choice d', 1) }} />
      <Answer x={1740} y={700} value="D" chime={CHIME} start={done} />
      <Confetti x={1740} y={660} start={done} seed={7} />
    </>
  );
};

// ---------- oneroot ----------

const DT = [1, 2, 3, 4, 6];
const DB = [36, 18, 12, 9];
const CW = 140;
const CX = 1000;

const Chip: React.FC<{ x: number; y: number; v: number; start: number; color?: string }> = ({ x, y, v, start, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW - 12, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, borderRadius: 14, fontSize: 50, fontWeight: 800, color, boxShadow: '0 3px 10px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {v < 0 ? `−${-v}` : v}
    </div>
  );
};

const OneRoot: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 70;
  const l6 = at(scene, 6);
  const l7 = at(scene, 7);
  const l8 = at(scene, 8);
  const l9 = at(scene, 9);
  const rows = [
    { y: 200, v: DT, sign: 1 },
    { y: 280, v: DB, sign: 1 },
    { y: 400, v: DT, sign: -1 },
    { y: 480, v: DB, sign: -1 },
  ];
  const pair = wf(scene, 8, 'pairs with');
  const zero = wf(scene, 4, 'equal zero');
  return (
    <>
      <Eq x={L} y={140} tex="r^2-kr+6k=0" start={wf(scene, 0, 'r squared')} />
      <Eq x={L} y={220} tex="r^2=kr-6k=k(r-6)" start={wf(scene, 1, 'r squared')} />
      <Eq x={L} y={300} tex="d=r-6,\ \ r=d+6" start={wf(scene, 2, 'so r')} />
      <Eq x={L} y={380} tex="r^2=d^2+12d+36" start={wf(scene, 3, 'r squared')} />
      <Eq x={L} y={460} tex="kd=d^2+12d+36" start={at(scene, 4)} />
      <Eq x={L} y={540} tex="d=0\ \Rightarrow\ 0=36" start={wf(scene, 4, 'because')} size={58} color={C.muted} />
      <div style={{ position: 'absolute', left: L - 10, top: 579, width: 530, height: 6, background: C.red, borderRadius: 3, opacity: ease(f, zero, 10) }} />
      <EqSplit x={L} y={640} size={68} parts={[['k=d', wf(scene, 5, 'k equals')], ['{}+12', wf(scene, 5, 'plus twelve')], ['{}+\\dfrac{36}{d}', wf(scene, 5, 'thirty six')]]} />
      <Text x={CX} y={125} w={900} size={52} weight={800} color={C.primary} style={fadeUp(f, wf(scene, 6, 'must divide'))}>d divides 36</Text>
      {rows.map((row, ri) =>
        row.v.map((v, i) => {
          const sv = row.sign * v;
          const hot = Math.abs(sv) === 4 || Math.abs(sv) === 9;
          const col = f >= l7 && f < l8 && hot && row.sign === 1 ? C.violet : C.ink;
          const base = ri < 2 ? wf(scene, 6, 'nine positive') : wf(scene, 6, 'nine negative');
          return <Chip key={`${ri}-${i}`} x={CX + i * CW} y={row.y} v={sv} start={base + 3 * i + (ri % 2) * 12} color={col} />;
        }),
      )}
      <Stage>
        {[0, 2].map((ri) =>
          DB.map((_, i) => (
            <line key={`${ri}-${i}`} x1={CX + i * CW + (CW - 12) / 2} y1={rows[ri].y + 70} x2={CX + i * CW + (CW - 12) / 2} y2={rows[ri + 1].y} stroke={[C.primary, C.violet, C.blue, AMB][i % 4]} strokeWidth={7} strokeLinecap="round" opacity={ease(f, pair + 4 * i, 10)} />
          )),
        )}
        {[0, 2].map((ri) => (
          <rect key={ri} x={CX + 4 * CW - 4} y={rows[ri].y - 4} width={CW - 4} height={78} rx={18} fill="none" stroke={C.violet} strokeWidth={6} opacity={ease(f, wf(scene, 8, 'only six'), 10)} />
        ))}
      </Stage>
      <Eq x={CX} y={580} tex="9+9=18" start={wf(scene, 6, 'eighteen')} out={l7} size={64} color={C.muted} />
      <Eq x={CX} y={590} tex="d=4:\ 4+12+9=25" start={wf(scene, 7, 'four')} out={l8} size={58} />
      <Eq x={CX} y={670} tex="d=9:\ 9+12+4=25" start={wf(scene, 7, 'nine')} out={l8} size={58} />
      <Text x={CX} y={760} w={880} size={50} weight={800} color={C.violet} style={{ opacity: ease(f, wf(scene, 7, 'two roots'), 10) * fadeTo(f, l8, 0) }}>r = d + 6: roots 10 and 15</Text>
      <Text x={CX} y={590} w={880} size={50} weight={800} color={C.muted} style={{ opacity: ease(f, wf(scene, 8, 'only six'), 10) * fadeTo(f, l9, 0) }}>
        Only 6 and −6 pair with themselves.
      </Text>
      <Text x={CX} y={680} w={880} size={48} weight={700} color={C.muted} style={{ opacity: ease(f, wf(scene, 8, 'so each'), 10) * fadeTo(f, l9, 0) }}>
        a quadratic has at most 2 roots
      </Text>
      <EqSplit x={CX} y={590} size={64} color={C.green} parts={[['16\\div2', wf(scene, 9, 'sixteen')], ['{}=8', wf(scene, 9, 'eight pairs')], [',\\ \\ 8+2', wf(scene, 9, 'eight plus')], ['{}=10', wf(scene, 9, 'is ten')]]} />
      <Pill x={CX} y={730} color={AMB} style={{ ...fadeUp(f, wf(scene, 10, 'one is enough')), fontSize: 50 }}>
        One root is enough
      </Pill>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lineOf: Record<number, number> = { 0: 0, 1: 1, 2: 2, 4: 4 };
  const fr = (n: number) => at(scene, n);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 130, display: 'flex', gap: 22 }}>
        {CH.map((c, i) => {
          const wrong = i !== 3;
          const red = wrong ? ease(f, fr(lineOf[i]) + 6, 8) : 0;
          const isD = i === 3;
          return (
            <div key={i} style={{ background: isD ? C.green : red > 0.5 ? C.red : C.card, color: isD || red > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 28px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ fontSize: 48, marginRight: 10, opacity: 0.7 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      {/* A */}
      <Fade start={fr(0) + 8} out={fr(1)}>
        <div style={{ position: 'absolute', left: 260, top: 290, width: 560, height: 360, borderRadius: 28, border: `6px solid ${C.green}`, background: C.card }} />
        <Text x={540} y={320} w={520} size={52} weight={900} color={C.green} align="center">positive pairs</Text>
        <Text x={540} y={430} w={520} size={120} weight={900} color={C.green} align="center">5</Text>
        <div style={{ position: 'absolute', left: 900, top: 290, width: 700, height: 360, borderRadius: 28, border: `6px dashed ${C.muted}`, background: '#eceef4', opacity: 0.8 }} />
        <Text x={1250} y={320} w={660} size={52} weight={900} color={C.muted} align="center">negative pairs</Text>
        <Text x={1250} y={430} w={660} size={72} weight={900} color={C.red} align="center" style={{ opacity: ease(f, wf(scene, 0, 'forgets'), 10) }}>5 missing!</Text>
      </Fade>
      {/* B */}
      <Fade start={fr(1) + 8} out={fr(2)}>
        <Text x={960} y={280} w={1500} size={52} weight={800} align="center">Two rows dropped:</Text>
        <div style={{ position: 'absolute', left: 160, top: 380, width: 720, whiteSpace: 'nowrap', height: 190, borderRadius: 30, border: `6px solid ${C.red}`, background: C.card, opacity: ease(f, wf(scene, 1, 'skips'), 10) }}>
          <div style={{ position: 'absolute', left: 30, top: 6 }}><Tex tex="6\times6" size={60} /></div>
          <div style={{ position: 'absolute', left: 30, top: 86 }}><Tex tex="k=24,\ \text{root }12\text{ twice}" size={56} color={C.muted} /></div>
        </div>
        <div style={{ position: 'absolute', left: 960, top: 380, width: 720, whiteSpace: 'nowrap', height: 190, borderRadius: 30, border: `6px solid ${C.red}`, background: C.card, opacity: ease(f, wf(scene, 1, 'negative twin'), 10) }}>
          <div style={{ position: 'absolute', left: 30, top: 6 }}><Tex tex="(-6)(-6)" size={60} /></div>
          <div style={{ position: 'absolute', left: 30, top: 86 }}><Tex tex="k=0,\ \text{root }0\text{ twice}" size={56} color={C.muted} /></div>
        </div>
        <Text x={960} y={610} w={1500} size={52} weight={900} color={C.green} align="center" style={{ opacity: ease(f, wf(scene, 1, 'but a'), 10) }}>a repeated root still counts</Text>
        <Eq x={760} y={710} tex="10-2=8" start={wf(scene, 1, 'eight')} size={72} color={C.red} />
      </Fade>
      {/* C */}
      <Fade start={fr(2) + 8} out={fr(3)}>
        <Eq x={560} y={320} tex="10-1=9" start={wf(scene, 2, 'nine')} size={80} color={C.red} />
        <div style={{ position: 'absolute', left: 560, top: 470, opacity: ease(f, wf(scene, 2, 'left out'), 10) }}>
          <Tex tex="k=0" size={80} color={C.muted} />
          <div style={{ position: 'absolute', left: -10, top: 52, width: 260, height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-8deg)' }} />
        </div>
        <Text x={900} y={485} w={800} size={52} weight={800} color={C.red} style={{ opacity: ease(f, wf(scene, 2, 'left out'), 10) }}>left out!</Text>
      </Fade>
      <Fade start={fr(3) + 6} out={fr(4)}>
        <Eq x={420} y={300} tex="k=0:\ \ x^2=0" start={wf(scene, 3, 'x squared')} size={80} />
        <Eq x={420} y={430} tex="x=0\ \ \checkmark" start={wf(scene, 3, 'solution')} size={80} color={C.green} />
        <Text x={420} y={570} w={1200} size={52} weight={800} color={C.green} style={{ opacity: ease(f, wf(scene, 3, 'an integer'), 10) }}>0 is an integer, so k = 0 counts</Text>
      </Fade>
      {/* E */}
      <Fade start={fr(4) + 8}>
        <Text x={960} y={280} w={1600} size={52} weight={800} align="center">18 divisors, but most k appear twice</Text>
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 170 + i * 410, top: 390, opacity: ease(f, wf(scene, 4, 'most') + 6 * i, 10) }}>
            <Tex tex={`${[1, 2, 3, 4][i]}\\leftrightarrow${[36, 18, 12, 9][i]}`} size={60} />
            <div style={{ fontSize: 50, fontWeight: 900, color: C.red, marginTop: 6 }}>same k, ×2</div>
          </div>
        ))}
        <Text x={960} y={590} w={1600} size={50} weight={700} color={C.muted} align="center" style={{ opacity: ease(f, wf(scene, 4, 'most') + 28, 10) }}>same for the negatives; only 6 and −6 are single</Text>
      </Fade>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={140} w={1000} size={60} weight={900} align="center" color={C.violet} style={fadeUp(f, 4)}>
        Your turn!
      </Text>
      <Card x={140} y={260} w={1640} h={300} start={at(scene, 0, 0.2)} />
      <div style={{ position: 'absolute', left: 200, top: 300, width: 1520, fontSize: 56, fontWeight: 700, lineHeight: 1.6, ...fadeUp(f, wf(scene, 0, 'now')) }}>
        <QText m={4} on={wf(scene, 1, 'at least')} />
      </div>
    </>
  );
};

// ---------- variant answer ----------

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 80;
  const l5 = at(scene, 5);
  const g = { out: l5 };
  const done = lineEnd(scene, 4);
  const six = wf(scene, 4, 'six');
  const GX = 1330;
  const GY = 190;
  const S = 130;
  const gs = wf(scene, 2, 'add');
  const cells: [string, string][] = [['rs', C.violet], ['−4s', C.primary], ['−4r', C.primary], ['16', AMB]];
  const rowPos = ['1\\times16', '2\\times8', '4\\times4'];
  const rowNeg = ['(-1)(-16)', '(-2)(-8)', '(-4)(-4)'];
  const kp = [25, 18, 16];
  const kn = [-9, -2, 0];
  const pa = [wf(scene, 3, 'one'), wf(scene, 3, 'two'), wf(scene, 3, 'four')];
  const sums = wf(scene, 4, 'their sums');
  return (
    <>
      <EqSplit x={L} y={150} {...g} parts={[['r+s=k', wf(scene, 0, 'sum')], [',\\ \\ rs=4k', wf(scene, 0, 'product')]]} />
      <EqSplit x={L} y={240} {...g} parts={[['rs', wf(scene, 1, 'r s')], ['{}-4r', wf(scene, 1, 'minus four r')], ['{}-4s', wf(scene, 1, 'minus four s')], ['{}=0', wf(scene, 1, 'equals')]]} />
      <Eq x={L} y={330} tex={`rs-4r-4s+${AM}16${INK}=0+${AM}16`} start={gs + 6} {...g} />
      <Eq x={L} y={420} tex="(r-4)(s-4)=16" start={wf(scene, 2, 'r minus')} {...g} size={68} color={C.green} />
      <Fade start={gs + 4} out={l5}>
        {cells.map(([t, col], i) => (
          <div key={t} style={{ position: 'absolute', left: GX + (i % 2) * S, top: GY + Math.floor(i / 2) * S, width: S, height: S, border: `4px solid ${C.ink}`, background: `${col}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: col === AMB ? AMT : col }}>
            {t}
          </div>
        ))}
        <Text x={GX + S / 2} y={GY - 66} w={S} size={48} weight={900} align="center" color={C.primary}>r</Text>
        <Text x={GX + S * 1.5} y={GY - 66} w={S} size={48} weight={900} align="center">−4</Text>
        <Text x={GX - 60} y={GY + S / 2 - 30} w={80} size={48} weight={900} align="center" color={C.violet}>s</Text>
        <Text x={GX - 60} y={GY + S * 1.5 - 30} w={100} size={48} weight={900} align="center">−4</Text>
      </Fade>
      {rowPos.map((t, i) => (
        <div key={t}>
          <Eq x={L + i * 380} y={535} tex={t} start={pa[i]} {...g} size={58} />
          <Eq x={L + i * 380} y={605} tex={`(-${t.split('\\times')[0]})(-${t.split('\\times')[1]})`} start={wf(scene, 3, 'plus three') + 8 * i} {...g} size={58} color={C.blue} />
          <Eq x={L + i * 380} y={685} tex={`k=${val(kp[i])}`} start={sums + 10 * i} {...g} size={58} color={AMB} />
          <Eq x={L + i * 380} y={755} tex={`k=${val(kn[i])}`} start={sums + 30 + 10 * i} {...g} size={58} color={AMB} />
        </div>
      ))}
      <Eq x={1290} y={455} tex="3+3=\ ?" start={wf(scene, 3, 'plus three')} out={six} size={86} />
      <Eq x={1290} y={455} tex="3+3=6" start={six} {...g} size={86} color={C.green} />
      <Text x={1290} y={620} w={330} size={50} weight={800} color={C.primary} style={{ opacity: ease(f, wf(scene, 4, 'all different'), 10) * fadeTo(f, l5, 0) }}>all different</Text>
      <Answer x={1740} y={705} value="6" chime={CHIME} start={done} />
      <Eq x={L} y={150} tex="2+4=6,\ \ 8+4=12" start={wf(scene, 5, 'roots')} size={58} />
      <Eq x={L} y={250} tex="k=6+12=18" start={wf(scene, 5, 'sum')} size={58} color={AMB} />
      <EqSplit x={L} y={350} size={58} parts={[['6\\times12=72', wf(scene, 6, 'six times')], ['{}=4\\times18', wf(scene, 6, 'four times')]]} />
      <Text x={800} y={350} w={300} size={60} weight={900} color={C.green} style={fadeUp(f, wf(scene, 6, 'it works'))}>✓</Text>
      <Confetti x={1230} y={600} start={wf(scene, 6, 'it works')} seed={21} />
      <Pill x={L} y={470} color={C.primary} style={{ ...fadeUp(f, wf(scene, 6, 'it works')), fontSize: 50 }}>Amazing work!</Pill>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  const steps: [number, string, string][] = [
    [wf(scene, 0, 'turn'), '1  Roots → sum and product', 'r+s=k,\\ \\ rs=6k'],
    [wf(scene, 0, 'then'), '2  Remove k', 'rs-6r-6s=0'],
    [wf(scene, 1, 'add'), '3  Add 36 so it factors', '(r-6)(s-6)=36'],
    [wf(scene, 1, 'count'), '4  Count factor pairs', '\\pm\\ \\text{both!}'],
  ];
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Card x={140} y={150} w={1640} h={640} />
        <Text x={200} y={175} w={800} size={48} weight={900} color={C.primary} style={fadeUp(f, 4)}>The big idea</Text>
        {steps.map(([s, label, tex], i) => (
          <div key={i}>
            <Text x={200} y={255 + i * 128} w={800} size={48} weight={800} color={i === 3 ? C.red : C.ink} style={fadeUp(f, s)}>{label}</Text>
            <Eq x={1000} y={247 + i * 128} tex={tex} start={s + 4} size={58} color={i === 3 ? C.red : C.ink} />
          </div>
        ))}
      </div>
      <SignOff start={at(scene, 2, 0.1)} />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(6, true),
  sumprod: SumProd,
  trick: Trick,
  count: Count,
  oneroot: OneRoot,
  traps: Traps,
  variant: Variant,
  try2: makePause(4, false),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation with the two k's as open slots, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count', 'Them', <span key="a" style={{ color: C.red }}>All!</span>]}>
    <div style={{ background: C.card, borderRadius: 40, padding: '50px 10px', width: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div><Tex tex={`x^2-${AM}k${INK}x+6${AM}k${INK}=0`} size={72} /></div>
      <div style={{ marginTop: 30, display: 'inline-block', background: AMB, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 72, fontWeight: 900 }}>k = ?</div>
    </div>
  </ThumbFrame>
);
