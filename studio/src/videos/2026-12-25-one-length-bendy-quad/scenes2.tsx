import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, Ang, ArcOn, B, Cc, D, E, F, G, GREEN, MQ, MS, MV, Pulse, Quad, SpinFig, VA, VARP, VB_, VC, VD, VE, dir, mapLerp, mid, rot, smooth, unit, R3, morphP } from './geo';
import { AC, Chime, QCard, XQ } from './scenes1';
import { AMBER, At, Badge, Card, Chip, Dt, Hatch, L, Ln, NEVER, P2, PURPLE, Pg, RED, RightMark, Svg, TICK, TexRow, tA, tG, tP, tR, win, type Map2, type XY } from './parts';

const XS = 1070;
const GB: XY = [4 * R3, -4];
const sq3 = (n: string) => `${n}\\sqrt3`;

// ============================================================ sol1-spin
export const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapLerp(MQ, MS, smooth(f, L(scene, 0, 0.05), L(scene, 0, 0.55)));
  const t = smooth(f, L(scene, 2, 0.12), L(scene, 2, 0.8));
  const gap = 0.17 * Math.sin(Math.PI * smooth(f, L(scene, 0, 0.55), L(scene, 0, 0.98)));
  const g1 = L(scene, 1, 0.1);
  return (
    <>
      <SpinFig m={m} t={t} gap={gap} eAt={L(scene, 3, 0.35)} fillO={ease(f, L(scene, 0, 0.5), 12)} />
      <Svg>
        <Ln m={m} a={A} b={B} color={RED} w={13} start={g1} end={g1 + 55} draw={8} />
        <Ln m={m} a={B} b={Cc} color={RED} w={13} start={g1 + 6} end={t > 0 ? g1 + 6 : g1 + 60} draw={8} />
      </Svg>
      <Pulse m={m} p={B} color={C.ink} start={L(scene, 1, 0.6)} r={26} />
      <ArcOn m={m} c={B} r={8} a0={210} a1={330} color={AMBER} w={12} start={L(scene, 3, 0.05)} />
      <AC x={XS} y={90} start={L(scene, 0, 0.1)} />
      <Card x={XS} y={220} w={800} size={46} start={L(scene, 0, 0.5)} color={C.ink}>cut along <b>BD</b>: two triangles</Card>
      <Card x={XS} y={350} w={800} size={46} start={L(scene, 1, 0.3)} color={PURPLE}>spin the purple triangle about <b>B</b></Card>
      <Card x={XS} y={480} w={800} size={46} start={L(scene, 2, 0.25)} color={RED}><b>BC</b> lands on <b>BA</b>: equal sides</Card>
      <Card x={XS} y={610} w={800} size={46} start={L(scene, 3, 0.2)} color={AMBER}>corner <b>D</b> swings to a new spot</Card>
    </>
  );
};

// ============================================================ sol1-straight
export const Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MS;
  const sm = ease(f, L(scene, 2, 0.1), 14);
  return (
    <>
      <SpinFig m={m} t={1} eAt={-999} seam={sm} bold={L(scene, 1, 0.3)} outAt={L(scene, 2, 0.35)} fillO={1 - 0.3 * sm} />
      <Ang m={m} v={Cc} a0={dir(Cc, D)} a1={dir(Cc, B)} rp={48} color={PURPLE} dash="8 8" start={L(scene, 0, 0.4)} />
      <Ln m={m} a={Cc} b={A} color={PURPLE} w={4} dash="8 10" start={L(scene, 0, 0.55)} end={L(scene, 1, 0.3)} draw={26} />
      <Ang m={m} v={A} a0={dir(A, B)} a1={dir(A, D)} rp={70} color={GREEN} start={L(scene, 0, 0.2)} />
      <Ang m={m} v={A} a0={dir(A, E)} a1={dir(A, B)} rp={70} color={PURPLE} start={L(scene, 0, 0.6)} />
      <At m={m} p={A} dx={100} dy={52} start={L(scene, 1, 0.1)} size={62} color={C.ink}>180°</At>
      <AC x={XS} y={90} start={-999} />
      <Card x={XS} y={220} w={800} size={46} start={L(scene, 1, 0.3)} color={C.ink}>no bend at <b>A</b>: <b>D, A, E</b> on one line</Card>
      <Chip x={XS} y={400} start={L(scene, 2, 0.5)} color={GREEN} solid size={56}>4 sides → 1 triangle</Chip>
      <Chip x={XS} y={510} start={L(scene, 2, 0.7)} color={C.ink} size={52}>same area</Chip>
    </>
  );
};

// ============================================================ sol1-triangle
export const Triangle: SceneComponent = ({ scene }) => {
  const m = MS;
  const a1 = L(scene, 1, 0.1), a2 = L(scene, 1, 0.3), a3 = L(scene, 1, 0.6);
  return (
    <>
      <SpinFig m={m} t={1} eAt={-999} seam={1} outAt={-999} eightAt={L(scene, 0, 0.15)} fillO={0.7} />
      <Ang m={m} v={B} a0={dir(B, D)} a1={dir(B, A)} rp={58} color={GREEN} start={a1} end={a3 + 4} />
      <Ang m={m} v={B} a0={dir(B, A)} a1={dir(B, E)} rp={58} color={PURPLE} start={a2} end={a3 + 4} />
      <Ang m={m} v={B} a0={dir(B, D)} a1={dir(B, E)} rp={62} color={C.ink} start={a3} label="120°" ld={140} lsize={52} />
      <Ang m={m} v={B} a0={dir(B, Cc)} a1={dir(B, A)} rp={110} color="#94a3b8" dash="10 8" start={L(scene, 1, 0.75)} />
      <Ang m={m} v={D} a0={0} a1={30} rp={80} color={C.ink} start={L(scene, 2, 0.45)} label="30°" ld={150} lsize={50} />
      <Ang m={m} v={E} a0={150} a1={180} rp={80} color={C.ink} start={L(scene, 2, 0.55)} label="30°" ld={150} lsize={50} />
      <AC x={XS} y={90} start={-999} />
      <Card x={XS} y={220} w={800} size={46} start={L(scene, 0, 0.2)} color={C.ink}><b>BD</b> and <b>BE</b> are both <b>8</b></Card>
      <Card x={XS} y={350} w={800} size={46} start={L(scene, 1, 0.5)} color={AMBER}>both pieces of the old corner</Card>
      <TexRow x={XS} y={490} tex="180^\circ-120^\circ=60^\circ" size={56} start={L(scene, 2, 0.15)} />
    </>
  );
};

// ============================================================ sol1-area
export const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MS;
  const chimeAt = scene.lines[6].from + scene.lines[6].frames;
  const mir = win(f, L(scene, 1, 0.1), L(scene, 2, 0.6));
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(scene, 1, 0.6)) / 50)));
  return (
    <>
      <SpinFig m={m} t={1} eAt={-999} seam={1} eightAt={-999} fillO={0.4} />
      <Svg>
        <Pg m={m} pts={[D, G, B]} fill="rgba(245,165,36,0.22)" start={L(scene, 0, 0.5)} />
        <Pg m={m} pts={[G, E, B]} fill="rgba(20,184,166,0.22)" start={L(scene, 0, 0.6)} />
        <Ln m={m} a={B} b={G} color={C.ink} w={8} start={L(scene, 0, 0.15)} draw={14} />
        <Pg m={m} pts={[D, G, GB]} fill="rgba(245,165,36,0.18)" stroke={AMBER} dash="12 9" start={L(scene, 1, 0.1)} end={L(scene, 2, 0.6)} />
        <Ln m={m} a={B} b={GB} color={AMBER} w={6} dash="12 9" start={L(scene, 1, 0.12)} end={L(scene, 2, 0.6)} />
        <Ln m={m} a={D} b={GB} color={AMBER} w={6} dash="12 9" start={L(scene, 1, 0.1)} end={L(scene, 2, 0.6)} />
        <Ln m={m} a={D} b={B} color={GREEN} w={12} start={L(scene, 1, 0.6)} end={L(scene, 1, 0.6) + 60} op={0.9} />
        <Ln m={m} a={B} b={GB} color={GREEN} w={12} start={L(scene, 1, 0.64)} end={L(scene, 1, 0.64) + 60} op={0.9} />
        <Ln m={m} a={GB} b={D} color={GREEN} w={12} start={L(scene, 1, 0.68)} end={L(scene, 1, 0.68) + 60} op={0.9} />
        <RightMark m={m} start={L(scene, 0, 0.35)} at={G} d1={[-1, 0]} d2={[0, 1]} size={28} />
      </Svg>
      <At m={m} p={G} dx={0} dy={46} start={L(scene, 0, 0.3)} size={52}>G</At>
      <Ang m={m} v={D} a0={0} a1={30} rp={96} color={C.ink} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.6)} />
      <Ang m={m} v={D} a0={330} a1={360} rp={96} color={AMBER} start={L(scene, 1, 0.4)} end={L(scene, 2, 0.6)} />
      <At m={m} p={mid(D, GB)} dx={-42} dy={8} start={L(scene, 1, 0.65)} end={L(scene, 2, 0.6)} size={56} color={GREEN}>8</At>
      <At m={m} p={[4 * R3, -2]} dx={42} dy={0} start={L(scene, 1, 0.7)} end={L(scene, 2, 0.6)} size={56} color={GREEN}>8</At>
      <At m={m} p={mid(D, B)} dx={-34} dy={-30} start={L(scene, 1, 0.6)} size={56}>8</At>
      <At m={m} p={mid(B, G)} dx={34} dy={0} start={L(scene, 2, 0.35)} size={58} color={RED}>4</At>
      <TexRow x={XS - 70} y={90} tex={`${tA('30^\\circ')}+${tA('30^\\circ')}=60^\\circ`} size={56} start={L(scene, 1, 0.3)} />
      <TexRow x={XS - 70} y={190} tex="DG^2=8^2-4^2=64-16=48" size={50} start={L(scene, 3, 0.25)} />
      <TexRow x={XS - 70} y={290} tex="48=16\times3," size={50} start={L(scene, 4, 0.15)} />
      <TexRow x={XS - 70} y={290} tex="\phantom{48=16\times3,\ }DG=4\sqrt3" size={50} start={L(scene, 4, 0.55)} />
      <TexRow x={XS - 70} y={390} tex="DE=2\times4\sqrt3=8\sqrt3" size={50} start={L(scene, 5, 0.3)} />
      <TexRow x={XS - 30} y={480} tex="\dfrac12\times8\sqrt3\times4" size={54} start={L(scene, 6, 0.2)} />
      <TexRow x={XS - 30} y={480} tex="\phantom{\dfrac12\times8\sqrt3\times4}=16\sqrt3" size={54} start={L(scene, 6, 0.5)} />
      <Badge x={XS - 30} y={680} w={420} h={110} tex="\text{C}\ \ 16\sqrt3" start={L(scene, 6, 0.75)} chimeAt={chimeAt} />
      <div style={{ display: 'none' }}>{mir + flash}</div>
    </>
  );
};

// ============================================================ sol2-cut
const CutFig: React.FC<{ s?: Record<string, number> }> = ({ s = {} }) => {
  const m = MS;
  const T = (k: string) => s[k] ?? -999;
  return (
    <>
      <Quad m={m} angs={null} noEight={false} eightAt={-999} cd={[50, -4]} />
      <Svg>
        <Ln m={m} a={B} b={F} color={C.ink} w={8} start={T('bf')} draw={14} />
        <RightMark m={m} start={T('bf') + 6} at={F} d1={unit(F, B)} d2={unit(F, Cc)} size={26} />
        <Ln m={m} a={A} b={G} color={C.ink} w={6} dash="12 9" start={T('g')} draw={14} />
        <Ln m={m} a={B} b={G} color={C.ink} w={8} start={T('g') + 10} draw={14} />
        <RightMark m={m} start={T('g') + 18} at={G} d1={unit(G, B)} d2={[-1, 0]} size={26} />
      </Svg>
      <Dt m={m} p={F} color={C.ink} r={9} start={T('bf')} ring={false} />
      <At m={m} p={F} dx={-44} dy={-8} start={T('bf')} size={54}>F</At>
      <Dt m={m} p={G} color={C.ink} r={9} start={T('g') + 8} ring={false} />
      <At m={m} p={G} dx={0} dy={48} start={T('g') + 8} size={54}>G</At>
    </>
  );
};
export const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MS;
  const t5 = smooth(f, L(scene, 5, 0.2), L(scene, 5, 0.75));
  const mv = f >= L(scene, 5, 0.15);
  const pts = (p: XY) => P2(m, p).join(',');
  return (
    <>
      <CutFig s={{ bf: L(scene, 0, 0.45), g: L(scene, 1, 0.35) }} />
      <Svg>
        <Pg m={m} pts={[B, Cc, F]} fill="rgba(123,97,255,0.25)" start={L(scene, 2, 0.2)} end={L(scene, 5, 0.15)} />
        <Pg m={m} pts={[B, A, G]} fill="none" stroke={AMBER} dash="12 9" sw={7} start={L(scene, 2, 0.3)} />
        <Ln m={m} a={B} b={Cc} color={RED} w={13} start={L(scene, 2, 0.6)} end={L(scene, 2, 0.6) + 50} draw={8} />
        <Ln m={m} a={B} b={A} color={RED} w={13} start={L(scene, 2, 0.65)} end={L(scene, 2, 0.65) + 50} draw={8} />
        {mv && (
          <>
            <polygon points={[B, Cc, F].map(pts).join(' ')} fill="none" stroke="#64748b" strokeWidth={5} strokeDasharray="10 9" opacity={0.6} />
            <polygon points={[B, rot(Cc, B, 120 * t5), rot(F, B, 120 * t5)].map(pts).join(' ')} fill="rgba(123,97,255,0.32)" stroke={PURPLE} strokeWidth={8} strokeLinejoin="round" />
          </>
        )}
      </Svg>
      <Ang m={m} v={Cc} a0={dir(Cc, D)} a1={dir(Cc, B)} rp={52} color={PURPLE} start={L(scene, 3, 0.2)} end={L(scene, 4, 0.5)} />
      <Ang m={m} v={A} a0={dir(A, B)} a1={dir(A, D)} rp={64} color={GREEN} start={L(scene, 3, 0.3)} end={L(scene, 4, 0.9)} />
      <Ang m={m} v={A} a0={dir(A, G)} a1={dir(A, B)} rp={88} color={PURPLE} start={L(scene, 4, 0.1)} />
      <TexRow x={XS} y={90} tex="BF\perp CD,\ BG\perp DA" size={50} start={L(scene, 1, 0.6)} />
      <TexRow x={XS} y={210} tex="BC=BA" size={54} start={L(scene, 2, 0.5)} />
      <TexRow x={XS} y={330} tex={`${tP('\\angle C')}+${tG('\\angle A')}=180^\\circ`} size={54} start={L(scene, 3, 0.35)} box={C.violet} />
      <TexRow x={XS} y={450} tex={`${tP('\\text{small angle}')}+${tG('\\angle A')}=180^\\circ`} size={52} start={L(scene, 4, 0.2)} />
      <TexRow x={XS} y={560} tex={`${tP('\\text{small angle}')}=${tP('\\angle C')}`} size={52} start={L(scene, 4, 0.65)} box={PURPLE} />
      <Chip x={XS} y={700} start={L(scene, 5, 0.3)} color={PURPLE} solid size={54}>same triangle: trim, patch</Chip>
    </>
  );
};

// ============================================================ sol2-area
const KiteMini: React.FC<{ m: Map2; k: number; start: number; end: number }> = ({ m, k, start, end }) => {
  const f = useCurrentFrame();
  const a = 3 * R3 + 2 * R3 * Math.sin(Math.PI * k);
  const P = morphP(a);
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}><Quad m={m} P={P} labels={false} eightAt={-999} /></div>;
};
export const SolArea2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MS;
  const chimeAt = scene.lines[3].from + scene.lines[3].frames;
  const out = 1 - ease(f, L(scene, 4, 0.0), 10);
  const mini: Map2 = { ox: 120, oy: 590, s: 60 };
  const k = smooth(f, L(scene, 4, 0.25), L(scene, 4, 0.85));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: out }}>
        <Svg>
          <Pg m={m} pts={[D, G, B, F]} fill="rgba(123,97,255,0.12)" start={L(scene, 0, 0.1)} />
          <Pg m={m} pts={[D, G, B]} fill="rgba(12,194,129,0.28)" start={L(scene, 1, 0.3)} />
          <Pg m={m} pts={[D, B, F]} fill="rgba(123,97,255,0.28)" start={L(scene, 1, 0.4)} />
          <Ln m={m} a={D} b={G} color={C.ink} w={8} start={-999} />
          <Ln m={m} a={G} b={B} color={C.ink} w={8} start={-999} />
          <Ln m={m} a={B} b={F} color={C.ink} w={8} start={-999} />
          <Ln m={m} a={F} b={D} color={C.ink} w={8} start={-999} />
          <Ln m={m} a={D} b={B} color={C.ink} w={8} start={L(scene, 1, 0.1)} draw={14} />
          <Hatch m={m} a={B} b={F} color={RED} start={L(scene, 0, 0.3)} />
          <Hatch m={m} a={B} b={G} color={RED} start={L(scene, 0, 0.3)} />
          <RightMark m={m} start={L(scene, 0, 0.5)} at={F} d1={unit(F, B)} d2={unit(F, D)} size={26} />
          <RightMark m={m} start={L(scene, 0, 0.5)} at={G} d1={unit(G, B)} d2={unit(G, D)} size={26} />
        </Svg>
        {[D, G, B, F].map((p, i) => <Dt key={i} m={m} p={p} color={C.ink} r={10} start={-999} ring={false} />)}
        <At m={m} p={D} dx={-46} dy={34} start={-999} size={54}>D</At>
        <At m={m} p={G} dx={0} dy={48} start={-999} size={54}>G</At>
        <At m={m} p={B} dx={48} dy={-26} start={-999} size={54}>B</At>
        <At m={m} p={F} dx={-44} dy={-8} start={-999} size={54}>F</At>
        <Ang m={m} v={D} a0={0} a1={30} rp={90} color={GREEN} start={L(scene, 1, 0.5)} />
        <Ang m={m} v={D} a0={30} a1={60} rp={106} color={PURPLE} start={L(scene, 1, 0.6)} />
        <At m={m} p={D} dx={165} dy={-34} start={L(scene, 2, 0.15)} size={50}>30°</At>
        <At m={m} p={mid(B, D)} dx={-34} dy={-34} start={L(scene, 2, 0.3)} size={56}>8</At>
        <At m={m} p={mid(B, F)} dx={42} dy={-14} start={L(scene, 2, 0.5)} size={54} color={RED}>4</At>
        <At m={m} p={mid(B, G)} dx={34} dy={0} start={L(scene, 2, 0.55)} size={54} color={RED}>4</At>
        <At m={m} p={mid(D, F)} dx={-62} dy={0} start={L(scene, 2, 0.75)} size={50}>{'4√3'}</At>
        <At m={m} p={mid(D, G)} dx={0} dy={40} start={L(scene, 2, 0.8)} size={50}>{'4√3'}</At>
        <TexRow x={XS} y={90} tex="\dfrac12\cdot4\cdot4\sqrt3=8\sqrt3" size={54} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.0)} />
        <TexRow x={XS} y={260} tex="2\times8\sqrt3=16\sqrt3\ \checkmark" size={58} start={L(scene, 3, 0.55)} end={L(scene, 4, 0.0)} box={C.green} />
      </div>
      <Chime at={chimeAt} />
      <KiteMini m={mini} k={k} start={L(scene, 4, 0.1)} end={L(scene, 5, 0.1)} />
      <Chip x={XS - 120} y={120} start={L(scene, 4, 0.2)} end={L(scene, 5, 0.1)} color={C.ink} size={48}>one length, two angles</Chip>
      <Chip x={XS - 120} y={640} start={L(scene, 4, 0.5)} end={L(scene, 5, 0.1)} color={GREEN} solid size={50}>same clues, same area</Chip>
      <Pill x={XS - 160} y={220} start={L(scene, 5, 0.2)} color={GREEN} icon="spin">Spin → one big triangle</Pill>
      <Pill x={XS - 160} y={350} start={L(scene, 5, 0.6)} color={PURPLE} icon="trim">Trim + patch → right angles</Pill>
    </>
  );
};
const Pill: React.FC<{ x: number; y: number; start: number; color: string; icon: 'spin' | 'trim'; children: React.ReactNode }> = ({ x, y, start, color, icon, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '10px 34px 10px 22px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <svg width={52} height={52} viewBox="0 0 52 52">
        {icon === 'spin' ? <><path d="M40 20 A16 16 0 1 0 42 30" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" /><path d="M42 8 V22 H28" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></> : <path d="M10 8 V42 H44 M10 28 H26 V42" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {children}
    </div>
  );
};

// ============================================================ traps
const TCard: React.FC<{ y: number; h: number; start: number; end?: number; letter: string; children: React.ReactNode }> = ({ y, h, start, end, letter, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, minHeight: h, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${RED}`, borderRadius: 24, padding: '22px 26px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MS;
  const fl = (a: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 60)));
  const e1 = L(scene, 1, 0.1), e2 = L(scene, 2, 0.1), e3 = L(scene, 4, 0.1);
  return (
    <>
      <Svg>
        <Pg m={m} pts={[D, G, B]} fill={`rgba(239,67,67,${0.4 * fl(L(scene, 0, 0.3))})`} start={-999} />
        <Pg m={m} pts={[D, E, B]} fill={`rgba(239,67,67,${0.35 * fl(L(scene, 1, 0.3))})`} start={-999} />
        <Pg m={m} pts={[D, E, B]} fill="rgba(12,194,129,0.10)" stroke={C.ink} sw={8} start={-999} />
        <Ln m={m} a={B} b={G} color={C.ink} w={7} dash="12 9" start={-999} />
      </Svg>
      {[D, E, B, G].map((p, i) => <Dt key={i} m={m} p={p} color={C.ink} r={9} start={-999} ring={false} />)}
      <At m={m} p={D} dx={-46} dy={34} start={-999} size={54}>D</At>
      <At m={m} p={E} dx={0} dy={48} start={-999} size={54}>E</At>
      <At m={m} p={B} dx={0} dy={-48} start={-999} size={54}>B</At>
      <At m={m} p={G} dx={0} dy={48} start={-999} size={54}>G</At>
      <At m={m} p={mid(B, G)} dx={34} dy={0} start={-999} size={56} color={C.ink}>4</At>
      <At m={m} p={mid(D, G)} dx={0} dy={-44} o={1 - ease(f, L(scene, 2, 0.35), 8) * (1 - ease(f, L(scene, 3, 0.05), 8))} size={50}>{'4√3'}</At>
      <At m={m} p={mid(G, E)} dx={0} dy={-44} start={-999} size={50}>{'4√3'}</At>
      <At m={m} p={mid(D, G)} dx={0} dy={-44} start={-999} end={-998} size={50}>{''}</At>
      <At m={m} p={mid(D, G)} dx={0} dy={48} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.05)} size={64} color={RED}>8</At>
      <At m={m} p={mid(D, B)} dx={-36} dy={-30} start={L(scene, 3, 0.15)} size={64} color={RED}>8</At>
      <TCard y={130} h={190} start={L(scene, 0, 0.15)} end={e1} letter="B">
        <Tex tex="\dfrac12\cdot4\sqrt3\cdot4=8\sqrt3" size={54} />
        <span style={{ fontSize: 40, fontWeight: 800, color: RED }}>only one right triangle</span>
      </TCard>
      <TCard y={130} h={200} start={L(scene, 1, 0.2)} end={e2} letter="E">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex="8\sqrt3\cdot4=32\sqrt3" size={54} />
        </div>
        <span style={{ fontSize: 40, fontWeight: 800, color: RED }}>the <Tex tex="\dfrac12" size={46} color={RED} /> is missing</span>
      </TCard>
      <TCard y={130} h={300} start={L(scene, 2, 0.2)} end={e3} letter="D">
        <span style={{ fontSize: 40, fontWeight: 800 }}>if <b style={{ color: RED }}>DG = 8</b>:</span>
        <Tex tex="\text{height}=\dfrac{8}{\sqrt3}" size={52} />
        <Tex tex="\text{area}=8\times\dfrac{8}{\sqrt3}=\dfrac{64\sqrt3}{3}" size={52} />
      </TCard>
      <TCard y={130} h={330} start={L(scene, 4, 0.2)} letter="A">
        <Tex tex={`${tR('4\\div\\sqrt3')}`} size={54} />
        <Tex tex="\text{area}=\dfrac{4}{\sqrt3}\times4=\dfrac{16\sqrt3}{3}" size={52} />
        <Tex tex={`{\\color{#21c45d}4\\times\\sqrt3\\approx6.9>4}`} size={50} />
        <Tex tex={`${tR('4\\div\\sqrt3\\approx2.3<4')}`} size={50} />
      </TCard>
    </>
  );
};

// ============================================================ variant
const XV = 960;
export const VarMarks: React.FC<{ start: number }> = ({ start }) => (
  <Svg>
    <RightMark m={MV} start={start} at={VB_} d1={unit(VB_, VA)} d2={unit(VB_, VC)} size={34} />
    <RightMark m={MV} start={start} at={VD} d1={[1, 0]} d2={[0, 1]} size={34} />
  </Svg>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Quad m={MV} P={VARP} angs={null} eight="10" tTick={L(scene, 0, 0.15)} eightAt={L(scene, 1, 0.2)} />
    <VarMarks start={L(scene, 0, 0.5)} />
    <QCard x={XV} y={110} w={920} size={46} start={4} variant hl={[L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 1, 0.6)]} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Quad m={MV} P={VARP} angs={null} eight="10" />
    <VarMarks start={-999} />
    <QCard x={XV} y={110} w={920} size={46} variant hl={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MV;
  const t = smooth(f, L(scene, 1, 0.12), L(scene, 1, 0.65));
  const chimeAt = scene.lines[3].from + scene.lines[3].frames;
  return (
    <>
      <SpinFig m={m} t={t} spin={90} Dp={VD} Ap={VA} Bp={VB_} Cp={VC} eAt={L(scene, 1, 0.65)} bold={L(scene, 1, 0.75)} eightAt={L(scene, 2, 0.1)} lab="10" fillO={ease(f, L(scene, 0, 0.1), 10)} />
      <Ang m={m} v={VA} a0={dir(VA, VB_)} a1={dir(VA, VD)} rp={56} color={GREEN} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.12)} />
      <Ang m={m} v={VC} a0={dir(VC, VD)} a1={dir(VC, VB_)} rp={56} color={PURPLE} start={L(scene, 0, 0.6)} end={L(scene, 1, 0.12)} />
      <Svg>
        <RightMark m={m} start={L(scene, 2, 0.6)} at={VB_} d1={unit(VB_, VD)} d2={unit(VB_, VE)} size={34} />
      </Svg>
      <TexRow x={XV} y={110} tex="90^\circ+90^\circ=180^\circ" size={56} start={L(scene, 0, 0.3)} />
      <TexRow x={XV} y={230} tex={`${tG('\\angle A')}+${tP('\\angle C')}=180^\\circ`} size={56} start={L(scene, 0, 0.7)} box={C.violet} />
      <Card x={XV} y={380} w={880} size={46} start={L(scene, 1, 0.2)} color={PURPLE}>spin about <b>B</b>: <b>D, A, E</b> on one line</Card>
      <TexRow x={XV} y={520} tex="\dfrac12\times10\times10" size={60} start={L(scene, 3, 0.2)} />
      <TexRow x={XV} y={520} tex="\phantom{\dfrac12\times10\times10}=50" size={60} start={L(scene, 3, 0.5)} />
      <Badge x={XV} y={730} w={260} h={110} tex="50" start={L(scene, 3, 0.7)} chimeAt={chimeAt} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MS;
  const t = smooth(f, L(scene, 0, 0.2), L(scene, 0, 0.9));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L(scene, 2, 0.05), 10) }}>
      <SpinFig m={m} t={t} eAt={L(scene, 0, 0.85)} seam={ease(f, L(scene, 1, 0.55), 14)} outAt={L(scene, 1, 0.6)} />
      <Ang m={m} v={A} a0={dir(A, B)} a1={dir(A, D)} rp={70} color={GREEN} start={L(scene, 1, 0.1)} />
      <Ang m={m} v={A} a0={dir(A, E)} a1={dir(A, B)} rp={70} color={PURPLE} start={L(scene, 1, 0.2)} />
      <At m={m} p={A} dx={100} dy={52} start={L(scene, 1, 0.35)} size={62} color={C.ink}>180°</At>
      <Card x={XS} y={120} w={800} size={50} start={L(scene, 0, 0.3)} color={C.violet}>equal sides at a corner: <b>spin</b></Card>
      <Chip x={XS} y={300} start={L(scene, 1, 0.5)} color={GREEN} solid size={54}>4 sides → 1 triangle</Chip>
      </div>
      <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void XQ; void Chip; void NEVER; void RED; void AMBER; void Hatch; void Pulse; void VE; void PURPLE; void sq3; void Chime; void win; void tR; void GB; void E;
