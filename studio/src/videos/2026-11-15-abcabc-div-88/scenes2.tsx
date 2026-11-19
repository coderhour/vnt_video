import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Arrow, CHIME, ChoiceRow, Chip, GRN, L, Label, Mk, Pieces, QuestionCard, RED, Strip, SUC, TexRow, TICK, VIO, tA, tG, tM, tR, tS, tV, win } from './parts';

const SX = 560;
const SY = 400;
const Q = { x: 150, y: 116, w: 1620, size: 56 };

// ============================================================ count
const Row: React.FC<{ y: number; t: number; end: number; tex: string; color?: string; tag: string; tagColor: string; ok: boolean; tagT: number }> = ({ y, t, end, tex, color, tag, tagColor, ok, tagT }) => (
  <>
    <Pieces x={200} y={y} size={66} end={end} pieces={[{ tex, t, color }]} />
    <Chip x={760} y={y + 6} start={tagT} end={end} color={tagColor} size={44}>{tag}</Chip>
    <Mk x={1030} y={y + 8} ok={ok} start={tagT + 4} end={end} />
  </>
);

export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0);
  const l8 = L(scene, 8, 0);
  const l7 = L(scene, 7, 0);
  const post = (i: number) => L(scene, 7, 0.08 + i * 0.1);
  const posts = [300, 460, 620];
  const fp = (1 - ease(f, l8, 8));
  const gapT = L(scene, 7, 0.62);
  return (
    <>
      <Row y={150} t={L(scene, 1, 0.05)} end={l5} tex="8 \times 12 = 96" color={C.muted} tag="2 digits" tagColor={RED} ok={false} tagT={L(scene, 1, 0.6)} />
      <Row y={270} t={L(scene, 2, 0.4)} end={l5} tex={`8 \\times 13 = 104`} color={C.green} tag="smallest" tagColor={SUC} ok tagT={L(scene, 2, 0.75)} />
      <Row y={390} t={L(scene, 3, 0.05)} end={l5} tex="8 \times 125 = 1000" color={C.muted} tag="4 digits" tagColor={RED} ok={false} tagT={L(scene, 3, 0.6)} />
      <Row y={510} t={L(scene, 4, 0.4)} end={l5} tex="8 \times 124 = 992" color={C.green} tag="largest" tagColor={SUC} ok tagT={L(scene, 4, 0.8)} />

      <TexRow x={960} w={1700} y={225} size={62} start={L(scene, 5, 0.2)} tex={`8\\times${tG('13')},\\ 8\\times${tG('14')},\\ 8\\times${tG('15')},\\ \\ldots,\\ 8\\times${tG('124')}`} />
      <Label x={960} w={1200} align="center" y={330} size={46} color={GRN} start={L(scene, 5, 0.75)}>count the green numbers</Label>
      <TexRow x={960} w={1700} y={410} size={76} start={L(scene, 6, 0.45)} tex={`\\mathrm{count} = ${tG('124')} - ${tG('13')} + 1`} />

      {/* fencepost picture: 3 numbers, 2 gaps */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fp }} width={1920} height={1080}>
        {[0, 1].map((g) => (
          <line key={g} x1={posts[g] + 38} y1={620} x2={posts[g + 1] - 38} y2={620} stroke={C.muted} strokeWidth={8} strokeLinecap="round" opacity={ease(f, gapT, 10)} />
        ))}
        {posts.map((px, i) => (
          <g key={i} opacity={ease(f, post(i), 8)}>
            <circle cx={px} cy={620} r={40} fill={VIO} />
            <text x={px} y={620} fontSize={50} fontWeight={800} fill="#fff" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          </g>
        ))}
      </svg>
      <Label x={460} w={400} align="center" y={680} size={48} color={C.muted} start={gapT} end={l8}>2 gaps</Label>
      <Label x={900} y={560} size={58} start={L(scene, 7, 0.45)} end={l8}>3 numbers</Label>
      <Pieces x={900} y={640} size={66} end={l8} pieces={[{ tex: '3 - 1 = 2', t: L(scene, 7, 0.7) }]} />
      <Chip x={1270} y={650} start={L(scene, 7, 0.82)} end={l8} color={RED} size={44}>one short</Chip>

      <TexRow x={960} w={1700} y={528} size={72} start={L(scene, 8, 0.12)} tex={`124 - 13 = 111`} />
      <Pieces x={960} w={1700} y={630} size={76} pieces={[{ tex: '111 + 1 =', t: L(scene, 8, 0.42) }, { tex: tS('112'), t: L(scene, 8, 0.72) }]} />
      <ChoiceRow x={440} y={752} size={48} show={() => L(scene, 8, 0.4)} marks={{ 2: { c: 'green', a: L(scene, 8, 0.9) } }} />
      <Answer x={1560} y={590} value="112" start={L(scene, 8, 0.9)} chime={CHIME} />
      <div style={{ display: 'none' }}>{l7}</div>
    </>
  );
};

// ============================================================ rules (Solution 2)
const SS = 0.8;
const cx = (i: number) => 100 + (i * 136 + 60) * SS;
const Strike: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 8);
  if (p <= 0) return null;
  const x = cx(i);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x - 40} y1={512} x2={x - 40 + 80 * p} y2={512 - 14 * p} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};
export const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = L(scene, 7, 0);
  const toks = ['a', '-b', '+c', '-a', '+b', '-c'];
  const tt = (i: number) => (i < 3 ? L(scene, 4, 0.5 + i * 0.12) : L(scene, 4, 0.5 + i * 0.12));
  const pairT = [L(scene, 5, 0.38), L(scene, 5, 0.52), L(scene, 5, 0.66)];
  return (
    <>
      <Strip x={100} y={140} s={SS} br={{ b: L(scene, 3, 0.35), cb: AMB, lb: <span>last 3 digits = <Tex tex="abc" size={64} color={AMB} /></span> }} />
      {toks.map((t, i) => (
        <TexRow key={i} x={cx(i)} w={108} y={470} size={58} start={tt(i)} end={l7} tex={t} color={VIO} />
      ))}
      <Label x={100} y={398} size={44} start={L(scene, 4, 0.1)} end={l7} color={C.muted}>rule for 11: − + − + …</Label>
      {[0, 1, 2, 3, 4, 5].map((i) => (f < l7 ? <Strike key={i} i={i} t={pairT[i % 3]} /> : null))}
      <TexRow x={770} y={470} size={62} start={L(scene, 5, 0.86)} end={l7} tex={`=\\ ${tS('0')}`} />

      <Label x={980} y={150} size={52} start={L(scene, 2, 0.15)} end={l7}>8 and 11 share no factor</Label>
      <Label x={980} y={222} size={52} start={L(scene, 2, 0.55)} end={l7}>multiple of 8 AND of 11</Label>
      <Label x={980} y={290} size={52} start={L(scene, 2, 0.8)} end={l7}>→ multiple of 88</Label>
      <Label x={980} y={380} size={50} start={L(scene, 6, 0.15)} end={l7} color={SUC}>0 is a multiple of 11</Label>
      <Mk x={1560} y={384} ok start={L(scene, 6, 0.3)} size={52} end={l7} />
      <div style={{ position: 'absolute', left: 980, top: 460, fontSize: 50, fontWeight: 800, color: AMB, opacity: ease(f, L(scene, 6, 0.7), 10) * (1 - ease(f, l7, 8)), whiteSpace: 'nowrap' }}>
        <Tex tex="abc" size={56} color={VIO} /> is a multiple of 8
      </div>

      <TexRow x={100} y={395} size={62} start={L(scene, 7, 0.2)} tex={`999 \\div 8 = 124\\ \\mathrm{r}\\ 7`} />
      <Label x={980} y={405} size={48} start={L(scene, 7, 0.5)} color={AMB}>124 multiples of 8 up to 999</Label>
      <TexRow x={100} y={500} size={62} start={L(scene, 8, 0.1)} tex={`${tM('99 \\div 8 = 12\\ \\mathrm{r}\\ 3')}`} />
      <Label x={980} y={510} size={48} start={L(scene, 8, 0.45)} color={C.muted}>12 up to 99: too short</Label>
      <TexRow x={100} y={605} size={72} start={L(scene, 9, 0.15)} tex={`124 - 12 = ${tS('112')}`} />
      <Chip x={980} y={611} start={L(scene, 9, 0.6)} color={SUC} size={50} solid>same answer!</Chip>
      <Chip x={960} w={1400} y={740} start={L(scene, 10, 0.55)} color={C.blue} size={46}>when you know the divisibility rules</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0), l7 = L(scene, 7, 0), l9 = L(scene, 9, 0);
  const red = (a: number, b: number) => ({ c: 'red' as const, a, b });
  const fade = ease(f, L(scene, 3, 0.5), 14);
  return (
    <>
      <Chip x={960} w={1200} y={130} start={L(scene, 1, 0.3)} end={l4} color={RED} size={58}>the leading-zero trap</Chip>
      <TexRow x={960} w={1700} y={225} size={72} start={L(scene, 2, 0.5)} end={l4} tex="0 \to 992" />
      <TexRow x={960} w={1700} y={335} size={72} start={L(scene, 2, 0.74)} end={l4} tex={`${tR('124 - 0 + 1 = 125')}`} />
      <div style={{ opacity: 1 - ease(f, l4, 8) }}>
        <Strip x={640} y={470} s={0.8} o={ease(f, L(scene, 3, 0.02), 10)} cells={['0', '0', '8', '0', '0', '8']} cellsP={1} dim={[1 - fade, 1 - fade, 1, 1, 1, 1]} />
      </div>
      <Chip x={960} w={1200} y={625} start={L(scene, 3, 0.72)} end={l4} color={RED} size={50}>only 4 digits</Chip>

      <TexRow x={960} w={1700} y={300} size={76} start={L(scene, 4, 0.35)} end={l5} tex="124 - 13 = 111" />
      <Chip x={960} w={1200} y={430} start={L(scene, 4, 0.6)} end={l5} color={RED} size={52}>forgot the + 1</Chip>
      <TexRow x={960} w={1700} y={300} size={76} start={L(scene, 5, 0.45)} end={l6} tex="124 - 12 + 1 = 113" />
      <Chip x={960} w={1200} y={430} start={L(scene, 5, 0.6)} end={l6} color={RED} size={52}>mixed two methods</Chip>
      <TexRow x={960} w={1700} y={300} size={76} start={L(scene, 6, 0.5)} end={l7} tex="900 \div 8 \approx 112 > 100" />
      <Chip x={960} w={1200} y={430} start={L(scene, 6, 0.72)} end={l7} color={RED} size={52}>100 is too low</Chip>

      <TexRow x={960} w={1700} y={170} size={66} start={L(scene, 7, 0.2)} end={l9} tex={`${tV('abc')}\\text{ a multiple of }88`} />
      <TexRow x={960} w={1700} y={285} size={66} start={L(scene, 7, 0.55)} end={l9} tex="176,\ 264,\ \ldots,\ 968" />
      <Chip x={960} w={1200} y={395} start={L(scene, 7, 0.82)} end={l9} color={RED} size={52}>only 10</Chip>
      <TexRow x={960} w={1700} y={520} size={72} start={L(scene, 8, 0.1)} end={l9} tex={`1001 = 7 \\times ${tG('11')} \\times 13`} />
      <Label x={960} w={1200} align="center" y={625} size={52} color={GRN} start={L(scene, 8, 0.5)} end={l9}>the free eleven</Label>

      <Chip x={960} w={1800} y={330} start={L(scene, 9, 0.3)} color={C.primary} size={54} solid>Block repeats? Pull out the repeat as a factor.</Chip>

      <ChoiceRow
        x={440}
        y={720}
        size={48}
        dim={1 - 0.65 * ease(f, l7, 10)}
        marks={{ 4: red(L(scene, 1, 0.05), l4), 1: red(L(scene, 4, 0.1), l5), 3: red(L(scene, 5, 0.1), l6), 0: red(L(scene, 6, 0.1), l7) }}
      />
    </>
  );
};

// ============================================================ variant
const ULV = '\\underline{\\,a\\,}\\,\\underline{\\,b\\,}\\,\\underline{\\,c\\,}\\,\\underline{\\,a\\,}\\,\\underline{\\,b\\,}\\,\\underline{\\,c\\,}';
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    How many six-digit numbers of the form <Tex tex={ULV} size={size} /> are multiples of <span style={{ color: AMB, fontWeight: 900 }}>52</span>?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, 2, 12)}><VCard {...Q} /></div>
      <Strip x={SX} y={SY} first={ease(f, 8, 14)} copy={ease(f, 20, 18)} br={{ a: L(scene, 1, 0.5), b: L(scene, 1, 0.55) }} />
      <TexRow x={960} w={900} y={700} size={84} start={L(scene, 1, 0.6)} tex="\div 52\ ?" />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={150} y={110} w={1110} size={44} />
    <Strip x={150} y={330} s={0.75} br={{ a: -30, b: -30 }} />
    <TexRow x={150} y={600} size={72} start={-20} tex="\div 52\ ?" />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = 130, B = 290;
  const bT = L(scene, 1, 0.1), aT = L(scene, 1, 0.45);
  const l4 = L(scene, 4, 0);
  const l5 = L(scene, 5, 0);
  const gT = L(scene, 1, 0.6);
  const tk = (x: number, y: number, tex: string, t: number, c?: string) => <TexRow x={x} y={y} tex={tex} start={t} size={72} color={c} />;
  return (
    <>
      {tk(500, A, '1001', aT)}
      {tk(690, A, '=', aT)}
      {tk(790, A, '7', aT)}
      {tk(852, A, '\\times', aT)}
      {tk(936, A, '11', aT)}
      {tk(1040, A, '\\times', aT)}
      {tk(1136, A, '13', aT, f >= gT ? GRN : undefined)}
      {tk(572, B, '52', bT)}
      {tk(690, B, '=', bT)}
      {tk(790, B, '4', bT, f >= L(scene, 2, 0.1) ? AMB : undefined)}
      {tk(852, B, '\\times', bT)}
      {tk(936, B, '13', bT, f >= gT ? GRN : undefined)}
      <Arrow x1={972} y1={B - 6} x2={1188} y2={A + 104} color={GRN} t={L(scene, 1, 0.68)} />
      <Chip x={1290} y={A + 8} start={L(scene, 1, 0.8)} color={GRN} size={46}>free</Chip>
      <Label x={470} y={A + 12} w={200} align="right" size={54} start={L(scene, 2, 0.15)}>odd</Label>
      <Chip x={960} w={1400} y={430} start={L(scene, 2, 0.5)} color={AMB} size={56}>
        <Tex tex="abc" size={62} color={VIO} /> is a multiple of 4
      </Chip>
      <TexRow x={960} w={1700} y={545} size={60} start={L(scene, 3, 0.35)} end={l4} tex={`100,\\ 104,\\ 108,\\ \\ldots,\\ 996`} />
      <TexRow x={960} w={1700} y={545} size={60} start={L(scene, 4, 0.25)} tex={`4\\times${tG('25')},\\ 4\\times${tG('26')},\\ \\ldots,\\ 4\\times${tG('249')}`} />
      <Pieces x={960} w={1700} y={650} size={76} pieces={[{ tex: '249 - 25 + 1 =', t: L(scene, 5, 0.15) }, { tex: tS('225'), t: L(scene, 5, 0.68) }]} />
      <Answer x={1620} y={640} value="225" start={L(scene, 5, 0.92)} chime={CHIME} />
      <div style={{ display: 'none' }}>{l5}</div>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { y: 150, t: L(scene, 1, 0.1) },
    { y: 345, t: L(scene, 2, 0.1) },
    { y: 540, t: L(scene, 3, 0.1) },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 150, top: r.y, width: 1620, height: 165, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, r.t, 12), transform: `translateY(${(1 - ease(f, r.t, 12)) * 20}px)` }} />
      ))}
      <TexRow x={210} y={rows[0].y + 38} size={72} start={rows[0].t + 4} tex={`${tV('abc')}${tV('abc')} = ${tV('abc')} \\times 1001`} />
      <TexRow x={210} y={rows[1].y + 38} size={72} start={rows[1].t + 4} tex={tG('1001 = 7 \\times 11 \\times 13')} />
      <Chip x={1300} y={rows[1].y + 48} start={rows[1].t + 14} color={GRN} size={50} solid>free</Chip>
      <Label x={210} y={rows[2].y + 50} size={46} start={rows[2].t + 4} w={1080}>the block supplies the rest of the divisor</Label>
      <TexRow x={1330} y={rows[2].y + 20} size={56} start={rows[2].t + 14} tex={`88 \\to ${tA('8')}`} />
      <TexRow x={1330} y={rows[2].y + 88} size={56} start={rows[2].t + 22} tex={`52 \\to ${tA('4')}`} />
      <SignOff start={L(scene, 4, 0.1)} text="Happy factoring!" />
    </>
  );
};

void [win, tR, Arrow];
