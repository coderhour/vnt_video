import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, AMBT, Badge, Card, Chime, Chip, ChoiceRow, endOf, GRN, GREY, Hl, INK, L, Lbl, NEVER, OK, RED, Row, SLUG, Strip, T, TICK, VIO, Verdict, BLU, win,
} from './parts';

export { SLUG };

const Q = 'positive integers';

// ============================================================ intro
const Friend: React.FC<{ x: number; y: number; c: string; o: number }> = ({ x, y, c, o }) => (
  <g opacity={o} transform={`translate(0 ${(1 - o) * 14})`}>
    <circle cx={x} cy={y} r={36} fill="#ffd9b8" stroke={INK} strokeWidth={4} />
    <path d={`M${x - 52} ${y + 100} Q${x - 52} ${y + 46} ${x} ${y + 46} Q${x + 52} ${y + 46} ${x + 52} ${y + 100} Z`} fill={c} stroke={INK} strokeWidth={4} />
    <circle cx={x - 12} cy={y - 4} r={4} fill={INK} />
    <circle cx={x + 12} cy={y - 4} r={4} fill={INK} />
  </g>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [BLU, GRN, AMB, VIO, '#e0529c', '#0891b2'];
  const t1 = L(scene, 0, 0.3), t6 = L(scene, 0, 0.58);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, 0, 10)}>
          <rect x={800} y={50} width={320} height={120} rx={14} fill="#e5f6ea" stroke={OK} strokeWidth={6} />
          <circle cx={960} cy={110} r={40} fill="none" stroke={OK} strokeWidth={5} />
          <text x={960} y={112} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill="#157a3a">$1</text>
        </g>
        {cols.map((c, i) => <Friend key={i} x={360 + i * 240} y={260} c={c} o={ease(f, 4 + i * 4, 10)} />)}
      </svg>
      <Strip x={560} y={480} s={1.2} start={0} label={T`\$1 \div 6 =`} wait="1" block="6" reps={4} tileStart={(i) => (i === 0 ? t1 : t6 + (i - 1) * 5)} />
      <Chip x={330} y={760} start={L(scene, 1, 0.15)} color={GRN} size={50}>waits 1 digit, then loops</Chip>
      <Chip x={1330} y={760} start={L(scene, 1, 0.5)} color={VIO} size={56} solid>÷ ?</Chip>
    </>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 1680, size = 54, x = 120, y = 120 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      For how many {Q} <Hl on={h(0, 0.55)}>{k(T`n < 100`)}</Hl> does the decimal for {k(T`1/n`)} repeat forever with <Hl on={h(1, 0.3)}>exactly one digit before the repeating block</Hl> (like {k(T`1/6 = 0.1\overline{6}`)})?
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} size={52} y={120} />
    <ChoiceRow x={150} y={430} w={290} start={(i) => L(scene, 1, 0.45 + i * 0.1)} />
    <Strip x={700} y={650} s={0.85} start={L(scene, 1, 0.2)} label={T`\dfrac16 =`} labelW={300} wait="1" block="6" reps={4} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const X = 620, VX = 1240;
  return (
    <>
      <Strip x={X} y={170} s={0.85} start={L(scene, 0, 0.05)} label={T`\dfrac16 =`} wait="1" block="6" reps={4} />
      <Verdict x={VX} y={190} start={L(scene, 0, 0.6)} ok text="1 waits" />
      <Strip x={X} y={350} s={0.85} start={L(scene, 1, 0.05)} label={T`\dfrac13 =`} block="3" reps={4} />
      <Verdict x={VX} y={360} start={L(scene, 1, 0.55)} ok={false} text="0 wait" />
      <Strip x={X} y={530} s={0.85} start={L(scene, 2, 0.05)} label={T`\dfrac1{12} =`} wait="08" block="3" reps={3} />
      <Verdict x={VX} y={540} start={L(scene, 2, 0.6)} ok={false} text="2 wait" />
      <Strip x={X} y={710} s={0.85} start={L(scene, 3, 0.05)} label={T`\dfrac14 =`} wait="25" />
      <Verdict x={VX} y={715} start={L(scene, 3, 0.6)} ok={false} text="stops" />
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={110} w={1180} size={42} />
    <ChoiceRow x={80} y={520} w={200} size={46} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-shift
const Shift: SceneComponent = ({ scene }) => (
  <>
    <Strip x={640} y={300} start={0} label={T`\dfrac16 =`} labelAlt={T`\dfrac{10}{6} =`} altAt={L(scene, 1, 0.18)} shift={L(scene, 1, 0.22)} wait="1" block="6" reps={4} />
    <Chip x={1350} y={320} start={L(scene, 0, 0.5)} color={VIO} size={64} solid>× 10</Chip>
    <Lbl x={640} y={560} start={L(scene, 1, 0.55)} color={GRN} size={50}>the loop now starts right after the point</Lbl>
    <Card x={300} y={640} w={1320} start={L(scene, 2, 0.1)} color={GRN} size={52}>
      <Tex tex={T`\dfrac{10}{n}`} size={64} /> must loop right after the point. When?
    </Card>
  </>
);

// ============================================================ sol1-nines
const Arrow: React.FC<{ x: number; y: number; w: number; both: number; o: number }> = ({ x, y, w, both, o }) => (
  <svg style={{ position: 'absolute', left: x, top: y - 30, opacity: o }} width={w} height={60}>
    <line x1={22} y1={30} x2={w - 22} y2={30} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <polygon points={`${w},30 ${w - 28},12 ${w - 28},48`} fill={INK} />
    <polygon points={`0,30 28,12 28,48`} fill={INK} opacity={both} />
  </svg>
);

const Nines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tEnd = L(scene, 3, 0.02);
  const nums = ['9', '99', '999', '9999', '99999', '999999', '9999999'];
  const rems = [2, 1, 5, 3, 4, 0, 2];
  const t5 = L(scene, 5, 0);
  return (
    <>
      <Row x={120} y={130} start={L(scene, 0, 0.1)} end={tEnd} tex={T`\dfrac13 = 0.\overline{3} = \dfrac39`} size={56} />
      <Row x={120} y={305} start={L(scene, 0, 0.5)} end={tEnd} tex={T`\dfrac17 = 0.\overline{142857} = \dfrac{${tgx('142857')}}{999999}`} size={56} />
      <Row x={120} y={480} start={L(scene, 1, 0.15)} end={tEnd} tex={T`0.\overline{\text{block}} = \dfrac{\text{block}}{99\ldots9}`} size={56} />
      <Row x={1300} y={130} start={L(scene, 1, 0.3)} end={tEnd} tex={T`x = 0.333\ldots`} size={48} />
      <Row x={1300} y={205} start={L(scene, 1, 0.45)} end={tEnd} tex={T`10x = 3.333\ldots`} size={48} />
      <Row x={1300} y={280} start={L(scene, 1, 0.6)} end={tEnd} tex={T`9x = 3`} size={48} />
      <Row x={1300} y={355} start={L(scene, 1, 0.75)} end={tEnd} tex={T`x = \dfrac39`} size={48} />
      <Lbl x={1300} y={490} start={L(scene, 1, 0.85)} end={tEnd} size={40} color={C.muted} weight={700}>6-digit block: use 1000000x</Lbl>
      <Chip x={120} y={665} start={L(scene, 2, 0.25)} end={tEnd} color={RED} size={46}>ends in 9: not a multiple of 2</Chip>
      <Chip x={120} y={755} start={L(scene, 2, 0.6)} end={tEnd} color={RED} size={46}>and not a multiple of 5</Chip>

      <Chip x={120} y={150} start={L(scene, 3, 0.1)} color={GRN} size={50}>loops right away</Chip>
      <Arrow x={650} y={180} w={160} both={ease(f, L(scene, 4, 0.2), 10)} o={ease(f, L(scene, 3, 0.2), 10)} />
      <Chip x={850} y={150} start={L(scene, 3, 0.25)} color={VIO} size={50}>simplified bottom: no 2s, no 5s</Chip>
      <Lbl x={850} y={250} start={L(scene, 3, 0.6)} color={INK} size={40} weight={700}>(simplify the fraction first)</Lbl>

      <Lbl x={120} y={340} start={t5} color={VIO} size={46}>Example: bottom = 7. Divide each row of nines by 7:</Lbl>
      {nums.map((n, i) => (
        <div key={n}>
          <Row x={120 + i * 255} y={410} start={L(scene, 5, 0.05 + i * 0.07)} tex={n} size={42} />
          <Row x={120 + i * 255} y={480} start={L(scene, 5, 0.12 + i * 0.07)} tex={T`r = ${rems[i]}`} size={48} color={i === 0 || i === 6 ? RED : INK} glow={i === 0 || i === 6 ? L(scene, 5, 0.75) : undefined} />
        </div>
      ))}
      <Lbl x={120} y={565} start={L(scene, 5, 0.6)} color={INK} size={40} weight={700}>only 7 possible remainders (0 to 6), endless list: two must match</Lbl>
      <Row x={120} y={650} start={L(scene, 6, 0.15)} tex={T`9999999 - 9 = 9999990`} size={54} />
      <Lbl x={1050} y={660} start={L(scene, 6, 0.55)} color={GRN} size={44}>7 divides it</Lbl>
      <Row x={120} y={745} start={L(scene, 7, 0.1)} tex={T`9999990 = 999999 \times 10`} size={54} />
      <Lbl x={1000} y={755} start={L(scene, 7, 0.5)} color={GRN} size={40} weight={700}>10 = 2 × 5, and 7 has none: 7 divides 999999</Lbl>
    </>
  );
};
function tgx(s: string) {
  return T`{\color{#0cc281}${s}}`;
}

// ============================================================ sol1-cancel + count (shared family cards)
const COLS = [360, 960, 1560];
const FAM = [
  { k: '2k', e: T`2 \times k` },
  { k: '5k', e: T`5 \times k` },
  { k: '10k', e: T`2 \times 5 \times k` },
];
const FamCards: React.FC<{ starts: number[]; sub?: boolean }> = ({ starts, sub = true }) => (
  <>
    {FAM.map((m, i) => (
      <Card key={m.k} x={COLS[i] - 260} y={130} w={520} start={starts[i]} color={[GRN, VIO, AMB][i]} size={44}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={m.k} size={72} />
          {sub && <div><Tex tex={m.e} size={40} color={C.muted} /></div>}
        </div>
      </Card>
    ))}
  </>
);

const Cancel: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 3, 0.02);
  const t4 = L(scene, 4, 0);
  return (
    <>
      <Row x={120} y={150} start={L(scene, 0, 0.2)} end={e0} tex={T`\dfrac{10}{n} = \dfrac{2 \times 5}{n}`} size={72} />
      <Row x={120} y={360} start={L(scene, 1, 0.1)} end={e0} tex={T`\dfrac{10}{6} = \dfrac{\cancel{2} \cdot 5}{\cancel{2} \cdot 3} = \dfrac53`} size={60} />
      <Row x={120} y={540} start={L(scene, 1, 0.55)} end={e0} tex={T`\dfrac{10}{12} = \dfrac{\cancel{2} \cdot 5}{\cancel{2} \cdot {\color{#ef4343}2} \cdot 3} = \dfrac56`} size={60} />
      <Verdict x={1180} y={580} start={L(scene, 1, 0.8)} end={e0} ok={false} text="a 2 is left: it waits" size={42} />
      <Card x={120} y={740} w={1100} start={L(scene, 2, 0.15)} end={e0} color={GRN} size={46}>k = what is left: no 2s, no 5s</Card>

      <Strip x={620} y={300} start={L(scene, 3, 0.1)} end={t4 - 2} label={T`\dfrac13 =`} block="3" reps={4} />
      <Lbl x={400} y={500} start={L(scene, 3, 0.4)} end={t4 - 2} color={INK} size={52}>n = 3: no 2, no 5</Lbl>
      <Verdict x={1060} y={490} start={L(scene, 3, 0.65)} end={t4 - 2} ok={false} text="0 wait" />

      <FamCards starts={[L(scene, 4, 0.2), L(scene, 4, 0.45), L(scene, 4, 0.7)]} />
      {FAM.map((m, i) => {
        const t = L(scene, 5, 0.1 + i * 0.3);
        return (
          <div key={m.k}>
            <Row cx={COLS[i]} y={400} start={t} tex={T`k = 1`} size={56} />
            <Row cx={COLS[i]} y={500} start={t + 8} tex={[T`\dfrac12 = 0.5`, T`\dfrac15 = 0.2`, T`\dfrac1{10} = 0.1`][i]} size={56} />
            <Verdict x={COLS[i] - 100} y={650} start={t + 16} ok={false} text="stops" size={46} />
          </div>
        );
      })}
    </>
  );
};

// ============================================================ sol1-count
const KTable: React.FC<{ cx: number; y: number; vals: number[]; start: number; strike: number; color: string; end: number }> = ({ cx, y, vals, start, strike, color, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const r = Math.floor(i / 4), c = i % 4;
        const o = ease(f, start + Math.floor(i / 4) * 6 + c, 8) * (1 - ease(f, end, 8));
        const struck = v === 1 && f >= strike;
        return (
          <div key={v} style={{ position: 'absolute', left: cx - 196 + c * 100, top: y + r * 56, width: 92, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: struck ? RED : color, opacity: o * (struck ? 0.7 : 1), background: struck ? 'rgba(239,67,67,0.12)' : 'transparent', borderRadius: 12, textDecoration: struck ? 'line-through' : 'none' }}>{v}</div>
        );
      })}
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const tEnd = L(scene, 4, 0.04);
  const tAns = L(scene, 4, 0.88);
  const ks = [1, 3, 7, 9];
  const l2 = [0, 10, 20, 30, 40].flatMap((b) => ks.map((d) => b + d));
  const l5 = [0, 10].flatMap((b) => ks.map((d) => b + d)).concat([]);
  const t2 = [1, 3, 7, 9, 11, 13, 17, 19];
  void l5;
  return (
    <>
      <FamCards starts={[-99, -99, -99]} sub={false} />
      <Row cx={COLS[0]} y={285} start={L(scene, 0, 0.1)} end={tEnd} tex={T`2k < 100 \Rightarrow k \le 49`} size={48} />
      <KTable cx={COLS[0]} y={370} vals={l2} start={L(scene, 0, 0.3)} strike={L(scene, 1, 0.5)} color={GRN} end={tEnd} />
      <Row cx={COLS[0]} y={665} start={L(scene, 1, 0.15)} end={tEnd} tex={T`5 \times 4 = 20`} size={48} />
      <Row cx={COLS[0]} y={755} start={L(scene, 1, 0.6)} end={L(scene, 4, 0.3)} tex={T`20 - 1 = 19`} size={56} color={OK} />

      <Row cx={COLS[1]} y={285} start={L(scene, 2, 0.1)} end={tEnd} tex={T`5k < 100 \Rightarrow k \le 19`} size={48} />
      <KTable cx={COLS[1]} y={370} vals={t2} start={L(scene, 2, 0.25)} strike={L(scene, 2, 0.6)} color={VIO} end={tEnd} />
      <Row cx={COLS[1]} y={665} start={L(scene, 2, 0.35)} end={tEnd} tex={T`2 \times 4 = 8`} size={48} />
      <Row cx={COLS[1]} y={755} start={L(scene, 2, 0.7)} end={L(scene, 4, 0.3)} tex={T`8 - 1 = 7`} size={56} color={OK} />

      <Row cx={COLS[2]} y={285} start={L(scene, 3, 0.05)} end={tEnd} tex={T`10k < 100 \Rightarrow k \le 9`} size={48} />
      <KTable cx={COLS[2]} y={370} vals={[1, 3, 7, 9]} start={L(scene, 3, 0.2)} strike={L(scene, 3, 0.45)} color={AMBT} end={tEnd} />
      <Row cx={COLS[2]} y={665} start={L(scene, 3, 0.5)} end={tEnd} tex={T`4 - 1`} size={48} />
      <Row cx={COLS[2]} y={755} start={L(scene, 3, 0.7)} end={L(scene, 4, 0.3)} tex={T`3`} size={56} color={OK} />

      <Row cx={960} y={400} start={L(scene, 4, 0.05)} tex={T`19 + 7 + 3 = \phantom{29}`} size={110} />
      <Row cx={960} y={400} start={L(scene, 4, 0.5)} tex={T`\phantom{19 + 7 + 3 = }29`} size={110} />
      <Badge x={960} y={680} value="D" start={tAns} size={110} />
      <Chime start={tAns} />
    </>
  );
};

// ============================================================ the 1..99 grid
type Grp = { test: (n: number) => boolean; tint: number; cross: number; color: string };
const CW = 96, CH = 68;
const Grid: React.FC<{ start: number; stag: number; groups: Grp[]; glow: number }> = ({ start, stag, groups, glow }) => {
  const f = useCurrentFrame();
  const cells = Array.from({ length: 99 }, (_, i) => i + 1);
  const gl = ease(f, glow, 12);
  return (
    <>
      {cells.map((n) => {
        const r = Math.floor((n - 1) / 10), c = (n - 1) % 10;
        const o = ease(f, start + r * stag, 8);
        const g = groups.find((q) => q.test(n));
        const crossed = g && f >= g.cross;
        const tinted = g && f >= g.tint && !crossed;
        const surv = !g && gl > 0;
        const bg = crossed ? '#f1f2f6' : tinted ? g!.color + '40' : surv ? 'rgba(12,194,129,0.22)' : '#fff';
        return (
          <div key={n} style={{ position: 'absolute', left: 120 + c * CW, top: 150 + r * CH, width: CW - 6, height: CH - 6, boxSizing: 'border-box', borderRadius: 12, background: bg, border: `3px solid ${surv ? GRN : crossed ? g!.color : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, color: crossed ? '#b4b9c6' : INK, opacity: o, transform: surv ? `scale(${1 + 0.06 * Math.sin(gl * Math.PI)})` : undefined }}>
            {n}
            {crossed && (
              <svg style={{ position: 'absolute', left: 0, top: 0 }} width={CW - 6} height={CH - 6}>
                <path d={`M10 8 L${CW - 16} ${CH - 14} M${CW - 16} 8 L10 ${CH - 14}`} stroke={g!.color} strokeWidth={5} strokeLinecap="round" opacity={ease(f, g!.cross, 8)} />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
const G4 = (t: number, c: number): Grp => ({ test: (n) => n % 4 === 0, tint: t, cross: c, color: RED });
const G25 = (t: number, c: number): Grp => ({ test: (n) => n % 25 === 0, tint: t, cross: c, color: VIO });
const GC = (t: number, c: number): Grp => ({ test: (n) => [1, 3, 7, 9].includes(n % 10), tint: t, cross: c, color: BLU });
const GL = (t: number, c: number): Grp => ({ test: (n) => n === 2 || n === 5 || n === 10, tint: t, cross: c, color: AMB });

const PX = 1160;
const Long: SceneComponent = ({ scene }) => (
  <>
    <Grid start={L(scene, 0, 0.12)} stag={Math.round(scene.lines[0].frames * 0.07)} glow={NEVER} groups={[G4(L(scene, 1, 0.4), L(scene, 2, 0.4)), G25(L(scene, 3, 0.45), L(scene, 3, 0.75))]} />
    <Row x={PX} y={170} start={L(scene, 1, 0.1)} tex={T`n = 2 \times 2 \times \cdots`} size={52} />
    <Lbl x={PX} y={260} start={L(scene, 1, 0.45)} size={40} color={INK} weight={700}>10 cancels one 2, one 2 stays</Lbl>
    <Row x={PX} y={360} start={L(scene, 2, 0.2)} tex={T`99 \div 4 = 24.75 \to 24`} size={48} />
    <Chip x={PX} y={470} start={L(scene, 3, 0.35)} color={VIO} size={44}>25, 50, 75: two 5s</Chip>
    <Row x={PX} y={590} start={L(scene, 4, 0.4)} tex={T`99 - 24 - 3 = 72`} size={56} box={GRN} />
    <Card x={PX} y={700} w={690} start={L(scene, 4, 0.1)} color={C.line} size={36}>100 is the first number on both lists, and it is off the grid</Card>
  </>
);

const Rest: SceneComponent = ({ scene }) => (
  <>
    <Grid start={-99} stag={0} glow={L(scene, 2, 0.75)} groups={[G4(-99, -99), G25(-99, -99), GC(L(scene, 0, 0.25), L(scene, 0, 0.6)), GL(L(scene, 2, 0.15), L(scene, 2, 0.4))]} />
    <Lbl x={PX} y={170} start={L(scene, 0, 0.3)} size={42} color={BLU}>ending in 1, 3, 7, 9: no 2, no 5</Lbl>
    <Row x={PX} y={260} start={L(scene, 1, 0.15)} tex={T`10 \text{ rows} \times 4 = 40`} size={50} />
    <Row x={PX} y={370} start={L(scene, 1, 0.55)} tex={T`72 - 40 = 32`} size={56} box={GRN} />
    <Row x={PX} y={500} start={L(scene, 2, 0.6)} tex={T`32 - 3 = 29`} size={56} box={OK} />
    <Card x={PX} y={650} w={690} start={L(scene, 3, 0.1)} color={GRN} size={42}>Pick this one when the list is short</Card>
  </>
);

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = [[0], [0, 1], [0, 2], [0, 1, 2], [0, 1, 2]];
  const op = (i: number) => {
    let o = 1;
    scene.lines.forEach((_, li) => {
      const tgt = lit[li].includes(i) ? 1 : 0.28;
      const t = L(scene, li, 0);
      o = li === 0 ? (lit[0].includes(i) ? 1 : 0.28) : o + (tgt - o) * ease(f, t, 10);
    });
    return o;
  };
  const tiles = ['2k: 19', '5k: 7', '10k: 3'];
  const e = (i: number) => (i < 4 ? L(scene, i + 1, 0.02) : undefined);
  return (
    <>
      {tiles.map((t, i) => (
        <div key={t} style={{ opacity: op(i) }}>
          <Card x={120 + i * 590} y={130} w={520} start={L(scene, 0, 0.0)} color={[GRN, VIO, AMB][i]} size={54}>
            <div style={{ textAlign: 'center' }}>{t}</div>
          </Card>
        </div>
      ))}
      <Lbl x={120} y={280} start={L(scene, 0, 0.05)} end={e(0)} size={58} color={RED}>A · 19: only 2k</Lbl>
      <Strip x={680} y={470} s={0.95} start={L(scene, 0, 0.4)} end={e(0)} label={T`\dfrac1{15} =`} labelW={300} wait="0" block="6" reps={4} />
      <Verdict x={1330} y={480} start={L(scene, 0, 0.8)} end={e(0)} ok text="counts!" size={46} />

      <Lbl x={120} y={280} start={L(scene, 1, 0.05)} end={e(1)} size={58} color={RED}>C · 26: forgot 10k</Lbl>
      <Row x={120} y={370} start={L(scene, 1, 0.2)} end={e(1)} tex={T`19 + 7 = 26`} size={64} />
      <Strip x={680} y={540} s={0.95} start={L(scene, 1, 0.4)} end={e(1)} label={T`\dfrac1{30} =`} labelW={300} wait="0" block="3" reps={4} />
      <Verdict x={1330} y={550} start={L(scene, 1, 0.8)} end={e(1)} ok text="counts!" size={46} />

      <Lbl x={120} y={280} start={L(scene, 2, 0.05)} end={e(2)} size={58} color={RED}>B · 22: forgot 5k</Lbl>
      <Row x={120} y={390} start={L(scene, 2, 0.3)} end={e(2)} tex={T`19 + 3 = 22`} size={72} />

      <Lbl x={120} y={280} start={L(scene, 3, 0.05)} end={e(3)} size={58} color={RED}>E · 30: n = 2 sneaks in</Lbl>
      <Row x={120} y={390} start={L(scene, 3, 0.25)} end={e(3)} tex={T`29 + 1 = 30`} size={72} />
      <Chip x={820} y={400} start={L(scene, 3, 0.55)} end={e(3)} color={RED} size={56} solid>n = 2</Chip>

      <Strip x={680} y={420} start={L(scene, 4, 0.1)} label={T`\dfrac12 =`} labelW={300} wait="5" />
      <Verdict x={1000} y={430} start={L(scene, 4, 0.6)} ok={false} text="stops: not counted" size={46} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    For how many {Q} <Tex tex={T`n < 100`} size={size} /> does <Tex tex={T`1/n`} size={size} /> have exactly <b style={{ color: RED }}>TWO</b> digits before the repeating block?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={120} y={130} start={L(scene, 0, 0.1)} color={VIO} size={60} solid>Your turn!</Chip>
      <div style={{ opacity: ease(f, L(scene, 1, 0.05), 12) }}>
        <VCard x={120} y={290} w={1680} size={58} />
      </div>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={150} w={1180} size={44} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const tAns = L(scene, 4, 0.9);
  const ks = [1, 3, 7, 9, 11, 13, 17, 19, 21, 23];
  const f = useCurrentFrame();
  return (
    <>
      <Row x={120} y={125} start={L(scene, 0, 0.1)} tex={T`\dfrac{100}{n}`} size={56} />
      <Row x={420} y={150} start={L(scene, 0, 0.4)} tex={T`100 = 2 \times 2 \times 5 \times 5`} size={60} />
      <Card x={120} y={300} w={1500} start={L(scene, 1, 0.15)} color={VIO} size={46}>exactly two 2s OR exactly two 5s, never three of either</Card>
      <Lbl x={120} y={430} start={L(scene, 2, 0.05)} color={GRN} size={50}>4k: k up to 24</Lbl>
      {ks.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 120 + i * 108, top: 510, width: 98, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900, color: v === 1 && f >= L(scene, 2, 0.75) ? RED : GRN, textDecoration: v === 1 && f >= L(scene, 2, 0.75) ? 'line-through' : 'none', opacity: ease(f, L(scene, 2, 0.15 + i * 0.03), 8) }}>{v}</div>
      ))}
      <Row x={1280} y={500} start={L(scene, 2, 0.8)} tex={T`10 - 1 = 9`} size={52} />
      <Row x={120} y={620} start={L(scene, 3, 0.1)} tex={T`20 \times 3 = 60`} size={52} />
      <Lbl x={560} y={632} start={L(scene, 3, 0.15)} size={40} color={C.muted}>20k</Lbl>
      <Verdict x={720} y={622} start={L(scene, 3, 0.35)} ok size={40} />
      <Row x={900} y={620} start={L(scene, 3, 0.55)} tex={T`25 \times 3 = 75`} size={52} />
      <Lbl x={1260} y={632} start={L(scene, 3, 0.6)} size={40} color={C.muted}>25k</Lbl>
      <Verdict x={1390} y={622} start={L(scene, 3, 0.8)} ok size={40} />
      <Lbl x={120} y={695} start={L(scene, 3, 0.85)} size={40} color={C.muted} weight={700}>next k = 7: 20 × 7 = 140 and 25 × 7 = 175, too big</Lbl>
      <Row x={120} y={770} start={L(scene, 4, 0.1)} tex={T`50 \times 3 = 150`} size={52} />
      <Verdict x={620} y={772} start={L(scene, 4, 0.3)} ok={false} text="too big" size={40} />
      <Row x={1000} y={760} start={L(scene, 4, 0.6)} tex={T`9 + 2 = 11`} size={64} />
      <Badge x={1680} y={720} value="11" start={tAns} size={90} />
      <Chime start={tAns} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Row cx={960} y={120} start={L(scene, 0, 0.1)} tex={T`60 = 2 \times 2 \times 3 \times 5`} size={72} />
    <Chip x={560} y={260} start={L(scene, 0, 0.5)} color={BLU} size={48}>twos: 2</Chip>
    <Chip x={920} y={260} start={L(scene, 0, 0.75)} color={VIO} size={48}>fives: 1</Chip>
    <Card x={160} y={350} w={1600} start={L(scene, 1, 0.1)} color={GRN} size={46}>if <Tex tex={T`\dfrac1n`} size={52} /> loops: digits that wait = the bigger count of 2s or 5s in n</Card>
    <Strip x={690} y={575} s={0.8} start={L(scene, 1, 0.15)} label={T`\dfrac1{60} =`} labelW={300} wait="01" block="6" reps={4} />
    <Lbl x={1380} y={590} start={L(scene, 1, 0.35)} size={40} color={INK}>two 2s → 2 wait</Lbl>
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-shift': Shift,
  'sol1-nines': Nines,
  'sol1-cancel': Cancel,
  'sol1-count': Count,
  'sol2-long': Long,
  'sol2-rest': Rest,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: 1/6 (amber 1, green 6s, check) above 1/3 (red cross). No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 100, whiteSpace: 'nowrap' }}>Why Not</span>, <span key="b" style={{ color: RED }}>1/3?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Strip x={190} y={170} s={0.8} start={-99} label={T`\dfrac16 =`} labelW={150} wait="1" block="6" reps={3} />
      <Verdict x={590} y={180} start={-99} ok size={40} />
      <Strip x={190} y={400} s={0.8} start={-99} label={T`\dfrac13 =`} labelW={150} block="3" reps={3} tag={false} />
      <Verdict x={590} y={410} start={-99} ok={false} size={40} />
    </div>
  </ThumbFrame>
);
void [GREY, win, endOf];
