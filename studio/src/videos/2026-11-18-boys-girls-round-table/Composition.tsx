import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';
import {
  BOY, CHIME, Card, type ChairSt, Chip, Cross, Curve, Disc, ERR, Eq, GIRL, Heart, type KidSt, Lock, MiniTable, OK, PINK, SLUG, Say, SpinArrow, TICK, TableAt, TableG, cp, range, spin, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

const NAMES = ['Leo', 'Zoe', 'Max', 'Ivy', 'Sam', 'Kim', 'Ben', 'Joy'];
const isBoy = (n: string) => ['Leo', 'Max', 'Sam', 'Ben'].includes(n);
const kid = (n: string, p: number, extra: Partial<KidSt> = {}): KidSt => ({ n, boy: isBoy(n), p, ...extra });
/** The sample seating Leo0 Zoe1 Max2 Ivy3 Sam4 Kim5 Ben6 Joy7, rotated by r chairs. */
const seat0 = (r = 0, ring = false, o = 1): KidSt[] => NAMES.map((n, k) => kid(n, k + r, { ring: ring && k < 2, o }));
const ringsAll = (): ChairSt[] => range(8).map((k) => ({ ring: k % 2 === 0 ? BOY : GIRL }));
const scr = (tx: number, ty: number, p: number) => ({ x: tx + cp(p).x, y: ty + cp(p).y });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const TX = 640, TY = 480; // table centre in the solution scenes
const PX = 1180; // right panel left edge
const ROWS = [200, 340, 480, 620];

/** Badge with a number, placed just outside chair p (screen coordinates). */
const Badge: React.FC<{ tx: number; ty: number; p: number; n: string; o: number; color?: string }> = ({ tx, ty, p, n, o, color = C.ink }) => {
  if (o < 0.01) return null;
  const q = scr(tx, ty, p);
  const v = cp(p, 78);
  return (
    <g transform={`translate(${q.x + v.x} ${q.y + v.y})`} opacity={o}>
      <circle r={32} fill={color} stroke="#fff" strokeWidth={4} />
      <text y={2} fontSize={42} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">
        {n}
      </text>
    </g>
  );
};

const Padlock: React.FC<{ o: number; s?: number }> = ({ o, s = 1 }) => <Lock x={90} y={-258} o={o} s={s} />;

// ---------- question text ----------
const QText: React.FC<{ m?: (number | undefined)[] }> = ({ m = [] }) => {
  const M = ({ i, children }: { i: number; children: React.ReactNode }) => (m[i] === undefined ? <>{children}</> : <Mark on={m[i] as number}>{children}</Mark>);
  return (
    <>
      <M i={0}>Four boys and four girls</M> sit around a round table with <M i={1}>eight chairs</M>. Seatings that are <M i={2}>rotations of each other count as the same</M>. Boys and girls must <M i={3}>alternate</M>, and <M i={4}>Leo must sit next to his sister Zoe</M>. <M i={5}>How many seatings are there?</M>
    </>
  );
};
const QCard: React.FC<{ m?: (number | undefined)[] }> = ({ m }) => (
  <Card x={100} y={160} w={1150} start={-10} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m={m} />
  </Card>
);

const CHOICES = ['36', '72', '144', '288', '576'];
const ChoiceRow: React.FC<{ x: number; y: number; hi?: number[]; hiEnd?: number }> = ({ x, y, hi = [], hiEnd = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const a = hi[i] ?? 1e9;
        const b = i + 1 < hi.length ? hi[i + 1] : hiEnd;
        const on = f >= a && f < b ? ease(f, a, 8) : 0;
        return (
          <div
            key={i}
            style={{
              background: on > 0 ? C.primarySoft : C.card,
              border: `4px solid ${on > 0.5 ? C.primary : 'transparent'}`,
              borderRadius: 18,
              padding: '8px 22px',
              fontSize: 44,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `scale(${1 + 0.08 * on})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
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
      <TableAt cx={620} cy={470} kids={seat0(r)} label="8 chairs" labelSize={56} labelO={win(f, -1)} />
      <Say x={1150} y={440} start={t(0.5)} size={76} color={OK} w={700}>same seating!</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [wt(scene, 0, 'Four boys'), wt(scene, 0, 'eight chairs'), wt(scene, 1, 'rotations'), wt(scene, 2, 'alternate'), wt(scene, 2, 'Leo must sit'), wt(scene, 3, 'How many')];
  const hi = ['thirty-six', 'seventy-two', 'one hundred forty-four', 'two hundred eighty-eight', 'five hundred seventy-six'].map((p) => wt(scene, 4, p));
  const r = spin(f, [at(scene, 1, 0.4)]);
  const ringOn = ease(f, wt(scene, 2, 'Leo must sit'), 10);
  return (
    <Bg>
      <QCard m={m} />
      <ChoiceRow x={100} y={540} hi={hi} hiEnd={at(scene, 4, 0.99)} />
      <TableAt
        cx={1560}
        cy={430}
        k={0.8}
        kids={seat0(r).map((k, i) => (i < 2 ? { ...k, ring: ringOn > 0.5 } : k))}
        over={<Heart x={cp(0.5 + r).x * 0.93} y={cp(0.5 + r).y * 0.93} s={1.1} o={ringOn} />}
      />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wt(scene, 0, 'One:'), a2 = wt(scene, 0, 'Two:'), a3 = at(scene, 1, 0.02);
  const r = spin(f, [wt(scene, 1, 'spin the table', 1) + 6]);
  return (
    <Bg>
      <Chip x={100} y={190} w={1000} start={a1} num="1" size={52}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 26 }}>
          boy, girl, boy, girl
          <svg width={330} height={44} viewBox="0 0 330 44">
            {range(8).map((i) => <circle key={i} cx={22 + i * 41} cy={22} r={17} fill={i % 2 === 0 ? BOY : GIRL} />)}
          </svg>
        </span>
      </Chip>
      <Chip x={100} y={330} w={1000} start={a2} num="2" size={52}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>
          Leo beside Zoe
          <svg width={60} height={50} viewBox="-30 -34 60 56"><Heart x={0} y={0} s={1.05} /></svg>
        </span>
      </Chip>
      <Chip x={100} y={470} w={1000} start={a3} num="3" size={52}>a spin = the same seating</Chip>
      <TableAt cx={1450} cy={470} k={0.75} kids={seat0(r, true)} over={<SpinArrow o={ease(f, a3, 14)} />} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <ChoiceRow x={100} y={540} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-fix ----------
const S1 = [['Leo', 5], ['Max', 7], ['Sam', 1], ['Ben', 3], ['Zoe', 6], ['Ivy', 0], ['Kim', 2], ['Joy', 4]] as const;
const S1Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = spin(f, [at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7)], 16);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const fadeOthers = 1 - ease(f, wt(scene, 2, 'never spin'), 14);
  const kids: KidSt[] = S1.map(([n, q]) => {
    if (n === 'Leo') return kid(n, q + r, { ring: true, o: ease(f, l1, 10) });
    return kid(n, q + r, { o: ease(f, l1, 10) * (f >= l2 ? fadeOthers : 1) });
  });
  const lockOn = f >= l2 ? ease(f, wt(scene, 2, 'Leo at the top'), 10) : 0;
  const leoStart = f < l1 ? ease(f, wt(scene, 0, 'Leo.'), 12) : 0;
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} kids={kids} over={<Padlock o={lockOn} />}>
        <Disc n="Leo" boy x={1500} y={430} s={1.6} o={leoStart * (f < l1 ? 1 : 0)} ring />
      </TableAt>
      <Say x={1200} y={200} w={600} start={wt(scene, 0, 'Who goes first')} end={l1 - 4} size={60}>Seat Leo first</Say>
      <Say x={1200} y={230} w={640} start={l1 + 8} end={l2} size={56} color={C.primary}>spin until Leo is on top</Say>
      <Chip x={1180} y={360} w={600} start={wt(scene, 2, 'takes care')} size={52} color={OK}>rotations: done ✓</Chip>
    </Bg>
  );
};

// ---------- sol1-chairs ----------
const S1Chairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wt(scene, 0, 'girls\' chairs');
  const b = wt(scene, 1, 'four girls');
  const chairs: ChairSt[] = range(8).map((k) => {
    if (k === 1 || k === 7) return { ring: f >= a ? GIRL : undefined, pulse: ease(f, a, 12) };
    if (k === 0) return { ring: BOY };
    return { ring: f >= b + 6 ? (k % 2 === 0 ? BOY : GIRL) : undefined };
  });
  const gi = ease(f, a, 12);
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} kids={[kid('Leo', 0, { ring: true })]} chairs={chairs} label="8 chairs" labelSize={52} labelO={ease(f, at(scene, 1, 0), 10)} over={<Padlock o={1} />}>
        {[1, 7].map((k) => {
          const q = scr(TX, TY, k);
          return <circle key={k} cx={q.x} cy={q.y} r={24} fill={GIRL} opacity={0.75 * gi * (1 - ease(f, b + 6, 8))} />;
        })}
      </TableAt>
      <Say x={PX} y={200} w={640} start={a} size={52} color={GIRL}>girls' chairs beside Leo</Say>
      <Say x={PX} y={340} w={640} start={b} size={58} color={GIRL}><b style={{ fontSize: 72 }}>4</b> girls' chairs</Say>
      <Say x={PX} y={450} w={640} start={wt(scene, 1, 'four boys')} size={58} color={BOY}><b style={{ fontSize: 72 }}>4</b> boys' chairs</Say>
      <Say x={PX} y={550} w={640} start={wt(scene, 1, 'counting Leo')} size={44} color={C.muted}>Leo's chair included</Say>
    </Bg>
  );
};

// ---------- sol1-count ----------
const S1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  // Zoe hops
  const h0 = wt(scene, 0, 'Zoe goes next');
  const hl = wt(scene, 0, 'left'), hr = wt(scene, 0, 'right');
  const h2 = wt(scene, 0, 'two choices');
  let zp = 1;
  if (f >= hr) zp = 7;
  if (f >= h2) zp = 1;
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const glow = f >= hl && f < l1 ? 1 : 0;
  const girls = [['Ivy', 3, wt(scene, 1, 'The first')], ['Kim', 5, wt(scene, 1, 'then two')], ['Joy', 7, wt(scene, 1, 'then one')]] as const;
  const boys = [['Max', 2, wt(scene, 3, 'The three other')], ['Sam', 4, wt(scene, 3, 'fill the three')], ['Ben', 6, wt(scene, 3, 'the same way')]] as const;
  const sitAt = (n: string, p: number, a: number, w: number, y: number) => {
    const t = ease(f, a - 12, 16);
    const q = scr(TX, TY, p);
    const x0 = 1330 + w * 150;
    return <Disc key={n} n={n} boy={isBoy(n)} x={lerp(x0, q.x, t)} y={lerp(y, q.y, t)} o={ease(f, n === 'Max' || n === 'Sam' || n === 'Ben' ? l3 : l1, 10)} />;
  };
  const ghost = f >= h0 && f < l1 ? (zp === 1 ? 7 : 1) : f >= l1 && f < girls[2][2] ? 7 : -1;
  const ghostO = f >= l1 ? 0.35 * (1 - ease(f, girls[2][2], 6)) : 0.35;
  return (
    <Bg>
      <Confetti x={TX} y={TY} start={at(scene, 4, 0.86)} seed={3} />
      <TableAt cx={TX} cy={TY} kids={[kid('Leo', 0, { ring: true })]} chairs={chairs.map((c, k) => ((k === 1 || k === 7) && f >= hl && f < l1 && glow ? { ...c, pulse: 1 } : c))} over={<Padlock o={1} />}>
        {f >= h0 && <Disc n="Zoe" boy={false} x={scr(TX, TY, zp).x} y={scr(TX, TY, zp).y} ring o={ease(f, h0, 8)} glow={!!glow} />}
        {ghost >= 0 && <Disc n="Zoe" boy={false} x={scr(TX, TY, ghost).x} y={scr(TX, TY, ghost).y} o={ghostO} />}
        {f >= l1 && f < girls[2][2] + 6 && <text x={scr(TX, TY, 7).x} y={scr(TX, TY, 7).y + 84} fontSize={32} fontWeight={800} fill={C.muted} textAnchor="middle" opacity={ghostO / 0.35}>or here</text>}
        {girls.map(([n, p, a], i) => sitAt(n, p, a, i, 385))}
        {boys.map(([n, p, a], i) => sitAt(n, p, a, i, 525))}
        {girls.map(([n, p, a], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(3 - i)} o={ease(f, a - 6, 8)} color={GIRL} />)}
      </TableAt>
      <Eq x={PX} y={ROWS[0]} pre={'\\text{Zoe: } 2'} a={wt(scene, 0, "That's two")} />
      <Eq x={PX} y={ROWS[1]} pre={'\\text{girls: } 3 \\times 2 \\times 1 = 6'} a={wt(scene, 2, 'Three times')} />
      <Eq x={PX} y={ROWS[2]} pre={'\\text{boys: } 3 \\times 2 \\times 1 = 6'} a={wt(scene, 3, 'Six again')} />
      <Eq x={PX} y={ROWS[3]} pre={'2 \\times 6 \\times 6'} full={'2 \\times 6 \\times 6 = 72'} a={wt(scene, 4, 'Two times')} b={wt(scene, 4, 'seventy-two')} size={66} color={OK} />
      <Answer x={TX} y={TY} value="72" start={at(scene, 4, 0.86)} chime={CHIME} />
      <Say x={TX} y={TY+135} w={240} start={at(scene, 4, 0.9)} size={46} color={OK} center>choice B</Say>
    </Bg>
  );
};

// ---------- sol2 ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  const boys = [['Max', 2], ['Sam', 4], ['Ben', 6]] as const;
  const bt = [wt(scene, 1, 'The three'), wt(scene, 1, 'take their'), wt(scene, 1, 'six ways')];
  const girls = [['Zoe', 1], ['Ivy', 3], ['Kim', 5], ['Joy', 7]] as const;
  const l2 = at(scene, 2, 0);
  const gt = [wt(scene, 2, 'The four girls'), wt(scene, 2, 'four times'), wt(scene, 2, 'three times'), wt(scene, 2, 'two times')];
  const l4 = at(scene, 4, 0), l5 = at(scene, 5, 0), l6 = at(scene, 6, 0), l7 = at(scene, 7, 0), l8 = at(scene, 8, 0);
  // bars
  const barsIn = [wt(scene, 4, 'each of the four'), wt(scene, 4, 'girls\' chairs holds'), wt(scene, 4, 'Zoe equally'), wt(scene, 4, 'equally often')];
  const barsOut = l7;
  // swaps in l5: Zoe starts at 1, swaps with Ivy(3), Kim(5), Joy(7)
  const sw = [wt(scene, 5, 'Swap'), wt(scene, 5, 'another chair'), wt(scene, 5, 'matching')];
  const swapT = [sw[0] + 4, at(scene, 5, 0.55), at(scene, 5, 0.78)];
  // seating after swaps: positions of Zoe, Ivy, Kim, Joy
  let pos: Record<string, number> = { Zoe: 1, Ivy: 3, Kim: 5, Joy: 7 };
  if (f >= swapT[0]) pos = { Zoe: 3, Ivy: 1, Kim: 5, Joy: 7 };
  if (f >= swapT[1]) pos = { Zoe: 5, Ivy: 1, Kim: 3, Joy: 7 };
  if (f >= swapT[2]) pos = { Zoe: 7, Ivy: 1, Kim: 3, Joy: 5 };
  const arrowFor = (a: number, from: number, to: number) => {
    const o = ease(f, a - 10, 8) * (1 - ease(f, a + 6, 8));
    return <Curve a={cp(from, 205)} b={cp(to, 205)} bend={-70} color={C.primary} o={o} w={9} />;
  };
  const barKeep = f >= l6 ? 1 : 0;
  const greenBars = ease(f, l6 + 8, 10);
  const bars = range(4).map((i) => {
    const o = ease(f, barsIn[i], 14) * (1 - ease(f, barsOut, 10));
    const col = i === 0 || i === 3 ? C.green : '#b6bccb';
    const fill = barKeep ? (greenBars > 0.5 ? col : C.violet) : C.violet;
    return (
      <g key={i} opacity={o}>
        <rect x={PX + i * 165} y={430 - 130 * ease(f, barsIn[i], 14)} width={130} height={130 * ease(f, barsIn[i], 14)} rx={14} fill={fill} />
        <text x={PX + i * 165 + 65} y={372} fontSize={36} fontWeight={800} fill="#fff" textAnchor="middle" opacity={ease(f, barsIn[i] + 8, 8)}>Zoe</text>
        <text x={PX + i * 165 + 65} y={412} fontSize={36} fontWeight={800} fill="#fff" textAnchor="middle" opacity={ease(f, barsIn[i] + 8, 8)}>here</text>
      </g>
    );
  });
  const barChair = f >= l4 && f < l6 ? barsIn.filter((a) => f >= a).length - 1 : -1;
  const chairsOut: ChairSt[] = chairs.map((c, k) => {
    const gi = [1, 3, 5, 7].indexOf(k);
    const hl = f >= l6 ? ((k === 1 || k === 7) ? ease(f, l6 + 8, 10) : 0) : barChair === gi && gi >= 0 ? 1 : 0;
    return { ...c, pulse: hl };
  });
  const rowsEnd = l4;
  return (
    <Bg>
      <TableAt
        cx={TX}
        cy={TY}
        chairs={chairsOut}
        kids={[
          kid('Leo', 0, { ring: true }),
          ...boys.map(([n, p], i) => kid(n, p, { o: ease(f, bt[i], 10) })),
          ...girls.map(([n]) => kid(n, pos[n], { o: ease(f, gt[1] + 0, 10), ring: n === 'Zoe' && f >= l5 })),
        ].map((k) => {
          if (['Zoe', 'Ivy', 'Kim', 'Joy'].includes(k.n)) {
            const i = girls.findIndex((g) => g[0] === k.n);
            return { ...k, o: ease(f, i === 0 ? gt[0] : i === 1 ? gt[1] : i === 2 ? gt[2] : gt[3], 10) };
          }
          return k;
        })}
        over={
          <>
            <Padlock o={1} />
          </>
        }
      >
        {girls.map(([n, p], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(4 - i)} o={ease(f, gt[i], 8) * (1 - ease(f, l4, 8))} color={GIRL} />)}
        {[arrowFor(swapT[0], 1, 3), arrowFor(swapT[1], 3, 5), arrowFor(swapT[2], 5, 7)].map((a, i) => (
          <g key={i} transform={`translate(${TX} ${TY})`}>{a}</g>
        ))}
        <g>{bars}</g>
      </TableAt>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Heart x={PX + 40} y={ROWS[0] + 36} s={1.3} color={C.muted} strike o={ease(f, at(scene, 0, 0.3), 10) * (1 - ease(f, l4, 10))} />
      </svg>
      <Say x={PX + 90} y={ROWS[0]} w={560} start={at(scene, 0, 0.3)} end={l4} size={52} color={C.muted}>no Zoe rule</Say>
      <Eq x={PX} y={ROWS[1]} pre={'\\text{boys: } 6'} a={bt[2]} end={rowsEnd} />
      <Eq x={PX} y={ROWS[2]} pre={'4 \\times 3 \\times 2 \\times 1'} full={'4 \\times 3 \\times 2 \\times 1 = 24'} a={gt[1]} b={wt(scene, 2, 'twenty-four')} end={rowsEnd} />
      <Eq x={PX} y={ROWS[3]} pre={'6 \\times 24'} full={'6 \\times 24 = 144'} a={wt(scene, 3, 'Six times')} b={wt(scene, 3, 'one hundred')} end={rowsEnd} />
      <Say x={PX} y={540} w={640} start={sw[2]} end={l6} size={54} color={C.primary}>matching seating</Say>
      <Eq x={PX} y={510} pre={'2 \\text{ out of } 4 = \\text{half}'} a={wt(scene, 6, 'two out of four')} end={l7} size={58} />
      <Eq x={PX} y={ROWS[1]} pre={'144 \\div 2'} full={'144 \\div 2 = 72'} a={wt(scene, 7, 'Half of')} b={wt(scene, 7, 'seventy-two')} end={l8} size={64} color={OK} />
      {f < l8 && <Check x={PX} y={470} start={wt(scene, 7, 'Same answer')}>Same answer!</Check>}
      <Card x={1190} y={ROWS[0] + 40} w={690} start={l8 + 2} style={{ padding: '26px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${C.primary}` }}>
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
    <div style={{ position: 'absolute', left: 1190, top: 170, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(239,67,67,0.10)', border: `5px solid ${ERR}`, borderRadius: 999, padding: '10px 44px 10px 14px', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: ERR, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: ERR }}>{val}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const E = (i: number) => at(scene, i + 1, 0); // end of line i
  const win1 = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const seatFar: KidSt[] = [kid('Leo', 0, { ring: true }), kid('Ivy', 1), kid('Max', 2), kid('Kim', 3), kid('Sam', 4), kid('Zoe', 5, { ring: true }), kid('Ben', 6), kid('Joy', 7)];
  const mirror: KidSt[] = NAMES.map((n, k) => kid(n, (8 - k) % 8));
  const boysCh: ChairSt[] = range(8).map((k) => (k % 2 === 0 ? { ring: BOY } : {}));
  // L3: Leo hops among boys' chairs
  const h3 = [0, 0.25, 0.5, 0.75].map((x) => at(scene, 3, 0.3 + x * 0.6));
  const leoP3 = h3.filter((a) => f >= a).length > 0 ? 2 * (h3.filter((a) => f >= a).length - 1) : 0;
  // L4: spins by 2
  const sp4 = [at(scene, 4, 0.12), at(scene, 4, 0.3), at(scene, 4, 0.48)];
  const r4 = spin(f, sp4, 18, 2);
  const cur4 = sp4.filter((a) => f >= a).length;
  // L5: Leo through 8 chairs
  const h5 = range(8).map((i) => at(scene, 5, 0.3 + i * 0.07));
  const leoP5 = Math.max(0, h5.filter((a) => f >= a).length - 1);
  // L6: spin through 8 positions
  const sp6 = range(7).map((i) => at(scene, 6, 0.08 + i * 0.07));
  const r6 = spin(f, sp6, 12);
  const cnt6 = 1 + sp6.filter((a) => f >= a + 6).length;
  const tOn = (a: number, b: number) => win1(a, b);
  return (
    <Bg>
      <TrapHead letter="A" val="36" start={L(0)} end={L(2)} />
      <TrapHead letter="C" val="144" start={L(2)} end={L(3)} />
      <TrapHead letter="D" val="288" start={L(3)} end={L(5)} />
      <TrapHead letter="E" val="576" start={L(5)} end={L(6)} />
      {/* L0 */}
      <TableAt cx={TX} cy={TY} o={tOn(-1, L(1))} kids={[kid('Leo', 0, { ring: true }), kid('Zoe', 1, { ring: true })]} chairs={range(8).map((k) => (k === 7 ? { ring: ERR, pulse: ease(f, wt(scene, 0, 'one side'), 10) } : {}))}>
        <g opacity={ease(f, wt(scene, 0, 'one side'), 10)}>
          <Cross x={scr(TX, TY, 7).x} y={scr(TX, TY, 7).y} />
        </g>
      </TableAt>
      <Say x={110} y={185} w={330} start={wt(scene, 0, 'one side')} end={L(1)} size={42} color={ERR}>forgot this side</Say>
      <Eq x={1190} y={ROWS[1]} pre={'1 \\times 6 \\times 6 = 36'} a={wt(scene, 0, 'One times')} end={L(2)} color={ERR} />
      {/* L1 */}
      <TableAt cx={300} cy={470} k={0.7} o={win1(L(1), L(2))} kids={seat0(0, true)} />
      <TableAt cx={830} cy={470} k={0.7} o={win1(L(1), L(2))} kids={mirror.map((k, i) => ({ ...k, ring: i < 2 }))} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: win1(L(1), L(2)) }}>
        <path d="M565 290 V660" stroke={C.muted} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" />
      </svg>
      <Say x={565} y={705} w={760} center start={wt(scene, 1, 'mirror')} end={L(2)} size={54} color={ERR}>mirror ≠ spin</Say>
      <Eq x={1190} y={ROWS[2] - 10} pre={'72 \\div 2 = 36'} a={wt(scene, 1, 'seventy-two halved')} end={L(2)} color={ERR} />
      <Say x={1190} y={600} w={680} start={wt(scene, 1, 'only rotations')} end={L(2)} size={44} color={ERR}>only rotations count here</Say>
      {/* L2 */}
      <TableAt cx={TX} cy={TY} o={tOn(L(2), L(3))} kids={seatFar} />
      <Eq x={1190} y={ROWS[1]} pre={'6 \\times 24 = 144'} a={wt(scene, 2, 'Six times')} end={L(3)} color={ERR} />
      <Say x={1190} y={460} w={680} start={wt(scene, 2, 'forgot')} end={L(3)} size={48} color={ERR}>no Leo–Zoe rule</Say>
      {/* L3-L4 */}
      <TableAt cx={TX} cy={TY} o={tOn(L(3), L(5))} chairs={boysCh} kids={f < L(4) ? [kid('Leo', leoP3, { ring: true })] : seat0(r4).map((k) => ({ ...k, ring: k.n === 'Leo' }))}>
        <g />
      </TableAt>
      <Say x={1190} y={ROWS[2] - 10} w={680} start={wt(scene, 3, 'four set')} end={L(4) + 1} size={46} color={ERR}>Leo takes any boys' chair</Say>
      <Eq x={1190} y={ROWS[1]} pre={'4 \\times 72 = 288'} a={wt(scene, 3, 'Four times')} end={L(5)} color={ERR} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: win1(L(4), L(5)) }}>
        {[0, 2, 4, 6].map((n, i) => {
          const on = cur4 >= i ? 1 : 0;
          const here = cur4 === i;
          return (
            <g key={n} transform={`translate(${1260 + i * 150 - 80} 540)`}>
              <circle r={50} fill={here ? C.green : on ? '#dff3e7' : C.card} stroke={on ? C.green : '#c9cfdb'} strokeWidth={5} />
              <text y={2} fontSize={52} fontWeight={900} fill={here ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="middle">{n}</text>
              <text y={96} fontSize={32} fontWeight={800} fill={C.muted} textAnchor="middle">{i === 0 ? 'original' : 'chairs'}</text>
            </g>
          );
        })}
      </svg>
      <Say x={1190} y={680} w={680} start={wt(scene, 4, 'four times', 0)} end={L(5)} size={54} color={ERR}>×4 same seating</Say>
      {/* L5 */}
      <TableAt cx={TX} cy={TY} o={tOn(L(5), L(6))} kids={[kid('Leo', leoP5, { ring: true })]} />
      <Eq x={1190} y={ROWS[1]} pre={'8 \\times 72 = 576'} a={wt(scene, 5, 'Eight times')} end={L(6)} color={ERR} />
      {/* L6 */}
      <TableAt cx={TX} cy={TY} o={ease(f, L(6), 10)} kids={seat0(r6, true)} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, L(6), 10) }}>
        <g transform="translate(1330 330)">
          <circle r={90} fill={C.card} stroke={C.green} strokeWidth={8} />
          <text y={4} fontSize={96} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{cnt6}</text>
        </g>
        <text x={1470} y={350} fontSize={54} fontWeight={800} fill={OK}>same seating</text>
      </svg>
    </Bg>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  const a = wt(scene, 0, 'four boys'), b = wt(scene, 0, 'four girls');
  const l1 = at(scene, 1, 0);
  return (
    <Bg>
      <TableAt cx={TX} cy={TY} chairs={chairs.map((c) => ({ ...c, ring: ease(f, a, 10) > 0.5 ? c.ring : undefined }))} />
      <Say x={PX} y={175} w={650} start={-1} size={84} color={C.primary} weight={900}>Your turn!</Say>
      <Say x={PX} y={300} w={640} start={a} size={58} color={BOY}><b style={{ fontSize: 72 }}>4</b> boys</Say>
      <Say x={PX} y={400} w={640} start={b} size={58} color={GIRL}><b style={{ fontSize: 72 }}>4</b> girls</Say>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <SisterRow f={f} a={l1 + 6} y={590} />
      </svg>
      <Say x={PX} y={660} w={650} start={wt(scene, 1, 'Leo sits between')} size={44} color={C.ink}>Leo between Zoe and Mia</Say>
      <Say x={PX} y={730} w={650} start={wt(scene, 1, 'How many')} size={56} color={C.primary}>How many seatings?</Say>
    </Bg>
  );
};
const SisterRow: React.FC<{ f: number; a: number; y: number; x0?: number; s?: number }> = ({ f, a, y, x0 = 1330, s = 1 }) => (
  <g opacity={ease(f, a, 12)}>
    <Disc n="Zoe" boy={false} x={x0} y={y} s={s} />
    <Heart x={x0 + 85 * s} y={y} s={0.7 * s} />
    <Disc n="Leo" boy x={x0 + 170 * s} y={y} s={s} ring />
    <Heart x={x0 + 255 * s} y={y} s={0.7 * s} />
    <Disc n="Mia" boy={false} x={x0 + 340 * s} y={y} s={s} />
  </g>
);

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={100} y={180} w={1100} start={-10} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '24px 36px' }}>
        Leo sits between his two sisters, Zoe and Mia. How many different seatings are there?
      </Card>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <SisterRow f={f} a={-1} y={560} x0={300} s={1.5} />
      </svg>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chairs = ringsAll();
  const l1 = at(scene, 1, 0);
  const sw = wt(scene, 1, 'or the other way');
  const two = wt(scene, 1, 'two choices');
  const swapped = f >= sw + 4 && f < two ? 1 : 0;
  const zoeP = swapped ? 7 : 1, miaP = swapped ? 1 : 7;
  const girls = [['Ivy', 3, wt(scene, 2, 'last two')], ['Kim', 5, wt(scene, 2, 'two times one')]] as const;
  const boys = [['Max', 2, wt(scene, 2, 'The other three')], ['Sam', 4, wt(scene, 2, 'three times two')], ['Ben', 6, wt(scene, 2, 'six ways')]] as const;
  const heartO = ease(f, at(scene, 0, 0.35), 10) * (1 - ease(f, l1 + 10, 8));
  const arrowO = ease(f, sw - 6, 8) * (1 - ease(f, sw + 12, 8));
  return (
    <Bg>
      <Confetti x={TX} y={TY} start={at(scene, 3, 0.84)} seed={5} />
      <TableAt
        cx={TX}
        cy={TY}
        chairs={chairs}
        kids={[
          kid('Leo', 0, { ring: true }),
          kid('Zoe', zoeP, { o: ease(f, l1 + 6, 10) }),
          kid('Mia', miaP, { o: ease(f, l1 + 6, 10) }),
          ...girls.map(([n, p, a]) => kid(n, p, { o: ease(f, a, 10) })),
          ...boys.map(([n, p, a]) => kid(n, p, { o: ease(f, a, 10) })),
        ].map((k) => (k.n === 'Mia' ? { ...k, boy: false } : k))}
        over={
          <>
            <Padlock o={1} />
            {[1, 7].map((k) => <Heart key={k} x={cp(k).x * 0.92} y={cp(k).y * 0.92} s={1.1} o={heartO} />)}
            <Curve a={cp(1, 205)} b={cp(7, 205)} bend={-120} color={C.primary} o={arrowO} w={9} />
            <Curve a={cp(7, 205)} b={cp(1, 205)} bend={-120} color={C.primary} o={arrowO} w={9} />
          </>
        }
      >
        {girls.map(([n, p, a], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(2 - i)} o={ease(f, a, 8)} color={GIRL} />)}
        {boys.map(([n, p, a], i) => <Badge key={n} tx={TX} ty={TY} p={p} n={String(3 - i)} o={ease(f, a, 8)} color={BOY} />)}
      </TableAt>
      <Eq x={PX} y={ROWS[0]} pre={'\\text{sisters: } 2'} a={two} />
      <Eq x={PX} y={ROWS[1]} pre={'2 \\times 1 = 2'} a={wt(scene, 2, 'two times one')} />
      <Eq x={PX} y={ROWS[2]} pre={'3 \\times 2 \\times 1 = 6'} a={wt(scene, 2, 'three times two')} />
      <Eq x={PX} y={ROWS[3]} pre={'2 \\times 2 \\times 6'} full={'2 \\times 2 \\times 6 = 24'} a={wt(scene, 3, 'Two times')} b={wt(scene, 3, 'twenty-four')} size={66} color={OK} />
      <Answer x={TX} y={TY} value="24" start={at(scene, 3, 0.86)} chime={CHIME} />
      <Say x={TX} y={TY+135} w={240} start={at(scene, 3, 0.9)} size={46} color={OK} center>seatings</Say>
    </Bg>
  );
};

// ---------- recap ----------
const ChairIcon: React.FC<{ x: number; y: number; ring?: string; lock?: boolean; o?: number }> = ({ x, y, ring, lock, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-45} y={-45} width={90} height={90} rx={16} fill="#fff" stroke={ring ?? '#c9cfdb'} strokeWidth={ring ? 9 : 5} />
    {lock && <Lock x={0} y={-4} s={0.9} />}
  </g>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.05), a1 = at(scene, 1, 0.05);
  return (
    <Bg>
      <Card x={420} y={210} w={1080} start={a0} style={{ padding: '26px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${C.primary}` }}>
        Round table: fix one person's seat, and no more spins.
      </Card>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <ChairIcon x={290} y={290} lock ring={BOY} o={ease(f, a0, 12)} />
      </svg>
      <Card x={420} y={450} w={1080} start={a1} style={{ padding: '26px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, borderLeft: `10px solid ${BOY}` }}>
        Then fill seat by seat and multiply the choices.
      </Card>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {range(5).map((i) => (
          <g key={i} opacity={ease(f, a1 + 8 + i * 5, 10)}>
            <ChairIcon x={560 + i * 190} y={770} ring={i % 2 === 0 ? GIRL : BOY} />
            {i < 4 && <text x={560 + i * 190 + 95} y={782} fontSize={64} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="middle">×</text>}
          </g>
        ))}
      </svg>
      <SignOff start={at(scene, 2, 0.1)} text="Save me a seat!" />
    </Bg>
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the table with 8 seated kids and a spin arrow ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Spin It:</span>, <span key="b">Same</span>, <span key="c">Seating<span style={{ color: BOY }}>?</span></span>]}>
    <svg viewBox="-400 -400 800 800" style={{ width: '100%', height: '100%' }}>
      <TableG kids={seat0(0, true)} />
      <Heart x={cp(0.5).x * 0.93} y={cp(0.5).y * 0.93} s={1.1} />
      <SpinArrow r={355} a0={-50} a1={150} w={22} />
    </svg>
  </ThumbFrame>
);
