import { useCurrentFrame } from 'remotion';
import { ease, mulberry32, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chime, Chips, F, Lbl, Say, SLATE_C, TICK, Tag, TokRow, cw, pulse, tE, tP, tR, tT, tX, type ChipState, type Tok } from './parts';
import { f1Toks } from './s1';

// ============================ Example 1: Lee's test =================================
const BX = (c: number) => 135 + c * 136;
const BY = (r: number) => 196 + r * 122;
export const PICK = (() => {
  const r = mulberry32(5);
  return Array.from({ length: 20 }, () => Math.floor(r() * 4));
})();

export const Sheet: React.FC<{ fill?: number[]; hl?: number; half?: number[] }> = ({ fill = [], hl = 0, half = [] }) => (
  <g>
    <rect x={120} y={180} width={560} height={640} rx={26} fill="#fff" stroke={SLATE_C} strokeWidth={5} />
    {Array.from({ length: 20 }, (_, k) => {
      const c = k % 4;
      const r = Math.floor(k / 4);
      return (
        <g key={k}>
          <rect x={BX(c)} y={BY(r)} width={126} height={112} rx={12} fill="#f8fafc" stroke={k === 0 && hl > 0 ? C.amber : C.line} strokeWidth={k === 0 && hl > 0 ? 3 + 5 * hl : 3} />
          <text x={BX(c) + 12} y={BY(r) + 26} fontSize={24} fontWeight={800} fill={C.muted}>{k + 1}</text>
          {[0, 1, 2, 3].map((j) => (
            <circle key={j} cx={BX(c) + 21 + j * 28} cy={BY(r) + 78} r={11} fill={fill[k] > 0 && PICK[k] === j ? SLATE_C : '#fff'} stroke={SLATE_C} strokeWidth={2.5} />
          ))}
          {half[k] > 0 && (
            <text x={BX(c) + 100} y={BY(r) + 36} fontSize={44} fontWeight={900} fill={C.primary} textAnchor="middle" opacity={half[k]} transform={`scale(1)`}>½</text>
          )}
        </g>
      );
    })}
  </g>
);

const Ans: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, start, bg, size = 56, children }) => (
  <Tag x={x} y={y} start={start} color={bg} size={size}>{children}</Tag>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fillT = cw(scene, 1, 'Lee guesses');
  const fill = PICK.map((_, k) => ease(f, fillT + k * 3, 6));
  return (
    <>
      <Stage>
        <Sheet fill={fill} />
      </Stage>
      <Chip x={800} y={200} start={cw(scene, 0, 'twenty questions')} bg={C.blue}>20 questions</Chip>
      <Chip x={1260} y={200} start={cw(scene, 0, 'four choices')} bg={SLATE_C}>4 choices</Chip>
      <Chip x={800} y={320} start={cw(scene, 1, 'Right earns')} bg={C.amber}>right: +5</Chip>
      <Chip x={1260} y={320} start={cw(scene, 1, 'Wrong loses')} bg={C.amber}>wrong: −1</Chip>
      <Say x={800} y={470} w={1000} start={cw(scene, 1, "What's his expected")} size={84} weight={900}>
        expected score <span style={{ color: C.primary }}>?</span>
      </Say>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8);
  const zOut = 1 - F(f, at(scene, 3, 0.0), 10);
  const tHalf = cw(scene, 3, 'Twenty questions');
  const half = Array.from({ length: 20 }, (_, k) => ease(f, tHalf + k * 2, 6));
  const q3 = cw(scene, 0, 'three over four');
  const r1: Tok[] = [
    { tex: `${tX('5')}\\cdot${tP('\\dfrac14')}`, show: g(cw(scene, 1, 'five times')) },
    { tex: '+', show: g(cw(scene, 1, 'plus negative')) },
    { tex: `(${tX('-1')})\\cdot${tP('\\dfrac34')}`, show: g(cw(scene, 1, 'negative one')) },
  ];
  const r2: Tok[] = [
    { tex: '= \\dfrac54 - \\dfrac34', show: g(cw(scene, 2, 'five over four')) },
    { tex: '= \\dfrac24', show: g(cw(scene, 2, 'two over four')) },
    { tex: `= ${tE('\\dfrac12')}`, show: g(cw(scene, 2, 'one half')) },
  ];
  const r3: Tok[] = [
    { tex: `${tE('E')}[\\text{test score}]=\\underbrace{${tE('\\dfrac12')}+${tE('\\dfrac12')}+\\cdots+${tE('\\dfrac12')}}_{${tT('20')}}`, show: g(cw(scene, 3, 'each worth one half')) },
  ];
  const r4: Tok[] = [
    { tex: `${tT('20')}\\times ${tE('\\dfrac12')} =`, show: g(cw(scene, 4, 'Twenty times')) },
    { tex: tE('10'), show: g(cw(scene, 4, 'ten!')) },
  ];
  const hit = cw(scene, 4, 'ten!');
  const bub = [0, 1, 2, 3];
  return (
    <>
      <Stage>
        <Sheet fill={PICK.map(() => 1)} hl={g(at(scene, 0, 0.02)) * zOut} half={half} />
        <g opacity={zOut * g(at(scene, 0, 0.02))}>
          <rect x={800} y={150} width={1000} height={310} rx={30} fill="#fff" stroke={C.line} strokeWidth={4} />
          {bub.map((j) => {
            const cx = 920 + j * 220;
            return (
              <g key={j}>
                <circle cx={cx} cy={300} r={50} fill="#fff" stroke={j === 0 ? C.amber : SLATE_C} strokeWidth={j === 0 ? 10 : 4} />
                <text x={cx} y={302} fontSize={44} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{'ABCD'[j]}</text>
                <text x={cx} y={214} fontSize={54} fontWeight={900} fill={C.amber} textAnchor="middle" dominantBaseline="central">{j === 0 ? '+5' : '−1'}</text>
              </g>
            );
          })}
          <Lbl p={[920, 400]} text="1/4" size={52} color={C.violet} o={g(cw(scene, 0, 'one over four'))} />
          <g opacity={g(q3)}>
            <path d="M 1120 366 L 1120 380 L 1620 380 L 1620 366" fill="none" stroke={C.violet} strokeWidth={6} strokeLinecap="round" />
          </g>
          <Lbl p={[1370, 422]} text="3/4" size={52} color={C.violet} o={g(q3)} />
        </g>
      </Stage>
      <div style={{ opacity: zOut }}>
        <TokRow x={820} y={470} toks={r1} size={64} pad={4} gap={6} />
        <TokRow x={820} y={640} toks={r2} size={60} pad={4} gap={6} />
      </div>
      <TokRow x={820} y={330} toks={r3} size={60} pad={4} gap={4} />
      <TokRow x={820} y={560} toks={r4} size={80} pad={4} gap={6} />
      <Ans x={1640} y={720} value="10" start={hit} />
      <Chime at={at(scene, 4, 0.95)} />
      <Confetti x={1640} y={720} start={hit + 4} seed={7} />
    </>
  );
};

// ============================ Example 2: thirteen coins =============================
const CX = (i: number) => 240 + 120 * (i - 1);
const CY = 330;

const Coin: React.FC<{ i: number; face: string; dy?: number; o?: number; ring?: string; ghost?: boolean }> = ({ i, face, dy = 0, o = 1, ring, ghost }) =>
  o <= 0 ? null : (
    <g transform={`translate(${CX(i)} ${CY + dy})`} opacity={o}>
      <circle r={48} fill={ghost ? 'none' : '#fff'} stroke={ring ?? (ghost ? '#b8c0cc' : SLATE_C)} strokeWidth={ring ? 10 : 6} strokeDasharray={ghost ? '10 9' : undefined} />
      {!ghost && (
        <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={face === '?' ? '#b0b7c4' : C.ink}>{face}</text>
      )}
    </g>
  );

/** Neighbour-pair bracket k (1-based): odd pairs under the coins, even pairs over them. */
const Bracket: React.FC<{ k: number; o?: number; color?: string; w?: number; score?: number; tag?: number; tagText?: string; boxO?: number; xEnd?: number }> = ({ k, o = 1, color = C.violet, w = 7, tag = 0, tagText = '¼', boxO, xEnd }) => {
  if (o <= 0) return null;
  const x1 = CX(k) + 10;
  const x2 = xEnd ?? CX(k + 1) - 10;
  const under = k % 2 === 1;
  const y = under ? 440 : 215;
  const t = under ? -16 : 16;
  const mid = (x1 + x2) / 2;
  const cy = under ? 487 : 168;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y + t} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + t}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={mid - 52} y={cy - 24} width={48} height={48} rx={9} fill="rgba(60,131,246,0.12)" stroke={C.blue} strokeWidth={4} opacity={boxO ?? 1} />
      {tag > 0 && (
        <text x={mid + 24} y={cy + 2} fontSize={46} fontWeight={900} fill={C.violet} textAnchor="middle" dominantBaseline="central" opacity={tag}>{tagText}</text>
      )}
    </g>
  );
};

const CHOICES: ChipState[] = [];
void CHOICES;
export const chips2 = (scene: Scene, st: (i: number) => Partial<ChipState>, start: (i: number) => number): ChipState[] => {
  const labels: React.ReactNode[] = ['3', <Tex key="b" tex="\dfrac{13}{4}" size={50} />, '4', '6', '12'];
  return labels.map((label, i) => ({ label, start: start(i), ...st(i) }));
};

const QText: React.FC<{ o?: number; start: number }> = ({ o = 1, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * o;
  return (
    <div style={{ position: 'absolute', left: 140, top: 468, opacity: p, display: 'flex', alignItems: 'flex-start', gap: 26 }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, marginTop: 4, whiteSpace: 'nowrap' }}>H T</div>
      <div style={{ width: 960, fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>expected number of H followed right away by T?</div>
    </div>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = cw(scene, 0, 'A fair coin');
  return (
    <>
      <Stage>
        {Array.from({ length: 13 }, (_, k) => {
          const p = ease(f, t0 + k * 5, 14);
          return <Coin key={k} i={k + 1} face="?" dy={-260 * (1 - p)} o={Math.min(1, p * 3)} />;
        })}
        {Array.from({ length: 13 }, (_, k) => (
          <Lbl key={k} p={[CX(k + 1), 405]} text={String(k + 1)} size={40} color={C.muted} o={ease(f, t0 + k * 5 + 12, 8)} />
        ))}
      </Stage>
      <QText start={at(scene, 1, 0.1)} />
      <Chips x={140} y={665} items={chips2(scene, () => ({}), (i) => cw(scene, 2, 'Choices') + 8 + i * 12)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      {Array.from({ length: 13 }, (_, k) => <Coin key={k} i={k + 1} face="?" />)}
      {Array.from({ length: 13 }, (_, k) => <Lbl key={k} p={[CX(k + 1), 405]} text={String(k + 1)} size={40} color={C.muted} />)}
    </Stage>
    <QText start={0} />
    <Chips x={140} y={665} items={chips2(scene, () => ({}), () => 0)} />
    <Countdown scene={scene} seconds={5} x={1590} y={685} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8);
  const tSpot = at(scene, 0, 0.55);
  const tBr = cw(scene, 1, 'flips one and two');
  const brAt = (k: number) => tBr + (k - 1) * 7;
  const tTag = cw(scene, 2, 'one over four');
  const tHT = cw(scene, 2, 'Each pair is head');
  const tPair = cw(scene, 1, 'twelve neighbor pairs');
  const tL5 = at(scene, 4, 0);
  const tL6 = at(scene, 5, 0);
  const lit1 = pulse(f, tL5 + 6, tL6);
  const red2 = pulse(f, cw(scene, 4, 'so they affect'), tL6);
  const spots = F(f, tSpot, 10);
  const r3: Tok[] = [{ tex: `${tP('\\tfrac12')}\\times${tP('\\tfrac12')} = ${tP('\\tfrac14')}`, show: g(cw(scene, 2, 'chance one over two')) }];
  const r4: Tok[] = [
    { tex: `${tP('\\tfrac14')}+${tP('\\tfrac14')}+\\cdots`, show: g(cw(scene, 3, 'Add the chances')) },
    { tex: `= 12\\times${tP('\\tfrac14')}`, show: g(cw(scene, 3, 'twelve times')) },
    { tex: `= ${tE('3')}`, show: g(cw(scene, 3, 'three!')) },
  ];
  const hit = cw(scene, 3, 'three!');
  const f3: Tok[] = [
    { tex: `${tE('E')}[\\text{count}]`, show: g(cw(scene, 4, 'Linearity')) },
    { tex: '=', show: g(cw(scene, 4, 'Linearity')) },
    { tex: tP('p_1+p_2+\\cdots+p_n'), show: g(cw(scene, 4, 'Linearity')) },
  ];
  const glow = pulse(f, cw(scene, 4, "doesn't care"), cw(scene, 4, "doesn't care") + 60);
  const t8 = cw(scene, 7, 'Only three kinds');
  const tTH = cw(scene, 7, 'Tail-head');
  const swap = g(tTH + 20);
  const items: ChipState[] = chips2(
    scene,
    (i) => ({
      right: i === 0 ? hit : undefined,
      dim: [undefined, cw(scene, 5, 'thirteen over four'), t8, cw(scene, 6, "you'd get six") - 20, cw(scene, 6, 'twelve', true) - 12][i] as number | undefined,
    }),
    () => 0,
  );
  const tags = {
    1: { text: '✗ 13 × ¼', start: cw(scene, 5, 'thirteen over four'), dy: 56, color: C.red },
    3: { text: '✗ 12 × ½', start: cw(scene, 6, "you'd get six"), dy: 0, color: C.red },
    4: { text: '✗ 12 × 1', start: cw(scene, 6, 'twelve', true) - 4, dy: 0, color: C.red },
    2: { text: '✗ 12 ÷ 3', start: t8, dy: 0, color: C.red },
  };
  const ghost = g(cw(scene, 5, 'thirteen spots'));
  const xmark = g(cw(scene, 5, 'only twelve'));
  const box = (k: number) => (k === 1 ? g(tSpot) : g(brAt(k)));
  return (
    <>
      <Stage>
        {Array.from({ length: 13 }, (_, k) => {
          const face = k === 0 && f >= tHT ? 'H' : k === 1 && f >= tHT + 20 ? 'T' : '?';
          return <Coin key={k} i={k + 1} face={face} ring={k < 2 && lit1 > 0.5 ? C.primary : undefined} />;
        })}
        {Array.from({ length: 13 }, (_, k) => <Lbl key={k} p={[CX(k + 1), 405]} text={String(k + 1)} size={40} color={C.muted} />)}
        {/* the spot between coins 1 and 2 */}
        {spots > 0 && f < brAt(1) - 2 && (
          <rect x={CX(1) + 60 - 11} y={CY - 26} width={22} height={52} rx={6} fill="rgba(60,131,246,0.12)" stroke={C.blue} strokeWidth={4} opacity={spots} />
        )}
        {Array.from({ length: 12 }, (_, i) => {
          const k = i + 1;
          const hot = k === 1 ? lit1 : k === 2 ? red2 : 0;
          const base = g(brAt(k));
          return (
            <Bracket key={k} k={k} o={base} color={k === 2 && red2 > 0 ? C.red : k === 1 && lit1 > 0 ? C.primary : C.violet} w={7 + 4 * hot} tag={g(tTag + (k - 1) * 2)} boxO={1} />
          );
        })}
        {/* L6: the 13th bracket has no 14th coin */}
        <Coin i={14} face="" ghost o={ghost * (1 - g(at(scene, 6, 0)))} />
        <Bracket k={13} o={ghost * (1 - g(at(scene, 6, 0)))} color={C.red} xEnd={1790} />
        <g opacity={xmark * (1 - g(at(scene, 6, 0)))} stroke={C.red} strokeWidth={12} strokeLinecap="round">
          <line x1={1712} y1={550} x2={1768} y2={606} />
          <line x1={1768} y1={550} x2={1712} y2={606} />
        </g>
        {/* zoom labels */}
        <Lbl p={[CX(1), 258]} text="1/2" size={48} color={C.violet} o={g(tHT)} />
        <Lbl p={[CX(2), 258]} text="1/2" size={48} color={C.violet} o={g(tHT + 20)} />
      </Stage>
      <div style={{ position: 'absolute', left: 140, top: 560, opacity: g(tPair) * (1 - g(cw(scene, 2, 'Each pair'))) }}>
        <Tex tex={`${tT('13 - 1 = 12')}\\text{ pairs}`} size={64} />
      </div>
      <TokRow x={300} y={520} toks={r3} size={80} pad={4} gap={6} out={at(scene, 3, 0)} />
      <TokRow x={300} y={520} toks={r4} size={76} pad={4} gap={6} out={tL5} />
      <Say x={200} y={528} w={1000} start={tL5 + 4} out={tL6} size={46} weight={800} color={C.primary}>pair 1–2 is H T: it counts</Say>
      <Say x={200} y={582} w={1100} start={cw(scene, 4, 'so they affect')} out={tL6} size={46} weight={800} color={C.red}>pair 2–3 starts with T: it can't be H T</Say>
      <TokRow x={1060} y={528} toks={f3} size={48} pad={3} gap={4} out={tL6} />
      {/* L8 mini table */}
      <div style={{ opacity: g(t8), position: 'absolute', left: 0, top: 0, width: 1920, whiteSpace: 'nowrap' }}>
        {['HH', 'HT', 'TT'].map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: 300 + i * 160, top: 522, width: 130, height: 56, borderRadius: 14, background: '#fff', border: `4px solid ${SLATE_C}`, fontSize: 44, fontWeight: 900, textAlign: 'center', lineHeight: '48px' }}>{t}</div>
        ))}
        <div style={{ position: 'absolute', left: 780 + 300 * (1 - swap), top: 522, width: 130, height: 56, borderRadius: 14, background: '#fff', border: `6px solid ${C.green}`, fontSize: 44, fontWeight: 900, textAlign: 'center', lineHeight: '44px', opacity: swap }}>TH</div>
        <div style={{ position: 'absolute', left: 300, top: 585, opacity: 1 - swap }}>
          <Tex tex={`${tR('12')} \\div ${tR('3')} = ${tR('4')}`} size={56} />
        </div>
        <div style={{ position: 'absolute', left: 300, top: 585, opacity: swap }}>
          <Tex tex={`12 \\div 4`} size={56} />
        </div>
      </div>
      <Chips x={140} y={665} items={items} tags={tags} />
      <Chime at={at(scene, 3, 0.96)} />
    </>
  );
};

void [tX, f1Toks];
