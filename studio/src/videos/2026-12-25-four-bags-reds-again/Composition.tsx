import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Arrow, Chip, G, Marble, Slot, Sv, TRow, XMark } from '../2026-11-19-red-marble-which-bag/bits';
import { Card, ChoiceChip, ChoiceRow, Eq, Fade, Say, Strike, posAt } from '../2026-11-19-red-marble-which-bag/parts';

export const SLUG = '2026-12-25-four-bags-reds-again';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = '#ef4343';
const BLUE = '#3b82f6';
const GREEN = '#0cc281';
const PURPLE = '#7b61ff';
const GREY = '#9aa3ad';
const ERR = C.red;
const BAGX = [330, 750, 1170, 1590];
const FR = ['\\dfrac{5}{12}', '\\dfrac{7}{12}', '\\dfrac{41}{60}', '\\dfrac{127}{180}', '\\dfrac{59}{80}'];

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Scene-relative frame where `needle` starts in line i (character share of the line's speech; the tail is silence). */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  return line.from + Math.round((k / t.length) * line.frames * 0.9) + off;
};
const endV = (scene: Scene, i: number, off = -6) => scene.lines[i].from + scene.lines[i].frames + off;
const gl = (f: number, t: number, hold = 40) => ease(f, t, 8) * (1 - ease(f, t + hold, 12));

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- pieces ----------
const MP: [number, number][] = [[-55, -50], [55, -50], [-55, 50], [55, 50]];
const MP3: [number, number][] = [[0, -52], [-58, 42], [58, 42]];

/** Sack with n marbles (4 = 2x2, 3 = triangle), reds first. k = reds; k = null makes the grey mystery bag. */
const Bag: React.FC<{ cx: number; cy: number; s?: number; k: number | null; n?: number; tag?: string; o?: number; glow?: number; ring?: string }> = ({ cx, cy, s = 1, k, n = 4, tag, o = 1, glow = 0, ring }) => {
  if (o < 0.01) return null;
  const mys = k === null;
  const tint = mys ? GREY : '#b79a6b';
  const pos = n === 3 ? MP3 : MP;
  const r = n === 3 ? 42 : 38;
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path d="M-60 -126 L-40 -162 L40 -162 L60 -126 Z" fill={mys ? '#c3c8d1' : '#efe6d3'} stroke={tint} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-150} y={-130} width={300} height={260} rx={80} fill={mys ? '#d3d8e0' : '#faf5ea'} stroke={tint} strokeWidth={10} />
      {mys && <text x={0} y={64} textAnchor="middle" fontSize={190} fontWeight={900} fill="#fff">?</text>}
      {!mys && pos.map((p, i) => <Marble key={i} x={p[0]} y={p[1] + (n === 3 ? 6 : 0)} c={i < (k as number) ? 'R' : 'B'} r={r} glow={i < (k as number) ? glow : 0} ring={i < (k as number) ? ring : undefined} />)}
      {tag && (
        <g>
          <rect x={-48} y={-232} width={96} height={64} rx={32} fill={C.violet} />
          <text x={0} y={-184} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">{tag}</text>
        </g>
      )}
    </g>
  );
};

/** 4 x 4 way grid: rows = first draw, columns = second. green = fraction of the k x k top-left block lit. */
const Grid: React.FC<{ cx: number; y0: number; k: number; rp?: number; cp?: number; dots?: number; green?: number; dim?: number }> = ({ cx, y0, k, rp = 1, cp = 1, dots = 1, green = 0, dim = 0 }) => {
  const x0 = cx - 80;
  return (
    <g>
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => {
          const inK = r < k && c < k;
          const fillG = inK ? green : 0;
          const o = Math.min(rp, cp);
          return (
            <rect key={`${r}${c}`} x={x0 + c * 40} y={y0 + r * 40} width={40} height={40} fill={fillG > 0.01 ? GREEN : '#fff'} fillOpacity={fillG > 0.01 ? 0.25 + 0.75 * fillG : 1} stroke="#cbd2de" strokeWidth={3} opacity={(inK ? 1 : 1 - 0.7 * dim) * (o > 0.5 ? 1 : 0)} />
          );
        }),
      )}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={x0} y1={y0 + i * 40} x2={x0 + 160 * rp} y2={y0 + i * 40} stroke="#98a2b3" strokeWidth={4} opacity={rp > 0.02 ? Math.min(1, rp * 5 - i * 0.6) : 0} />
          <line x1={x0 + i * 40} y1={y0} x2={x0 + i * 40} y2={y0 + 160 * cp} stroke="#98a2b3" strokeWidth={4} opacity={cp > 0.02 ? Math.min(1, cp * 5 - i * 0.6) : 0} />
        </g>
      ))}
      {dots > 0.01 &&
        [0, 1, 2, 3].map((i) => (
          <g key={i} opacity={dots}>
            <circle cx={x0 + i * 40 + 20} cy={y0 - 20} r={10} fill={i < k ? RED : BLUE} />
            <circle cx={x0 - 20} cy={y0 + i * 40 + 20} r={10} fill={i < k ? RED : BLUE} />
          </g>
        ))}
    </g>
  );
};

const SEG: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
/** Four marbles at the corners of a square, all six joins. line[i] = grey join opacity, red[i] = red-bold overlay when both ends are red. */
const PB: React.FC<{ cx: number; cy: number; side?: number; k?: number | null; line?: number[]; red?: number[]; o?: number }> = ({ cx, cy, side = 170, k = null, line = [1, 1, 1, 1, 1, 1], red = [0, 0, 0, 0, 0, 0], o = 1 }) => {
  const h = side / 2;
  const P: [number, number][] = [[-h, -h], [h, -h], [-h, h], [h, h]];
  const col = (i: number) => (k === null ? '#b6bcc8' : i < k ? RED : BLUE);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy})`}>
      {SEG.map(([a, b], i) => (
        <g key={i}>
          <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke="#b6bcc8" strokeWidth={7} opacity={line[i]} strokeLinecap="round" />
          {k !== null && a < k && b < k && <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={RED} strokeWidth={13} opacity={red[i]} strokeLinecap="round" />}
        </g>
      ))}
      {P.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r={side * 0.17} fill={col(i)} />
          <circle cx={p[0]} cy={p[1]} r={side * 0.17} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

const SEG3: [number, number][] = [[0, 1], [0, 2], [1, 2]];
/** Three marbles of a triangle (variant). */
const PT: React.FC<{ cx: number; cy: number; side?: number; k?: number | null; line?: number[]; red?: number[]; o?: number }> = ({ cx, cy, side = 130, k = null, line = [1, 1, 1], red = [0, 0, 0], o = 1 }) => {
  const P: [number, number][] = [[0, -side * 0.58], [-side / 2, side * 0.29], [side / 2, side * 0.29]];
  const col = (i: number) => (k === null ? '#b6bcc8' : i < k ? RED : BLUE);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy})`}>
      {SEG3.map(([a, b], i) => (
        <g key={i}>
          <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke="#b6bcc8" strokeWidth={7} opacity={line[i]} strokeLinecap="round" />
          {k !== null && a < k && b < k && <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={RED} strokeWidth={13} opacity={red[i]} strokeLinecap="round" />}
        </g>
      ))}
      {P.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={side * 0.19} fill={col(i)} stroke="rgba(0,0,0,0.18)" strokeWidth={3} />)}
    </g>
  );
};

/** A red marble leaves the bag at t0 and goes back in at t1 (with replacement). */
const OutBack: React.FC<{ t0: number; t1: number; from: [number, number]; to: [number, number]; r?: number }> = ({ t0, t1, from, to, r = 36 }) => {
  const f = useCurrentFrame();
  if (f < t0 - 1 || f > t1 + 16) return null;
  const p = posAt(f, [[t0, from[0], from[1]], [t0 + 14, to[0], to[1]], [t1, to[0], to[1]], [t1 + 14, from[0], from[1]]]);
  return <Marble x={p.x} y={p.y} c="R" r={r} o={1 - ease(f, t1 + 10, 6)} />;
};

const Qc: React.FC<{ x: number; y: number; w: number; size: number; text: React.ReactNode }> = ({ x, y, w, size, text }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>{text}</Card>
);

const Choices: React.FC<{ x: number; y: number; size: number; start?: (i: number) => number }> = ({ x, y, size, start = () => -10 }) => (
  <ChoiceRow x={x} y={y} size={size} gap={18} start={(i) => Math.max(0, start(i))} items={FR.map((c, i) => <Tex key={i} tex={c} size={size} />)} />
);

const Badge: React.FC<{ x: number; y: number; start: number; tex: string; tag?: string; w?: number; fs?: number }> = ({ x, y, start, tex, tag, w = 520, fs = 68 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 100, width: w, height: 200, borderRadius: 48, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={tex} size={fs} color="#fff" />
      {tag && <span style={{ fontSize: 60, fontWeight: 900, background: 'rgba(255,255,255,0.25)', borderRadius: 18, padding: '4px 22px' }}>{tag}</span>}
    </div>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; start: number; color?: string; h?: number }> = ({ x, y, w, start, color = PURPLE, h = 48 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 18);
  if (p < 0.01) return null;
  return <rect x={x} y={y} width={w * p} height={h} rx={14} fill={color} />;
};

// ---------- ledger (ways x red pairs = good stories) ----------
const WAYS = ['1', '4', '9', '16'];
const PAIRS = ['0', '1', '3', '6'];
const GOOD = ['0', '4', '27', '96'];
const Ledger: React.FC<{ xs: number[]; ys: number[]; size: number; tG: number[]; tOps: number[]; vis?: number; end?: number }> = ({ xs, ys, size, tG, tOps, vis = -10, end }) => (
  <>
    {ys.map((y, i) => (
      <div key={i}>
        <Say x={xs[0]} y={y} start={vis} end={end} size={size * 0.62} color={C.violet} weight={900}>bag {i + 1}</Say>
        <Say x={xs[1]} y={y - size * 0.18} start={vis} end={end} size={size} color={GREEN} weight={900}>{WAYS[i]}</Say>
        <Say x={xs[3]} y={y - size * 0.18} start={vis} end={end} size={size} color={RED} weight={900}>{PAIRS[i]}</Say>
        <Say x={xs[2]} y={y - size * 0.1} start={tOps[i]} end={end} size={size * 0.8} color={C.ink}>×</Say>
        <Say x={xs[4]} y={y - size * 0.1} start={tOps[i]} end={end} size={size * 0.8} color={C.ink}>=</Say>
        <Say x={xs[5]} y={y - size * 0.18} start={tG[i]} end={end} size={size} color={C.ink} weight={900}>{GOOD[i]}</Say>
      </div>
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = W(scene, 0, 'five over');
  const tX = W(scene, 0, 'wrong');
  const tC = W(scene, 1, 'clue');
  const pu = 1 + 0.18 * gl(f, tC, 50);
  return (
    <Bg>
      <Sv>
        <Bag cx={400} cy={500} s={1.2} k={null} />
        <Marble x={900} y={500} c="R" r={62} s={pu} glow={gl(f, tC, 50)} />
        <Marble x={1060} y={500} c="R" r={62} s={pu} glow={gl(f, tC, 50)} />
      </Sv>
      <Card x={1280} y={390} w={420} start={tF} style={{ textAlign: 'center', padding: '30px 20px' }}>
        <Tex tex={FR[0]} size={110} />
      </Card>
      <Sv><G a={tX}><XMark x={1490} y={545} r={110} /></G></Sv>
      <Chip x={1490} y={735} center start={tX} color={ERR}>wrong</Chip>
      <Chip x={980} y={330} center start={tC} color={C.violet}>clue</Chip>
    </Bg>
  );
};

// ---------- question ----------
const QTEXT = (m: [number, number, number]) => (
  <>
    Four bags are numbered 1, 2, 3, 4. Bag k contains k red marbles and 4 − k blue marbles. One of the four bags is chosen uniformly at random. Two marbles are drawn from the chosen bag one at a time <Mark on={m[0]}>with replacement</Mark>, and both are red. Next, two marbles are drawn from the same bag <Mark on={m[1]}>without replacement</Mark>. What is the probability that <Mark on={m[2]}>both of these new marbles are also red</Mark>?
  </>
);
const SB = [200, 470, 740, 1010];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = ['Bag one', 'Bag two', 'bag three', 'bag four'].map((n) => W(scene, 1, n));
  const tM = W(scene, 2, 'One bag');
  const out1 = W(scene, 2, 'draw a marble');
  const back1 = W(scene, 2, 'put it back');
  const out2 = W(scene, 2, 'once more');
  const back2 = out2 + 46;
  const tBoth = W(scene, 2, 'Both are red');
  const tS = W(scene, 3, 'two marbles');
  const tQ = W(scene, 4, 'both of these');
  return (
    <Bg>
      <Qc x={60} y={110} w={1800} size={36} text={QTEXT([back1, W(scene, 3, 'nothing goes back'), tQ])} />
      <Sv>
        {SB.map((x, i) => (
          <Bag key={i} cx={x} cy={545} s={0.62} k={i + 1} tag={`${i + 1}`} o={ease(f, at(scene, 0, 0.3), 10)} glow={gl(f, tB[i], 45)} />
        ))}
        <Bag cx={1420} cy={545} s={0.85} k={null} o={ease(f, tM, 12)} />
        <OutBack t0={out1} t1={back1} from={[1420, 545]} to={[1700, 545]} />
        <OutBack t0={out2} t1={back2} from={[1420, 545]} to={[1700, 545]} />
        <G a={tBoth}>
          <Marble x={1660} y={415} c="R" r={32} />
          <Marble x={1740} y={415} c="R" r={32} />
        </G>
        <G a={tS}>
          <Slot x={1700} y={545} label="" r={46} q={f >= tQ} />
          <Slot x={1830} y={545} label="" r={46} q={f >= tQ} />
        </G>
      </Sv>
      <Choices x={60} y={720} size={46} start={(i) => (i < 3 ? W(scene, 5, `Choice ${'ABC'[i]}`) : W(scene, 6, `Choice ${'ABCDE'[i]}`))} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tK = W(scene, 1, 'Nobody');
  const tC = W(scene, 1, 'But two reds');
  const tW = W(scene, 2, 'We want');
  const tSame = W(scene, 2, 'same mystery');
  return (
    <Bg>
      <Sv>
        <Bag cx={430} cy={500} s={1.1} k={null} />
        <G a={tC}>
          <Marble x={950} y={500} c="R" r={58} glow={gl(f, tC, 60)} />
          <Marble x={1100} y={500} c="R" r={58} glow={gl(f, tC, 60)} />
        </G>
        <G a={tW}>
          <Arrow x1={1190} y1={500} x2={1320} y2={500} color={C.ink} />
          <Slot x={1400} y={500} label="" r={46} q />
          <Slot x={1540} y={500} label="" r={46} q />
        </G>
      </Sv>
      <Chip x={430} y={215} center start={tK} color={GREY}>bag 1? 2? 3? 4?</Chip>
      <Chip x={1025} y={330} center start={tC} color={C.violet}>R, R = clue</Chip>
      <Chip x={1400} y={330} center start={tW} color={C.ink}>R R → ? ?</Chip>
      <Chip x={1470} y={650} center start={tSame} color={C.violet}>same bag</Chip>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Qc x={60} y={110} w={1800} size={36} text={QTEXT([-1000, -1000, -1000])} />
    <Choices x={60} y={650} size={46} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-clue ----------
const GY = 520;
const S1Clue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCount = W(scene, 2, 'Every bag');
  const tG = [W(scene, 4, 'One times one'), W(scene, 5, 'Two times two'), W(scene, 6, 'Bag three'), W(scene, 6, 'Bag four')];
  const tKeep = W(scene, 3, 'keep only');
  const tRows = W(scene, 1, 'The first draw');
  const tCols = W(scene, 1, 'So does the second');
  const rp = ease(f, tRows, 28);
  const cp = ease(f, tCols, 28);
  const tBack = W(scene, 1, 'went back');
  const b = posAt(f, [[tBack, BAGX[0] + 190, 300], [tBack + 22, BAGX[0] - 40, 294]]);
  const dots = ease(f, tCount, 12);
  const dim = ease(f, tKeep, 16);
  const eqs = ['1\\times1=1', '2\\times2=4', '3\\times3=9', '4\\times4=16'];
  return (
    <Bg>
      <Sv>
        {BAGX.map((x, i) => (
          <Bag key={i} cx={x} cy={330} s={0.72} k={i + 1} tag={`${i + 1}`} />
        ))}
        <G a={tBack}>{f < tBack + 30 && <Marble x={b.x} y={b.y} c="R" r={26} o={1 - ease(f, tBack + 16, 8)} />}</G>
        {BAGX.map((x, i) => (
          <g key={i} opacity={i === 0 ? ease(f, tRows - 4, 8) : ease(f, tCount, 12)}>
            <Grid cx={x} y0={GY} k={i + 1} rp={i === 0 ? rp : 1} cp={i === 0 ? cp : 1} dots={i === 0 ? dots : dots} green={ease(f, tG[i], 16)} dim={dim} />
          </g>
        ))}
      </Sv>
      <Chip x={960} y={58} center start={at(scene, 0, 0.1)} end={tCount} color={C.ink}>count</Chip>
      <Chip x={960} y={58} center start={tCount + 20} end={tKeep} color={C.violet}>all equally likely</Chip>
      <Chip x={960} y={58} center start={tKeep} color={GREEN}>keep red, red</Chip>
      {BAGX.map((x, i) => (
        <div key={i}>
          <Eq x={x} y={700} center start={tCount + 14} end={i < 3 ? tG[i] : tG[3]} tex={'4\\times4=16'} size={52} />
          <Eq x={x} y={700} center start={tG[i]} tex={eqs[i]} size={52} color={GREEN} />
        </div>
      ))}
      <TRow x={500} y={780} start={W(scene, 7, 'One plus')} tex={'1+4+9+16='} post="30" postAt={W(scene, 7, 'thirty')} postColor={C.ink} size={60} />
      <Say x={1160} y={796} start={W(scene, 7, 'ways that fit')} size={46} color={C.ink}>ways that fit the clue</Say>
    </Bg>
  );
};

// ---------- sol1-pairs ----------
const S1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = [W(scene, 1, 'The first'), W(scene, 1, 'The second'), W(scene, 1, 'the third')];
  const tSix = W(scene, 1, 'six pairs');
  const lineBig = SEG.map((_, i) => ease(f, (i < 3 ? t1[0] + i * 10 : i < 5 ? t1[1] + (i - 3) * 10 : t1[2]), 10));
  const fadeBig = 1 - ease(f, W(scene, 2, 'How many'), 10);
  const tBl = W(scene, 2, 'How many');
  const tR = [W(scene, 3, 'In bag two'), W(scene, 3, 'In bag three'), W(scene, 3, 'In bag four')];
  const redOf = (k: number, t: number) => SEG.map(([a, b], i) => (a < k && b < k ? ease(f, t + i * 6, 8) : 0));
  return (
    <Bg>
      <Sv>
        <PB cx={960} cy={400} side={190} line={lineBig} o={ease(f, -10, 10) * fadeBig} />
        {BAGX.map((x, i) => (
          <PB key={i} cx={x} cy={430} side={170} k={i + 1} o={ease(f, tBl, 12)} red={i === 0 ? undefined : redOf(i + 1, tR[i - 1])} />
        ))}
      </Sv>
      <TRow x={780} y={170} start={t1[0] + 30} end={tBl} tex={'3+2+1='} post="6" postAt={tSix} postColor={C.ink} size={60} />
      <Say x={1250} y={184} start={tSix} end={tBl} size={46} color={C.ink}>pairs</Say>
      {BAGX.map((x, i) => <Say key={i} x={x} y={218} center start={tBl + 4 * i} size={46} color={C.violet} weight={900}>bag {i + 1}</Say>)}
      {['zero', 'one pair', 'make three', 'all six'].map((n, i) => (
        <Say key={i} x={BAGX[i]} y={600} center start={W(scene, i === 0 ? 2 : 3, n)} size={110} color={RED} weight={900}>{PAIRS[i]}</Say>
      ))}
      <Say x={960} y={760} center start={tBl} size={46} color={C.ink}>pairs with two red marbles</Say>
    </Bg>
  );
};

// ---------- sol1-answer ----------
const LXS = [120, 430, 565, 690, 810, 940];
const LYS = [230, 370, 510, 650];
const S1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSix = W(scene, 0, 'six pairs');
  const tEq = W(scene, 0, 'one hundred eighty');
  const tOps = [W(scene, 1, 'In bag one'), W(scene, 2, 'In bag two'), W(scene, 2, 'In bag three'), W(scene, 3, 'In bag four')];
  const tGd = [W(scene, 1, 'is zero'), W(scene, 2, 'four times one is four') + 14, W(scene, 2, 'twenty-seven'), W(scene, 3, 'ninety-six')];
  const tFin = W(scene, 4, 'one hundred twenty-seven over');
  const tw = ease(f, tSix, 20);
  const tEnd = at(scene, 4, 0);
  return (
    <Bg>
      <Ledger xs={LXS} ys={LYS} size={76} tG={tGd} tOps={tOps} vis={-10} />
      <Say x={LXS[1]} y={165} start={-10} size={34} color={GREEN} weight={800}>ways</Say>
      <Say x={760} y={165} start={-10} size={34} color={RED} weight={800}>red pairs</Say>
      <Say x={940} y={165} start={-10} size={34} color={C.ink} weight={800}>good stories</Say>
      <TRow x={1150} y={30} start={at(scene, 0, 0.05)} tex={'30\\times6='} post="180" postAt={tEq} postColor={C.ink} size={60} />
      <Sv>
        <G a={tSix} b={tEnd}>
          <circle cx={1330} cy={450} r={24} fill={GREEN} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} opacity={ease(f, tSix + i * 5, 8)}>
              <line x1={1330} y1={450} x2={1330 + 230 * tw} y2={450 + (i - 2.5) * 70 * tw} stroke={C.violet} strokeWidth={6} />
              <circle cx={1330 + 230 * tw} cy={450 + (i - 2.5) * 70 * tw} r={17} fill="#fff" stroke={C.violet} strokeWidth={6} />
            </g>
          ))}
        </G>
      </Sv>
      <Chip x={1440} y={130} center start={W(scene, 0, 'all equally')} end={tEnd} color={C.violet}>all equally likely</Chip>
      <TRow x={LXS[0]} y={770} start={W(scene, 3, 'Add up')} tex={'0+4+27+96='} post="127" postAt={W(scene, 3, 'one hundred twenty-seven good')} postColor={C.ink} size={60} />
      <Say x={900} y={786} start={W(scene, 3, 'one hundred twenty-seven good')} size={46} color={C.ink}>good stories</Say>
      <Badge x={1480} y={470} start={tFin} tex={'\\dfrac{127}{180}'} tag="D" w={620} fs={62} />
      <Chime at={endV(scene, 4)} />
    </Bg>
  );
};

// ---------- sol2-bets ----------
const BW = [30, 120, 270, 480];
const BY = [520, 600, 680, 760];
const WORK = ['\\dfrac14\\times\\dfrac14=\\dfrac{\\textcolor{#7b61ff}{1}}{16}', '\\dfrac24\\times\\dfrac24=\\dfrac{\\textcolor{#7b61ff}{4}}{16}', '\\dfrac34\\times\\dfrac34=\\dfrac{\\textcolor{#7b61ff}{9}}{16}', '\\dfrac44\\times\\dfrac44=\\dfrac{\\textcolor{#7b61ff}{16}}{16}'];
const S2Bets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tW = [W(scene, 1, 'In bag one'), W(scene, 2, 'Bag two'), W(scene, 2, 'Bag three'), W(scene, 2, 'bag four')];
  const tBar = W(scene, 3, 'one, four');
  const tFr = [W(scene, 4, 'now', 0), W(scene, 4, 'now', 6), W(scene, 4, 'now', 12), W(scene, 4, 'sixteen over thirty')];
  const FRS = ['1/30', '4/30', '9/30', '16/30'];
  return (
    <Bg>
      <Sv>
        <Bag cx={960} cy={95} s={0.36} k={null} o={ease(f, -10, 10)} />
        {BAGX.map((x, i) => <Bag key={i} cx={x} cy={235} s={0.5} k={i + 1} tag={`${i + 1}`} />)}
        {BY.map((y, i) => <Bar key={i} x={300} y={y} w={BW[i]} start={tBar + i * 16} />)}
      </Sv>
      {BAGX.map((x, i) => (
        <div key={i}>
          <Eq x={x} y={320} center start={tW[i]} tex={WORK[i]} size={48} />
        </div>
      ))}
      {BY.map((y, i) => (
        <div key={i}>
          <Say x={110} y={y - 4} start={tBar + i * 16} size={44} color={PURPLE} weight={800}>bag {i + 1}</Say>
          <Eq x={300 + BW[i] + 30} y={y - 8} start={tFr[i]} tex={FRS[i]} size={56} color={i === 3 ? PURPLE : C.ink} />
        </div>
      ))}
      <TRow x={940} y={540} start={W(scene, 3, 'They add up')} tex={'1+4+9+16='} post="30" postAt={W(scene, 3, 'thirty')} postColor={C.ink} size={60} />
      <Chip x={1060} y={690} start={W(scene, 4, 'favorite')} color={PURPLE}>favorite, not certain</Chip>
    </Bg>
  );
};

// ---------- sol2-average ----------
const X2 = [250, 470, 690, 910];
const S2Avg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tN = [W(scene, 0, 'zero'), W(scene, 0, 'one over six'), W(scene, 0, 'three over six'), W(scene, 0, 'and six over six')];
  const NEW = ['0', '\\dfrac{1}{6}', '\\dfrac{3}{6}', '\\dfrac{6}{6}'];
  const WT = ['\\dfrac{1}{30}', '\\dfrac{4}{30}', '\\dfrac{9}{30}', '\\dfrac{16}{30}'];
  const tP = [W(scene, 1, 'Bag one'), W(scene, 1, 'bag two'), W(scene, 2, 'Bag three'), W(scene, 2, 'Bag four')];
  const PROD = ['\\dfrac{1}{30}\\times0=0', '\\dfrac{4}{30}\\times\\dfrac{1}{6}=\\dfrac{4}{180}', '\\dfrac{9}{30}\\times\\dfrac{3}{6}=\\dfrac{27}{180}', '\\dfrac{16}{30}\\times\\dfrac{6}{6}=\\dfrac{96}{180}'];
  const tEnd = at(scene, 4, 0);
  const tSum = W(scene, 3, 'add them');
  const tAns = W(scene, 3, 'one hundred twenty-seven over');
  return (
    <Bg>
      <Sv>
        {X2.map((x, i) => <PB key={i} cx={x} cy={245} side={70} k={i + 1} />)}
      </Sv>
      {X2.map((x, i) => (
        <div key={i}>
          <Say x={x} y={125} center start={-10} size={44} color={C.violet} weight={900}>bag {i + 1}</Say>
          <Eq x={x} y={300} center start={-10} tex={WT[i]} size={48} color={PURPLE} />
          <Eq x={x} y={440} center start={tN[i]} tex={NEW[i]} size={48} color={RED} />
        </div>
      ))}
      <Say x={130} y={600} start={-10} end={tEnd} size={38} color={PURPLE}>purple: chance of the bag</Say>
      <Say x={130} y={660} start={tN[0] - 8} end={tEnd} size={38} color={RED}>red: chance of two new reds</Say>
      {PROD.map((p, i) => <Eq key={i} x={i % 2 ? 1500 : 1060} y={150 + Math.floor(i / 2) * 160} start={tP[i]} end={tEnd} tex={p} size={48} />)}
      <TRow x={1160} y={500} start={tSum} end={tEnd} tex={'\\dfrac{4+27+96}{180}='} post={'\\dfrac{127}{180}'} postAt={tAns} postColor={C.ink} size={56} />
      <Say x={1720} y={520} start={endV(scene, 3, -20)} end={tEnd} size={110} color={GREEN} weight={900}>✓</Say>
      <Chip x={960} y={590} center start={W(scene, 4, 'When would')} color={GREEN}>small numbers → count stories</Chip>
      <Chip x={960} y={700} center start={W(scene, 4, 'When there')} color={PURPLE}>too many stories → weigh the bags</Chip>
      <Chime at={endV(scene, 3)} />
    </Bg>
  );
};

// ---------- traps ----------
const FrameBox: React.FC<{ a: number; b?: number; letter: string; value: string }> = ({ a, b, letter, value }) => (
  <Fade a={a} b={b}>
    <div style={{ position: 'absolute', left: 140, top: 40, width: 1640, height: 720, borderRadius: 36, border: `8px solid ${ERR}`, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <ChoiceChip x={190} y={70} letter={letter} value={value} start={a < 0 ? -10 : a} />
    <Sv><XMark x={1700} y={120} r={42} /></Sv>
  </Fade>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number) => at(scene, i, 0);
  const tBars = W(scene, 0, 'equally likely');
  const tB = W(scene, 2, 'weighs');
  return (
    <Bg>
     <div style={{ position: 'absolute', inset: 0, transform: 'translateY(70px)' }}>
      {/* A */}
      <FrameBox a={-1} b={t(2)} letter="A" value="5/12" />
      <Fade a={-1} b={t(2)}>
        <Sv>{[0, 1, 2, 3].map((i) => <Bar key={i} x={400} y={230 + i * 85} w={300} start={tBars + i * 8} color={GREY} />)}</Sv>
        {[0, 1, 2, 3].map((i) => <Say key={i} x={210} y={226 + i * 85} start={tBars + i * 8} size={44} color={C.violet} weight={800}>bag {i + 1}</Say>)}
        <Chip x={900} y={300} start={W(scene, 0, 'treats')} color={C.violet}>R R = clue</Chip>
        <Strike x={890} y={338} w={290} start={W(scene, 1, 'thrown away')} />
        <TRow x={260} y={585} start={W(scene, 1, 'One plus')} tex={'\\dfrac{0+1+3+6}{4\\times6}=\\dfrac{10}{24}=\\dfrac{5}{12}'} size={60} />
      </Fade>
      {/* B */}
      <FrameBox a={t(2)} b={t(4)} letter="B" value="7/12" />
      <Fade a={t(2)} b={t(4)}>
        <Sv>{[0, 1, 2, 3].map((i) => <Bar key={i} x={400} y={230 + i * 85} w={60 * (i + 1)} start={tB + i * 10} />)}</Sv>
        {[0, 1, 2, 3].map((i) => <Say key={i} x={210} y={226 + i * 85} start={tB + i * 10} size={44} color={C.violet} weight={800}>bag {i + 1}</Say>)}
        <Chip x={640} y={80} start={W(scene, 2, 'only one')} color={ERR}>clue = only one R</Chip>
        <TRow x={820} y={240} start={W(scene, 3, 'Those weights')} tex={'1+2+3+4='} post="10" postAt={W(scene, 3, 'to ten')} postColor={C.ink} size={60} />
        <TRow x={820} y={380} start={W(scene, 3, 'The sum')} tex={'\\dfrac{1\\times0+2\\times1+3\\times3+4\\times6}{10\\times6}'} size={56} />
        <TRow x={820} y={560} start={W(scene, 3, 'which is')} tex={'\\dfrac{0+2+9+24}{60}=\\dfrac{35}{60}=\\dfrac{7}{12}'} size={56} />
      </Fade>
      {/* C */}
      <FrameBox a={t(4)} b={t(5)} letter="C" value="41/60" />
      <Fade a={t(4)} b={t(5)}>
        <Ledger xs={[240, 520, 640, 770, 890, 1010]} ys={[200, 310, 420, 530]} size={64} tG={[t(4) + 6, t(4) + 12, t(4) + 18, t(4) + 24]} tOps={[t(4) + 6, t(4) + 12, t(4) + 18, t(4) + 24]} vis={t(4)} />
        <Strike x={230} y={340} w={880} start={W(scene, 4, 'without bag two')} />
        <TRow x={1160} y={250} start={W(scene, 4, 'without bag two')} tex={'0+27+96=123'} size={56} />
        <TRow x={1160} y={400} start={W(scene, 4, 'one hundred twenty-three')} tex={'\\dfrac{123}{180}=\\dfrac{41}{60}'} size={56} />
        <Chip x={240} y={625} start={W(scene, 4, 'without bag two')} color={ERR}>bag 2 left out</Chip>
      </Fade>
      {/* E */}
      <FrameBox a={t(5)} letter="E" value="59/80" />
      <Fade a={t(5)}>
        <Sv>
          <Bag cx={420} cy={470} s={0.85} k={3} tag="3" />
          <G a={W(scene, 5, 'putting marbles')}>
            <Marble x={640} y={300} c="R" r={34} />
            <Arrow x1={620} y1={325} x2={500} y2={400} color={ERR} />
            <XMark x={690} y={400} r={46} />
          </G>
        </Sv>
        <Say x={260} y={640} start={W(scene, 5, 'putting marbles')} size={46} color={ERR}>a marble goes back in</Say>
        <TRow x={820} y={180} start={W(scene, 5, 'Choice E')} tex={'\\dfrac{1+16+81+256}{30\\times16}=\\dfrac{354}{480}=\\dfrac{59}{80}'} size={56} />
        <TRow x={820} y={380} start={W(scene, 6, 'Then bag')} tex={'\\dfrac34\\times\\dfrac34=\\dfrac{9}{16}'} size={52} />
        <TRow x={820} y={560} start={W(scene, 6, 'instead')} tex={'\\dfrac36=\\dfrac{8}{16}'} size={52} />
        <Chip x={1330} y={580} start={W(scene, 6, 'too big')} color={ERR}>too big</Chip>
      </Fade>
     </div>
    </Bg>
  );
};

// ---------- variant ----------
const VX = [300, 720, 1140];
const VTEXT = (m: number) => (
  <>
    Three bags hold 3 marbles each, with 1, 2 and 3 red. Pick a bag at random and draw one marble. It is red. Put it back. Then draw two marbles from the same bag <Mark on={m}>without replacement</Mark>. What is the probability that both are red?
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tPick = W(scene, 1, 'Pick a bag');
  const tBack = W(scene, 1, 'Put it back');
  const tOut = W(scene, 1, 'ONE marble');
  const tS = W(scene, 2, 'Then draw');
  const fadeBags = 1 - ease(f, tPick, 12);
  return (
    <Bg>
      <Qc x={60} y={110} w={1800} size={38} text={VTEXT(W(scene, 2, 'put nothing'))} />
      <Sv>
        {VX.map((x, i) => <Bag key={i} cx={x} cy={650} s={0.95} k={i + 1} n={3} tag={`${i + 1}`} o={ease(f, at(scene, 0, 0.2), 10) * fadeBags} glow={gl(f, W(scene, 0, ['one,', 'two,', 'three reds'][i]), 40)} />)}
        <Bag cx={720} cy={650} s={0.95} k={null} o={ease(f, tPick, 12)} />
        <OutBack t0={tOut} t1={tBack} from={[720, 650]} to={[1000, 650]} r={38} />
        <G a={tS}>
          <Slot x={1100} y={650} label="" r={46} q />
          <Slot x={1230} y={650} label="" r={46} q />
        </G>
      </Sv>
    </Bg>
  );
};

// ---------- try2 ----------
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Qc x={60} y={110} w={1800} size={38} text={VTEXT(-1000)} />
    <Sv>{VX.map((x, i) => <Bag key={i} cx={x} cy={650} s={0.95} k={i + 1} n={3} tag={`${i + 1}`} />)}</Sv>
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRing = W(scene, 0, 'each red');
  const tM = W(scene, 1, 'Three marbles');
  const t2 = at(scene, 2, 0);
  const tN = [W(scene, 2, 'Zero in'), W(scene, 2, 'one in bag two'), W(scene, 2, 'three in bag three')];
  const tE = [W(scene, 3, 'One times'), W(scene, 3, 'Two times'), W(scene, 3, 'Three times')];
  const tSum = W(scene, 3, 'Together');
  const EQ = ['1\\times0=0', '2\\times1=2', '3\\times3=9'];
  const PN = ['0', '1', '3'];
  const redOf = (k: number, t: number) => SEG3.map(([a, b], i) => (a < k && b < k ? ease(f, t + i * 6, 8) : 0));
  const tEnd = at(scene, 4, 0);
  return (
    <Bg>
      <Fade a={-1} b={tEnd}>
        <Sv>
          {VX.map((x, i) => <Bag key={i} cx={x} cy={320} s={0.7} k={i + 1} n={3} tag={`${i + 1}`} ring={f >= tRing + i * 12 ? GREEN : undefined} />)}
          <PT cx={330} cy={640} side={130} line={SEG3.map((_, i) => ease(f, tM + i * 10, 10))} o={1 - ease(f, t2, 10)} />
          {VX.map((x, i) => <PT key={i} cx={x} cy={640} side={130} k={i + 1} o={ease(f, tN[i] - 4, 10)} red={redOf(i + 1, tN[i])} />)}
        </Sv>
        <TRow x={540} y={440} start={W(scene, 0, 'One plus')} end={tSum} tex={'1+2+3='} post="6" postAt={W(scene, 0, 'six ways')} postColor={C.ink} size={60} />
        {PN.map((n, i) => <Say key={i} x={VX[i] + 120} y={600} center start={tN[i]} size={80} color={RED} weight={900}>{n}</Say>)}
        {EQ.map((e, i) => <Eq key={i} x={VX[i]} y={760} center start={tE[i]} tex={e} size={56} />)}
      </Fade>
      <TRow x={1400} y={230} start={W(scene, 1, 'Six times')} tex={'6\\times3='} post="18" postAt={W(scene, 1, 'eighteen')} postColor={C.ink} size={60} />
      <Say x={1400} y={310} start={W(scene, 1, 'eighteen')} size={40} color={C.ink}>stories</Say>
      <TRow x={1400} y={380} start={tSum} tex={'0+2+9='} post="11" postAt={W(scene, 3, 'eleven')} postColor={C.ink} size={60} />
      <Say x={1400} y={460} start={W(scene, 3, 'eleven')} size={40} color={C.ink}>good</Say>
      <Badge x={1560} y={680} start={W(scene, 4, 'eleven over')} tex={'\\dfrac{11}{18}'} w={440} fs={64} />
      <Chime at={endV(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'a clue');
  const BR = [24, 96, 216, 384];
  const a = ease(f, t0, 8);
  return (
    <Bg>
      <Sv>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={400} y={150 + i * 100} width={100 + (BR[i] - 100) * ease(f, t0 + 16 + i * 8, 20)} height={64} rx={18} fill={PURPLE} />
        ))}
        <G a={t0}>
          <Marble x={1480} y={290} c="R" r={50} s={a} />
          <Marble x={1620} y={290} c="R" r={50} s={a} />
        </G>
      </Sv>
      {[0, 1, 2, 3].map((i) => <Say key={i} x={190} y={150 + i * 100} start={-10} size={50} color={C.violet} weight={900}>bag {i + 1}</Say>)}
      <Say x={1550} y={380} center start={t0} size={44} color={RED}>R R</Say>
      <Card x={160} y={600} w={720} start={at(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center' }}>keep what fits the clue</Card>
      <Say x={960} y={580} center start={at(scene, 1, 0.5)} size={90} color={GREEN} weight={900}>→</Say>
      <Card x={1040} y={600} w={720} start={at(scene, 1, 0.5)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center' }}>count the ones you want</Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-clue': S1Clue,
  'sol1-pairs': S1Pairs,
  'sol1-answer': S1Answer,
  'sol2-bets': S2Bets,
  'sol2-average': S2Avg,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Use the</span>, <span key="b" style={{ color: ERR }}>Clue?</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <Bag cx={190} cy={350} s={1.1} k={null} />
      <Marble x={560} y={180} c="R" r={62} />
      <Marble x={560} y={330} c="R" r={62} />
      {[0, 1].map((i) => (
        <g key={i}>
          <circle cx={450 + i * 150} cy={520} r={56} fill="rgba(255,255,255,0.7)" stroke={C.muted} strokeWidth={7} strokeDasharray="14 10" />
          <text x={450 + i * 150} y={548} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.muted}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
