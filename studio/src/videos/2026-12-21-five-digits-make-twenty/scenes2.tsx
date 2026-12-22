import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Card, Chime, Chip, FillCard, JX4, JarRow, L, Lbl, Mk, QuestionCard, RED, SPARE, TICK, TexRow, XMark, tG, tR } from './parts';

// ============================================================ sol2
const BIN_Y = 130;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fills = [[10, 10, 0, 0, 0], [10, 0, 10, 0, 0], [10, 0, 0, 10, 0], [10, 0, 0, 0, 10]];
  const slide = ease(f, L(scene, 4, 0.3), 40);
  const n997 = f >= L(scene, 5, 0.3);
  return (
    <>
      <Card x={110} y={BIN_Y} w={800} h={500} size={50} start={L(scene, 0, 0.5)}>
        <div style={{ color: C.violet }}>{'exactly 1 jar over'}</div>
      </Card>
      <Card x={1010} y={BIN_Y} w={800} h={500} size={50} start={L(scene, 0, 0.7)} color={RED}>
        <div style={{ color: RED }}>{'exactly 2 jars over'}</div>
      </Card>
      <Lbl x={1410} y={BIN_Y + 90} w={700} align="center" size={96} weight={900} color={RED} start={L(scene, 2, 0.45)}>10</Lbl>
      <Lbl x={510} y={BIN_Y + 90} w={700} align="center" size={96} weight={900} start={L(scene, 3, 0.7)} end={L(scene, 5, 0.3)}>1001</Lbl>
      <Lbl x={510} y={BIN_Y + 90} w={700} align="center" size={96} weight={900} color={C.green} start={L(scene, 5, 0.3)}>997</Lbl>
      {fills.map((v, i) => {
        const sx = 190, ex = 1110;
        const x = sx + (ex - sx) * slide;
        return <FillCard key={i} x={x} y={BIN_Y + 215 + i * 64} w={400} h={60} vals={v} start={L(scene, 4, 0.1) + i * 5} size={48} color={RED} />;
      })}
      <TexRow x={110} y={640} tex={'1001-4=997'} size={64} start={L(scene, 5, 0.3)} end={L(scene, 7, 0)} />
      <TexRow x={900} y={640} tex={'997\\times5=4985'} size={64} start={L(scene, 5, 0.65)} end={L(scene, 7, 0)} />
      <TexRow x={960} y={722} w={1500} tex={'4985+10=4995'} size={76} start={L(scene, 6, 0.3)} end={L(scene, 7, 0)} />
      <TexRow x={960} y={690} w={1700} tex={tG('10{,}626-4995=5631')} size={100} start={L(scene, 7, 0.35)} end={L(scene, 8, 0)} />
      <Mk x={1650} y={700} ok start={L(scene, 7, 0.75)} size={80} end={L(scene, 8, 0)} />
      <Card x={160} y={650} w={1600} size={56} start={L(scene, 8, 0.2)} color={C.primary}>
        <div style={{ textAlign: 'center' }}>Overlaps slippery? Sort the bad cases into kinds.</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; tag: string; tex: string; note: string; start: number; end: number; extra?: React.ReactNode }> = ({ x, y, tag, tex, note, start, end, extra }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={800} h={250} size={44} start={start} end={end} color={RED}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ color: C.muted, fontSize: 44 }}>{tag}</span>
        <span style={{ color: RED, fontSize: 30 }}>✗</span>
      </div>
      <div style={{ marginTop: 8 }}>{extra ?? <TexIn tex={tex} />}</div>
      <div style={{ fontSize: 40, color: C.muted, marginTop: 6, opacity: ease(f, start + 12, 10) }}>{note}</div>
    </Card>
  );
};
import { Tex } from '../../lib/Tex';
const TexIn: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={56} />;

export const Traps: SceneComponent = ({ scene }) => {
  const end = L(scene, 4, 0);
  return (
    <>
      <TrapCard x={110} y={120} tag="E" tex={'10{,}626\\ \\text{= all fills}'} note="12 isn't a digit" start={L(scene, 0, 0.2)} end={end}
        extra={<span style={{ display: 'flex', alignItems: 'center', gap: 20 }}><TexIn tex={'10{,}626'} /><span style={{ fontSize: 40 }}>= all fills</span></span>} />
      <TrapCard x={1010} y={120} tag="B" tex={'10{,}626-5005=5621'} note="forgot to add back" start={L(scene, 1, 0.2)} end={end} />
      <TrapCard x={110} y={420} tag="D" tex={'5621+10+10=5641'} note="added back twice" start={L(scene, 2, 0.2)} end={end} />
      <TrapCard x={1010} y={420} tag="A" tex={'5621-10-10=5601'} note="took them away twice more" start={L(scene, 3, 0.2)} end={end} />
      <FillCard x={560} y={200} w={800} h={170} vals={[10, 10, 0, 0, 0]} start={L(scene, 4, 0.1)} size={84} color={C.ink} />
      <XMark cx={760} cy={285} size={120} start={L(scene, 4, 0.15)} />
      <XMark cx={895} cy={285} size={120} start={L(scene, 4, 0.3)} />
      <Chip x={720} y={440} start={L(scene, 4, 0.55)} color={C.green} solid size={64}>+1 back</Chip>
      <Lbl x={960} y={570} w={1200} align="center" size={52} color={C.muted} start={L(scene, 4, 0.6)}>removed 2×, back 1×</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={130} w={1600} size={48} start={0}>
      How many positive integers less than 10,000 have digits that add up to 21?
    </Card>
    <JarRow xs={JX4} counts={[6, 5, 5, 5]} start={L(scene, 0, 0.3)} stagger={2} capLabel />
    <Lbl x={1560} y={440} w={400} align="center" size={60} weight={900} start={L(scene, 0, 0.4)}>□□□□ → 21</Lbl>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={120} w={1180} size={46} start={0}>
      How many positive integers less than 10,000 have digits that add up to 21?
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => L(scene, i, x);
  const e = (i: number) => L(scene, i, 0);
  const flashes: [number, number][] = [0, 1, 2, 3].map((j) => [j, L(scene, 4, 0.15 + j * 0.2)]);
  const spare = Math.min(3, Math.floor(Math.max(0, f - L(scene, 5, 0.35)) / 26));
  return (
    <>
      {f < e(2) && <JarRow xs={JX4} counts={[6, 5, 5, 5]} start={0} stagger={1} end={e(2)} />}
      {f >= e(2) && f < e(5) && <JarRow xs={JX4} counts={[10, 0, 0, 0]} redAll={[0]} start={t(2, 0.1)} stagger={2} flash={f >= e(4) ? flashes : []} end={e(5)} />}
      {f >= e(5) && <JarRow xs={JX4} counts={[10, 10, 0, 0]} start={-999} />}
      {f >= e(5) && f < e(6) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={JX4[spare]} cy={250} r={22} fill={SPARE} stroke="#fff" strokeWidth={2} opacity={ease(f, t(5, 0.2), 8)} />
          <text x={JX4[spare]} y={225} textAnchor="middle" fontSize={44} fontWeight={900} fill={SPARE} opacity={ease(f, t(5, 0.2), 8)}>spare</text>
        </svg>
      )}
      <TexRow x={960} y={140} w={1700} tex={'21+3=24\\ \\text{spots}'} size={80} start={t(0, 0.35)} end={e(1)} />
      <TexRow x={960} y={105} w={1700} tex={'\\dfrac{24\\cdot23\\cdot22}{6}=2024'} size={68} start={t(1, 0.3)} end={e(2)} />
      <TexRow x={400} y={140} tex={'11+3=14'} size={68} start={t(2, 0.25)} end={e(3)} />
      <TexRow x={860} y={105} tex={'\\dfrac{14\\cdot13\\cdot12}{6}=364'} size={64} start={t(3, 0.3)} end={e(4)} />
      <TexRow x={960} y={140} w={1700} tex={'4\\times364=1456'} size={84} start={t(4, 0.1)} end={e(5)} />
      <Lbl x={1430} y={330} w={400} size={52} color={C.violet} start={t(5, 0.7)} end={e(6)}>4 spots</Lbl>
      <TexRow x={800} y={125} tex={'\\dfrac{4\\cdot3}{2}=6'} size={64} start={t(6, 0.2)} end={e(7)} />
      <TexRow x={1250} y={140} tex={'6\\times4=24'} size={72} start={t(6, 0.5)} end={e(7)} />
      <TexRow x={960} y={140} w={1700} tex={'2024-1456+24='} size={96} start={t(7, 0.3)} end={e(8)} />
      {f >= t(8, 0.1) && <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.green, transform: `scale(${pop(f, t(8, 0.1))})`, lineHeight: 1 }}>592</div>}
      <Chime at={t(8, 0.82)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={150} w={780} h={190} size={56} start={L(scene, 0, 0.1)} color={C.violet}><div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>count every fill</div></Card>
    <Lbl x={960} y={200} w={140} align="center" size={72} weight={900} start={L(scene, 0, 0.35)}>→</Lbl>
    <Card x={1010} y={150} w={750} h={190} size={56} start={L(scene, 0, 0.4)} color={RED}><div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>remove digits past 9</div></Card>
    <FillCard x={560} y={440} w={800} h={160} vals={[10, 10, 0, 0, 0]} start={L(scene, 1, 0.1)} size={80} />
    <XMark cx={762} cy={520} size={110} start={L(scene, 1, 0.2)} />
    <XMark cx={892} cy={520} size={110} start={L(scene, 1, 0.35)} />
    <Chip x={560} y={640} start={L(scene, 1, 0.6)} color={C.green} solid size={56}>removed twice → add back once</Chip>
    <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);
