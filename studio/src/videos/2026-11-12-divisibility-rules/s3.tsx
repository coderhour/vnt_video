import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, Cubes, F, GREEN, Tiles, VIOLET, grid, tAm, tG, tR, tVi, type TileSpec } from './blocks';
import { Eq, Mk, Tag } from './parts';
import { RulesCard } from './rules';

const head = (f: number, sc: Scene, a: number, b: number | null, text: string) => {
  const o = F(f, at(sc, a, 0.0), 10) * (b === null ? 1 : 1 - F(f, at(sc, b, 0.0), 8));
  return (
    <div style={{ position: 'absolute', left: 100, top: 135, background: C.red, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 60, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const o1 = 1 - F(f, at(sc, 2, 0.0), 8);
  const o2 = F(f, at(sc, 2, 0.0), 8) * (1 - F(f, at(sc, 4, 0.0), 8));
  const o3 = F(f, at(sc, 4, 0.0), 8);
  // trap 1 rod: cube 40
  const rod = grid('t', 1420, 700, 1, 10, 40);
  rod.forEach((c) => {
    const r = Math.round((700 - c.y) / 40) - 1;
    if (r >= 8) c.ev.push({ t: at(sc, 1, 0.62), paint: { fill: [239, 67, 67, 0.4], stroke: [239, 67, 67, 1], sw: 3 }, d: 10 });
  });
  const ring = (x: number, y: number, w: number, h: number, color: string, o: number) => (
    <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={color} strokeWidth={6} opacity={o} />
  );
  const t1tiles: TileSpec[] = [{ ch: '1' }, { ch: '4', red: F(f, at(sc, 1, 0.1), 8) }];
  const shared = (tex1: string, tex2: string, y: number, start: number) => (
    <div style={{ position: 'absolute', left: 620, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: F(f, start, 10) }}>
      <Tex tex={tex1} size={96} />
      <span style={{ border: `7px solid ${C.red}`, borderRadius: '50%', padding: '0 20px', display: 'inline-flex', opacity: 1 }}>
        <Tex tex="2" size={96} color={C.red} />
      </span>
      <Tex tex={tex2} size={96} />
    </div>
  );
  return (
    <>
      <div style={{ opacity: o1 }}>
        {head(f, sc, 0, 2, 'Trap 1: last digit only for 4')}
        <Tiles x={160} y={320} s={1.6} start={at(sc, 0, 0.5)} tiles={t1tiles} />
        <Eq x={160} y={560} start={at(sc, 1, 0.2)} tex={`${tR('14 \\div 4')}`} size={110} />
        <Mk x={620} y={590} ok={false} start={at(sc, 1, 0.3)} />
        <Stage>
          <g opacity={F(f, at(sc, 1, 0.45), 10)}>
            <Cubes cubes={rod} size={40} />
            {[0, 1].map((g) => (
              <rect key={g} x={1420 - 6} y={700 - (g + 1) * 160 - 6} width={52} height={172} rx={10} fill="none" stroke={VIOLET} strokeWidth={6} opacity={F(f, at(sc, 1, 0.52 + g * 0.05), 8)} />
            ))}
            {ring(1420 - 6, 700 - 400 - 6, 52, 92, C.red, F(f, at(sc, 1, 0.62), 8))}
            <text x={1500} y={755} fontSize={50} fontWeight={900} fill={C.red} textAnchor="middle" opacity={F(f, at(sc, 1, 0.7), 10)}>10 isn't a multiple of 4</text>
          </g>
        </Stage>
      </div>
      <div style={{ opacity: o2 }}>
        {head(f, sc, 2, 4, 'Trap 2: combining any two tests')}
        <Tiles x={160} y={320} s={1.6} start={at(sc, 2, 0.3)} tiles={[{ ch: '1' }, { ch: '2' }]} />
        <div style={{ opacity: 1 - F(f, at(sc, 3, 0.0), 8) }}>
          <Eq x={620} y={290} start={at(sc, 2, 0.5)} tex={`${tVi('\\div 4')}`} size={100} />
          <Mk x={800} y={312} ok start={at(sc, 2, 0.58)} />
          <Eq x={620} y={420} start={at(sc, 2, 0.62)} tex={`${tVi('\\div 6')}`} size={100} />
          <Mk x={800} y={442} ok start={at(sc, 2, 0.7)} />
          <Eq x={620} y={550} start={at(sc, 2, 0.84)} tex={`${tR('\\div 24')}`} size={100} />
          <Mk x={890} y={572} ok={false} start={at(sc, 2, 0.92)} />
        </div>
        {shared('4 =', '\\times 2', 300, at(sc, 3, 0.1))}
        {shared('6 =', '\\times 3', 440, at(sc, 3, 0.2))}
        <Tag x={620} y={640} start={at(sc, 3, 0.62)} color={GREEN} size={54}>4 and 9: share only 1 ✓</Tag>
      </div>
      <div style={{ opacity: o3 }}>
        {head(f, sc, 4, null, 'Trap 3: mixing up 3 and 9')}
        <Tiles x={160} y={320} s={1.6} start={at(sc, 4, 0.3)} tiles={[{ ch: '5' }, { ch: '7' }]} />
        <Eq x={620} y={300} start={at(sc, 4, 0.4)} tex={`${tAm('5 + 7')} = 12`} size={100} />
        <Eq x={620} y={440} start={at(sc, 4, 0.62)} tex={`${tG('\\div 3')}`} size={100} />
        <Mk x={800} y={462} ok start={at(sc, 4, 0.7)} />
        <Eq x={620} y={570} start={at(sc, 4, 0.82)} tex={`${tR('\\div 9')}`} size={100} />
        <Mk x={800} y={592} ok={false} start={at(sc, 4, 0.9)} />
      </div>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const g = (a: number) => F(f, at(sc, 1, a), 6) * (1 - F(f, at(sc, 1, a) + 50, 14));
  const glow = [g(0.04), g(0.2), g(0.38), g(0.58), g(0.82)];
  const nine = Array.from({ length: 9 }, (_, i) => i);
  const rem = (x: number, w: number, node: React.ReactNode, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 750, width: w, background: C.card, borderRadius: 24, padding: '8px 0', textAlign: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: F(f, start, 10), transform: `translateY(${(1 - F(f, start, 10)) * 18}px)`, whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
      {node}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 118, textAlign: 'center', fontSize: 68, fontWeight: 900, opacity: F(f, at(sc, 0, 0.3), 12) }}>
        Peel off what the <span style={{ color: VIOLET }}>divisor</span> covers
      </div>
      <RulesCard x={100} y={215} scale={0.74} glow={glow} show={[1, 1, 1, 1, 1].map((_, i) => F(f, at(sc, 0, 0.5 + i * 0.1), 10))} hdr={F(f, at(sc, 0, 0.45), 10)} />
      {/* the 342 picture, small */}
      <Stage>
        <g opacity={F(f, at(sc, 0, 0.7), 12)}>
          <rect x={1250} y={250} width={540} height={170} rx={26} fill="rgba(12,194,129,0.35)" stroke={GREEN} strokeWidth={5} />
          <text x={1520} y={335} fontSize={64} fontWeight={900} fill="#0a8f60" textAnchor="middle" dominantBaseline="central">nines</text>
          <rect x={1250} y={470} width={540} height={150} rx={22} fill="none" stroke={AMBER} strokeWidth={4} strokeDasharray="14 10" />
          <Cubes cubes={nine.map((i) => ({ id: `s${i}`, x: 1270 + i * 58, y: 500, ev: [{ t: 0, paint: { fill: [245, 159, 10, 1], stroke: [217, 132, 0, 1], sw: 2 } }] }))} size={44} />
          <text x={1520} y={590} fontSize={50} fontWeight={900} fill={AMBER} textAnchor="middle" dominantBaseline="central">3 + 4 + 2</text>
        </g>
      </Stage>
      {rem(100, 520, <><Tex tex={`47\\square 2`} size={48} /><span style={{ color: C.muted }}>→</span><span style={{ color: AMBER }}>digit sum</span></>, at(sc, 2, 0.1))}
      {rem(660, 400, <Tex tex={`36 = ${tVi('4')} \\times ${tVi('9')}`} size={48} />, at(sc, 2, 0.4))}
      {rem(1100, 520, <Tex tex={`99 = ${tVi('9')} \\times ${tVi('11')}`} size={48} />, at(sc, 2, 0.72))}
      <SignOff start={at(sc, 3, 0.6)} text="Read the digits!" />
    </>
  );
};
void Tex;
