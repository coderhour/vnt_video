import { useCurrentFrame } from 'remotion';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ZH_FONT } from '../../lib/fonts';
const PAUSE = <span style={{ fontFamily: ZH_FONT }}>暂停，试一试<span style={{ color: '#0cc281' }}>！</span></span>;
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, Ac, Chev, GRN, HEP, HEP_REG, Ln, N9, Pillx, PolyLine, Sec, SideTicks, Txt, VIO, hd, inside, lerp, mp, outside, tAm, tG, tV } from './geo';
import { Chime, Chips, Eq, F, Mk, Say, TICK, view, type ChipState } from './parts';

const N = (f: number, a: number, d = 12) => F(f, a, d);
type P2 = [number, number];

// ---------------- Figure E1: the regular 9-gon ----------------
export const E1 = view(330, 490, 75);
export const UE1 = 75;

const Nine: React.FC<{ f: number; p: number; arcs?: number; ticks?: number; q?: number; hit?: number; ext?: number; sec?: number }> = ({ p, arcs = 0, ticks = 0, q = 0, hit = 0, ext = 0, sec = 0 }) => {
  const m = E1;
  const v4 = N9[4];
  const v3 = N9[3];
  const [a0, a1] = inside(N9, 4);
  const [o0, o1] = outside(N9, 4);
  const inward = lerp(v4, [0, 0], 0.5);
  return (
    <g>
      <PolyLine P={N9} m={m} p={p} w={8} fill={VIO} fo={0.05} />
      {N9.map((v, i) => {
        const [b0, b1] = inside(N9, i);
        return <Ac key={i} c={m(v)} r={UE1 * 0.7} a0={b0} a1={b1} color={VIO} w={8} o={i === 4 ? Math.max(arcs, q) : arcs} />;
      })}
      {N9.map((v, i) => <SideTicks key={i} p={m(v)} q={m(N9[(i + 1) % 9])} o={ticks} />)}
      {q > 0 && hit <= 0 && <Txt p={m(inward)} text="?" size={90} color={VIO} o={q} />}
      {hit > 0 && (
        <g opacity={hit} transform={`translate(${m(inward)[0]} ${m(inward)[1]}) scale(${0.6 + 0.4 * hit})`}>
          <rect x={-95} y={-44} width={190} height={88} rx={44} fill={C.green} />
          <text x={0} y={2} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">140°</text>
        </g>
      )}
      {ext > 0 && <Ln a={m(v4)} b={m(mp(v4, 1.8, hd(v3, v4)))} color={AMB} w={6} dash="12 9" o={ext} />}
      {sec > 0 && <Sec c={m(v4)} r={UE1 * 1.0} a0={o0} a1={o1} fill={AMB} fo={0.45} w={3} o={sec} />}
      {void [a0, a1]}
    </g>
  );
};

const QText: React.FC<{ start: number; x?: number; y?: number; children: React.ReactNode; size?: number; w?: number }> = ({ start, x = 720, y = 190, children, size = 54, w = 1100 }) => (
  <Say x={x} y={y} start={start} w={w} size={size} weight={800}>{children}</Say>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Nine f={f} p={N(f, 4, 70)} q={N(f, at(scene, 0, 0.5), 10)} />
      </Stage>
      <QText start={at(scene, 0, 0.08)}>
        一个正 <span style={{ color: GRN }}>9</span> 边形，<span style={{ color: VIO }}>每个内角</span>是多少度？
      </QText>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = N(f, at(scene, 2, 0.82), 10);
  const gone = 1 - N(f, at(scene, 3, 0), 10) * 0;
  return (
    <>
      <Stage>
        <Nine f={f} p={1} q={1} arcs={N(f, at(scene, 0, 0.5), 10)} ticks={N(f, at(scene, 0, 0.3), 10)} hit={hit} ext={N(f, at(scene, 3, 0.35), 20)} sec={N(f, at(scene, 3, 0.55), 10)} />
      </Stage>
      <Pillx x={720} y={150} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 0, 0.1)} size={40}>正多边形：边都相等，角都相等</Pillx>
      <Eq x={720} y={235} start={at(scene, 1, 0.45)} tex={`(9 - 2) \\times 180^\\circ`} size={64} />
      <Eq x={720} y={315} start={at(scene, 1, 0.75)} tex={`= 7 \\times 180^\\circ`} size={64} />
      <Eq x={720} y={395} start={at(scene, 2, 0.2)} tex={`= ${tG('1260^\\circ')}`} size={64} />
      <Eq x={720} y={485} start={at(scene, 2, 0.5)} tex={`${tG('1260^\\circ')} \\div 9 = ${tV('140^\\circ')}`} size={64} />
      <Eq x={720} y={585} start={at(scene, 3, 0.45)} tex={`360^\\circ \\div 9 = ${tAm('40^\\circ')}`} size={64} />
      <Eq x={720} y={675} start={at(scene, 4, 0.4)} tex={`180^\\circ - ${tAm('40^\\circ')} = ${tV('140^\\circ')}`} size={64} />
      <Mk x={1350} y={690} ok start={at(scene, 4, 0.8)} />
      <Chime at={at(scene, 2, 0.97)} />
      {void [gone, Chev]}
    </>
  );
};

// ---------------- Figure E2: the heptagon ----------------
const E2 = view(265, 619, 70);
const UE2 = 70;
const MORPH = (k: number): P2[] => HEP_REG.map((r, i) => lerp(r, HEP[i], k));
const ANG = [120, 120, 150, 120, 120, 150, 120];
const CH2 = ['2', '3', '4', '5', '6'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Hept: React.FC<{ p: number; morph?: number; labels?: number; qm?: number; angO?: number }> = ({ p, morph = 0, labels = 0, qm = 0 }) => {
  const P = MORPH(morph);
  const c = lerp(P[0], P[3], 0.5);
  const cc: P2 = [1.5, 3.2];
  void c;
  return (
    <g>
      <PolyLine P={P} m={E2} p={p} w={8} fill={VIO} fo={0.05} />
      {P.map((v, i) => {
        const [a0, a1] = inside(P, i);
        const lab = lerp(v, cc, 0.4 + 0.09 * morph);
        return (
          <g key={i}>
            {qm > 0 && <Sec c={E2(v)} r={UE2 * 0.6} a0={a0} a1={a1} fill={C.muted} fo={0.2} w={3} o={qm * (1 - labels)} />}
            {labels > 0 && <Sec c={E2(v)} r={UE2 * 0.6} a0={a0} a1={a1} fill={VIO} fo={0.3} w={3} o={labels} />}
            <Txt p={E2(lab)} text="?" size={52} color={C.muted} o={qm * (1 - labels)} />
            <Txt p={E2(lab)} text={`${ANG[i]}°`} size={42} color={VIO} o={labels} />
          </g>
        );
      })}
    </g>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Hept p={N(f, 4, 60)} qm={N(f, at(scene, 0, 0.6), 10)} />
      </Stage>
      <Pillx x={720} y={160} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 0, 0.5)}>7条边</Pillx>
      <Pillx x={720} y={250} color={VIO} start={at(scene, 1, 0.3)} size={50}>120°</Pillx>
      <Pillx x={900} y={250} color={VIO} start={at(scene, 1, 0.5)} size={50}>150°</Pillx>
      <Say x={720} y={335} start={at(scene, 1, 0.6)} size={44} color={C.muted}>每个角都是其中一种</Say>
      <Say x={720} y={430} start={at(scene, 2, 0.1)} size={58} weight={900}>有几个 <span style={{ color: VIO }}>120°</span> 的角？</Say>
      <Pillx x={60} y={632} color={C.muted} start={at(scene, 0, 0.6)} size={36}>示意图，不按比例</Pillx>
      <Chips x={60} y={712} items={chips2((i) => at(scene, 3, 0.45 + i * 0.1))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Stage>
      <Hept p={1} qm={1} />
    </Stage>
    <Pillx x={60} y={632} color={C.muted} start={0} size={36}>示意图，不按比例</Pillx>
    <Pillx x={720} y={160} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={0}>7条边</Pillx>
    <Pillx x={720} y={250} color={VIO} start={0} size={50}>120°</Pillx>
    <Pillx x={900} y={250} color={VIO} start={0} size={50}>150°</Pillx>
    <Say x={720} y={340} start={0} size={52} weight={900}>有几个 <span style={{ color: VIO }}>120°</span> 的角？</Say>
    <Chips x={60} y={712} items={chips2(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1500} y={720} tick={TICK} label={PAUSE} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} />;

const Box: React.FC<{ x: number; y: number; v: number; start: number; flip?: number; tint?: boolean }> = ({ x, y, v, start, flip = 0, tint }) => {
  const f = useCurrentFrame();
  const o = N(f, start, 10);
  const is120 = flip > 0.5;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 16, width: 118, height: 84, borderRadius: 18, background: is120 ? 'rgba(123,97,255,0.18)' : C.card, border: `4px solid ${is120 ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: is120 ? VIO : C.ink, opacity: o, transform: `scale(${1 + 0.15 * Math.sin(flip * Math.PI)})` }}>
      {is120 ? 120 : v}
      {void tint}
    </div>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const morph = N(f, at(scene, 4, 0.42), 50);
  const labels = N(f, at(scene, 4, 0.78), 10);
  const qm = N(f, at(scene, 0, 0.4), 10);
  const ex = N(f, at(scene, 3, 0.45), 8); // one example box flips
  const five = N(f, at(scene, 4, 0.78), 8);
  const out6 = at(scene, 5, 0.0);
  const out8 = at(scene, 8, 0.0);
  const rev = at(scene, 4, 0.8);
  const boxFlip = (i: number) => (ANG[i] === 120 ? (i === 0 ? Math.max(ex, five) : five) : 0);
  const BX = (i: number) => 760 + i * 130;
  const dimAt = [at(scene, 7, 0.5), at(scene, 8, 0.4), at(scene, 8, 0.12), undefined, at(scene, 8, 0.68)];
  const chips: ChipState[] = chips2(() => -20).map((c, i) => ({ ...c, dim: dimAt[i], right: i === 3 ? rev : undefined }));
  const row = (i: number, y: number, tex: string, s: number, o?: number) => <Eq key={i} x={760} y={y} start={s} tex={tex} size={58} out={o} />;
  return (
    <>
      <Stage>
        <Hept p={1} morph={morph} labels={labels} qm={qm} />
      </Stage>
      {row(0, 140, `(7 - 2) \\times 180^\\circ`, at(scene, 0, 0.45))}
      {row(1, 220, `= 5 \\times 180^\\circ = ${tG('900^\\circ')}`, at(scene, 1, 0.3))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Box key={i} x={BX(i)} y={320} v={150} start={at(scene, 2, 0.12 + i * 0.05)} flip={boxFlip(i)} />
      ))}
      <div style={{ position: 'absolute', left: BX(0) - 30, width: 180, top: 412, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.ink, opacity: N(f, at(scene, 3, 0.75), 8) * (1 - N(f, at(scene, 4, 0.2), 8)) }}>−30°</div>
      {row(2, 480, `7 \\times 150^\\circ = ${tG('1050^\\circ')}`, at(scene, 2, 0.6), out6)}
      {row(3, 570, `${tG('1050^\\circ')} - ${tG('900^\\circ')} = 150^\\circ`, at(scene, 3, 0.1), out6)}
      <Pillx x={1386} y={575} color={C.red} start={at(scene, 3, 0.3)} out={out6} size={38}>多了</Pillx>
      {row(4, 660, `150^\\circ \\div 30^\\circ = 5`, at(scene, 4, 0.25), out6)}
      {/* L6: check */}
      {row(5, 480, `5 \\times 120^\\circ = 600^\\circ`, at(scene, 5, 0.5), out8)}
      {row(6, 570, `2 \\times 150^\\circ = 300^\\circ`, at(scene, 6, 0.2), out8)}
      {row(7, 660, `600^\\circ + 300^\\circ = ${tG('900^\\circ')}`, at(scene, 6, 0.7), out8)}
      <Mk x={1370} y={668} ok start={at(scene, 6, 0.9)} out={out8} />
      {/* L8-L9: the wrong choices */}
      {[['4', '930'], ['3', '960'], ['6', '870']].map(([c, v], i) => (
        <div key={c}>
          {row(10 + i, 480 + i * 90, `${c} \\to ${v}^\\circ`, at(scene, 8, 0.12 + i * 0.27))}
          <Eq x={1100} y={480 + i * 90} start={at(scene, 9, 0.1 + i * 0.12)} tex={`\\neq 900^\\circ`} size={58} color={C.red} />
        </div>
      ))}
      <Pillx x={60} y={632} color={C.muted} start={-20} out={at(scene, 4, 0.8)} size={36}>示意图，不按比例</Pillx>
      <Chips x={60} y={712} items={chips} tags={{ 0: { text: '150° 角的个数', start: at(scene, 7, 0.5) } }} />
      <Chime at={at(scene, 4, 0.97)} />
      {void [Chev, tAm, tV, Ln]}
    </>
  );
};
