import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-numbers-in-one-circle';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const T = String.raw;
const INF = 1e9;
const BLUE = C.blue; // circle 2
const VIO = C.violet; // circle 3
const AMB = C.amber; // circle 5 (and 7 in the variant)
const COLS = [BLUE, VIO, AMB];
const GRN = C.primary; // regions being looked at
const OK = C.green; // numbers alone in one circle
const RED = C.red;
const INK = C.ink;
const GREY = '#8a91a0';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of the spoken phrase in line i (skip = which of its words; nth = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of single spoken words in order. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const pulse = (f: number, t0: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / dur)));

// ---------- Venn figure ----------
type Key = '100' | '010' | '001' | '110' | '101' | '011' | '111';
const R = 200;
const CIRC = [{ x: 420, y: 380 }, { x: 660, y: 380 }, { x: 540, y: 590 }];
const POS: Record<Key, [number, number]> = { '100': [350, 330], '010': [730, 330], '001': [540, 690], '110': [540, 300], '101': [420, 540], '011': [660, 540], '111': [540, 455] };
const NAME: [number, number][] = [[235, 215], [845, 215], [320, 715]];
const keyOf = (set: number[]) => [0, 1, 2].map((i) => (set.includes(i) ? '1' : '0')).join('') as Key;
const ALL: Key[] = ['100', '010', '001', '110', '101', '011', '111'];
const WHOLE = (c: number): Key[] => ALL.filter((k) => k[c] === '1');
type Layer = [Key, string, number];
type Lab = { t: string; o?: number; col?: string };
type LensKey = '110' | '101' | '011';
/** Whole-lens counts (middle included) sit in a tag OUTSIDE the circles, tied to the lens tip: in the region they'd claim to be "exactly two". */
const TAG: Record<LensKey, { tip: [number, number]; at: [number, number] }> = {
  '110': { tip: [540, 220], at: [540, 162] },
  '101': { tip: [342, 564], at: [284, 597] },
  '011': { tip: [738, 564], at: [796, 597] },
};

const Halo: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; o?: number }> = ({ x, y, t, size = 52, color = INK, o = 1 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

const Reg: React.FC<{ id: string; k: Key; color: string; o: number }> = ({ id, k, color, o }) => {
  let n: React.ReactNode = <rect x={150} y={130} width={780} height={700} fill={color} opacity={o} />;
  [0, 1, 2].forEach((i) => {
    n = k[i] === '1' ? <g clipPath={`url(#${id}c${i})`}>{n}</g> : <g mask={`url(#${id}m${i})`}>{n}</g>;
  });
  return <>{n}</>;
};

type VP = {
  id: string;
  names?: [string, string, string];
  box?: string;
  bl?: number; // box label size
  ns?: number; // circle name size
  ls?: number; // region label size
  draw?: number;
  layers?: Layer[];
  labels?: Partial<Record<Key, Lab>>;
  tags?: Partial<Record<LensKey, Lab>>;
  glow?: [number, number, number];
  nameGlow?: [number, number, number];
  children?: React.ReactNode;
};

const VennG: React.FC<VP> = ({ id, names = ['2', '3', '5'], box = '1 to 60', bl = 56, ns = 72, ls = 52, draw = 1, layers = [], labels = {}, tags = {}, glow = [0, 0, 0], nameGlow = [0, 0, 0], children }) => (
  <g>
    <defs>
      {CIRC.map((c, i) => (
        <clipPath id={`${id}c${i}`} key={i}>
          <circle cx={c.x} cy={c.y} r={R} />
        </clipPath>
      ))}
      {CIRC.map((c, i) => (
        <mask id={`${id}m${i}`} key={i} maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={900}>
          <rect x={0} y={0} width={1000} height={900} fill="#fff" />
          <circle cx={c.x} cy={c.y} r={R} fill="#000" />
        </mask>
      ))}
    </defs>
    <rect x={150} y={130} width={780} height={700} rx={26} fill={C.card} stroke={C.line} strokeWidth={5} opacity={Math.min(1, draw * 3)} />
    <Halo x={920 - (bl * 3.35) / 2} y={830 - bl * 0.48} t={box} size={bl} color={C.muted} o={Math.min(1, draw * 3)} />
    {CIRC.map((c, i) => (
      <circle key={i} cx={c.x} cy={c.y} r={R} fill={COLS[i]} fillOpacity={0.1 * Math.min(1, draw * 2)} stroke={COLS[i]} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${c.x} ${c.y})`} />
    ))}
    {layers.map(([k, col, o], i) => (o > 0.01 ? <Reg key={i} id={id} k={k} color={col} o={o} /> : null))}
    {CIRC.map((c, i) => (
      <circle key={`s${i}`} cx={c.x} cy={c.y} r={R} fill="none" stroke={COLS[i]} strokeWidth={6 + 10 * glow[i]} opacity={draw >= 1 ? 1 : 0} />
    ))}
    {names.map((n, i) => (
      <g key={i}>
        {nameGlow[i] > 0.02 && <circle cx={NAME[i][0]} cy={NAME[i][1]} r={ns * 0.62 + 10 * nameGlow[i]} fill={COLS[i]} fillOpacity={0.25 * nameGlow[i]} />}
        <Halo x={NAME[i][0]} y={NAME[i][1]} t={n} size={ns} color={COLS[i]} o={draw} />
      </g>
    ))}
    {ALL.map((k) => {
      const l = labels[k];
      return l ? <Halo key={k} x={POS[k][0]} y={POS[k][1]} t={l.t} size={ls} color={l.col ?? INK} o={l.o ?? 1} /> : null;
    })}
    {(Object.keys(TAG) as LensKey[]).map((k) => {
      const l = tags[k];
      const { tip, at: [x, y] } = TAG[k];
      return l && (l.o ?? 1) > 0 ? (
        <g key={k} opacity={l.o ?? 1}>
          <line x1={x} y1={y} x2={tip[0]} y2={tip[1]} stroke={INK} strokeWidth={4} />
          <circle cx={tip[0]} cy={tip[1]} r={8} fill={INK} />
          <rect x={x - 38} y={y - 25} width={76} height={50} rx={14} fill={C.card} stroke={INK} strokeWidth={4} />
          <Halo x={x} y={y + 2} t={l.t} size={48} />
        </g>
      ) : null;
    })}
    {children}
  </g>
);

const Venn: React.FC<VP & { x?: number; y?: number; k?: number }> = ({ x = 0, y = 0, k = 1, ...p }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <VennG {...p} />
    </g>
  </svg>
);
// small Venn under the question card
const VK = 0.62;
const VX = -20;
const VY = 296;
const Mini: React.FC<VP> = (p) => <Venn x={VX} y={VY} k={VK} ns={84} bl={78} ls={90} {...p} />;

/** circle c loses the lens with a, then the lens with b (the middle is shaded twice), then +2 heals one layer, then the shading goes. */
const subs = (f: number, c: number, a: number, b: number, tA: number, tB: number, tH: number, tOff: number): Layer[] => {
  const off = 1 - ease(f, tOff, 10);
  const oA = ease(f, tA, 10) * off;
  const oB = ease(f, tB, 10) * off;
  const heal = ease(f, tH, 12);
  return [[keyOf([c, a]), RED, 0.32 * oA], ['111', RED, 0.32 * oA], [keyOf([c, b]), RED, 0.32 * oB], ['111', RED, 0.32 * oB * (1 - heal)]];
};
const TAGS60: Partial<Record<LensKey, Lab>> = { '110': { t: '10' }, '101': { t: '6' }, '011': { t: '4' } };
const lens = (a: number, b: number, o: number, col = GRN): Layer[] => [[keyOf([a, b]), col, 0.35 * o], ['111', col, 0.35 * o]];

// ---------- html helpers ----------
const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

type Part = [string, number];
/** KaTeX parts on one baseline, each fading in when its number is said. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color, lineHeight: 1.25, ...fadeUp(f, start), opacity: ease(f, start, 14) * (1 - ease(f, end - 8, 8)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; fill?: boolean; size?: number; pulseAt?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, fill = false, size = 52, pulseAt, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pz = pulseAt === undefined ? 0 : pulse(f, pulseAt);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: fill ? color : C.card, border: `5px solid ${color}`, color: fill ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: pz > 0.05 ? `0 0 0 ${6 * pz}px ${color}55` : '0 6px 20px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1, pop(f, start)) * (1 + 0.06 * pz)})`, transformOrigin: 'left center', opacity: 1 - ease(f, end - 7, 7) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start = -100, size = 48, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(color && { border: `5px solid ${color}` }), ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const ANSWERS = ['2', '14', '16', '22', '28'];
const ChoiceCol: React.FC<{ pulseAt?: number[] }> = ({ pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 620, top: 372, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {ANSWERS.map((v, i) => {
        const on = pulseAt ? pulse(f, pulseAt[i]) : 0;
        return (
          <div key={v} style={{ width: 230, height: 72, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '0 22px', display: 'flex', alignItems: 'center', border: '5px solid transparent', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * on})`, transformOrigin: 'left center' }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 16 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 56, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const NEVER = 99999;
/** The question card (top). on = frames at which each Mark sweeps. */
const QCard: React.FC<{ on?: [number, number, number] }> = ({ on = [NEVER, NEVER, NEVER] }) => (
  <Card x={100} y={130} w={1720}>
    Each whole number from <Mark on={on[0]}>1 to 60</Mark> is placed in the Venn diagram, in the circle for each of <Mark on={on[1]}>2, 3 and 5</Mark> that divides it. How many numbers are inside <Mark on={on[2]}>exactly one circle</Mark>?
  </Card>
);

const aloneLayers = (o: number, only: Key[] = ['100', '010', '001']): Layer[] => only.map((k) => [k, OK, 0.45 * o]);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tJust = wf(scene, 0, 'just one of');
  const o = pulse(f, tJust, 40);
  return (
    <>
      <Venn id="in" draw={ease(f, 2, 36)} layers={aloneLayers(o)} />
      <TextRow x={1000} y={330} w={840} start={wf(scene, 0, 'which numbers')} size={72} weight={900} color={INK}>
        Which numbers are in <span style={{ color: OK }}>just one</span> circle?
      </TextRow>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const tOne = wf(s, 1, 'one to sixty');
  const names = [wf(s, 2, 'two'), wf(s, 2, 'three'), wf(s, 2, 'and five', 1)];
  const tEx = wf(s, 3, 'exactly one');
  const tiles = ['1', '2', '3', '…', '60'];
  return (
    <>
      <QCard on={[tOne, wf(s, 2, 'each of'), tEx]} />
      <ChoiceCol pulseAt={sq(s, 4, 'two fourteen sixteen two eight')} />
      <Mini id="qu" nameGlow={names.map((t) => pulse(f, t)) as [number, number, number]} layers={aloneLayers(ease(f, tEx, 14) * (0.6 + 0.4 * pulse(f, tEx, 30)))} labels={Object.fromEntries((['100', '010', '001'] as Key[]).map((k) => [k, { t: '?', o: ease(f, tEx + 8, 12), col: OK }]))} />
      <div style={{ position: 'absolute', left: 960, top: 500, display: 'flex', gap: 18 }}>
        {tiles.map((t, i) => (
          <div key={i} style={{ minWidth: 88, padding: '0 16px', height: 96, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, tOne + i * 7, 10), transform: `translateY(${(1 - ease(f, tOne + i * 7, 14)) * 30}px)` }}>
            {t}
          </div>
        ))}
      </div>
      <Chip x={960} y={660} start={tEx} color={OK} fill size={56}>
        just one circle
      </Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const ABS = (dx: number, dy: number) => [(dx - VX) / VK, (dy - VY) / VK] as const;
  const [sx, sy] = ABS(1010, 484);
  const items = [
    { n: '9', dest: POS['010'], tile: wf(s, 0, 'take nine', 1), fly: wf(s, 0, "that's just one"), tags: [[wf(s, 0, 'two and five', 0), false], [wf(s, 0, 'three divides'), true], [wf(s, 0, 'two and five', 2), false]] as [number, boolean][], badge: 'counts ✓', bcol: OK, bt: wf(s, 0, "that's just one", 0, 0, 14), col: OK },
    { n: '6', dest: POS['110'], tile: wf(s, 1, 'now six', 1), fly: wf(s, 1, 'six sits', 1), tags: [[wf(s, 1, 'two and three'), true], [wf(s, 1, 'two and three', 2), true], [wf(s, 1, 'both divide', 1), false]] as [number, boolean][], badge: 'overlap: no ✗', bcol: RED, bt: wf(s, 1, 'six sits', 1, 0, 14), col: GREY },
    { n: '7', dest: [860, 650] as [number, number], tile: wf(s, 2, 'and seven', 1), fly: wf(s, 2, 'stays outside'), tags: [[wf(s, 2, 'divides it'), false], [wf(s, 2, 'divides it', 1, 0, 8), false], [wf(s, 2, 'divides it', 1, 0, 16), false]] as [number, boolean][], badge: 'outside: no ✗', bcol: RED, bt: wf(s, 2, 'stays outside', 0, 0, 14), col: GREY },
  ];
  const ends = [at(s, 1, 0), at(s, 2, 0), NEVER];
  return (
    <>
      <QCard />
      <ChoiceCol />
      <Mini id="as">
        {items.map((it, i) => {
          const fly = ease(f, it.fly, 22);
          if (f < it.tile) return null;
          const cx = sx + (it.dest[0] - sx) * fly;
          const cy = sy + (it.dest[1] - sy) * fly;
          const rr = (46 - 14 * fly) / VK;
          return (
            <g key={i} opacity={fly > 0 ? 1 : 0}>
              <circle cx={cx} cy={cy} r={rr} fill={it.col} stroke="#fff" strokeWidth={4} />
              <text x={cx} y={cy + 3} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48 / VK} textAnchor="middle" dominantBaseline="central">
                {it.n}
              </text>
            </g>
          );
        })}
      </Mini>
      {items.map((it, i) => (
        <Fade key={i} from={it.tile} to={ends[i]}>
          <div style={{ position: 'absolute', left: 964, top: 438, width: 92, height: 92, borderRadius: '50%', background: C.card, border: `6px solid ${it.col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{it.n}</div>
          <div style={{ position: 'absolute', left: 1090, top: 452, display: 'flex', gap: 26, fontSize: 56, fontWeight: 800 }}>
            {it.tags.map(([t, ok], k) => (
              <span key={k} style={{ opacity: ease(f, t, 8) }}>
                ÷{[2, 3, 5][k]}
                <span style={{ color: ok ? OK : RED, marginLeft: 6 }}>{ok ? '✓' : '✗'}</span>
              </span>
            ))}
          </div>
          <Chip x={1090} y={574} start={it.bt} color={it.bcol} fill size={52}>
            {it.badge}
          </Chip>
        </Fade>
      ))}
    </>
  );
};

const Pause: React.FC<{ scene: Scene; v?: boolean }> = ({ scene, v }) => (
  <>
    {v ? (
      <Card x={100} y={130} w={1720}>
        Now use <b>1 to 84</b>, with circles for <b>2, 3 and 7</b>. How many numbers are inside exactly one circle?
      </Card>
    ) : (
      <>
        <QCard />
        <ChoiceCol />
      </>
    )}
    <Mini id={v ? 'p2' : 'p1'} names={v ? ['2', '3', '7'] : ['2', '3', '5']} box={v ? '1 to 84' : '1 to 60'} />
    <Countdown scene={scene} seconds={5} x={v ? 1250 : 1450} y={596} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} v />;

const Sol1Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const cg: [number, number, number] = [
    pulse(f, wf(s, 0, 'for two'), 40),
    pulse(f, wf(s, 1, 'for three'), 40),
    pulse(f, wf(s, 1, 'for five'), 40),
  ];
  const t6 = wf(s, 2, 'multiples of six');
  const end1 = t6 - 2;
  const t10 = wf(s, 3, 'two and five');
  const t15 = wf(s, 3, 'three and five');
  const t30 = wf(s, 4, 'multiples of thirty');
  const layers: Layer[] = [
    ...lens(0, 1, ease(f, t6 - 20, 14) * (1 - 0.55 * ease(f, t10 - 20, 14))),
    ...lens(0, 2, ease(f, t10 - 20, 14) * (1 - 0.55 * ease(f, t15 - 20, 14))),
    ...lens(1, 2, ease(f, t15 - 20, 14) * (1 - 0.55 * ease(f, t30 - 20, 14))),
    ['111', GRN, 0.4 * ease(f, t30, 14)],
  ];
  const tags: Partial<Record<LensKey, Lab>> = {
    '110': { t: '10', o: ease(f, wf(s, 2, 'are ten', 1), 10) },
    '101': { t: '6', o: ease(f, wf(s, 3, 'six numbers'), 10) },
    '011': { t: '4', o: ease(f, wf(s, 3, 'four numbers'), 10) },
  };
  const labels: Partial<Record<Key, Lab>> = {
    '111': { t: '2', o: ease(f, wf(s, 4, 'holds two', 1), 10), col: RED },
  };
  return (
    <>
      <Venn id="s1" glow={cg} layers={layers} labels={labels} tags={tags} />
      <Eq x={980} y={170} end={end1} parts={[[T`60 \div 2`, wf(s, 0, 'sixty divided')], [T`= 30`, wf(s, 0, 'is thirty', 1)]]} />
      <Eq x={980} y={260} end={end1} parts={[[T`60 \div 3`, wf(s, 1, 'for three', 1)], [T`= 20`, wf(s, 1, 'holds twenty', 1)]]} />
      <Eq x={980} y={350} end={end1} parts={[[T`60 \div 5`, wf(s, 1, 'for five', 1)], [T`= 12`, wf(s, 1, 'holds twelve', 1)]]} />
      <Eq x={980} y={170} parts={[[T`\text{multiples of }6`, t6], [T`\to 10`, wf(s, 2, 'are ten', 1)]]} />
      <Eq x={980} y={260} parts={[[T`\text{multiples of }10`, wf(s, 3, 'multiples of ten')], [T`\to 6`, wf(s, 3, 'six numbers')]]} />
      <Eq x={980} y={350} parts={[[T`\text{multiples of }15`, wf(s, 3, 'multiples of fifteen')], [T`\to 4`, wf(s, 3, 'four numbers')]]} />
      <Eq x={980} y={470} parts={[[T`\text{multiples of }30\text{:}`, t30], [T`30,\ 60`, wf(s, 4, 'thirty and sixty')], [T`\to 2`, wf(s, 4, 'holds two', 1)]]} lastColor={RED} />
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const t30 = wf(s, 1, 'start with thirty', 2); // the rows of the last scene stay up until here
  const tTen = wf(s, 1, 'the ten', 1);
  const tSix = wf(s, 1, 'the six', 1);
  const tH = wf(s, 2, 'add them back');
  const t16 = wf(s, 3, "that's sixteen", 1);
  const labels: Partial<Record<Key, Lab>> = {
    '111': { t: '2', col: RED },
    '100': { t: '16', o: ease(f, t16, 10), col: '#168a40' },
  };
  const layers: Layer[] = [...subs(f, 0, 1, 2, tTen, tSix, tH, t16 - 6), ['100', OK, 0.45 * (0.5 * pulse(f, wf(s, 0, 'for two'), 40) + ease(f, t16, 14))]];
  return (
    <>
      <Venn id="s2" glow={[pulse(f, wf(s, 0, 'for two'), 40), 0, 0]} layers={layers} labels={labels} tags={TAGS60} />
      {[T`\text{multiples of }6 \to 10`, T`\text{multiples of }10 \to 6`, T`\text{multiples of }15 \to 4`].map((t, i) => (
        <Eq key={i} x={980} y={170 + i * 90} end={t30 - 1} parts={[[t, -20]]} />
      ))}
      <Eq x={980} y={470} end={t30 - 1} lastColor={RED} parts={[[T`\text{multiples of }30\text{:}`, -20], [T`30,\ 60`, -20], [T`\to 2`, -20]]} />
      <Eq x={980} y={230} lastColor="#168a40" parts={[['30', t30], [T`-\,10`, tTen], [T`-\,6`, tSix], [T`+\,2`, tH], [T`= 16`, t16]]} />
      <TextRow x={980} y={380} w={860} start={wf(s, 2, 'the middle')} end={t16 - 10} size={50}>
        The middle was taken away <span style={{ color: RED }}>twice</span>
      </TextRow>
    </>
  );
};

const Sol1Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const t8 = wf(s, 0, "that's eight", 1);
  const t4 = wf(s, 1, "that's four", 1);
  const tAns = wf(s, 3, 'twenty eight');
  const layers: Layer[] = [
    ...subs(f, 1, 0, 2, wf(s, 0, 'minus ten'), wf(s, 0, 'minus four'), wf(s, 0, 'plus two'), t8 - 6),
    ...subs(f, 2, 0, 1, wf(s, 1, 'minus six'), wf(s, 1, 'minus four'), wf(s, 1, 'plus two'), t4 - 6),
    ['100', OK, 0.45],
    ['010', OK, 0.45 * ease(f, t8, 14)],
    ['001', OK, 0.45 * ease(f, t4, 14)],
  ];
  const labels: Partial<Record<Key, Lab>> = {
    '111': { t: '2', col: RED },
    '100': { t: '16', col: '#168a40' }, '010': { t: '8', o: ease(f, t8, 10), col: '#168a40' }, '001': { t: '4', o: ease(f, t4, 10), col: '#168a40' },
  };
  return (
    <>
      <Venn id="s3" layers={layers} labels={labels} tags={TAGS60} />
      <Eq x={980} y={170} lastColor="#168a40" parts={[['20', wf(s, 0, 'twenty minus')], [T`-\,10`, wf(s, 0, 'minus ten', 1)], [T`-\,4`, wf(s, 0, 'minus four', 1)], [T`+\,2`, wf(s, 0, 'plus two', 1)], [T`= 8`, t8]]} />
      <Eq x={980} y={260} lastColor="#168a40" parts={[['12', wf(s, 1, 'twelve minus')], [T`-\,6`, wf(s, 1, 'minus six', 1)], [T`-\,4`, wf(s, 1, 'minus four', 1)], [T`+\,2`, wf(s, 1, 'plus two', 1)], [T`= 4`, t4]]} />
      <Eq x={980} y={430} lastColor={OK} parts={[['16', wf(s, 2, 'sixteen')], [T`+\,8`, wf(s, 2, 'plus eight', 1)], [T`+\,4`, wf(s, 2, 'plus four', 1)], [T`= 28`, tAns]]} />
      <Confetti x={1400} y={620} start={tAns} seed={5} />
      <Answer x={1700} y={640} value="E" start={wf(s, 3, 'choice e', 1)} chime={CHIME} />
      <TextRow x={980} y={555} w={600} start={wf(s, 3, 'twenty eight')} size={52} color={OK}>
        28 numbers alone
      </TextRow>
    </>
  );
};

// ---------- Solution 2: a block of 30 ----------
const AL2 = [2, 4, 8, 14, 16, 22, 26, 28];
const AL3 = [3, 9, 21, 27];
const AL5 = [5, 25];
const tileXY = (n: number): [number, number] => {
  const b = n > 30 ? 1 : 0;
  const m = n - 1 - 30 * b;
  return [50 + b * 930 + (m % 10) * 90, 170 + Math.floor(m / 10) * 92];
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const col = (n: number) => { const m = ((n - 1) % 30) + 1; return AL2.includes(m) ? BLUE : AL3.includes(m) ? VIO : AL5.includes(m) ? AMB : null; };
  const t2 = sq(s, 2, 'two four eight fourteen sixteen two six eight', 'only two');
  const t2i = [0, 1, 2, 3, 4, 5, 6, 7];
  const t3 = sq(s, 3, 'three nine one seven', 'only three');
  const lit: Record<number, number> = {};
  AL2.forEach((n, i) => (lit[n] = t2[t2i[i]]));
  AL3.forEach((n, i) => (lit[n] = t3[i]));
  const t25 = sq(s, 3, 'five twenty five', 'only five');
  lit[5] = t25[0]; lit[25] = t25[2];
  const t31 = wf(s, 4, 'thirty one');
  const tB = (n: number) => { const m = n - 30; const order = [...AL2, ...AL3, ...AL5].indexOf(m); return t31 + 6 + order * 3; };
  const tShow = wf(s, 1, 'adding thirty');
  const tFrame = wf(s, 1, 'sort one');
  const slide = ease(f, wf(s, 1, 'and the pattern'), 26);
  const tL3 = at(s, 2, 0);
  const tiles = range(60).map((i) => i + 1);
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {tiles.map((n) => {
          const [x, y] = tileXY(n);
          const c = col(n);
          const at0 = n > 30 ? tB(n) : lit[n];
          const on = c && at0 !== undefined ? ease(f, at0, 8) : 0;
          const vis = n > 30 ? ease(f, tShow + (n - 31) * 0.6, 8) : ease(f, 4 + (n - 1) * 1.5, 8);
          return (
            <g key={n} opacity={vis}>
              <rect x={x} y={y} width={82} height={80} rx={12} fill={C.card} stroke={C.line} strokeWidth={4} />
              {c && <rect x={x} y={y} width={82} height={80} rx={12} fill={c} fillOpacity={0.3 * on} stroke={c} strokeWidth={7} strokeOpacity={on} />}
              <Halo x={x + 41} y={y + 42} t={`${n}`} size={48} />
            </g>
          );
        })}
        <rect x={50 + 930 * slide} y={170} width={892} height={264} rx={18} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, tFrame, 8) * (1 - ease(f, tL3 + 10, 10))} />
      </svg>
      <Eq x={60} y={480} end={tL3} parts={[[T`2 \times 3 \times 5 = 30`, wf(s, 0, 'two three and five')]]} />
      <TextRow x={60} y={580} start={tShow} end={tL3} size={52} color={INK}>
        +30: same circles, same pattern
      </TextRow>
      <Chip x={60} y={480} start={wf(s, 2, "that's eight", 1)} color={BLUE} fill pulseAt={wf(s, 2, "that's eight", 1)}>only 2: 8</Chip>
      <Chip x={420} y={480} start={wf(s, 3, "that's four", 1)} color={VIO} fill pulseAt={wf(s, 3, "that's four", 1)}>only 3: 4</Chip>
      <Chip x={780} y={480} start={wf(s, 3, "that's two", 1)} color={AMB} fill pulseAt={wf(s, 3, "that's two", 1)}>only 5: 2</Chip>
      <Eq x={60} y={610} parts={[['8', wf(s, 4, 'eight plus')], [T`+\,4`, wf(s, 4, 'plus four', 1)], [T`+\,2`, wf(s, 4, 'plus two', 1)], [T`= 14`, wf(s, 4, 'is fourteen', 1)]]} />
      <Eq x={60} y={720} lastColor={OK} parts={[['14', wf(s, 4, 'is fourteen', 1)], [T`+\,14`, wf(s, 4, 'has fourteen', 1)], [T`= 28`, wf(s, 4, 'twenty eight')]]} />
      <Chip x={620} y={665} start={wf(s, 5, 'pick this way')} color={GRN} fill size={56}>
        short block? list it
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; val: string; from: number; valAt: number; to?: number; h?: number; children: React.ReactNode }> = ({ letter, val, from, valAt, to = INF, h = 590, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>
      <div style={{ position: 'absolute', left: 980, top: 150, width: 860, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 1020, top: 172, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ fontSize: 80, fontWeight: 900, opacity: ease(f, valAt, 8) }}>{val}</div>
        <div style={{ fontSize: 72, fontWeight: 900, color: RED, opacity: ease(f, valAt + 6, 8) }}>✗</div>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number) => at(s, i, 0);
  const tMid = wf(s, 0, 'the middle', 1);
  const t16 = wf(s, 1, 'sixteen');
  const tOth = wf(s, 1, 'other two circles');
  const tD = wf(s, 4, 'middle back', 1);
  const tB = wf(s, 2, 'exactly two circles');
  const f1 = f < L(1) - 4;
  const f2 = f >= L(1) - 4 && f < L(2) - 4;
  const t1to30 = wf(s, 3, 'sorted one to thirty', 1);
  const tEndB = L(4) + 18; // "forgotten" stays up 2 s, D's 22 comes after
  const f3 = f >= tEndB;
  const f4 = f >= L(2) - 4 && f < t1to30;
  const f5 = f >= t1to30 && f < tEndB;
  const layers: Layer[] = [
    ['111', RED, f1 ? 0.5 * ease(f, tMid, 12) : 0],
    ['100', RED, f2 ? 0.45 * ease(f, t16, 12) : 0],
    ['010', GRN, f2 ? 0.4 * ease(f, tOth, 12) : 0],
    ['001', GRN, f2 ? 0.4 * ease(f, tOth, 12) : 0],
    ['111', RED, f3 ? 0.5 * ease(f, tD, 12) : 0],
    ['110', RED, f4 ? 0.4 * ease(f, tB, 12) : 0],
    ['101', RED, f4 ? 0.4 * ease(f, tB, 12) : 0],
    ['011', RED, f4 ? 0.4 * ease(f, tB, 12) : 0],
    ...aloneLayers(f5 ? ease(f, t1to30, 12) : 0),
  ];
  const labels: Partial<Record<Key, Lab>> = {};
  if (f1) labels['111'] = { t: '2', o: ease(f, tMid, 10), col: RED };
  if (f2) {
    labels['100'] = { t: '16', o: ease(f, t16, 10), col: RED };
    labels['010'] = { t: '?', o: ease(f, tOth + 6, 10) };
    labels['001'] = { t: '?', o: ease(f, tOth + 6, 10) };
  }
  if (f4) {
    labels['110'] = { t: '8', o: ease(f, tB, 10) };
    labels['101'] = { t: '4', o: ease(f, tB, 10) };
    labels['011'] = { t: '2', o: ease(f, tB, 10) };
  }
  if (f5) {
    const o = ease(f, t1to30, 12);
    labels['100'] = { t: '8', o };
    labels['010'] = { t: '4', o };
    labels['001'] = { t: '2', o };
  }
  const cancelRow = (y: number, tex: string, t: number) => <Eq x={1030} y={y} parts={[[tex, t]]} />;
  return (
    <>
      <Venn id="tr" box={f5 ? '1 to 30' : '1 to 60'} layers={layers} labels={labels} />
      <TrapHead h={290} letter="A" val="2" from={0} valAt={wf(s, 0, 'a two', 1)} to={L(1) - 4}>
        <TextRow x={1020} y={310} w={800} start={wf(s, 0, 'all three circles', 0, 0, -8)} size={52}>
          the middle: in <span style={{ color: RED }}>all three</span> circles
        </TextRow>
      </TrapHead>
      <TrapHead h={460} letter="C" val="16" from={L(1) - 4} valAt={t16} to={L(2) - 4}>
        <TextRow x={1020} y={310} w={800} start={wf(s, 1, 'for two')} size={52}>
          alone in circle 2 only
        </TextRow>
        <TextRow x={1020} y={440} w={800} start={tOth} size={52} color={OK}>
          circles 3 and 5 have numbers alone too
        </TextRow>
      </TrapHead>
      <TrapHead h={380} letter="B" val="14" from={L(2) - 4} valAt={wf(s, 2, 'b fourteen', 1)} to={tEndB}>
        <Eq x={1030} y={310} end={t1to30 - 1} parts={[[T`8+4+2=14`, tB]]} />
        <TextRow x={1020} y={410} w={800} start={tB} end={t1to30 - 1} size={50}>
          exactly <span style={{ color: RED }}>two</span> circles, not one
        </TextRow>
        <TextRow x={1020} y={310} w={800} start={t1to30} size={52} color={INK}>
          1 to 30: 14
        </TextRow>
        <TextRow x={1020} y={430} w={800} start={wf(s, 3, 'forgot')} size={52} color={RED}>
          31 to 60: forgotten ✗
        </TextRow>
      </TrapHead>
      <TrapHead h={600} letter="D" val="22" from={tEndB} valAt={wf(s, 4, 'twenty two')}>
        {cancelRow(300, T`30-10-6\ \cancel{+\,2}=14`, wf(s, 4, 'fourteen plus'))}
        {cancelRow(390, T`20-10-4\ \cancel{+\,2}=6`, wf(s, 4, 'plus six', 1))}
        {cancelRow(480, T`12-6-4\ \cancel{+\,2}=2`, wf(s, 4, 'plus two'))}
        <Eq x={1030} y={600} parts={[[T`14+6+2=22`, wf(s, 4, 'plus two', 0)]]} color={RED} />
      </TrapHead>
    </>
  );
};

// ---------- variant ----------
const VN: [string, string, string] = ['2', '3', '7'];
const Variant: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Card x={100} y={130} w={1720}>
        Now use <Mark on={wf(s, 0, 'one to eighty four')}>1 to 84</Mark>, with circles for <Mark on={wf(s, 0, 'for two')}>2, 3 and 7</Mark>. How many numbers are inside <Mark on={wf(s, 0, 'exactly one')}>exactly one circle</Mark>?
      </Card>
      <Mini id="va" names={VN} box="1 to 84" />
      <Chip x={700} y={520} start={wf(s, 0, 'your turn')} color={VIO} fill size={72}>
        Your turn!
      </Chip>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const L = (i: number) => at(s, i, 0);
  const t24 = wf(s, 3, "that's twenty four", 1);
  const t12 = wf(s, 4, 'is twelve', 1);
  const t4 = wf(s, 4, 'is four', 1);
  const tAns = wf(s, 6, 'forty');
  const t42 = wf(s, 3, 'forty two minus');
  const tp = [wf(s, 1, 'multiples of six'), wf(s, 1, 'of fourteen'), wf(s, 1, 'of twenty one')];
  const lay: Layer[] = [
    ...lens(0, 1, ease(f, tp[0] - 14, 12) * (f < L(2) ? 1 : 0.0)),
    ...lens(0, 2, ease(f, tp[1] - 14, 12) * (f < L(2) ? 1 : 0.0)),
    ...lens(1, 2, ease(f, tp[2] - 14, 12) * (f < L(2) ? 1 : 0.0)),
    ['111', GRN, 0.45 * ease(f, wf(s, 2, 'multiples of forty two'), 12) * (f < L(3) ? 1 : 0)],
    ...subs(f, 0, 1, 2, wf(s, 3, 'minus fourteen', 1), wf(s, 3, 'minus six', 1), wf(s, 3, 'plus two', 1), t24 - 6),
    ...subs(f, 1, 0, 2, wf(s, 4, 'minus fourteen', 1), wf(s, 4, 'minus four', 1), wf(s, 4, 'plus two', 1), t12 - 6),
    ...subs(f, 2, 0, 1, wf(s, 4, 'minus six', 1), wf(s, 4, 'minus four', 1, 1), wf(s, 4, 'plus two', 1, 1), t4 - 6),
    ['100', OK, 0.45 * ease(f, t24, 14)],
    ['010', OK, 0.45 * ease(f, t12, 14)],
    ['001', OK, 0.45 * ease(f, t4, 14)],
  ];
  const tags: Partial<Record<LensKey, Lab>> = {
    '110': { t: '14', o: ease(f, wf(s, 1, 'hold fourteen', 1), 10) },
    '101': { t: '6', o: ease(f, wf(s, 1, 'six and four'), 10) },
    '011': { t: '4', o: ease(f, wf(s, 1, 'four numbers'), 10) },
  };
  const labels: Partial<Record<Key, Lab>> = {
    '111': { t: '2', o: ease(f, wf(s, 2, "that's two", 1), 10), col: RED },
    '100': { t: '24', o: ease(f, t24, 10), col: '#168a40' },
    '010': { t: '12', o: ease(f, t12, 10), col: '#168a40' },
    '001': { t: '4', o: ease(f, t4, 10), col: '#168a40' },
  };
  const rows1: [string, string][] = [[T`84 \div 2`, T`= 42`], [T`84 \div 3`, T`= 28`], [T`84 \div 7`, T`= 12`]];
  const t1 = [wf(s, 0, 'forty two'), wf(s, 0, 'twenty eight'), wf(s, 0, 'twelve')];
  const rows2: [string, string, number, number][] = [[T`\text{multiples of }6`, T`\to 14`, tp[0], wf(s, 1, 'hold fourteen', 1)], [T`\text{multiples of }14`, T`\to 6`, tp[1], wf(s, 1, 'six and four')], [T`\text{multiples of }21`, T`\to 4`, tp[2], wf(s, 1, 'four numbers')]];
  return (
    <>
      <Venn id="vb" names={VN} box="1 to 84" layers={lay} labels={labels} tags={tags} />
      {rows1.map(([a, b], i) => (
        <Eq key={i} x={980} y={170 + i * 90} end={tp[0] - 1} parts={[[a, s.lines[0].from + 6 + i * 6], [b, t1[i]]]} />
      ))}
      {rows2.map(([a, b, ta, tb], i) => (
        <Eq key={i} x={980} y={170 + i * 90} end={t42 - 1} parts={[[a, ta], [b, tb]]} />
      ))}
      <Eq x={980} y={470} end={t42 - 1} lastColor={RED} parts={[[T`\text{multiples of }42\text{:}`, wf(s, 2, 'multiples of forty two')], [T`42,\ 84`, wf(s, 2, 'forty two and eighty four')], [T`\to 2`, wf(s, 2, "that's two", 1)]]} />
      <Eq x={980} y={170} lastColor="#168a40" parts={[['42', t42], [T`-\,14`, wf(s, 3, 'minus fourteen', 1)], [T`-\,6`, wf(s, 3, 'minus six', 1)], [T`+\,2`, wf(s, 3, 'plus two', 1)], [T`= 24`, t24]]} />
      <Eq x={980} y={260} lastColor="#168a40" parts={[['28', wf(s, 4, 'twenty eight minus')], [T`-\,14`, wf(s, 4, 'minus fourteen', 1)], [T`-\,4`, wf(s, 4, 'minus four', 1)], [T`+\,2`, wf(s, 4, 'plus two', 1)], [T`= 12`, t12]]} />
      <Eq x={980} y={350} lastColor="#168a40" parts={[['12', wf(s, 4, 'twelve minus', 0, 0)], [T`-\,6`, wf(s, 4, 'minus six', 1)], [T`-\,4`, wf(s, 4, 'minus four', 1, 1)], [T`+\,2`, wf(s, 4, 'plus two', 1, 1)], [T`= 4`, t4]]} />
      <Eq x={980} y={470} lastColor={OK} parts={[['24', wf(s, 5, 'twenty four')], [T`+\,12`, wf(s, 5, 'plus twelve', 1)], [T`+\,4`, wf(s, 5, 'plus four', 1)], [T`= 40`, tAns]]} />
      <Confetti x={1400} y={620} start={tAns} seed={9} />
      <Answer x={1600} y={700} value="40" start={tAns + 8} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = scene;
  const tTake = wf(s, 0, 'take away');
  const tBack = wf(s, 0, 'add the middle', 2);
  const tAlone = wf(s, 1, 'three parts');
  const layers: Layer[] = [
    ...subs(f, 0, 1, 2, tTake, tTake + 24, tBack, at(s, 1, 0)),
    ['100', OK, 0.45 * ease(f, wf(s, 0, 'one circle alone'), 14)],
    ['010', OK, 0.45 * ease(f, tAlone - 10, 14)],
    ['001', OK, 0.45 * ease(f, tAlone - 10, 14)],
  ];
  return (
    <>
      <Venn id="rc" layers={layers} glow={[0, 0, 0]} />
      <Eq x={980} y={190} parts={[[T`\text{one circle}`, wf(s, 0, 'one circle')]]} />
      <Eq x={980} y={290} parts={[[T`-\ \text{both overlaps}`, tTake]]} color={RED} />
      <Eq x={980} y={390} parts={[[T`+\ \text{the middle, once}`, tBack]]} color="#168a40" />
      <Chip x={980} y={540} start={tAlone} color={OK} fill size={56}>
        add the three parts
      </Chip>
      <SignOff start={at(s, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fill': Sol1Fill,
  'sol1-two': Sol1Two,
  'sol1-rest': Sol1Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty Venn diagram, tiles 9, 6 and 7 still outside it. No counts, no shading, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just', 'One', <span key="r" style={{ color: RED }}>Ring</span>]}>
    <svg viewBox="130 110 1010 740" style={{ width: '100%', height: '100%' }}>
      <VennG id="th" ns={90} bl={64} />
      {['9', '6', '7'].map((n, i) => (
        <g key={n}>
          <circle cx={1040} cy={250 + i * 190} r={62} fill={C.card} stroke={[OK, GREY, GREY][i]} strokeWidth={8} />
          <Halo x={1040} y={254 + i * 190} t={n} size={80} />
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
