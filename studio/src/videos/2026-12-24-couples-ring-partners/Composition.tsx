import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';
import { CHIME, Card, Chair, Chip, Cross, Curve, Disc, ERR, Eq, Lock, MAN, OK, SLUG, Say, TICK, WOMAN, cp, range, spin } from './parts';
import WORDS from './words.json';

export { SLUG };

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- the table ----------
type Kid = { c: number; m: boolean; p: number; o?: number; ring?: boolean };
/** Couple block on chairs k, k+1: a band and (when `dir`) an arrow from the man to the woman. */
type Block = { k: number; o?: number; man?: boolean; arrow?: number };

const arc = (r: number, a0: number, a1: number, n: number) => {
  const p = cp(a0, r, n), q = cp(a1, r, n);
  return `M${p.x} ${p.y} A${r} ${r} 0 0 1 ${q.x} ${q.y}`;
};
const BlockArt: React.FC<{ b: Block; n: number; R: number }> = ({ b, n, R }) => {
  const o = b.o ?? 1;
  if (o < 0.01) return null;
  const arrow = b.arrow ?? 0;
  // man first (clockwise) → the arrow points clockwise; woman first → anticlockwise
  const [s, e] = (b.man ?? true) ? [b.k + 0.08, b.k + 0.92] : [b.k + 0.92, b.k + 0.08];
  const col = (b.man ?? true) ? MAN : WOMAN;
  return (
    <g opacity={o}>
      <path d={arc(R, b.k, b.k + 1, n)} fill="none" stroke="#8d9ab3" strokeOpacity={0.35} strokeWidth={128} strokeLinecap="round" />
      {arrow > 0.01 && <Curve a={cp(s, R + (n === 8 ? 84 : 72), n)} b={cp(e, R + (n === 8 ? 84 : 72), n)} bend={(b.man ?? true) ? -(n === 8 ? 28 : 18) : n === 8 ? 28 : 18} color={col} o={arrow} w={10} />}
    </g>
  );
};

const TableG: React.FC<{ n?: number; R?: number; kids?: Kid[]; blocks?: Block[]; rings?: Record<number, string>; pulse?: number; named?: boolean; over?: React.ReactNode }> = ({
  n = 8, R = 250, kids = [], blocks = [], rings = {}, pulse = 0, named = true, over,
}) => (
  <g>
    <circle r={n === 8 ? 150 : 175} fill="#efe3cf" stroke="#d9c4a1" strokeWidth={8} />
    {blocks.map((b, i) => <BlockArt key={i} b={b} n={n} R={R} />)}
    {range(n).map((k) => {
      const q = cp(k, R, n);
      return <Chair key={k} x={q.x} y={q.y} size={n === 8 ? 90 : 80} ring={rings[k]} pulse={rings[k] ? pulse : 0} />;
    })}
    {kids.map((k) => {
      const q = cp(k.p, R, n);
      return <Disc key={`${k.c}${k.m}`} c={k.c} m={k.m} x={q.x} y={q.y} r={n === 8 ? 48 : 40} o={k.o} ring={k.ring} named={named} />;
    })}
    {over}
  </g>
);

const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) =>
  o < 0.01 ? null : (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>{children}</svg>
  );
const At: React.FC<{ x: number; y: number; k?: number; o?: number } & React.ComponentProps<typeof TableG>> = ({ x, y, k = 1, o = 1, ...t }) => (
  <Svg o={o}>
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <TableG {...t} named={t.named ?? k >= 1} />
    </g>
  </Svg>
);

/** Seating with couples 0.. in order, man then woman clockwise, turned by r chairs. */
const sample = (r = 0, n = 4): Kid[] => range(2 * n).map((i) => ({ c: i >> 1, m: i % 2 === 0, p: i + r }));
const blocks4 = (extra: Partial<Block> = {}, n = 4): Block[] => range(n).map((i) => ({ k: 2 * i, ...extra }));
/** Couple c on chairs 2c, 2c+1, man first or woman first. */
const pair = (c: number, man: boolean, o = 1, k = 2 * c): Kid[] => [
  { c, m: true, p: k + (man ? 0 : 1), o },
  { c, m: false, p: k + (man ? 1 : 0), o },
];

/** Partners side by side with a link bar. */
const Couple: React.FC<{ x: number; y: number; c: number; s?: number; o?: number; man?: boolean }> = ({ x, y, c, s = 1, o = 1, man = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-52 0 H52" stroke="#8d9ab3" strokeOpacity={0.35} strokeWidth={116} strokeLinecap="round" />
    <Disc c={c} m={man} x={-52} y={0} r={46} named={false} />
    <Disc c={c} m={!man} x={52} y={0} r={46} named={false} />
  </g>
);

// ---------- question text ----------
const QText: React.FC<{ m?: number[] }> = ({ m }) => {
  const M = ({ i, children }: { i: number; children: React.ReactNode }) => (m ? <Mark on={m[i]}>{children}</Mark> : <>{children}</>);
  return (
    <>
      Four couples, each one man and one woman, sit around a round table with eight chairs. Seatings that are <M i={0}>rotations of each other count as the same</M>. Men and women must <M i={1}>alternate</M>, and each person must sit <M i={2}>next to their own partner</M>. <M i={3}>How many seatings are there?</M>
    </>
  );
};
const QCard: React.FC<{ m?: number[]; w?: number }> = ({ m, w = 1150 }) => (
  <Card x={80} y={150} w={w} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px', boxSizing: 'border-box' }}>
    <QText m={m} />
  </Card>
);

const CHOICES = ['6', '12', '24', '48', '96'];
const ChoiceRow: React.FC<{ x: number; y: number; hi?: number[]; hiEnd?: number }> = ({ x, y, hi = [], hiEnd = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const a = hi[i] ?? 1e9;
        const b = i + 1 < hi.length ? hi[i + 1] : hiEnd;
        const on = f >= a && f < b ? ease(f, a, 8) : 0;
        return (
          <div key={i} style={{ background: on > 0 ? C.primarySoft : C.card, border: `4px solid ${on > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * on})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = spin(f, [wf(scene, 0, 'guess')], 18);
  return (
    <AbsoluteFill>
      <At x={660} y={460} named={false} kids={sample(r)} blocks={blocks4().map((b) => ({ ...b, k: b.k + r }))} />
      <Say x={1130} y={380} w={700} start={wf(scene, 0, 'how many')} size={84} color={C.primary} weight={900}>How many seatings?</Say>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [wf(scene, 1, 'rotations'), wf(scene, 2, 'alternate'), wf(scene, 2, 'next to'), wf(scene, 3, 'how many')];
  const hi = ['six', 'twelve', 'twenty-four', 'forty-eight', 'ninety-six'].map((p) => wf(scene, 4, p));
  const r = spin(f, [wf(scene, 1, 'count')], 18);
  const link = ease(f, wf(scene, 2, 'partner'), 10);
  return (
    <AbsoluteFill>
      <QCard m={m} />
      <ChoiceRow x={80} y={680} hi={hi} hiEnd={at(scene, 4, 0.99)} />
      <At x={1570} y={450} k={0.82} kids={sample(r)} blocks={blocks4({ o: link }).map((b) => ({ ...b, k: b.k + r }))} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'one'), a2 = wf(scene, 0, 'two'), a3 = wf(scene, 1, 'three');
  const r = spin(f, [wf(scene, 1, 'everyone moves')], 24);
  return (
    <AbsoluteFill>
      <Chip x={90} y={220} w={1080} start={a1} num="1" size={52}>man, woman, man, woman</Chip>
      <Chip x={90} y={390} w={1080} start={a2} num="2" size={52}>partners side by side</Chip>
      <Chip x={90} y={560} w={1080} start={a3} num="3" size={52}>a spin = the same seating</Chip>
      <At x={1550} y={460} k={0.85} kids={sample(r)} blocks={blocks4({ o: ease(f, a2, 10) }).map((b) => ({ ...b, k: b.k + r }))} />
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard />
    <ChoiceRow x={80} y={630} />
    <At x={1130} y={715} k={0.4} kids={sample()} blocks={blocks4()} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </AbsoluteFill>
);

// ---------- solution 1 ----------
const TX = 620, TY = 460;
const PX = 1150;
const Padlock: React.FC<{ o: number }> = ({ o }) => <Lock x={98} y={-278} o={o} s={1.1} />;
/** Lock for a glued block (chairs 0 and 1) or, with p = 0, for the person on top: on the table, clear of the arrows. */
const TableLock: React.FC<{ o: number; p?: number; r?: number; n?: number }> = ({ o, p = 0.5, r = 112, n = 8 }) => <Lock x={cp(p, r, n).x} y={cp(p, r, n).y} o={o} s={1.1} />;
const LEO: Kid = { c: 0, m: true, p: 0, ring: true };

const S1Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0);
  // Leo starts on chair 5 and three spins bring him to the top
  const r = 5 + spin(f, [wf(scene, 1, 'spun'), wf(scene, 1, 'until'), wf(scene, 1, 'leo')], 14);
  const fade = 1 - ease(f, wf(scene, 2, 'never spin'), 14);
  const kids = f < l1 ? [] : sample(r).map((k, i) => ({ ...k, ring: i === 0, o: ease(f, l1, 10) * (i === 0 || f < l2 ? 1 : fade) }));
  const leo = f < l1 ? ease(f, wf(scene, 0, 'leo'), 12) : 0;
  return (
    <AbsoluteFill>
      <At x={TX} y={TY} kids={kids} over={<Padlock o={ease(f, wf(scene, 2, 'put leo'), 10)} />} />
      <Svg><Disc c={0} m x={1180} y={460} s={1.6} o={leo} ring /></Svg>
      <Say x={PX} y={200} w={680} start={l1 + 8} end={l2} size={56} color={C.primary}>spin until Leo is on top</Say>
      <Say x={PX} y={300} w={680} start={l2 + 8} size={56}>Leo stays at the top</Say>
      <Chip x={PX} y={420} w={640} start={wf(scene, 2, 'takes care')} num="✓" size={52} color={OK}>rotations: done</Chip>
    </AbsoluteFill>
  );
};

const ROW = (i: number) => 165 + i * 112;
const Row: React.FC<{ i: number; start: number; label: string; n: string }> = ({ i, start, label, n }) => (
  <Say x={PX} y={ROW(i)} w={720} start={start} size={56}>
    {label}: <b style={{ fontSize: 72, color: C.primary }}>{n}</b>
  </Say>
);

const S1Chairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tIvy = wf(scene, 0, 'ivy'), tL = wf(scene, 0, 'left'), tR = wf(scene, 0, 'right'), t2 = wf(scene, 0, 'two choices');
  const settle = wf(scene, 1, 'takes');
  const man2 = wf(scene, 3, 'one side'), p3 = wf(scene, 3, 'other side');
  const man4 = wf(scene, 4, 'man'), p5 = wf(scene, 4, 'partner\'s');
  const last = wf(scene, 5, 'get the');
  const ivyP = f >= tR && f < t2 ? 7 : 1;
  const ghost = 0.35 * ease(f, settle, 10) * (1 - ease(f, last, 8));
  const drop = (a: number) => ease(f, a, 14);
  const kids: Kid[] = [
    LEO,
    { c: 0, m: false, p: ivyP, o: ease(f, tL, 8) },
    { c: 1, m: true, p: 2, o: drop(man2) },
    { c: 1, m: false, p: 3, o: drop(p3) },
    { c: 2, m: true, p: 4, o: drop(man4) },
    { c: 2, m: false, p: 5, o: drop(p5) },
    { c: 3, m: true, p: 6, o: drop(last) },
    { c: 3, m: false, p: 7, o: drop(last + 8) },
  ];
  const l2 = at(scene, 2, 0);
  const rings: Record<number, string> = {};
  if (f >= wf(scene, 2, 'man') && f < man2) rings[2] = MAN;
  if (f >= man2 && f < p3) rings[3] = WOMAN;
  if (f >= wf(scene, 4, 'comes') && f < man4) rings[4] = MAN;
  // three men wait, left of the right-hand rows
  const wait = ease(f, wf(scene, 2, 'three men'), 10);
  const arrow = ease(f, wf(scene, 1, 'clockwise'), 10) * (1 - ease(f, last, 10));
  return (
    <AbsoluteFill>
      <At x={TX} y={TY} kids={kids} rings={rings} pulse={1} over={<>
        <Padlock o={1} />
        <Disc c={0} m={false} x={cp(7).x} y={cp(7).y} o={ghost} />
        <Curve a={cp(1.2, 335)} b={cp(2.9, 335)} bend={-170} color={C.primary} o={arrow} w={10} />
      </>} />
      <Svg o={1 - ease(f, p3, 10)}>
        {f >= l2 && [1, 2, 3].map((c, i) => <Disc key={c} c={c} m x={1620} y={360 + i * 125} o={wait * (f >= man2 && c === 1 ? 0 : 1)} />)}
      </Svg>
      <Row i={0} start={t2} label="Leo's partner" n="2" />
      <Row i={1} start={wf(scene, 2, 'three choices')} label="next man" n="3" />
      <Row i={2} start={wf(scene, 3, 'no choice')} label="his partner" n="1" />
      <Row i={3} start={wf(scene, 4, 'two choices')} label="next man" n="2" />
      <Row i={4} start={wf(scene, 4, 'forced')} label="his partner" n="1" />
      <Row i={5} start={wf(scene, 5, 'one way')} label="last couple" n="1" />
      <Say x={TX} y={TY - 30} w={260} start={tIvy} end={tL} size={52} center>Ivy next</Say>
    </AbsoluteFill>
  );
};

const S1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'ivy'), go = wf(scene, 0, 'go around'), end = wf(scene, 0, 'new');
  const step = (end - go) / 6;
  const kids: Kid[] = sample().map((k, i) => ({ ...k, p: (8 - i) % 8, ring: i === 0, o: i === 0 ? 1 : ease(f, i === 1 ? t0 : go + (i - 2) * step, 8) }));
  const tB = wf(scene, 2, 'twelve');
  return (
    <AbsoluteFill>
      <Confetti x={TX} y={TY} start={tB} seed={3} />
      <At x={TX} y={TY} kids={kids} over={<>
        <Padlock o={1} />
        <Curve a={cp(-1.2, 335)} b={cp(-2.9, 335)} bend={170} color={WOMAN} o={ease(f, go, 10)} w={10} />
      </>} />
      <Say x={PX} y={200} w={700} start={t0} size={52} color={WOMAN}>Ivy on the other side</Say>
      <Say x={PX} y={290} w={700} start={wf(scene, 0, 'same count')} size={52}>same count, all new</Say>
      <Eq x={PX} y={430} pre={'2 \\times 3 \\times 2 \\times 1'} full={'2 \\times 3 \\times 2 \\times 1 = 12'} a={wf(scene, 1, 'two')} b={tB} size={68} color={OK} />
      <Answer x={TX} y={TY} value="12" start={tB} chime={CHIME} />
      <Say x={PX} y={580} w={700} start={wf(scene, 2, 'choice')} size={72} color={OK}>Choice B</Say>
    </AbsoluteFill>
  );
};

// ---------- solution 2 ----------
/** A block of one couple as it reads clockwise. */
const Kind: React.FC<{ y: number; man: boolean; start: number; label: string }> = ({ y, man, start, label }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg o={ease(f, start, 10)}>
        <Couple x={1290} y={y} c={1} man={man} />
        <Curve a={{ x: man ? 1185 : 1395, y: y - 86 }} b={{ x: man ? 1395 : 1185, y: y - 86 }} bend={-1} color={man ? MAN : WOMAN} w={10} />
      </Svg>
      <Say x={1450} y={y - 30} w={430} start={start} size={48} color={man ? MAN : WOMAN}>{label}</Say>
    </>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const glue = wf(scene, 0, 'glue');
  const place = wf(scene, 2, 'one block'), need = wf(scene, 2, 'needs'), bad = need + 12, fit = wf(scene, 2, 'goes man', 1);
  const all = wf(scene, 3, 'all'), flip = wf(scene, 3, 'two ways');
  const fill = [wf(scene, 5, 'fill'), wf(scene, 5, 'three places'), wf(scene, 5, 'left')];

  let kids = sample();
  let blocks: Block[] = range(4).map((i) => ({ k: 2 * i, o: ease(f, glue + i * 12, 10) }));
  const rings: Record<number, string> = {};
  if (f >= L(2) && f < L(3)) {
    kids = [...pair(0, true, ease(f, place, 10)), ...pair(1, true, ease(f, fit, 10))];
    blocks = [{ k: 0, o: ease(f, place, 10), arrow: 1 }, { k: 2, o: ease(f, fit, 10), arrow: 1 }];
    if (f >= need && f < fit) rings[2] = MAN;
  } else if (f >= L(3) && f < L(4)) {
    const man = f < flip;
    kids = range(4).flatMap((c) => pair(c, man));
    blocks = range(4).map((i) => ({ k: 2 * i, man, arrow: ease(f, all, 10) }));
  } else if (f >= L(4)) {
    const o = [1, ...fill.map((a) => (f >= L(5) ? ease(f, a, 10) : 0))];
    kids = range(4).flatMap((c) => pair(c, true, o[c]));
    blocks = range(4).map((i) => ({ k: 2 * i, o: o[i], arrow: 1 }));
  }
  // the woman-man block that bounces off chairs 2 and 3
  const inT = ease(f, bad - 14, 14), outT = ease(f, bad + 10, 14);
  const t = inT * (1 - 0.7 * outT);
  const badO = f >= L(2) && f < fit ? ease(f, bad - 14, 6) : 0;
  const target = cp(2.5, 250);
  const bx = lerp(1300, TX + target.x + 30, t), by = lerp(640, TY + target.y, t);
  return (
    <AbsoluteFill>
      <At x={TX} y={TY} kids={kids} blocks={blocks} rings={rings} pulse={1} over={<TableLock o={ease(f, wf(scene, 4, 'fix'), 10)} />} />
      <Say x={PX} y={200} w={700} start={wf(scene, 0, 'four blocks')} end={L(1)} size={72} color={C.primary}>4 blocks</Say>
      <Say x={PX} y={170} w={700} start={L(1)} end={L(2)} size={52}>read clockwise:</Say>
      {f >= L(1) && f < L(2) && (
        <>
          <Kind y={390} man start={wf(scene, 1, 'man then')} label="man, woman" />
          <Kind y={620} man={false} start={wf(scene, 1, 'woman then')} label="woman, man" />
        </>
      )}
      <Svg o={badO}>
        <Couple x={bx} y={by} c={2} man={false} />
        <Cross x={bx + 60} y={by - 70} o={ease(f, bad, 6)} s={1.3} />
      </Svg>
      <Say x={PX} y={200} w={700} start={need} end={L(3)} size={52} color={MAN}>this chair needs a man</Say>
      <Say x={PX} y={200} w={700} start={flip} size={60}>direction: <b style={{ color: C.primary }}>2</b> ways</Say>
      <Say x={PX} y={290} w={700} start={wf(scene, 4, 'fix')} end={L(5)} size={52}>Leo's block stays put</Say>
      <Eq x={PX} y={340} pre={'3 \\times 2 \\times 1'} full={'3 \\times 2 \\times 1 = 6'} a={wf(scene, 5, 'three times')} b={wf(scene, 5, 'six')} size={68} />
      <Eq x={PX} y={490} pre={'2 \\times 6'} full={'2 \\times 6 = 12'} a={wf(scene, 6, 'two')} b={wf(scene, 6, 'twelve')} size={72} color={OK} />
      {f < L(7) && <Check x={PX} y={620} start={wf(scene, 6, 'same answer')}>Same answer!</Check>}
      <Card x={PX} y={640} w={720} start={wf(scene, 7, 'glue')} style={{ padding: '24px 34px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${C.primary}`, boxSizing: 'border-box' }}>
        Must stay together?<br />Glue first.
      </Card>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1150, top: 160, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(239,67,67,0.10)', border: `5px solid ${ERR}`, borderRadius: 999, padding: '10px 44px 10px 14px', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: ERR, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: ERR }}>{val}</div>
    </div>
  );
};

/** Four blocks as a straight row (bend = 0) or as a ring round the table (bend = 1). */
const RowRing: React.FC<{ bend: number; turn?: number; men?: boolean }> = ({ bend, turn = 0, men = true }) => {
  const pos = (i: number) => {
    const c = cp(i + turn);
    return { x: lerp(110 + i * 128 + (i >> 1) * 20, TX + c.x, bend), y: lerp(TY, TY + c.y, bend) };
  };
  return (
    <Svg>
      <circle cx={TX} cy={TY} r={150} fill="#efe3cf" stroke="#d9c4a1" strokeWidth={8} opacity={bend} />
      {range(4).map((c) => {
        const a = pos(2 * c), b = pos(2 * c + 1);
        return <path key={c} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke="#8d9ab3" strokeOpacity={0.35} strokeWidth={116} strokeLinecap="round" />;
      })}
      {range(8).map((i) => {
        const p = pos(i);
        return <Disc key={i} c={i >> 1} m={(i % 2 === 0) === men} x={p.x} y={p.y} />;
      })}
    </Svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  // A: one direction, then the other
  const turnA = wf(scene, 1, 'turn');
  const manA = f < turnA + 6;
  // C: row, then ring
  const bendAt = wf(scene, 3, 'around');
  const bend = ease(f, bendAt, 24);
  const sp = [0, 1, 2].map((i) => wf(scene, 3, 'spins') - 12 + i * 14);
  const turn = spin(f, sp, 12, 2);
  const count = 1 + sp.filter((a) => f >= a + 6).length;
  // E: each block on its own
  const ind = wf(scene, 5, 'each couple');
  const pats = [[1, 1, 1, 1], [1, 0, 1, 1], [0, 1, 1, 0], [1, 0, 0, 1], [0, 1, 0, 1]];
  const step = Math.min(pats.length - 1, Math.max(0, Math.floor((f - ind) / 18) + 1));
  const forced = wf(scene, 6, 'forces');
  const dirs = f >= L(6) ? (f >= forced ? [1, 1, 1, 1] : [0, 1, 1, 1]) : pats[f >= ind ? step : 0];
  const clash = cp(1.5);
  return (
    <AbsoluteFill>
      <TrapHead letter="A" val="6" start={L(0)} end={L(2)} />
      <TrapHead letter="C" val="24" start={L(2)} end={L(4)} />
      <TrapHead letter="D" val="48" start={L(4)} end={L(5)} />
      <TrapHead letter="E" val="96" start={L(5)} />
      {f < L(2) && <At x={TX} y={TY} kids={range(4).flatMap((c) => pair(c, manA))} blocks={blocks4({ man: manA, arrow: 1 })} />}
      <Say x={1150} y={330} w={720} start={wf(scene, 0, 'only one')} end={L(1)} size={56} color={ERR}>only one direction</Say>
      <Say x={1150} y={330} w={720} start={turnA} end={L(2)} size={56} color={WOMAN}>woman, then man</Say>
      <Say x={1150} y={440} w={720} start={wf(scene, 1, 'six more')} end={L(2)} size={60}><b style={{ color: OK }}>6 more</b> seatings</Say>
      {f >= L(2) && f < L(4) && <RowRing bend={bend} turn={turn} />}
      <Say x={1150} y={330} w={720} start={wf(scene, 2, 'lined up')} end={L(3)} size={56} color={ERR}>blocks in a row</Say>
      <Eq x={1150} y={330} pre={'4 \\times 3 \\times 2 \\times 1'} full={'4 \\times 3 \\times 2 \\times 1 = 24'} a={wf(scene, 3, 'four')} b={wf(scene, 3, 'twenty-four')} end={L(4)} size={64} color={ERR} />
      <Say x={1150} y={480} w={720} start={sp[0]} end={L(4)} size={56}>rows for this ring: <b style={{ color: C.primary, fontSize: 80 }}>{count}</b></Say>
      <Say x={1150} y={620} w={720} start={wf(scene, 3, 'order')} end={L(4)} size={52} color={ERR}>4 rows = 1 ring order</Say>
      {f >= L(4) && f < L(5) && <RowRing bend={0} men={f < wf(scene, 4, 'both') || f >= wf(scene, 4, 'two times')} />}
      <Svg o={ease(f, wf(scene, 4, 'row mistake'), 8) * (1 - ease(f, L(5), 8))}>
        <Cross x={620} y={320} s={2} />
      </Svg>
      <Say x={1150} y={330} w={720} start={wf(scene, 4, 'row mistake')} end={L(5)} size={56} color={ERR}>still a row, not a ring</Say>
      <Eq x={1150} y={470} pre={'2 \\times 24 = 48'} a={wf(scene, 4, 'two times')} end={L(5)} size={68} color={ERR} />
      {f >= L(5) && <At x={TX} y={TY} kids={dirs.flatMap((d, c) => pair(c, d === 1))} blocks={dirs.map((d, c) => ({ k: 2 * c, man: d === 1, arrow: 1 }))} over={
        <Cross x={clash.x * 1.0} y={clash.y * 1.0} s={1.5} o={f >= L(6) && f < forced ? ease(f, wf(scene, 6, 'but'), 8) : 0} />
      } />}
      <Say x={1150} y={320} w={720} start={ind} end={L(6)} size={56} color={ERR}>each block flips alone?</Say>
      <Eq x={1150} y={440} pre={'16 \\times 6'} full={'16 \\times 6 = 96'} a={wf(scene, 5, 'sixteen')} b={wf(scene, 5, 'times six')} end={L(6)} size={68} color={ERR} />
      <Eq x={1150} y={320} pre={'2 \\times 2 \\times 2 \\times 2 = 16'} a={wf(scene, 6, 'two')} size={60} />
      <Say x={1150} y={460} w={720} start={wf(scene, 6, 'but')} end={forced} size={52} color={ERR}>two men side by side!</Say>
      <Say x={1150} y={460} w={720} start={forced} size={52} color={OK}>one direction forces all</Say>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const R6 = 290;
const Legend: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <Svg o={o}>
    {range(6).map((c) => <Couple key={c} x={x + (c % 2) * 240} y={y + Math.floor(c / 2) * 120} c={c} s={0.9} />)}
  </Svg>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rules = wf(scene, 0, 'three rules');
  return (
    <AbsoluteFill>
      <At x={600} y={480} n={12} R={R6} named={false} />
      <Say x={1100} y={160} w={750} start={-1} size={84} color={C.primary} weight={900}>Your turn!</Say>
      <Legend x={1220} y={340} o={ease(f, wf(scene, 0, 'six couples'), 10) * (1 - ease(f, rules - 8, 8))} />
      <Say x={1100} y={720} w={750} start={wf(scene, 0, 'twelve')} end={rules - 8} size={56}>12 chairs</Say>
      <Chip x={1060} y={300} w={800} start={rules} num="1" size={48}>man, woman, man, woman</Chip>
      <Chip x={1060} y={420} w={800} start={wf(scene, 0, 'are')} num="2" size={48}>partners side by side</Chip>
      <Chip x={1060} y={540} w={800} start={wf(scene, 0, 'same')} num="3" size={48}>a spin = the same seating</Chip>
      <Say x={1100} y={680} w={750} start={wf(scene, 1, 'how many')} size={64} color={C.primary}>How many seatings?</Say>
    </AbsoluteFill>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={80} y={150} w={1760} start={-10} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px', boxSizing: 'border-box' }}>
      Six couples, twelve chairs. Men and women alternate, partners sit together, and spins count as the same. How many seatings?
    </Card>
    <At x={470} y={610} k={0.66} n={12} R={R6} named={false} />
    <Legend x={880} y={500} />
    <Countdown scene={scene} seconds={5} x={1550} y={620} tick={TICK} />
  </AbsoluteFill>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fuse = wf(scene, 0, 'glue'), dir = wf(scene, 0, 'two directions');
  const L1 = at(scene, 1, 0);
  const others = wf(scene, 1, 'five other'), places = wf(scene, 1, 'places');
  const tA = wf(scene, 3, 'two hundred');
  const o = range(6).map((i) => {
    if (i === 0 || f < L1) return 1;
    // the other five leave after the lock, then fill the five places one by one
    return 1 - ease(f, L1 + 10, 10) + ease(f, others + (i - 1) * 9, 8);
  }).map((v) => Math.min(1, v));
  const kids = range(6).flatMap((c) => pair(c, true, o[c]));
  const blocks = range(6).map((i) => ({ k: 2 * i, o: o[i] * ease(f, fuse + i * 6, 8), arrow: ease(f, wf(scene, 0, 'same'), 10) }));
  return (
    <AbsoluteFill>
      <Confetti x={600} y={465} start={tA} seed={5} />
      <At x={600} y={465} n={12} R={R6} named={false} kids={kids} blocks={blocks} over={<TableLock r={146} n={12} o={ease(f, wf(scene, 1, 'fix'), 10) * (1 - ease(f, tA - 6, 6))} />} />
      <Say x={1100} y={180} w={760} start={dir} size={60}>direction: <b style={{ color: C.primary }}>2</b> ways</Say>
      <Say x={1100} y={300} w={760} start={places} end={at(scene, 2, 0)} size={56}>5 blocks, 5 places</Say>
      <Eq x={1100} y={310} pre={'5 \\times 4 \\times 3 \\times 2 \\times 1'} full={'5 \\times 4 \\times 3 \\times 2 \\times 1 = 120'} a={wf(scene, 2, 'five')} b={wf(scene, 2, 'one hundred')} size={58} />
      <Eq x={1100} y={460} pre={'120 \\times 2'} full={'120 \\times 2 = 240'} a={wf(scene, 2, 'double')} b={tA} size={72} color={OK} />
      <Answer x={600} y={465} value="240" start={tA} chime={CHIME} />
      <Say x={1100} y={600} w={760} start={tA + 8} size={64} color={OK}>240 seatings</Say>
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.05), a1 = at(scene, 1, 0.05);
  const flip = wf(scene, 1, 'direction');
  const man = f < flip + 6;
  return (
    <AbsoluteFill>
      <Card x={90} y={200} w={1060} start={a0} style={{ padding: '26px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${C.primary}`, boxSizing: 'border-box' }}>
        Round table: fix one person's seat, and no more spins.
      </Card>
      <Card x={90} y={460} w={1060} start={a1} style={{ padding: '26px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${MAN}`, boxSizing: 'border-box' }}>
        Which choices are free? Here, one direction sets the whole table.
      </Card>
      <At x={1540} y={440} k={0.78} kids={range(4).flatMap((c) => pair(c, man, 1, man ? 2 * c : 2 * c - 1))} blocks={blocks4({ man, arrow: ease(f, a1, 10) }).map((b) => ({ ...b, k: man ? b.k : b.k - 1 }))} over={<TableLock p={0} o={ease(f, a0, 10)} />} />
      <SignOff start={at(scene, 2, 0.1)} text="Save me a seat!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fix': S1Fix,
  'sol1-chairs': S1Chairs,
  'sol1-count': S1Count,
  sol2: S2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Sit by</span>, <span key="b">your</span>, <span key="c" style={{ color: ERR }}>partner!</span>]}>
    <svg viewBox="-330 -330 660 660" style={{ width: '100%', height: '100%' }}>
      <TableG kids={sample()} blocks={blocks4()} named={false} />
    </svg>
  </ThumbFrame>
);
