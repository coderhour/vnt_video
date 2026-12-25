import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';
import { Card, CHIME, Chip, Group, Lbl, LONG, Mark2, SHORT, Struck, TBox, TexAt, win } from './parts';

const L = at;

// ============================================================ sol1-key
export const SolKey: SceneComponent = ({ scene }) => (
  <>
    <TBox />
    <Group b={L(scene, 1, 0)}>
      <TexAt x={480} y={260} w={300} size={160} color={SHORT} start={L(scene, 0, 0.2)} tex={'x'} />
      <TexAt x={1120} y={260} w={300} size={160} color={LONG} start={L(scene, 0, 0.2)} tex={'y'} />
      <Chip x={440} y={150} color={C.blue} solid size={64} start={L(scene, 0, 0.45)}>d</Chip>
      <Chip x={1080} y={150} color={C.blue} solid size={64} start={L(scene, 0, 0.6)}>d</Chip>
      <Lbl x={800} y={500} w={1500} align="center" size={56} start={L(scene, 0, 0.7)}>d divides both x and y</Lbl>
      <Chip x={800} y={600} align="center" color={C.violet} size={44} start={L(scene, 0, 0.82)}>factor &gt; 1</Chip>
    </Group>
    <Group a={L(scene, 1, 0)} b={L(scene, 2, 0)}>
      <TexAt x={560} y={210} w={600} size={80} color={SHORT} start={L(scene, 1, 0.15)} tex={'d\\mid 2x'} />
      <TexAt x={1360} y={210} w={600} size={80} color={LONG} start={L(scene, 1, 0.3)} tex={'d\\mid 3y'} />
      <Lbl x={760} y={340} w={400} align="center" size={72} color={C.muted} start={L(scene, 1, 0.45)}>↘ ↙</Lbl>
      <TexAt x={960} y={450} w={1400} size={96} start={L(scene, 1, 0.55)} tex={'d\\mid 2x+3y=1000'} />
    </Group>
    <Group a={L(scene, 2, 0)}>
      <TexAt x={960} y={130} w={900} size={80} start={L(scene, 2, 0.05)} tex={'d\\mid 1000'} />
      <TexAt x={960} y={290} w={1400} size={104} start={L(scene, 2, 0.2)} tex={'1000=\\color{#7b61ff}{2}^3\\cdot\\color{#f59f0a}{5}^3'} />
    </Group>
    <Group a={L(scene, 3, 0)}>
      <Card x={160} y={480} w={740} start={L(scene, 3, 0.1)} border={SHORT} size={60}><div style={{ textAlign: 'center' }}>share a <span style={{ color: SHORT }}>2</span>?</div></Card>
      <Card x={1020} y={480} w={740} start={L(scene, 3, 0.25)} border={LONG} size={60}><div style={{ textAlign: 'center' }}>share a <span style={{ color: LONG }}>5</span>?</div></Card>
      <Lbl x={960} y={680} w={1600} align="center" size={48} start={L(scene, 3, 0.55)}>a shared factor &gt; 1 always has a prime inside: 2 or 5</Lbl>
    </Group>
  </>
);

// ============================================================ sol1-test
const Cell: React.FC<{ x: number; y: number; v: string; col: string; start: number; w?: number }> = ({ x, y, v, col, start, w = 140 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: o, border: `4px solid ${col}`, borderRadius: 14, background: '#fff' }}>{v}</div>;
};
export const SolTest: SceneComponent = ({ scene }) => {
  const odd = [true, false, true, false];
  return (
    <>
      <TBox />
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(75px) scale(0.92)', transformOrigin: '0 0' }}>
      <Card x={160} y={140} w={740} h={670} start={0} border={SHORT}><div style={{ fontSize: 56, textAlign: 'center' }}>share a <span style={{ color: SHORT }}>2</span>?</div></Card>
      <Card x={1000} y={140} w={760} h={670} start={0} border={LONG}><div style={{ fontSize: 56, textAlign: 'center' }}>share a <span style={{ color: LONG }}>5</span>?</div></Card>
      <TexAt x={300} y={290} w={300} size={72} start={L(scene, 0, 0.3)} tex={'y=2t'} />
      <Chip x={520} y={300} color={C.green} size={40} start={L(scene, 0, 0.6)}>always even</Chip>
      <TexAt x={530} y={410} w={600} size={64} start={L(scene, 1, 0.1)} tex={'x=500-3t'} />
      <Lbl x={180} y={500} w={700} size={38} color={C.muted} start={L(scene, 1, 0.25)}>500 is even, so 3t decides</Lbl>
      {range(4).map((i) => (
        <div key={i}>
          <Cell x={190 + i * 168} y={565} w={150} v={`t=${i + 1}`} col={C.ink} start={L(scene, 1, 0.4) + i * 5} />
          <Cell x={190 + i * 168} y={650} w={150} v={['497', '494', '491', '488'][i]} col={odd[i] ? C.green : C.red} start={L(scene, 1, 0.5) + i * 5} />
        </div>
      ))}
      <Chip x={380} y={710} color={C.green} solid size={44} start={L(scene, 1, 0.85)}>t must be odd</Chip>
      <TexAt x={1380} y={290} w={300} size={72} start={L(scene, 2, 0.15)} tex={'y=2t'} />
      <Lbl x={1040} y={390} w={700} size={40} start={L(scene, 2, 0.4)}>2 has no 5 in it, so t must bring it</Lbl>
      <TexAt x={1380} y={500} w={600} size={64} start={L(scene, 3, 0.1)} tex={'x=500-3t'} />
      <Lbl x={1040} y={585} w={700} size={44} color={C.red} start={L(scene, 3, 0.3)}>500: a multiple of 5</Lbl>
      <Lbl x={1040} y={645} w={700} size={44} color={C.red} start={L(scene, 3, 0.5)}>3t: a multiple of 5 when t is</Lbl>
      <Chip x={1090} y={710} color={C.red} solid size={44} start={L(scene, 3, 0.85)}>t is not a multiple of 5</Chip>
      </div>
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => (
  <>
    <TBox />
    <TexAt x={620} y={110} w={900} size={96} start={L(scene, 0, 0.2)} tex={'166\\div2=83'} />
    <Lbl x={1000} y={205} w={800} size={40} color={C.muted} start={L(scene, 0, 0.55)}>odd t: 1, 3, 5, …, 165</Lbl>
    <div style={{ position: 'absolute', left: 150, top: 270, opacity: win(useCurrentFrame(), L(scene, 1, 0.1)) }}>
      <Struck on={L(scene, 1, 0.6)}><Tex tex={'5,\\ 15,\\ 25,\\ \\ldots,\\ 165'} size={72} color={C.red} /></Struck>
    </div>
    <Lbl x={1050} y={290} w={780} size={44} color={C.red} start={L(scene, 1, 0.6)}>odd multiples of 5: out</Lbl>
    <TexAt x={150} y={430} w={800} size={72} align="left" start={L(scene, 2, 0.12)} tex={'0,\\ 1,\\ 2,\\ \\ldots,\\ 16'} />
    <div style={{ position: 'absolute', left: 130, top: 408, width: 630, height: 125, border: `6px solid ${C.red}`, borderRadius: 50, opacity: ease(useCurrentFrame(), L(scene, 2, 0.35), 12) }} />
    <Lbl x={800} y={435} w={600} size={52} color={C.red} start={L(scene, 2, 0.6)}>17 numbers</Lbl>
    <Lbl x={800} y={505} w={800} size={40} color={C.muted} start={L(scene, 2, 0.8)}>(the tens digit, and 0 counts too)</Lbl>
    <TexAt x={150} y={620} w={600} size={104} align="left" start={L(scene, 3, 0.05)} tex={'83-17='} />
    <TexAt x={740} y={620} w={300} size={104} align="left" color={C.green} start={L(scene, 3, 0.8)} tex={'66'} />
    <Answer x={1560} y={690} value="66" start={L(scene, 3, 0.85)} chime={CHIME} />
    <Lbl x={1560} y={840} w={240} align="center" size={44} color={C.green} start={L(scene, 3, 0.9)}>choice B</Lbl>
  </>
);

// ============================================================ sol2-digit
export const Sol2Digit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const state = (t: number) => {
    const to = (x: number) => f >= L(scene, 1, x);
    if (t % 2 === 0) return to(0.15) ? 'even' : 'plain';
    if (t === 5) return to(0.45) ? 'five' : 'plain';
    return to(0.7) ? 'good' : 'plain';
  };
  return (
    <>
      <TBox />
      <Lbl x={240} y={250} w={1400} size={48} color={C.muted} start={L(scene, 0, 0.1)}>t = 1 to 10: look at the last digit</Lbl>
      {range(10).map((k) => {
        const t = k + 1, s = state(t);
        const col = s === 'even' ? C.muted : s === 'five' ? C.red : s === 'good' ? C.green : C.ink;
        const x = 240 + 140 * k;
        const o = ease(f, L(scene, 0, 0.2) + k * 3, 10);
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: 360, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${col}`, background: s === 'good' ? 'rgba(33,196,93,0.14)' : '#fff', opacity: o * (s === 'even' ? 0.45 : 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: col }}>
            {t > 9 ? <><span style={{ color: C.ink, opacity: 0.4, fontSize: 56 }}>1</span>0</> : t}
          </div>
        );
      })}
      <Chip x={240} y={540} color={C.muted} size={44} start={L(scene, 1, 0.2)}>even</Chip>
      <Chip x={470} y={540} color={C.red} size={44} start={L(scene, 1, 0.5)}>multiple of 5</Chip>
      <Chip x={900} y={540} color={C.green} size={44} start={L(scene, 1, 0.75)}>good</Chip>
      <Lbl x={960} y={680} w={1500} align="center" size={80} color={C.green} start={L(scene, 2, 0.4)}>4 good in every 10</Lbl>
    </>
  );
};

// ============================================================ sol2-count
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TBox />
      <Group b={L(scene, 1, 0)}>
        {range(16).map((i) => {
          const o = ease(f, L(scene, 0, 0.1) + i * 4, 10);
          const x = 200 + (i % 8) * 150, y = 215 + Math.floor(i / 8) * 100;
          return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 130, height: 80, borderRadius: 16, border: `5px solid ${C.green}`, background: 'rgba(33,196,93,0.12)', color: C.green, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>4</div>;
        })}
        <TexAt x={700} y={435} w={800} size={72} start={L(scene, 0, 0.5)} tex={'160=16\\times10'} />
        <TexAt x={700} y={555} w={800} size={72} start={L(scene, 0, 0.75)} tex={'16\\times4=64'} />
      </Group>
      <Group a={L(scene, 1, 0)} b={L(scene, 3, 0)}>
        <TexAt x={960} y={150} w={800} size={72} start={0} tex={'16\\times4=64'} />
        {range(6).map((i) => {
          const t = 161 + i;
          const good = t === 161 || t === 163, bad = t === 165;
          const col = good ? C.green : bad ? C.red : C.muted;
          const at2 = good ? L(scene, 1, 0.55) : bad ? L(scene, 1, 0.7) : L(scene, 1, 0.4);
          const o = ease(f, L(scene, 1, 0.05) + i * 4, 10);
          const hi = ease(f, at2, 10);
          return (
            <div key={i} style={{ position: 'absolute', left: 300 + i * 220, top: 300, width: 190, height: 120, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${hi > 0 ? col : C.ink}`, background: hi > 0 && good ? 'rgba(33,196,93,0.14)' : '#fff', opacity: o * (hi > 0 && !good && !bad ? 0.5 : 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: hi > 0 ? col : C.ink }}>{t}</div>
          );
        })}
        <Group a={L(scene, 2, 0)}>
          <TexAt x={760} y={520} w={900} size={96} start={L(scene, 2, 0.1)} tex={'64+2=66'} />
          <Check x={1180} y={545} start={L(scene, 2, 0.5)}>it matches</Check>
        </Group>
      </Group>
      <Sequence from={L(scene, 2, 0.88)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.15} /></Sequence>
      <Group a={L(scene, 3, 0)}>
        <Card x={160} y={230} w={740} h={330} start={L(scene, 3, 0.25)} border={C.green} size={56}><div style={{ textAlign: 'center', paddingTop: 50 }}>Last digit:<br />primes 2 and 5 only</div></Card>
        <Card x={1020} y={230} w={740} h={330} start={L(scene, 3, 0.65)} border={C.violet} size={56}><div style={{ textAlign: 'center', paddingTop: 50 }}>List and remove:<br />any primes</div></Card>
      </Group>
    </>
  );
};
void Mark2; void LONG;
