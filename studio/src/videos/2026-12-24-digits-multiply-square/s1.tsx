import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { BL, CHIME, Card, Chip, Cross, Dots, FC, GR, L, NEVER, Num, NumChip, OR, PK, PU, QCard, RED, SL, Slot, Strip, T, TICK, Tally, Tick, Tile, V, X } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 0, 0.35), 16);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={900} height={860}>
        <polygon points="80,300 450,130 820,300" fill="#e8c9a8" stroke="#b08968" strokeWidth={8} />
        <rect x={120} y={300} width={660} height={460} fill="#fdf1e3" stroke="#b08968" strokeWidth={8} />
        <rect x={190} y={380} width={150} height={150} rx={12} fill="#cfe8ff" stroke="#b08968" strokeWidth={6} />
        <rect x={560} y={380} width={150} height={150} rx={12} fill="#cfe8ff" stroke="#b08968" strokeWidth={6} />
        <rect x={380} y={560} width={140} height={200} rx={10} fill="#c08a5a" />
        <rect x={290} y={240} width={320} height={130} rx={22} fill="#fff" stroke={C.ink} strokeWidth={6} />
      </svg>
      <Tile cx={370} cy={305} d="2" size={96} op={1 - lift * 0.0} />
      <Tile cx={530} cy={305} d="8" size={96} />
      <V a={L(scene, 0, 0.3)}>
        <Tile cx={1040} cy={230} d="2" size={130} />
        <Tile cx={1230} cy={230} d="8" size={130} />
        <X x={940} y={350} tex={'2\\times 8=16'} size={84} a={L(scene, 0, 0.5)} />
        <Dots x={1500} y={170} n={4} gap={70} r={24} color={GR} a={L(scene, 0, 0.62)} per={3} />
        <X x={1500} y={460} tex={'16=4\\times4'} size={56} a={L(scene, 0, 0.85)} color={GR} />
      </V>
      <V a={L(scene, 1, 0.1)}>
        <div style={{ position: 'absolute', left: 940, top: 600, background: C.violet, color: '#fff', borderRadius: 999, padding: '14px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>Numbers under 1000: how many?</div>
      </V>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <QCard x={120} y={140} w={1680} size={58} marks={[L(scene, 0, 0.5), L(scene, 0, 0.75), L(scene, 1, 0.1)]} choices={L(scene, 1, 0.7)} choicesY={520} />
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const rows = [1, 2, 3];
  return (
    <>
      {rows.map((n) => (
        <div key={n}>
          <T x={120} y={190 + (n - 1) * 150 + 18} w={380} size={52} color={C.muted}>{n} digit{n > 1 ? 's' : ''}</T>
          {range(n).map((j) => (
            <Slot key={j} x={520 + j * 125} y={190 + (n - 1) * 150} size={104} a={L(scene, 0, 0.12 + 0.13 * (n * (n - 1) / 2 + j))} />
          ))}
        </div>
      ))}
      <V a={L(scene, 1, 0.05)}>
        <X x={1020} y={190} tex={'28:\\ 2\\times8=16=4\\times4'} size={56} />
        <Tick x={1020} y={290} a={L(scene, 1, 0.35)} />
        <X x={1020} y={440} tex={'23:\\ 2\\times3=6'} size={56} a={L(scene, 1, 0.5)} />
        <Cross x={1020} y={540} a={L(scene, 1, 0.8)} />
      </V>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={150} w={1100} size={46} choices={5} choicesY={560} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-families
const TX = (d: number) => 320 + 160 * (d - 1);
export const Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0.55), l2 = L(scene, 2, 0.25), l3 = L(scene, 3, 0.45);
  const colorAt = (d: number) => ([1, 4, 9].includes(d) ? (f >= l2 ? FC[d] : undefined) : [2, 8].includes(d) ? (f >= l1 ? FC[d] : undefined) : f >= l3 ? FC[d] : undefined);
  const badgeAt = (d: number) => ([1, 4, 9].includes(d) ? l2 + 6 : [2, 8].includes(d) ? l1 + 6 : l3 + 6);
  const boxes = [[[1, 4, 9], 1], [[2, 8], 2], [[3], 3], [[5], 5], [[6], 6], [[7], 7]] as [number[], number][];
  return (
    <>
      <V a={L(scene, 0, 0.55)} b={L(scene, 4, 0)}>
        <T x={120} y={120} w={800} size={52} color={C.muted}>sort into families</T>
      </V>
      {range(9).map((i) => {
        const d = i + 1;
        const big = d === 8 && f >= L(scene, 1, 0.1) && f < l1 + 30;
        return <Tile key={d} cx={TX(d)} cy={260} d={d} a={L(scene, 0, 0.1 + i * 0.07)} color={colorAt(d)} badge={LEFT_OF(d)} badgeAt={badgeAt(d)} scale={big ? 1.25 : 1} />;
      })}
      <V a={L(scene, 1, 0.1)} b={L(scene, 2, 0)}>
        <X x={780} y={430} tex={'8=4\\times2'} size={84} a={L(scene, 1, 0.2)} />
        <Dots x={1230} y={420} n={2} gap={60} r={20} color={GR} a={L(scene, 1, 0.45)} per={4} />
        <T x={1130} y={560} w={420} size={48} color={GR} align="left">4 = a square, lifted out</T>
      </V>
      <V a={l2} b={L(scene, 4, 0)}>
        {[1, 4, 9].map((d) => (
          <Dots key={d} x={TX(d) - Math.sqrt(d) * 25} y={400} n={Math.sqrt(d)} gap={50} r={16} color={GR} a={l2 + 4} per={2} />
        ))}
        <T x={320} y={560} w={1200} size={52} color={GR} align="left">squares: leftover 1</T>
      </V>
      <V a={l3} b={L(scene, 4, 0)}>
        <T x={900} y={560} w={700} size={52} color={OR} align="left">loners: nothing to pull out</T>
      </V>
      <V a={L(scene, 4, 0.05)}>
        {boxes.map(([ds, lo], i) => (
          <Card key={i} x={150 + i * 270} y={540} w={250} h={230} border={FC[lo]} a={L(scene, 4, 0.05 + i * 0.05)} style={{ padding: '14px 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 40, color: C.muted, fontWeight: 800 }}>{i === 0 ? 'squares' : i === 1 ? 'twos' : 'loner'}</div>
            <div style={{ fontSize: 52, fontWeight: 900 }}><Num n={ds.join(' ')} /></div>
            <div style={{ fontSize: 44, fontWeight: 900, color: FC[lo], marginTop: 6 }}>leftover {lo}</div>
          </Card>
        ))}
      </V>
    </>
  );
};
const LEFT_OF = (d: number) => ({ 1: 1, 4: 1, 9: 1, 2: 2, 8: 2, 3: 3, 5: 5, 6: 6, 7: 7 } as Record<number, number>)[d];

// ============================================================ sol1-short
export const Short: SceneComponent = ({ scene }) => {
  const grid = (x: number, ds: number[], a: number, size = 56) => ds.flatMap((p, i) => ds.map((q, j) => (
    <NumChip key={`${p}${q}`} x={x + j * 124} y={340 + i * 90} n={`${p}${q}`} w={110} a={a + (i * ds.length + j) * 3} />
  )));
  return (
    <>
      <Strip />
      <Tally v1={L(scene, 0, 0.8)} v2={L(scene, 3, 0.85)} />
      <V a={L(scene, 0, 0.1)} b={L(scene, 1, 0)}>
        {[1, 4, 9].map((d, i) => <Tile key={d} cx={400 + i * 200} cy={420} d={d} color={FC[d]} a={L(scene, 0, 0.35 + i * 0.1)} />)}
        <T x={300} y={540} w={800} size={52} color={GR}>squares: 1, 4, 9 → 3</T>
      </V>
      <V a={L(scene, 1, 0.1)} b={L(scene, 2, 0)}>
        <Tile cx={300} cy={420} d="2" color={PU} badge={2} badgeAt={L(scene, 1, 0.2)} />
        <Tile cx={470} cy={420} d="8" color={PU} badge={2} badgeAt={L(scene, 1, 0.3)} />
        <Tick x={560} y={390} a={L(scene, 1, 0.45)} />
        <Tile cx={820} cy={420} d="2" color={PU} badge={2} badgeAt={L(scene, 1, 0.55)} />
        <Tile cx={990} cy={420} d="3" color={OR} badge={3} badgeAt={L(scene, 1, 0.65)} />
        <Cross x={1080} y={390} a={L(scene, 1, 0.85)} />
        <T x={200} y={540} w={1100} size={48} color={C.muted}>same leftovers: product is a square</T>
      </V>
      <V a={L(scene, 2, 0.05)}>
        {grid(130, [1, 4, 9], L(scene, 2, 0.15))}
        {grid(560, [2, 8], L(scene, 2, 0.5))}
        <X x={170} y={630} tex={'3\\times3=9'} size={56} a={L(scene, 2, 0.4)} color={GR} />
        <X x={570} y={540} tex={'2\\times2=4'} size={56} a={L(scene, 2, 0.8)} color={PU} />
      </V>
      <V a={L(scene, 3, 0.05)}>
        {[3, 5, 6, 7].map((d, i) => <NumChip key={d} x={880 + (i % 2) * 124} y={340 + Math.floor(i / 2) * 90} n={`${d}${d}`} w={110} a={L(scene, 3, 0.1 + i * 0.1)} />)}
        <X x={920} y={540} tex={'4'} size={56} a={L(scene, 3, 0.5)} color={OR} />
        <X x={170} y={730} tex={'9+4+4=17'} size={64} a={L(scene, 3, 0.7)} color={GR} />
      </V>
    </>
  );
};

// ============================================================ sol1-patterns
const SLOTS = (x: number, y: number, defs: [string, string][], a: number) => defs.map(([lab, col], i) => <Slot key={i} x={x + i * 114} y={y} size={100} w={100} color={col} a={a}>{lab}</Slot>);
export const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const step = f < l2 ? 0 : Math.min(2, Math.floor((f - L(scene, 2, 0.05)) / (scene.lines[2].frames * 0.22)));
  const row2: [string, string][] = [0, 1, 2].map((p) => (p === step ? ['1', GR] : ['2', PU]) as [string, string]);
  const ys = [230, 400, 550, 690];
  return (
    <>
      <Strip />
      <Tally v1={-999} v2={-999} />
      <V a={L(scene, 0, 0.05)}>
        {SLOTS(140, ys[0], [['1', GR], ['1', GR], ['1', GR]], L(scene, 0, 0.1))}
        <X x={520} y={ys[0] + 6} tex={'3\\times3\\times3=27'} size={60} a={L(scene, 0, 0.7)} color={GR} />
      </V>
      <V a={L(scene, 1, 0.05)}>
        {SLOTS(140, ys[1], [['?', SL], ['?', SL], ['1', GR]], L(scene, 1, 0.1))}
        <T x={140} y={ys[1] - 62} w={230} size={36} color={SL}>a square</T>
        <svg style={{ position: 'absolute', left: 140, top: ys[1] - 14 }} width={214} height={10}><path d="M0 8 V2 H214 V8" stroke={SL} strokeWidth={5} fill="none" /></svg>
        <T x={520} y={ys[1] + 26} w={800} size={46} color={C.muted}>pair is a square, so the last is too</T>
      </V>
      <V a={L(scene, 2, 0.02)}>
        {SLOTS(140, ys[2], row2, L(scene, 2, 0.05))}
        <X x={520} y={ys[2] + 6} tex={'4\\times3\\times3=36'} size={60} a={L(scene, 2, 0.8)} color={PU} />
        <T x={520} y={ys[2] + 80} w={800} size={36} color={C.muted}>pairs · squares · spots</T>
      </V>
      <V a={L(scene, 3, 0.02)}>
        {SLOTS(140, ys[3], [['3', OR], ['3', OR], ['1', GR]], L(scene, 3, 0.05))}
        <X x={520} y={ys[3] + 6} tex={'1\\times3\\times3=9'} size={56} a={L(scene, 3, 0.4)} color={OR} />
        <X x={1080} y={ys[3] + 6} tex={'4\\times9=36'} size={56} a={L(scene, 3, 0.7)} />
        {[3, 5, 6, 7].map((d, i) => <Chip key={d} x={1080 + i * 88} y={ys[3] + 84} w={76} h={64} size={44} color={FC[d]} a={L(scene, 3, 0.72 + i * 0.04)}>{d}</Chip>)}
      </V>
    </>
  );
};

// ============================================================ sol1-trio
export const Trio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ds = [1, 2, 3, 5, 6, 7];
  const rows: [string, string, number, boolean][] = [['1\\cdot2\\cdot3', '6', 0.1, false], ['1\\cdot2\\cdot6', '12', 0.25, false], ['1\\cdot3\\cdot6', '18', 0.4, false], ['2\\cdot3\\cdot6', '36=6\\times6', 0.65, true]];
  return (
    <>
      <Strip />
      <Tally v1={-999} v2={-999} />
      <V a={0} b={L(scene, 1, 0.1)}>
        {ds.map((d, i) => <Tile key={d} cx={200 + i * 160} cy={330} d={d} size={100} color={FC[d]} muted={f >= L(scene, 0, 0.55) && (d === 5 || d === 7)} />)}
        <V a={L(scene, 0, 0.6)}>
          <T x={680} y={410} w={240} size={44} color={SL} align="center">no partner</T>
          <T x={1000} y={410} w={240} size={44} color={SL} align="center">no partner</T>
        </V>
      </V>
      <V a={L(scene, 1, 0.2)} b={L(scene, 3, 0)}>
        {rows.map(([l, r, t, ok], i) => (
          <div key={i}>
            <X x={160} y={250 + i * 120} tex={l} size={60} />
            <X x={640} y={250 + i * 120} tex={'=' + r} size={60} a={L(scene, 2, t)} color={ok ? GR : C.ink} />
            {ok ? <Tick x={1150} y={258 + i * 120} a={L(scene, 2, t + 0.05)} /> : <Cross x={1150} y={258 + i * 120} a={L(scene, 2, t + 0.05)} />}
          </div>
        ))}
      </V>
      <V a={L(scene, 3, 0.05)}>
        {[['236', '263', '326', '362', '623', '632'], ['836', '863', '386', '368', '683', '638']].map((r, k) => r.map((n, j) => (
          <NumChip key={n} x={160 + j * 150} y={290 + k * 130} n={n} w={136} a={L(scene, 3, 0.15 + (k * 6 + j) * 0.03)} />
        )))}
        <T x={160} y={510} w={500} size={48} color={C.muted}>6 orders each</T>
        <X x={160} y={600} tex={'2\\times6=12'} size={72} a={L(scene, 3, 0.75)} color={GR} />
      </V>
    </>
  );
};

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => (
  <>
    <Strip />
    <Tally v1={-999} v2={-999} v3={L(scene, 0, 0.85)} />
    <X x={150} y={280} tex={'27+36+36+12'} size={72} a={L(scene, 0, 0.1)} color={GR} />
    <X x={900} y={280} tex={'=111'} size={72} a={L(scene, 0, 0.8)} color={GR} />
    <X x={150} y={420} tex={'111+17+3'} size={72} a={L(scene, 1, 0.1)} color={GR} />
    <X x={700} y={420} tex={'=131'} size={72} a={L(scene, 1, 0.5)} color={GR} />
    <QCard x={150} y={0} w={10} card={false} choices={1} hi={2} hiAt={L(scene, 1, 0.85)} choicesY={620} />
    <Answer x={1560} y={620} value="C" start={L(scene, 1, 0.85)} chime={CHIME} />
  </>
);
