import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { B, CC, CHIME, Card, Chip, Choices5, col, Grid, Lbl, NEVER, PAIRS, QCard, R, ROWS, rowY, S, Svg, TableHead, TableRow, TexAt, TICK, win, GX, GY } from './parts';
import { C } from '../../lib/theme';

const L = at;
const EQ = 'x^2-bx+c=0';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const o = ease(f, l1, 12);
  const box = (x: number, t: string) => (
    <div style={{ position: 'absolute', left: x, top: 560, width: 190, height: 190, borderRadius: 36, background: '#fff', border: `6px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.violet, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>{t}</div>
  );
  return (
    <>
      <Svg><Grid /></Svg>
      <Lbl x={GX(50)} y={165} w={560} align="center" size={50} color={C.muted} start={0}>10,000 equations</Lbl>
      <TexAt x={540} y={270} w={900} size={80} start={4} tex={EQ} />
      <TexAt x={540} y={410} w={900} size={56} start={L(scene, 0, 0.55)} tex={`\\text{one root}=(\\text{other root})^2`} color={R} />
      {box(110, '2')}
      {box(660, '9')}
      <div style={{ position: 'absolute', left: 300, top: 560, width: 360, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: C.red, opacity: o }}>?</div>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.5), L(scene, 1, 0.35), L(scene, 2, 0.55), L(scene, 3, 0.2)];
  return (
    <>
      <QCard x={110} y={130} w={1700} size={52} marks={marks} />
      <Choices5 x={330} y={560} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <TexAt x={960} y={190} w={1000} size={80} start={0} end={l1} tex={EQ} />
      <Lbl x={960} y={330} w={1000} align="center" size={52} color={C.violet} start={L(scene, 0, 0.5)} end={l1}>a root makes this true</Lbl>
      <TexAt x={960} y={190} w={1000} size={80} start={l1} tex={'x^2-6x+8=0'} />
      <TexAt x={960} y={320} w={1200} size={60} start={L(scene, 1, 0.2)} tex={`2^2-6\\cdot 2+8=0\\ \\checkmark`} />
      <TexAt x={960} y={420} w={1200} size={60} start={L(scene, 1, 0.38)} tex={`4^2-6\\cdot 4+8=0\\ \\checkmark`} />
      <Chip x={640} y={560} color={R} solid size={64} start={L(scene, 1, 0.5)}>root 2</Chip>
      <Chip x={1010} y={560} color={S} solid size={64} start={L(scene, 1, 0.55)}>root 4</Chip>
      <TexAt x={960} y={690} w={1000} size={72} start={L(scene, 1, 0.75)} tex={`${col(S, '4')}=${col(R, '2')}^2`} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={135} w={1050} size={48} />
    <Choices5 x={90} y={560} />
    <Countdown scene={scene} seconds={5} x={1500} y={580} tick={TICK} />
  </>
);

// ============================================================ sol1-link
export const SolLink: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <Lbl x={160} y={190} w={560} size={52} color={C.muted} start={0} strike>10,000 equations</Lbl>
      <TexAt x={1260} y={170} w={900} size={60} start={L(scene, 0, 0.45)} tex={`\\text{roots }${col(R, 'r')},${col(S, 's')}\\ \\longrightarrow\\ ${col(B, 'b')},\\ ${col(CC, 'c')}`} />
      <TexAt x={960} y={290} w={900} size={72} start={l1} tex={`(x-${col(R, 'r')})(x-${col(S, 's')})=0`} />
      <TexAt x={640} y={420} w={1000} size={64} start={l2} tex={`x^2-${col(B, '(r+s)')}x+${col(CC, 'rs')}=0`} />
      <TexAt x={640} y={520} w={1000} size={64} start={l2 + 12} tex={`x^2-${col(B, 'b')}x+${col(CC, 'c')}=0`} />
      <Chip x={1230} y={410} color={B} size={56} start={L(scene, 2, 0.5)}>b = r + s</Chip>
      <Chip x={1230} y={510} color={CC} size={56} start={L(scene, 2, 0.7)}>c = r · s</Chip>
      <TexAt x={960} y={625} w={1500} size={72} start={L(scene, 3, 0.25)} tex={`${col(B, 'b')}=${col(R, 'r')}+${col(S, 'r^2')}`} />
      <TexAt x={960} y={715} w={1500} size={72} start={L(scene, 3, 0.55)} tex={`${col(CC, 'c')}=${col(R, 'r')}\\cdot ${col(S, 'r^2')}=r^3`} />
    </>
  );
};

// ============================================================ sol1-list
export const SolList: SceneComponent = ({ scene }) => {
  const t = [L(scene, 1, 0.5), L(scene, 2, 0.1), L(scene, 2, 0.55), L(scene, 3, 0.3), L(scene, 4, 0.2)];
  const d = [L(scene, 1, 0.65), L(scene, 2, 0.35), L(scene, 2, 0.8), L(scene, 3, 0.55), L(scene, 4, 0.45)];
  return (
    <>
      <Svg><Grid dots={d} /></Svg>
      <TexAt x={560} y={150} w={900} size={56} start={L(scene, 0, 0.3)} tex={`c=r^3\\ge 1\\ \\to\\ r>0`} />
      <TableHead y={250} start={L(scene, 0, 0.6)} />
      {ROWS.map((r, i) => <TableRow key={i} y={rowY(i)} row={{ ...r, start: t[i] }} />)}
      <Lbl x={110} y={780} w={900} size={40} color={C.muted} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)}>x² − 2x + 1 = (x − 1)², roots 1 and 1</Lbl>
      <Lbl x={110} y={780} w={900} size={44} color={C.red} start={L(scene, 4, 0.6)}>125 &gt; 100</Lbl>
    </>
  );
};

// ============================================================ sol1-gap
export const SolGap: SceneComponent = ({ scene }) => {
  const l = (i: number, x = 0) => L(scene, i, x);
  return (
    <>
      <Chip x={100} y={170} color={S} solid size={48} start={0}>4 pairs so far</Chip>
      <Lbl x={760} y={170} w={500} size={72} color={R} start={l(0, 0.42)} end={NEVER}>r = whole?</Lbl>
      <Lbl x={1260} y={190} w={600} size={44} color={C.muted} start={l(0, 0.75)}>fraction? messy root?</Lbl>
      <TexAt x={520} y={310} w={900} size={56} start={l(1, 0.4)} tex={`b=r+${col(S, 'r^2')}\\ \\to\\ ${col(S, 'r^2')}=b-r`} />
      <TexAt x={520} y={430} w={900} size={60} start={l(2, 0.35)} tex={`r^3=br-${col(S, 'r^2')}`} />
      <TexAt x={520} y={550} w={900} size={60} start={l(3, 0.3)} tex={`r^3=br-${col(S, '(b-r)')}`} />
      <TexAt x={1400} y={310} w={900} size={60} start={l(3, 0.6)} tex={`c=br+r-b`} />
      <TexAt x={1400} y={410} w={900} size={60} start={l(4, 0.15)} tex={`c+b=r(b+1)`} />
      <TexAt x={1400} y={510} w={900} size={72} start={l(4, 0.4)} tex={`r=\\dfrac{b+c}{b+1}`} box={R} />
      <TexAt x={1400} y={760} w={900} size={52} start={l(4, 0.75)} tex={`(6,8):\\ 14/7=2\\ \\checkmark`} color={C.green} />
    </>
  );
};

// ============================================================ sol1-whole
export const SolWhole: SceneComponent = ({ scene }) => {
  const l3 = L(scene, 3, 0);
  const rows = [0, 1, 2, 3].map((i) => ({ ...ROWS[i], start: L(scene, 3, 0.1 + 0.15 * i) }));
  return (
    <>
      <TexAt x={1450} y={150} w={900} size={72} start={0} tex={`r=\\dfrac{b+c}{b+1}`} box={R} />
      <TexAt x={460} y={170} w={700} size={64} start={L(scene, 0, 0.15)} end={l3} tex={`r=\\dfrac52\\ ?`} />
      <Lbl x={640} y={225} w={400} size={44} color={C.muted} start={L(scene, 0, 0.5)} end={l3}>for example</Lbl>
      <TexAt x={700} y={400} w={1300} size={54} start={L(scene, 1, 0.1)} end={l3} tex={`\\left(\\dfrac52\\right)^3=\\dfrac{5\\cdot5\\cdot5}{2\\cdot2\\cdot2}=\\dfrac{125}{8}`} />
      <Lbl x={700} y={575} w={1300} align="center" size={44} color={C.muted} start={L(scene, 1, 0.6)} end={l3}>no shared factor before, none after</Lbl>
      <TexAt x={960} y={660} w={1500} size={60} start={L(scene, 2, 0.2)} end={l3} tex={`${col(CC, 'r^3=c')},\\ \\text{a whole number}\\ \\to\\ r\\text{ is whole}`} />
      <TableHead y={270} start={l3} />
      {rows.map((r, i) => <TableRow key={i} y={rowY(i, 360)} row={r} />)}
      <Answer x={1500} y={560} value="C" start={L(scene, 3, 1)} chime={CHIME} />
      <Lbl x={1500} y={700} w={500} align="center" size={64} color={S} start={L(scene, 3, 1)}>4 pairs</Lbl>
    </>
  );
};

void [win, PAIRS, GY, Card];
