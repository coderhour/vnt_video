import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { BAD_PILE, GOOD_PILE, GOODS, EMPTY, GridP, Tick, isBad, lerpPose, pilePose, type Pose } from './figP';
import { mscene, BLU, CHIME, GRN, Arrow, Brace, Chime, Eq, Say, Tag, TokRow, VIO, tAll, tBad, tGood, type Tok } from './parts';
import { Tree } from './tree';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const OX = 160;
export const OY = 200;
const cc = (r: number, c: number): [number, number] => [OX + c * 100 + 50, OY + r * 100 + 50];

export const QUESTION = 'How many three-digit numbers have at least one 7?';
export const QCard: React.FC<{ o?: number; y?: number }> = ({ o = 1, y = 125 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: C.card, borderRadius: 26, padding: '12px 44px', fontSize: 64, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{QUESTION}</div>
  </div>
);

// =====================================================================================
export const Intro: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  return (
    <>
      <QCard />
      <Stage>
        <Tree x0={620} y0={290} f={f} g={[0, 0, 0]} q={0} />
      </Stage>
      <Tag x={130} y={380} start={at(scene, 1, 0.32)} color={BLU} size={64}>⏱ 10 s</Tag>
      <PopPill x={150} y={520} start={at(scene, 1, 0.02)} />
    </>
  );
};

const PopPill: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  const s = p < 1 ? p * 1.15 : 1;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 240, height: 130, borderRadius: 65, background: C.primary, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(12,194,129,0.35)' }}>
      <span style={{ marginTop: -10 }}>−</span>
    </div>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0);
  const outline = F(f, l0, 14);
  const show = (r: number, c: number) => (isBad(r, c) ? F(f, l0 + 14, 8) : F(f, l0 + 22 + r * 9 + c, 6));
  // hops
  const h0 = at(scene, 1, 0.02);
  const HOP = 11;
  const route: [number, number][] = [[0, 0], [0, 1], [0, 2], [0, 4]];
  const hi = Math.max(0, Math.min(route.length - 1, Math.floor((f - h0) / HOP)));
  const hp = Math.max(0, Math.min(1, ((f - h0) % HOP) / (HOP - 2)));
  const prev = route[Math.max(0, hi - 1)];
  const cur = route[hi];
  const a = cc(prev[0], prev[1]);
  const b = cc(cur[0], cur[1]);
  const mx = hi === 0 ? b[0] : a[0] + (b[0] - a[0]) * hp;
  const my = (hi === 0 ? b[1] : a[1] + (b[1] - a[1]) * hp) - Math.sin(hp * Math.PI) * 24;
  const hopEnd = h0 + HOP * route.length + 14;
  const hopO = F(f, h0 - 3, 6) * (1 - F(f, hopEnd, 10));
  // empty-cell pulses
  const pt = [0.5, 0.62, 0.74, 0.86].map((t) => at(scene, 1, t));
  const pulseBad = (j: number) => F(f, pt[j], 6) * (1 - F(f, pt[j] + 18, 8));
  const t21 = at(scene, 2, 0.34);
  const toks: Tok[] = [
    { tex: '25', color: BLU, show: F(f, at(scene, 2, 0.02), 10) },
    { tex: '-', show: F(f, at(scene, 2, 0.12), 10) },
    { tex: '4', color: VIO, show: F(f, at(scene, 2, 0.17), 10) },
    { tex: '=', show: F(f, at(scene, 2, 0.28), 10) },
    { tex: '21', color: GRN, show: F(f, t21, 10) },
  ];
  const glow = F(f, t21, 6) * (1 - F(f, t21 + 40, 14));
  return (
    <>
      <Stage>
        <GridP ox={OX} oy={OY} outline={outline} show={show} pulseBad={pulseBad} glowGood={glow} />
        {EMPTY.map(([r, c], j) => {
          const [x, y] = cc(r, c);
          const o = F(f, pt[j] + 2, 6);
          return o > 0 ? (
            <g key={j} opacity={o}>
              <circle cx={x} cy={y} r={30} fill={VIO} />
              <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill="#fff" textAnchor="middle" dominantBaseline="central">{j + 1}</text>
            </g>
          ) : null;
        })}
        {hopO > 0 && (
          <g opacity={hopO}>
            <circle cx={mx} cy={my} r={30} fill={C.ink} />
            <text x={mx} y={my + 2} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill="#fff" textAnchor="middle" dominantBaseline="central">{hi + 1}</text>
          </g>
        )}
      </Stage>
      <Tag x={820} y={190} start={at(scene, 0, 0.42)} color={BLU} size={56}>25 cells</Tag>
      <Tag x={820} y={290} start={at(scene, 0, 0.8)} color={GRN} size={56}>{f >= t21 ? 'green = 21' : 'green = ?'}</Tag>
      <Say x={820} y={400} start={at(scene, 1, 0.22)} out={at(scene, 1, 0.45)} size={56} weight={900} color={C.red} w={600}>slow…</Say>
      <Tag x={820} y={400} start={at(scene, 1, 0.88)} color={VIO} size={56}>empty = 4</Tag>
      <TokRow x={820} y={510} toks={toks} size={96} />
      <Tag x={820} y={680} start={at(scene, 2, 0.66)} color={GRN} size={54}>complementary counting</Tag>
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const tw = (s: string, c?: string): string => (c ? `{\\color{${c}}\\text{${s}}}` : `\\text{${s}}`);
  void tw;
  const toks: Tok[] = [
    { tex: '\\text{good}', color: GRN, show: g(0, 0.3) },
    { tex: '=', show: g(0, 0.45) },
    { tex: '\\text{all}', color: BLU, show: g(0, 0.58) },
    { tex: '-', show: g(0, 0.72) },
    { tex: '\\text{bad}', color: VIO, show: g(0, 0.86) },
  ];
  const lg = at(scene, 1, 0.0);
  const lb = at(scene, 1, 0.33);
  const la = at(scene, 1, 0.66);
  const pw = (t: number, d = 40) => F(f, t, 6) * (1 - F(f, t + d, 10));
  const gg = pw(lg);
  const gb = pw(lb);
  const ga = pw(la, 50);
  return (
    <>
      <Stage>
        <GridP ox={OX} oy={OY} glowGood={gg} glowBad={gb} glowAll={ga} />
        <Arrow a={[800, 395]} b={[672, 350]} color={GRN} o={F(f, lg, 8)} />
        <Arrow a={[800, 495]} b={[672, 550]} color={VIO} o={F(f, lb, 8)} />
        <Brace a={[OX, 716]} b={[OX + 500, 716]} out={26} color={BLU} o={F(f, la, 8)} />
      </Stage>
      <TokRow x={800} y={190} toks={toks} size={100} />
      <Tag x={800} y={360} start={lg} color={GRN} size={50}>good</Tag>
      <Tag x={800} y={460} start={lb} color={VIO} size={50}>bad</Tag>
      <Tag x={330} y={750} start={la} color={BLU} size={50}>all</Tag>
      <Tag x={480} y={750} start={at(scene, 2, 0.8)} color={BLU} size={44}>5 × 5</Tag>
      <Tag x={800} y={620} start={at(scene, 2, 0.12)} color="#4b5563" size={40}>each thing: good OR bad, not both, not neither</Tag>
      <Tag x={800} y={720} start={at(scene, 2, 0.66)} color={BLU} size={40}>all: easy to count</Tag>
    </>
  );
};

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = scene.lines[1];
  const st = Math.max(14, Math.min(28, Math.floor((L2.frames - 14) / 8)));
  const d = Math.min(26, st);
  const s0 = at(scene, 1, 0) + 2;
  const tOut = (r: number, c: number) => (isBad(r, c) ? s0 + (5 + EMPTY.findIndex(([a, b]) => a === r && b === c)) * st : s0 + r * st);
  const tBack = at(scene, 3, 0);
  const dBack = 36;
  const pose = (r: number, c: number): Pose => {
    const home: Pose = { x: OX + c * 100, y: OY + r * 100, s: 100 };
    const to = pilePose(r, c);
    const t = tOut(r, c);
    const out = ease(f, t, d);
    const back = ease(f, tBack, dBack);
    const moving = (f >= t && f < t + d) || (f >= tBack && f < tBack + dBack);
    return lerpPose(home, to, out * (1 - back), moving);
  };
  const jig = 3 * F(f, at(scene, 0, 0.45), 6) * (1 - F(f, at(scene, 0, 0.9), 8));
  const t3 = at(scene, 2, 0);
  const tickO = (r: number, c: number) => F(f, t3 + 4 + (r + c) * 2, 6) * (1 - F(f, tBack, 8));
  const emptyFrame = F(f, tOut(4, 4) + d, 1); // all good cells are gone
  void emptyFrame;
  // row good + bad = all -> good = all - bad
  const SL = { good: 220, bad: 170, all: 150, op: 70 };
  void SL;
  const A = { good: 0, plus: 250, bad: 340, eq: 560, all: 650 };
  const B = { good: 0, eq: 250, all: 350, minus: 500, bad: 570 };
  const m = F(f, at(scene, 4, 0.02), 34);
  const lerp = (a: number, b: number) => a + (b - a) * m;
  const ra = (t: number) => F(f, at(scene, 3, t), 8);
  const RX = 800;
  const RY = 250;
  const slot = (x: number, w: number, o: number, tex: string, color?: string) => (
    <div style={{ position: 'absolute', left: RX + x, top: RY, width: w, textAlign: 'center', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={84} color={color ?? C.ink} />
    </div>
  );
  const glow = F(f, at(scene, 4, 0.8), 8) * (1 - F(f, at(scene, 4, 0.8) + 40, 20));
  const tEnd = at(scene, 4, 0.97);
  return (
    <>
      <Stage>
        {/* piles' dashed frames */}
        <rect x={GOOD_PILE.x} y={GOOD_PILE.y} width={7 * GOOD_PILE.u} height={3 * GOOD_PILE.u} fill="none" stroke={GRN} strokeWidth={3} strokeDasharray="12 9" opacity={F(f, at(scene, 1, 0.0), 10) * (1 - F(f, tBack, 8))} />
        <rect x={BAD_PILE.x} y={BAD_PILE.y} width={4 * BAD_PILE.u} height={BAD_PILE.u} fill="none" stroke={VIO} strokeWidth={3} strokeDasharray="12 9" opacity={F(f, at(scene, 1, 0.45), 10) * (1 - F(f, tBack, 8))} />
        <GridP ox={OX} oy={OY} pose={pose} jiggle={jig} f={f} glowAll={glow} />
        {GOODS.concat(EMPTY).map(([r, c]) => (
          <Tick key={`${r}-${c}`} cx={OX + c * 100 + 50} cy={OY + r * 100 + 50} o={tickO(r, c)} />
        ))}
      </Stage>
      <Say x={GOOD_PILE.x} y={440} w={500} start={at(scene, 1, 0.1)} out={tBack} size={56} weight={900} color={GRN}>good: 21</Say>
      <Say x={BAD_PILE.x} y={650} w={500} start={at(scene, 1, 0.6)} out={tBack} size={56} weight={900} color={VIO}>bad: 4</Say>
      <Say x={160} y={725} w={600} start={at(scene, 2, 0.5)} out={tBack} size={50} weight={800} color={C.muted}>none left, none twice</Say>
      {slot(lerp(A.good, B.good), 240, ra(0.62), '\\text{good}', GRN)}
      {slot(lerp(A.plus, B.minus), 80, ra(0.7) * (1 - m), '+')}
      {slot(lerp(A.plus, B.minus), 80, m, '-')}
      {slot(lerp(A.bad, B.bad), 200, ra(0.77), '\\text{bad}', VIO)}
      {slot(lerp(A.eq, B.eq), 80, ra(0.83), '=')}
      {slot(lerp(A.all, B.all), 160, ra(0.9), '\\text{all}', BLU)}
      <div style={{ position: 'absolute', left: RX - 30, top: RY - 14, width: 880, height: 130, borderRadius: 30, boxShadow: `0 0 0 ${8 * glow}px rgba(12,194,129,${0.35 * glow})`, opacity: glow > 0 ? 1 : 0 }} />
      <Chime at={tEnd} />
      <Say x={800} y={500} w={1000} start={at(scene, 5, 0.3)} size={54} weight={800} color={C.ink}>
        Every cell counted <span style={{ color: GRN }}>once</span>,<br />in exactly one pile.
      </Say>
    </>
  );
};

// =====================================================================================
const BX = 120;
const BY = 420;
const BW = 120;
export const Boxes3: React.FC<{ f: number; x?: number; y?: number; w?: number; gap?: number; strike?: number[]; showX?: number; labels?: number; labelColor?: string; inkOut?: number }> = ({ x = BX, y = BY, w = BW, gap = 100, strike, showX = 0, labels = 0 }) => (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={x + i * (w + gap)} y={y} width={w} height={w * 1.15} rx={14} fill="#fff" stroke={C.ink} strokeWidth={5} />
        {strike && (
          <g opacity={strike[i]}>
            <text x={x + i * (w + gap) + w / 2} y={y + w * 0.6} fontFamily={NUNITO} fontWeight={900} fontSize={w * 0.8} fill={VIO} textAnchor="middle" dominantBaseline="central">7</text>
            <line x1={x + i * (w + gap) + 18} y1={y + w * 0.95} x2={x + i * (w + gap) + w - 18} y2={y + w * 0.22} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          </g>
        )}
        {i < 2 && showX > 0 && (
          <text x={x + i * (w + gap) + w + gap / 2} y={y + w * 0.6} fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={showX}>×</text>
        )}
        {labels > 0 && (
          <text x={x + i * (w + gap) + w / 2} y={y - 28} fontFamily={NUNITO} fontWeight={800} fontSize={38} fill={C.muted} textAnchor="middle" opacity={labels}>{['hundreds', 'tens', 'ones'][i]}</text>
        )}
      </g>
    ))}
  </>
);

export const Proof2: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const g: [number, number, number] = [at(scene, 0, 0.5), at(scene, 0, 0.6), at(scene, 0, 0.7)];
  const q = at(scene, 0, 0.82);
  const fade = F(f, at(scene, 1, 0.05), 12);
  const sk = [0.28, 0.38, 0.48].map((t) => F(f, at(scene, 1, t), 8));
  return (
    <>
      <Stage>
        <Boxes3 f={f} strike={sk} showX={F(f, at(scene, 1, 0.2), 10)} />
        <Tree x0={820} y0={250} f={f} g={g} q={q} o={1 - 0.75 * fade} />
      </Stage>
      {[0, 1, 2].map((i) => (
        <Tag key={i} x={BX + i * (BW + 100) - 14} y={BY + 168} start={at(scene, 1, 0.28 + i * 0.1)} color={VIO} size={36}>skip 7</Tag>
      ))}
      <Tag x={BX} y={BY + 280} start={at(scene, 1, 0.62)} color={VIO} size={48}>one rule → multiply</Tag>
    </>
  );
};

void [Audio, Sequence, CHIME, Eq, tAll, tBad, tGood];
