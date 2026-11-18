import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, boxX, Chime, Edge, F, GRN, Icon, Mk, Row, SLOT, Say, Slots, TEAL, Tag, TextAt, VIO, Dot, cl, tg, tm, tn, tp, tr, type TileSt } from './parts';
import { fadeUp } from '../../lib/anim';

const D = (s: string, st?: TileSt['st']): TileSt[] => s.split('').map((d) => ({ d, st }));
const Title: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => (
  <Say x={960} y={100} w={900} align="center" size={64} weight={900} color={C.red} start={start} out={out}>
    {children}
  </Say>
);

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  // trap 1
  const o1 = 1 - F(f, t(2), 10);
  const pantsY = [350, 460, 570, 680];
  const shirtY = [405, 515, 625];
  // trap 2 / 3
  const o2 = F(f, t(2), 10) * (1 - F(f, t(4), 10));
  const o3 = F(f, t(4), 10);
  const X0 = 560;
  const Y0 = 420;
  // trap 3 states
  const sampleA = f >= t(5, 0.05) && f < t(5, 0.45);
  const sampleB = f >= t(5, 0.45) && f < t(5, 0.75);
  const ordered = f >= t(5, 0.75);
  const box3: TileSt[] = ordered
    ? D('135', 'amber')
    : sampleA
      ? [{ d: '1', st: 'off' }, { d: '2', st: 'off' }, { d: '3', st: 'off' }, { d: '4', st: 'off' }, { d: '5' }]
      : sampleB
        ? [{ d: '1' }, { d: '2', st: 'off' }, { d: '3' }, { d: '4', st: 'off' }, { d: '5' }]
        : D('12345');
  const samples = sampleA ? ['1', '3', '_'] : sampleB ? ['2', '4', '_'] : [];
  const cnt3 = ordered ? '3' : sampleA && f >= t(5, 0.2) ? '1' : sampleB && f >= t(5, 0.55) ? '3' : null;
  const bd = [f >= t(6, 0.15) ? '②' : null, f >= t(6, 0.35) ? '③' : null, ordered ? '①' : null];
  return (
    <>
      <Chime at={t(6, 0.96)} />
      {/* ---------- trap 1 ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: o1 }}>
        <Title start={t(0, 0.45)}>Trap 1</Title>
        <Row x={960} y={175} center size={84} tex={`${cl(BLU, '3')} + ${cl(VIO, '4')} = ${tr('7')}`} start={t(1, 0.1)} />
        <Mk x={1260} y={195} ok={false} start={t(1, 0.15)} />
        <Stage>
          {[0, 1, 2].map((i) =>
            [0, 1, 2, 3].map((j) => {
              const s = t(1, 0.38 + i * 0.12) + j * 5;
              return <Edge key={`${i}${j}`} a={[670, shirtY[i]]} b={[1250, pantsY[j]]} color="#aab4d8" w={3} p={F(f, s, 16)} />;
            }),
          )}
          {shirtY.map((y, i) => <Icon key={i} kind="shirt" x={620} y={y} size={80} color={BLU} v={i} o={F(f, t(1, 0.1) + i * 4, 10)} />)}
          {pantsY.map((y, j) => <Icon key={j} kind="pants" x={1300} y={y} size={80} color={VIO} v={j} o={F(f, t(1, 0.15) + j * 4, 10)} />)}
        </Stage>
        <Row x={960} y={735} center size={84} tex={`${cl(BLU, '3')} \\times ${cl(VIO, '4')} = ${tg('12')}`} start={t(1, 0.82)} />
        <Mk x={1290} y={755} ok start={t(1, 0.88)} />
      </div>
      {/* ---------- trap 2 ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: o2 }}>
        <Title start={t(2, 0.1)}>Trap 2</Title>
        <Slots
          x0={X0}
          y0={Y0}
          labels={['1st', '2nd', '3rd']}
          count={[f >= t(3, 0.2) ? '9' : null, f >= t(3, 0.35) ? '10' : null, f >= t(3, 0.45) ? '10' : null]}
          tiles={[f >= t(2, 0.4) ? [...'0123456789'].map((d): TileSt => ({ d, st: d === '0' ? 'off' : 'on' })) : null, null, null]}
          tileCols={5}
          times={F(f, t(3, 0.55), 10)}
        />
        <Row x={1160} y={330} tex={tr('10 \\times 10 \\times 10 = 1000')} size={46} start={t(3, 0.55)} />
        <Mk x={1690} y={332} ok={false} start={t(3, 0.6)} s={44} />
        <Row x={1160} y={420} tex={`${cl(BLU, '9')} \\times 10 \\times 10 = ${tg('900')}`} size={56} start={t(3, 0.78)} />
        <Mk x={1720} y={426} ok start={t(3, 0.85)} />
      </div>
      {/* ---------- trap 3 ---------- */}
      <div style={{ position: 'absolute', inset: 0, opacity: o3 }}>
        <Title start={t(4, 0.1)}>Trap 3</Title>
        <Tag x={960} y={190} center outline color={AMB} size={42} start={t(4, 0.55)}>odd, no repeats</Tag>
        {samples.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: boxX(X0, i), width: 150, top: 290, textAlign: 'center', fontSize: 72, fontWeight: 900, color: s === '_' ? C.line : SLOT[i] }}>{s}</div>
        ))}
        <Slots
          x0={X0}
          y0={Y0}
          labels={['1st', '2nd', '3rd']}
          count={[ordered && f >= t(6, 0.15) ? '4' : null, ordered && f >= t(6, 0.35) ? '3' : null, cnt3]}
          countColor={[undefined, undefined, ordered ? AMB : undefined]}
          badges={bd}
          tiles={[ordered ? null : D('12345'), ordered ? null : D('12345'), box3]}
          tileCols={3}
          times={F(f, t(6, 0.6), 10)}
        />
        <Say x={boxX(X0, 2) - 25} y={Y0 + 300} size={44} color={C.red} w={260} start={t(5, 0.55)} out={t(5, 0.75)}>depends!</Say>
        <Tag x={X0 - 10} y={Y0 + 300} color={AMB} size={40} start={t(6, 0.1)} center={false}>
          4 digits left
        </Tag>
        <Row x={1330} y={Y0 + 40} tex={`${tp('3')} \\times ${tm('4')} \\times ${tn('3')} = ${tg('36')}`} size={64} start={t(6, 0.62)} />
        <Mk x={1330} y={Y0 + 140} ok start={t(6, 0.8)} />
      </div>
    </>
  );
};

// ============================================================ tips
const TOP: Pt[] = [[-62, -62], [62, -62], [-62, 62], [62, 62]];
const Pizza: React.FC<{ x: number; y: number; r: number; on: boolean[]; o?: number }> = ({ x, y, r, on, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="#fde7bf" stroke="#d99a4e" strokeWidth={r / 14} />
    <circle cx={x} cy={y} r={r * 0.82} fill="none" stroke="#f2c27c" strokeWidth={r / 40} />
    {TOP.map((p, j) => (
      <circle key={j} cx={x + (p[0] / 150) * r} cy={y + (p[1] / 150) * r} r={on[j] ? r * 0.17 : r * 0.1} fill={on[j] ? SLOT[j] : 'none'} stroke={on[j] ? 'none' : '#e0b57d'} strokeWidth={r / 40} strokeDasharray={on[j] ? undefined : `${r / 25} ${r / 25}`} />
    ))}
  </g>
);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const gone = F(f, t(2), 10);
  const on = (j: number) => {
    const a = t(1, 0.12 + j * 0.13);
    return (f >= a && f < a + 12) || f >= a + 24;
  };
  const cell = (i: number): Pt => [705 + (i % 4) * 170, 250 + Math.floor(i / 4) * 170];
  return (
    <>
      <Chime at={t(1, 0.97)} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - gone }}>
        <Say x={140} y={118} size={56} weight={900} color={GRN} start={0} w={1000}>Pro tip: on or off</Say>
        <Slots
          x0={140}
          y0={420}
          labelSize={34}
          labels={['topping 1', 'topping 2', 'topping 3', 'topping 4']}
          boxO={[1, F(f, t(1, 0.1), 10), F(f, t(1, 0.18), 10), F(f, t(1, 0.26), 10)]}
          count={['2', '2', '2', '2']}
          times={F(f, t(1, 0.7), 10)}
        />
        <Tag x={150} y={620} color={C.green} size={42} start={t(0, 0.5)}>on</Tag>
        <Tag x={270} y={620} color="#9aa0ad" size={42} start={t(0, 0.6)}>off</Tag>
        <Stage>
          <Pizza x={1450} y={480} r={170} on={[0, 1, 2, 3].map(on)} o={F(f, t(1, 0.05), 10)} />
        </Stage>
        <Row x={140} y={700} tex={`${cl(BLU, '2')} \\times ${cl(VIO, '2')} \\times ${cl(AMB, '2')} \\times ${cl(TEAL, '2')} = ${tg('16')}`} size={72} start={t(1, 0.72)} />
      </div>
      <Stage>
        <g opacity={gone}>
          {Array.from({ length: 16 }, (_, i) => {
            const c = cell(i);
            const bits = [0, 1, 2, 3].map((j) => ((i >> j) & 1) === 1);
            return (
              <g key={i}>
                {i === 0 && <circle cx={c[0]} cy={c[1]} r={84} fill="none" stroke={C.green} strokeWidth={8} opacity={F(f, t(2, 0.55), 10)} />}
                <Pizza x={c[0]} y={c[1]} r={66} on={bits} o={F(f, t(2, 0.04 + i * 0.03), 8)} />
              </g>
            );
          })}
          <TextAt x={cell(0)[0] - 110} y={cell(0)[1]} text="plain" color={C.green} size={44} anchor="end" o={F(f, t(2, 0.55), 10)} />
        </g>
      </Stage>
    </>
  );
};

// ============================================================ summary
const MR: Pt = [140, 480];
const MS: Pt[] = [[300, 360], [300, 600]];
const MP: Pt[] = [[470, 290], [470, 360], [470, 430], [470, 530], [470, 600], [470, 670]];

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const s = fadeUp(f, 0);
  return (
    <>
      <Stage>
        <g opacity={s.opacity as number}>
          {MS.map((p, i) => <Edge key={i} a={MR} b={p} color={BLU} p={1} />)}
          {MP.map((p, i) => <Edge key={i} a={MS[i < 3 ? 0 : 1]} b={p} color={VIO} p={1} />)}
          <Dot p={MR} color={C.ink} r={10} />
          {MS.map((p, i) => <Icon key={i} kind="shirt" x={p[0]} y={p[1]} size={56} color={BLU} v={i * 2} />)}
          {MP.map((p, i) => <Icon key={i} kind="pants" x={p[0]} y={p[1]} size={46} color={VIO} v={i % 3} />)}
        </g>
      </Stage>
      <Row x={640} y={150} tex={`\\text{ways} = ${tm()} \\times ${tn()} \\times ${tp()} \\times \\cdots`} size={88} start={t(0, 0.05)} />
      <div style={{ position: 'absolute', left: 640, top: 300, display: 'flex', flexDirection: 'column', gap: 14, ...fadeUp(f, t(0, 0.35)) }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '6px 34px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', alignSelf: 'flex-start' }}>
          steps in a row <span style={{ color: GRN }}>→ ×</span>
        </div>
        <div style={{ background: C.card, borderRadius: 26, padding: '6px 34px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', alignSelf: 'flex-start' }}>
          separate cases <span style={{ color: '#e64980' }}>→ +</span>
        </div>
      </div>
      <Tag x={640} y={515} outline color={VIO} size={50} start={t(1, 0.1)}>same NUMBER of options each step</Tag>
      <Say x={640} y={625} size={46} start={t(2, 0.1)} w={1200}><span style={{ color: BLU }}>Nora:</span> no hat counts</Say>
      <Say x={640} y={685} size={46} start={t(2, 0.4)} w={1200}><span style={{ color: VIO }}>Lock:</span> which changes, how many doesn't</Say>
      <Say x={640} y={745} size={46} start={t(2, 0.7)} w={1200}><span style={{ color: AMB }}>Picky slots:</span> split into cases</Say>
      <Mk x={0} y={0} ok start={99999} />
      <SignOff start={at(scene, 3, 0.55)} text="Keep counting!" />
    </>
  );
};

void [Tips, Mk, tg];
