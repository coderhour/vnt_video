import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Check } from '../../lib/ui';
import { COIN7, Card, Chip, Coin, GAP, GAPTXT, Hl, L, Lbl, Mk, OK, PURPLE, RED, Svg, TICK, TexRow, VariantCard, payable, Reveal, win, NEVER } from './parts';
import { Answer } from '../../lib/ui';
import { CHIME } from './parts';
import { CoinPair } from './scenes1';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// ============================================================ sol1-general
const SLOT_X = (i: number) => 100 + i * 252;
const PI = [0, 3, 6, 2, 5, 1, 4];
const TILES = ['0', 'b', '2b', '3b', '4b', '5b', '6b'];
const TW = 100;
export const Sol1General: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowY = 300, slotY = 540, tileY = 625;
  const lit = ease(f, L(scene, 4, 0.85), 12);
  return (
    <>
      <Coin x={190} y={190} r={70} color={COIN7} label="7¢" start={4} />
      <Coin x={400} y={190} r={70} color={PURPLE} label="10¢" start={4} end={L(scene, 0, 0.4)} />
      <Coin x={400} y={190} r={70} color={PURPLE} label="b¢" start={L(scene, 0, 0.5)} />
      <Lbl x={520} y={160} start={L(scene, 0, 0.6)} end={L(scene, 3, 0.0)} size={44} color={C.muted} w={600}>b is not a multiple of 7</Lbl>
      <Svg>
        {range(7).map((i) => (
          <g key={i}>
            <rect x={SLOT_X(i)} y={slotY} width={232} height={170} rx={20} fill="#fff" stroke={i === 4 && lit > 0 ? RED : '#c9cedb'} strokeWidth={i === 4 && lit > 0 ? 8 : 4} />
            <text x={SLOT_X(i) + 116} y={slotY + 42} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.muted}>{i}</text>
          </g>
        ))}
      </Svg>
      {range(7).map((i) => {
        const o = ease(f, L(scene, 1, 0.05 + i * 0.1), 10);
        const p = ease(f, L(scene, 4, 0.0), 1);
        void p;
        const isMove2 = i === 2 || i === 5;
        const x0 = SLOT_X(i) + 116 - TW / 2;
        const xA = isMove2 ? SLOT_X(3) + (i === 2 ? 8 : 124) : x0;
        const yA = isMove2 ? tileY : rowY;
        const e2 = isMove2 ? ease(f, L(scene, 2, 0.3), 18) : 0;
        const e4 = ease(f, L(scene, 4, 0.08 + (i === 6 ? 0.55 : i * 0.08)), 20);
        const xB = SLOT_X(PI[i]) + 116 - TW / 2;
        const x = (x0 + (xA - x0) * e2) * (1 - e4) + xB * e4;
        const y = (rowY + (yA - rowY) * e2) * (1 - e4) + tileY * e4;
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: TW, height: 76, borderRadius: 16, background: i === 6 ? PURPLE : '#fff', color: i === 6 ? '#fff' : PURPLE, border: `4px solid ${PURPLE}`, fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '68px', opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{TILES[i]}</div>
        );
      })}
      <Lbl x={SLOT_X(3) + 116} y={slotY - 70} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.4)} size={64} color={RED} w={200} align="center">?</Lbl>
      <Lbl x={100} y={760} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.1)} size={50} color={C.ink} w={1500}>difference = a multiple of 7 ?</Lbl>
      <TexRow x={100} y={745} tex={'\\text{difference}=b\\times(1\\text{ to }6)'} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.1)} size={56} />
      <Chip x={720} y={110} start={L(scene, 3, 0.3)} color={RED} size={48}><Tex tex={'7\\nmid b'} size={48} color={RED} /></Chip>
      <Chip x={1040} y={110} start={L(scene, 3, 0.5)} color={RED} size={48}><Tex tex={'7\\nmid 1,\\dots,6'} size={48} color={RED} /></Chip>
      <Chip x={1520} y={110} start={L(scene, 3, 0.75)} color={PURPLE} size={48}>7 is prime</Chip>
      <Lbl x={100} y={760} start={L(scene, 4, 0.2)} end={L(scene, 5, 0.1)} size={54} color={PURPLE} w={1500}>seven amounts, seven different columns</Lbl>
      <TexRow x={960} y={745} tex={'\\text{last gap}=6b-7'} start={L(scene, 5, 0.25)} size={64} w={900} box={RED} />
    </>
  );
};

// ============================================================ sol1-table
const ROWS = [
  { b: 17, a: 102, g: 95, v: 'too small', ok: false },
  { b: 18, a: 108, g: 101, v: '✓ in range', ok: true },
  { b: 19, a: 114, g: 107, v: '✓ in range', ok: true },
  { b: 20, a: 120, g: 113, v: 'too big', ok: false },
];
const RY = (i: number) => 330 + i * 105;
export const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TexRow x={960} y={125} tex={'100\\le 6b-7\\le 110'} start={L(scene, 0, 0.25)} size={64} w={760} box={OK} />
      <Lbl x={300} y={230} start={L(scene, 0, 0.4)} size={52} color={C.muted} w={240} align="center">b</Lbl>
      <Lbl x={640} y={230} start={L(scene, 0, 0.5)} size={52} color={C.muted} w={240} align="center">6b</Lbl>
      <Lbl x={1020} y={230} start={L(scene, 0, 0.6)} size={52} color={C.muted} w={300} align="center">6b − 7</Lbl>
      {ROWS.map((r, i) => {
        const s = L(scene, i + 1, 0.12);
        const col = r.ok ? OK : RED;
        const o = win(f, s);
        return (
          <div key={i}>
            {o > 0 && <div style={{ position: 'absolute', left: 120, top: RY(i) - 6, width: 1680, height: 92, borderRadius: 22, background: r.ok ? 'rgba(33,196,93,0.14)' : '#fff', border: `4px solid ${r.ok ? OK : '#e0e3ec'}`, opacity: o }} />}
            <Lbl x={300} y={RY(i)} start={s} size={60} w={240} align="center">{r.b}</Lbl>
            <Lbl x={640} y={RY(i)} start={s + 8} size={60} w={240} align="center">{r.a}</Lbl>
            <Lbl x={1020} y={RY(i)} start={s + 16} size={60} w={300} align="center" color={col}>{r.g}</Lbl>
            <Lbl x={1500} y={RY(i)} start={s + 26} size={56} w={420} align="center" color={col}>{r.v}</Lbl>
          </div>
        );
      })}
      <Svg>
        {[0, 1, 2].map((i) => {
          const o = ease(f, L(scene, 5, 0.1 + i * 0.12), 12);
          if (o <= 0) return null;
          const y1 = RY(i) + 78, y2 = RY(i + 1) - 2;
          return (
            <g key={i} opacity={o}>
              <line x1={1160} y1={y1} x2={1160} y2={y2 - 4} stroke={PURPLE} strokeWidth={6} strokeLinecap="round" />
              <path d={`M1149 ${y2 - 12} L1160 ${y2 + 2} L1171 ${y2 - 12} Z`} fill={PURPLE} />
            </g>
          );
        })}
      </Svg>
      {[0, 1, 2].map((i) => <Lbl key={i} x={1180} y={RY(i) + 18} start={L(scene, 5, 0.1 + i * 0.12)} size={46} color={PURPLE} w={120}>+6</Lbl>)}
      <Lbl x={120} y={770} start={L(scene, 5, 0.5)} size={50} color={RED} w={800}>b ≤ 17: too small</Lbl>
      <Lbl x={820} y={770} start={L(scene, 5, 0.65)} size={50} color={RED} w={800}>b ≥ 20: too big</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => (
  <>
    <Mk x={140} y={190} ok start={L(scene, 0, 0.1)} size={64} />
    <Lbl x={230} y={190} start={L(scene, 0, 0.1)} size={58} w={1100}>18 is not a multiple of 7</Lbl>
    <Mk x={140} y={300} ok start={L(scene, 0, 0.22)} size={64} />
    <Lbl x={230} y={300} start={L(scene, 0, 0.22)} size={58} w={1100}>19 is not a multiple of 7</Lbl>
    <TexRow x={140} y={470} tex={'18+19='} start={L(scene, 0, 0.45)} size={120} />
    <TexRow x={140} y={470} tex={'\\phantom{18+19=}37'} start={L(scene, 0, 0.74)} size={120} />
    <Answer x={1450} y={560} value="D" start={L(scene, 0, 1)} chime={CHIME} />
  </>
);

// ============================================================ sol2
const MiniGrid: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = 1500, y0 = 270, s = 26;
  return (
    <>
      <Svg o={o}>
        {range(70).map((n) => {
          const r = Math.floor(n / 7), c = n % 7;
          const p = payable(n, 10);
          return <rect key={n} x={x0 + c * s} y={y0 + r * s} width={s - 3} height={s - 3} rx={5} fill={p ? 'rgba(33,196,93,0.55)' : GAP} stroke={n === 53 ? RED : 'none'} strokeWidth={n === 53 ? 4 : 0} />;
        })}
      </Svg>
      <Lbl x={x0} y={y0 + 10 * s + 8} start={start} end={end} size={48} color={C.muted} w={300}>a = 7</Lbl>
    </>
  );
};
export const Sol2: SceneComponent = ({ scene }) => {
  const strip = [102, 108, 114, 120];
  return (
    <>
      <Chip x={120} y={450} start={L(scene, 0, 0.3)} end={L(scene, 3, 0.0)} color={PURPLE} size={56}>a, b share no factor &gt; 1</Chip>
      <Coin x={260} y={340} r={64} color={COIN7} label="a" start={L(scene, 0, 0.1)} end={L(scene, 3, 0.0)} />
      <Coin x={440} y={340} r={64} color={PURPLE} label="b" start={L(scene, 0, 0.2)} end={L(scene, 3, 0.0)} />
      <TexRow x={120} y={130} tex={'\\text{largest gap}=ab-a-b'} start={L(scene, 1, 0.3)} end={L(scene, 6, 0.0)} size={72} />
      <Chip x={1150} y={140} start={L(scene, 2, 0.15)} end={L(scene, 6, 0.0)} color={COIN7} size={46}>Chicken McNugget theorem</Chip>
      <MiniGrid start={L(scene, 2, 0.4)} end={L(scene, 4, 0.0)} />
      <TexRow x={120} y={270} tex={'7b-7-b={\\color{#ef4343}6b-7}'} start={L(scene, 3, 0.3)} end={L(scene, 6, 0.0)} size={72} />
      <TexRow x={120} y={390} tex={'100\\le 6b-7\\le 110'} start={L(scene, 4, 0.1)} end={L(scene, 6, 0.0)} size={64} />
      <TexRow x={120} y={500} tex={'100{\\color{#7b61ff}+7}\\le 6b-7{\\color{#7b61ff}+7}\\le 110{\\color{#7b61ff}+7}'} start={L(scene, 4, 0.5)} end={L(scene, 6, 0.0)} size={64} />
      <TexRow x={120} y={620} tex={'107\\le 6b\\le 117'} start={L(scene, 5, 0.35)} end={L(scene, 7, 0.05)} size={72} box={PURPLE} />
      <Lbl x={960} y={150} start={L(scene, 6, 0.1)} end={L(scene, 8, 0.0)} size={46} color={C.muted} w={1200} align="center">multiples of 6 between 107 and 117</Lbl>
      <Svg>
        <StripBracket start={L(scene, 6, 0.4)} end={L(scene, 8, 0.0)} />
      </Svg>
      {strip.map((n, i) => (
        <Lbl key={n} x={380 + i * 320} y={265} start={L(scene, 6, 0.05 + i * 0.1)} end={L(scene, 8, 0.0)} size={64} w={260} align="center" color={i === 1 || i === 2 ? C.ink : GAPTXT}>{n}</Lbl>
      ))}
      <Lbl x={700} y={390} start={L(scene, 7, 0.4)} end={L(scene, 8, 0.0)} size={46} color={PURPLE} w={300} align="center">÷ 6 = 18</Lbl>
      <Lbl x={1020} y={390} start={L(scene, 7, 0.55)} end={L(scene, 8, 0.0)} size={46} color={PURPLE} w={300} align="center">÷ 6 = 19</Lbl>
      <TexRow x={120} y={500} tex={'b=18\\text{ or }19'} start={L(scene, 7, 0.3)} end={L(scene, 8, 0.0)} size={80} />
      <TexRow x={120} y={620} tex={'18+19=37'} start={L(scene, 7, 0.6)} end={L(scene, 8, 0.0)} size={80} />
      <Card x={150} y={330} w={800} size={60} color={OK} start={L(scene, 8, 0.1)}>formula: <span style={{ color: OK }}>fast</span></Card>
      <Card x={1000} y={330} w={800} size={60} color={PURPLE} start={L(scene, 8, 0.45)}>columns: <span style={{ color: PURPLE }}>rebuilds it</span></Card>
    </>
  );
};
const StripBracket: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <rect x={380 + 320 - 150} y={245} width={640 + 300} height={115} rx={22} fill="rgba(33,196,93,0.10)" stroke={OK} strokeWidth={7} strokeDasharray="14 10" opacity={o} />;
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = L(scene, 4, 0.02);
  const bx = (v: number) => 1150 + (v - 90) * (700 / 30);
  const barO = win(f, L(scene, 3, 0.15), gone);
  return (
    <>
      <Card x={100} y={130} w={380} size={56} start={L(scene, 0, 0.1)} end={gone}><span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>A</span>18</Card>
      <Card x={520} y={130} w={380} size={56} start={L(scene, 0, 0.2)} end={gone}><span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>B</span>19</Card>
      <Chip x={110} y={232} start={L(scene, 0, 0.35)} end={gone} color={RED} size={38}>only ONE size</Chip>
      <Chip x={530} y={232} start={L(scene, 0, 0.45)} end={gone} color={RED} size={38}>only ONE size</Chip>
      <Lbl x={940} y={155} start={L(scene, 0, 0.5)} end={gone} size={46} w={900}>The question wants the <Hl on={L(scene, 0, 0.7)}>SUM</Hl> of all b</Lbl>
      <Card x={100} y={340} w={1000} size={56} start={L(scene, 1, 0.1)} end={gone}><span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>C</span>36 = 17 + 19</Card>
      <TexRow x={100} y={450} tex={'b=17:\\ 6\\cdot 17-7=95<100'} start={L(scene, 1, 0.55)} end={gone} size={56} color={RED} />
      <Mk x={1030} y={458} ok={false} start={L(scene, 1, 0.8)} end={gone} size={56} />
      <Card x={100} y={580} w={1000} size={56} start={L(scene, 2, 0.1)} end={gone}><span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>E</span>55 = 17 + 18 + 20</Card>
      {barO > 0 && (
        <>
          <Svg o={barO}>
            <line x1={1150} y1={470} x2={1850} y2={470} stroke="#9aa1b2" strokeWidth={6} strokeLinecap="round" />
            <rect x={bx(100)} y={440} width={bx(110) - bx(100)} height={60} rx={12} fill="rgba(33,196,93,0.3)" stroke={OK} strokeWidth={5} />
            <circle cx={bx(95)} cy={470} r={14} fill={RED} />
            <circle cx={bx(113)} cy={470} r={14} fill={RED} />
          </Svg>
          <Lbl x={1500} y={380} start={L(scene, 3, 0.15)} end={gone} size={46} color={OK} w={400} align="center">100 to 110</Lbl>
          <Lbl x={1290} y={520} start={L(scene, 3, 0.3)} end={gone} size={46} color={RED} w={300} align="center">17 → 95 ✗</Lbl>
          <Lbl x={1690} y={520} start={L(scene, 3, 0.6)} end={gone} size={46} color={RED} w={340} align="center">20 → 113 ✗</Lbl>
        </>
      )}
      <Coin x={300} y={260} r={80} color={COIN7} label="7¢" start={L(scene, 4, 0.05)} />
      <Coin x={530} y={260} r={80} color={PURPLE} label="14¢" start={L(scene, 4, 0.1)} />
      <Svg>
        {range(21).map((n) => {
          const o = ease(f, L(scene, 4, 0.2 + n * 0.01), 10);
          if (o <= 0) return null;
          const p = n % 7 === 0;
          return (
            <g key={n} opacity={o}>
              <rect x={80 + n * 84 + 3} y={470} width={78} height={96} rx={12} fill={p ? 'rgba(33,196,93,0.25)' : GAP} stroke={p ? OK : '#cdd1dc'} strokeWidth={4} />
              <text x={80 + n * 84 + 42} y={534} textAnchor="middle" fontSize={44} fontWeight={800} fill={p ? '#13994a' : GAPTXT}>{n}</text>
            </g>
          );
        })}
      </Svg>
      <Chip x={120} y={620} start={L(scene, 4, 0.55)} color={RED} size={52}>only multiples of 7: no last gap</Chip>
      <Chip x={120} y={730} start={L(scene, 4, 0.75)} color={PURPLE} size={46}>7 and 14 share a factor</Chip>
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={80} y={130} w={1760} size={54} hl={[L(scene, 0, 0.45), L(scene, 1, 0.3), L(scene, 2, 0.2)]} />
    <CoinPair x={240} y={560} start={L(scene, 0, 0.3)} a="5¢" />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={80} y={110} w={1240} size={44} />
    <CoinPair x={240} y={560} start={-999} a="5¢" />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-solve
const TX = [80, 660, 1060, 1460], TW2 = [540, 360, 360, 360];
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles = [[68, 17], [72, 18], [76, 19], [80, 20]];
  const strike = ease(f, L(scene, 3, 0.72), 14);
  return (
    <>
      <TexRow x={120} y={130} tex={'5b-5-b=4b-5'} start={L(scene, 0, 0.3)} size={72} />
      <TexRow x={120} y={250} tex={'60\\le 4b-5\\le 75\\ \\Rightarrow\\ 65\\le 4b\\le 80'} start={L(scene, 1, 0.2)} size={64} />
      {tiles.map(([b, g], i) => (
        <Card key={b} x={TX[i]} y={390} w={TW2[i]} size={50} start={L(scene, 2, 0.35 + i * 0.15)} color={i === 3 && strike > 0.5 ? RED : undefined}>
          {i === 0 ? '4b = ' : ''}{b} → {i === 0 ? 'b = ' : ''}{g}
        </Card>
      ))}
      {strike > 0 && <Svg><line x1={TX[3] + 10} y1={440} x2={TX[3] + TW2[3] - 10} y2={440} stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - strike)} /></Svg>}
      <Lbl x={120} y={510} start={L(scene, 3, 0.8)} size={50} color={RED} w={1400}>20 = 4 × 5, a multiple of 5: drop it</Lbl>
      <TexRow x={960} y={665} w={840} tex={'17+18+19='} start={L(scene, 4, 0.1)} end={L(scene, 4, 0.86)} size={80} />
      <Reveal x={540} y={650} w={840} tex={'17+18+19=54'} start={L(scene, 4, 0.86)} chimeAt={L(scene, 4, 1)} size={80} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={960} y={230} tex={'\\text{last gap}=6b-7'} start={L(scene, 0, 0.3)} size={100} w={1200} box={RED} />
    <Check x={560} y={470} start={L(scene, 1, 0.1)}>in range ✓</Check>
    <Check x={560} y={570} start={L(scene, 1, 0.4)}>no shared factor &gt; 1 ✓</Check>
    <Check x={560} y={670} start={L(scene, 1, 0.7)}>add ✓</Check>
    <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);
void NEVER;
