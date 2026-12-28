import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { CHIME, Card, ChoiceChip, Chime, Eq, EqRev, MarkIcon, SLUG, Say, TICK, Tag } from './parts';
import WORDS from './words.json';

export { SLUG };

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const GREY = '#b3b9c7';
const PX = 1000;
const N = 14;
const GC = ['#f59f0a', '#3c83f6', '#ec4899'];
const SPC = ['#f59f0a', '#3c83f6', '#ec4899', '#14b8a6', '#8b5cf6', '#64748b', '#84cc16'];
const EX = [0, 3, 9];
const CHOICES = ['140', '154', '182', '210', '364'];

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase). Throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the round table ----------
type Geo = { cx: number; cy: number; R: number };
const G: Geo = { cx: 480, cy: 470, R: 280 };
const G2: Geo = { cx: 480, cy: 400, R: 260 };
const pos = (k: number, n = N, g: Geo = G, rr = g.R): [number, number] => {
  const a = (2 * Math.PI * k) / n;
  return [g.cx + rr * Math.sin(a), g.cy - rr * Math.cos(a)];
};

type VS = { fill?: string; r?: number; x?: boolean; ring?: string; glow?: number; label?: string | number; o?: number; lc?: string };

const XM: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 9, color = '#fff' }) => (
  <path d={`M ${x - s} ${y - s} L ${x + s} ${y + s} M ${x + s} ${y - s} L ${x - s} ${y + s}`} stroke={color} strokeWidth={5} strokeLinecap="round" />
);

const Fig: React.FC<{ n?: number; g?: Geo; vs?: (k: number) => VS; under?: React.ReactNode; over?: React.ReactNode }> = ({ n = N, g = G, vs, under, over }) => (
  <Stage>
    <circle cx={g.cx} cy={g.cy} r={g.R - 80} fill="#eceff6" stroke={C.line} strokeWidth={6} />
    {under}
    {range(n).map((k) => {
      const s = vs?.(k) ?? {};
      const [x, y] = pos(k, n, g);
      const fill = s.fill ?? GREY;
      const r = s.r ?? (s.fill ? 26 : 20);
      const lp = pos(k, n, g, g.R + 50);
      return (
        <g key={k} opacity={s.o ?? 1}>
          {s.glow ? <circle cx={x} cy={y} r={r + 8 + 14 * s.glow} fill="none" stroke={GRN} strokeWidth={6} opacity={0.35 + 0.65 * s.glow} /> : null}
          {s.ring ? <circle cx={x} cy={y} r={r + 9} fill="none" stroke={s.ring} strokeWidth={6} /> : null}
          <circle cx={x} cy={y} r={s.x ? 21 : r} fill={s.x ? '#8d94a4' : fill} />
          {s.x ? <XM x={x} y={y} /> : null}
          {s.label !== undefined ? (
            <text x={lp[0]} y={lp[1]} fontSize={48} fontWeight={800} fill={s.lc ?? C.ink} textAnchor="middle" dominantBaseline="central">
              {s.label}
            </text>
          ) : null}
        </g>
      );
    })}
    {over}
  </Stage>
);

/** A line between seats a and b that draws on as p goes 0 to 1. */
const Chord: React.FC<{ a: number; b: number; n?: number; g?: Geo; color: string; w?: number; p?: number; o?: number; dash?: boolean }> = ({ a, b, n = N, g = G, color, w = 8, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const [x1, y1] = pos(a, n, g);
  const [x2, y2] = pos(b, n, g);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '22 16' : undefined} opacity={o} />;
};

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, size = 64, color = C.ink, o = 1, children }) =>
  o < 0.01 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={o}>
      {children}
    </text>
  );

const Chip: React.FC<{ x: number; y: number; i: number; start: number; size?: number; pulseAt?: number; w?: number }> = ({ x, y, i, start, size = 48, pulseAt, w }) => {
  const f = useCurrentFrame();
  const pu = pulseAt === undefined ? 0 : ease(f, pulseAt, 6) * (1 - ease(f, pulseAt + 8, 16));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', whiteSpace: 'nowrap', ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent' }}>
      <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
      {CHOICES[i]}
    </div>
  );
};

const RulePill: React.FC<{ x: number; y: number; n: 1 | 2; start: number; dim?: number }> = ({ x, y, n, start, dim = 0 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 12);
  const o = e * (1 - 0.7 * dim);
  if (o < 0.01) return null;
  return (
    <Pill x={x} y={y} color={VIO} style={{ opacity: o, transform: `translateY(${(1 - e) * 14}px)`, whiteSpace: 'nowrap', fontSize: 48 }}>
      Rule {n}: {n === 1 ? 'no neighbors' : 'no across pairs'}
    </Pill>
  );
};

const Qcard: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => (
  <Card x={960} y={y} w={920} start={start} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.25, padding: '16px 30px' }}>
    {children}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const el = wf(scene, 0, 'touching elbows');
  const st = wf(scene, 0, 'staring');
  const a = ease(f, el, 8);
  const b = ease(f, st, 10);
  return (
    <Bg>
      <Fig
        vs={(k) => ((k === 11 || k === 12) && a > 0.05 ? { fill: RED, r: 20 + 8 * a } : (k === 5 || k === 12) && b > 0.05 ? { fill: RED, r: 20 + 8 * b } : {})}
        under={<><Chord a={11} b={12} color={RED} w={14} o={a} /><Chord a={5} b={12} color={RED} w={9} p={b} dash /></>}
      />
      <Say x={PX + 440} y={200} center start={wf(scene, 0, 'pick')} size={96} weight={900}>Pick 3 people</Say>
      <Say x={PX + 440} y={400} center start={el} size={72} weight={900} color={RED}>No touching elbows</Say>
      <Say x={PX + 440} y={520} center start={st} size={72} weight={900} color={RED}>No staring across</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nbA = wf(scene, 3, 'next to each other');
  const acA = wf(scene, 4, 'directly across');
  const neutral = ease(f, wf(scene, 2, 'directly across'), 10) * (1 - ease(f, acA, 6));
  const nbO = ease(f, nbA, 8);
  const acO = ease(f, acA, 10);
  const choiceAt = [wf(scene, 5, 'choice a'), wf(scene, 5, 'choice b'), wf(scene, 6, 'choice c'), wf(scene, 6, 'choice d'), wf(scene, 7, 'choice e')];
  const cs = at(scene, 0, 0.5);
  const cx = [PX - 40, PX + 260, PX + 560, PX - 40, PX + 260];
  const cy = [590, 590, 590, 690, 690];
  return (
    <Bg>
      <Fig
        vs={(k) => (k === 11 || k === 12) && nbO > 0.05 ? { fill: RED, r: 20 + 8 * nbO } : (k === 5 || k === 12) && acO > 0.05 ? { fill: RED, r: 20 + 8 * acO } : {}}
        under={
          <>
            <Chord a={5} b={12} color={C.muted} w={9} p={neutral} dash />
            <Chord a={11} b={12} color={RED} w={14} o={nbO} />
            <Chord a={5} b={12} color={RED} w={9} p={acO} dash />
          </>
        }
      />
      <Qcard y={100} start={at(scene, 0, 0.1)}>
        Fourteen people sit evenly spaced around a round table, so each person sits directly across from exactly one other person. How many ways can 3 people be
        chosen so that no two chosen people sit <Mark on={nbA}>next to each other</Mark><br />or <Mark on={acA}>directly across from each other</Mark>?
      </Qcard>
      {range(5).map((i) => <Chip key={i} x={cx[i]} y={cy[i]} i={i} start={cs + i * 3} pulseAt={choiceAt[i]} w={i < 3 ? 270 : 270} />)}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'rule one');
  const a1 = at(scene, 1, 0);
  const nbO = ease(f, a0, 8) * (1 - ease(f, a1, 10));
  const b0 = wf(scene, 1, 'rule two');
  const acO = ease(f, b0, 12);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (k === 11 || k === 12) return nbO > 0.05 ? { fill: RED, r: 20 + 8 * nbO } : acO > 0.05 && k === 12 ? { fill: RED, r: 20 + 8 * acO } : {};
          if (k === 5) return acO > 0.05 ? { fill: RED, r: 20 + 8 * acO } : {};
          return EX.includes(k) ? { fill: GRN } : {};
        }}
        under={<><Chord a={11} b={12} color={RED} w={14} o={nbO} /><Chord a={5} b={12} color={RED} w={9} p={acO} dash /></>}
      />
      <Say x={PX} y={130} start={wf(scene, 0, 'a group')} size={52} color={GRN}>a group of 3 people</Say>
      <RulePill x={PX} y={260} n={1} start={a0} />
      {f < a1 && <MarkIcon ok={false} start={wf(scene, 0, 'neighbors')} size={64} x={128} y={292} />}
      <RulePill x={PX} y={460} n={2} start={b0} />
      <MarkIcon ok={false} start={wf(scene, 1, 'straight across')} size={64} x={G.cx - 32} y={G.cy - 32} />
    </Bg>
  );
};

// ---------- try ----------
const SmallCountdown: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translate(1236px, 400px) scale(0.8)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig g={G2} vs={(k) => (EX.includes(k) ? { fill: GRN } : {})} />
    <Qcard y={95} start={-10}>
      14 people sit evenly around a round table. How many ways can we choose 3 so that no two sit next to each other or directly across from each other?
    </Qcard>
    {range(5).map((i) => <Chip key={i} x={40 + i * 198} y={735} i={i} start={-10} w={186} />)}
    <SmallCountdown scene={scene} />
  </Bg>
);

// ---------- solution 1: gaps ----------
const GAPS = [
  { from: 1, to: 2, mid: 1.5 },
  { from: 4, to: 8, mid: 6 },
  { from: 10, to: 13, mid: 11.5 },
];
const gapOf = (k: number) => GAPS.findIndex((g) => k >= g.from && k <= g.to);

const Sol1Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const gs = [wf(scene, 2, 'walk clockwise', 1), wf(scene, 2, 'eleven'), wf(scene, 2, 'three gaps')];
  const hopAt = [wf(scene, 6, 'counted three'), wf(scene, 6, 'once with'), wf(scene, 6, 'the start')];
  const hop = (j: number) => ease(f, hopAt[j], 6) * (1 - ease(f, hopAt[j] + 26, 12));
  const rowX = (j: number) => PX + 40 + j * 80;
  const rowY = 690;
  const rowGap = (j: number) => (j < 2 ? 0 : j < 7 ? 1 : 2);
  const rowO = ease(f, wf(scene, 4, 'line up'), 10) * (1 - ease(f, t(6, 0), 10));
  const divAt = [1, 6];
  const person0 = ease(f, wf(scene, 1, 'starting person'), 10);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (EX.includes(k)) {
            if (k !== 0 && f < gs[0]) return {};
            const h = k === 0 && f < t(6, 0) ? person0 : 0;
            return { fill: GRN, glow: Math.max(h, hop(EX.indexOf(k))) };
          }
          const g = gapOf(k);
          if (g >= 0 && f >= gs[g]) return { fill: GC[g], r: 22 };
          return {};
        }}
        over={
          <>
            {GAPS.map((g, i) => {
              const a = (g.mid * 2 * Math.PI) / N;
              return <Txt key={i} x={G.cx + 150 * Math.sin(a)} y={G.cy - 150 * Math.cos(a)} size={72} color={GC[i]} o={ease(f, gs[i] + 8, 10)}>{g.to - g.from + 1}</Txt>;
            })}
          </>
        }
      />
      <RulePill x={PX} y={100} n={1} start={-5} />
      <RulePill x={PX} y={196} n={2} start={-5} dim={1} />
      <Tag x={PX} y={300} start={wf(scene, 1, 'fourteen')} color={GRN} size={52}>14 choices</Tag>
      <Eq x={PX} y={392} start={gs[2]} end={t(5, 0)} tex="2 + 5 + 4 = 11" size={64} />
      <Say x={PX} y={490} start={wf(scene, 3, 'each gap')} end={t(5, 0)} size={50} color={RED}>every gap needs 1 or more</Say>
      <Stage>
        {rowO > 0.01 && (
          <g opacity={rowO}>
            {range(10).map((j) => <line key={j} x1={rowX(j) + 40} y1={rowY - 30} x2={rowX(j) + 40} y2={rowY + 30} stroke={C.muted} strokeWidth={3} opacity={ease(f, wf(scene, 4, 'ten spaces'), 8)} />)}
            {range(11).map((j) => <circle key={j} cx={rowX(j)} cy={rowY} r={24} fill={GC[rowGap(j)]} />)}
            {divAt.map((j, i) => {
              const p = ease(f, wf(scene, 4, 'drop two') + i * 16, 10);
              return <rect key={j} x={rowX(j) + 40 - 7} y={rowY - 50 - 90 * (1 - p)} width={14} height={100} rx={7} fill={VIO} opacity={p} />;
            })}
          </g>
        )}
      </Stage>
      <Say x={PX} y={770} start={wf(scene, 4, 'drop two')} end={t(6, 0)} size={48} color={C.muted}>11 people, 10 spaces, 2 dividers</Say>
      <EqRev x={PX} y={405} start={t(5, 0.0)} revAt={wf(scene, 5, 'forty-five')} pre="\dbinom{10}{2} = \dfrac{10 \times 9}{2} =" post="45" size={60} />
      <Tag x={PX} y={650} start={wf(scene, 6, 'three times')} end={t(7, 0)} color={VIO} size={52}>each group counted 3 times</Tag>
      <Card x={PX} y={630} w={880} start={t(7, 0.02)} color={C.green} style={{ height: 190, padding: 0 }}>
        <EqRev x={30} y={12} start={-2} revAt={wf(scene, 7, 'two hundred ten')} pre="\dfrac{14 \times 45}{3} =" post="210" size={60} postColor={C.green} />
        <Tag x={540} y={48} start={-20} color={GRN} size={48}>Rule 1 only</Tag>
      </Card>
    </Bg>
  );
};

// ---------- solution 1: across pairs ----------
const Sol1Across: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const lineA = ease(f, wf(scene, 1, 'top person'), 14);
  const blk = wf(scene, 1, 'four neighbors');
  const rt = wf(scene, 2, 'four on the right');
  const lf = wf(scene, 2, 'four on the left');
  const sevenAt = wf(scene, 3, 'seven across pairs');
  const flash = ease(f, sevenAt, 8) * (1 - ease(f, sevenAt + 36, 16));
  const l4 = f >= t(4, 0) && f < t(5, 0);
  const twoAt = wf(scene, 4, 'two across pairs');
  const fourAt = wf(scene, 4, 'four people');
  const l5 = f >= t(5, 0);
  const l6 = f >= t(6, 0);
  const l0pair = ease(f, wf(scene, 0, 'across pair'), 10) * (1 - ease(f, t(1, 0), 10));
  const hl = lineEnd(scene, 6);
  const ans = wf(scene, 6, 'one hundred fifty-four');
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (f < t(1, 0)) return l0pair > 0.05 && (k === 5 || k === 12) ? { fill: RED, r: 20 + 8 * l0pair } : {};
          if (l6) return EX.includes(k) ? { fill: GRN } : {};
          if (k === 0 || k === 7) return { fill: l5 ? RED : GRN };
          if (l4 && f >= twoAt && (k === 3 || k === 10)) return { fill: C.amber };
          if (l5 && (k === 3)) return { fill: GRN };
          if ([1, 13, 6, 8].includes(k) && f >= blk && !l5) return { x: true };
          if (k >= 2 && k <= 5 && f >= rt && !l4 && !l5) return { fill: '#3c83f6', r: 24 };
          if (k >= 9 && k <= 12 && f >= lf && !l4 && !l5) return { fill: C.amber, r: 24 };
          return {};
        }}
        under={
          <>
            {range(7).map((k) => <Chord key={k} a={k} b={k + 7} color={C.muted} w={7} o={0.55 * flash} />)}
            <Chord a={5} b={12} color={RED} w={9} p={l0pair} dash />
            <Chord a={0} b={7} color={l5 || (l4 && f >= fourAt) ? RED : GRN} w={10} p={lineA} o={l6 ? 0 : 1} />
            {l4 && <Chord a={3} b={10} color={C.amber} w={10} p={ease(f, twoAt + 10, 12)} />}
          </>
        }
        over={
          <>
            {f >= rt && !l4 && !l5 && f < t(3, 0) && <Txt x={G.cx + 150} y={G.cy} size={80} color="#3c83f6" o={ease(f, rt + 8, 10)}>4</Txt>}
            {f >= lf && !l4 && !l5 && f < t(3, 0) && <Txt x={G.cx - 150} y={G.cy} size={80} color={C.amber} o={ease(f, lf + 8, 10)}>4</Txt>}
            {l4 && f >= fourAt && (
              <path d={`M ${G.cx - 70} ${G.cy - 70} L ${G.cx + 70} ${G.cy + 70} M ${G.cx + 70} ${G.cy - 70} L ${G.cx - 70} ${G.cy + 70}`} stroke={RED} strokeWidth={22} strokeLinecap="round" opacity={ease(f, fourAt, 8)} />
            )}
          </>
        }
      />
      <RulePill x={PX} y={100} n={1} start={-5} dim={1} />
      <RulePill x={PX} y={196} n={2} start={-5} />
      <Say x={PX} y={295} start={t(0, 0.05)} size={50} color={C.muted}>Rule 1 only: 210 groups</Say>
      <Tag x={PX} y={385} start={blk} end={t(2, 0)} color={RED} size={50}>4 neighbors off limits</Tag>
      <Eq x={PX} y={385} start={lf} tex="4 + 4 = 8" size={64} />
      <EqRev x={PX} y={485} start={wf(scene, 3, 'seven times eight')} revAt={wf(scene, 3, 'fifty-six')} pre="7 \times 8 =" post="56" size={64} />
      <Tag x={PX} y={620} start={fourAt} end={t(5, 0)} color={RED} size={50}>2 across pairs need 4 people</Tag>
      <Say x={PX} y={710} start={wf(scene, 4, 'only pick')} end={t(5, 0)} size={50} color={C.muted}>but we only pick 3</Say>
      {!l6 && <MarkIcon ok start={wf(scene, 5, 'nothing is counted')} size={60} x={PX} y={622} />}
      <Say x={PX + 80} y={620} start={wf(scene, 5, 'nothing is counted')} end={t(6, 0)} size={50} color={GRN}>no group removed twice</Say>
      <Pill x={PX} y={600} color={GRN} style={{ opacity: ease(f, wf(scene, 6, 'choice b') - 6, 10), fontSize: 52, whiteSpace: 'nowrap' }}>Choice B</Pill>
      <EqRev x={PX} y={690} start={wf(scene, 6, 'two hundred ten')} revAt={ans} pre="210 - 56 =" post="154" size={80} postColor={C.green} />
      <Chime at={hl} />
      {f >= ans && f < ans + 80 && <Confetti x={1700} y={770} start={ans} seed={5} />}
    </Bg>
  );
};

// ---------- solution 2: spokes ----------
const Sol2Spokes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const join = wf(scene, 0, 'join');
  const drawn = (k: number) => ease(f, join + k * 9, 10);
  const l1 = f >= t(1, 0) && f < t(2, 0);
  const l2 = f >= t(2, 0) && f < t(3, 0);
  const l3 = f >= t(3, 0);
  const flipAt = wf(scene, 4, 'two choices');
  const l4 = f >= flipAt;
  const dimSp = (k: number) => {
    if (f < t(1, 0)) return 1;
    const keep = f < wf(scene, 1, 'pick three') ? [0, 1, 2, 3, 4, 5, 6] : f < t(2, 0) ? [0, 1, 4] : f < t(3, 0) ? [0, 1] : [0, 1, 2];
    return keep.includes(k) ? (f >= t(3, 0) ? 0.4 : 1) : 0.1;
  };
  const sel = wf(scene, 1, 'one end');
  const link = ease(f, wf(scene, 2, 'each end'), 10);
  const p0 = wf(scene, 3, 'pick one end');
  const x1 = wf(scene, 3, 'the next');
  const p8 = wf(scene, 3, 'forced');
  const x79 = wf(scene, 3, 'the far one');
  const p2 = wf(scene, 3, 'zigzag');
  const flip = ease(f, flipAt, 14);
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (f < t(1, 0)) return {};
          if (l1) return f >= sel && [0, 8, 4].includes(k) ? { fill: GRN } : {};
          if (l2) return [0, 1, 7, 8].includes(k) ? { r: 22, fill: C.card, ring: GREY, label: k } : {};
          if (l3 && l4) {
            if (k === 7 || k === 1 || k === 9) return flip > 0.3 ? { fill: C.amber, label: k, lc: C.amber } : {};
            return {};
          }
          if (l3) {
            if (k === 0) return f >= p0 ? { fill: GRN, label: 0, lc: GRN } : { r: 22, fill: C.card, ring: GREY, label: 0 };
            if (k === 1) return f >= x1 ? { x: true, label: 1, lc: C.muted } : {};
            if (k === 8) return f >= p8 ? { fill: GRN, label: 8, lc: GRN } : {};
            if (k === 7 || k === 9) return f >= x79 ? { x: true, label: k, lc: C.muted } : {};
            if (k === 2) return f >= p2 ? { fill: GRN, label: 2, lc: GRN } : {};
          }
          return {};
        }}
        under={
          <>
            {range(7).map((k) => <Chord key={k} a={k} b={k + 7} color={SPC[k]} w={l3 || l2 ? 7 : 8} p={drawn(k)} o={dimSp(k)} />)}
            {l2 && <><Chord a={0} b={1} color={RED} w={14} o={link} /><Chord a={7} b={8} color={RED} w={14} o={link} /></>}
            {l3 && !l4 && <><Chord a={0} b={8} color={VIO} w={12} p={ease(f, p8, 12)} /><Chord a={8} b={2} color={VIO} w={12} p={ease(f, p2, 12)} /></>}
            {l4 && <><Chord a={7} b={1} color={C.amber} w={12} p={flip} /><Chord a={1} b={9} color={C.amber} w={12} p={flip} /></>}
          </>
        }
      />
      <Tag x={PX} y={140} start={wf(scene, 0, 'seven spokes')} color={GRN} size={52}>7 spokes</Tag>
      <Say x={PX} y={235} start={wf(scene, 1, 'pick three')} size={50}>3 spokes, one end of each</Say>
      <Say x={PX} y={335} start={wf(scene, 2, 'each end')} size={52} color={RED}>0 touches 1</Say>
      <Say x={PX} y={415} start={wf(scene, 2, 'exactly one')} size={52} color={RED}>7 touches 8</Say>
      <Eq x={PX} y={510} start={p2} tex="0 \to 8 \to 2" size={64} color={VIO} />
      <Tag x={PX} y={620} start={flipAt} color={GRN} size={52}>2 choices per run</Tag>
      <Eq x={PX} y={710} start={flipAt + 10} tex="7 \to 1 \to 9" size={64} color={C.amber} />
    </Bg>
  );
};

// ---------- solution 2: runs table ----------
const RING = (spokes: number[]) => (
  <svg width={84} height={84} viewBox="-55 -55 110 110">
    <circle r={40} fill="none" stroke={C.line} strokeWidth={5} />
    {range(7).map((k) => {
      const a = (2 * Math.PI * k) / 7;
      const on = spokes.includes(k);
      return <circle key={k} cx={40 * Math.sin(a)} cy={-40 * Math.cos(a)} r={on ? 13 : 8} fill={on ? VIO : GREY} />;
    })}
  </svg>
);
const ROWS = [
  { label: '3 separate', spokes: [0, 2, 4], ends: [0, 2, 4] },
  { label: 'a pair and a single', spokes: [0, 1, 4], ends: [0, 8, 4] },
  { label: '3 in a row', spokes: [0, 1, 2], ends: [0, 8, 2] },
];
const ROW_Y = [100, 275, 450];

const Sol2Runs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const cur = f < t(2, 0) ? 0 : f < t(5, 0) ? 1 : f < t(6, 0) ? 2 : -1;
  const fade = 1 - ease(f, t(8, 0), 12);
  const l3 = f >= t(3, 0) && f < t(4, 0);
  const touchAt = wf(scene, 3, 'two of them');
  const freeAt = wf(scene, 3, 'three places');
  const spokeO = (k: number) => {
    if (cur < 0) return 0.2;
    if (l3 && k >= 3 && k <= 5) return f >= freeAt ? 1 : 0.4;
    if (l3 && (k === 2 || k === 6)) return f >= touchAt ? 0.12 : 0.4;
    return ROWS[cur].spokes.includes(k) ? 1 : 0.12;
  };
  const ringAt = [wf(scene, 0, 'three separate'), wf(scene, 2, 'a pair'), wf(scene, 5, 'all three')];
  const sum = wf(scene, 7, 'fifty-six');
  const ans = wf(scene, 7, 'one hundred fifty-four');
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (l3 && [2, 9, 6, 13].includes(k) && f >= touchAt) return { x: true };
          if (l3 && k === 4) return {};
          return cur >= 0 && ROWS[cur].ends.includes(k) ? { fill: GRN } : {};
        }}
        under={range(7).map((k) => <Chord key={k} a={k} b={k + 7} color={SPC[k]} w={spokeO(k) === 1 ? 9 : 4} o={spokeO(k)} />)}
      />
      <div style={{ opacity: fade }}>
        {ROWS.map((r, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: PX, top: ROW_Y[i], opacity: ease(f, ringAt[i], 12) }}>{RING(r.spokes)}</div>
            <Say x={PX + 110} y={ROW_Y[i] + 12} start={ringAt[i]} size={50} color={C.muted}>{r.label}</Say>
          </div>
        ))}
        <EqRev x={PX} y={ROW_Y[0] + 88} start={wf(scene, 1, 'seven picks')} revAt={wf(scene, 1, 'fifty-six')} pre="7 \times 8 =" post="56" size={56} />
        <Eq x={PX + 380} y={ROW_Y[0] + 88} start={wf(scene, 1, 'eight end')} tex="2 \times 2 \times 2 = 8" size={56} color={C.muted} />
        <Say x={PX} y={ROW_Y[1] + 88} start={freeAt} end={t(4, 0)} size={50} color={GRN}>3 places for the single</Say>
        <EqRev x={PX} y={ROW_Y[1] + 88} start={wf(scene, 4, 'seven times three')} revAt={wf(scene, 4, 'twenty-one')} pre="7 \times 3 =" post="21" size={56} />
        <EqRev x={PX + 380} y={ROW_Y[1] + 88} start={wf(scene, 4, 'two runs')} revAt={wf(scene, 4, 'eighty-four')} pre="21 \times 4 =" post="84" size={56} />
        <EqRev x={PX} y={ROW_Y[2] + 88} start={wf(scene, 5, 'seven picks')} revAt={wf(scene, 5, 'fourteen')} pre="7 \times 2 =" post="14" size={56} />
      </div>
      <EqRev x={PX} y={640} start={wf(scene, 6, 'those picks')} end={t(7, 0.1)} revAt={wf(scene, 6, 'thirty-five')} pre="7 + 21 + 7 =" post="35 = \dbinom{7}{3}" size={56} />
      <MarkIcon ok start={wf(scene, 6, 'good check')} size={54} x={PX - 70} y={660} />
      <EqRev x={PX} y={650} start={sum} revAt={ans} pre="56 + 84 + 14 =" post="154" size={72} postColor={C.green} />
      <Chime at={lineEnd(scene, 7)} />
      <Card x={PX} y={300} w={880} start={wf(scene, 8, 'pick the pairs')} color={GRN} style={{ textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
        pick the pairs, then the ends
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const tenAt = wf(scene, 1, 'ten people');
  const sideAt = wf(scene, 2, 'one side');
  const phase = f < t(2, 0) ? 'A' : f < t(4, 0) ? 'C' : f < t(5, 0) ? 'D' : 'E';
  const FREE = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12];
  return (
    <Bg>
      <Fig
        vs={(k) => {
          if (phase === 'E') return [0, 1, 2].includes(k) ? { fill: RED } : {};
          if (phase === 'D') return k === 0 || k === 7 ? { fill: RED } : k === 3 ? { fill: GRN } : {};
          if (k === 0 || k === 7) return { fill: GRN };
          if ([1, 13].includes(k) && f >= wf(scene, 0, 'blocked')) return { x: true };
          if (phase === 'C' && [6, 8].includes(k)) return { x: true };
          if (phase === 'A' && f >= tenAt && FREE.includes(k)) return { fill: C.amber, r: 22 };
          if (phase === 'C' && f >= sideAt && k >= 2 && k <= 5) return { fill: C.amber, r: 22 };
          return {};
        }}
        under={<><Chord a={0} b={7} color={phase === 'D' ? RED : GRN} w={9} o={phase === 'E' ? 0 : 1} /></>}
        over={phase === 'C' && f >= wf(scene, 3, 'four people') ? <Txt x={G.cx + 150} y={G.cy} size={80} color={C.amber} o={ease(f, wf(scene, 3, 'four people'), 10)}>4</Txt> : null}
      />
      <Card x={PX} y={100} w={880} start={wf(scene, 0, 'choice a')} color={RED} style={{ height: 190, padding: 0 }}>
        <ChoiceChip x={20} y={10} letter="A" value="140" start={-10} size={56} />
        <Eq x={250} y={14} start={wf(scene, 1, 'that takes')} tex="= 210 - 70" size={56} />
        <Say x={24} y={106} start={wf(scene, 0, 'only one')} size={48} color={RED}>top neighbors only</Say>
        <EqRev x={490} y={98} start={wf(scene, 1, 'seven times ten')} revAt={wf(scene, 1, 'seventy')} pre="7 \times 10 =" post="70" size={56} />
      </Card>
      <Card x={PX} y={302} w={880} start={wf(scene, 2, 'choice c')} color={RED} style={{ height: 190, padding: 0 }}>
        <ChoiceChip x={20} y={10} letter="C" value="182" start={-10} size={56} />
        <Eq x={250} y={14} start={wf(scene, 3, 'that takes')} tex="= 210 - 28" size={56} />
        <Say x={24} y={106} start={wf(scene, 2, 'only one side')} size={48} color={RED}>only the right side</Say>
        <EqRev x={490} y={98} start={wf(scene, 3, 'four people')} revAt={wf(scene, 3, 'twenty-eight')} pre="7 \times 4 =" post="28" size={56} />
      </Card>
      <Card x={PX} y={504} w={880} start={wf(scene, 4, 'choice d')} color={RED} style={{ height: 126, padding: 0 }}>
        <ChoiceChip x={20} y={10} letter="D" value="210" start={-4} size={56} />
        <Say x={300} y={26} start={wf(scene, 4, 'forgets')} size={50} color={RED}>rule 2 forgotten</Say>
      </Card>
      <Card x={PX} y={642} w={880} start={wf(scene, 5, 'choice e')} color={RED} style={{ height: 190, padding: 0 }}>
        <ChoiceChip x={20} y={14} letter="E" value="364" start={-4} size={56} />
        <Eq x={290} y={8} start={wf(scene, 5, 'any three')} tex="\dbinom{14}{3}" size={56} />
        <Say x={470} y={50} start={wf(scene, 5, 'no rules')} size={48} color={RED}>no rules at all</Say>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig n={10} />
    <Tag x={PX} y={200} start={wf(scene, 0, 'ten people')} color={VIO} size={56}>10 people</Tag>
    <Card x={PX} y={330} w={880} start={wf(scene, 0, 'choose three')} color={GRN} style={{ textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.3 }}>
      Choose 3: no neighbors, no across pairs
    </Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig n={10} />
    <Card x={PX} y={125} w={880} start={-10} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, padding: '16px 30px', textAlign: 'center' }}>
      10 people. Choose 3: no neighbors, no across pairs.
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </Bg>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rowX = (j: number) => PX + 40 + j * 80;
  const rowY = 142;
  const blk = wf(scene, 2, 'its four neighbors');
  const freeAt = wf(scene, 2, 'that leaves');
  const ans = wf(scene, 4, 'thirty');
  const rowO = ease(f, wf(scene, 0, 'seven people'), 10);
  return (
    <Bg>
      <Fig
        n={10}
        vs={(k) => {
          if (f < t(2, 0)) return {};
          if (k === 0 || k === 5) return { fill: GRN };
          if ([1, 9, 4, 6].includes(k) && f >= blk) return { x: true };
          if ([2, 3, 7, 8].includes(k) && f >= freeAt) return { fill: C.amber, r: 24 };
          return {};
        }}
        under={f >= t(2, 0) ? <Chord a={0} b={5} n={10} color={GRN} w={10} p={ease(f, t(2, 0.05), 12)} /> : null}
      />
      <Stage>
        {rowO > 0.01 && (
          <g opacity={rowO}>
            {range(6).map((j) => <line key={j} x1={rowX(j) + 40} y1={rowY - 30} x2={rowX(j) + 40} y2={rowY + 30} stroke={C.muted} strokeWidth={3} opacity={ease(f, wf(scene, 0, 'six spaces'), 8)} />)}
            {range(7).map((j) => <circle key={j} cx={rowX(j)} cy={rowY} r={24} fill={GREY} />)}
          </g>
        )}
      </Stage>
      <EqRev x={PX} y={185} start={wf(scene, 0, 'six choose two')} revAt={wf(scene, 0, 'fifteen')} pre="\dbinom{6}{2} =" post="15" size={60} />
      <EqRev x={PX} y={370} start={wf(scene, 1, 'ten times fifteen')} revAt={wf(scene, 1, 'fifty')} pre="\dfrac{10 \times 15}{3} =" post="50" size={60} />
      <EqRev x={PX} y={552} start={wf(scene, 2, 'use up')} revAt={wf(scene, 2, 'four for')} pre="10 - 6 =" post="4" size={60} />
      <EqRev x={PX} y={635} start={wf(scene, 3, 'five across pairs')} revAt={wf(scene, 3, 'twenty')} pre="5 \times 4 =" post="20" size={60} />
      <EqRev x={PX} y={722} start={wf(scene, 4, 'fifty minus twenty')} revAt={ans} pre="50 - 20 =" post="30" size={80} postColor={C.green} />
      <Chime at={lineEnd(scene, 4)} />
      {f >= ans && f < ans + 80 && <Confetti x={1700} y={730} start={ans} seed={8} />}
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Fig vs={(k) => (EX.includes(k) ? { fill: GRN } : {})} />
      <Card x={PX} y={190} w={880} start={t(0, 0.1)} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '24px 36px' }}>
        One rule first, then remove what breaks the other
      </Card>
      <Card x={PX} y={500} w={880} start={wf(scene, 1, 'did i remove')} color={RED} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '24px 36px' }}>
        Removed anything twice?
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 10 }}>Two pairs need 4 people, we pick 3</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gaps': Sol1Gaps,
  'sol1-across': Sol1Across,
  'sol2-spokes': Sol2Spokes,
  'sol2-runs': Sol2Runs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const g: Geo = { cx: 330, cy: 320, R: 255 };
  return (
    <ThumbFrame
      chip="AMC 10 Practice"
      lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>No Elbows,</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>No <span style={{ color: RED }}>Stares</span></span>]}
    >
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={g.cx} cy={g.cy} r={g.R - 70} fill="#eceff6" stroke="#c4cad6" strokeWidth={8} />
        {range(N).map((k) => {
          const [x, y] = pos(k, N, g);
          const on = EX.includes(k);
          return <circle key={k} cx={x} cy={y} r={on ? 36 : 22} fill={on ? GRN : GREY} />;
        })}
      </svg>
    </ThumbFrame>
  );
};
