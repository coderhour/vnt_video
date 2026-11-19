import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import { Badge, Card, ChRow, Chime, DARKG, ERR, Eq, GRN, LET, MarkIcon, PVRow, ROLE, SLUG, Say, Struck, TICK, Tag, Tiles, VIO, Vis, W, tc } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Five tile columns shared by the place-value scenes. */
/** W with an offset (fraction of the line) and last-occurrence lookup. */
const Wo = (scene: Parameters<typeof W>[0], i: number, word: string, off: number) => {
  const t = scene.lines[i].text;
  return at(scene, i, Math.max(0, Math.min(0.97, t.lastIndexOf(word) / t.length + off)));
};
const CX = [530, 815, 1085, 1355, 1625];
const row5 = (cx: number, gap: number) => [-2, -1, 0, 1, 2].map((k) => cx + k * gap);

const P1 = 'Take a five-digit number N. Reverse its digits to get R.';
const P2 = 'What is the largest whole number that divides N − R for every five-digit N?';

/** The question card: P1, then P2 when `p2` frame is reached. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; p2?: number; marks?: number[]; pad?: string }> = ({ x, y, w, size, p2 = 0, marks, pad }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: pad ?? '22px 36px' }}>
      <div>
        {marks ? (
          <>
            Take a <Mark on={marks[0]}>five-digit</Mark> number N. <Mark on={marks[1]}>Reverse</Mark> its digits to get R.
          </>
        ) : P1}
      </div>
      <div style={{ opacity: ease(f, p2, 12), height: f < p2 - 1 ? 0 : undefined, overflow: 'hidden', marginTop: 6 }}>
        {marks ? (
          <>
            What is the <Mark on={marks[2]}>largest</Mark> whole number that divides N − R for <Mark on={marks[3]}>every</Mark> <span style={{ whiteSpace: 'nowrap' }}>five-digit</span> N?
          </>
        ) : P2}
      </div>
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const xs = row5(960, 185);
  const flipAt = Math.round(L * 0.1);
  return (
    <Bg>
      <Tiles xs={xs} y={400} s={150} labels={['1', '2', '3', '4', '5']} start={0} stag={0} flip={[flipAt, 40]} />
      <Eq x={960} y={150} center start={flipAt + 20} tex="12345" size={64} color={C.muted} />
      <Eq x={960} y={580} center start={Math.round(L * 0.3)} tex="12345 - 54321" size={104} />
      <Say x={960} y={740} center start={Math.round(L * 0.68)} size={72} color={VIO} weight={900}>
        <Tex tex="= \; ? \times \cdots" size={80} color={VIO} />
      </Say>
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const nx = row5(510, 130);
  const rx = row5(1440, 130);
  return (
    <Bg>
      <QCard x={120} y={150} w={1680} size={44} p2={0} marks={[W(scene, 0, 'five-digit'), W(scene, 0, 'Reverse'), W(scene, 1, 'largest'), W(scene, 1, 'every')]} />
      <Say x={25} y={470} start={a(0, 0.35)} size={60} color={C.ink} weight={900}><Tex tex="N =" size={60} /></Say>
      <Tiles xs={nx} y={500} s={110} labels={['1', '2', '3', '4', '5']} start={a(0, 0.35)} stag={5} />
      <Say x={920} y={470} start={a(0, 0.65)} size={60} color={C.ink} weight={900}><Tex tex="R =" size={60} /></Say>
      <Tiles xs={rx} y={500} s={110} labels={['1', '2', '3', '4', '5']} order={[4, 3, 2, 1, 0]} start={a(0, 0.65)} stag={5} />
      <ChRow x={150} y={640} start={() => 2} read={(i) => W(scene, 2, ['Choice A', 'B is', 'C is', 'D is', 'and E'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const nx = row5(520, 130);
  const rx = row5(1400, 130);
  return (
    <Bg>
      <Vis b={a(1, 0)}>
        <Card x={260} y={170} w={1400} start={a(0, 0.05)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', padding: '16px 24px' }}>
          one number that divides <Tex tex="N - R" size={54} /> for <span style={{ color: VIO }}>EVERY</span> <Tex tex="N" size={54} />
        </Card>
        {[0, 1, 2].map((i) => (
          <Say key={i} x={400 + i * 290} y={400} center start={a(0, 0.4 + 0.12 * i)} weight={900}>
            <div style={{ background: C.card, borderRadius: 22, padding: '8px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><Tex tex="N - R" size={60} /></div>
          </Say>
        ))}
        <Say x={1190} y={395} center start={a(0, 0.65)} size={72} color={VIO}>→</Say>
        <Say x={1440} y={400} center start={a(0, 0.7)} weight={900}>
          <div style={{ background: C.violetSoft, border: `6px solid ${VIO}`, borderRadius: 26, padding: '6px 34px' }}><Tex tex="\div \, ?" size={80} color={VIO} /></div>
        </Say>
      </Vis>
      <Vis a={a(1, 0.02)}>
        <Eq x={520} y={190} center start={a(1, 0.2)} tex="10000" size={72} />
        <Eq x={1400} y={190} center start={a(1, 0.5)} tex="00001" size={72} />
        <Tiles xs={nx} y={400} s={110} labels={['1', '0', '0', '0', '0']} start={a(1, 0.05)} stag={4} />
        <Say x={960} y={360} center start={a(1, 0.2)} size={80} color={C.muted}>→</Say>
        <Tiles xs={rx} y={400} s={110} labels={['1', '0', '0', '0', '0']} order={[4, 3, 2, 1, 0]} start={a(1, 0.5)} stag={4} dim={(r, f) => (r === 0 ? 1 : 1 - 0.7 * ease(f, a(1, 0.78), 12))} />
        <Say x={1400} y={520} center start={a(1, 0.85)} size={80} color={VIO} weight={900}><Tex tex="= 1" size={90} color={VIO} /></Say>
      </Vis>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={150} w={1160} size={42} p2={0} pad="20px 30px" />
    <ChRow x={100} y={470} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-setup ----------
const CellRow: React.FC<{ y: number; label: string; terms: string[]; roles: number[]; starts: number[]; size?: number; strike?: Record<number, number>; fadeAt?: Record<number, number>; strikeColor?: string }> = ({ y, label, terms, roles, starts, size = 60, strike = {}, fadeAt = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={190} y={y} start={starts[0]} tex={label} size={size} />
      {terms.map((t, i) => {
        const fo = fadeAt[i] === undefined ? 1 : 1 - 0.8 * ease(f, fadeAt[i], 12);
        return (
          <div key={i}>
            <div style={{ opacity: fo }}>
              <Eq x={CX[i]} y={y} center start={starts[i]} tex={tc(roles[i], t)} size={size} strike={strike[i]} />
            </div>
            {i > 0 && <Eq x={(CX[i - 1] + CX[i]) / 2} y={y} center start={starts[i]} tex="+" size={size} />}
          </div>
        );
      })}
    </>
  );
};
const NTERMS = ['10000a', '1000b', '100c', '10d', 'e'];
const RTERMS = ['10000e', '1000d', '100c', '10b', 'a'];

const Setup: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L0 = scene.lines[0].text;
  const letterAt = (k: number) => a(0, (L0.indexOf(`${LET[k]}${k < 4 ? ',' : '.'}`) / L0.length) * 0.98);
  return (
    <Bg>
      <Tiles xs={CX} y={270} s={130} labels={LET} start={a(0, 0.3)} stag={0} flip={[a(2, 0.05), 50]} />
      <PVRow xs={CX} y={350} start={a(1, 0.02)} fade={[a(2, 0.05), a(2, 0.05) + 55]} />
      <CellRow y={470} label="N =" terms={NTERMS} roles={[0, 1, 2, 3, 4]} size={54}
        starts={[W(scene, 1, 'ten thousand a'), W(scene, 1, 'one thousand b'), W(scene, 1, 'one hundred c'), W(scene, 1, 'ten d'), Wo(scene, 1, 'plus e', -0.06)]} />
      <CellRow y={610} label="R =" terms={RTERMS} roles={[4, 3, 2, 1, 0]} size={54}
        starts={[W(scene, 2, 'ten thousand e'), W(scene, 2, 'one thousand d'), W(scene, 2, 'one hundred c'), W(scene, 2, 'ten b'), Wo(scene, 2, 'plus a', -0.06)]} />
      <div style={{ display: 'none' }}>{letterAt(0)}</div>
    </Bg>
  );
};

// ---------- sol1-subtract ----------
const KEY = `N - R = ${tc(0, '9999')}(${tc(0, 'a')} - ${tc(4, 'e')}) + ${tc(1, '990')}(${tc(1, 'b')} - ${tc(3, 'd')})`;
const Subtract: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const Y = [125, 205];
  const ring = (cols: number[], role: number, from: number, to: number) =>
    cols.map((c, k) => {
      const o = ease(f, from, 8) * (1 - ease(f, to, 10));
      return o < 0.01 ? null : <div key={`${c}${k}`} style={{ position: 'absolute', left: CX[c] - 110, top: Y[k] - 6, width: 220, height: 78, borderRadius: 26, border: `6px solid ${ROLE[role]}`, opacity: o }} />;
    });
  return (
    <Bg>
      <CellRow y={Y[0]} label="N =" terms={NTERMS} roles={[0, 1, 2, 3, 4]} size={54} starts={[0, 0, 0, 0, 0]} fadeAt={{ 2: a(0, 0.7) }} />
      <CellRow y={Y[1]} label="R =" terms={RTERMS} roles={[4, 3, 2, 1, 0]} size={54} starts={[0, 0, 0, 0, 0]} fadeAt={{ 2: a(0, 0.7) }} />
      <Tag x={CX[2] - 70} y={285} start={a(0, 0.75)} end={a(1, 0)} color={C.muted} size={40}>cancels</Tag>
      {ring([0, 4], 0, a(1, 0.1), a(2, 0))}
      {ring([4, 0], 4, a(2, 0.1), a(3, 0))}
      {ring([1, 3], 1, a(3, 0.1), a(4, 0))}
      {ring([3, 1], 3, a(3, 0.4), a(4, 0))}
      <Eq x={420} y={310} start={a(1, 0.15)} tex={`${tc(0, '10000a')} - ${tc(0, 'a')} = ${tc(0, '9999a')}`} size={60} />
      <Eq x={420} y={395} start={a(2, 0.3)} tex={`${tc(4, 'e')} - ${tc(4, '10000e')} = ${tc(4, '-9999e')}`} size={60} />
      <Eq x={420} y={480} start={a(3, 0.3)} tex={`${tc(1, '1000b')} - ${tc(1, '10b')} = ${tc(1, '990b')}`} size={60} />
      <Eq x={420} y={565} start={a(3, 0.5)} tex={`${tc(3, '10d')} - ${tc(3, '1000d')} = ${tc(3, '-990d')}`} size={60} />
      <Eq x={1250} y={525} start={a(3, 0.75)} tex="1000 - 10 = 990" size={52} color={C.muted} />
      <Card x={240} y={690} w={1440} start={a(4, 0.25)} color={VIO} style={{ padding: '4px 30px', textAlign: 'center', borderRadius: 24 }}>
        <Tex tex={KEY} size={62} />
      </Card>
    </Bg>
  );
};

// ---------- sol1-factor ----------
const Factor: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={240} y={150} w={1440} start={0} color={VIO} style={{ padding: '4px 30px', textAlign: 'center', borderRadius: 24 }}>
        <Tex tex={KEY} size={62} />
      </Card>
      <Eq x={420} y={340} start={a(0, 0.3)} tex={`9999 = ${tc(1, '99')} \\times 101`} size={68} />
      <Eq x={420} y={470} start={a(1, 0.15)} tex={`990 = ${tc(1, '99')} \\times 10`} size={68} />
      <Eq x={420} y={610} start={a(2, 0.2)} tex={`N - R = ${tc(1, '\\boxed{99}')} \\times \\left[\\, 101(a - e) + 10(b - d) \\,\\right]`} size={64} />
      <Tag x={420} y={730} start={a(2, 0.55)} color={VIO}>always a multiple of 99</Tag>
    </Bg>
  );
};

// ---------- sol1-largest ----------
const Largest: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const x1 = row5(330 + 216, 108);
  const end = a(5, 0.98);
  const g6 = a(6, 0);
  const zeroDim = (r: number, f: number) => (r === 0 ? 1 : 1 - 0.7 * ease(f, a(1, 0.45), 12));
  const answerAt = W(scene, 6, 'ninety-nine!');
  return (
    <Bg>
      <Vis b={g6}>
        <Say x={960} y={140} center start={a(0, 0.05)} size={68} weight={900}>Is <span style={{ color: VIO }}>99</span> the LARGEST?</Say>
        <Tag x={50} y={270} start={a(0, 0.5)} size={44}>Test 1</Tag>
        <Tag x={50} y={450} start={a(0, 0.65)} size={44}>Test 2</Tag>
        <Tiles xs={x1} y={320} s={96} labels={['1', '0', '0', '0', '0']} start={a(1, 0.02)} stag={3} flip={[W(scene, 1, 'Reverse'), 36]} dim={zeroDim} />
        <Eq x={880} y={282} start={a(1, 0.5)} tex={`10000 - 1 = 9999 = ${tc(1, '99')} \\times 101`} size={54} />
        <Tiles xs={x1} y={500} s={96} labels={['1', '1', '0', '0', '1']} start={a(2, 0.02)} stag={3} flip={[W(scene, 2, 'Reverse'), 36]} />
        <Eq x={880} y={440} start={a(2, 0.6)} tex="R = 10011" size={54} />
        <Eq x={880} y={520} start={a(3, 0.45)} tex={`11001 - 10011 = 990 = ${tc(1, '99')} \\times 10`} size={54} />
        <Eq x={330} y={640} start={a(4, 0.45)} end={a(5, 0)} tex={`9999 - ${tc(1, '10 \\times 990')}`} size={66} />
        <Eq x={330} y={640} start={a(5, 0.02)} tex={`9999 - ${tc(1, '10 \\times 990')} = ${tc(1, '\\boxed{99}')}`} size={66} />
        <Tag x={330} y={760} start={a(5, 0.5)} color={VIO} size={44}>nothing bigger than 99 can work</Tag>
      </Vis>
      <Vis a={g6}>
        <ChRow x={340} y={330} size={64} start={() => g6 + 2} good={answerAt - 6} />
        <Confetti x={960} y={600} start={answerAt - 6} seed={7} />
        <Badge x={960} y={640} value="99" start={answerAt - 6} />
      </Vis>
      <Chime at={a(6, 0.9)} />
      <div style={{ display: 'none' }}>{end}</div>
    </Bg>
  );
};

// ---------- sol2 ----------
const SignDot: React.FC<{ x: number; y: number; plus: boolean; start: number; size?: number }> = ({ x, y, plus, start, size = 46 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: plus ? GRN : VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.9, fontWeight: 900, lineHeight: 1, opacity: o, transform: `scale(${o})` }}>
      {plus ? '+' : '−'}
    </div>
  );
};

const Hdr: React.FC<{ x: number; start: number; color: string; text: string; tc2: string }> = ({ x, start, color, text, tc2 }) => (
  <Card x={x} y={118} w={880} start={start} color={color} style={{ padding: '2px 20px', textAlign: 'center', fontSize: 46, fontWeight: 900, color: tc2, borderRadius: 24 }}>{text}</Card>
);
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const lx = [0, 1, 2, 3, 4].map((i) => 120 + i * 78);
  const rx = [0, 1, 2, 3, 4].map((i) => 1090 + i * 92);
  const g8 = a(8, 0);
  const plusSlot = (s: number) => s % 2 === 0;
  return (
    <Bg>
      <Vis b={g8}>
        <Hdr x={60} start={a(0, 0.2)} color={VIO} text="Rule of 9" tc2={VIO} />
        <Hdr x={980} start={a(0, 0.5)} color={GRN} text="Rule of 11" tc2={DARKG} />

        {/* left: rule of 9 */}
        <Eq x={110} y={212} start={a(1, 0.3)} tex="10 = 9 + 1" size={52} />
        <Eq x={110} y={274} start={a(1, 0.5)} tex="100 = 99 + 1" size={52} />
        <Eq x={110} y={336} start={a(1, 0.7)} tex="1000 = 999 + 1" size={52} />
        <Card x={60} y={416} w={880} start={a(2, 0.25)} style={{ fontSize: 40, fontWeight: 800, padding: '10px 24px', textAlign: 'center', lineHeight: 1.25 }}>number − (sum of its digits)<br />= a multiple of 9</Card>
        <Tiles xs={lx} y={600} s={70} labels={LET} start={a(3, 0.0)} stag={3} />
        <Tiles xs={lx} y={685} s={70} labels={LET} order={[4, 3, 2, 1, 0]} start={a(3, 0.1)} stag={3} />
        <Eq x={510} y={562} start={a(3, 0.2)} tex="a + b + c + d + e" size={46} strike={a(3, 0.62)} />
        <Eq x={510} y={647} start={a(3, 0.3)} tex="e + d + c + b + a" size={46} strike={a(3, 0.62)} />
        <Check x={110} y={745} start={a(3, 0.8)}><span style={{ fontSize: 44 }}>9 divides <Tex tex="N - R" size={46} /></span></Check>

        {/* right: rule of 11 */}
        <Vis a={a(4, 0.2)} b={a(5, 0)}>
          <Eq x={1030} y={212} start={a(4, 0.35)} tex="10 = 11 - 1" size={52} />
          <Eq x={1030} y={274} start={a(4, 0.55)} tex="100 = 99 + 1" size={52} />
          <Tag x={1030} y={350} start={a(4, 0.75)} color={VIO} size={42}>−1, +1 take turns</Tag>
        </Vis>
        {[4, 3, 2, 1, 0].map((s, k) => (
          <SignDot key={s} x={rx[s]} y={240} plus={plusSlot(s)} start={a(5, 0.3 + 0.12 * k)} />
        ))}
        <Tiles xs={rx} y={310} s={76} labels={LET} start={a(5, 0.05)} stag={3} />
        <Card x={980} y={375} w={880} start={a(6, 0.3)} style={{ fontSize: 40, fontWeight: 800, padding: '10px 24px', textAlign: 'center', lineHeight: 1.25 }}>number − alternating sum<br />= a multiple of 11</Card>
        {[4, 3, 2, 1, 0].map((s, k) => (
          <SignDot key={s} x={rx[s]} y={540} plus={plusSlot(s)} start={a(7, 0.15 + 0.06 * k)} />
        ))}
        <Tiles xs={rx} y={610} s={76} labels={LET} order={[4, 3, 2, 1, 0]} start={a(7, 0.05)} stag={3} ring={[0, 4]} />
        <Eq x={1000} y={672} start={a(7, 0.55)} tex="e - d + c - b + a = a - b + c - d + e" size={44} />
        <Check x={1030} y={755} start={a(7, 0.85)}><span style={{ fontSize: 44 }}>11 divides <Tex tex="N - R" size={46} /></span></Check>
        <Say x={1640} y={758} start={a(7, 0.6)} size={46} color={DARKG}>same!</Say>
      </Vis>
      <Vis a={g8} b={a(9, 0)}>
        <Eq x={960} y={250} center start={a(8, 0.3)} tex={`9 \\times 11 = ${tc(1, '\\boxed{99}')}`} size={110} />
        <Say x={960} y={440} center start={a(8, 0.5)} size={54} color={C.muted}>share no factor except 1</Say>
      </Vis>
      <Vis a={a(9, 0)}>
        <Eq x={960} y={170} center start={0} tex={`9 \\times 11 = ${tc(1, '\\boxed{99}')}`} size={84} />
        <Say x={560} y={350} center start={a(9, 0.15)} size={50} color={DARKG}>Test 1 ✓</Say>
        <Say x={1360} y={350} center start={a(9, 0.3)} size={50} color={DARKG}>Test 2 ✓</Say>
        <Card x={260} y={480} w={1400} start={a(9, 0.55)} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '14px 20px' }}>
          Know the rules? Skip the algebra.
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; w: number; start: number; letter: string; value: string; note: string; children?: React.ReactNode }> = ({ x, w, start, letter, value, note, children }) => (
  <Card x={x} y={165} w={w} start={start} color={ERR} style={{ height: 520, padding: '14px 18px', textAlign: 'center', borderRadius: 26 }}>
    <div style={{ position: 'absolute', right: -14, top: -22 }}><MarkIcon ok={false} size={56} start={start + 6} /></div>
    <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>Choice {letter}</div>
    <div style={{ fontSize: 100, fontWeight: 900, color: ERR, lineHeight: 1.05 }}>{value}</div>
    <div style={{ fontSize: 38, fontWeight: 800, marginTop: 6 }}>{note}</div>
    {children}
  </Card>
);
const Fade: React.FC<{ at: number; mt?: number; children: React.ReactNode }> = ({ at: t, mt = 16, children }) => {
  const f = useCurrentFrame();
  return <div style={{ marginTop: mt, opacity: ease(f, t, 12), whiteSpace: 'nowrap' }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TrapCard x={30} w={380} start={a(0, 0.05)} letter="A" value="9" note="digit-sum rule only">
        <Fade at={a(0, 0.55)} mt={20}>
          <div style={{ fontSize: 36, fontWeight: 700, color: C.muted }}>9 divides, but</div>
          <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginBottom: 8 }}>not the largest</div>
          <Tex tex="99 = 9 \times 11" size={48} />
        </Fade>
      </TrapCard>
      <TrapCard x={425} w={380} start={a(1, 0.05)} letter="B" value="11" note="alternating-sum rule only" />
      <TrapCard x={820} w={520} start={a(2, 0.05)} letter="D" value="101" note="bigger factor of 9999">
        <Fade at={a(2, 0.2)}><Tex tex="9999 = 99 \times \boxed{101}" size={48} /></Fade>
        <Fade at={a(2, 0.6)}><Tex tex="990 \div 101" size={48} /></Fade>
        <Fade at={a(2, 0.6)} mt={4}><span style={{ fontSize: 38, fontWeight: 800, color: ERR }}>not a whole number</span></Fade>
      </TrapCard>
      <TrapCard x={1355} w={535} start={a(3, 0.05)} letter="E" value="9999" note="only tested 10000">
        <Fade at={a(3, 0.25)}><Tex tex="10000 - 1 = 9999" size={48} /></Fade>
        <Fade at={a(3, 0.6)}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}><Tex tex="11001" size={56} color={ERR} /><MarkIcon ok={false} size={48} start={a(3, 0.6)} /></span></Fade>
      </TrapCard>
      <Card x={100} y={725} w={1720} start={a(4, 0.1)} color={GRN} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '10px 20px' }}>
        <span style={{ color: DARKG }}>1.</span> Place value: what ALWAYS divides. <span style={{ color: DARKG, marginLeft: 20 }}>2.</span> Test examples: nothing bigger.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const V4 = [0, 1, 2, 3].map((i) => 585 + i * 250);
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={160} y={150} w={1600} start={a(0, 0.05)} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>
        Now with <span style={{ color: VIO, fontWeight: 900 }}>FOUR</span>-digit numbers. What is the largest number that always divides <Tex tex="N - R" size={54} />?
      </Card>
      <Tiles xs={V4} y={560} s={130} labels={['a', 'b', 'c', 'd']} start={a(0, 0.3)} stag={4} flip={[a(0, 0.55), 40]} />
      <Say x={370} y={520} start={a(0, 0.3)} end={a(0, 0.55) + 30} size={60}><Tex tex="N =" size={60} /></Say>
      <Say x={370} y={520} start={a(0, 0.55) + 36} size={60}><Tex tex="R =" size={60} /></Say>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1160} start={0} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>
      Four-digit numbers: what is the largest number that always divides <Tex tex="N - R" size={48} />?
    </Card>
    <Tiles xs={[0, 1, 2, 3].map((i) => 280 + i * 190)} y={520} s={120} labels={['a', 'b', 'c', 'd']} start={4} stag={3} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const tx = [0, 1, 2, 3].map((i) => 200 + i * 190);
  const ty = [0, 1, 2, 3].map((i) => 190 + i * 110);
  const g3 = a(3, 0);
  const end5 = a(5, 0.9);
  const bx = [0, 1, 2, 3, 4].map((i) => 230 + i * 100);
  const answerAt = W(scene, 5, 'nine!', true);
  return (
    <Bg>
      <Vis b={g3}>
        <Tiles xs={tx} y={290} s={120} labels={['a', 'b', 'c', 'd']} start={4} stag={3} />
        <PVRow xs={tx} y={365} start={a(0, 0.1)} vals={['1000', '100', '10', '1']} />
        <Eq x={1000} y={215} start={a(0, 0.35)} tex={`${tc(0, 'a')}, ${tc(3, 'd')}:\\; 1000 - 1 = 999`} size={52} />
        <Eq x={1000} y={320} start={a(0, 0.7)} tex={`${tc(1, 'b')}, ${tc(2, 'c')}:\\; 100 - 10 = 90`} size={52} />
        <Eq x={200} y={470} start={a(1, 0.3)} tex={`N - R = 999(${tc(0, 'a')} - ${tc(3, 'd')}) + 90(${tc(1, 'b')} - ${tc(2, 'c')})`} size={64} />
        <Eq x={200} y={580} start={a(2, 0.05)} tex="999 = 9 \times 111" size={60} />
        <Eq x={200} y={670} start={a(2, 0.25)} tex="90 = 9 \times 10" size={60} />
        <Tag x={920} y={625} start={a(2, 0.65)} color={VIO}>9 always divides</Tag>
      </Vis>
      <Vis a={g3 - 2}>
        <Tag x={50} y={190} start={a(3, 0.05)} size={44}>Test 1</Tag>
        <Tiles xs={bx.slice(0, 4).map((x) => x + 300)} y={230} s={96} labels={['1', '0', '0', '0']} start={a(3, 0.05)} stag={3} flip={[W(scene, 3, 'flips'), 30]} dim={(r, f) => (r === 0 ? 1 : 1 - 0.7 * ease(f, W(scene, 3, 'flips') + 20, 12))} />
        <Eq x={1000} y={195} start={a(3, 0.6)} tex="1000 - 1 = 999" size={56} />
        <Tag x={50} y={350} start={a(4, 0.05)} size={44}>Test 2</Tag>
        <Tiles xs={bx.slice(0, 4).map((x) => x + 300)} y={390} s={96} labels={['1', '1', '0', '1']} start={a(4, 0.05)} stag={3} flip={[W(scene, 4, 'flips'), 30]} />
        <Eq x={1000} y={355} start={a(4, 0.55)} tex="1101 - 1011 = 90" size={56} />
        <Eq x={200} y={560} start={a(5, 0.25)} tex="999 - 11 \times 90 = 9" size={72} />
        <Confetti x={1400} y={720} start={answerAt - 6} seed={5} />
        <Badge x={1500} y={660} value="9" start={answerAt - 6} />
      </Vis>
      <Chime at={end5} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={170} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', padding: '16px 30px' }}>
      <div>Place value → the factor every part shares</div>
      <div style={{ marginTop: 6 }}>
        <Tex tex={`\\boxed{${tc(0, '9999')}(a - e) + ${tc(1, '990')}(b - d)}`} size={62} />
      </div>
    </Card>
    <Card x={160} y={470} w={1600} start={at(scene, 0, 0.6)} color={GRN} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', padding: '16px 30px' }}>
      Test examples → nothing bigger
    </Card>
    <SignOff start={at(scene, 1, 0.1)} text="Go flip some numbers!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-subtract': Subtract,
  'sol1-factor': Factor,
  'sol1-largest': Largest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: flip it, subtract ----------
export const Thumb: React.FC = () => {
  const tile = (x: number, y: number, r: number, label: string) => (
    <g key={`${x}${y}`}>
      <rect x={x - 52} y={y - 52} width={104} height={104} rx={22} fill={ROLE[r]} />
      <text x={x} y={y + 4} fill="#fff" fontSize={68} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{label}</text>
    </g>
  );
  const xs = [0, 1, 2, 3, 4].map((i) => 70 + i * 135);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Flip It.', 'Subtract.', <span key="a" style={{ color: ERR }}>Divides?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {[1, 2, 3, 4, 5].map((d, i) => tile(xs[i], 100, i, String(d)))}
        {[5, 4, 3, 2, 1].map((d, i) => tile(xs[i], 330, 4 - i, String(d)))}
        <path d="M 640 150 Q 690 215 640 280" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <path d="M 618 262 L 640 284 L 666 268" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <text x={340} y={510} fill={C.ink} fontSize={60} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">12345 − 54321 = ?</text>
      </svg>
    </ThumbFrame>
  );
};
