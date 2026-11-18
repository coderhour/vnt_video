import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Brace, Chime, Dot, Edge, F, GRN, Icon, Mk, ROSE, Row, SLATE, Say, Slots, TEAL, Tag, TextAt, VIO, tm, tn, tp, tg, tr, type Kind } from './parts';

const COLS: { kind: Kind; color: string; name: string }[] = [
  { kind: 'shirt', color: BLU, name: 'shirts' },
  { kind: 'pants', color: VIO, name: 'pants' },
  { kind: 'hat', color: AMB, name: 'hats' },
  { kind: 'shoe', color: TEAL, name: 'shoes' },
];

// ============================================================ intro (Figure H)
const HX = [300, 560, 820, 1080];
const HY = [370, 520, 670];
const pick = (k: number): number[] => {
  const n = (k * 37 + 5) % 81;
  return [Math.floor(n / 27) % 3, Math.floor(n / 9) % 3, Math.floor(n / 3) % 3, n % 3];
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t12 = at(scene, 0, 0.86);
  const t81 = at(scene, 1, 0.1);
  const tTitle = at(scene, 1, 0.55);
  const k = f < t81 ? -1 : Math.floor((f - t81) / 12);
  const sel = k >= 0 ? pick(k) : null;
  const sp = pop(f, tTitle);
  return (
    <>
      <Chime at={at(scene, 1, 0.42)} />
      <Stage>
        {COLS.map((c, ci) => (
          <g key={c.name}>
            <TextAt x={HX[ci]} y={275} text={c.name} color={c.color} size={48} />
            {HY.map((y, r) => (
              <Icon key={r} kind={c.kind} x={HX[ci]} y={y} size={110} color={c.color} v={r} ring={sel && sel[ci] === r ? C.green : undefined} />
            ))}
          </g>
        ))}
        {sel && (
          <polyline points={sel.map((r, ci) => `${HX[ci]},${HY[r]}`).join(' ')} fill="none" stroke={C.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 1300, top: 370, fontSize: 72, fontWeight: 900, color: C.ink, opacity: ease(f, t12, 10) * (1 - 0.6 * ease(f, t81, 10)) }}>12 things</div>
      <div style={{ position: 'absolute', left: 1300, top: 510, fontSize: 96, fontWeight: 900, color: GRN, transform: `scale(${pop(f, t81)})`, transformOrigin: 'left center', opacity: ease(f, t81, 6) }}>81 outfits</div>
      {sp > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 125, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.card, borderRadius: 30, padding: '0 50px', fontSize: 84, fontWeight: 900, lineHeight: 1.15, boxShadow: '0 10px 34px rgba(30,40,80,0.12)', transform: `scale(${sp})`, opacity: Math.min(1, sp * 2) }}>The Multiplication Principle</div>
        </div>
      )}
    </>
  );
};

// ============================================================ says
const PairCard: React.FC<{ x: number; y: number; start: number; out?: number; size: number; center?: boolean }> = ({ x, y, start, out, size, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 600 : x, width: center ? 1200 : undefined, top: y, ...s, opacity: op, display: 'flex', flexDirection: 'column', alignItems: center ? 'center' : 'flex-start', gap: size * 0.2 }}>
      <div style={{ background: C.card, borderRadius: size * 0.4, padding: `${size * 0.12}px ${size * 0.5}px`, fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        steps in a row <span style={{ color: GRN }}>→ ×</span>
      </div>
      <div style={{ background: C.card, borderRadius: size * 0.4, padding: `${size * 0.12}px ${size * 0.5}px`, fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        separate cases <span style={{ color: ROSE }}>→ +</span>
      </div>
    </div>
  );
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const gone = F(f, t(6), 10);
  const x0 = 790 - 95 * (F(f, t(3, 0.3), 14) - F(f, t(4), 12));
  const y0 = 560;
  const hide5 = 1 - F(f, t(4), 10);
  const three = F(f, t(3, 0.3), 14) * hide5;
  const num = F(f, t(4, 0.15), 10); // 2 / 3 replace m / n
  const cnt1 = num > 0.5 ? '2' : f >= t(1, 0.3) ? <i>m</i> : null;
  const cnt2 = num > 0.5 ? '3' : f >= t(1, 0.65) ? <i>n</i> : null;
  // uneven tree
  const R: Pt = [1000, 480];
  const L1: Pt[] = [[1250, 330], [1250, 630]];
  const LV: Pt[][] = [[[1500, 230], [1500, 330], [1500, 430]], [[1500, 630]]];
  const flat = [...LV[0], ...LV[1]];
  const e1 = F(f, t(6, 0.05), 20);
  const g0 = F(f, t(6, 0.2), 20);
  const g1 = F(f, t(6, 0.42), 20);
  const cn = [0.6, 0.67, 0.74, 0.81].map((x) => F(f, t(7, x), 6));
  return (
    <>
      <Chime at={t(4, 0.9)} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - gone }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 112, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0) }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 38, fontWeight: 900 }}>Counting</div>
        </div>
        <Say x={960} y={170} w={1500} align="center" size={72} weight={900} start={0}>
          The Multiplication Principle
        </Say>
        <Slots
          x0={x0}
          y0={y0}
          labels={['step 1', 'step 2', 'step 3']}
          boxO={[F(f, t(0, 0.66), 10), F(f, t(0, 0.73), 10), three]}
          count={[cnt1, cnt2, f >= t(3, 0.55) ? <i>p</i> : null]}
          times={F(f, t(2), 10) * hide5}
          timesN={f >= t(3, 0.3) ? 2 : 1}
        />
        {/* arrow between the two step boxes before the x signs */}
        <div style={{ position: 'absolute', left: x0 + 150, width: 40, top: y0 + 40, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: F(f, t(0, 0.79), 10) * (1 - F(f, t(2), 10)) }}>→</div>
        <Row x={620} y={300} tex={`\\text{ways} = ${tm()} \\times ${tn()}`} size={100} start={t(2, 0.3)} out={t(4)} />
        <Row x={620} y={300} tex={`\\text{ways} = ${tm()} \\times ${tn()} \\times ${tp()} \\times \\cdots`} size={100} start={t(3, 0.3)} out={t(4)} />
        <Row x={960} y={265} center tex={`${tm('2')} \\times ${tn('3')} = ${tg('6')}`} size={110} start={t(4, 0.6)} />
        <Stage>
          {[0, 1].map((i) => <Icon key={i} kind="shirt" x={830 + i * 70} y={775} size={64} color={BLU} v={i * 2} o={F(f, t(5, 0.15 + i * 0.05), 10)} />)}
          {[0, 1, 2].map((i) => <Icon key={i} kind="pants" x={985 + i * 70} y={775} size={64} color={VIO} v={i} o={F(f, t(5, 0.3 + i * 0.05), 10)} />)}
        </Stage>
        <Tag x={960} y={405} center outline color={VIO} size={42} start={t(5, 0.15)}>
          same NUMBER of options for step 2, whatever step 1 was
        </Tag>
      </div>
      {/* uneven tree */}
      <Stage>
        {L1.map((p, i) => <Edge key={i} a={R} b={p} color={BLU} p={e1} />)}
        {LV[0].map((p, i) => <Edge key={`a${i}`} a={L1[0]} b={p} color={VIO} p={F(f, t(6, 0.2) + i * 5, 20)} />)}
        <Edge a={L1[1]} b={LV[1][0]} color={VIO} p={g1} />
        <circle cx={R[0]} cy={R[1]} r={12} fill={C.ink} opacity={e1 > 0 ? 1 : 0} />
        {L1.map((p, i) => <Dot key={i} p={p} color={BLU} r={15} o={e1} />)}
        {flat.map((p, i) => {
          const pr = i < 3 ? F(f, t(6, 0.2) + i * 5 + 12, 8) : g1;
          const c = cn[i];
          return (
            <g key={i}>
              <Dot p={p} color={c > 0.5 ? C.green : VIO} r={14} o={pr} />
              <TextAt x={p[0] + 60} y={p[1]} text={String(i + 1)} color={C.green} size={56} o={c} />
            </g>
          );
        })}
        <TextAt x={420} y={340} text="1st branch: 3 ways" color={VIO} size={52} anchor="middle" o={g0} />
        <TextAt x={420} y={430} text="2nd branch: 1 way" color={VIO} size={52} anchor="middle" o={g1} />
      </Stage>
      <Row x={1200} y={730} tex={`${tr('4 \\ne 2 \\times 3')}`} size={72} start={t(6, 0.82)} />
      <Mk x={1650} y={744} ok={false} start={t(6, 0.86)} />
    </>
  );
};

// ============================================================ add
export const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const gone = F(f, t(1, 0.88), 10);
  const frame = (x: number, color: string, o: number, label: string, kind: Kind, n: number, icx: number[]) => (
    <g opacity={o}>
      <rect x={x} y={320} width={440} height={300} rx={34} fill="#fff" stroke={color} strokeWidth={8} />
      <TextAt x={x + 220} y={575} text={label} color={color} size={48} />
      {icx.slice(0, n).map((cx, i) => <Icon key={i} kind={kind} x={cx} y={440} size={110} color={color} v={i} />)}
    </g>
  );
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - gone }}>
        <Say x={960} y={118} w={1500} align="center" size={64} weight={900} start={0}>
          addition rule: <span style={{ color: ROSE }}>separate cases → add</span>
        </Say>
        <Tag x={960} y={235} center color={C.ink} size={44} start={t(1, 0.08)}>ONE dish</Tag>
        <Stage>
          {frame(420, ROSE, F(f, t(1, 0.22), 10), 'pizza', 'pizza', 3, [500, 640, 780])}
          {frame(1060, SLATE, F(f, t(1, 0.45), 10), 'pasta', 'pasta', 2, [1210, 1350])}
        </Stage>
        <Row x={960} y={650} center size={96} tex={`{\\color{${ROSE}}3} + {\\color{${SLATE}}2} = ${tg('5')}`} start={t(1, 0.75)} />
      </div>
      <PairCard x={960} y={290} center size={72} start={t(1, 0.9)} />
    </>
  );
};

// ============================================================ proof (Figure T)
const ROOT: Pt = [160, 465];
const SHIRT: Pt[] = [[440, 265], [440, 665]];
const PANT_Y = [145, 265, 385, 545, 665, 785];
const PANT: Pt[] = PANT_Y.map((y, i) => [760, y] as Pt);
const shirtOf = (i: number) => (i < 3 ? 0 : 1);
const HAT = (i: number, h: number): Pt => [1080, PANT_Y[i] + (h === 0 ? -28 : 28)];

const level = (k: number, i: number): Pt => [160 + 260 * k, 120 + ((i + 0.5) / 3 ** k) * 710];
const LCOL = [BLU, VIO, AMB, TEAL];

const Counter: React.FC<{ value: number | null; at: number; o?: number }> = ({ value, at: a, o = 1 }) => {
  const f = useCurrentFrame();
  if (value === null || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1250, top: 320, display: 'flex', alignItems: 'baseline', gap: 20, opacity: o }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>leaves</div>
      <div style={{ fontSize: 110, fontWeight: 900, color: GRN, lineHeight: 1, transform: `scale(${0.85 + 0.15 * pop(f, a)})`, transformOrigin: 'left bottom' }}>{value}</div>
    </div>
  );
};

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  // timings
  const tShirt = t(1, 0.15);
  const tP1 = t(2, 0.2);
  const tP2 = t(2, 0.55);
  const tHat = t(5, 0.3);
  const hatStep = 16;
  const tGrid = t(8, 0.15);
  const skel = 1 - F(f, t(8, 0.05), 25); // tree skeleton fades while the pants leaves fly
  const treeAll = (1 - F(f, t(9), 10)) * (1 - F(f, t(10), 10));
  const hatO = 1 - F(f, t(8), 10);
  const glow = 1 - F(f, t(4), 10);
  const sh = (i: number) => F(f, tShirt + i * 8, 20);
  const pe = (i: number) => F(f, (i < 3 ? tP1 : tP2) + (i % 3) * 5, 20);
  const he = (i: number) => F(f, tHat + i * hatStep, 20);
  // counter
  let cv: number | null = null;
  let ca = 0;
  if (f >= t(1, 0.55)) { cv = 2; ca = t(1, 0.55); }
  if (f >= t(4, 0.8)) { cv = 6; ca = t(4, 0.8); }
  if (f >= t(6, 0.8)) { cv = 12; ca = t(6, 0.8); }
  if (f >= t(8)) { cv = null; }
  if (f >= t(11, 0.78)) { cv = 81; ca = t(11, 0.78); }
  // grid flights
  const cell = (i: number): Pt => [1465 + 130 * (i % 3), 405 + 130 * Math.floor(i / 3)];
  const fly = (i: number) => F(f, tGrid + i * 15, 22);
  const hatPair = (i: number) => F(f, t(7, 0.2 + i * 0.1), 4) * (1 - F(f, t(7, 0.3 + i * 0.1), 8));
  // fan
  const fanT = [0, t(11, 0.0), t(11, 0.22), t(11, 0.48), t(11, 0.72)];
  const fanO = (1 - F(f, t(12, 0.0), 14) * 0.95) * (f >= t(11) ? 1 : 0);
  const fan = [1, 3, 9, 27, 81];
  // small trees (idx 9)
  const tr9 = F(f, t(9, 0.0), 12) * (1 - F(f, t(10), 10));
  const rr: Pt = [300, 465];
  const rl: Pt[] = [[640, 345], [640, 465], [640, 585]];
  const sr: Pt = [1020, 465];
  const sl: Pt[] = [[1360, 405], [1360, 525]];
  // fig H (idx 10)
  const hO = F(f, t(10), 12) * (1 - F(f, t(11), 10));
  const HX2 = [200, 380, 560, 740];
  const HY2 = [300, 440, 580];
  return (
    <>
      <Chime at={t(11, 0.93)} />
      <PairCard x={1330} y={96} start={0} out={t(1)} size={32} />
      {/* ---------- main tree ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: treeAll * (1 - F(f, t(11), 10)) }}>
        <Stage>
          <g opacity={skel}>
            <circle cx={ROOT[0]} cy={ROOT[1]} r={12} fill={C.ink} />
            <TextAt x={ROOT[0]} y={ROOT[1] + 40} text="start" size={40} color={C.ink} />
            {SHIRT.map((p, i) => <Edge key={i} a={ROOT} b={p} color={BLU} p={sh(i)} />)}
            {PANT.map((p, i) => <Edge key={i} a={SHIRT[shirtOf(i)]} b={p} color={VIO} p={pe(i)} />)}
            {SHIRT.map((p, i) => <Icon key={i} kind="shirt" x={p[0]} y={p[1]} size={72} color={BLU} v={i * 2} o={sh(i)} sc={1 + 0.35 * ((i === 1 ? ease(f, t(3, 0.62), 5) * (1 - ease(f, t(3, 0.72), 8)) : 0))} />)}
            {/* glow path root -> S2 -> P2 */}
            <Edge a={ROOT} b={SHIRT[1]} color={C.green} p={F(f, t(3, 0.12), 20)} w={11} o={glow} />
            <Edge a={SHIRT[1]} b={PANT[4]} color={C.green} p={F(f, t(3, 0.3), 20)} w={11} o={glow} />
          </g>
          {/* hats */}
          <g opacity={hatO}>
            {PANT.map((p, i) => [0, 1].map((h) => <Edge key={`${i}${h}`} a={p} b={HAT(i, h)} color={AMB} p={he(i)} />))}
            {PANT.map((p, i) => [0, 1].map((h) => <Icon key={`${i}${h}`} kind="hat" x={HAT(i, h)[0]} y={HAT(i, h)[1]} size={44} color={AMB} v={h * 2} o={he(i)} />))}
            {PANT.map((_, i) => {
              const hp = hatPair(i);
              const pairBox = F(f, t(7, 0.2 + i * 0.1), 4) * (1 - F(f, t(7, 0.3 + i * 0.1), 8));
              return (
                <g key={i}>
                  {pairBox > 0 && <rect x={1050} y={PANT_Y[i] - 50} width={60} height={100} rx={16} fill={`rgba(33,196,93,${0.28 * hp})`} stroke={C.green} strokeWidth={5} opacity={hp} />}
                  <Brace x={1110} y0={PANT_Y[i] - 42} y1={PANT_Y[i] + 42} label="2" color={AMB} size={44} o={F(f, t(6, 0.03 + i * 0.07), 10)} />
                </g>
              );
            })}
          </g>
          <g opacity={skel}>
            {PANT.map((p, i) => {
              const fl = fly(i);
              const pul = i === 4 ? ease(f, t(3, 0.8), 5) * (1 - ease(f, t(3, 0.9), 8)) : 0;
              return <Icon key={i} kind="pants" x={p[0]} y={p[1]} size={60} color={VIO} v={i % 3} o={pe(i) * (f >= tGrid + i * 15 ? 0 : 1)} sc={1 + 0.4 * pul} />;
            })}
          </g>
          {/* braces of 3 */}
          <Brace x={830} y0={PANT_Y[0] - 36} y1={PANT_Y[2] + 36} label="3" color={VIO} o={F(f, t(4, 0.2), 10) * (1 - F(f, t(5, 0.2), 10))} />
          <Brace x={830} y0={PANT_Y[3] - 36} y1={PANT_Y[5] + 36} label="3" color={VIO} o={F(f, t(4, 0.35), 10) * (1 - F(f, t(5, 0.2), 10))} />
          {/* outfit chip at the glowing leaf */}
          <g opacity={F(f, t(3, 0.5), 10) * (1 - F(f, t(4, 0.0), 8))}>
            <rect x={815} y={627} width={150} height={76} rx={20} fill="#fff" stroke={C.green} strokeWidth={5} />
            <Icon kind="shirt" x={858} y={665} size={56} color={BLU} v={2} />
            <Icon kind="pants" x={925} y={665} size={56} color={VIO} v={1} />
          </g>
        </Stage>
        {/* panel */}
        <Say x={1250} y={225} size={50} start={t(0, 0.3)} out={t(8)}>
          <span style={{ color: BLU }}>2</span> shirts, <span style={{ color: VIO }}>3</span> pants
        </Say>
        <Say x={1250} y={278} size={44} start={t(5, 0.4)} out={t(8)} color={AMB} style={{ marginTop: 0 }}>
          + <span style={{ color: AMB }}>2</span> hats
        </Say>
        <Counter value={cv} at={ca} o={f < t(8) ? 1 : f >= t(11, 0.78) ? 1 : 0} />
        <Row x={1250} y={430} tex={`${tm('2')} \\times ${tn('3')} = ${tg('6')}`} size={76} start={t(4, 0.55)} out={t(8)} />
        <Row x={1250} y={530} tex={`${tg('6')} \\times ${tp('2')} = ${tg('12')}`} size={76} start={t(6, 0.5)} out={t(8)} />
        <Tag x={1250} y={650} color={C.green} size={42} start={t(7, 0.3)} out={t(8)}>same split everywhere ✓</Tag>
        {/* grid */}
        <Stage>
          <g opacity={F(f, tGrid - 6, 10) * (1 - F(f, t(9), 10))}>
            {[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={1400 + 130 * c + 4} y={340 + 130 * r + 4} width={122} height={122} rx={16} fill="#fff" stroke={C.line} strokeWidth={4} />))}
            {[0, 1].map((r) => <Icon key={r} kind="shirt" x={1345} y={405 + 130 * r} size={64} color={BLU} v={r * 2} />)}
            {[0, 1, 2].map((c) => <Icon key={c} kind="pants" x={1465 + 130 * c} y={300} size={56} color={VIO} v={c} />)}
          {/* flying outfits -> grid */}
          {PANT.map((p, i) => {
            const q = fly(i);
            if (f < tGrid + i * 15) return null;
            const c = cell(i);
            const x = p[0] + (c[0] - p[0]) * q;
            const y = p[1] + (c[1] - p[1]) * q;
            return (
              <g key={i} opacity={1}>
                <Icon kind="shirt" x={x - 26} y={y} size={52} color={BLU} v={shirtOf(i) * 2} />
                <Icon kind="pants" x={x + 26} y={y} size={52} color={VIO} v={i % 3} />
              </g>
            );
          })}
          </g>
        </Stage>
        <Row x={1390} y={625} tex={`${tm('2')} \\times ${tn('3')} = ${tg('6')}`} size={72} start={tGrid + 6 * 15 + 10} out={t(9)} />
        <Say x={1390} y={715} size={40} color={C.muted} start={tGrid + 6 * 15 + 14} out={t(9)} w={500}>rows × columns</Say>
      </div>
      {/* ---------- idx 9: separate trees ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: tr9 }}>
        <Stage>
          {rl.map((p, i) => <Edge key={i} a={rr} b={p} color={ROSE} p={F(f, t(9, 0.1) + i * 6, 20)} />)}
          {sl.map((p, i) => <Edge key={i} a={sr} b={p} color={SLATE} p={F(f, t(9, 0.3) + i * 6, 20)} />)}
          <Dot p={rr} color={C.ink} r={12} /><Dot p={sr} color={C.ink} r={12} />
          {rl.map((p, i) => <Icon key={i} kind="pizza" x={p[0]} y={p[1]} size={88} color={ROSE} v={i} o={F(f, t(9, 0.1) + i * 6 + 10, 10)} />)}
          {sl.map((p, i) => <Icon key={i} kind="pasta" x={p[0]} y={p[1]} size={88} color={SLATE} v={i} o={F(f, t(9, 0.3) + i * 6 + 10, 10)} />)}
          <TextAt x={470} y={700} text="pizza" color={ROSE} size={52} o={F(f, t(9, 0.15), 10)} />
          <TextAt x={1190} y={700} text="pasta" color={SLATE} size={52} o={F(f, t(9, 0.35), 10)} />
          <TextAt x={830} y={465} text="+" color={C.ink} size={110} o={F(f, t(9, 0.5), 10)} />
        </Stage>
        <Row x={960} y={125} center size={88} tex={`{\\color{${ROSE}}3} + {\\color{${SLATE}}2} = ${tg('5')}`} start={t(9, 0.7)} />
      </div>
      {/* ---------- idx 10: the wardrobe + slots ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: hO }}>
        <Stage>
          {COLS.map((c, ci) => (
            <g key={c.name}>
              <TextAt x={HX2[ci]} y={215} text={c.name} color={c.color} size={48} />
              {HY2.map((y, r) => <Icon key={r} kind={c.kind} x={HX2[ci]} y={y} size={84} color={c.color} v={r} />)}
            </g>
          ))}
        </Stage>
        <Slots
          x0={1150}
          y0={360}
          labels={['shirt', 'pants', 'hat', 'shoes']}
          count={[0.3, 0.45, 0.6, 0.75].map((x) => (f >= t(10, x) ? '3' : null))}
          times={F(f, t(10, 0.82), 10)}
        />
      </div>
      {/* ---------- idx 11: the fan tree ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: fanO }}>
        <Stage>
          {[1, 2, 3, 4].map((k) => {
            const p = F(f, fanT[k], k === 4 ? 26 : 20);
            const edges = Array.from({ length: fan[k] }, (_, i) => <Edge key={i} a={level(k - 1, Math.floor(i / 3))} b={level(k, i)} color={LCOL[k - 1]} p={p} w={1.5} />);
            const dots = Array.from({ length: fan[k] }, (_, i) => <Dot key={i} p={level(k, i)} color={LCOL[k - 1]} r={k === 4 ? 3 : 9 - k} o={p} />);
            return <g key={k}>{edges}{dots}</g>;
          })}
          <Dot p={level(0, 0)} color={C.ink} r={11} />
          {f >= fanT[4] && f < fanT[4] + 30 && <circle cx={1200} cy={475} r={20 + (f - fanT[4]) * 11} fill="none" stroke={C.green} strokeWidth={6} opacity={1 - (f - fanT[4]) / 30} />}
        </Stage>
        <Row x={1250} y={440} tex={`3 \\times 3 = ${tg('9')}`} size={72} start={fanT[2] + 6} />
        <Row x={1250} y={530} tex={`${tg('9')} \\times 3 = ${tg('27')}`} size={72} start={fanT[3] + 6} />
        <Row x={1250} y={620} tex={`${tg('27')} \\times 3 = ${tg('81')}`} size={72} start={fanT[4] + 6} />
        <Counter value={f >= t(11, 0.78) ? 81 : null} at={t(11, 0.78)} />
      </div>
      {/* ---------- idx 12: tie back ---------- */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', ...fadeUp(f, t(12, 0.05)) }}>
        <div style={{ background: C.card, borderRadius: 34, padding: '26px 56px', fontSize: 70, fontWeight: 900, boxShadow: '0 12px 40px rgba(30,40,80,0.14)', textAlign: 'center', lineHeight: 1.25 }}>
          Counting <span style={{ color: GRN }}>leaves</span>,<br />one level at a time.
        </div>
      </div>
    </>
  );
};

void Tex;
