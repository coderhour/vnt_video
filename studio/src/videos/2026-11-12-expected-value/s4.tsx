import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime, Chips, F, Lbl, Say, SLATE_C, TICK, TokRow, cw, tE, tP, type ChipState, type Tok } from './parts';

export const RED = '#e2504c';
export const BLUE = '#2f6fe0';

const Marble: React.FC<{ x: number; y: number; kind: 'R' | 'B'; r?: number; o?: number; label?: string; star?: number; ring?: number; ringColor?: string }> = ({ x, y, kind, r = 34, o = 1, label, star = 0, ring = 0, ringColor = C.green }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring > 0 && <rect x={x - r - 10} y={y - r - 10} width={2 * r + 20} height={2 * r + 20} rx={r * 0.6} fill="none" stroke={ringColor} strokeWidth={6} />}
      <circle cx={x} cy={y} r={r} fill={kind === 'R' ? RED : BLUE} stroke={kind === 'R' ? '#a73834' : '#1f4fa8'} strokeWidth={r * 0.1} />
      <circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.22} fill="#fff" opacity={0.9} />
      {label && <text x={x + r * 0.08} y={y + r * 0.1} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.05} fontWeight={900} fill="#fff">{label}</text>}
      {star > 0 && (
        <text x={x} y={y - r - 30} textAnchor="middle" dominantBaseline="central" fontSize={72} fill="#f5b50a" opacity={star}>★</text>
      )}
    </g>
  );

const SX = (k: number) => 760 + 160 * (k - 1); // slot k = 1..7
const SY = 340;
const TYPES: ('R' | 'B')[] = ['R', 'B', 'R', 'R', 'B', 'R', 'R']; // example order, slot 1..7
// bag homes (marble per home), types and which slot each hops to
const HOME: [number, number][] = [[225, 395], [188, 455], [262, 455], [150, 515], [225, 515], [300, 515], [375, 515]];
const HTYPE: ('R' | 'B')[] = ['R', 'B', 'R', 'R', 'R', 'B', 'R'];
const HSLOT = [1, 2, 3, 4, 6, 5, 7];

const Bag: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <path d="M 205 270 L 305 270 Q 292 310 350 355 Q 435 420 430 505 Q 420 585 255 590 Q 90 585 82 505 Q 78 420 160 355 Q 218 310 205 270 Z" fill="#fff7ec" stroke={SLATE_C} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 196 300 Q 255 322 314 300" fill="none" stroke={SLATE_C} strokeWidth={6} strokeLinecap="round" />
  </g>
);

const Slots: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 7 }, (_, k) => (
      <circle key={k} cx={SX(k + 1)} cy={SY} r={42} fill="none" stroke="#b8c0cc" strokeWidth={4} strokeDasharray="10 9" />
    ))}
  </g>
);

export const chips3 = (st: (i: number) => Partial<ChipState>, start: (i: number) => number): ChipState[] =>
  ['\\dfrac56', '\\dfrac54', '\\dfrac53', '\\dfrac52', '\\dfrac{10}{3}'].map((t, i) => ({ label: <Tex tex={t} size={50} />, start: start(i), ...st(i) }));

const Q3: React.FC<{ start: number }> = ({ start }) => (
  <Say x={520} y={545} w={900} start={start} size={44} weight={800}>What's the expected number of reds drawn between the two blues?</Say>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = cw(scene, 1, 'drawn one by one');
  const HOPD = 24;
  const hop = (slot: number) => ease(f, t0 + (slot - 1) * 14, HOPD);
  const br = ease(f, cw(scene, 1, 'between the two blues'), 12);
  return (
    <>
      <Stage>
        <Bag o={ease(f, 2, 12)} />
        <Slots o={ease(f, t0 - 6, 10)} />
        {HOME.map((h, i) => {
          const p = hop(HSLOT[i]);
          const x = h[0] + (SX(HSLOT[i]) - h[0]) * p;
          const y = h[1] + (SY - h[1]) * p - 120 * Math.sin(Math.PI * p);
          return <Marble key={i} x={x} y={y} kind={HTYPE[i]} o={ease(f, 4 + i * 3, 8)} />;
        })}
        <g opacity={br}>
          <path d={`M ${SX(3) - 34} 410 L ${SX(3) - 34} 428 L ${SX(4) + 34} 428 L ${SX(4) + 34} 410`} fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Lbl p={[(SX(3) + SX(4)) / 2, 490]} text="?" size={84} color={C.primary} o={br} />
      </Stage>
      <Q3 start={cw(scene, 1, "What's the expected")} />
      <Chips x={140} y={700} items={chips3(() => ({}), (i) => cw(scene, 2, 'Choices') + 6 + i * 12)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Slots />
      {TYPES.map((t, k) => <Marble key={k} x={SX(k + 1)} y={SY} kind={t} />)}
      <path d={`M ${SX(3) - 34} 410 L ${SX(3) - 34} 428 L ${SX(4) + 34} 428 L ${SX(4) + 34} 410`} fill="none" stroke={C.primary} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[(SX(3) + SX(4)) / 2, 490]} text="?" size={84} color={C.primary} />
      <Bag />
    </Stage>
    <Q3 start={0} />
    <Chips x={140} y={700} items={chips3(() => ({}), () => 0)} />
    <Countdown scene={scene} seconds={5} x={1590} y={685} tick={TICK} />
  </>
);

// ----- solve -----
const REDS = [1, 3, 4, 6, 7];
const MX = (c: number) => 840 + c * 290; // mini-row left
const MY = (r: number) => 540 + r * 100;
const ORD: string[][] = [
  ['R', 'B1', 'B2'],
  ['R', 'B2', 'B1'],
  ['B1', 'R', 'B2'],
  ['B2', 'R', 'B1'],
  ['B1', 'B2', 'R'],
  ['B2', 'B1', 'R'],
];

const MiniRow: React.FC<{ x: number; y: number; ord: string[]; o: number; outline?: number; dashed?: boolean; outlineColor?: string }> = ({ x, y, ord, o, outline = 0, dashed, outlineColor = C.green }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - 14} y={y - 40} width={3 * 66 + 22 - 10} height={80} rx={22} fill="#fff" stroke={outline > 0 || dashed ? outlineColor : C.line} strokeWidth={outline > 0 ? 3 + 5 * outline : 3} strokeDasharray={dashed ? '10 8' : undefined} />
      {ord.map((m, i) => (
        <Marble key={i} x={x + 28 + i * 66} y={y} r={28} kind={m === 'R' ? 'R' : 'B'} label={m === 'R' ? undefined : m.slice(1)} star={0} />
      ))}
      {ord.map((m, i) => m === 'R' && <text key={`s${i}`} x={x + 28 + i * 66} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={34} fill="#f5b50a">★</text>)}
    </g>
  );

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8);
  const tBox = cw(scene, 0, 'give each red');
  const tStar = cw(scene, 1, 'Pick one red');
  const tFade = cw(scene, 1, 'Look only');
  const tBlue = cw(scene, 1, 'the two blues');
  const tOrd = cw(scene, 2, 'They have six orders');
  const tMid = cw(scene, 2, 'Two of them');
  const tL4 = at(scene, 3, 0);
  const tL5 = at(scene, 4, 0);
  const tL6 = at(scene, 5, 0);
  const tL7 = at(scene, 6, 0);
  const tL8 = at(scene, 7, 0);
  const tL9 = at(scene, 8, 0);
  const fadeReds = (slot: number) => (slot === 3 ? 1 : 1 - 0.8 * g(tFade) * (1 - g(tL5)));
  const boxO = (k: number) => g(tBox + k * 8) * (1 - g(tStar));
  const tags = REDS.map((_, k) => g(cw(scene, 4, 'add five chances') + k * 9));
  const fly = g(cw(scene, 4, 'The answer is') + 4);
  const hitC = cw(scene, 4, 'five over three!');
  const ring = ease(f, hitC, 22);
  const ringO = f >= hitC ? 1 - ring : 0;
  const midOut = 1 - g(tL5);
  const row1: Tok[] = [
    { tex: tP('\\dfrac26'), show: g(cw(scene, 3, 'two over six')) },
    { tex: `= ${tP('\\dfrac13')}`, show: g(cw(scene, 3, 'one over three')) },
  ];
  const row2: Tok[] = [
    { tex: `${tP('\\dfrac13')}+${tP('\\dfrac13')}+${tP('\\dfrac13')}+${tP('\\dfrac13')}+${tP('\\dfrac13')}`, show: g(cw(scene, 4, 'add five chances')) },
    { tex: `= 5\\times ${tP('\\dfrac13')}`, show: g(cw(scene, 4, 'five times')) },
    { tex: `= ${tE('\\dfrac53')}`, show: g(hitC) },
  ];
  const note: Tok[] = [{ tex: `${tE('E')}\\text{ is an average: }${tE('\\dfrac53')}\\text{ needn't be a possible count}`, show: g(at(scene, 5, 0.12)) }];
  const CC: [number, number] = [660, 750];
  const items = chips3(
    (i) => ({
      right: i === 2 ? hitC : undefined,
      dim: [cw(scene, 7, 'Five over six'), cw(scene, 8, 'Five over four'), undefined, cw(scene, 6, 'five over two'), cw(scene, 7, 'Ten over three')][i] as number | undefined,
    }),
    () => 0,
  );
  const tg = {
    0: { text: '✗ 5 × ⅙', start: cw(scene, 7, 'Five over six'), dy: 60, color: C.red },
    1: { text: '✗ 5 × ¼', start: cw(scene, 8, 'Five over four'), dy: 60, color: C.red },
    3: { text: '✗ 5 ÷ 2', start: cw(scene, 6, 'five over two'), dy: 60, color: C.red },
    4: { text: '✗ 5 − 5/3', start: cw(scene, 7, 'Ten over three'), dy: 60, color: C.red },
  };
  return (
    <>
      <Stage>
        <Slots />
        {TYPES.map((t, k) => (
          <Marble key={k} x={SX(k + 1)} y={SY} kind={t} o={t === 'R' ? fadeReds(k + 1) : 1} star={k === 2 ? g(tStar) * (1 - g(tL5)) : 0} label={t === 'B' && f >= tBlue ? (k === 1 ? '1' : '2') : undefined} />
        ))}
        {/* score boxes under the reds (L1) */}
        {REDS.map((s, k) => {
          const mid = s === 3 || s === 4;
          return (
            <g key={s} opacity={boxO(k)}>
              <rect x={SX(s) - 30} y={400} width={60} height={60} rx={10} fill="#fff" stroke={SLATE_C} strokeWidth={4} />
              <text x={SX(s)} y={432} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={SLATE_C}>{mid ? 1 : 0}</text>
            </g>
          );
        })}
        {/* violet 1/3 tags (L5), then fly into chip C */}
        {REDS.map((s, k) => {
          const x = SX(s) + (CC[0] - SX(s)) * fly;
          const y = 425 + (CC[1] - 425) * fly;
          return <Lbl key={s} p={[x, y]} text="1/3" size={48} color={C.violet} o={tags[k] * (1 - 0.0 * fly) * (1 - ease(f, hitC - 4, 6))} />;
        })}
        {/* six orders */}
        {ORD.map((o, i) => (
          <MiniRow key={i} x={MX(i % 3)} y={MY(Math.floor(i / 3))} ord={o} o={g(tOrd + i * 12) * midOut} outline={(i === 2 || i === 3) ? g(tMid) : 0} />
        ))}
        {/* L7: first | middle | last */}
        <g opacity={g(tL7) * (1 - g(tL8))}>
          {[0, 1, 2].map((i) => <circle key={i} cx={210 + i * 130} cy={500} r={38} fill="none" stroke="#b8c0cc" strokeWidth={4} strokeDasharray="10 9" />)}
          {['first', 'middle', 'last'].map((t, i) => <text key={t} x={210 + i * 130} y={575} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>{t}</text>)}
        </g>
        {/* L8: only one B R B row counted; the swapped one dashed */}
        <MiniRow x={140} y={440} ord={['B1', 'R', 'B2']} o={g(tL8) * (1 - g(tL9))} outline={1} />
        <MiniRow x={140} y={530} ord={['B2', 'R', 'B1']} o={g(tL8 + 30) * (1 - g(tL9))} dashed outlineColor={C.red} />
      </Stage>
      <TokRow x={150} y={470} toks={row1} size={84} pad={4} gap={8} out={tL5} />
      <TokRow x={150} y={458} toks={row2} size={50} pad={3} gap={4} out={tL6} />
      <TokRow x={150} y={480} toks={note} size={46} pad={3} gap={4} out={tL7} />
      <Say x={150} y={580} w={900} start={cw(scene, 7, 'Five over six')} out={tL9} size={40} weight={800} color={C.red}>solid row counted; the swapped row forgotten</Say>
      <Say x={150} y={470} w={1100} start={tL9} size={48} weight={800} color={C.red}>5 × ¼ needs a 1-in-4 chance</Say>
      <Say x={150} y={560} w={1100} start={cw(scene, 8, 'With three marbles')} size={48} weight={800} color={C.green}>
        3 marbles: <span style={{ color: C.violet }}>1 in 3</span> ✓
      </Say>
      {ringO > 0 && (
        <div style={{ position: 'absolute', left: CC[0] - 120 - 70 * ring, top: CC[1] - 70 - 70 * ring, width: 240 + 140 * ring, height: 140 + 140 * ring, borderRadius: 40, border: `8px solid ${C.green}`, opacity: ringO }} />
      )}
      <div style={{ opacity: g(cw(scene, 4, 'The answer is') - 6) }}>
        <Chips x={140} y={665} items={items} tags={tg} />
      </div>
      <Chime at={at(scene, 4, 0.96)} />
    </>
  );
};
