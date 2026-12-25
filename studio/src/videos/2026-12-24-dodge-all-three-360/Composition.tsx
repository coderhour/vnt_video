import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Badge, Card, Chime, Chip, ChoiceRow, endOf, GRN, Hl, INK, L, Lbl, NEVER, OK, RED, Row, SLUG, T, TICK, VIO, Verdict, win } from './parts';

export { SLUG };

const HL_A = '#ffe3b0';
const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const DS = [
  { n: 2, c: AMB },
  { n: 3, c: VIO },
  { n: 5, c: GRN },
];

/** A number tile: white by default, red from `redAt`, green outline from `okAt`. */
const NTile: React.FC<{ x: number; y: number; n: string | number; start: number; end?: number; size?: number; redAt?: number; okAt?: number; font?: number; blank?: boolean; shake?: number }> = ({ x, y, n, start, end, size = 110, redAt = NEVER, okAt = NEVER, font, blank, shake = NEVER }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const r = ease(f, redAt, 8);
  const g = ease(f, okAt, 8);
  const sh = f > shake && f < shake + 14 ? Math.sin((f - shake) * 2.4) * 8 : 0;
  return (
    <div style={{ position: 'absolute', left: x + sh, top: y, width: size, height: size, boxSizing: 'border-box', opacity: o, transform: `scale(${Math.min(1.08, pop(f, start))})`, borderRadius: size * 0.2, background: r > 0.5 ? RED : '#fff', color: r > 0.5 ? '#fff' : INK, border: `5px ${blank ? 'dashed' : 'solid'} ${r > 0.5 ? RED : g > 0.5 ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font ?? size * 0.55, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>{n}</div>
  );
};

/** A flying ball with a label. `hit` = it ends on `to` and bursts; otherwise it carries on and fades. */
const Ball: React.FC<{ label: string; color: string; start: number; dur: number; from: [number, number]; to: [number, number]; hit?: boolean; end?: number; size?: number; bob?: number }> = ({ label, color, start, dur, from, to, hit, end, size = 110, bob = 0 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [0, 1], clamp);
  const e = ease(f, p >= 1 ? start + dur : NEVER, 8);
  const o = win(f, start, end) * (hit ? 1 - e : 1 - e * 0.0) * (hit ? 1 : 1 - ease(f, start + dur + 10, 10));
  if (o <= 0) return null;
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p + Math.sin(f / 9 + bob) * (hit ? 0 : 8);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.42, fontWeight: 900, opacity: o, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(30,40,80,0.18)' }}>{label}</div>
  );
};

// ---------------------------------------------------------------- Venn of three equal circles
const VC: [number, number][] = [[600, 380], [840, 380], [720, 590]];
const VR = 175;
const Venn: React.FC<{ start: number; hl?: [number, number, number]; names?: boolean; nameAt?: number }> = ({ start, hl = [NEVER, NEVER, NEVER], names = true, nameAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const namePos: [number, number][] = [[470, 330], [875, 330], [665, 670]];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        {VC.map(([cx, cy], i) => {
          const h = ease(f, hl[i], 10) * (1 - ease(f, hl[i] + 60, 20) * 0.6);
          return <circle key={i} cx={cx} cy={cy} r={VR} fill={DS[i].c} fillOpacity={0.13 + 0.2 * h} stroke={DS[i].c} strokeWidth={6 + 4 * h} />;
        })}
      </svg>
      {names && DS.map((d, i) => <Lbl key={i} x={namePos[i][0]} y={namePos[i][1]} start={nameAt ?? start + 6} size={56} color={d.c} weight={900}>{`× ${d.n}`}</Lbl>)}
    </>
  );
};

/** A thin leader line from (x1,y1) to (x2,y2) with a dot at the end. */
const Leader: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string }> = ({ x1, y1, x2, y2, start, color = INK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={4} />
      <circle cx={x2} cy={y2} r={13} fill={color} />
    </svg>
  );
};

// ---------------------------------------------------------------- a bar of equal cells (10 numbers per cell)
const Bar: React.FC<{ x: number; y: number; w: number; start: number; n: number; cutAt: number; dropAt: number; cutText: string; inner?: string; innerAt?: number; innerOld?: string; dropText?: string; dropTextAt?: number; h?: number; end?: number }> = ({ x, y, w, start, n, cutAt, dropAt, cutText, inner, innerAt = NEVER, innerOld, dropText, dropTextAt = NEVER, h = 100, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const pw = w / n;
  const kept = w - pw;
  const d = ease(f, dropAt, 16);
  const cut = ease(f, cutAt, 8);
  const cell = 1600 / 36;
  const stripes = `repeating-linear-gradient(90deg, transparent 0 ${cell - 3}px, rgba(0,0,0,0.12) ${cell - 3}px ${cell}px)`;
  const box = (bg: string, bd: string): React.CSSProperties => ({ position: 'absolute', top: 0, height: h, boxSizing: 'border-box', background: `${stripes}, ${bg}`, border: `5px solid ${bd}`, borderRadius: 16 });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ ...box('#d6f5e8', GRN), left: 0, width: cut > 0 ? kept - 3 : w, borderTopRightRadius: cut > 0 ? 0 : 16, borderBottomRightRadius: cut > 0 ? 0 : 16 }} />
      {cut > 0 && (
        <div style={{ ...box(d > 0.5 ? '#fbd5d5' : '#d6f5e8', d > 0.5 ? RED : GRN), left: kept + 3, width: pw - 3, transform: `translateY(${d * (h + 36)}px)`, borderTopLeftRadius: 0, borderBottomLeftRadius: 0, opacity: 1 - 0.25 * d }}>
          {dropText && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, dropTextAt, 8) }}>{dropText}</div>}
        </div>
      )}
      {Array.from({ length: n - 1 }, (_, j) => (
        <div key={j} style={{ position: 'absolute', left: (j + 1) * pw - 3, top: -14, width: 6, height: h + 28, background: INK, opacity: cut, borderRadius: 3 }} />
      ))}
      <div style={{ position: 'absolute', left: kept - 90, top: -86, width: 180, textAlign: 'center', opacity: cut, fontSize: 48, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>{cutText}</div>
      {innerOld && <div style={{ position: 'absolute', left: 0, top: 0, width: cut > 0 ? kept : w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: 1 - ease(f, innerAt, 8) }}><span style={{ background: '#fff', borderRadius: 12, padding: '0 16px' }}>{innerOld}</span></div>}
      {inner && <div style={{ position: 'absolute', left: 0, top: 0, width: kept, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: '#0a7a52', opacity: ease(f, innerAt, 8) }}><span style={{ background: '#fff', borderRadius: 12, padding: '0 16px' }}>{inner}</span></div>}
    </div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 11 }, (_, i) => <NTile key={i} x={150 + i * 150} y={560} n={i + 1} size={120} start={-30} />)}
      {DS.map((d, k) => {
        const x = interpolate(f, [k * 10, 140], [90 + k * 170, 560 + k * 300], { ...clamp, easing: (t) => 1 - (1 - t) * (1 - t) });
        return <div key={k} style={{ position: 'absolute', left: x - 75, top: 330 - 75 + Math.sin(f / 9 + k * 2) * 10, width: 150, height: 150, borderRadius: '50%', background: d.c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(30,40,80,0.18)' }}>{`× ${d.n}`}</div>;
      })}
    </>
  );
};

// ============================================================ question
const Q = ({ size, hl }: { size: number; hl?: number }) => {
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <>
      How many whole numbers from {k('1')} to {k('360')} are multiples of <Hl on={hl ?? NEVER} color={HL_A}>none</Hl> of {k('2')}, {k('3')} and {k('5')}?
    </>
  );
};
const QBox: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const Question: SceneComponent = ({ scene }) => (
  <>
    <QBox x={120} y={150} w={1680} size={58}><Q size={58} hl={L(scene, 2, 0.35)} /></QBox>
    <ChoiceRow x={150} y={470} w={290} start={(i) => L(scene, i < 3 ? 3 : 4, 0.1 + (i < 3 ? i : i - 3) * 0.28)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const rows = [190, 330, 470];
  const t1 = L(scene, 1, 0);
  const T49 = 900, TY = 560;
  const tgt: [number, number] = [T49 - 20, TY + 95];
  return (
    <>
      <NTile x={T49} y={TY} n="49" size={190} font={100} start={L(scene, 0, 0.05)} end={t1} okAt={L(scene, 0, 0.6)} />
      <NTile x={T49} y={TY} n="50" size={190} font={100} start={t1 + 4} redAt={t1 + 70} shake={t1 + 68} />
      {DS.map((d, i) => (
        <Ball key={`a${i}`} label={`× ${d.n}`} color={d.c} start={L(scene, 0, 0.15 + i * 0.05)} dur={60} from={[200, rows[i]]} to={[1700, rows[i]]} end={t1} bob={i} />
      ))}
      {DS.map((d, i) => (
        <Ball key={`b${i}`} label={`× ${d.n}`} color={d.c} start={L(scene, 1, 0.12 + i * 0.08)} dur={i === 1 ? 70 : 52} from={[200, rows[i]]} to={i === 1 ? [1700, rows[i]] : tgt} hit={i !== 1} bob={i} />
      ))}
      <Chip x={1180} y={610} start={L(scene, 0, 0.75)} end={t1} color={OK} solid size={52}>makes it</Chip>
      <Chip x={1180} y={610} start={t1 + 72} color={RED} solid size={52}>out</Chip>
      <Lbl x={1130} y={720} start={L(scene, 1, 0.28) + 52} size={48} color={RED}>hit by × 2 and × 5</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QBox x={80} y={150} w={1180} size={44}><Q size={44} /></QBox>
    <ChoiceRow x={80} y={450} w={200} size={46} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-groups
const Groups: SceneComponent = ({ scene }) => {
  const t = [L(scene, 1, 0.62), L(scene, 1, 0.76), L(scene, 1, 0.9)];
  const r = [240, 360, 480];
  const eq = [T`360 \div 2 = ${tg('180')}`, T`360 \div 3 = ${tg('120')}`, T`360 \div 5 = ${tg('72')}`];
  return (
    <>
      <Venn start={L(scene, 0, 0.1)} hl={[L(scene, 1, 0.25), L(scene, 1, 0.4), L(scene, 1, 0.55)]} />
      <Lbl x={120} y={785} start={L(scene, 0, 0.3)} size={48} color={C.muted} weight={700}>× n = multiples of n</Lbl>
      <Chip x={1180} y={130} start={L(scene, 0, 0.5)} color={VIO} size={46}>numbers 1 to 360</Chip>
      {eq.map((e, i) => <Row key={i} x={1180} y={r[i]} start={t[i]} tex={e} size={64} />)}
      <Row x={1180} y={620} start={L(scene, 2, 0.4)} tex={T`180 + 120 + 72 = 372`} size={54} />
      <Chip x={1180} y={740} start={L(scene, 2, 0.75)} color={RED} solid size={56}>372 &gt; 360</Chip>
    </>
  );
};

// ============================================================ sol1-overlaps
const Overlaps: SceneComponent = ({ scene }) => {
  const lens = [
    { c: [720, 320], lab: '× 6: 60', lx: 560, ly: 125, at: L(scene, 1, 0.28), side: 'top' },
    { c: [660, 487], lab: '× 10: 36', lx: 120, ly: 470, at: L(scene, 1, 0.5), side: 'left' },
    { c: [780, 487], lab: '× 15: 24', lx: 960, ly: 590, at: L(scene, 1, 0.72), side: 'right' },
  ] as const;
  return (
    <>
      <Venn start={-99} />
      <NTile x={688} y={290} n="6" size={64} font={44} start={L(scene, 0, 0.1)} end={L(scene, 1, 0.1)} okAt={NEVER} />
      <Chip x={1180} y={130} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} color={RED} size={46}>counted 2 times</Chip>
      {lens.map((l, i) => (
        <div key={i}>
          <Leader x1={l.side === 'top' ? l.lx + 110 : l.side === 'left' ? l.lx + 250 : l.lx - 12} y1={l.side === 'top' ? l.ly + 62 : l.ly + 30} x2={l.c[0]} y2={l.c[1]} start={l.at} color={[AMB, VIO, GRN][i]} />
          <Lbl x={l.lx} y={l.ly} start={l.at} size={48} color={INK}>{l.lab}</Lbl>
        </div>
      ))}
      <Row x={1180} y={230} start={L(scene, 1, 0.82)} tex={T`60 + 36 + 24 = 120`} size={60} />
      <Row x={1180} y={330} start={L(scene, 2, 0.5)} tex={T`372 - 120 = 252`} size={60} />
      <Leader x1={505} y1={765} x2={720} y2={455} start={L(scene, 3, 0.1)} color={RED} />
      <Lbl x={400} y={750} start={L(scene, 3, 0.1)} size={48} color={RED}>× 30</Lbl>
      <Row x={1180} y={430} start={L(scene, 3, 0.35)} tex={T`+3 - 3 = 0`} size={60} />
      <Chip x={1180} y={525} start={L(scene, 3, 0.78)} color={OK} solid size={46}>add 12 back</Chip>
      <Row x={1180} y={680} start={L(scene, 4, 0.3)} tex={T`252 + 12 = 264`} size={64} />
      <Chip x={1180} y={780} start={L(scene, 4, 0.8)} color={RED} solid size={46}>hit</Chip>
    </>
  );
};

// ============================================================ sol1-answer
const Answer1: SceneComponent = ({ scene }) => {
  const tA = L(scene, 1, 0);
  return (
    <>
      <Row x={160} y={200} start={L(scene, 0, 0.2)} end={tA + 4} tex={T`360 - 264 = \,?`} size={96} />
      <Row x={160} y={200} start={tA + 6} tex={T`360 - 264 = ${tg('96')}`} size={96} />
      <Badge x={1500} y={290} value="96" start={endOf(scene, 1) - 20} size={110} />
      <Confetti x={1500} y={290} start={endOf(scene, 1) - 20} seed={3} />
      <Chime start={endOf(scene, 1) - 20} />
      <ChoiceRow x={150} y={560} w={290} start={() => 0} green={1} greenT={L(scene, 2, 0.2)} />
    </>
  );
};

// ============================================================ sol2-rounds
const OddRow: React.FC<{ scene: Scene }> = ({ scene }) => {
  const odds = [1, 3, 5, 7, 9, 11, 13, 15];
  return (
    <>
      {odds.map((n, i) => (
        <NTile key={n} x={160 + i * 160} y={540} n={n} size={120} start={L(scene, 2, i < 5 ? 0.22 + i * 0.07 : 0.62 + (i - 5) * 0.04)} end={L(scene, 3, 0.05)} redAt={[3, 9, 15].includes(n) ? L(scene, 2, 0.75 + (n - 3) * 0.01) : NEVER} />
      ))}
      <Lbl x={160} y={480} start={L(scene, 2, 0.18)} end={L(scene, 3, 0.05)} size={44} color={C.muted} weight={700}>odd numbers</Lbl>
    </>
  );
};
const Rounds: SceneComponent = ({ scene }) => (
  <>
    <Bar x={160} y={210} w={1600} start={L(scene, 0, 0.15)} n={2} cutAt={L(scene, 1, 0.12)} dropAt={L(scene, 1, 0.3)} cutText="÷ 2" end={L(scene, 3, 0.02)} innerOld="360" inner="180" innerAt={L(scene, 1, 0.6)} dropText="out" dropTextAt={L(scene, 1, 0.5)} />
    <OddRow scene={scene} />
    <Row x={160} y={600} start={L(scene, 3, 0.4)} tex={T`180 \div 3 = 60`} size={64} />
    <Row x={160} y={710} start={L(scene, 3, 0.7)} tex={T`180 - 60 = 120`} size={64} />
    <Bar x={160} y={210} w={800} start={L(scene, 3, 0.02)} n={3} cutAt={L(scene, 3, 0.1)} dropAt={L(scene, 3, 0.45)} cutText="÷ 3" innerOld="180" inner="120" innerAt={L(scene, 3, 0.8)} dropText="60" dropTextAt={L(scene, 3, 0.6)} />
  </>
);

// ============================================================ sol2-five
const TEN = [1, 5, 7, 11, 13, 17, 19, 23, 25, 29];
const Five: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  return (
    <>
      <Lbl x={160} y={140} start={L(scene, 0, 0.12)} end={t2} size={44} color={C.muted} weight={700}>1 to 30, after rounds one and two</Lbl>
      {TEN.map((n, i) => (
        <NTile key={n} x={160 + i * 160} y={250} n={n} size={130} start={L(scene, 0, 0.35 + i * 0.055)} end={t2} redAt={n % 5 === 0 ? L(scene, 1, 0.55 + (n - 5) * 0.004) : NEVER} />
      ))}
      <Row x={160} y={440} start={L(scene, 1, 0.78)} end={t2} tex={T`\dfrac{2}{10} = \dfrac{1}{5}`} size={80} />
      {Array.from({ length: 12 }, (_, i) => (
        <Card key={i} x={160 + (i % 6) * 260} y={170 + Math.floor(i / 6) * 150} w={230} start={L(scene, 2, 0.12 + i * 0.06)} end={t3} color={GRN} size={60}>
          <div style={{ textAlign: 'center' }}>30</div>
        </Card>
      ))}
      <Lbl x={160} y={500} start={L(scene, 2, 0.7)} end={t3} size={52} color={VIO}>12 blocks of 30 = 360</Lbl>
      <Bar x={160} y={210} w={800} start={t3 + 2} n={5} cutAt={L(scene, 3, 0.1)} dropAt={L(scene, 3, 0.3)} cutText="÷ 5" inner="96" innerOld="120" innerAt={L(scene, 3, 0.8)} dropText="24" dropTextAt={L(scene, 3, 0.5)} />
      <Row x={160} y={420} start={L(scene, 3, 0.4)} tex={T`120 \div 5 = 24`} size={64} />
      <Row x={160} y={520} start={L(scene, 3, 0.72)} tex={T`120 - 24 = ${tg('96')}`} size={64} />
      <Badge x={1500} y={470} value="96" start={endOf(scene, 3) - 20} size={100} />
      <Chime start={endOf(scene, 3) - 20} />
      <Card x={160} y={680} w={1500} start={L(scene, 4, 0.2)} color={VIO} size={54}>Full blocks, nothing left over? Use the rounds.</Card>
    </>
  );
};

// ============================================================ traps
const Cell: React.FC<{ scene: Scene; i: number; x: number; y: number; letter: string; tex: string; note: string; size?: number }> = ({ scene, i, x, y, letter, tex, note, size = 38 }) => (
  <>
    <Chip x={x} y={y} start={L(scene, i, 0.05)} color={RED} size={50} solid>{letter}</Chip>
    <Row x={x + 130} y={y - 4} start={L(scene, i, 0.15)} tex={tex} size={60} />
    <Verdict x={x + 330} y={y + 2} start={L(scene, i, 0.45)} ok={false} text={note} size={size} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const surv = [1, 7, 11, 13, 17, 19, 23, 29];
  return (
    <>
      <Cell scene={scene} i={0} x={80} y={140} letter="E" tex="264" note="the numbers that got hit" />
      <Cell scene={scene} i={1} x={80} y={500} letter="D" tex="120" note="round three is missing" />
      <Row x={80} y={610} start={L(scene, 1, 0.55)} tex={T`360 \to 180 \to 120 \to {\color{#ef4343}\text{?}}`} size={56} />
      <Cell scene={scene} i={2} x={990} y={140} letter="A" tex="48" note="only up to 180" size={48} />
      <div style={{ position: 'absolute', left: 990, top: 260, width: 800, height: 80, opacity: ease(useCurrentFrame(), L(scene, 2, 0.6), 10), display: 'flex', fontSize: 48, fontWeight: 900 }}>
        <div style={{ width: 400, background: '#d6f5e8', border: `5px solid ${GRN}`, borderRadius: '16px 0 0 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>1 to 180</div>
        <div style={{ width: 400, background: '#fff', border: `5px dashed ${C.line}`, color: C.muted, borderRadius: '0 16px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>skipped</div>
      </div>
      <Cell scene={scene} i={3} x={990} y={500} letter="C" tex="97" note="one too many" />
      {surv.map((n, i) => <NTile key={n} x={990 + i * 100} y={600} n={n} size={90} font={48} start={L(scene, 3, 0.5 + i * 0.03)} okAt={0} />)}
      <Row x={990} y={720} start={L(scene, 3, 0.7)} tex={T`12 \times 8 = 96`} size={60} />
    </>
  );
};

// ============================================================ variant
const VBox = ({ x = 160, y = 150, w = 1600, size = 58, hl }: { x?: number; y?: number; w?: number; size?: number; hl?: number }) => {
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <QBox x={x} y={y} w={w} size={size}>
      How many whole numbers from {k('1')} to {k('210')} are multiples of <Hl on={hl ?? NEVER} color={HL_A}>none</Hl> of {k('2')}, {k('5')} and {k('7')}?
    </QBox>
  );
};
const Variant: SceneComponent = ({ scene }) => <VBox hl={L(scene, 1, 0.3)} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VBox x={80} y={150} w={1180} size={44} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const t5 = L(scene, 5, 0);
  const blocks = [0, 1, 2];
  return (
    <>
      <Row x={120} y={140} start={L(scene, 0, 0.5)} tex={T`210 \div 2 = 105`} size={60} />
      <Row x={120} y={235} start={L(scene, 1, 0.3)} tex={T`105 \div 5 = 21`} size={60} />
      <Row x={120} y={330} start={L(scene, 1, 0.75)} tex={T`105 - 21 = 84`} size={60} />
      <Row x={120} y={425} start={L(scene, 2, 0.15)} tex={T`2 \times 5 \times 7 = 70`} size={60} />
      <Row x={120} y={520} start={L(scene, 2, 0.45)} tex={T`210 = 3 \times 70`} size={60} />
      {blocks.map((b) => (
        <Card key={b} x={1000 + b * 290} y={140} w={260} start={L(scene, 2, 0.5 + b * 0.08)} color={VIO} size={48}>
          <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>{ease(useCurrentFrame(), L(scene, 2, 0.82 + b * 0.04), 8) > 0.5 ? '28 left' : '70'}</div>
        </Card>
      ))}
      <Row x={1000} y={250} start={L(scene, 2, 0.78)} end={L(scene, 3, 0)} tex={T`84 \div 3 = 28`} size={60} />
      <Lbl x={1000} y={250} start={L(scene, 3, 0.05)} size={44} color={C.muted} weight={700}>block 1: the sevens left</Lbl>
      {[7, 21, 49, 63].map((n, i) => (
        <NTile key={n} x={1000 + i * 130} y={320} n={n} size={110} font={56} start={L(scene, 3, 0.3 + i * 0.12)} redAt={L(scene, 3, 0.88)} />
      ))}
      <Row x={120} y={615} start={L(scene, 4, 0.3)} tex={T`3 \times 4 = 12`} size={60} />
      <Row x={120} y={710} start={L(scene, 4, 0.75)} end={t5 + 4} tex={T`84 - 12 = \,?`} size={60} />
      <Row x={120} y={710} start={t5 + 6} tex={T`84 - 12 = ${tg('72')}`} size={60} />
      <Badge x={1500} y={640} value="72" start={endOf(scene, 5) - 20} size={100} />
      <Confetti x={1500} y={640} start={endOf(scene, 5) - 20} seed={7} />
      <Chime start={endOf(scene, 5) - 20} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Row cx={960} y={220} start={L(scene, 0, 0.35)} tex={T`\text{all numbers} - ${tr('\\text{hit}')} = ${tg('\\text{dodged}')}`} size={84} />
    <Card x={460} y={470} w={1000} start={L(scene, 1, 0.1)} color={VIO} size={60}><div style={{ textAlign: 'center' }}>Fix the overlaps first</div></Card>
    <SignOff start={at(scene, 2, 0.3)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-groups': Groups,
  'sol1-overlaps': Overlaps,
  'sol1-answer': Answer1,
  'sol2-rounds': Rounds,
  'sol2-five': Five,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: one blank "?" tile between three balls × 2, × 3, × 5. No counts, no Venn, no choices. */
const TB: React.FC<{ x: number; y: number; bg: string; children: React.ReactNode }> = ({ x, y, bg, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 170, height: 170, borderRadius: '50%', background: bg, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{children}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Nothing</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>Hits <span style={{ color: RED }}>Me!</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <TB x={20} y={30} bg={AMB}>× 2</TB>
      <TB x={450} y={30} bg={VIO}>× 3</TB>
      <TB x={235} y={410} bg={GRN}>× 5</TB>
      <div style={{ position: 'absolute', left: 220, top: 200, width: 200, height: 200, borderRadius: 40, background: '#fff', border: `8px dashed ${C.line}`, color: C.muted, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
    </div>
  </ThumbFrame>
);
