import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Figure, GRN, MINI, PUR, type Seq } from './figure';
import { Card, Chime, Fx, LTable, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK } from './parts';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const tg = (s: string) => `\\textcolor{${GRN}}{${s}}`;
const tq = (s: string) => `\\textcolor{${PUR}}{${s}}`;
const tr = (s: string) => `\\textcolor{${RED}}{${s}}`;
const OK = `\\textcolor{#21c45d}{\\checkmark}`;
const P: Seq = [[0, 'p']];
const Q: Seq = [[0, 'q']];
const Mini: React.FC<{ p?: Seq; q?: Seq }> = ({ p = P, q = Q }) => <Figure {...MINI} pSeq={p} qSeq={q} labels={false} />;

// ---------- question text ----------
const hlStyle = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; m?: number }> = ({ size = 46, m = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      The badges are primes <i style={{ color: GRN }}>p</i> and <i style={{ color: PUR }}>q</i>, with <i>p</i> &lt; <i>q</i>. <span style={{ whiteSpace: 'nowrap' }}><i>p</i> divides 6<i>q</i> − 1,</span> and <span style={{ whiteSpace: 'nowrap' }}><i>q</i> divides 6<i>p</i> − 1.</span>{' '}
      <span style={hlStyle(ease(f, m, 18))}>What is the sum of <i>p</i> + <i>q</i> over all such pairs?</span>
    </div>
  );
};
const CH = ['24', '48', '60', '72', '84'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 58, w = 300, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '8px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** A small round-rect chip; `strike` draws a red cross, `glow` a green ring. */
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; text: React.ReactNode; start: number; strike?: number; glow?: number; size?: number; color?: string }> = ({ x, y, w = 150, h = 84, text, start, strike = NEVER, glow = NEVER, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const st = ease(f, strike, 10);
  const gl = ease(f, glow, 10);
  return (
    <div style={{ ...fadeUp(f, start, 10), position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: st > 0.5 ? '#fdeaea' : C.card, border: `5px solid ${st > 0.5 ? RED : gl > 0.5 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: st > 0.5 ? RED : color, whiteSpace: 'nowrap' }}>
      {text}
      {st > 0.01 && <div style={{ position: 'absolute', left: 10, right: 10, top: h / 2 - 3, height: 6, borderRadius: 3, background: RED, transform: `scaleX(${st}) rotate(-12deg)`, transformOrigin: 'left' }} />}
    </div>
  );
};

const Park: React.FC<{ x: number; y: number; a: string; b: string; start: number; w?: number; h?: number; size?: number }> = ({ x, y, a, b, start, w = 300, h = 96, size = 62 }) => (
  <Card x={x} y={y} w={w} h={h} start={start} color={C.green}>
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={`${tg(a)},\\ ${tq(b)}`} size={size} />
    </div>
  </Card>
);

const Answer: React.FC<{ x: number; y: number; start: number; chimeAt: number; text: string }> = ({ x, y, start, chimeAt, text }) => (
  <>
    <Chime at={chimeAt} />
    <Pl cx={x} y={y} start={start} color={C.green} size={84}>{text}</Pl>
  </>
);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return <Figure pSeq={[[0, '?']]} qSeq={[[0, '?']]} bob={t(0, 0.15)} arrow1={t(1, 0.1)} arrow2={t(1, 0.35)} labels={false} />;
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const p: Seq = [[0, '?'], [t(0, 0.25), 'p']];
  const q: Seq = [[0, '?'], [t(0, 0.4), 'q']];
  return (
    <>
      <Card x={60} y={85} w={1800} start={3}>
        <div style={{ padding: '10px 36px' }}>
          <QP size={44} m={t(2, 0.2)} />
        </div>
      </Card>
      <Figure s={0.85} tx={144} ty={160} pSeq={p} qSeq={q} arrow1={-100} arrow2={-100} chip={t(0, 0.6)} lab1={t(1, 0.1)} lab2={t(1, 0.5)} />
      <Chips x={162} y={775} start={(i) => (i < 3 ? t(4, 0.1 + i * 0.3) : t(5, 0.05 + (i - 3) * 0.4))} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Pl cx={960} y={130} start={t(0, 0.05)} color={SLATE} size={42}>example</Pl>
      <Row x={960} y={220} center tex={`12 \\div ${tg('3')} = 4,\\ \\text{left over } 0`} size={84} start={t(0, 0.2)} />
      <Say x={960} y={370} w={900} align="center" start={t(0, 0.45)} size={56} weight={800} color={C.green}>3 divides 12 evenly</Say>
      <Card x={160} y={520} w={1600} h={110} start={t(1, 0.05)} color={GRN}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 24, padding: '0 40px', fontSize: 60, fontWeight: 900 }}>
          <Tex tex={OK} size={64} /> find every pair that passes both tests
        </div>
      </Card>
      <Card x={160} y={660} w={1600} h={110} start={t(1, 0.55)} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 24, padding: '0 40px', fontSize: 60, fontWeight: 900 }}>
          add <i>p</i> + <i>q</i> for <span style={{ borderBottom: `8px solid ${RED}`, color: RED }}>EVERY</span> pair
        </div>
      </Card>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={90} w={1200}>
      <div style={{ padding: '14px 30px' }}>
        <QP size={44} />
      </div>
    </Card>
    <Chips x={60} y={560} start={() => -100} size={46} w={226} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-bound ==============================
const Bound: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const slide = (i: number) => 1 - ease(f, t(0, 0.1 + i * 0.12), 16);
  return (
    <>
      <Mini />
      <Row x={200} y={215} tex={tg('6p-1')} size={60} start={t(0, 0.02)} />
      <div style={{ position: 'absolute', left: 200, top: 300, width: 1200, height: 80, borderRadius: 14, border: `6px solid ${GRN}`, boxSizing: 'border-box', background: C.card }} />
      {[0, 1, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 200 + i * 240 - slide(i) * 600, top: 300, width: 240, height: 80, boxSizing: 'border-box', border: '4px solid #fff', borderRadius: 14, background: PUR, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - slide(i) * 0.9 }}>q</div>
      ))}
      <div style={{ position: 'absolute', left: 680, top: 300, width: 480, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: PUR, opacity: ease(f, t(0, 0.72), 12) }}>…</div>
      <Pl cx={1650} y={310} start={t(0, 0.75)} out={t(3, 0)} color={SLATE} size={56}>how many?</Pl>
      <Row x={200} y={405} tex={`${tg('6p-1')} = k \\times ${tq('q')}`} size={72} start={t(1, 0.2)} />
      <Row x={1665} y={545} tex={`6 \\times ${tq('q')}`} size={56} start={t(2, 0.05)} />
      <div style={{ position: 'absolute', left: 200, top: 540, width: 1440, height: 80, borderRadius: 14, border: `4px solid ${PUR}`, boxSizing: 'border-box', background: C.card, opacity: ease(f, t(2, 0.05), 12), display: 'flex' }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ width: 240, height: '100%', boxSizing: 'border-box', borderRight: i < 5 ? `3px solid ${PUR}` : undefined, background: C.violetSoft, color: PUR, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>q</div>
        ))}
      </div>
      <Say x={480} y={228} w={500} start={t(0, 0.05)} size={40} weight={700} color={SLATE}>sketch, not to scale</Say>
      <Row x={200} y={640} tex={`${tg('6p-1')} < 6p < 6${tq('q')}`} size={72} start={t(2, 0.3)} />
      <Pl cx={1650} y={300} start={t(3, 0.1)} color={C.green} size={70}>k &lt; 6</Pl>
      {[1, 2, 3, 4, 5].map((k) => (
        <Chip key={k} x={400 + (k - 1) * 200} y={760} text={`k = ${k}`} w={180} start={t(3, 0.4 + k * 0.08)} size={44} />
      ))}
    </>
  );
};

// ============================== sol1-cut ==============================
const Cut: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const reasons = ['', 'even', 'multiple of 3', 'even', ''];
  const f = useCurrentFrame();
  const a = ease(f, t(0, 0.1), 20);
  return (
    <>
      <Mini />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: a }}>
        <line x1={150} y1={330} x2={1450} y2={330} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {[400, 1000].map((x) => (
          <line key={x} x1={x} y1={300} x2={x} y2={360} stroke={C.ink} strokeWidth={8} />
        ))}
        {[500, 600, 700, 800, 900].map((x) => (
          <line key={x} x1={x} y1={318} x2={x} y2={342} stroke={C.muted} strokeWidth={4} />
        ))}
        <circle cx={900} cy={330} r={18} fill={GRN} />
      </svg>
      <Row x={400} y={370} center tex="6p-6" size={56} start={t(0, 0.2)} />
      <Row x={1000} y={370} center tex="6p" size={56} start={t(0, 0.2)} />
      <Row x={900} y={200} center tex={tg('6p-1')} size={64} start={t(0, 0.5)} />
      <Pl cx={500} y={470} start={t(1, 0.1)} color={C.blue} size={50}>odd</Pl>
      <Pl cx={1150} y={470} start={t(1, 0.45)} color={C.violet} size={50}>not a multiple of 3</Pl>
      {[1, 2, 3, 4, 5].map((k, i) => (
        <Chip key={k} x={260 + i * 200} y={640} text={`k = ${k}`} w={180} start={-100} size={44} strike={reasons[i] ? t(2, 0.12 + (i - 1) * 0.2) : NEVER} glow={reasons[i] ? NEVER : t(2, 0.8)} />
      ))}
      {reasons.map((r, i) =>
        r ? (
          <Say key={i} x={260 + i * 200 + 90} y={740} w={190} align="center" start={t(2, 0.2 + (i - 1) * 0.2)} size={38} weight={800} color={RED}>
            {r}
          </Say>
        ) : null,
      )}
    </>
  );
};

// ============================== sol1-k1 ==============================
const NumLine: React.FC<{ y: number; start: number; out?: number; gap: string; left: string; xs?: [number, number]; gapAt: number }> = ({ y, start, out, gap, left, xs = [500, 1200], gapAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const g = ease(f, gapAt, 14);
  if (o <= 0.01) return null;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
        <line x1={250} y1={y} x2={1330} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {xs.map((x) => (
          <line key={x} x1={x} y1={y - 26} x2={x} y2={y + 26} stroke={GRN} strokeWidth={10} />
        ))}
        <path d={`M ${xs[0]} ${y + 125} L ${xs[0] + (xs[1] - xs[0]) * g} ${y + 125}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: xs[0] - 300, width: 600, top: y + 32, textAlign: 'center', opacity: o }}><Tex tex={left} size={56} /></div>
      <div style={{ position: 'absolute', left: xs[1] - 300, width: 600, top: y + 32, textAlign: 'center', opacity: o }}><Tex tex="36p" size={56} /></div>
      {xs.map((x) => (
        <div key={x} style={{ position: 'absolute', left: x - 200, width: 400, top: y - 90, display: 'flex', justifyContent: 'center', opacity: o }}>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap' }}>multiple of p</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: (xs[0] + xs[1]) / 2 - 200, width: 400, top: y + 140, textAlign: 'center', opacity: o * g, fontSize: 56, fontWeight: 900, color: RED }}>gap = {gap}</div>
    </>
  );
};

const K1: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Mini p={[[0, 'p'], [t(3, 0.5), '7']]} q={[[0, 'q'], [t(3, 0.85), '41']]} />
      <Row x={200} y={210} tex={`${tq('q')} = ${tg('6p-1')}`} size={64} start={t(0, 0.4)} />
      <Row x={200} y={290} tex={`6${tq('q')} - 1 = 6(6p-1) - 1 = 36p - 6 - 1`} size={60} start={t(1, 0.1)} />
      <Row x={200} y={370} tex={`= 36p - 7`} size={60} start={t(1, 0.6)} />
      <NumLine y={600} start={t(2, 0.05)} out={t(3, 0)} gap="7" left="36p-7" gapAt={t(2, 0.6)} />
      <Row x={1400} y={540} tex={`${tg('p')}\\text{ divides } 7`} size={56} start={t(2, 0.75)} out={t(3, 0)} />
      <Row x={200} y={480} tex={`${tg('p')} = 7`} size={72} start={t(3, 0.3)} />
      <Say x={540} y={490} w={900} start={t(3, 0.3)} size={44} weight={700} color={SLATE}>7 is prime: only 1 and 7 divide it</Say>
      <Row x={200} y={580} tex={`${tq('q')} = 6 \\times 7 - 1 = 41`} size={72} start={t(3, 0.8)} />
      <Row x={200} y={700} tex={`6 \\times 41 - 1 = 245 = 7 \\times 35\\ ${OK}`} size={72} start={t(4, 0.5)} />
      <Park x={880} y={85} a="7" b="41" start={t(4, 0.9)} w={260} size={56} />
    </>
  );
};

// ============================== sol1-k5 ==============================
const K5: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Mini p={[[0, 'p'], [t(4, 0.4), '11']]} q={[[0, 'q'], [t(4, 0.8), '13']]} />
      <Park x={880} y={85} a="7" b="41" start={-100} w={260} size={56} />
      <Row x={200} y={205} tex={`5${tq('q')} = ${tg('6p-1')}`} size={60} start={t(0, 0.4)} />
      <Row x={200} y={285} tex={`5(6${tq('q')} - 1) = 6 \\times 5${tq('q')} - 5`} size={60} start={t(1, 0.2)} out={t(3, 0)} />
      <Say x={200} y={362} w={1250} start={t(1, 0.6)} size={40} weight={700} color={SLATE} out={t(3, 0)}>p divides 6q − 1, so it divides 5 times it too</Say>
      <Row x={200} y={425} tex={`= 6(6p-1) - 5 = 36p - 6 - 5`} size={60} start={t(2, 0.2)} out={t(3, 0)} />
      <Row x={200} y={505} tex={`= 36p - 11`} size={60} start={t(2, 0.7)} out={t(3, 0)} />
      <NumLine y={400} start={t(3, 0.05)} out={t(4, 0)} gap="11" left="36p-11" gapAt={t(3, 0.3)} />
      <Row x={1400} y={380} tex={`${tg('p')}\\text{ divides } 11`} size={56} start={t(3, 0.4)} out={t(3, 0.8)} />
      <Row x={1400} y={380} tex={`${tg('p')} = 11`} size={72} start={t(3, 0.85)} out={t(4, 0)} />
      <Row x={200} y={440} tex={`${tg('p')} = 11`} size={72} start={t(4, 0.12)} />
      <Say x={540} y={450} w={900} start={t(4, 0.12)} size={44} weight={700} color={SLATE}>11 is prime: only 1 and 11 divide it</Say>
      <Row x={200} y={590} tex={`5${tq('q')} = 6 \\times 11 - 1 = 65`} size={68} start={t(4, 0.25)} />
      <Row x={200} y={670} tex={`${tq('q')} = 13`} size={68} start={t(4, 0.65)} />
      <Row x={200} y={760} tex={`6 \\times 13 - 1 = 77 = 11 \\times 7\\ ${OK}`} size={68} start={t(5, 0.5)} />
      <Park x={1180} y={85} a="11" b="13" start={t(5, 0.9)} w={260} size={56} />
    </>
  );
};

// ============================== sol1-total ==============================
const Total: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Mini p={[[0, '11']]} q={[[0, '13']]} />
      <Park x={300} y={262} a="7" b="41" start={-100} w={520} h={130} size={84} />
      <Park x={1000} y={262} a="11" b="13" start={-100} w={520} h={130} size={84} />
      <Row x={560} y={400} center tex={`7 + 41 = 48`} size={84} start={t(0, 0.2)} />
      <Row x={1260} y={400} center tex={`11 + 13 = 24`} size={84} start={t(0, 0.6)} />
      <Row x={960} y={540} center tex={`48 + 24 = 72`} size={120} start={t(1, 0.25)} />
      <Answer x={960} y={720} start={t(1, 0.7)} chimeAt={t(1, 0.95)} text="72 (D)" />
    </>
  );
};

// ============================== sol2-combine ==============================
const PLUS = { tex: '+', color: '', note: '' };
const Parts: React.FC<{ y: number; start: number; items: { tex: string; color: string; note: string }[]; size?: number }> = ({ y, start, items, size = 96 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1500, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 20, ...fadeUp(f, start) }}>
      {items.map((it, i) => (
        <div key={i} style={{ textAlign: i === 0 ? 'right' : 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={it.tex} size={size} />
          {it.note && (
            <div style={{ marginTop: 8, fontSize: 48, fontWeight: 900, color: it.color }}>
              <Tex tex={OK} size={52} /> {it.note}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
const Combine: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Mini />
      <Row x={750} y={180} center tex={`6${tg('p')} + 6${tq('q')} - 1`} size={100} start={t(0, 0.3)} />
      <Parts y={330} start={t(1, 0.1)} items={[{ tex: `6${tg('p')}`, color: GRN, note: 'p goes in' }, PLUS, { tex: `(6${tq('q')} - 1)`, color: GRN, note: 'p goes in' }]} />
      <Parts y={560} start={t(2, 0.1)} items={[{ tex: `6${tq('q')}`, color: PUR, note: 'q goes in' }, PLUS, { tex: `(6${tg('p')} - 1)`, color: PUR, note: 'q goes in' }]} />
    </>
  );
};

// ============================== sol2-bound ==============================
const Bound2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Mini />
      <Row x={200} y={210} tex={`6p + 6q - 1`} size={60} start={-100} />
      <Row x={200} y={300} tex={`${tg('p')} \\times ${tq('q')} \\text{ divides } 6p + 6q - 1`} size={64} start={t(0, 0.2)} />
      <Say x={200} y={385} w={1200} start={t(0, 0.6)} size={42} weight={700} color={SLATE}>different primes, so both fit together</Say>
      <Row x={200} y={450} tex={`p \\times q \\le 6p + 6q - 1 < 6q + 6q = 12q`} size={60} start={t(1, 0.3)} />
      <Row x={200} y={550} tex={`p \\times ${tr('\\cancel{q}')} < 12 \\times ${tr('\\cancel{q}')}`} size={68} start={t(2, 0.15)} />
      <Row x={200} y={650} tex={`p < 12`} size={84} start={t(2, 0.5)} />
      {[2, 3, 5, 7, 11].map((p, i) => (
        <Chip key={p} x={760 + i * 170} y={660} w={140} h={80} text={`${p}`} start={t(2, 0.7 + i * 0.05)} size={52} color={GRN} />
      ))}
    </>
  );
};

// ============================== sol2-list ==============================
const List2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const X = <Tex tex={tr('\\times')} size={56} />;
  const c = (s: string) => <Tex tex={s} size={50} />;
  return (
    <>
      <Mini />
      <LTable
        x={80} y={220} widths={[140, 330, 140, 250, 300]} heads={['p', '6p − 1', 'q', '6q − 1', 'p goes in?']} headStart={t(0, 0.4)} size={50}
        rows={[
          { cells: [c('5'), c('29'), c('29'), <span key="v" style={{ opacity: ease(f, t(2, 0.4), 10) }}>{c('173')}</span>, X], start: t(1, 0.1), cellAt: t(2, 0.8), hl: undefined },
          { cells: [c('7'), c('41'), c('41'), c('245'), <Tex key="k" tex={OK} size={56} />], start: t(3, 0.1), cellAt: t(3, 0.45) },
          { cells: [c('11'), c('65 = 5 \\times 13'), c('13'), c('77'), <Tex key="k" tex={OK} size={56} />], start: t(3, 0.6), cellAt: t(3, 0.9) },
        ]}
      />
      <Chip x={1380} y={290} w={110} h={80} text="2" start={t(0, 0.05)} strike={t(0, 0.4)} size={50} />
      <Chip x={1520} y={290} w={110} h={80} text="3" start={t(0, 0.1)} strike={t(0, 0.6)} size={50} />
      <Say x={1330} y={390} w={560} start={t(0, 0.6)} size={38} weight={800} color={RED}>6q − 1 is one below a multiple of 6</Say>
      <Say x={1330} y={540} w={560} start={t(3, 0.7)} size={38} weight={800} color={SLATE}>5 is too small: q must be bigger than p, so q = 13</Say>
      <Row x={640} y={570} center tex={`48 + 24 = 72`} size={90} start={t(4, 0.3)} />
      <Pl cx={450} y={720} start={t(5, 0.2)} color={C.blue} size={50}>short list</Pl>
      <Pl cx={900} y={720} start={t(5, 0.45)} color={C.violet} size={50}>or algebra</Pl>
    </>
  );
};

// ============================== traps ==============================
const TCard: React.FC<{ i: number; letter: string; tex: string; start: number; color: string; children?: React.ReactNode; size?: number }> = ({ i, letter, tex, start, color, children, size = 56 }) => (
  <Card x={80 + i * 445} y={200} w={425} h={400} start={start} color={color}>
    <div style={{ padding: '14px 10px', textAlign: 'center' }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: SLATE }}>Choice {letter}</div>
      <div style={{ marginTop: 14, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} /></div>
      {children}
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const slot = (txt: string, a: number, b?: number, bt?: string) => (
    <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
      <div style={{ fontSize: 50, fontWeight: 900, padding: '8px 28px', borderRadius: 20, border: `5px dashed ${C.line}`, color: SLATE, opacity: 1 - ease(f, b ?? NEVER, 8) }}>{txt}</div>
      {b !== undefined && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 215, textAlign: 'center', opacity: ease(f, b, 10), fontSize: 56, fontWeight: 900, color: C.green }}>
          <Tex tex={bt ?? ''} size={56} />
        </div>
      )}
    </div>
  );
  const X2 = (a: number) => (
    <span style={{ fontSize: 70, fontWeight: 900, color: RED, opacity: ease(f, a, 8), marginLeft: 14, verticalAlign: 'middle' }}>✗</span>
  );
  return (
    <>
      <TCard i={0} letter="A" tex="11 + 13 = 24" start={t(0, 0.1)} color={RED}>{slot('+ ?', t(0, 0.5), t(1, 0.75), `${tg('+\\ 7')},\\ ${tq('41')}`)}</TCard>
      <TCard i={1} letter="B" tex="7 + 41 = 48" start={t(1, 0.2)} color={RED}>{slot('+ ?', t(1, 0.4), t(1, 0.8), `${tg('+\\ 11')},\\ ${tq('13')}`)}</TCard>
      <TCard i={2} letter="C" tex="48 + 12 = 60" start={t(2, 0.2)} color={RED}>
        <div style={{ marginTop: 24, fontSize: 52, whiteSpace: 'nowrap' }}><Tex tex={`${tr('12 = 5 + 7')}`} size={52} />{X2(t(3, 0.5))}</div>
      </TCard>
      <TCard i={3} letter="E" tex="48 + 24 + 12" start={t(2, 0.6)} color={RED}>
        <Tex tex="= 84" size={56} />
        <div style={{ marginTop: 24, fontSize: 52, whiteSpace: 'nowrap' }}><Tex tex={`${tr('12 = 5 + 7')}`} size={52} />{X2(t(3, 0.5))}</div>
      </TCard>
      <Row x={400} y={650} tex={`6 \\times 7 - 1 = 41`} size={64} start={t(3, 0.1)} />
      <Row x={1100} y={650} tex={`41 = 5 \\times 8 + 1`} size={64} start={t(3, 0.4)} />
      <Say x={400} y={745} w={1300} start={t(3, 0.6)} size={48} weight={800} color={RED}>5 leaves a remainder of 1, so the pair 5, 7 fails</Say>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Figure pSeq={P} qSeq={Q} arrow1={-100} arrow2={-100} lab1={-100} lab2={-100} chip={-100} flipAt={t(0, 0.5)} hl1={t(1, 0.25)} hl2={t(1, 0.6)} />
      <Pl cx={960} y={750} start={t(2, 0.5)} color={C.green} size={60}>exactly one pair</Pl>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Figure s={0.8} tx={-200} ty={-30} pSeq={P} qSeq={Q} arrow1={-100} arrow2={-100} lab1={-100} lab2={-100} chip={-100} flipAt={-100} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================== var-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Mini p={[[0, 'p'], [t(4, 0.3), '5']]} q={[[0, 'q'], [t(4, 0.6), '19']]} />
      <Row x={200} y={200} tex={`${tg('4p-1')} = k \\times ${tq('q')}`} size={64} start={t(0, 0.3)} />
      {[1, 2, 3].map((k) => (
        <Chip key={k} x={200 + (k - 1) * 200} y={300} w={180} text={`k = ${k}`} start={t(0, 0.6 + k * 0.08)} size={44} strike={k === 2 ? t(0, 0.9) : NEVER} />
      ))}
      <Say x={400} y={392} w={180} align="center" start={t(0, 0.9)} size={38} weight={800} color={RED}>even</Say>
      <Row x={200} y={460} tex={`4${tq('q')} - 1 = 4(4p-1) - 1 = 16p - 5`} size={60} start={t(1, 0.15)} out={t(3, 0)} />
      <Row x={200} y={550} tex={`${tg('p')}\\text{ divides } 5,\\ p = 5,\\ ${tq('q')} = 4 \\times 5 - 1 = 19`} size={60} start={t(1, 0.6)} out={t(3, 0)} />
      <Row x={200} y={650} tex={`4 \\times 19 - 1 = 75 = 5 \\times 15\\ ${OK}`} size={60} start={t(2, 0.5)} out={t(3, 0)} />
      <Row x={200} y={460} tex={`3(4${tq('q')} - 1) = 4(4p-1) - 3 = 16p - 7`} size={60} start={t(3, 0.1)} out={t(4, 0)} />
      <Row x={200} y={550} tex={`p = 7,\\ 3${tq('q')} = 4 \\times 7 - 1 = 27,\\ q = 9`} size={60} start={t(3, 0.55)} out={t(4, 0)} />
      <Row x={200} y={650} tex={`9 = 3 \\times 3\\ ${tr('\\times\\ \\text{not prime}')}`} size={60} start={t(3, 0.8)} out={t(4, 0)} />
      <Park x={560} y={450} a="5" b="19" start={t(4, 0.2)} w={800} h={170} size={110} />
      <Answer x={960} y={680} start={t(4, 0.5)} chimeAt={t(4, 0.95)} text="only one pair" />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  return (
    <>
      <Say x={960} y={110} w={1500} align="center" start={t(0, 0.05)} size={56} weight={900} color={GRN}>a number that divides something a bit bigger</Say>
      <div style={{ position: 'absolute', left: 300, top: 250, width: 1320, height: 100, borderRadius: 16, border: `6px solid ${GRN}`, boxSizing: 'border-box', background: C.card, display: 'flex', opacity: ease(f, t(0, 0.2), 12) }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 330, height: '100%', boxSizing: 'border-box', borderRight: i < 3 ? '4px solid #fff' : undefined, background: PUR, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t(0, 0.35 + i * 0.1), 10) }}>q</div>
        ))}
      </div>
      <Say x={960} y={390} w={1500} align="center" start={t(0, 0.8)} size={56} weight={900} color={PUR}>fits just a few times</Say>
      <Card x={210} y={540} w={1500} h={190} start={t(1, 0.15)} color={C.blue}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>try each fit, then check every pair</div>
      </Card>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bound': Bound,
  'sol1-cut': Cut,
  'sol1-k1': K1,
  'sol1-k5': K5,
  'sol1-total': Total,
  'sol2-combine': Combine,
  'sol2-bound': Bound2,
  'sol2-list': List2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VSol,
  recap: Recap,
};
void Fx;

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: C.red }}>Only One</span></span>, 'Match?']}>
    <div style={{ position: 'relative', width: 640, height: 560, overflow: 'hidden' }}>
      <Figure s={0.55} tx={-208} ty={40} pSeq={[[0, 'p']]} qSeq={[[0, 'q']]} arrow1={-100} arrow2={-100} thumb />
    </div>
  </ThumbFrame>
);
