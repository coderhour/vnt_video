import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU, Card, Chime, Chip, ChoiceRow, GRN, Mk, NEVER, OK, PUR, Pl, QPrompt, RED, Row, SLATE, SLUG, Say, TICK, tA, tB, tG, tP, tR, tS, type Kind } from './parts';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const pulse = Math.sin(Math.min(1, Math.max(0, (f - t(0, 0.62)) / 22)) * Math.PI);
  const qs = [[1180, 190], [1400, 190], [1620, 190], [1290, 360], [1510, 360]];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 230, width: 1000, textAlign: 'center', whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * pulse})` }}>
        <Tex tex={`\\sigma(n) = ${tG('168')}`} size={150} />
      </div>
      {qs.map(([x, y], i) => (
        <Chip key={i} x={x} y={y} v="n = ?" kind="n" w={190} h={120} size={46} />
      ))}
      <Pl cx={420} y={520} start={t(1, 0.05)} color={PUR} size={72}>More than 5?</Pl>
      <Pl cx={420} y={650} start={t(1, 0.25)} color={BLU} size={72}>Fewer?</Pl>
      <Say x={1100} y={600} w={700} start={t(1, 0.4)} size={84} weight={900} color={AMB} align="center">
        <div style={{ transform: `translateY(${-Math.abs(Math.sin((f - t(1, 0.4)) / 9)) * 22}px)` }}>Guess now!</div>
      </Say>
    </>
  );
};

// ============================== question ==============================
const QuestionCard: React.FC<{ scene: Scene; compact?: boolean; marks?: boolean }> = ({ scene, compact, marks }) => {
  const t = tt(scene);
  if (compact) {
    return (
      <>
        <Card x={80} y={110} w={1130} start={-100}>
          <div style={{ padding: '14px 28px' }}>
            <QPrompt size={44} />
          </div>
        </Card>
        <ChoiceRow x={80} y={470} start={() => -100} size={52} w={206} gap={14} />
      </>
    );
  }
  return (
    <>
      <Card x={100} y={120} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QPrompt size={56} markA={marks ? t(1, 0.45) : NEVER} markB={marks ? t(2, 0.55) : NEVER} />
        </div>
      </Card>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QuestionCard scene={scene} marks />
      <ChoiceRow x={150} y={500} start={(i) => t(3, 0.18 + i * 0.14)} size={72} w={290} gap={28} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const divs = [1, 2, 3, 6];
  const n3 = t(2, 0);
  // fast counter: 1..41 over the first 60% of line 2, then it stops and "slow!" appears
  const cs = t(2, 0.25);
  const ce = t(2, 0.62);
  const cnt = Math.max(1, Math.min(41, Math.round(1 + ((f - cs) / (ce - cs)) * 40)));
  const stopped = f >= ce;
  return (
    <>
      {divs.map((d, i) => (
        <Chip key={d} x={330 + i * 200} y={190} v={d} start={t(0, 0.15 + i * 0.12)} w={150} h={110} size={64} out={n3} />
      ))}
      <Row x={150} y={310} tex="1 + 2 + 3 + 6 = 12" start={t(0, 0.7)} size={84} out={n3} />
      <Row x={150} y={470} tex={`\\sigma(6) = ${tG('12')}`} start={t(1, 0.04)} size={96} out={n3} />
      <Row x={150} y={620} tex={`\\sigma(n) = ${tG('168')}`} start={t(1, 0.45)} size={96} out={n3} />
      <Pl cx={1250} y={640} start={t(1, 0.68)} color={BLU} size={60} out={n3}>find ALL n</Pl>
      {/* line 2: n is one of its own divisors, so n < 168 */}
      <Row x={150} y={200} tex="1 + \cdots + n = \sigma(n) = 168" start={t(2, 0.05)} size={76} />
      <Row x={150} y={340} tex={`n < ${tG('168')}`} start={t(2, 0.2)} size={110} />
      {f >= cs - 6 && (
        <div style={{ position: 'absolute', left: 1230, top: 330, width: 330, height: 220, borderRadius: 32, background: '#fff', border: `6px solid ${stopped ? RED : SLATE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: C.ink, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, cs - 6, 6) }}>
          {cnt}
        </div>
      )}
      <Pl cx={1395} y={590} start={ce} color={RED} size={64}>slow!</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard scene={scene} compact />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-formula ==============================
const Formula: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o4 = t(4, 0);
  const rows: [number, number, number][] = [[1, 2, 4], [2, 6, 12], [5, 10, 20]];
  // grid: rows = picks from (1+2+4), columns = picks from (1+3)(1+5)
  const rv = [1, 2, 4];
  const cv = [1, 3, 5, 15];
  const gx = 560;
  const gy = 430;
  const cw = 190;
  const rh = 100;
  void rows;
  const f = useCurrentFrame();
  return (
    <>
      <Row x={110} y={130} tex={`60 = 4 \\times 3 \\times 5`} start={t(0, 0.25)} size={72} out={t(0, 0.55)} />
      <Row x={110} y={130} tex={`60 = ${tP('2^2')} \\times ${tG('3')} \\times ${cl2(BLU, '5')}`} start={t(0, 0.58)} size={72} />
      <Row x={110} y={235} tex={`(${tP('1 + 2 + 4')})\\,(${tG('1 + 3')})\\,(${cl2(BLU, '1 + 5')})`} start={t(1, 0.35)} size={80} />
      {/* divisor grid */}
      {[0, 1, 2].map((i) =>
        cv.map((c, j) => {
          const idx = i * 4 + j;
          const s = t(2, 0.12 + (idx / 12) * 0.78);
          const v = rv[i] * c;
          return <Chip key={`${i}-${j}`} x={gx + j * cw + cw / 2} y={gy + i * rh + rh / 2} v={v} start={s} w={170} h={86} size={52} kind={v === 60 ? 'g' : 'n'} to={t(3, 0.1)} out={o4} />;
        }),
      )}
      {rv.map((r, i) => (
        <Row key={`r${i}`} x={420} y={gy + i * rh + 22} tex={tP(String(r))} start={t(2, 0.02)} size={52} out={o4} />
      ))}
      {cv.map((c, j) => (
        <Row key={`c${j}`} x={gx + j * cw + (c >= 10 ? 62 : 74)} y={gy - 70} tex={j === 0 ? tS('1') : j === 1 ? tG('3') : j === 2 ? cl2(BLU, '5') : cl2(SLATE, '15')} start={t(2, 0.02)} size={52} out={o4} />
      ))}
      <Row x={1430} y={410} tex={`\\sigma(60)`} start={t(3, 0.1)} size={64} out={o4} />
      <Row x={1430} y={500} tex={`= ${tP('7')} \\times ${tG('4')} \\times ${cl2(BLU, '6')}`} start={t(3, 0.25)} size={64} out={o4} />
      <Row x={1430} y={590} tex={`= ${tG('168')}`} start={t(3, 0.5)} size={64} out={o4} />
      <Pl cx={1640} y={690} start={t(3, 0.7)} color={OK} size={48} out={o4}>60 works</Pl>
      <Mk x={1805} y={420} ok start={t(3, 0.7)} out={o4} />
      {/* generic block templates */}
      <Chip x={420} y={520} v={<Tex tex="1 + p" size={72} />} start={t(4, 0.1)} w={330} h={150} kind="g" to={t(4, 0.1)} />
      <Chip x={960} y={520} v={<Tex tex="1 + p + p^2" size={72} />} start={t(4, 0.4)} w={460} h={150} kind="g" to={t(4, 0.4)} />
      <Chip x={1520} y={520} v={<Tex tex="1 + p + p^2 + p^3" size={64} />} start={t(4, 0.65)} w={560} h={150} kind="g" to={t(4, 0.65)} />
      <Say x={960} y={650} w={1500} start={t(4, 0.8)} size={56} color={C.muted} align="center">a block = one prime power</Say>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const cl2 = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ============================== sol1-blocks ==============================
const V168 = [1, 2, 3, 4, 6, 7, 8, 12, 14, 21, 24, 28, 42, 56, 84, 168];
type Spec = { kind: Kind; label?: string; line: number };
const SPEC: Record<number, Spec> = {
  1: { kind: 'd', line: 7 },
  2: { kind: 'x', label: '1+1', line: 7 },
  3: { kind: 'p', label: '1+2', line: 2 },
  4: { kind: 'g', label: '1+3', line: 2 },
  6: { kind: 'g', label: '1+5', line: 2 },
  7: { kind: 'p', label: '1+2+4', line: 5 },
  8: { kind: 'g', label: '1+7', line: 2 },
  12: { kind: 'g', label: '1+11', line: 3 },
  14: { kind: 'g', label: '1+13', line: 3 },
  21: { kind: 'x', label: '1+20', line: 6 },
  24: { kind: 'g', label: '1+23', line: 3 },
  28: { kind: 'x', label: '1+27', line: 6 },
  42: { kind: 'g', label: '1+41', line: 4 },
  56: { kind: 'x', label: '1+55', line: 6 },
  84: { kind: 'g', label: '1+83', line: 4 },
  168: { kind: 'g', label: '1+167', line: 4 },
};
const Blocks: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const longer = [
    { v: '7', ok: true },
    { v: '13', ok: false },
    { v: '15', ok: false },
    { v: '31', ok: false },
    { v: '40', ok: false },
  ];
  return (
    <>
      <Row x={120} y={540} tex={`\\text{blocks multiply to } 168`} start={t(0, 0.2)} size={64} />
      <Row x={120} y={625} tex={`\\Rightarrow\\; \\text{each block divides } 168`} start={t(0, 0.5)} size={64} />
      <Row x={120} y={715} tex={`168 = ${tP('2^3')} \\times ${tG('3')} \\times ${cl2(BLU, '7')}`} start={t(1, 0.1)} size={72} />
      {V168.map((v, i) => {
        const sp = SPEC[v];
        const x = 150 + (i % 8) * 180;
        const y = 240 + Math.floor(i / 8) * 195;
        const showAt = t(1, 0.3 + (i / 16) * 0.5);
        return <Chip key={v} x={x} y={y} v={v} kind={sp.kind} label={sp.label} to={t(sp.line, 0.25)} start={showAt} w={166} h={160} />;
      })}
      <Pl cx={1700} y={170} start={t(5, 0.3)} color={SLATE} size={44}>longer blocks</Pl>
      {longer.map((l, i) => {
        const s = t(5, 0.45 + i * 0.07);
        const fo = fadeUp(f, s);
        const col = l.ok ? OK : RED;
        return (
          <div key={l.v} style={{ position: 'absolute', left: 1580, top: 245 + i * 72, width: 230, display: 'flex', alignItems: 'center', gap: 18, ...fo }}>
            <div style={{ width: 120, textAlign: 'right', fontSize: 58, fontWeight: 900, color: l.ok ? C.ink : '#8a91a0' }}>{l.v}</div>
            {l.ok ? <span style={{ fontSize: 40, fontWeight: 900, color: col }}>divides</span> : <Mk x={0} y={0} ok={false} start={s + 4} size={44} />}
            {!l.ok && <div style={{ width: 44 }} />}
          </div>
        );
      })}
      <Say x={1560} y={620} w={320} start={t(5, 0.75)} size={44} weight={700} color={C.muted} align="center">the rest: 57, 63, 121, 127, 133, 156</Say>
    </>
  );
};

// ============================== sol1-build ==============================
const TILES = [
  { v: 3, k: 'p' }, { v: 4, k: 'g' }, { v: 6, k: 'g' }, { v: 7, k: 'p' }, { v: 8, k: 'g' }, { v: 12, k: 'g' }, { v: 14, k: 'g' }, { v: 24, k: 'g' }, { v: 42, k: 'g' }, { v: 84, k: 'g' }, { v: 168, k: 'g' },
] as const;
const BOARD = [167, 143, 123, 92, 78, 60];
const Build: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  // rings: [value, line, colour, inFrac, outLine]
  const rings: { v: number; a: number; b: number; col: string }[] = [
    { v: 3, a: t(0, 0.35), b: t(1, 0), col: PUR },
    { v: 7, a: t(0, 0.35), b: t(1, 0), col: PUR },
    { v: 168, a: t(1, 0.1), b: t(2, 0), col: GRN },
    { v: 12, a: t(2, 0.1), b: t(3, 0), col: GRN },
    { v: 14, a: t(2, 0.1), b: t(3, 0), col: GRN },
    { v: 4, a: t(3, 0.1), b: t(4, 0), col: GRN },
    { v: 42, a: t(3, 0.1), b: t(4, 0), col: GRN },
    { v: 7, a: t(4, 0.1), b: t(5, 0), col: PUR },
    { v: 24, a: t(4, 0.1), b: t(5, 0), col: GRN },
    { v: 3, a: t(5, 0.1), b: t(6, 0), col: PUR },
    { v: 4, a: t(5, 0.1), b: t(6, 0), col: GRN },
    { v: 14, a: t(5, 0.1), b: t(6, 0), col: GRN },
    { v: 4, a: t(6, 0.1), b: t(7, 0), col: GRN },
    { v: 6, a: t(6, 0.1), b: t(7, 0), col: GRN },
    { v: 7, a: t(6, 0.1), b: t(7, 0), col: PUR },
    { v: 3, a: t(7, 0.1), b: t(8, 0), col: RED },
    { v: 7, a: t(7, 0.1), b: t(8, 0), col: RED },
    { v: 8, a: t(7, 0.1), b: t(8, 0), col: RED },
    { v: 3, a: t(8, 0.1), b: t(9, 0), col: RED },
    { v: 4, a: t(8, 0.1), b: t(9, 0), col: RED },
    { v: 6, a: t(8, 0.1), b: t(9, 0), col: RED },
    { v: 8, a: t(8, 0.1), b: t(9, 0), col: RED },
  ];
  const slotAt = [t(1, 0.6), t(2, 0.6), t(3, 0.6), t(4, 0.6), t(5, 0.6), t(6, 0.6)];
  const done = t(9, 0.1);
  const badgeAt = t(9, 0.62);
  // equation rows: [line, tex A, tex B]
  const eq: { l: number; a: string; b?: string; red?: boolean }[] = [
    { l: 1, a: `\\text{one block: } ${tG('168')}`, b: `n = ${tG('167')}` },
    { l: 2, a: `12 \\times 14 = 168`, b: `n = 11 \\times 13 = ${tG('143')}` },
    { l: 3, a: `4 \\times 42 = 168`, b: `n = 3 \\times 41 = ${tG('123')}` },
    { l: 4, a: `7 \\times 24 = 168`, b: `n = 2^2 \\times 23 = ${tG('92')}` },
    { l: 5, a: `3 \\times 4 \\times 14 = 168`, b: `n = 2 \\times 3 \\times 13 = ${tG('78')}` },
    { l: 6, a: `4 \\times 6 \\times 7 = 168`, b: `n = 3 \\times 5 \\times 2^2 = ${tG('60')}` },
  ];
  return (
    <>
      {TILES.map((tl, i) => (
        <Chip key={tl.v} x={170 + i * 130} y={190} v={tl.v} kind={tl.k} to={-100} start={-100} w={118} h={100} size={52} />
      ))}
      {rings.map((r, i) => (
        <RingAt key={i} idx={TILES.findIndex((x) => x.v === r.v)} a={r.a} b={r.b} col={r.col} />
      ))}
      <Pl cx={760} y={400} start={t(0, 0.4)} out={t(1, 0)} color={PUR} size={56}>same prime 2: use only one</Pl>
      {eq.map((e) => (
        <div key={e.l}>
          <Row x={110} y={340} tex={e.a} start={t(e.l, 0.1)} out={e.l < 6 ? t(e.l + 1, 0) : t(7, 0)} size={72} />
          <Row x={110} y={450} tex={e.b!} start={t(e.l, 0.45)} out={e.l < 6 ? t(e.l + 1, 0) : t(7, 0)} size={72} />
        </div>
      ))}
      <Row x={110} y={340} tex={`{\\color{${RED}}\\cancel{3 \\times 7 \\times 8 = 168}}`} start={t(7, 0.1)} out={t(8, 0)} size={72} />
      <Pl cx={760} y={470} start={t(7, 0.45)} out={t(8, 0)} color={PUR} size={52}>both use the prime 2</Pl>
      <Row x={110} y={340} tex={`3 \\times 4 \\times 6 \\times 8 = ${tR('576 > 168')}`} start={t(8, 0.25)} out={t(9, 0)} size={72} />
      {/* results board: fills one by one */}
      <Pl cx={1690} y={280} start={t(1, 0.3)} color={SLATE} size={44}>n found</Pl>
      {BOARD.map((n, i) => {
        const s = slotAt[i];
        const p = pop(f, s);
        if (p <= 0.01) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: 1570, top: 350 + i * 72, width: 240, height: 62, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${p})`, opacity: Math.min(1, p * 2), boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {n}
          </div>
        );
      })}
      {/* the count and answer: only now */}
      {f >= done && (
        <div style={{ position: 'absolute', left: 280, top: 330, width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: ease(f, done, 10), transform: `scale(${pop(f, done)})` }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>
            <Tex tex={`167,\\ 143,\\ 123,\\ 92,\\ 78,\\ 60`} size={60} />
          </div>
          <div style={{ background: OK, color: '#fff', borderRadius: 40, padding: '10px 70px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', opacity: ease(f, badgeAt, 8), transform: `scale(${pop(f, badgeAt)})` }}>A &nbsp;6</div>
        </div>
      )}
      <Chime at={t(9, 0.97)} />
    </>
  );
};
const RingAt: React.FC<{ idx: number; a: number; b: number; col: string }> = ({ idx, a, b, col }) => {
  const f = useCurrentFrame();
  const r = ease(f, a, 8) * (1 - ease(f, b, 10));
  if (r <= 0.01 || idx < 0) return null;
  return <div style={{ position: 'absolute', left: 170 + idx * 130 - 59 - 9, top: 190 - 50 - 9, width: 118 + 18, height: 100 + 18, boxSizing: 'border-box', border: `8px solid ${col}`, borderRadius: 24, opacity: r }} />;
};

// ============================== sol2 ==============================
const SHAPES = ['p', 'p \\times q', 'p^2 \\times \\cdots', 'p \\times q \\times r', 'p^3 \\times \\cdots'];
const Sol2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const resAt = [t(1, 0.7), t(3, 0.8), t(5, 0.8), t(7, 0.75), t(4, 0.9)];
  const res = [`167`, `123,\\ 143`, `60,\\ 92`, `78`, ``];
  const ok = [true, true, true, true, false];
  const pairs: [number, number][] = [[3, 56], [4, 42], [6, 28], [7, 24], [8, 21], [12, 14]];
  const good = [false, true, false, false, false, true];
  const p0 = t(1, 0);
  const pOut = t(2, 0);
  return (
    <>
      {/* left list */}
      {SHAPES.map((s, i) => (
        <div key={i}>
          <Row x={90} y={150 + i * 130} tex={s} start={t(0, 0.2 + i * 0.12)} size={56} />
          {f >= resAt[i] && (
            <div style={{ position: 'absolute', left: 385, top: 150 + i * 130 + 4, opacity: ease(f, resAt[i], 8), display: 'flex', alignItems: 'center', gap: 10 }}>
              {ok[i] ? <Tex tex={tG(res[i])} size={42} /> : <span style={{ fontSize: 44, fontWeight: 800, color: '#8a91a0' }}>no fit</span>}
            </div>
          )}
          {f >= resAt[i] && <Mk x={585} y={150 + i * 130 + 8} ok={ok[i]} start={resAt[i]} size={44} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 648, top: 130, width: 6, height: 640, background: C.line, borderRadius: 3 }} />
      {/* right panel: line 1, a prime */}
      <Row x={700} y={200} tex={`\\sigma(p) = p + 1 = 168`} start={p0 + 6} out={pOut} size={72} />
      <Row x={700} y={320} tex={`p = ${tG('167')}`} start={t(1, 0.45)} out={pOut} size={96} />
      <Pl cx={1250} y={470} start={t(1, 0.65)} out={pOut} color={OK} size={50}>167 is prime</Pl>
      {/* line 2: two primes */}
      <Row x={700} y={200} tex={`\\sigma(p \\times q) = (p + 1)(q + 1)`} start={t(2, 0.3)} out={t(3, 0)} size={72} />
      <Row x={700} y={330} tex={`168 = (p+1) \\times (q+1)`} start={t(2, 0.65)} out={t(3, 0)} size={64} />
      {/* line 3: the six pairs */}
      {pairs.map(([a, b], i) => {
        const s = t(3, 0.1 + i * 0.12);
        const bad = !good[i];
        const hi = (n: number) => (n === 7 || n === 3 ? tP(String(n)) : String(n));
        void hi;
        return (
          <div key={i}>
            <Row x={700} y={140 + i * 100} tex={`${a} \\times ${b} \\to ${a - 1},\\ ${b - 1}`} start={s} out={t(4, 0)} size={56} color={bad ? '#8a91a0' : C.ink} />
            <Mk x={1330} y={146 + i * 100} ok={!bad} start={s + 8} out={t(4, 0)} size={46} />
          </div>
        );
      })}
      <Say x={1400} y={190} w={470} start={t(3, 0.5)} out={t(4, 0)} size={44} weight={700} color={C.muted}>both must be prime</Say>
      {/* line 4: squares */}
      <Row x={700} y={170} tex={`1 + p + p^2:\\quad 7,\\ 13,\\ 31,\\ \\dots`} start={t(4, 0.1)} out={t(5, 0)} size={64} />
      <Row x={700} y={300} tex={`${tG('7')} \\mid 168 \\;\\Rightarrow\\; p = ${tP('2')}`} start={t(4, 0.55)} out={t(5, 0)} size={72} />
      <Row x={700} y={440} tex={`p^3:\\ 15,\\ 40,\\ 156 \\;\\;\\text{none divide 168}`} start={t(4, 0.85)} out={t(5, 0)} size={44} color="#8a91a0" />
      {/* line 5: 168 / 7 = 24 */}
      <Row x={700} y={150} tex={`168 \\div 7 = 24`} start={t(5, 0.1)} out={t(6, 0)} size={68} />
      <Row x={700} y={270} tex={`24 = 1 + 23 \\Rightarrow n = 2^2 \\times 23 = ${tG('92')}`} start={t(5, 0.35)} out={t(6, 0)} size={56} />
      <Row x={700} y={390} tex={`24 = 4 \\times 6 \\Rightarrow n = 2^2 \\times 3 \\times 5 = ${tG('60')}`} start={t(5, 0.65)} out={t(6, 0)} size={56} />
      {/* line 6: 3 x 8 */}
      <Row x={700} y={170} tex={`24 = {\\color{${RED}}\\cancel{3 \\times 8}}`} start={t(6, 0.1)} out={t(7, 0)} size={80} />
      <Row x={700} y={310} tex={`3 = 1 + 2`} start={t(6, 0.4)} out={t(7, 0)} size={72} />
      <Pl cx={1250} y={440} start={t(6, 0.55)} out={t(7, 0)} color={PUR} size={50}>prime 2 again</Pl>
      {/* line 7: triples */}
      {[
        { a: [3, 4, 14], r: '2,\\ 3,\\ 13', ok: true, end: `\\Rightarrow n = ${tG('78')}` },
        { a: [3, 7, 8], r: `2,\\ ${tR('6')},\\ 7`, ok: false, end: '' },
        { a: [4, 6, 7], r: `3,\\ 5,\\ ${tR('6')}`, ok: false, end: '' },
      ].map((tr, i) => (
        <div key={i}>
          <Row x={700} y={170 + i * 150} tex={`(${tr.a.join(',\\ ')}) \\to ${tr.r} ${tr.end}`} start={t(7, 0.1 + i * 0.25)} out={t(8, 0)} size={56} color={tr.ok ? C.ink : '#8a91a0'} />
          <Mk x={1790} y={176 + i * 150} ok={tr.ok} start={t(7, 0.2 + i * 0.25)} out={t(8, 0)} size={46} />
        </div>
      ))}
      {/* line 8: same six numbers */}
      <Row x={700} y={250} tex={`${tG('60,\\ 78,\\ 92,\\ 123,\\ 143,\\ 167')}`} start={t(8, 0.1)} size={64} />
      <Pl cx={1250} y={400} start={t(8, 0.5)} color={BLU} size={50}>use it to double-check</Pl>
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const letters = [
    { l: 'A', v: '6', s: -100, kind: 'ok' },
    { l: 'B', v: '7', s: t(0, 0.1), kind: 'bad' },
    { l: 'C', v: '8', s: t(2, 0.1), kind: 'bad' },
    { l: 'D', v: '9', s: t(5, 0.1), kind: 'bad' },
    { l: 'E', v: '10', s: t(6, 0.1), kind: 'bad' },
  ];
  const cardX = 140;
  const cardW = 1600;
  const cardY = 260;
  const cardH = 520;
  const mk = (a: number, b: number) => ({ start: a, out: b });
  void mk;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, display: 'flex', gap: 24 }}>
        {letters.map((c, i) => {
          const r = ease(f, c.s, 8);
          const bad = c.kind === 'bad' && r > 0;
          const ok = c.kind === 'ok';
          return (
            <div key={i} style={{ width: 200, boxSizing: 'border-box', borderRadius: 20, padding: '8px 0', textAlign: 'center', fontSize: 54, fontWeight: 900, background: bad ? RED : ok ? 'rgba(33,196,93,0.2)' : C.card, color: bad ? '#fff' : C.ink, border: `4px solid ${ok ? OK : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: 36, marginRight: 10 }}>{c.l}</span>
              {c.v}
            </div>
          );
        })}
      </div>
      <Mk x={1290} y={134} ok start={-100} size={60} />
      {/* B */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(0, 0.05)} out={t(2, 0)} color={RED} />
      <Row x={200} y={290} tex={`6 + 1 = 7`} start={t(0, 0.3)} out={t(2, 0)} size={72} color={RED} />
      <Row x={200} y={420} tex={`${tP('3')} \\times ${tP('7')} \\times 8 = 168`} start={t(0, 0.6)} out={t(2, 0)} size={80} />
      <Pl cx={1000} y={560} start={t(1, 0.35)} out={t(2, 0)} color={PUR} size={56}>3 and 7 both use the prime 2</Pl>
      <Say x={1000} y={665} w={1400} start={t(1, 0.6)} out={t(2, 0)} size={60} weight={900} color={PUR} align="center">One prime, one block!</Say>
      {/* C */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(2, 0.05)} out={t(5, 0)} color={RED} />
      <Row x={200} y={290} tex={`6 + 2 = 8`} start={t(2, 0.3)} out={t(5, 0)} size={72} color={RED} />
      <Row x={200} y={410} tex={`6 \\times 28 = 168`} start={t(2, 0.55)} out={t(5, 0)} size={68} />
      <Row x={200} y={510} tex={`8 \\times 21 = 168`} start={t(2, 0.75)} out={t(5, 0)} size={68} />
      <Row x={960} y={410} tex={`28 = 1 + 27`} start={t(3, 0.2)} out={t(5, 0)} size={68} />
      <Row x={960} y={510} tex={`21 = 1 + 4 + 16`} start={t(3, 0.55)} out={t(5, 0)} size={68} />
      <Row x={960} y={410} tex={`28 = 1 + {\\color{${RED}}\\cancel{27}}`} start={t(4, 0.15)} out={t(5, 0)} size={68} />
      <Row x={960} y={510} tex={`21 = 1 + {\\color{${RED}}\\cancel{4}} + 16`} start={t(4, 0.15)} out={t(5, 0)} size={68} />
      <Pl cx={1240} y={640} start={t(4, 0.4)} out={t(5, 0)} color={RED} size={52}>27 and 4 are not prime</Pl>
      {/* D */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(5, 0.05)} out={t(6, 0)} color={RED} />
      <Row x={200} y={290} tex={`6 + 3 = 9`} start={t(5, 0.25)} out={t(6, 0)} size={72} color={RED} />
      <Row x={200} y={410} tex={`3 \\times 56 = 168`} start={t(5, 0.4)} out={t(6, 0)} size={72} />
      <Row x={200} y={520} tex={`56 = 1 + 55`} start={t(5, 0.6)} out={t(6, 0)} size={72} />
      <Row x={960} y={520} tex={`55 = 5 \\times 11`} start={t(5, 0.8)} out={t(6, 0)} size={72} />
      <Pl cx={1000} y={650} start={t(5, 0.85)} out={t(6, 0)} color={RED} size={52}>55 is not prime</Pl>
      {/* E */}
      <Card x={cardX} y={cardY} w={cardW} h={cardH} start={t(6, 0.05)} color={RED} />
      <Row x={200} y={290} tex={`6 + 4 = 10`} start={t(6, 0.25)} size={72} color={RED} />
      <Row x={200} y={410} tex={`2 \\times 84 = 168`} start={t(6, 0.45)} size={72} />
      <Row x={200} y={520} tex={`2 = 1 + 1`} start={t(7, 0.15)} size={72} />
      <Row x={960} y={520} tex={`\\sigma(1) = 1`} start={t(7, 0.5)} size={72} />
      <Pl cx={1000} y={650} start={t(7, 0.65)} color={RED} size={52}>1 is not a prime</Pl>
    </>
  );
};

// ============================== variant / try2 ==============================
const D42 = [1, 2, 3, 6, 7, 14, 21, 42];
const V42: Record<number, Spec> = {
  1: { kind: 'd', line: 0 },
  2: { kind: 'd', line: 0 },
  3: { kind: 'p', label: '1+2', line: 0 },
  6: { kind: 'g', label: '1+5', line: 0 },
  7: { kind: 'p', label: '1+2+4', line: 0 },
  14: { kind: 'g', label: '1+13', line: 0 },
  21: { kind: 'x', label: '1+4+16', line: 0 },
  42: { kind: 'g', label: '1+41', line: 0 },
};
const Strip42: React.FC<{ s: (i: number) => number; flip?: number; labels?: boolean }> = ({ s, flip = NEVER, labels }) => (
  <>
    {D42.map((v, i) => {
      const sp = V42[v];
      return <Chip key={v} x={170 + i * 215} y={250} v={v} kind={labels ? sp.kind : 'n'} label={labels ? sp.label : undefined} to={flip} start={s(i)} w={190} h={160} />;
    })}
  </>
);
const VariantQ: React.FC = () => <></>;
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Row x={960} y={430} center tex={`\\sigma(n) = ${tG('42')}`} start={t(0, 0.15)} size={150} />
      <Say x={960} y={660} w={1500} start={t(0, 0.5)} size={56} color={C.muted} align="center">How many positive integers n?</Say>
      <Strip42 s={(i) => t(0, 0.1 + i * 0.07)} />
      <VariantQ />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Row x={110} y={430} tex={`\\sigma(n) = ${tG('42')}`} start={-100} size={150} />
    <Say x={110} y={660} w={1000} start={-100} size={56} color={C.muted}>How many positive integers n?</Say>
    <Strip42 s={() => -100} />
    <Countdown scene={scene} seconds={5} x={1570} y={620} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Strip42 s={() => -100} flip={t(0, 0.3)} labels />
      <Row x={150} y={400} tex={`42 \\;\\Rightarrow\\; n = ${tG('41')}`} start={t(1, 0.1)} size={64} />
      <Row x={150} y={500} tex={`3 \\times 14 = 42 \\Rightarrow n = 2 \\times 13 = ${tG('26')}`} start={t(1, 0.5)} size={64} />
      <Row x={150} y={600} tex={`6 \\times 7 = 42 \\Rightarrow n = 5 \\times 2^2 = ${tG('20')}`} start={t(2, 0.15)} size={64} />
      <div style={{ position: 'absolute', left: 150, top: 730, ...fadeUp(useCurrentFrame(), t(3, 0.45)) }}>
        <div style={{ display: 'inline-block', background: OK, color: '#fff', borderRadius: 40, padding: '4px 50px', fontSize: 72, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>3 numbers: 20, 26, 41</div>
      </div>
      <Chime at={t(3, 0.97)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={160} y={140} w={1600} h={260} start={t(0, 0.1)} color={GRN} />
      <Say x={960} y={165} w={1500} start={t(0, 0.2)} size={52} weight={900} align="center">Divisor sum target</Say>
      <Row x={960} y={255} center tex={`\\Rightarrow \\text{ blocks } 1 + p + p^2 + \\cdots \\text{ that divide it}`} start={t(0, 0.45)} size={60} />
      <Card x={160} y={450} w={1600} h={330} start={t(1, 0.1)} color={PUR} />
      <Say x={960} y={475} w={1500} start={t(1, 0.2)} size={52} weight={900} align="center">Multiply blocks to the target, each prime once</Say>
      <Chip x={620} y={640} v={3} kind="p" label="1+2" to={t(1, 0.4)} start={t(1, 0.4)} w={190} h={160} />
      <Chip x={900} y={640} v={7} kind="p" label="1+2+4" to={t(1, 0.5)} start={t(1, 0.5)} w={190} h={160} />
      <Row x={1230} y={600} tex={`${tR('\\text{both prime } 2')}`} start={t(1, 0.65)} size={52} />
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-formula': Formula,
  'sol1-blocks': Blocks,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="t" style={{ color: RED }}>5?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={`\\sigma(n) = ${tG('168')}`} size={100} />
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <ThumbTile bg="rgba(12,194,129,0.16)" bd={GRN} w={170}><Tex tex="1 + p" size={48} /></ThumbTile>
        <ThumbTile bg="rgba(123,97,255,0.16)" bd={PUR} w={290}><Tex tex="1 + p + p^2" size={44} /></ThumbTile>
        <ThumbTile bg="#fff" bd={SLATE} w={100}><span style={{ fontSize: 64, fontWeight: 900 }}>?</span></ThumbTile>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 120, height: 76, boxSizing: 'border-box', border: `4px solid ${SLATE}`, borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: C.muted }}>n = ?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
const ThumbTile: React.FC<{ bg: string; bd: string; w: number; children: React.ReactNode }> = ({ bg, bd, w, children }) => (
  <div style={{ width: w, height: 110, boxSizing: 'border-box', background: bg, border: `6px solid ${bd}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{children}</div>
);
void tA;
void tB;
void tS;
void PUR;
