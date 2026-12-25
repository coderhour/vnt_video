import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ALL, Card, Chip, CHIME, G, Lbl, lerp3, mid, Mk, mkPj, Prism, PT, SIDE, Svg, TexAt, TICK, V3, VCard, VT, win, XC, YC, ZC } from './parts';
import { GZ, tick } from './scenes1';

const L = at;
const O3: V3 = [0, 0, 0];
const OFF: Record<string, [number, number]> = { PQ: [0, 44], PR: [44, 20], QR: [22, -40], tPQ: [0, 42], tPR: [-46, -6], tQR: [18, -44], PP: [-44, 0], QQ: [44, 0], RR: [44, 0] };

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { cx: 1400, cy: 470, s: 80 };
  const pj = mkPj(g);
  const t = (i: number) => L(scene, i, 0), e = (i: number) => (i < 3 ? L(scene, i + 1, 0) : undefined);
  const card = (i: number, name: string, rows: React.ReactNode) => (
    <>
      <Card x={60} y={130} w={860} start={t(i)} end={e(i)} border={C.red} size={46}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 8 }}><Mk x={0} y={0} ok={false} start={t(i) + 6} size={48} /><span style={{ marginLeft: 60, color: C.red, fontWeight: 900, fontSize: 52 }}>{name}</span></div>
        {rows}
      </Card>
    </>
  );
  const P0 = VT[0], P1 = VT[3];
  const halfLow = ease(f, t(1) + 20, 10);
  const ext: V3 = [P1[0], P1[1], P1[2] + 3];
  return (
    <>
      {card(0, 'Choice A', <Tex tex="\dfrac13\cdot9\sqrt3\cdot6=18\sqrt3" size={54} />)}
      {card(1, 'Choice B', <Tex tex="9\sqrt3\cdot3=27\sqrt3" size={54} />)}
      {card(2, 'Choice D', <Tex tex="9\sqrt3\cdot9=81\sqrt3" size={54} />)}
      {card(3, 'Choice E', <><Tex tex="6\cdot3\sqrt3=18\sqrt3" size={52} /><div style={{ opacity: ease(f, L(scene, 3, 0.4), 10) }}><Tex tex="18\sqrt3\cdot6=108\sqrt3" size={52} /></div></>)}
      <Svg>
        <g opacity={win(f, t(0), e(0))}>
          <polygon points="960,700 1250,740 1330,640" fill={C.red} fillOpacity={0.15} stroke="#333" strokeWidth={8} strokeLinejoin="round" />
          <polyline points="960,700 1120,300 1250,740" fill="none" stroke="#333" strokeWidth={8} strokeLinejoin="round" />
          <polyline points="1120,300 1330,640" fill="none" stroke="#333" strokeWidth={8} strokeDasharray="3 14" strokeLinecap="round" />
          <polygon points="960,700 1120,300 1250,740" fill={C.red} fillOpacity={0.1} />
          <Prism g={{ cx: 1640, cy: 450, s: 58 }} />
        </g>
        <g opacity={win(f, t(1), e(1))}>
          <Prism g={g} edge={(n) => (n === 'PP' ? { c: '#bbb', w: 8 } : undefined)}>
            {(p) => <line x1={p(P0)[0]} y1={p(P0)[1]} x2={p(lerp3(P0, P1, 0.5))[0]} y2={p(lerp3(P0, P1, 0.5))[1]} stroke={XC} strokeWidth={16} strokeLinecap="round" opacity={halfLow} />}
          </Prism>
        </g>
        <g opacity={win(f, t(2), e(2))}>
          <Prism g={g} edge={(n) => (n === 'PP' ? { c: XC, w: 14 } : undefined)}>
            {(p) => <line x1={p(P1)[0]} y1={p(P1)[1]} x2={p(ext)[0]} y2={p(ext)[1]} stroke={C.red} strokeWidth={14} strokeDasharray="4 16" strokeLinecap="round" opacity={ease(f, t(2) + 40, 12)} />}
          </Prism>
        </g>
      </Svg>
      <Lbl x={930} y={770} w={400} size={46} color={C.red} align="center" start={t(0) + 20} end={e(0)}>a pyramid (⅓)</Lbl>
      <Lbl x={1470} y={770} w={400} size={46} color={C.ink} align="center" start={t(0) + 30} end={e(0)}>a prism has no ⅓</Lbl>
      <TexAt x={pj(lerp3(P0, P1, 0.25))[0] - 55} y={pj(lerp3(P0, P1, 0.25))[1] - 40} w={80} size={60} color={XC} start={t(1) + 30} end={e(1)} tex="3" />
      <Lbl x={pj(lerp3(P0, P1, 0.75))[0] - 340} y={pj(lerp3(P0, P1, 0.75))[1] - 28} w={300} size={44} color={C.red} align="right" start={t(1) + 50} end={e(1)}>the other 3 is missing</Lbl>
      <TexAt x={490} y={400} w={400} size={56} color={XC} start={t(2) + 14} end={e(2)} tex="3+3=6" />
      <TexAt x={490} y={500} w={400} size={52} color={C.red} start={t(2) + 44} end={e(2)} tex="3+3+3=9" />
      <TexAt x={1400} y={300} w={900} size={64} start={t(3) + 40} end={undefined} tex={'\\textcolor{#ef4343}{\\dfrac12}\\cdot6\\cdot3\\sqrt3=9\\sqrt3'} />
      <Lbl x={1400} y={470} w={800} size={52} color={C.red} align="center" start={L(scene, 3, 0.65)}>Choice E leaves out this ½</Lbl>
    </>
  );
};

// ============================================================ variant-q / try2
const GV: G = { cx: 1400, cy: 470, s: 72 };
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg><Prism g={GV} edge={(n) => { const o = ease(f, L(scene, 1, 0.1 + 0.05 * ALL.indexOf(n)), 8); return o > 0 ? { c: C.primary, w: 8 + 5 * o } : undefined; }} /></Svg>
      <VCard x={60} y={130} w={860} size={42} marks={[L(scene, 1, 0.5), L(scene, 1, 0.8)]} />
      <TexAt x={490} y={560} w={860} size={56} start={L(scene, 1, 0.45)} tex={'\\text{sum of the 9 edges}=36'} />
      <Chip x={60} y={680} color={C.violet} size={60} solid start={L(scene, 1, 0.8)}>Volume = ?</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Prism g={{ cx: 1300, cy: 185, s: 40 }} /></Svg>
    <VCard x={60} y={130} w={860} size={42} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { cx: 1400, cy: 400, s: 62 };
  const pj = mkPj(g);
  return (
    <>
      <Svg><Prism g={g} edge={(n) => { const o = ease(f, L(scene, 0, 0.3 + 0.06 * ALL.indexOf(n)), 8); return o > 0 ? { c: C.primary, w: 8 + 5 * o } : undefined; }} /></Svg>
      {ALL.map((n) => <PT key={n} pj={pj} p={mid(n)} dx={OFF[n][0] * 0.9} dy={OFF[n][1] * 0.9} size={54} w={70} color={C.red} start={L(scene, 1, 0.5)}>4</PT>)}
      <TexAt x={480} y={140} w={860} size={68} start={L(scene, 1, 0.5)} tex="36\div9=4" />
      <TexAt x={480} y={245} w={860} size={64} start={L(scene, 2, 0.1)} tex="4^2-2^2=12" />
      <TexAt x={480} y={345} w={860} size={64} start={L(scene, 2, 0.6)} tex="\sqrt{12}=2\sqrt3" />
      <TexAt x={480} y={465} w={860} size={64} start={L(scene, 3, 0.45)} tex="\dfrac12\cdot4\cdot2\sqrt3=4\sqrt3" />
      <TexAt x={480} y={630} w={860} size={72} start={L(scene, 4, 0.4)} tex="4\sqrt3\cdot4\phantom{=16\sqrt3}" />
      <TexAt x={480} y={630} w={860} size={72} start={L(scene, 4, 0.75)} tex="\textcolor{transparent}{4\sqrt3\cdot4}=16\sqrt3" />
      <Answer x={1720} y={740} value="✓" start={L(scene, 4, 0.98)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pz = mkPj(GZ);
  const g: G = { cx: 1400, cy: 480, s: 80 };
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const P = VT[0];
  const mine = ['PQ', 'PR', 'PP'];
  const v0 = win(f, 0, l1), v1 = win(f, l1, l2);
  const sc = [XC, YC, ZC];
  return (
    <>
      <Svg>
        <g opacity={v0}>
          <Prism g={GZ} ball={0.8} edge={(n) => (mine.includes(n) ? { c: '#333', w: 10 } : { c: '#333', w: 7, o: 0.3 })} dots={(n) => (mine.includes(n) ? 1 : 0)}>
            {(p) => (<>{mine.map((n, k) => { const T = mid(n); const a = p(P), b = p(T); return <g key={n} opacity={ease(f, L(scene, 0, 0.3 + 0.15 * k), 10)}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={XC} strokeWidth={14} strokeLinecap="round" />{tick(a, b)}</g>; })}<circle cx={p(O3)[0]} cy={p(O3)[1]} r={10} fill={C.ink} /></>)}
          </Prism>
        </g>
        <g opacity={v1}>
          <Prism g={g} edge={(n) => (SIDE.includes(n) ? undefined : { c: '#333', w: 7, o: 0.3 })} dots={() => 1}>
            {(p) => (<>{SIDE.map((n, k) => { const a = p(VT[k]), m = p(mid(n)), b = p(VT[k + 3]); const o = ease(f, l1 + 10 + 12 * k, 10); return <g key={n} opacity={o}><line x1={a[0]} y1={a[1]} x2={m[0]} y2={m[1]} stroke={sc[k]} strokeWidth={14} strokeLinecap="round" /><line x1={m[0]} y1={m[1]} x2={b[0]} y2={b[1]} stroke={sc[k]} strokeWidth={14} strokeLinecap="round" opacity={0.6} />{tick(a, m)}{tick(m, b)}</g>; })}</>)}
          </Prism>
        </g>
      </Svg>
      <PT pj={pz} p={P} dx={-40} dy={10} size={60} start={0} end={l1}>P</PT>
      <Lbl x={60} y={300} w={820} size={54} color={XC} start={L(scene, 0, 0.55)} end={l1}>three equal stretches</Lbl>
      <TexAt x={480} y={300} w={860} size={84} start={L(scene, 1, 0.6)} end={l2} tex="2x=2y=2z" />
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void [Chip, ZC];
