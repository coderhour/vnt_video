import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Badge, Bag, Card, Choices5, Chip, Fly, L, Lbl, Marble, MiniHand, Mk, PURPLE, Svg, TexRow, Tray, bagAbs, lerp, tG, win } from './parts';

// ============================================================ sol2
const BX = 400, BY = 420, BS = 0.78;
const BADGE_X = [990, 1300, 1610];
const COLS = ['R', 'W', 'B'];
const BAGCOL = 'RWBBRWWBRBWR';
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const redFade = ease(f, a(3, 0.05), 14);
  // hands for L1
  const second = f >= a(1, 0.55);
  const hand = second ? 'WWBB' : 'RRWB';
  const vals = (h: string): number[] => COLS.map((c) => (h.includes(c) ? 1 : 0));
  const trayOn = f >= a(0, 0) && f < a(3, 0);
  const handOn = f >= a(1, 0.03) && f < a(3, 0);
  const nCols = vals(hand).reduce((s, v) => s + v, 0);
  // L6: four non-reds leave the bag one by one
  const leave = [1, 5, 2, 3]; // W W B B
  const lt = (k: number) => a(6, 0.3 + k * 0.16);
  const gone = f >= a(7, 0) ? [] : leave.filter((_, k) => f >= lt(k));
  const landed = leave.filter((_, k) => f >= lt(k) + 16).length;
  const count = f < a(6, 0) ? 12 : 12 - landed;
  const slotR = (k: number): [number, number] => [765 + k * 185, 540];
  // L8: tags
  const tagOn = f >= a(8, 0) && f < a(10, 0);
  const badgeOn = (f >= a(0, 0.1) && f < a(3, 0)) || tagOn;
  const bvals = tagOn ? [1, 1, 1] : handOn ? vals(hand) : [null, null, null];
  const bagOpFor = (i: number) => {
    const isRed = BAGCOL[i] === 'R';
    const inHand = handOn && (second ? [1, 5, 2, 3] : [0, 4, 1, 2]).includes(i);
    const g = gone.includes(i) || inHand ? { hide: true } : {};
    return { op: isRed ? 1 - 0.78 * redFade : 1, ...g };
  };
  return (
    <>
      <Svg>
        <Bag cx={BX} cy={BY} sc={BS} st={bagOpFor} />
        {trayOn && <Tray hand={handOn ? hand : '    '} t={handOn ? [0, 0, 0, 0].map(() => (second ? a(1, 0.55) : a(1, 0.05))) : undefined} op={ease(f, a(0, 0.2), 10)} />}
        {badgeOn && BADGE_X.map((x, k) => <Badge key={k} x={x} y={440} c={COLS[k]} val={bvals[k] as number | null} op={ease(f, a(0, 0.15 + k * 0.1), 8) * (1 - (f >= a(10, 0) ? ease(f, a(10, 0), 8) : 0))} />)}
        {/* L6: marbles leave one by one */}
        {leave.map((bi, k) => <Fly key={k} from={bagAbs(bi, BX, BY, BS)} to={slotR(k)} t0={lt(k)} c={BAGCOL[bi]} r0={24} r1={34} />)}
        {range(4).map((k) => f >= lt(k) + 16 && f < a(7, 0) && <Marble2 key={k} x={slotR(k)[0]} y={slotR(k)[1]} c={BAGCOL[leave[k]]} />)}
        {/* L10: a hand of four non-reds */}
        <MiniHand x={720} y={290} hand="WBBW" r={34} sp={82} op={win(f, a(10, 0.1), a(11, 0))} />
      </Svg>
      {/* L0-L1 tray labels */}
      <Lbl x={1300} y={500} w={700} align="center" size={64} color={PURPLE} start={a(1, 0.2)} end={a(1, 0.52)}>{`${nCols} colors`}</Lbl>
      <Lbl x={1300} y={500} w={700} align="center" size={64} color={PURPLE} start={a(1, 0.65)} end={a(3, 0)}>{`${nCols} colors`}</Lbl>
      <TexRow x={700} y={120} tex={'E = P(\\text{red}) + P(\\text{white}) + P(\\text{blue})'} size={54} start={a(2, 0.1)} />
      <Lbl x={BX} y={620} w={500} align="center" size={50} color={PURPLE} start={a(3, 0.3)} end={a(6, 0)}>8 non-reds</Lbl>
      <Lbl x={BX} y={620} w={500} align="center" size={50} color={C.muted} start={a(6, 0)} end={a(7, 0)}>{`${count} marbles`}</Lbl>
      <TexRow x={720} y={230} tex={'P(\\text{no red}) = \\dfrac{\\binom{8}{4}}{\\binom{12}{4}} = \\dfrac{70}{495}'} size={58} start={a(4, 0.2)} end={a(6, 0)} />
      <TexRow x={720} y={420} tex={'P(\\text{no red}) = \\dfrac{14}{99}'} size={68} start={a(5, 0.1)} end={a(6, 0)} />
      {['\\dfrac{8}{12}', '\\times \\dfrac{7}{11}', '\\times \\dfrac{6}{10}', '\\times \\dfrac{5}{9}'].map((t, k) => (
        <TexRow key={k} x={720 + k * 185} y={290} tex={t} size={60} start={lt(k) + 8} end={a(7, 0)} />
      ))}
      <TexRow x={1465} y={290} tex={'= \\dfrac{14}{99}'} size={60} start={a(6, 0.9)} end={a(7, 0)} />
      <TexRow x={720} y={200} tex={'P(\\text{red shows}) = 1 - \\dfrac{14}{99} = \\dfrac{85}{99}'} size={56} start={a(7, 0.15)} end={a(10, 0)} />
      {[0, 1, 2].map((k) => k > 0 && <Lbl key={k} x={BADGE_X[k]} y={505} w={260} align="center" size={50} color={C.green} start={a(8, 0.3 + k * 0.2)} end={a(10, 0)}>85/99</Lbl>)}
      <Lbl x={BADGE_X[0]} y={505} w={260} align="center" size={50} color={C.green} start={a(8, 0.3)} end={a(10, 0)}>85/99</Lbl>
      <TexRow x={720} y={572} tex={`3 \\times \\dfrac{85}{99} = ${tG('\\dfrac{85}{33}')}`} size={58} start={a(9, 0.15)} end={a(10, 0)} />
      <Lbl x={720} y={400} size={46} color={C.ink} start={a(10, 0.1)} end={a(11, 0)}>no red: the hand is 4 of the 8 whites and blues</Lbl>
      <TexRow x={720} y={460} tex={'P(\\text{white shows}) = \\dfrac{69}{70}'} size={50} color={C.muted} start={a(10, 0.5)} end={a(11, 0)} />
      <Chip x={720} y={380} start={a(11, 0.1)} end={a(12, 0)} color={PURPLE} solid size={50}>adding chances works even when linked</Chip>
      <Chip x={720} y={380} start={a(12, 0.1)} color={PURPLE} solid size={50}>expected count → one item at a time</Chip>
      <Choices5 x={110} y={740} start={() => a(9, 0)} size={48} gap={16} flat green={2} greenT={a(9, 0.6)} />
    </>
  );
};
const Marble2: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => <Marble cx={x} cy={y} r={34} c={c} />;

// ============================================================ traps
const Trap: React.FC<{ y: number; letter: string; tex: string; note: string; start: number }> = ({ y, letter, tex, note, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1090, height: 150, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)', border: `5px solid ${C.red}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px' }}>
      <div style={{ width: 70, height: 70, borderRadius: 14, background: C.red, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={tex} size={46} />
      <div style={{ fontSize: 32, fontWeight: 800, color: C.red, lineHeight: 1.15, flex: 1 }}>{note}</div>
    </div>
  );
};
const RX = 1290;
const LAD = [
  { k: 'A', txt: '16/81', v: 16 / 81, c: C.red },
  { k: 'true', txt: '14/99', v: 14 / 99, c: C.green },
  { k: 'D', txt: '1/9', v: 1 / 9, c: C.red },
  { k: 'E', txt: '1/12', v: 1 / 12, c: C.red },
];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const ladT = [a(2, 0.2), a(2, 0.55), a(6, 0.45), a(7, 0.35)];
  const nl = (x: number) => RX + 10 + ((x - 1) / 2) * 520;
  void 0;
  return (
    <>
      <Trap y={100} letter="A" tex={'\\dfrac{65}{27} = 3\\,(1-(2/3)^{4})'} note="if each marble is put back" start={a(0, 0.08)} />
      <Trap y={270} letter="B" tex={'\\dfrac{5}{2}'} note="halfway between 2 and 3" start={a(3, 0.08)} />
      <Trap y={440} letter="D" tex={'\\dfrac{8}{3} = 3\\left(1-\\dfrac{1}{9}\\right)'} note="a color missing 1 time in 9" start={a(6, 0.08)} />
      <Trap y={610} letter="E" tex={'\\dfrac{11}{4} = 3\\left(1-\\dfrac{1}{12}\\right)'} note="a color missing 1 time in 12" start={a(7, 0.08)} />
      {/* A: put-back picture */}
      <Svg>
        <Bag cx={1460} cy={290} sc={0.4} op={win(f, a(0, 0.3), a(3, 0))} />
        <g opacity={win(f, a(0, 0.45), a(3, 0))}>
          <Marble cx={1730} cy={265} r={30} c="R" />
          <path d="M1695 235 Q1625 140 1505 190" stroke={C.red} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M1527 160 L1499 190 L1535 208" stroke={C.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* B: number line */}
        <g opacity={win(f, a(3, 0.15), a(6, 0))}>
          <line x1={nl(1)} y1={280} x2={nl(3)} y2={280} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[1, 2, 3].map((v) => <line key={v} x1={nl(v)} y1={260} x2={nl(v)} y2={300} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />)}
          <path d={`M${nl(2.5)} 248 L${nl(2.5)} 274`} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
          <circle cx={nl(2.5)} cy={280} r={14} fill={C.red} />
        </g>
        {/* B: bars */}
        <g opacity={win(f, a(5, 0.2), a(6, 0))}>
          <rect x={RX} y={410} width={288 * 1.7} height={52} rx={12} fill={C.green} />
          <rect x={RX} y={472} width={204 * 1.7} height={52} rx={12} fill={PURPLE} />
        </g>
        {/* ladder */}
        {LAD.map((r, i) => {
          const o = ease(f, ladT[i], 10);
          return <g key={i} opacity={o}><rect x={RX + 150} y={598 + i * 60} width={r.v * 1500 * o} height={44} rx={10} fill={r.c} opacity={0.85} /></g>;
        })}
      </Svg>
      <Lbl x={RX} y={70} size={46} color={C.red} start={a(0, 0.55)} end={a(3, 0)} w={400}>if put back</Lbl>
      <TexRow x={RX} y={405} tex={'\\left(\\dfrac{2}{3}\\right)^{4} = \\dfrac{16}{81}'} size={56} start={a(1, 0.3)} end={a(2, 0)} />
      <TexRow x={RX} y={405} tex={'\\dfrac{14}{99} < \\dfrac{16}{81}'} size={56} start={a(2, 0.1)} end={a(3, 0)} />
      <Mk x={1700} y={235} ok={false} start={a(2, 0.1)} end={a(3, 0)} size={64} />
      {/* B */}
      <TexRow x={nl(2.5)} y={120} w={120} tex={'\\dfrac{5}{2}'} size={44} color={C.red} start={a(3, 0.3)} end={a(6, 0)} />
      {[1, 2, 3].map((v) => <Lbl key={v} x={nl(v)} y={312} w={120} align="center" size={52} start={a(3, 0.15 + v * 0.05)} end={a(6, 0)}>{String(v)}</Lbl>)}
      <Lbl x={nl(2)} y={362} w={500} align="center" size={44} color={C.muted} start={a(4, 0.2)} end={a(6, 0)}>equally likely?</Lbl>
      <Lbl x={RX + 10} y={417} size={38} color="#fff" w={480} start={a(5, 0.4)} end={a(6, 0)}>3 colors · 288 hands</Lbl>
      <Lbl x={RX + 10} y={479} size={38} color="#fff" w={340} start={a(5, 0.4)} end={a(6, 0)}>2 colors · 204</Lbl>
      {/* D/E/ladder */}
      <Lbl x={RX} y={545} size={38} color={C.muted} w={500} start={a(2, 0.2)}>chance a color goes missing</Lbl>
      {LAD.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: RX, top: 588 + i * 60, width: 140, display: 'flex', alignItems: 'center', gap: 10, opacity: ease(f, ladT[i], 10), fontSize: 44, fontWeight: 900, color: r.c }}>
          <span>{r.k}</span>
        </div>
      ))}
      {LAD.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: RX + 150 + r.v * 1500 + 14, top: 590 + i * 60, opacity: ease(f, ladT[i] + 8, 10), fontSize: 40, fontWeight: 800, color: r.c, whiteSpace: 'nowrap' }}>{r.txt}</div>
      ))}
      <Mk x={1125} y={461} ok={false} start={a(8, 0.35)} size={64} />
      <Mk x={1125} y={631} ok={false} start={a(8, 0.5)} size={64} />
      <Lbl x={RX} y={150} size={52} color={C.red} start={a(8, 0.5)} w={500}>D and E: too big</Lbl>
      <TexRow x={RX} y={220} tex={'\\dfrac{1}{12} < \\dfrac{1}{9} < \\dfrac{14}{99}'} size={56} start={a(8, 0.2)} />
    </>
  );
};
void [Card, Choices5, pop, lerp];
