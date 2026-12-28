import { Audio, AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  BOY, CHIME, Card, type ChairSt, Chip, Cross, Curve, Disc, ERR, Eq, GIRL, Lock, LinkIcon, type KidSt, OK, SLUG, Say, SpinArrow, TICK, TableAt, TableG, cp, range, spin, win, Chair,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const RAW: Record<string, unknown> = WORDS;
const wordsOf = (s: Scene, i: number): [string, number][] => {
  const v = RAW[`${s.id}:${i}`];
  if (!Array.isArray(v)) throw new Error(`no words for line ${i} of ${s.id}`);
  return v.flatMap((e) => {
    if (!Array.isArray(e) || typeof e[0] !== 'string' || typeof e[1] !== 'number') throw new Error(`bad words entry in ${s.id}:${i}`);
    const fr: number = e[1];
    return e[0].split('-').map((p): [string, number] => [p, fr]);
  });
};
/** Scene-relative frame where spoken `phrase` starts in line i (`skip` = which word of the phrase). Throws if not spoken. */
const wt = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = wordsOf(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`wt: "${phrase}" not spoken in line ${i} of ${s.id}`);
};

const NAMES = ['Tom', 'Sue', 'Max', 'Ivy', 'Sam', 'Kim', 'Ben', 'Joy', 'Dan', 'Mia'];
const isBoy = (n: string) => ['Tom', 'Max', 'Sam', 'Ben', 'Dan'].includes(n);
const kid = (n: string, p: number, extra: Partial<KidSt> = {}): KidSt => ({ n, boy: isBoy(n), p, ...extra });
/** Sample seating Tom0 Sue1 Max2 Ivy3 Sam4 Kim5 Ben6 Joy7 Dan8 Mia9, spun by r chairs. */
const seat0 = (r = 0, ring = false, o = 1): KidSt[] => NAMES.map((n, k) => kid(n, k + r, { ring: ring && k < 2, o }));
const ringsAll = (): ChairSt[] => range(10).map((k) => ({ ring: k % 2 === 0 ? BOY : GIRL }));
const scr = (tx: number, ty: number, p: number) => ({ x: tx + cp(p).x, y: ty + cp(p).y });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const NOTE = '#ec4899';

const TX = 560, TY = 490; // table centre in the solution scenes
const PX = 1040; // right panel left edge
const ROWS = [180, 290, 400, 510, 620];
const FULL = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Badge: React.FC<{ tx: number; ty: number; p: number; n: string; o: number; color?: string }> = ({ tx, ty, p, n, o, color = C.ink }) => {
  if (o < 0.01) return null;
  const q = scr(tx, ty, p);
  return (
    <g transform={`translate(${q.x + 54} ${q.y - 54})`} opacity={o}>
      <circle r={34} fill={color} stroke="#fff" strokeWidth={4} />
      <text y={2} fontSize={50} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{n}</text>
    </g>
  );
};
const Padlock: React.FC<{ o: number; s?: number }> = ({ o, s = 1 }) => <Lock x={94} y={-338} o={o} s={s} />;
const Link01: React.FC<{ p?: number; o?: number; strike?: boolean; s?: number }> = ({ p = 0, o = 1, strike, s = 1 }) => (
  <LinkIcon x={cp(p + 0.5).x} y={cp(p + 0.5).y} s={s} o={o} strike={strike} color={NOTE} />
);

const AnswerBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 140, top: y - 140, width: 280, height: 280, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};
const CheckRow: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, opacity: o }}>
      <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

// ---------- question text ----------
const QCard: React.FC<{ m?: (number | undefined)[] }> = ({ m = [] }) => {
  const M = ({ i, children }: { i: number; children: React.ReactNode }) => (m[i] === undefined ? <>{children}</> : <Mark on={m[i] ?? 0}>{children}</Mark>);
  return (
    <Card x={100} y={150} w={1100} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      <M i={0}>Five boys</M>, including Tom, and <M i={1}>five girls</M>, including Sue, sit at a round table with <M i={2}>ten chairs</M>. <M i={3}>No two girls sit next to each other</M>, and <M i={4}>Tom and Sue sit next to each other</M>. <M i={5}>Seatings that differ only by a rotation are the same</M>. <M i={6}>How many seatings are possible?</M>
    </Card>
  );
};

const CHOICES = ['576', '1,152', '2,304', '2,880', '14,400'];
const ChoiceRow: React.FC<{ x: number; y: number; hi?: number[]; hiEnd?: number }> = ({ x, y, hi = [], hiEnd = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const a = hi[i] ?? 1e9;
        const b = i + 1 < hi.length ? hi[i + 1] : hiEnd;
        const on = f >= a && f < b ? ease(f, a, 8) : 0;
        return (
          <div key={i} style={{ background: on > 0 ? C.primarySoft : C.card, border: `4px solid ${on > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * on})` }}>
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
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const r = spin(f, [t(0.2), t(0.42)]);
  return (
    <Bg>
      <TableAt cx={620} cy={480} kids={seat0(r, true)} label="10 chairs" labelSize={56} labelO={win(f, -1)} over={<Link01 p={r} />} />
      <Say x={1150} y={440} start={t(0.5)} size={76} color={OK} w={700}>same seating!</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [wt(scene, 0, 'five boys'), wt(scene, 0, 'five girls'), wt(scene, 0, 'ten chairs'), wt(scene, 1, 'no two girls'), wt(scene, 1, 'tom and sue'), wt(scene, 2, 'seatings that'), wt(scene, 2, 'how many')];
  const hi = ['five hundred', 'one thousand', 'two thousand three', 'two thousand eight', 'fourteen thousand'].map((p) => wt(scene, 3, p));
  const r = spin(f, [wt(scene, 2, 'rotation')]);
  const ringOn = ease(f, wt(scene, 1, 'tom and sue'), 10);
  return (
    <Bg>
      <QCard m={m} />
      <ChoiceRow x={100} y={690} hi={hi} hiEnd={at(scene, 3, 0.99)} />
      <TableAt cx={1550} cy={480} kids={seat0(r).map((k, i) => (i < 2 ? { ...k, ring: ringOn > 0.5 } : k))} over={<Link01 p={r} o={ringOn} />} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wt(scene, 0, 'one'), a2 = wt(scene, 0, 'two'), a3 = at(scene, 1, 0.02);
  const r = spin(f, [wt(scene, 1, 'spin the table', 2) + 6]);
  return (
    <Bg>
      <Chip x={100} y={190} w={1000} start={a1} num="1" size={52}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 26 }}>
          no girl beside a girl
          <svg width={170} height={64} viewBox="0 0 170 64">
            <circle cx={30} cy={32} r={24} fill={GIRL} /><circle cx={100} cy={32} r={24} fill={GIRL} />
            <path d="M52 32 H78" stroke={ERR} strokeWidth={8} strokeLinecap="round" />
            <path d="M130 10 L160 54 M160 10 L130 54" stroke={ERR} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </span>
      </Chip>
      <Chip x={100} y={330} w={1000} start={a2} num="2" size={52}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>
          Tom beside Sue
          <svg width={70} height={64} viewBox="-35 -32 70 64"><LinkIcon x={0} y={0} s={1} color={NOTE} /></svg>
        </span>
      </Chip>
      <Chip x={100} y={470} w={1000} start={a3} num="3" size={52}>a spin = the same seating</Chip>
      <TableAt cx={1455} cy={490} kids={seat0(r, true)} over={<><Link01 p={r} /><SpinArrow o={ease(f, a3, 14)} r={375} /></>} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <ChoiceRow x={100} y={690} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-pattern ----------
const S1Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const aEnd = wt(scene, 3, 'girl boy girl boy');
  const bEnd = at(scene, 3, 0.97);
  const arr = range(5).map((i) => at(scene, 1, 0.2 + i * 0.11));
  const lit = (k: number) => (k % 2 === 0 ? ease(f, l2 + 4 + (k / 2) * 5, 10) : 0);
  const kids: KidSt[] = range(10).map((k) => ({ n: String(k), boy: k % 2 === 0, p: k, o: k % 2 === 0 ? (f < l1 ? 0.3 : lerp(0.3, 1, lit(k))) : 1 }));
  const chairs: ChairSt[] = range(10).map((k) => {
    const a = aEnd + ((bEnd - aEnd) * 0.85 * ((k + 9) % 10)) / 9;
    return { ring: f >= a ? (k % 2 === 0 ? BOY : GIRL) : undefined };
  });
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} names={false} kids={f < l3 ? kids : kids.map((k) => ({ ...k, o: 1 }))} chairs={chairs}
        over={
          <>
            {range(5).map((i) => {
              const g = 2 * i + 1;
              const o = ease(f, arr[i], 8) * (1 - ease(f, l2, 8));
              return <Curve key={i} a={cp(g + 0.15, 285)} b={cp(g + 0.85, 285)} bend={-34} color={C.ink} w={9} o={o} />;
            })}
          </>
        }
      />
      <Chip x={PX} y={200} w={800} start={wt(scene, 0, 'rule one')} num="1" size={56}>no girl beside a girl</Chip>
      <Say x={PX} y={360} w={820} start={wt(scene, 1, 'it holds')} end={l2} size={56} color={BOY}>not a girl, so a boy</Say>
      <Say x={PX} y={360} w={820} start={wt(scene, 2, 'five girls')} size={64} color={C.ink}>5 girls → 5 boys</Say>
    </Bg>
  );
};

// ---------- sol1-fix ----------
const S1Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = spin(f, [at(scene, 1, 0.3), at(scene, 1, 0.45), at(scene, 1, 0.6), at(scene, 1, 0.75)], 14);
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0);
  const fadeOthers = 1 - ease(f, wt(scene, 2, 'never spin'), 14);
  const kids: KidSt[] = NAMES.map((n, k) => kid(n, k + 6 + r, { ring: n === 'Tom', o: ease(f, l1, 10) * (n === 'Tom' || f < l2 ? 1 : fadeOthers) }));
  const lockOn = f >= l2 ? ease(f, wt(scene, 2, 'put tom'), 10) : 0;
  const tomStart = f < l1 ? ease(f, wt(scene, 0, 'tom'), 12) : 0;
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} kids={kids} over={<Padlock o={lockOn} />}>
        <Disc n="Tom" boy x={1500} y={450} s={1.6} o={tomStart * (f < l1 ? 1 : 0)} ring />
      </TableAt>
      <Say x={PX} y={200} w={800} start={wt(scene, 0, 'who goes first')} end={l1 - 4} size={60}>Seat Tom first</Say>
      <Say x={PX} y={230} w={820} start={l1 + 8} end={l2} size={56} color={C.primary}>spin until Tom is on top</Say>
      <Chip x={PX} y={360} w={700} start={wt(scene, 2, 'takes care')} size={52} color={OK}>rotations: done ✓</Chip>
    </Bg>
  );
};

// ---------- sol1-chairs ----------
const S1Chairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wt(scene, 0, 'two chairs');
  const b = wt(scene, 1, "five girls'");
  const chairs: ChairSt[] = range(10).map((k) => {
    if (k === 1 || k === 9) return { ring: f >= a ? GIRL : undefined, pulse: ease(f, a, 12) };
    if (k === 0) return { ring: BOY };
    return { ring: f >= b + 6 ? (k % 2 === 0 ? BOY : GIRL) : undefined };
  });
  const gi = ease(f, a, 12);
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} kids={[kid('Tom', 0, { ring: true })]} chairs={chairs} label="10 chairs" labelSize={52} labelO={ease(f, wt(scene, 1, 'ten chairs'), 10)} over={<Padlock o={1} />}>
        {[1, 9].map((k) => {
          const q = scr(TX, TY, k);
          return <circle key={k} cx={q.x} cy={q.y} r={24} fill={GIRL} opacity={0.75 * gi * (1 - ease(f, b + 6, 8))} />;
        })}
      </TableAt>
      <Say x={PX} y={200} w={820} start={a} size={52} color={GIRL}>girls' chairs beside Tom</Say>
      <Say x={PX} y={340} w={820} start={b} size={58} color={GIRL}><b style={{ fontSize: 72 }}>5</b> girls' chairs</Say>
      <Say x={PX} y={450} w={820} start={wt(scene, 1, "five boys'")} size={58} color={BOY}><b style={{ fontSize: 72 }}>5</b> boys' chairs</Say>
      <Say x={PX} y={550} w={820} start={wt(scene, 1, "counting tom's")} size={52} color={C.muted}>Tom's chair included</Say>
    </Bg>
  );
};

// ---------- sol1-count ----------
const S1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  const h0 = wt(scene, 0, 'sue goes');
  const hl = wt(scene, 0, 'left'), hr = wt(scene, 0, 'right');
  const h2 = wt(scene, 0, 'two choices');
  const l1 = at(scene, 1, 0), l3 = at(scene, 3, 0);
  let zp = 1;
  if (f >= hr) zp = 9;
  if (f >= h2) zp = 1;
  const glow = f >= hl && f < l1 ? 1 : 0;
  const girls = [['Ivy', 3, wt(scene, 1, 'the first')], ['Kim', 5, wt(scene, 1, 'then three')], ['Joy', 7, wt(scene, 1, 'then two')], ['Mia', 9, wt(scene, 1, 'then one')]] as const;
  const boys = [['Max', 2, wt(scene, 3, 'other boys')], ['Sam', 4, wt(scene, 3, 'fill')], ['Ben', 6, wt(scene, 3, 'four empty')], ['Dan', 8, wt(scene, 3, 'the same way')]] as const;
  const sitAt = (n: string, p: number, a: number, w: number, y: number, o0: number) => {
    const t = ease(f, a - 12, 16);
    const q = scr(TX, TY, p);
    return <Disc key={n} n={n} boy={isBoy(n)} x={lerp(PX + 40 + w * 130, q.x, t)} y={lerp(y, q.y, t)} o={ease(f, o0, 10)} />;
  };
  const ghost = f >= h0 && f < l1 ? (zp === 1 ? 9 : 1) : f >= l1 && f < girls[3][2] ? 9 : -1;
  const ghostO = f >= l1 ? 0.35 * (1 - ease(f, girls[3][2], 6)) : 0.35;
  const doneAt = wt(scene, 5, 'choice');
  return (
    <Bg>
      <Confetti x={TX} y={TY} start={doneAt} seed={3} />
      <TableAt cx={TX} cy={TY} kids={[kid('Tom', 0, { ring: true })]} chairs={chairs.map((c, k) => ((k === 1 || k === 9) && glow ? { ...c, pulse: 1 } : c))} over={<Padlock o={1} />}>
        {f >= h0 && <Disc n="Sue" boy={false} x={scr(TX, TY, zp).x} y={scr(TX, TY, zp).y} ring o={ease(f, h0, 8)} glow={!!glow} />}
        {ghost >= 0 && <Disc n="Sue" boy={false} x={scr(TX, TY, ghost).x} y={scr(TX, TY, ghost).y} o={ghostO} />}
        {f >= l1 && f < girls[3][2] + 6 && <text x={scr(TX, TY, 9).x - 66} y={scr(TX, TY, 9).y + 16} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="end" opacity={ghostO / 0.35}>or here</text>}
        {girls.map(([n, p, a], i) => sitAt(n, p, a, i, 725, l1))}
        {boys.map(([n, p, a], i) => sitAt(n, p, a, i, 815, l3))}
        {girls.map(([n, p, a], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(4 - i)} o={ease(f, a - 6, 8)} color={GIRL} />)}
        {boys.map(([n, p, a], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(4 - i)} o={ease(f, a - 6, 8)} color={BOY} />)}
      </TableAt>
      <Eq x={PX} y={ROWS[0]} pre={'\\text{Sue: } 2'} a={wt(scene, 0, 'two choices')} />
      <Eq x={PX} y={ROWS[1]} pre={'\\text{girls: } 4 \\times 3 \\times 2 \\times 1'} full={'\\text{girls: } 4 \\times 3 \\times 2 \\times 1 = 24'} a={wt(scene, 2, 'four times')} b={wt(scene, 2, 'twenty four')} />
      <Eq x={PX} y={ROWS[2]} pre={'\\text{boys: } 4 \\times 3 \\times 2 \\times 1'} full={'\\text{boys: } 4 \\times 3 \\times 2 \\times 1 = 24'} a={wt(scene, 3, 'other boys')} b={wt(scene, 3, 'twenty four again')} />
      <Eq x={PX} y={ROWS[3]} pre={'24 \\times 24'} full={'24 \\times 24 = 576'} a={wt(scene, 4, 'twenty')} b={wt(scene, 4, 'five hundred')} />
      <Eq x={PX} y={ROWS[4]} pre={'2 \\times 576 = \\text{?}'} full={'2 \\times 576 = 1{,}152'} a={wt(scene, 4, 'double it')} b={wt(scene, 5, 'one thousand')} color={OK} />
      <AnswerBadge x={TX} y={TY} value="1,152" start={doneAt} />
      <Say x={PX} y={740} w={760} start={doneAt} size={64} color={OK}>1,152: choice B</Say>
    </Bg>
  );
};

// ---------- sol2 ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  const boys = [['Max', 2, at(scene, 1, 0.05)], ['Sam', 4, at(scene, 1, 0.25)], ['Ben', 6, at(scene, 1, 0.45)], ['Dan', 8, at(scene, 1, 0.65)]] as const;
  const girls = [['Sue', 1, wt(scene, 2, 'five times')], ['Ivy', 3, wt(scene, 2, 'four times')], ['Kim', 5, wt(scene, 2, 'three times')], ['Joy', 7, wt(scene, 2, 'two times')], ['Mia', 9, wt(scene, 2, 'times one', 1)]] as const;
  const l4 = at(scene, 4, 0), l5 = at(scene, 5, 0), l6 = at(scene, 6, 0), l7 = at(scene, 7, 0), l8 = at(scene, 8, 0), l9 = at(scene, 9, 0);
  const barsIn = [wt(scene, 4, 'in those'), wt(scene, 4, 'each of'), wt(scene, 4, 'the five'), wt(scene, 4, 'holds'), wt(scene, 4, 'equally')];
  const sw = [wt(scene, 5, 'swap'), wt(scene, 5, 'another chair'), wt(scene, 5, 'matching')];
  const swapT = [sw[0] + 4, sw[1] + 4];
  let pos: Record<string, number> = { Sue: 1, Ivy: 3, Kim: 5 };
  if (f >= swapT[0]) pos = { Sue: 3, Ivy: 1, Kim: 5 };
  if (f >= swapT[1]) pos = { Sue: 5, Ivy: 1, Kim: 3 };
  const arrowFor = (a: number, from: number, to: number) => <Curve a={cp(from, 215)} b={cp(to, 215)} bend={-70} color={C.primary} o={ease(f, a - 10, 8) * (1 - ease(f, a + 8, 8))} w={9} />;
  const keep = ease(f, wt(scene, 7, 'beside tom'), 10);
  const showShare = ease(f, wt(scene, 6, 'five hundred'), 10);
  const barOut = ease(f, l9, 10);
  const barChair = f >= l4 && f < l5 ? barsIn.filter((a) => f >= a).length - 1 : -1;
  const chairsOut: ChairSt[] = chairs.map((c, k) => {
    const gi = [1, 3, 5, 7, 9].indexOf(k);
    const hl = f >= l7 ? ((k === 1 || k === 9) ? keep : 0) : barChair === gi && gi >= 0 ? 1 : 0;
    return { ...c, pulse: hl };
  });
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} chairs={chairsOut}
        kids={[
          kid('Tom', 0, { ring: true }),
          ...boys.map(([n, p, a]) => kid(n, p, { o: ease(f, a, 10) })),
          ...girls.map(([n, p, a]) => kid(n, n in pos ? pos[n] : p, { o: ease(f, a, 10), ring: n === 'Sue' && f >= l5 })),
        ]}
        over={<><Padlock o={1} /><Link01 p={0} strike o={ease(f, at(scene, 0, 0.3), 10) * (1 - ease(f, l4, 10))} /></>}
      >
        {girls.map(([n, p, a], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(5 - i)} o={ease(f, a, 8) * (1 - ease(f, l4, 8))} color={GIRL} />)}
        {[arrowFor(swapT[0], 1, 3), arrowFor(swapT[1], 3, 5)].map((a, i) => <g key={i} transform={`translate(${TX} ${TY})`}>{a}</g>)}
        <g opacity={1 - barOut}>
          {range(5).map((i) => {
            const t = ease(f, barsIn[i], 14);
            const green = f >= l7 ? (i === 0 || i === 4 ? C.green : '#b6bccb') : C.violet;
            return (
              <g key={i} opacity={t}>
                <rect x={PX + i * 165} y={470 - 170 * t} width={130} height={170 * t} rx={14} fill={green} />
                <text x={PX + i * 165 + 65} y={360} fontSize={50} fontWeight={800} fill="#fff" textAnchor="middle" opacity={ease(f, barsIn[i] + 8, 8)}>Sue</text>
                <text x={PX + i * 165 + 65} y={436} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" opacity={showShare}>576</text>
              </g>
            );
          })}
        </g>
      </TableAt>
      <Say x={PX} y={ROWS[0]} w={760} start={at(scene, 0, 0.3)} end={l4} size={52} color={C.muted}>no Sue rule</Say>
      <Eq x={PX} y={ROWS[1]} pre={'\\text{boys: } 24'} a={wt(scene, 1, 'twenty four')} end={l4} />
      <Eq x={PX} y={ROWS[2]} pre={'5 \\times 4 \\times 3 \\times 2 \\times 1'} full={'5 \\times 4 \\times 3 \\times 2 \\times 1 = 120'} a={girls[0][2]} b={wt(scene, 2, 'one hundred')} end={l4} />
      <Eq x={PX} y={ROWS[3]} pre={'24 \\times 120'} full={'24 \\times 120 = 2{,}880'} a={wt(scene, 3, 'twenty')} b={wt(scene, 3, 'two thousand')} end={l4} />
      <Say x={PX} y={600} w={800} start={sw[2]} end={l6} size={54} color={C.primary}>matching seating</Say>
      <Eq x={PX} y={ROWS[0]} pre={'2{,}880 \\div 5'} full={'2{,}880 \\div 5 = 576'} a={wt(scene, 6, 'split')} b={wt(scene, 6, 'five hundred')} end={l8} />
      <Eq x={PX} y={ROWS[0]} pre={'2 \\times 576'} full={'2 \\times 576 = 1{,}152'} a={wt(scene, 8, 'two times')} b={wt(scene, 8, 'one thousand')} end={l9} color={OK} />
      <CheckRow x={PX} y={600} start={wt(scene, 8, 'same answer')}>Same answer!</CheckRow>
      <Card x={PX} y={ROWS[0] + 20} w={830} start={l9 + 2} style={{ padding: '26px 34px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${C.primary}` }}>
        Equally likely spots? Count without the rule, then take the share.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: 170, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(239,67,67,0.10)', border: `5px solid ${ERR}`, borderRadius: 999, padding: '10px 44px 10px 14px', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: ERR, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: ERR }}>{val}</div>
    </div>
  );
};
const big = (ks: KidSt[]): KidSt[] => ks.map((k) => ({ ...k, s: 1.2 }));
const patt = (oddGirls: boolean): ChairSt[] => range(10).map((k) => ({ ring: (k % 2 === 1) === oddGirls ? GIRL : BOY }));

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const win1 = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const mirror: KidSt[] = NAMES.map((n, k) => kid(n, (10 - k) % 10));
  const oneSide = wt(scene, 0, 'one side');
  const spinAt = [wt(scene, 7, 'two'), wt(scene, 7, 'four'), wt(scene, 7, 'six'), wt(scene, 7, 'eight')];
  const r7 = spin(f, spinAt, 14, 2) + spin(f, [wt(scene, 8, "that's why")], 14, 2) * 1;
  const cnt7 = spinAt.filter((a) => f >= a + 6).length;
  const lockAt = wt(scene, 8, 'fix');
  const tomAt = wt(scene, 3, 'tom sits');
  const crossO = ease(f, wt(scene, 3, "girls' chairs"), 10);
  return (
    <Bg>
      <TrapHead letter="A" val="576" start={wt(scene, 0, 'choice')} end={L(2)} />
      <TrapHead letter="C" val="2,304" start={wt(scene, 2, 'choice')} end={L(4)} />
      <TrapHead letter="D" val="2,880" start={wt(scene, 4, 'choice')} end={L(5)} />
      <TrapHead letter="E" val="14,400" start={wt(scene, 5, 'choice')} />
      {/* L0 */}
      <TableAt cx={TX} cy={TY} o={win1(-1, L(1))} kids={[kid('Tom', 0, { ring: true }), kid('Sue', 1, { ring: true })]} chairs={range(10).map((k) => (k === 9 ? { ring: ERR, pulse: ease(f, oneSide, 10) } : {}))}>
        <g opacity={ease(f, oneSide, 10)}><Cross x={scr(TX, TY, 9).x} y={scr(TX, TY, 9).y} /></g>
      </TableAt>
      <Say x={PX} y={440} w={820} start={oneSide} end={L(1)} size={52} color={ERR}>forgot Sue's other side</Say>
      <Eq x={PX} y={330} pre={'24 \\times 24 = 576'} a={wt(scene, 0, 'five hundred')} end={L(1)} color={ERR} />
      {/* L1 */}
      <TableAt cx={270} cy={490} k={0.7} o={win1(L(1), L(2))} kids={big(seat0(0, true))} />
      <TableAt cx={775} cy={490} k={0.7} o={win1(L(1), L(2))} kids={big(mirror.map((k, i) => ({ ...k, ring: i < 2 })))} />
      <svg viewBox="0 0 1920 1080" style={{ ...FULL, opacity: win1(L(1), L(2)) }}><path d="M522 260 V730" stroke={C.muted} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" /></svg>
      <Say x={522} y={760} w={760} center start={wt(scene, 1, 'mirror')} end={L(2)} size={56} color={ERR}>mirror ≠ spin</Say>
      <Eq x={PX} y={330} pre={'1{,}152 \\div 2 = 576'} a={wt(scene, 1, 'halving')} end={L(2)} color={ERR} />
      <Say x={PX} y={470} w={840} start={wt(scene, 1, 'only rotations')} end={L(2)} size={52} color={OK}>only rotations count here</Say>
      {/* L2-L3 */}
      <TableAt cx={270} cy={490} k={0.7} o={win1(L(2), L(4))} chairs={patt(true)} kids={f >= tomAt ? big([kid('Tom', 0, { ring: true })]) : []} />
      <TableAt cx={775} cy={490} k={0.7} o={win1(L(2), L(4))} chairs={patt(false)} kids={f >= tomAt ? big([kid('Tom', 0, { ring: true })]) : []} over={<g opacity={crossO}><Cross x={100} y={-345} s={1.4} /></g>} />
      <Eq x={PX} y={330} pre={'2 \\times 1{,}152 = 2{,}304'} a={wt(scene, 2, 'doubled')} end={L(4)} color={ERR} />
      <Say x={PX} y={470} w={840} start={wt(scene, 2, 'which chairs')} end={L(3)} size={52} color={ERR}>2 chair patterns</Say>
      <Say x={PX} y={470} w={840} start={wt(scene, 3, "girls' chairs")} end={L(4)} size={52} color={OK}>girls' chairs are set</Say>
      {/* L4 */}
      <TableAt cx={TX} cy={TY} o={win1(L(4), L(5))} kids={[kid('Tom', 0, { ring: true }), kid('Sue', 5, { ring: true })]} />
      <Eq x={PX} y={330} pre={'24 \\times 120 = 2{,}880'} a={wt(scene, 4, 'forgot')} end={L(5)} color={ERR} />
      <Say x={PX} y={470} w={840} start={wt(scene, 4, 'forgot')} end={L(5)} size={52} color={ERR}>no Tom–Sue rule</Say>
      {/* L5-L6 */}
      <TableAt cx={TX} cy={TY} o={win1(L(5), L(7))} chairs={patt(true)} />
      <Say x={PX} y={470} w={840} start={wt(scene, 5, 'five set')} end={L(7)} size={52} color={ERR}>5 + 5 set chairs</Say>
      <Eq x={PX} y={330} pre={'120 \\times 120 = 14{,}400'} a={wt(scene, 6, 'one hundred twenty')} end={L(7)} color={ERR} />
      {/* L7-L8 */}
      <TableAt cx={TX} cy={TY} o={ease(f, L(7), 10)} chairs={patt(true)} kids={seat0(r7, true)} over={<Padlock o={ease(f, lockAt, 10)} />} />
      <svg viewBox="0 0 1920 1080" style={{ ...FULL, opacity: win1(L(7), L(8) + 40) }}>
        {[0, 2, 4, 6, 8].map((n, i) => {
          const here = cnt7 === i;
          const on = cnt7 >= i;
          return (
            <g key={n} transform={`translate(${PX + 60 + i * 150} 560)`}>
              <circle r={52} fill={here ? C.green : on ? '#dff3e7' : C.card} stroke={on ? C.green : '#c9cfdb'} strokeWidth={5} />
              <text y={2} fontSize={54} fontWeight={900} fill={here ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="middle">{n}</text>
            </g>
          );
        })}
      </svg>
      <Say x={PX} y={430} w={820} start={L(7)} end={L(8) + 40} size={52} color={C.ink}>spin by …</Say>
      <Say x={PX} y={700} w={820} start={wt(scene, 8, 'five times')} size={60} color={ERR}>same seating × 5</Say>
    </Bg>
  );
};

// ---------- variant ----------
const TomSueRow: React.FC<{ f: number; a: number; y: number; x0?: number; s?: number }> = ({ f, a, y, x0 = PX + 80, s = 1 }) => (
  <g opacity={ease(f, a, 12)}>
    <Disc n="Tom" boy x={x0} y={y} s={s} />
    <LinkIcon x={x0 + 100 * s} y={y} s={0.9 * s} color={NOTE} strike />
    <Disc n="Sue" boy={false} x={x0 + 200 * s} y={y} s={s} />
  </g>
);
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const sp = wt(scene, 2, 'spins');
  const r = ease(f, sp, 20);
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} over={<SpinArrow r={365} a0={20} a1={125} o={r} />} />
      <Say x={PX} y={175} w={780} start={-1} size={84} color={C.primary} weight={900}>Your turn!</Say>
      <Say x={PX} y={300} w={780} start={wt(scene, 0, 'five boys')} size={58} color={BOY}><b style={{ fontSize: 72 }}>5</b> boys</Say>
      <Say x={PX} y={400} w={780} start={wt(scene, 0, 'five girls')} size={58} color={GIRL}><b style={{ fontSize: 72 }}>5</b> girls</Say>
      <Say x={PX + 230} y={415} w={600} start={wt(scene, 0, 'no two girls')} size={50} color={GIRL}>none side by side</Say>
      <svg viewBox="0 0 1920 1080" style={FULL}><TomSueRow f={f} a={l1 + 6} y={560} /></svg>
      <Say x={PX} y={630} w={820} start={wt(scene, 1, 'do not')} size={52} color={ERR}>Tom and Sue apart</Say>
      <Say x={PX} y={720} w={820} start={wt(scene, 2, 'how many')} size={56} color={C.primary}>How many seatings?</Say>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={100} y={180} w={1250} start={-10} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '24px 36px' }}>
        Same table: 5 boys, 5 girls, no two girls next to each other. Tom and Sue do NOT sit next to each other. How many seatings are there?
      </Card>
      <svg viewBox="0 0 1920 1080" style={FULL}><TomSueRow f={f} a={-1} y={700} x0={300} s={1.5} /></svg>
      <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const crossO = ease(f, wt(scene, 0, 'off limits'), 10);
  const glow = ease(f, wt(scene, 1, 'three of'), 10) * (f < l2 ? 1 : 0);
  const girls = [['Ivy', 1], ['Kim', 3], ['Joy', 7], ['Mia', 9]] as const;
  const boys = [['Max', 2], ['Sam', 4], ['Ben', 6], ['Dan', 8]] as const;
  const gA = wt(scene, 2, 'other girls'), bA = wt(scene, 2, 'other boys');
  const done = wt(scene, 3, 'seatings');
  return (
    <Bg>
      <Confetti x={TX} y={TY} start={done} seed={5} />
      <TableAt cx={TX} cy={TY} chairs={chairs.map((c, k) => ((k === 3 || k === 5 || k === 7) && glow > 0 ? { ...c, pulse: glow } : c))}
        kids={[
          kid('Tom', 0, { ring: true }),
          kid('Sue', 5, { ring: true, o: ease(f, wt(scene, 1, 'sue has'), 10) }),
          ...girls.map(([n, p]) => kid(n, p === 7 ? 3 : p === 3 ? 7 : p, { o: ease(f, gA, 10) })),
          ...boys.map(([n, p]) => kid(n, p, { o: ease(f, bA, 10) })),
        ]}
        over={<Padlock o={1} />}
      >
        <g opacity={crossO * (1 - ease(f, gA, 8))}>{[1, 9].map((k) => <Cross key={k} x={scr(TX, TY, k).x} y={scr(TX, TY, k).y} />)}</g>
      </TableAt>
      <Eq x={PX} y={ROWS[0]} pre={'\\text{Sue: } 3'} a={wt(scene, 1, 'three choices')} end={l4} />
      <Eq x={PX} y={ROWS[1]} pre={'\\text{girls: } 24'} a={wt(scene, 2, 'twenty four')} end={l4} />
      <Eq x={PX} y={ROWS[2]} pre={'\\text{boys: } 24'} a={wt(scene, 2, 'boys in twenty four', 2)} end={l4} />
      <Eq x={PX} y={ROWS[3]} pre={'24 \\times 24 = 576'} a={wt(scene, 2, 'boys in twenty four ways', 4) + 6} end={l4} />
      <Eq x={PX} y={ROWS[4]} pre={'3 \\times 576'} full={'3 \\times 576 = 1{,}728'} a={wt(scene, 3, 'three times')} b={wt(scene, 3, 'one thousand')} size={66} color={OK} end={l4} />
      {f < l4 && <AnswerBadge x={TX} y={TY} value="1,728" start={done} />}
      <Say x={PX} y={740} w={760} start={done} end={l4} size={60} color={OK}>seatings</Say>
      <Say x={PX} y={ROWS[0]} w={830} start={wt(scene, 4, 'one thousand one hundred')} size={56} color={C.primary}>together</Say>
      <Eq x={PX} y={ROWS[0] + 80} pre={'1{,}152'} a={wt(scene, 4, 'one thousand one hundred')} />
      <Say x={PX} y={ROWS[2]} w={830} start={wt(scene, 4, 'one thousand seven')} size={56} color={C.primary}>apart</Say>
      <Eq x={PX} y={ROWS[2] + 80} pre={'+ \\ 1{,}728'} a={wt(scene, 4, 'one thousand seven')} />
      <Say x={PX} y={ROWS[4] - 20} w={830} start={wt(scene, 4, 'two thousand')} size={56} color={C.muted}>no Sue rule</Say>
      <Eq x={PX} y={ROWS[4] + 60} pre={'= \\ 2{,}880'} a={wt(scene, 4, 'two thousand')} />
    </Bg>
  );
};

// ---------- recap ----------
const ChairIcon: React.FC<{ x: number; y: number; ring?: string; lock?: boolean; o?: number }> = ({ x, y, ring, lock, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <Chair x={0} y={0} ring={ring} />
    {lock && <Lock x={0} y={-4} s={0.9} />}
  </g>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.05), a1 = at(scene, 1, 0.05);
  return (
    <Bg>
      <Card x={420} y={210} w={1080} start={a0} style={{ padding: '26px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${C.primary}` }}>
        Round table: fix one person's seat
      </Card>
      <svg viewBox="0 0 1920 1080" style={FULL}><ChairIcon x={290} y={250} lock ring={BOY} o={ease(f, a0, 12)} /></svg>
      <Card x={420} y={450} w={1080} start={a1} style={{ padding: '26px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${BOY}` }}>
        Then fill seat by seat and multiply the choices
      </Card>
      <svg viewBox="0 0 1920 1080" style={FULL}>
        {range(5).map((i) => (
          <g key={i} opacity={ease(f, a1 + 8 + i * 5, 10)}>
            <ChairIcon x={560 + i * 190} y={770} ring={i % 2 === 0 ? GIRL : BOY} />
            {i < 4 && <text x={560 + i * 190 + 95} y={782} fontSize={64} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="middle">×</text>}
          </g>
        ))}
      </svg>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pattern': S1Pattern,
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: the table with ten seated kids, Tom and Sue linked, a spin arrow ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who Sits</span>, <span key="b">Where<span style={{ color: ERR }}>?</span></span>]}>
    <svg viewBox="-420 -420 840 840" style={{ width: '100%', height: '100%' }}>
      <TableG kids={seat0(0, true)} />
      <LinkIcon x={cp(0.5).x} y={cp(0.5).y} s={1.1} color={NOTE} />
      <SpinArrow r={375} a0={-50} a1={150} w={22} />
    </svg>
  </ThumbFrame>
);
