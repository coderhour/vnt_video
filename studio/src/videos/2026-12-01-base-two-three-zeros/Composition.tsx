import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU, Badge, CHIME, Card, ChoiceRow, FChip, Fx, G2, Link, LTable, NTile, NumRow, P3, Pl, QPrompt, RED, Row, SLATE, SLUG, Say, TICK, tG, tP, tR, tS, type TRow } from './parts';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <NumRow x={700} y={250} digits="100100" base={2} zeros={2} zc={G2} lead="36 =" start={0} brStart={t(0, 0.45)} label="2 zeros" />
      <NumRow x={700} y={440} digits="1100" base={3} zeros={2} zc={P3} lead="36 =" start={6} brStart={t(0, 0.6)} label="2 zeros" />
      <Badge cx={1330} cy={430} start={t(0, 0.65)} color={G2} text="=" d={110} />
      <Pl cx={960} y={120} start={t(0, 0.1)} color={SLATE} size={56}>1 … 2024</Pl>
      <Pl cx={600} y={640} start={t(0, 0.8)} color="#8a91a0" size={52}>more than half?</Pl>
      <Pl cx={1300} y={640} start={t(0, 0.9)} color="#8a91a0" size={52}>fewer?</Pl>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={100} y={120} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QPrompt size={54} mark={t(2, 0.5)} />
        </div>
      </Card>
      <ChoiceRow x={150} y={640} start={(i) => (i < 2 ? t(3, 0.1 + i * 0.4) : t(4, 0.05 + (i - 2) * 0.3))} size={60} w={290} gap={28} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o1 = t(1, 0);
  return (
    <>
      <Say x={960} y={130} w={1500} start={t(0, 0.1)} size={56} weight={900} align="center">Compare the zeros at the END</Say>
      <Fx start={t(0, 0.2)} out={o1}>
        <NumRow x={700} y={250} digits="1100" base={2} zeros={2} zc={G2} lead="12 =" tw={80} start={t(0, 0.2)} brStart={t(0, 0.5)} />
        <NumRow x={700} y={400} digits="110" base={3} zeros={1} zc={P3} lead="12 =" tw={80} start={t(0, 0.25)} brStart={t(0, 0.6)} />
        <Say x={1130} y={265} start={t(0, 0.6)} size={52} weight={900} color={AMB} w={400}>◀ the end</Say>
        <Say x={1130} y={415} start={t(0, 0.7)} size={52} weight={900} color={AMB} w={400}>◀ the end</Say>
      </Fx>
      <Fx start={o1 + 4}>
        <NumRow x={700} y={250} digits="101" base={2} zeros={0} zc={G2} lead="5 =" tw={80} start={t(1, 0.05)} />
        <NumRow x={700} y={400} digits="12" base={3} zeros={0} zc={P3} lead="5 =" tw={80} start={t(1, 0.1)} />
        <Say x={1130} y={265} start={t(1, 0.4)} size={52} weight={900} color={G2} w={400}>0 zeros</Say>
        <Say x={1130} y={415} start={t(1, 0.5)} size={52} weight={900} color={P3} w={400}>0 zeros</Say>
        <Badge cx={1560} cy={375} start={t(1, 0.6)} color={G2} text="=" d={100} />
        <Pl cx={960} y={560} start={t(1, 0.4)} color={SLATE} size={52}>5: no 2, no 3</Pl>
      </Fx>
      <Pl cx={960} y={680} start={t(2, 0.15)} color={BLU} size={56}>Count the ties for n = 1, 2, …, 2024</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QPrompt size={40} />
      </div>
    </Card>
    <ChoiceRow x={80} y={470} start={() => -100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-zeros ==============================
const Zeros: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L = t(6, 0);
  const c2 = t(2, 0);
  const x0 = 330;
  const cx = (i: number) => x0 + i * 98 + 45;
  return (
    <>
      {/* base ten: 300 */}
      <Fx out={c2}>
        <NumRow x={x0} y={200} digits="300" base={10} zeros={2} zc={SLATE} lead="300 =" start={t(0, 0.1)} brStart={t(0, 0.6)} />
        <Say x={cx(1)} y={330} start={t(1, 0.45)} size={48} weight={900} color={SLATE} w={120} align="center">×10</Say>
        <Say x={cx(2)} y={330} start={t(1, 0.55)} size={48} weight={900} color={SLATE} w={120} align="center">×10</Say>
        <Row x={x0} y={420} tex={`300 = 3 \\times ${tS('10')} \\times ${tS('10')}`} start={t(1, 0.1)} size={64} />
      </Fx>
      {/* 12 in base 2 */}
      <Fx start={c2} out={L}>
        <NumRow x={x0} y={200} digits="1100" base={2} zeros={2} zc={G2} lead="12 =" start={t(2, 0.1)} brStart={t(2, 0.55)} />
        <Say x={790} y={215} start={t(2, 0.7)} size={44} weight={900} color={G2} w={700}>each zero = one factor 2</Say>
      </Fx>
      <Fx start={t(3, 0)} out={L}>
        <Say x={cx(2) - 150} y={500} start={t(3, 0.05)} size={64} weight={900} w={200} align="center">12 =</Say>
        <FChip x={cx(2)} y={540} v="2" color={G2} start={t(3, 0.35)} />
        <FChip x={cx(3)} y={540} v="2" color={G2} start={t(3, 0.45)} />
        <Say x={cx(3) + 62} y={500} start={t(3, 0.55)} size={64} weight={900} w={60}>×</Say>
        <FChip x={cx(3) + 180} y={540} v="3" color={P3} start={t(3, 0.55)} />
        <Link a={[cx(2), 345]} b={[cx(2), 495]} color={G2} start={t(3, 0.6)} dash />
        <Link a={[cx(3), 345]} b={[cx(3), 495]} color={G2} start={t(3, 0.7)} dash />
      </Fx>
      <Fx start={t(4, 0)} out={L}>
        <NumRow x={x0} y={650} digits="110" base={3} zeros={1} zc={P3} lead="12 =" start={t(4, 0.45)} brStart={t(4, 0.75)} label="1 zero" labelSize={38} />
        <Link a={[cx(3) + 180, 582]} b={[cx(2) + 20, 650]} color={P3} start={t(4, 0.8)} dash />
      </Fx>
      <Pl cx={1400} y={115} start={t(5, 0.2)} color={BLU} size={44}>tie means: number of 2s = number of 3s</Pl>

      {/* 36 = 2 2 3 3 -> two sixes */}
      <Fx start={t(6, 0)} out={t(7, 0)}>
        <Say x={560} y={395} start={t(6, 0.05)} size={64} weight={900} w={240} align="center">36 =</Say>
        <Pair scene={scene} />
        <Row x={760} y={560} tex={`36 = 6 \\times 6`} size={72} start={t(6, 0.8)} />
        <Say x={760} y={680} start={t(6, 0.88)} size={44} weight={900} color={BLU} w={760}>36 is a tie: 2 zeros each</Say>
      </Fx>
      <Fx start={t(7, 0)}>
        <Card x={470} y={300} w={980} h={170} start={t(7, 0.1)} color={BLU} />
        <Row x={960} y={325} center tex="n = 6^{k} \times m" size={110} start={t(7, 0.15)} />
        <Say x={470} y={500} start={t(7, 0.45)} size={50} weight={900} w={980} align="center" color={BLU}>k = number of pairs</Say>
        <Say x={470} y={580} start={t(7, 0.65)} size={50} weight={900} w={980} align="center" color={SLATE}>m: no factor 2 or 3</Say>
      </Fx>
    </>
  );
};

const Pair: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const s0 = t(6, 0.12);
  const sl = ease(f, t(6, 0.45), 24);
  const mg = t(6, 0.7);
  const y = 430;
  // start: 2 2 3 3 ; slide: first 2 + first 3 pair up, second 2 + second 3 pair up
  const g1 = 840;
  const p1 = 1120 + (950 - 1120) * sl;
  const g2 = 960 + (1190 - 960) * sl;
  const p2 = 1230 + (1300 - 1230) * sl;
  void g1;
  return (
    <>
      <FChip x={840} y={y} v="2" color={G2} start={s0} out={mg} />
      <FChip x={g2} y={y} v="2" color={G2} start={s0 + 4} out={mg} />
      <FChip x={p1} y={y} v="3" color={P3} start={s0 + 8} out={mg} />
      <FChip x={p2} y={y} v="3" color={P3} start={s0 + 12} out={mg} />
      <FChip x={895} y={y} v="6" start={mg} />
      <FChip x={1245} y={y} v="6" start={mg + 4} />
    </>
  );
};

// ============================== sol1-layers ==============================
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const W = [80, 270, 170, 200];
  const nTxt = (s: string) => <span style={{ fontStyle: 'normal' }}>{s}</span>;
  const rows: TRow[] = [
    { cells: ['0', nTxt('m'), '2024', '675'], start: t(0, 0.15), cellAt: t(5, 0.6) },
    { cells: ['1', nTxt('6 × m'), '337', '113'], start: t(6, 0.1), cellAt: t(7, 0.85) },
    { cells: ['2', nTxt('36 × m'), '56', '19'], start: t(8, 0.1), cellAt: t(9, 0.85) },
    { cells: ['3', nTxt('216 × m'), '9', '3'], start: t(10, 0.05), cellAt: t(10, 0.85) },
    { cells: ['4', nTxt('1296 × m'), '1', '1'], start: t(11, 0.05), cellAt: t(11, 0.85) },
    { cells: [<span key="k">5</span>, <span key="n" style={{ fontSize: 48 }}>6⁵ = 7776</span>, <span key="g" style={{ fontSize: 48 }}>&gt; 2024</span>, <span key="t" style={{ color: RED, fontSize: 48 }}>too big</span>], start: t(12, 0.1), grey: true },
    { cells: [<span style={{ fontSize: 40 }}>TOTAL</span>, '', '', f >= t(14, 0.8) ? <span style={{ color: C.green }}>811</span> : '?'], start: t(13, 0.1), hl: 'rgba(33,196,93,0.10)' },
  ];
  const yr = (i: number) => 220 + i * 78;
  const rowsPos = rows.map((r) => r);
  void yr;
  // Row 6 (TOTAL) is positioned one slot below the k = 5 row.
  return (
    <>
      <LTable x={1160} y={150} widths={W} heads={['k', 'n =', 'm up to', 'count']} rows={rowsPos} rowH={76} headStart={t(0, 0.05)} />

      <Pl cx={450} y={200} start={t(0, 0.3)} out={t(1, 0)} color={SLATE} size={56}>k = 0: no 2, no 3</Pl>
      {/* k = 0: block of six */}
      <Fx start={t(1, 0)} out={t(2, 0.0)}>
        {[1, 2, 3, 4, 5, 6].map((v, i) => (
          <NTile key={v} x={100 + i * 134} y={200} v={String(v)} start={t(1, 0.05 + i * 0.03)}
            strikes={v === 6 ? [{ color: G2, at: t(1, 0.45) }, { color: P3, at: t(1, 0.6) }] : v % 2 === 0 ? [{ color: G2, at: t(1, 0.45) }] : v === 3 ? [{ color: P3, at: t(1, 0.6) }] : []}
            lit={v === 1 || v === 5 ? AMB : undefined} litAt={t(1, 0.8)} />
        ))}
        <Say x={100} y={330} start={t(1, 0.45)} size={44} weight={900} color={G2} w={400}>even: has a 2</Say>
        <Say x={560} y={330} start={t(1, 0.6)} size={44} weight={900} color={P3} w={400}>3, 6: has a 3</Say>
        <Pl cx={450} y={430} start={t(1, 0.85)} color={AMB} size={56}>2 per block</Pl>
      </Fx>
      {/* block strip */}
      <Fx start={t(2, 0)} out={t(6, 0)}>
        <Strip scene={scene} />
        <Row x={100} y={420} tex="2024 = 6 \times 337 + 2" size={64} start={t(2, 0.7)} />
        <Row x={100} y={530} tex="337 \times 2 = 674" size={64} start={t(3, 0.2)} />
        <Row x={100} y={640} tex="674 + 1" size={64} start={t(4, 0.55)} out={t(5, 0.3)} />
        <Row x={100} y={640} tex={`674 + 1 = ${tG('675')}`} size={64} start={t(5, 0.35)} />
      </Fx>
      {/* k = 1 */}
      <Fx start={t(6, 0.05)} out={t(8, 0)}>
        <Row x={100} y={200} tex="n = 6 \times m, \quad m \le 337" size={64} start={t(6, 0.1)} />
        <Row x={100} y={320} tex="2024 \div 6 = 337.3\ldots" size={56} start={t(6, 0.45)} />
        <Row x={100} y={450} tex="337 = 6 \times 56 + 1" size={64} start={t(7, 0.1)} />
        <Row x={100} y={560} tex="56 \times 2 = 112" size={64} start={t(7, 0.35)} />
        <NTile x={860} y={440} v="337" w={170} h={96} size={50} start={t(7, 0.45)} lit={AMB} litAt={t(7, 0.55)} />
        <Say x={945} y={545} start={t(7, 0.55)} size={38} weight={900} color={SLATE} w={270} align="center">no 2, no 3</Say>
        <Row x={100} y={670} tex="112 + 1 = 113" size={64} start={t(7, 0.7)} />
      </Fx>
      {/* k = 2 */}
      <Fx start={t(8, 0.05)} out={t(10, 0)}>
        <Row x={100} y={200} tex="n = 36 \times m, \quad m \le 56" size={64} start={t(8, 0.1)} />
        <Row x={100} y={320} tex="2024 \div 36 = 56.2\ldots" size={56} start={t(8, 0.45)} />
        <Row x={100} y={450} tex="56 = 6 \times 9 + 2" size={64} start={t(9, 0.05)} />
        <Row x={100} y={560} tex="9 \times 2 = 18" size={64} start={t(9, 0.2)} />
        <NTile x={780} y={440} v="55" w={130} h={96} size={50} start={t(9, 0.4)} lit={AMB} litAt={t(9, 0.5)} />
        <NTile x={930} y={440} v="56" w={130} h={96} size={50} start={t(9, 0.4)} strikes={[{ color: G2, at: t(9, 0.55) }]} />
        <Row x={100} y={670} tex="18 + 1 = 19" size={64} start={t(9, 0.65)} />
      </Fx>
      {/* k = 3, 4, 5 */}
      <Fx start={t(10, 0.05)} out={t(11, 0)}>
        <Row x={100} y={200} tex="n = 216 \times m, \quad m \le 9" size={64} start={t(10, 0.05)} />
        <Row x={100} y={292} tex="2024 \div 216 = 9.37\ldots" size={48} start={t(10, 0.15)} />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v, i) => (
          <NTile key={v} x={100 + i * 110} y={400} v={String(v)} w={98} h={98} size={50} start={t(10, 0.3 + i * 0.01)}
            lit={v === 1 || v === 5 || v === 7 ? AMB : undefined} litAt={t(10, v === 1 ? 0.55 : v === 5 ? 0.68 : 0.8)}
            strikes={v === 1 || v === 5 || v === 7 ? [] : v % 2 === 0 ? [{ color: G2, at: t(10, 0.45) }] : [{ color: P3, at: t(10, 0.45) }]} />
        ))}
      </Fx>
      <Fx start={t(11, 0.05)} out={t(12, 0)}>
        <Row x={100} y={200} tex="n = 1296 \times m, \quad m \le 1" size={64} start={t(11, 0.05)} />
        <Row x={100} y={320} tex="2024 \div 1296 = 1.56\ldots" size={56} start={t(11, 0.2)} />
        <Row x={100} y={450} tex="1296 \times 1 = 1296" size={64} start={t(11, 0.4)} />
      </Fx>
      <Fx start={t(12, 0.05)} out={t(13, 0)}>
        <Row x={100} y={200} tex={`6^5 = 7776 > 2024`} size={72} start={t(12, 0.1)} />
        <Pl cx={420} y={340} start={t(12, 0.4)} color={RED} size={52}>too big: stop</Pl>
      </Fx>
      {/* sum */}
      <Row x={100} y={190} tex="675 + 113 + 19 + 3 + 1 = \,?" size={60} start={t(13, 0.12)} out={t(14, 0.78)} />
      <Row x={100} y={190} tex={`675 + 113 + 19 + 3 + 1 = ${tG('811')}`} size={60} start={t(14, 0.78)} />
      <Fx start={t(14, 0)}>
        <ChoiceRow x={100} y={745} start={() => t(14, 0.05)} size={48} w={200} gap={12} right={t(14, 0.8)} />
      </Fx>
      <Answer x={980} y={600} value="811" start={t(14, 0.8)} chime={CHIME} />
      {/* half-way bar */}
      <Fx start={t(15, 0.05)}>
        <Bars scene={scene} />
      </Fx>
    </>
  );
};

const Strip: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const labs: [string, number, number][] = [['1–6', 100, 120], ['7–12', 230, 150], ['13–18', 390, 170], ['…', 570, 50], ['2017–2022', 630, 270]];
  const p = ease(f, t(2, 0.3), 40);
  const cnt = Math.max(1, Math.round(1 + p * 336));
  const hx = 100 + p * (630 - 100);
  return (
    <>
      {labs.map(([s, x, w], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 200, width: w, height: 84, boxSizing: 'border-box', borderRadius: 18, background: i === 3 ? 'transparent' : '#fff', border: i === 3 ? 'none' : `4px solid ${G2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, t(2, 0.05 + i * 0.03), 10) }}>{s}</div>
      ))}
      {/* the sliding highlight with a x n counter */}
      {f >= t(2, 0.3) && f < t(2, 0.3) + 60 && <div style={{ position: 'absolute', left: hx, top: 194, width: 130, height: 96, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${AMB}` }} />}
      <Say x={100} y={296} start={t(2, 0.3)} size={56} weight={900} color={AMB} w={400}>× {cnt}</Say>
      <NTile x={800} y={350} v="2023" w={140} h={84} size={48} start={t(2, 0.55)} lit={AMB} litAt={t(4, 0.35)} />
      <NTile x={950} y={350} v="2024" w={140} h={84} size={48} start={t(2, 0.58)} strikes={[{ color: G2, at: t(4, 0.55) }]} />
      <Say x={945} y={292} start={t(2, 0.6)} size={40} weight={900} color={SLATE} w={250} align="center">2 extra</Say>
      <Say x={870} y={446} start={t(4, 0.4)} size={34} weight={900} color={SLATE} w={200} align="center">no 2, no 3</Say>
      <Say x={1020} y={446} start={t(4, 0.6)} size={34} weight={900} color={G2} w={200} align="center">even</Say>
    </>
  );
};

const Bars: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const bw = 1000;
  const p = ease(f, t(15, 0.2), 20);
  const full = ease(f, t(15, 0.05), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 360, width: bw * full, height: 56, borderRadius: 14, background: '#d5d9e2' }} />
      <Say x={110} y={368} start={t(15, 0.05)} size={38} weight={900} color={C.ink} w={400}>all 2024</Say>
      <div style={{ position: 'absolute', left: 100 + bw * (1012 / 2024) - 3, top: 345, width: 6, height: 140, background: C.ink, opacity: ease(f, t(15, 0.12), 10) }} />
      <Say x={100 + bw * 0.5} y={300} start={t(15, 0.12)} size={40} weight={900} w={300} align="center">half: 1012</Say>
      <div style={{ position: 'absolute', left: 100, top: 430, width: bw * (811 / 2024) * p, height: 56, borderRadius: 14, background: C.green }} />
      <Say x={115} y={432} start={t(15, 0.3)} size={44} weight={900} color="#fff" w={200}>811</Say>
      <Pl cx={400} y={560} start={t(15, 0.45)} color={BLU} size={52}>fewer than half</Pl>
    </>
  );
};

// ============================== sol2 ==============================
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const ra = ease(f, t(1, 0.3), 16);
  const rb = ease(f, t(2, 0.3), 16);
  const fl = Math.sin(Math.min(1, Math.max(0, (f - t(3, 0.2)) / 30)) * Math.PI);
  const lens = ease(f, t(3, 0.2), 16);
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <defs>
          <clipPath id="c-a"><circle cx={320} cy={470} r={200} /></clipPath>
        </defs>
        <circle cx={320} cy={470} r={200} fill={G2} fillOpacity={0.28 * ra} stroke={G2} strokeWidth={8} />
        <circle cx={570} cy={470} r={200} fill={P3} fillOpacity={0.28 * rb} stroke={P3} strokeWidth={8} />
        <circle cx={570} cy={470} r={200} fill={AMB} fillOpacity={(0.25 + 0.5 * fl) * lens} clipPath="url(#c-a)" />
      </svg>
      <Say x={250} y={200} start={t(0, 0.4)} size={42} weight={900} color={G2} w={340} align="center">multiples of 2</Say>
      <Say x={640} y={200} start={t(0, 0.5)} size={42} weight={900} color={P3} w={340} align="center">multiples of 3</Say>
      <Say x={445} y={690} start={t(3, 0.1)} size={42} weight={900} color={AMB} w={320} align="center">multiples of 6</Say>
      <Say x={445} y={420} start={t(3, 0.2)} size={72} weight={900} w={90} align="center" color={C.ink}>6</Say>

      <Fx out={t(4, 0)}>
        <Row x={1000} y={190} tex="2024" size={84} start={t(0, 0.5)} />
        <Say x={1280} y={215} start={t(0, 0.55)} size={42} color={SLATE} w={560}>all the numbers 1 … 2024</Say>
        <Row x={1000} y={320} tex={`${tR('-')}\\ ${tG('1012')}`} size={84} start={t(1, 0.45)} />
        <Say x={1360} y={345} start={t(1, 0.5)} size={42} color={G2} w={480}>even numbers</Say>
        <Row x={1000} y={450} tex={`${tR('-')}\\ ${tP('674')}`} size={84} start={t(2, 0.45)} />
        <Say x={1360} y={475} start={t(2, 0.5)} size={42} color={P3} w={480}>multiples of 3</Say>
        <Row x={1000} y={580} tex={`+\\ ${cl6('337')}`} size={84} start={t(3, 0.5)} />
        <Say x={1360} y={605} start={t(3, 0.55)} size={42} color={AMB} w={480}>crossed out twice</Say>
      </Fx>
      <Fx start={t(4, 0.1)} out={t(6, 0)}>
        <Row x={990} y={260} tex="2024 - 1012 - 674 + 337" size={60} start={t(4, 0.12)} />
        <Row x={1000} y={380} tex={`= ${tG('675')}`} size={100} start={t(5, 0.2)} />
        <Pl cx={1620} y={405} start={t(5, 0.35)} color={BLU} size={44}>same as blocks</Pl>
      </Fx>
      <Fx start={t(5, 0.6)} out={t(6, 0)}>
        <Say x={1000} y={520} start={t(5, 0.6)} size={42} color={SLATE} w={800}>the other layers match too:</Say>
        <Row x={1000} y={580} tex="337 \to 113" size={60} start={t(5, 0.65)} />
        <Row x={1400} y={580} tex="56 \to 19" size={60} start={t(5, 0.72)} />
        <Row x={1000} y={680} tex="9 \to 3" size={60} start={t(5, 0.79)} />
        <Row x={1400} y={680} tex="1 \to 1" size={60} start={t(5, 0.86)} />
      </Fx>
      <Fx start={t(6, 0.1)}>
        <Pl cx={1400} y={400} start={t(6, 0.15)} color={BLU} size={52}>Long blocks? Cross out, add back.</Pl>
        <Say x={1400} y={540} start={t(6, 0.55)} size={44} weight={800} color={SLATE} w={820} align="center">avoid 5 and 7: one block is 35 long</Say>
      </Fx>
    </>
  );
};
const cl6 = (s: string) => `{\\color{#f59f0a}${s}}`;

// ============================== traps ==============================
const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; tag?: string; tagAt?: number; out?: number }> = ({ y, start, letter, tex, tag, tagAt = start, out }) => (
  <>
    <Card x={100} y={y} w={1090} h={118} start={start} color={RED} out={out} />
    <Say x={130} y={y + 22} start={start + 2} size={56} weight={900} color={RED} w={80} out={out}>{letter}</Say>
    <Row x={220} y={y + 22} tex={tex} size={56} start={start + 2} out={out} />
    {tag && <Pl cx={640} y={y + 132} start={tagAt} color={RED} size={36} out={out}>{tag}</Pl>}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const W = [90, 240];
  const cnt = ['675', '113', '19', '3', '1'];
  const mk = (n: number, i: number): TRow => ({ cells: [String(i), cnt[i]], start: i * 0 - 100, hl: i < n ? 'rgba(245,159,10,0.22)' : undefined, dim: i < n ? 1 : 0.35 });
  const tableAt = (i: number, n: number) => (
    <Fx start={t(i, 0)} out={t(i + 1, 0)} key={i}>
      <LTable x={1290} y={150} widths={W} heads={['k', 'count']} rows={[0, 1, 2, 3, 4].map((j) => mk(n, j))} rowH={78} size={50} />
    </Fx>
  );
  return (
    <>
      <TrapCard y={160} start={t(0, 0.1)} letter="A" tex={`675 = \\text{layer } k = 0 \\text{ only}`} out={t(5, 0)} />
      {tableAt(0, 1)}
      <Fx start={t(1, 0)} out={t(2, 0)}>
        <NumRow x={1380} y={180} digits="110" base={2} zeros={1} zc={G2} lead="6 =" tw={70} lsize={52} start={t(1, 0.15)} brStart={t(1, 0.4)} label="1 zero" labelSize={36} />
        <NumRow x={1380} y={360} digits="20" base={3} zeros={1} zc={P3} lead="6 =" tw={70} lsize={52} start={t(1, 0.2)} brStart={t(1, 0.5)} label="1 zero" labelSize={36} />
        <Badge cx={1700} cy={340} start={t(1, 0.7)} color={G2} text="=" d={80} />
      </Fx>
      <Fx start={t(1, 0.8)} out={t(2, 0)}>
        <Say x={1250} y={520} size={44} weight={900} color={RED} w={600} align="center">a tie, but A leaves it out</Say>
      </Fx>
      <TrapCard y={300} start={t(2, 0.1)} letter="B" tex="675 + 113 = 788" out={t(5, 0)} />
      <Fx start={t(2, 0)} out={t(3, 0)}>
        <LTable x={1290} y={150} widths={W} heads={['k', 'count']} rows={[0, 1, 2, 3, 4].map((j) => mk(2, j))} rowH={78} size={50} />
      </Fx>
      <TrapCard y={440} start={t(3, 0.1)} letter="C" tex="675 + 113 + 19 = 807" out={t(5, 0)} />
      <Fx start={t(3, 0)} out={t(4, 0)}>
        <LTable x={1290} y={150} widths={W} heads={['k', 'count']} rows={[0, 1, 2, 3, 4].map((j) => mk(3, j))} rowH={78} size={50} />
      </Fx>
      <TrapCard y={580} start={t(4, 0.1)} letter="D" tex="675 + 113 + 19 + 3 = 810" tag="missing 1296" tagAt={t(4, 0.7)} out={t(5, 0)} />
      <Fx start={t(4, 0)} out={t(5, 0)}>
        <LTable x={1290} y={150} widths={W} heads={['k', 'count']} rows={[0, 1, 2, 3, 4].map((j) => ({ ...mk(4, j), hl: j < 4 ? 'rgba(245,159,10,0.22)' : 'rgba(239,67,67,0.18)', dim: 1 }))} rowH={78} size={50} />
      </Fx>
      <Fx start={t(5, 0)}>
        <Row x={960} y={130} center tex="1296 = 6^4" size={72} start={t(5, 0.05)} />
        <NumRow x={380} y={280} digits="10100010000" base={2} zeros={4} zc={G2} lead="1296 =" tw={70} lsize={52} start={t(5, 0.2)} brStart={t(5, 0.55)} label="4 zeros" labelSize={36} />
        <NumRow x={380} y={500} digits="1210000" base={3} zeros={4} zc={P3} lead="1296 =" tw={70} lsize={52} start={t(5, 0.3)} brStart={t(5, 0.65)} label="4 zeros" labelSize={36} />
        <Badge cx={1330} cy={470} start={t(5, 0.8)} color={G2} text="=" d={90} />
      </Fx>
    </>
  );
};

// ============================== variant ==============================
const VCard: React.FC<{ size: number; w: number; x: number; y: number; start?: number }> = ({ size, w, x, y, start }) => (
  <Card x={x} y={y} w={w} start={start}>
    <div style={{ padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      From <Tex tex="1" size={size} /> to <Tex tex="100" size={size} />: how many numbers end in the same number of zeros in <span style={{ color: G2, fontWeight: 900 }}>base 2</span> as in <span style={{ color: P3, fontWeight: 900 }}>base 5</span>?
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const sl = ease(f, t(2, 0.35), 18);
  const mg = t(2, 0.6);
  const gx = 780 + (860 - 780) * sl;
  const px = 1060 + (960 - 1060) * sl;
  return (
    <>
      <VCard size={54} w={1500} x={210} y={150} start={t(0, 0.1)} />
      <FChip x={gx} y={620} v="2" color={G2} start={t(2, 0.1)} out={mg} d={110} />
      <FChip x={px} y={620} v="5" color={P3} start={t(2, 0.2)} out={mg} d={110} />
      <FChip x={910} y={620} v="10" start={mg} d={130} />
      <Row x={960} y={720} center tex={`${tG('2')} \\times ${tP('5')} = 10`} size={72} start={t(2, 0.7)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard size={44} w={1180} x={80} y={110} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-answer ==============================
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tt(scene);
  const W = [80, 260, 150];
  const rows: TRow[] = [
    { cells: ['0', 'm', '40'], start: t(1, 0.1), cellAt: t(1, 0.8) },
    { cells: ['1', '10 × m', '4'], start: t(2, 0.1), cellAt: t(2, 0.85) },
    { cells: ['2', '100', '1'], start: t(3, 0.1), cellAt: t(3, 0.85) },
    { cells: [<span key="t" style={{ fontSize: 40 }}>TOTAL</span>, '', f >= t(4, 0.8) ? <span key="v" style={{ color: C.green }}>45</span> : '?'], start: t(4, 0.05), hl: 'rgba(33,196,93,0.10)' },
  ];
  return (
    <>
      <LTable x={1300} y={150} widths={W} heads={['k', 'n =', 'count']} rows={rows} rowH={80} headStart={t(0, 0.5)} />
      <Fx out={t(1, 0)}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v, i) => (
          <NTile key={v} x={100 + i * 112} y={200} v={String(v)} w={100} h={100} size={46} start={t(0, 0.05 + i * 0.02)}
            strikes={v === 10 ? [{ color: G2, at: t(0, 0.4) }, { color: P3, at: t(0, 0.55) }] : v % 2 === 0 ? [{ color: G2, at: t(0, 0.4) }] : v === 5 ? [{ color: P3, at: t(0, 0.55) }] : []}
            lit={[1, 3, 7, 9].includes(v) ? AMB : undefined} litAt={t(0, 0.7)} />
        ))}
        <Say x={100} y={320} start={t(0, 0.4)} size={44} weight={900} color={G2} w={450}>even: has a 2</Say>
        <Say x={560} y={320} start={t(0, 0.55)} size={44} weight={900} color={P3} w={450}>5, 10: has a 5</Say>
        <Pl cx={450} y={420} start={t(0, 0.75)} color={AMB} size={56}>4 per block</Pl>
      </Fx>
      <Fx start={t(1, 0)} out={t(2, 0)}>
        <Row x={100} y={200} tex="100 = 10 \times 10" size={72} start={t(1, 0.1)} />
        <Say x={100} y={300} start={t(1, 0.15)} size={42} color={SLATE} w={800}>10 blocks of ten</Say>
        <Row x={100} y={400} tex="10 \times 4 = 40" size={72} start={t(1, 0.5)} />
      </Fx>
      <Fx start={t(2, 0)} out={t(3, 0)}>
        <Row x={100} y={200} tex="n = 10 \times m, \quad m \le 10" size={64} start={t(2, 0.1)} />
        <Row x={100} y={340} tex="n = 10,\ 30,\ 70,\ 90" size={72} start={t(2, 0.5)} />
      </Fx>
      <Fx start={t(3, 0)} out={t(4, 0)}>
        <Row x={100} y={200} tex="n = 100" size={80} start={t(3, 0.1)} />
      </Fx>
      <Row x={100} y={200} tex="40 + 4 + 1 = 45" size={88} start={t(4, 0.1)} />
      <Answer x={560} y={540} value="45" start={t(4, 0.8)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={100} y={170} w={810} h={230} start={t(0, 0.15)} color={G2} />
      <Say x={505} y={200} start={t(0, 0.2)} size={46} weight={900} w={750} align="center" color={G2}>zero at the end in base 2</Say>
      <Say x={505} y={290} start={t(0, 0.25)} size={54} weight={900} w={750} align="center">= a factor 2</Say>
      <Card x={1010} y={170} w={810} h={230} start={t(0, 0.55)} color={P3} />
      <Say x={1415} y={200} start={t(0, 0.6)} size={46} weight={900} w={750} align="center" color={P3}>zero at the end in base 3</Say>
      <Say x={1415} y={290} start={t(0, 0.65)} size={54} weight={900} w={750} align="center">= a factor 3</Say>
      <Card x={470} y={460} w={980} h={170} start={t(1, 0.2)} color={BLU} />
      <Row x={960} y={485} center tex="n = 6^{k} \times m" size={100} start={t(1, 0.25)} />
      <Say x={960} y={660} start={t(1, 0.55)} size={46} weight={800} w={1300} align="center" color={SLATE}>m has no 2 and no 3. Count each layer, then add.</Say>
      <SignOff start={t(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-zeros': Zeros,
  'sol1-layers': Layers,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More', 'Than', <span key="h" style={{ color: RED }}>Half?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 460 }}>
      <NumRow x={150} y={60} digits="100100" base={2} zeros={2} zc={G2} lead="36 =" tw={70} lsize={56} start={-100} brStart={-100} label="2 zeros" labelSize={36} />
      <NumRow x={150} y={250} digits="1100" base={3} zeros={2} zc={P3} lead="36 =" tw={70} lsize={56} start={-100} brStart={-100} label="2 zeros" labelSize={36} />
      <Badge cx={600} cy={260} start={-100} color={G2} text="=" d={84} />
      <div style={{ position: 'absolute', left: 150, top: 400, fontSize: 44, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>1 → 2024</div>
    </div>
  </ThumbFrame>
);
void Tex;
void tt;
void tR;
