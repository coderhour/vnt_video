import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AFT, Bar, BEF, Blocks, BX, BY, Card, Cell, CHIME, Choices5, Chip, col, F1, F2, F3, fr, kf, Lbl, Mk, NEVER, QCard, SUM3, Svg, THIS, TexAt, Tiles, tileX, TICK, win, winMarks } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <TexAt x={960} y={110} w={1800} size={96} start={0} tex={SUM3} />
      <TexAt x={900} y={380} w={900} size={100} start={0} color={C.red} tex={'=\\ \\dfrac{5}{4}\\ ?'} />
      <Mk x={1110} y={410} ok={false} start={L(scene, 0, 0.78)} size={90} />
      <TexAt x={960} y={640} w={1800} size={72} start={L(scene, 1, 0.3)} tex={`\\cdots+${fr('8', '5', '13')}+${fr('13', '8', '21')}+\\cdots`} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 4, 0.05), L(scene, 4, 0.35), L(scene, 4, 0.65), L(scene, 5, 0.1), L(scene, 5, 0.5)];
  return (
    <>
      <QCard x={100} y={110} w={1720} size={42} g={[L(scene, 0, 0.5), L(scene, 1, 0.0), L(scene, 2, 0.0), L(scene, 3, 0.0), L(scene, 4, 0.0)]} />
      <Choices5 x={100} y={560} show={(i) => sh[i]} light={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.0);
  const centre = f < L(scene, 1, 0.45) ? 2 : f < L(scene, 1, 0.72) ? 3 : 4;
  const w = f >= t1 ? winMarks(centre) : {};
  return (
    <>
      <Tiles x={330} y={130} show={(i) => L(scene, 0, 0.04 + i * 0.1)} marks={w} />
      {f >= t1 && (
        <>
          <Lbl x={tileX(330, centre - 1) - 56} y={245} w={112} align="center" start={t1} size={34} color={BEF}>before</Lbl>
          <Lbl x={tileX(330, centre + 1) - 56} y={245} w={112} align="center" start={t1} size={34} color={AFT}>after</Lbl>
          <Lbl x={tileX(330, centre) - 56} y={245} w={112} align="center" start={t1} size={34} color={THIS}>this</Lbl>
        </>
      )}
      <TexAt x={420} y={400} w={500} size={96} start={L(scene, 1, 0.1)} tex={F1} />
      <TexAt x={700} y={440} w={200} size={96} start={L(scene, 1, 0.5)} tex={'+'} />
      <TexAt x={980} y={400} w={500} size={96} start={L(scene, 1, 0.5)} tex={F2} />
      <TexAt x={1260} y={440} w={200} size={96} start={L(scene, 1, 0.75)} tex={'+'} />
      <TexAt x={1540} y={400} w={300} size={96} start={L(scene, 1, 0.75)} tex={F3} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1250} size={36} sumSize={46} ruleRow />
    <Choices5 x={80} y={530} w={1250} size={56} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-cents
export const Sol1Cents: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => L(scene, i, x);
  const blockAt = [t(1, 0.15), t(1, 0.55), t(2, 0.15), t(2, 0.6), t(4, 0.1)];
  const row = (x: number, y: number, c: string, at: number, text: string) => (
    <Lbl x={x} y={y} w={800} start={at} size={54} color={c}>
      <span style={{ width: 34, height: 34, background: c, borderRadius: 8, display: 'inline-block' }} />
      <span>{text}</span>
    </Lbl>
  );
  return (
    <>
      <Bar blockAt={blockAt} grayAt={t(3, 0.55)} />
      {row(130, 570, BC0, t(1, 0.3), '2/3 ≈ 67¢')}
      {row(130, 650, BC1, t(1, 0.7), '3/10 = 30¢')}
      {row(130, 730, BC2, t(2, 0.3), '5/24 ≈ 21¢')}
      {row(760, 570, BC3, t(2, 0.75), '8/(5·13) = 8/65 ≈ 12¢')}
      {row(760, 650, BC0, t(4, 0.35), '13/(8·21) = 13/168 ≈ 8¢')}
      <Chip x={760} y={730} color={C.primary} size={54} start={t(3, 0.2)}>≈ $1.30</Chip>
    </>
  );
};
const BC0 = '#7b61ff', BC1 = '#3c83f6', BC2 = '#0cc281', BC3 = '#f59f0a';
// ============================================================ sol1-jump
export const Sol1Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const sh = kf(f, [[0, 0], [t(0, 0.5), 0], [t(0, 0.85), 1]]);
  const sc = 1 - 0.62 * sh;
  const ox = 200 + (640 - 200) * sh, oy = BY + (150 - BY) * sh; // ends right of the chapter pill
  const marks1 = { 3: BEF, 4: C.amber };
  return (
    <>
      <Svg>
        <g transform={`translate(${ox} ${oy}) scale(${sc}) translate(-200 ${-BY})`}>
          <Blocks at={[0, 0, 0, 0, 0]} />
          <line x1={BX(0)} y1={BY} x2={BX(2)} y2={BY} stroke={C.ink} strokeWidth={5} />
        </g>
      </Svg>
      <Chip x={BX(1.376) + 20 + (1240 - BX(1.376) - 20) * sh} y={320 + (90 - 320) * sh} color={C.primary} size={50} start={t(0, 0.35)}>≈ $1.38</Chip>
      <Lbl x={1510} y={100} start={t(0, 0.8)} size={50}>+ the rest = ?</Lbl>
      <Tiles x={330} y={250} show={() => 0} marks={f >= t(1, 0) && f < t(3, 0) ? marks1 : {}} fade={ease(f, t(0, 0.95), 12)} />
      <Svg>
        {f >= t(1, 0.2) && (
          <path d={`M ${tileX(330, 4)} 360 Q ${(tileX(330, 4) + tileX(330, 6)) / 2} 450 ${tileX(330, 6)} 360`} fill="none" stroke={C.ink} strokeWidth={5} opacity={win(f, t(1, 0.2), t(2, 0))} />
        )}
        {[[2, 4, C.blue, 50], [3, 5, C.green, 100], [4, 6, C.red, 150]].map(([a, b, c, h], i) => (
          <path key={i} d={`M ${tileX(330, a as number)} 360 Q ${(tileX(330, a as number) + tileX(330, b as number)) / 2} ${360 + (h as number) * 1.1} ${tileX(330, b as number)} 360`} fill="none" stroke={c as string} strokeWidth={6} opacity={win(f, t(3, 0.1 + i * 0.2))} />
        ))}
      </Svg>
      <TexAt x={420} y={480} w={900} align="left" size={64} start={t(1, 0.35)} end={t(2, 0)} tex={'13=8+5'} />
      <TexAt x={420} y={600} w={1000} align="left" size={64} start={t(1, 0.6)} end={t(2, 0)} tex={`13=(${col(C.amber, '5')}+${col(BEF, '3')})+${col(C.amber, '5')}`} />
      <TexAt x={330} y={400} w={1300} align="left" size={64} start={t(2, 0.1)} end={t(3, 0)} tex={`${col(BEF, '3')}\\ \\ge\\ \\dfrac{1}{2}\\cdot 5`} />
      <TexAt x={330} y={580} w={1300} align="left" size={56} start={t(2, 0.4)} end={t(3, 0)} tex={`5=${col(BEF, '3')}+2:\\ ${col(BEF, '3')}\\text{ is the bigger part}`} />
      <TexAt x={330} y={690} w={1300} align="left" size={52} start={t(2, 0.7)} end={t(3, 0)} tex={`\\text{and }2=1+1:\\ 1\\text{ is exactly half}`} />
      <TexAt x={330} y={560} w={600} align="left" size={56} start={t(3, 0.2)} tex={'2\\to5:\\ \\times 2.5'} color={C.blue} />
      <TexAt x={330} y={650} w={600} align="left" size={56} start={t(3, 0.4)} tex={'3\\to8:\\ \\times 2.67'} color={C.green} />
      <TexAt x={330} y={740} w={600} align="left" size={56} start={t(3, 0.6)} tex={'5\\to13:\\ \\times 2.6'} color={C.red} />
      <div style={{ position: 'absolute', left: 1050, top: 650, border: `6px solid ${C.green}`, borderRadius: 20, padding: '4px 30px', opacity: win(f, t(3, 0.8)), background: 'rgba(33,196,93,0.1)' }}>
        <Tex tex={'2.5\\le\\text{jump}<3'} size={64} />
      </div>
    </>
  );
};

// ============================================================ sol1-tail
export const Sol1Tail: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const a = t(3, 0);
  const sq = (n: number, x: number, y: number, w: number, h: number, tex: string, c: string) => (
    <g opacity={win(f, t(4, 0.1 + n * 0.14))}>
      <rect x={x} y={y} width={w} height={h} fill={c} opacity={0.35} stroke={C.ink} strokeWidth={3} />
    </g>
  );
  return (
    <>
      <TexAt x={520} y={150} w={500} size={96} start={t(0, 0.1)} end={a} tex={fr('8', '5', '13')} />
      <TexAt x={960} y={170} w={500} size={52} start={t(0, 0.35)} end={a} tex={'\\xrightarrow{\\text{two places later}}'} color={C.muted} />
      <TexAt x={1400} y={150} w={500} size={96} start={t(0, 0.35)} end={a} tex={fr('21', '13', '34')} />
      <Chip x={740} y={260} color={THIS} size={44} start={t(0, 0.65)} end={a}>top: less than ×3</Chip>
      <Chip x={400} y={415} color={BEF} size={44} start={t(1, 0.15)} end={a}>bottom: ≥ ×2.5</Chip>
      <Chip x={1190} y={415} color={AFT} size={44} start={t(1, 0.3)} end={a}>bottom: ≥ ×2.5</Chip>
      <TexAt x={960} y={490} w={1200} size={60} start={t(1, 0.6)} end={a} tex={'2.5\\times2.5=6.25>6'} />
      <TexAt x={600} y={590} w={900} size={60} start={t(2, 0.15)} end={a} tex={'\\dfrac{<3}{>6}\\ <\\ \\dfrac{3}{6}=\\dfrac{1}{2}'} />
      <Card x={1000} y={600} w={860} start={t(2, 0.6)} end={a} border={C.green} size={40}>each fraction is less than half of the one two places before</Card>
      <Lbl x={160} y={120} start={t(3, 0.1)} size={64}>12¢ + 8¢ ≈ 20¢</Lbl>
      <Lbl x={160} y={230} start={t(3, 0.4)} size={52} color={C.ink}><span>next two: less than</span><Tex tex={'\\dfrac{1}{2}'} size={52} /><span>of 20¢</span></Lbl>
      <Lbl x={160} y={370} start={t(3, 0.7)} size={52} color={C.ink}><span>next two: less than</span><Tex tex={'\\dfrac{1}{4}'} size={52} /><span>of 20¢</span></Lbl>
      <Lbl x={160} y={500} start={t(3, 0.9)} size={60} color={C.muted}>…</Lbl>
      <Svg>
        <rect x={1200} y={120} width={440} height={440} fill="#fff" stroke={C.ink} strokeWidth={5} opacity={win(f, t(4, 0.05))} />
        {sq(0, 1200, 120, 220, 440, '', C.violet)}
        {sq(1, 1420, 120, 220, 220, '', C.blue)}
        {sq(2, 1420, 340, 110, 220, '', C.green)}
        {sq(3, 1530, 340, 110, 110, '', C.amber)}
        {sq(4, 1530, 450, 110, 110, '', C.red)}
      </Svg>
      <Cell cx={1310} cy={340} w={120} h={110} start={t(4, 0.24)} tex={'\\dfrac{1}{2}'} size={52} />
      <Cell cx={1530} cy={230} w={120} h={110} start={t(4, 0.38)} tex={'\\dfrac{1}{4}'} size={52} />
      <Cell cx={1475} cy={450} w={100} h={110} start={t(4, 0.52)} tex={'\\dfrac{1}{8}'} size={48} />
      <Lbl x={1420} y={590} w={500} start={t(4, 0.65)} size={44} color={C.muted}>never past a whole</Lbl>
      <Lbl x={160} y={620} w={1000} start={t(4, 0.7)} size={56} color={C.green}>the rest &lt; about 20¢</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => L(scene, i, x);
  return (
    <>
      <Bar blockAt={[0, 0, 0, 0, 0]} grayAt={-100} win={t(0, 0.35)} cross53={t(1, 0.35)} cross52={t(1, 0.6)} glow32={t(2, 0.5)} />
      <Lbl x={BX(1.3755) - 360} y={560} w={360} align="right" start={t(0, 0.55)} size={44} color={C.amber}>more than $1.37</Lbl>
      <Lbl x={BX(1.576)} y={560} w={360} start={t(0, 0.7)} size={44} color={C.amber}>less than $1.58</Lbl>
      <Lbl x={BX(1.667)} y={650} w={300} align="center" start={t(1, 0.3)} size={48} color={C.red}>≈ $1.67</Lbl>
      <Lbl x={BX(2) - 300} y={740} w={420} start={t(1, 0.6)} size={48} color={C.red}>5/2 = $2.50</Lbl>
      <Lbl x={BX(1.5)} y={120} w={200} align="center" start={t(2, 0.5)} size={56} color={C.green}>$1.50</Lbl>
      <Answer x={700} y={730} value="C" start={t(2, 1.0) - 8} chime={CHIME} />
    </>
  );
};
void [NEVER, kf, col, F1, F2, F3, Choices5, Svg];
