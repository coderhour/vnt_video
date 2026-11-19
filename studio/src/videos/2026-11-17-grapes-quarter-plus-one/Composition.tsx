import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AbsoluteFill } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-grapes-quarter-plus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // real grapes
const GRN = C.primary; // kid's quarter
const ORG = '#f59e0b'; // bird's grape
const GHOST = '#c9c2f0';
const ERR = C.red;
const OK = C.green;
const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const v = (s: string | number) => tc(VIO, s);
const g = (s: string | number) => tc(GRN, s);
const o = (s: string | number) => tc(ORG, s);

// ---------- show/hide window, cards, tags ----------
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const op = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (op < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: op }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 46, children }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: op, transform: `translateY(${(1 - op) * 14}px)` }}>
      {children}
    </div>
  );
};
const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: op, transform: `translate(${center ? '-50%' : '0'}, ${(1 - op) * 16}px)` }}>{children}</div>;
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const MarkIcon: React.FC<{ ok: boolean; size?: number; x: number; y: number; start: number }> = ({ ok, size = 56, x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------- SVG pieces (stage coordinates) ----------
const Grape: React.FC<{ x: number; y: number; r?: number; fill?: string; stroke?: string; dash?: boolean; op?: number }> = ({ x, y, r = 20, fill = VIO, stroke, dash, op = 1 }) => (
  <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke ?? (dash ? VIO : 'rgba(0,0,0,0.12)')} strokeWidth={stroke || dash ? 4 : 2} strokeDasharray={dash ? '7 6' : undefined} opacity={op * (dash ? 0.75 : 1)} />
);
const Cluster: React.FC<{ x: number; y: number; r?: number; fill?: string; stroke?: string; op?: number }> = ({ x, y, r = 20, fill = VIO, stroke, op = 1 }) => (
  <g opacity={op}>
    <path d={`M${x} ${y - r * 2.1} q${r * 0.9} -${r * 0.8} ${r * 1.5} -${r * 0.2}`} stroke={GRN} strokeWidth={5} fill="none" strokeLinecap="round" />
    <Grape x={x - r * 0.95} y={y - r * 0.4} r={r} fill={fill} stroke={stroke} />
    <Grape x={x + r * 0.95} y={y - r * 0.4} r={r} fill={fill} stroke={stroke} />
    <Grape x={x} y={y + r * 1.0} r={r} fill={fill} stroke={stroke} />
  </g>
);
const Bird: React.FC<{ x: number; y: number; s?: number; badge?: string; badgeOp?: number }> = ({ x, y, s = 1, badge, badgeOp = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={62} ry={44} fill={C.blue} />
    <circle cx={52} cy={-22} r={32} fill={C.blue} />
    <path d="M80 -26 L112 -14 L80 -6 Z" fill={ORG} />
    <circle cx={60} cy={-30} r={7} fill="#fff" />
    <circle cx={62} cy={-30} r={3.5} fill={C.ink} />
    <path d="M-62 4 Q-104 -16 -118 20 Q-84 22 -62 28 Z" fill="#2a63c9" />
    <ellipse cx={-6} cy={14} rx={30} ry={20} fill="#2a63c9" />
    <path d="M-14 52 v22 M14 52 v22" stroke={ORG} strokeWidth={7} strokeLinecap="round" />
    {badge && (
      <g opacity={badgeOp}>
        <circle cx={-6} cy={-70} r={38} fill={ORG} />
        <text x={-6} y={-54} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">{badge}</text>
      </g>
    )}
  </g>
);
const Sack: React.FC<{ x: number; y: number; k?: number; stroke?: string }> = ({ x, y, k = 1, stroke = VIO }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-70 -125 Q-195 -20 -172 92 Q-150 152 0 152 Q150 152 172 92 Q195 -20 70 -125 Z" fill="#fff" stroke={stroke} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-84} y={-150} width={168} height={38} rx={19} fill={stroke} />
    <path d="M-60 -150 q-26 -30 -48 -8 M60 -150 q26 -30 48 -8" stroke={stroke} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
const Seat: React.FC<{ x: number; y: number; n: number; state: 'idle' | 'on' | 'done'; r?: number }> = ({ x, y, n, state, r = 48 }) => (
  <g>
    <circle cx={x} cy={y - 42} r={r * 0.5} fill={state === 'on' ? GRN : state === 'done' ? 'rgba(12,194,129,0.28)' : '#e3e6ee'} />
    <path d={`M${x - r} ${y + r * 0.7} Q${x - r} ${y - 8} ${x} ${y - 8} Q${x + r} ${y - 8} ${x + r} ${y + r * 0.7} Z`} fill={state === 'on' ? GRN : state === 'done' ? 'rgba(12,194,129,0.28)' : '#e3e6ee'} />
    <text x={x} y={y + r * 0.58} textAnchor="middle" fontSize={50} fontWeight={900} fill={state === 'on' ? '#fff' : C.ink}>{n}</text>
  </g>
);

// ---------- Figure A: the bag, the kids, the bird ----------
const SX = 375; // sack centre x
const SY = 330;
const PX = (i: number) => 130 + i * 130; // pile / seat x
const PY = 600;
const KY = 780; // seat y

type Piles = { labels: (string | null)[]; o: number; take: number; kid: number; bird: number; extra?: number };
type FigP = {
  badge: string | null;
  badgeColor?: string;
  badgeSize?: number;
  ghosts?: { n: number; p: number; glow?: number };
  piles?: Piles;
  active?: number; // seat lit
  done?: number; // kids done
  kids?: number;
  birdBadge?: string;
  birdGrape?: number; // 0..1 single grape arcing from the sack to the bird
  bad?: boolean; // red x on the sack
  seats?: boolean;
};
const Fig: React.FC<FigP> = ({ badge, badgeColor = VIO, badgeSize = 112, ghosts, piles, active = -1, done = 0, kids = 4, birdBadge, birdGrape = 0, bad, seats = true }) => {
  const gx = (i: number, n: number) => {
    const per = Math.min(n, 4);
    const row = Math.floor(i / 4);
    const col = i % 4;
    const rowN = Math.min(per, n - row * 4);
    return [SX - ((rowN - 1) * 60) / 2 + col * 60, SY + (n > 4 ? 62 + row * 56 : 100)] as const;
  };
  const bp = (p: number, x0: number, y0: number, x1: number, y1: number) => [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p - 130 * Math.sin(Math.PI * p)] as const;
  return (
    <Stage>
      <Sack x={SX} y={SY} stroke={bad ? ERR : VIO} />
      {badge !== null && (
        <text x={SX} y={ghosts ? SY + 4 : SY + 38} textAnchor="middle" fontSize={ghosts ? 84 : badgeSize} fontWeight={900} fill={badgeColor}>{badge}</text>
      )}
      {ghosts && range(ghosts.n).map((i) => {
        const [tx, ty] = gx(i, ghosts.n);
        const p = Math.min(1, Math.max(0, ghosts.p * ghosts.n - i * 0.75));
        const [px, py] = [tx - 260 * (1 - p), ty - 300 * (1 - p)];
        const glow = ghosts.glow ?? 0;
        return (
          <g key={i} opacity={Math.min(1, p * 2)}>
            {glow > 0 && <circle cx={px} cy={py} r={34} fill={VIO} opacity={0.18 * glow} />}
            <Grape x={px} y={py} r={22} fill={GHOST} dash />
          </g>
        );
      })}
      <Bird x={690} y={200} s={0.8} badge={birdBadge} />
      {birdGrape > 0 && birdGrape < 1 && (() => {
        const [x, y] = bp(birdGrape, SX + 80, SY - 120, 690, 190);
        return <Grape x={x} y={y} r={20} fill={VIO} stroke={ORG} />;
      })()}
      {seats && range(kids).map((i) => <Seat key={i} x={PX(i)} y={KY} n={i + 1} state={i === active ? 'on' : i < done ? 'done' : 'idle'} />)}
      {piles && piles.o > 0.01 && range(4).map((i) => {
        const take = i === 0 ? piles.take : 0;
        const x = PX(i) + (PX(piles.kid) - PX(i)) * take;
        const y = PY + (KY - 60 - PY) * take;
        const op = piles.o * (i === 0 ? 1 - Math.max(0, (take - 0.85) / 0.15) : 1) * (i === 0 ? 1 : 1);
        return (
          <g key={i} opacity={op}>
            <Cluster x={x} y={y} r={19} fill={i === 0 && take > 0 ? GRN : VIO} />
            {piles.labels[i] && take < 0.3 && <text x={PX(i)} y={PY + 82} textAnchor="middle" fontSize={52} fontWeight={900} fill={GRN}>{piles.labels[i]}</text>}
          </g>
        );
      })}
      {piles && piles.extra && piles.o > 0.01 && (
        <g opacity={piles.o}>
          {range(piles.extra).map((i) => <Grape key={i} x={PX(4) + 6 + (i % 2) * 40 - 20 + 20} y={PY - 14 + Math.floor(i / 2) * 44 + (i % 2) * 14} r={19} fill={VIO} stroke={ERR} />)}
        </g>
      )}
      {piles && piles.bird > 0 && piles.bird < 1 && (() => {
        const [x, y] = bp(piles.bird, SX + 80, SY - 120, 690, 190);
        return <Grape x={x} y={y} r={20} fill={VIO} stroke={ORG} />;
      })()}
    </Stage>
  );
};
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- turn animation ----------
type Turn = { a: number; b: number; c: number; before: number; q: number; after: number; kid: number };
/** State of the bag for a list of turns: split shown from a, quarter flies to the kid + grape to the bird from b, badge updates, all done by c. */
const turnFig = (f: number, turns: Turn[], initial: number | string, extra?: Partial<FigP>): FigP => {
  let badge: string = String(initial);
  let piles: Piles | undefined;
  let done = 0;
  let active = -1;
  for (const t of turns) {
    if (f < t.a) break;
    const d = t.c - t.a;
    const labels = [String(t.q), String(t.q), String(t.q), String(t.q)];
    const takeP = ease(f, t.b, Math.max(10, d * 0.25));
    const birdP = ease(f, t.b + d * 0.2, Math.max(10, d * 0.25));
    const updated = f >= t.b + d * 0.5;
    badge = updated ? String(t.after) : String(t.before);
    const op = ease(f, t.a, 8) * (1 - ease(f, t.c - 10, 10));
    piles = { labels, o: op, take: takeP, kid: t.kid, bird: birdP };
    active = t.kid;
    if (f >= t.c) { done = t.kid + 1; active = -1; piles = undefined; }
    else done = t.kid;
  }
  return { badge, piles, active, done, ...extra };
};

// ---------- equation rows ----------
const TurnRow: React.FC<{ x?: number; y: number; start: number; a: number; q: number; b?: number; r: number | string; ok?: number; size?: number }> = ({ x = 840, y, start, a, q, b = 1, r, ok, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={`${v(a)} - ${g(q)} - ${o(b)} = ${v(r)}`} size={size} />
      {ok !== undefined && <div style={{ opacity: ease(f, ok, 8) }}><svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 60, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- choice chips ----------
const VALS = ['60', '192', '252', '256', '1020'];
type ChipState = 'idle' | 'ptr' | 'bad' | 'good' | 'grey';
const ChipBar: React.FC<{ x: number; y: number; starts: number[]; states?: ChipState[]; lit?: number[]; size?: number }> = ({ x, y, starts, states = [], lit = [], size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {VALS.map((val, i) => {
        const s = states[i] ?? 'idle';
        const l = lit[i] !== undefined ? ease(f, lit[i], 8) : 0;
        const border = s === 'bad' ? ERR : s === 'good' ? OK : s === 'ptr' ? VIO : l > 0 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10), opacity: ease(f, starts[i], 10) * (s === 'grey' ? 0.4 : 1), background: s === 'good' ? OK : C.card, color: s === 'good' ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${border}`, whiteSpace: 'nowrap' }}>
            <span style={{ color: s === 'good' ? '#fff' : C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {val}
            {s === 'bad' && (
              <svg width={44} height={44} viewBox="0 0 54 54" style={{ position: 'absolute', right: -14, top: -20 }}>
                <circle cx={27} cy={27} r={27} fill={ERR} />
                <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
              </svg>
            )}
            {s === 'ptr' && <div style={{ position: 'absolute', left: '50%', top: -44, transform: 'translateX(-50%)', color: VIO, fontSize: 40 }}>▼</div>}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (marks: number[]) => (
  <>
    <Mark on={marks[0]}>Four kids share a bag of grapes, one at a time.</Mark> On each turn, a kid takes <Mark on={marks[1]}>exactly 1/4 of the grapes in the bag</Mark> and then{' '}
    <Mark on={marks[2]}>gives 1 more grape from the bag to a bird</Mark>. <Mark on={marks[3]}>No grape is ever cut</Mark>, and the bag is <Mark on={marks[4]}>not empty at the end</Mark>. What is the{' '}
    <Mark on={marks[5]}>smallest number of grapes</Mark> the bag could have held at the start?
  </>
);
const QPLAIN = 'Four kids share a bag of grapes, one at a time. On each turn, a kid takes exactly 1/4 of the grapes in the bag and then gives 1 more grape from the bag to a bird. No grape is ever cut, and the bag is not empty at the end. What is the smallest number of grapes the bag could have held at the start?';
const NOW = [-9999, -9999, -9999, -9999, -9999, -9999];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const p = ease(f, L * 0.62, Math.round(L * 0.25));
  return (
    <Bg>
      <Fig badge="?" badgeColor={C.muted} birdGrape={p} seats />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [at(scene, 1, 0.45), at(scene, 2, 0.3), at(scene, 3, 0.2), at(scene, 4, 0.05), at(scene, 4, 0.55), at(scene, 5, 0.3)];
  const lit = [0.3, 0.45, 0.58, 0.72, 0.85].map((t) => at(scene, 6, t));
  void f;
  return (
    <Bg>
      <Fig badge="?" badgeColor={C.muted} />
      <Card x={820} y={140} w={1040} start={at(scene, 0, 0.5)} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.34, padding: '22px 34px' }}>{QTEXT(marks)}</Card>
      <ChipBar x={820} y={640} starts={[at(scene, 6, 0), at(scene, 6, 0), at(scene, 6, 0), at(scene, 6, 0), at(scene, 6, 0)]} lit={lit} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 0, 0.45);
  const tick = [0.2, 0.45, 0.65, 0.85].map((t) => at(scene, 1, t));
  const nTick = tick.filter((t) => f >= t).length;
  const active = f >= tick[0] && nTick < 4 ? nTick - 1 : nTick === 4 ? 3 : -1;
  return (
    <Bg>
      <Fig badge="?" badgeColor={C.muted} piles={{ labels: [null, null, null, null], o: ease(f, s1, 12), take: 0, kid: 0, bird: 0 }} active={active} done={Math.max(0, nTick - 1)} />
      <Tag x={900} y={300} start={s1 + 4} size={54}>4 equal piles, every turn</Tag>
      <Card x={830} y={520} w={1000} start={at(scene, 1, 0.05)} color={GRN} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: 1.25 }}>
        Smallest start that survives all 4 turns
      </Card>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1040} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.34, padding: '22px 34px' }}>{QPLAIN}</Card>
    <ChipBar x={120} y={640} starts={[4, 4, 4, 4, 4]} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-60 ----------
const Sol1_60: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turns: Turn[] = [
    { a: at(scene, 1, 0.35), b: at(scene, 2, 0.05), c: at(scene, 3, 0), before: 60, q: 15, after: 44, kid: 0 },
    { a: at(scene, 3, 0.1), b: at(scene, 3, 0.4), c: at(scene, 4, 0), before: 44, q: 11, after: 32, kid: 1 },
    { a: at(scene, 4, 0.1), b: at(scene, 4, 0.4), c: at(scene, 5, 0), before: 32, q: 8, after: 23, kid: 2 },
  ];
  const fail = at(scene, 5, 0.3);
  const base = turnFig(f, turns, f < at(scene, 1, 0.2) ? '?' : 60);
  const failed = f >= fail;
  const fig: FigP = failed
    ? { badge: '23', piles: { labels: [null, null, null, null], o: ease(f, fail, 10), take: 0, kid: 0, bird: 0, extra: 3 }, active: 3, done: 3, bad: f >= at(scene, 5, 0.6) }
    : base;
  const chips: ChipState[] = [f >= at(scene, 5, 0.75) ? 'bad' : 'ptr', 'idle', 'idle', 'idle', 'idle'];
  return (
    <Bg>
      <Fig {...fig} birdGrape={0} />
      <ChipBar x={820} y={170} starts={[0, 1, 2, 3, 4].map((i) => at(scene, 0, 0.35 + 0.1 * i))} states={chips} />
      <TexAt x={840} y={290} start={at(scene, 1, 0.5)} end={at(scene, 2, 0.1)} tex={`${v(60)} \\div 4 = ${g(15)}`} />
      <TurnRow y={290} start={at(scene, 2, 0.35)} a={60} q={15} r={44} />
      <TurnRow y={385} start={at(scene, 3, 0.3)} a={44} q={11} r={32} />
      <TurnRow y={480} start={at(scene, 4, 0.3)} a={32} q={8} r={23} />
      <TexAt x={840} y={585} start={fail} tex={`${v(23)} \\div 4`} />
      <Tag x={1190} y={597} start={at(scene, 5, 0.45)} color={ERR} size={46}>not whole</Tag>
    </Bg>
  );
};

// ---------- sol1-192 ----------
const Sol1_192: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0.3);
  const fail = at(scene, 1, 0.6);
  const turn: Turn = { a: at(scene, 0, 0.25), b: at(scene, 1, 0.05), c: t1 + 20, before: 192, q: 48, after: 143, kid: 0 };
  const base = turnFig(f, [turn], 192);
  const failed = f >= fail;
  const fig: FigP = failed
    ? { badge: '143', piles: { labels: [null, null, null, null], o: ease(f, fail, 10), take: 0, kid: 0, bird: 0, extra: 3 }, active: 1, done: 1, bad: true }
    : base;
  return (
    <Bg>
      <Fig {...fig} birdGrape={0} />
      <ChipBar x={820} y={170} starts={[-99, -99, -99, -99, -99]} states={['idle', f >= fail + 14 ? 'bad' : 'ptr', 'idle', 'idle', 'idle']} />
      <TexAt x={840} y={290} start={at(scene, 0, 0.5)} end={at(scene, 1, 0.1)} tex={`${v(192)} \\div 4 = ${g(48)}`} />
      <TurnRow y={290} start={at(scene, 1, 0.12)} a={192} q={48} r={143} />
      <Tag x={840} y={420} start={fail + 6} color={ERR} size={46}>stuck on turn 2</Tag>
    </Bg>
  );
};

// ---------- sol1-252 ----------
const Sol1_252: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => ({ a: at(scene, i, 0.08), b: at(scene, i, 0.45), c: at(scene, i + 1, 0) });
  const turns: Turn[] = [
    { ...L(0), before: 252, q: 63, after: 188, kid: 0 },
    { ...L(1), before: 188, q: 47, after: 140, kid: 1 },
    { ...L(2), before: 140, q: 35, after: 104, kid: 2 },
    { ...L(3), before: 104, q: 26, after: 77, kid: 3 },
  ];
  const fig = turnFig(f, turns, 252, { done: f >= at(scene, 4, 0) ? 4 : undefined });
  const win = at(scene, 4, 0.55);
  const note = at(scene, 5, 0);
  const rows = [[252, 63, 188], [188, 47, 140], [140, 35, 104], [104, 26, 77]];
  return (
    <Bg>
      <Fig {...fig} birdGrape={0} badgeColor={f >= at(scene, 4, 0.6) ? OK : VIO} />
      <ChipBar x={820} y={170} starts={[-99, -99, -99, -99, -99]} states={['bad', 'bad', f >= win ? 'good' : 'ptr', note > 0 && f >= note ? 'grey' : 'idle', f >= note ? 'grey' : 'idle']} />
      <Vis b={note}>
        {rows.map(([a, q, r], i) => (
          <TurnRow key={i} y={290 + i * 85} start={at(scene, i, 0.4)} a={a} q={q} r={r} ok={at(scene, i, 0.75)} />
        ))}
        <Say x={840} y={650} start={at(scene, 4, 0.1)} color={OK} size={52}>not empty ✓</Say>
        <Confetti x={1700} y={730} start={at(scene, 4, 0.88)} seed={7} />
        <Answer x={1700} y={730} value="252" start={at(scene, 4, 0.88)} chime={CHIME} />
      </Vis>
      <Card x={850} y={330} w={960} start={note + 8} color={VIO} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        Can we prove nothing smaller works? <span style={{ color: VIO, fontSize: 90, verticalAlign: 'middle' }}>?</span>
      </Card>
    </Bg>
  );
};

// ---------- sol2-ghosts ----------
const Pt1: React.FC<{ start: number; circ: number; label?: number }> = ({ start, circ, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, circ, 12);
  return (
    <div style={{ position: 'absolute', left: 840, top: 175, display: 'flex', alignItems: 'center', gap: 18, ...fadeUp(f, start) }}>
      <Tex tex={'\\dfrac{\\text{bag}}{4}'} size={72} />
      <div style={{ border: `${6 * p}px solid ${ORG}`, borderRadius: 999, padding: '0 22px', display: 'flex' }}><Tex tex={`${o('+\\,1')}`} size={72} /></div>
      {label !== undefined && <div style={{ fontSize: 46, fontWeight: 800, color: ORG, opacity: ease(f, label, 10) }}>gets in the way</div>}
    </div>
  );
};
const Sol2Ghosts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gp = ease(f, at(scene, 1, 0.2), 40);
  const glow = f >= at(scene, 3, 0) ? 0.5 + 0.5 * Math.sin((f - at(scene, 3, 0)) / 6) : 0;
  const L3 = at(scene, 2, 0.1);
  const L3b = at(scene, 2, 0.4);
  const L4 = at(scene, 2, 0.78);
  return (
    <Bg>
      <Fig badge="bag" ghosts={{ n: 4, p: gp, glow }} seats={false} />
      <Pt1 start={at(scene, 0, 0.1)} circ={at(scene, 0, 0.55)} label={at(scene, 0, 0.6)} />
      <div style={{ position: 'absolute', left: 840, top: 405, opacity: ease(f, at(scene, 1, 0.55), 12), border: `5px dashed ${C.ink}`, borderRadius: 24, padding: '4px 26px' }}>
        <Tex tex={'\\text{bag} + 4'} size={64} />
      </div>
      <TexAt x={1260} y={365} start={L3} tex={'\\dfrac{4}{4} = 1'} size={64} />
      <div style={{ position: 'absolute', left: 840, top: 550, display: 'flex', alignItems: 'flex-start', gap: 20, ...fadeUp(f, L3b) }}>
        <div style={{ border: `5px dashed ${C.ink}`, borderRadius: 24, padding: '4px 22px', display: 'flex' }}><Tex tex={'\\dfrac{\\text{bag} + 4}{4}'} size={64} /></div>
        <div style={{ paddingTop: 30 }}><Tex tex="=" size={64} /></div>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={g('\\dfrac{\\text{bag}}{4}')} size={64} />
          <div style={{ fontSize: 40, fontWeight: 800, color: GRN, opacity: ease(f, L4, 10) }}>for the kid</div>
        </div>
        <div style={{ paddingTop: 30 }}><Tex tex={o('+')} size={64} /></div>
        <div style={{ textAlign: 'center', paddingTop: 22 }}>
          <Tex tex={o('1')} size={64} />
          <div style={{ fontSize: 40, fontWeight: 800, color: ORG, opacity: ease(f, L4, 10) }}>for the bird</div>
        </div>
      </div>
      <Tag x={130} y={590} start={at(scene, 2, 0.9)} end={at(scene, 3, 0)} color={GRN} size={46}>exactly what leaves!</Tag>
      <Tag x={840} y={775} start={at(scene, 3, 0.3)} size={46}>ghosts stay in the bag</Tag>
    </Bg>
  );
};

// ---------- sol2-fours ----------
const Chip: React.FC<{ x: number; y: number; start: number; dashed?: boolean; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, dashed, color = C.ink, size = 56, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, border: `${dashed ? 5 : 0}px ${dashed ? 'dashed' : 'solid'} ${C.ink}`, background: C.card, borderRadius: 22, padding: '8px 22px', fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', boxShadow: dashed ? 'none' : '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
    </div>
  );
};
const Sol2Fours: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number) => at(scene, i, 0);
  const tk = [0.12, 0.24, 0.36, 0.48].map((t) => at(scene, 4, t));
  return (
    <Bg>
      <Fig badge="bag" ghosts={{ n: 4, p: 1, glow: 0.4 }} seats={false} />
      <Vis b={W(1) + 4}>
        <Say x={840} y={250} start={at(scene, 0, 0.06)} size={52}>real grapes</Say>
        <div style={{ position: 'absolute', left: 1120, top: 238, opacity: ease(f, at(scene, 0, 0.18), 10) }}><Tex tex={v('\\Longleftrightarrow')} size={56} /></div>
        <Say x={1250} y={250} start={at(scene, 0, 0.25)} size={52}>real + 4 ghosts</Say>
        <Say x={840} y={335} start={at(scene, 0, 0.4)} size={46} color={C.muted}>both split into 4 equal piles</Say>
        <Say x={840} y={420} start={at(scene, 0, 0.78)} size={48} color={ORG}>ghosts add 1 grape to each pile</Say>
      </Vis>
      <Vis a={W(1) + 6} b={W(2)}>
        <Stage>
          {range(4).map((i) => (
            <g key={i} opacity={ease(f, at(scene, 1, 0.1 + 0.08 * i), 10)}>
              <Cluster x={930 + i * 210} y={470} r={20} fill={GHOST} stroke={VIO} />
              {i === 0 && <path d="M930 540 v40 m-14 -14 l14 18 l14 -18" stroke={ORG} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          ))}
        </Stage>
        <Say x={930} y={600} center start={at(scene, 1, 0.3)} size={46} color={ORG}>1 leaves</Say>
        <Say x={1350} y={600} center start={at(scene, 1, 0.35)} size={46} color={VIO}>3 stay</Say>
        <Card x={830} y={680} w={1030} start={at(scene, 1, 0.5)} style={{ fontSize: 46, fontWeight: 700, textAlign: 'center', lineHeight: 1.25, padding: '14px 24px', textWrap: 'balance' }}>
          3 piles make a multiple of 4 only when 1 pile is
        </Card>
      </Vis>
      <Vis a={W(2)} b={W(3)}>
        <div style={{ position: 'absolute', left: 840, top: 260, display: 'flex', alignItems: 'center', gap: 20 }}>
          {range(4).map((i) => {
            const p = pop(f - at(scene, 2, 0.5 + 0.12 * i), 0);
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                {i > 0 && <div style={{ opacity: p, fontSize: 70, fontWeight: 800 }}>×</div>}
                <div style={{ transform: `scale(${Math.max(0, p)})`, background: C.card, borderRadius: 22, padding: '4px 30px', fontSize: 100, fontWeight: 900, color: VIO, boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>4</div>
              </div>
            );
          })}
        </div>
        <Say x={840} y={430} start={at(scene, 2, 0.3)} size={50} color={C.muted}>one 4 for each split</Say>
      </Vis>
      <Vis a={W(3)} b={W(4)}>
        <TexAt x={840} y={250} start={W(3) + 8} tex={`4 \\times 4 \\times 4 \\times 4 = ${tc(C.ink, 256)}`} size={72} />
        <TexAt x={840} y={400} start={at(scene, 3, 0.55)} tex={`256 - 4 = ${tc(OK, 252)}`} size={72} />
      </Vis>
      <Vis a={W(4)}>
        <Chip x={830} y={260} start={at(scene, 4, 0.02)} dashed size={50}>256</Chip>
        {tk.map((t, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 1030 + i * 140, top: 222, fontSize: 44, fontWeight: 800, color: VIO, opacity: ease(f, t, 8) }}>×¾</div>
            <div style={{ position: 'absolute', left: 1030 + i * 140, top: 276, fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, t, 8) }}>→</div>
          </div>
        ))}
        <Chip x={1600} y={260} start={at(scene, 4, 0.52)} dashed size={50}>81</Chip>
        <TexAt x={840} y={420} start={at(scene, 4, 0.66)} tex={`81 - 4 = ${tc(OK, 77)}`} size={72} />
        <MarkIcon ok x={1320} y={428} start={at(scene, 4, 0.9)} />
        <Tag x={840} y={600} start={at(scene, 5, 0.1)} color={GRN} size={46}>no choices? huge numbers? use ghosts</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, start, letter, val, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: C.card, border: `6px solid ${ERR}`, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 12) }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: ERR }}>
        <span style={{ color: C.muted, fontSize: 40, marginRight: 10 }}>{letter}</span>
        {val}
      </div>
      {children}
    </div>
  );
};
const Line: React.FC<{ start: number; children: React.ReactNode; top: number; right?: React.ReactNode }> = ({ start, children, top, right }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 28, top, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}{right}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0.1) => at(scene, i, t);
  const lab = (c: string, t: string) => <span style={{ fontSize: 44, fontWeight: 800, color: c }}>{t}</span>;
  const X = <svg width={44} height={44} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={ERR} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>;
  const OKI = <svg width={44} height={44} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <Bg>
      <TrapCard x={50} y={140} start={S(0, 0)} letter="A" val="60">
        <Line top={86} start={S(0, 0.2)} right={X}><Tex tex={'60 \\to \\cdots \\to 23'} size={50} /></Line>
        <Line top={170} start={S(1, 0.3)}><Tex tex={'4 \\times 4 \\times 4 = 64'} size={50} />{lab(C.muted, '3 kids')}</Line>
        <Line top={240} start={S(1, 0.6)}><Tex tex={'64 - 4 = 60'} size={50} /></Line>
      </TrapCard>
      <TrapCard x={990} y={140} start={S(2, 0)} letter="B" val="192">
        <Line top={96} start={S(2, 0.25)} right={OKI}><Tex tex={'192 \\div 4 = 48'} size={50} /></Line>
        <Line top={170} start={S(2, 0.5)}><Tex tex={'192 - 48 - 1 = 143'} size={50} /></Line>
        <Line top={240} start={S(2, 0.78)} right={X}><Tex tex={'143 \\div 4'} size={50} /></Line>
      </TrapCard>
      <TrapCard x={50} y={500} start={S(3, 0)} letter="D" val="256">
        <Line top={100} start={S(3, 0.3)}>{lab(ERR, 'forgot the bird, or forgot the ghosts')}</Line>
        <Line top={170} start={S(4, 0.3)}><Tex tex={'256 - 64 - 1 = 191'} size={50} /></Line>
        <Line top={240} start={S(4, 0.65)} right={X}><Tex tex={'191 \\div 4'} size={50} /></Line>
      </TrapCard>
      <TrapCard x={990} y={500} start={S(5, 0)} letter="E" val="1020">
        <Line top={100} start={S(5, 0.2)} right={OKI}>{lab(C.ink, 'works, but not the smallest')}</Line>
        <Line top={170} start={S(5, 0.5)}><Tex tex={'4 \\times 4 \\times 4 \\times 4 \\times 4 = 1024'} size={46} /></Line>
        <Line top={240} start={S(5, 0.78)}><Tex tex={'1024 - 4 = 1020'} size={50} />{lab(C.muted, '1 split too many')}</Line>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const VarCards: React.FC<{ x: number; w: number; t0: number; t1: number; t2: number; grape?: number; seats?: boolean; y2?: number }> = ({ x, w, t0, t1, t2, grape = 0, seats = true, y2 = 560 }) => (
  <>
    <Card x={x} y={150} w={w} start={t0} style={{ textAlign: 'center', fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
      <span style={{ color: GRN }}>3 kids</span> · each takes one quarter · then <span style={{ color: ORG }}>2 grapes</span> to the bird
    </Card>
    <Card x={x} y={y2} w={w} start={t2} style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
      No grape cut · bag not empty at the end · smallest start?
    </Card>
    {seats && (
      <Stage>
        {range(3).map((i) => <Seat key={i} x={x + w / 2 - 330 + i * 150} y={440} n={i + 1} state="idle" />)}
        <Bird x={x + w / 2 + 330} y={410} s={0.75} badge="2"  />
        {grape > 0 && grape < 1 && [0, 1].map((i) => {
          const p = Math.min(1, Math.max(0, grape * 1.4 - i * 0.4));
          if (p <= 0 || p >= 1) return null;
          const sx = x + w / 2 - 20 + i * 40;
          return <Grape key={i} x={sx + (x + w / 2 + 330 - sx) * p} y={440 + (400 - 440) * p - 90 * Math.sin(Math.PI * p)} r={20} fill={VIO} stroke={ORG} />;
        })}
      </Stage>
    )}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <VarCards x={260} w={1400} t0={at(scene, 0, 0.1)} t1={0} t2={at(scene, 1, 0.1)} grape={ease(f, at(scene, 0, 0.55), 40)} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCards x={100} w={1050} t0={0} t1={0} t2={0} seats={false} y2={360} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gp = ease(f, at(scene, 1, 0.35), 40);
  const turns: Turn[] = [
    { a: at(scene, 4, 0.05), b: at(scene, 4, 0.2), c: at(scene, 4, 0.42), before: 56, q: 14, after: 40, kid: 0 },
    { a: at(scene, 4, 0.45), b: at(scene, 4, 0.55), c: at(scene, 4, 0.72), before: 40, q: 10, after: 28, kid: 1 },
    { a: at(scene, 4, 0.72), b: at(scene, 4, 0.8), c: at(scene, 4, 0.98), before: 28, q: 7, after: 19, kid: 2 },
  ];
  const early = f < at(scene, 4, 0.1);
  const fig: FigP = early ? { badge: f < at(scene, 1, 0.3) ? '?' : f >= at(scene, 3, 0.7) ? '56' : 'bag', badgeColor: f < at(scene, 1, 0.3) ? C.muted : VIO, ghosts: f >= at(scene, 1, 0.3) ? { n: 8, p: gp } : undefined } : turnFig(f, turns, 56);
  const pop4 = (i: number) => pop(f - at(scene, 2, 0.45 + 0.12 * i), 0);
  const ans = at(scene, 3, 0.85);
  const rowsAt = at(scene, 4, 0);
  return (
    <Bg>
      <Fig {...fig} kids={3} birdBadge="2" birdGrape={0} badgeColor={f >= at(scene, 3, 0.7) && early ? OK : fig.badgeColor} />
      <Vis b={rowsAt}>
        <div style={{ position: 'absolute', left: 840, top: 215, display: 'flex', alignItems: 'center', gap: 18, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          <Tex tex={'\\dfrac{\\text{bag}}{4}'} size={68} />
          <div style={{ border: `${6 * ease(f, at(scene, 0, 0.5), 12)}px solid ${ORG}`, borderRadius: 999, padding: '0 22px', display: 'flex' }}><Tex tex={o('+\\,2')} size={68} /></div>
          <div style={{ fontSize: 48, fontWeight: 800, color: VIO, opacity: ease(f, at(scene, 0, 0.7), 10) }}>? ghosts</div>
        </div>
        <TexAt x={840} y={440} start={at(scene, 1, 0.1)} tex={`\\dfrac{8}{4} = 2`} size={68} />
        <div style={{ position: 'absolute', left: 840, top: 630, display: 'flex', alignItems: 'center', gap: 16 }}>
          {range(3).map((i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {i > 0 && <div style={{ opacity: Math.max(0, pop4(i)), fontSize: 60, fontWeight: 800 }}>×</div>}
              <div style={{ transform: `scale(${Math.max(0, pop4(i))})`, background: C.card, borderRadius: 18, padding: '2px 24px', fontSize: 80, fontWeight: 900, color: VIO, boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>4</div>
            </div>
          ))}
          <div style={{ opacity: ease(f, at(scene, 2, 0.8), 10) }}><Tex tex={'= 64'} size={72} /></div>
        </div>
        <TexAt x={840} y={750} start={at(scene, 3, 0.15)} tex={`64 - 8 = ${tc(OK, 56)}`} size={72} />
        <Confetti x={1700} y={540} start={ans} seed={11} />
        <Answer x={1700} y={540} value="56" start={ans} chime={CHIME} />
      </Vis>
      <TurnRow y={250} start={at(scene, 4, 0.12)} a={56} q={14} b={2} r={40} ok={at(scene, 4, 0.38)} />
      <TexAt x={840} y={345} start={at(scene, 4, 0.5)} tex={`${v(40)} \\to ${v(28)} \\to ${v(19)}`} size={60} />
      <MarkIcon ok x={1330} y={352} start={at(scene, 4, 0.86)} />
      <Say x={840} y={450} start={at(scene, 4, 0.88)} color={OK} size={52}>not empty ✓</Say>
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => (
  <Card x={130} y={y} w={1660} start={start} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.25, padding: '26px 40px' }}>{children}</Card>
);
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={150} start={at(scene, 0, 0.1)}>
      A <span style={{ color: GRN }}>quarter</span> + <span style={{ color: ORG }}>extra</span> → add <span style={{ color: VIO }}>ghosts</span> → just a quarter
    </RecapRow>
    <RecapRow y={330} start={at(scene, 1, 0.1)}>
      <span style={{ color: VIO }}>ghosts</span> = 4 × <span style={{ color: ORG }}>extra</span>
      <div style={{ display: 'flex', gap: 80, marginTop: 10, fontSize: 48, color: C.ink }}>
        <span>extra <span style={{ color: ORG }}>1</span> → <span style={{ color: VIO }}>4</span> ghosts</span>
        <span>extra <span style={{ color: ORG }}>2</span> → <span style={{ color: VIO }}>8</span> ghosts</span>
      </div>
    </RecapRow>
    <RecapRow y={560} start={at(scene, 2, 0.1)}>
      One 4 per split, multiply, take the ghosts out
      <div style={{ marginTop: 6 }}><Tex tex={`4 \\times 4 \\times 4 \\times 4 = 256 \\to ${tc(OK, 252)}`} size={56} /></div>
    </RecapRow>
    <SignOff start={at(scene, 3, 0.1)} text="Share fairly!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-60': Sol1_60,
  'sol1-192': Sol1_192,
  'sol1-252': Sol1_252,
  'sol2-ghosts': Sol2Ghosts,
  'sol2-fours': Sol2Fours,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', 'grapes?']}>
    <svg viewBox="0 0 680 620" style={{ width: '100%', height: '100%' }}>
      <Sack x={290} y={190} k={0.95} />
      <text x={290} y={262} textAnchor="middle" fontSize={190} fontWeight={900} fill={VIO}>?</text>
      <Bird x={570} y={110} s={0.7} />
      <Grape x={500} y={50} r={20} fill={VIO} stroke={ORG} />
      {range(4).map((i) => <Cluster key={i} x={90 + i * 150} y={440} r={26} />)}
      {range(4).map((i) => <Seat key={i} x={90 + i * 150} y={560} n={i + 1} state={i === 0 ? 'on' : 'idle'} r={44} />)}
    </svg>
  </ThumbFrame>
);
