import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, F, GRN, Icon, SLUG, Slots, TextAt, VIO, tg, tm, tn, tp } from '../parts';

export { SLUG };

// Formula short: hook (tree icons + the formula) -> proof (tree grows downward: shirts, pants, hats) -> use (Nora, Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py): 2 x 3 = 6, 6 x 2 = 12, Nora 3 x 4 x 3 = 36.

const FORM = `\\text{ways} = ${tm()} \\times ${tn()}`;
const ROOT: Pt = [460, 570];
const SH: Pt[] = [[230, 810], [690, 810]];
const PX = [100, 230, 360, 560, 690, 820];
const PA: Pt[] = PX.map((x) => [x, 1050] as Pt);
const HAT = (i: number, h: number): Pt => [PX[i] + (h === 0 ? -32 : 32), 1290];

const VEdge: React.FC<{ a: Pt; b: Pt; color: string; p: number; w?: number }> = ({ a, b, color, p, w = 7 }) => {
  if (p <= 0) return null;
  const my = (a[1] + b[1]) / 2;
  return <path d={`M ${a[0]} ${a[1]} C ${a[0]} ${my} ${b[0]} ${my} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
  </>
);
const Card: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
    <Tex tex={FORM} size={96} />
  </div>
);

/** Frame 0 figure: root dot, 2 shirts, 6 pants (no edges). */
const Fig0: React.FC = () => (
  <Stage>
    <circle cx={ROOT[0]} cy={ROOT[1]} r={14} fill={C.ink} />
    {SH.map((p, i) => <Icon key={i} kind="shirt" x={p[0]} y={p[1]} size={104} color={BLU} v={i * 2} />)}
    {PA.map((p, i) => <Icon key={i} kind="pants" x={p[0]} y={p[1]} size={86} color={VIO} v={i % 3} />)}
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // frame 0: the tree grows (root -> shirts -> pants)
  return (
    <>
      <Header />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 96, fontWeight: 900, color: C.ink }}>
        <span style={{ color: C.red }}>2 + 3 = 5</span>&nbsp;outfits?
      </div>
      <PushIn frames={scene.frames} origin="540px 900px">
        <Fig0 />
        <Stage>
          {SH.map((p, i) => <VEdge key={`s${i}`} a={ROOT} b={[p[0], p[1] - 60]} color={BLU} p={ease(f, i * 6, 16)} />)}
          {PA.map((p, i) => <VEdge key={`p${i}`} a={SH[Math.floor(i / 3)]} b={[p[0], p[1] - 50]} color={VIO} p={ease(f, 14 + i * 4, 16)} w={6} />)}
        </Stage>
      </PushIn>
    </>
  );
};

const Pill: React.FC<{ y: number; o: number; children: React.ReactNode }> = ({ y, o, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap' }}>{children}</div>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const tS = t(0, 0.12);
  const tP1 = t(1, 0.05);
  const tP2 = t(1, 0.35);
  const tH = t(2, 0.1);
  const step = 14;
  const row1 = F(f, t(1, 0.6), 10) * (1 - F(f, t(2, 0.45), 8));
  const row2 = F(f, t(2, 0.6), 10);
  const cnt = f >= t(2, 0.75) ? 12 : f >= t(1, 0.72) ? 6 : f >= t(0, 0.55) ? 2 : 0;
  const ca = f >= t(2, 0.75) ? t(2, 0.75) : f >= t(1, 0.72) ? t(1, 0.72) : t(0, 0.55);
  const zoom = 1 + 0.12 * (F(f, t(3, 0.3), 12) - F(f, t(3, 0.75), 12));
  const fl = (i: number) => F(f, t(3, 0.1 + i * 0.12), 4) * (1 - F(f, t(3, 0.1 + i * 0.12 + 0.09), 8));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tS} src={SFX.whoosh} volume={0.2} />
      {[0, 2, 4].map((g) => <Sfx key={g} at={tH + g * step} src={SFX.click} volume={0.25} />)}
      <Header />
      <Card o={1 - F(f, t(0, 0.4), 10)} />
      <Pill y={385} o={row1}><Tex tex={`${tm('2')} \\times ${tn('3')} = ${tg('6')}`} size={92} /></Pill>
      <Pill y={385} o={row2}><Tex tex={`${tg('6')} \\times ${tp('2')} = ${tg('12')}`} size={92} /></Pill>
      <div style={{ position: 'absolute', left: 640, top: 495, display: 'flex', alignItems: 'baseline', gap: 14, opacity: F(f, ca, 8), transform: `scale(${0.85 + 0.15 * pop(f, ca)})`, transformOrigin: 'left center' }}>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>leaves</span>
        <span style={{ fontSize: 96, fontWeight: 900, color: GRN, lineHeight: 1 }}>{cnt}</span>
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '460px 1150px' }}>
        <Stage>
          {SH.map((p, i) => <VEdge key={i} a={ROOT} b={p} color={BLU} p={F(f, tS + i * 8, 20)} />)}
          {PA.map((p, i) => <VEdge key={i} a={SH[i < 3 ? 0 : 1]} b={p} color={VIO} p={F(f, (i < 3 ? tP1 : tP2) + (i % 3) * 5, 20)} />)}
          {PA.map((p, i) => [0, 1].map((h) => <VEdge key={`${i}${h}`} a={p} b={HAT(i, h)} color={AMB} p={F(f, tH + i * step, 18)} w={6} />))}
          <circle cx={ROOT[0]} cy={ROOT[1]} r={14} fill={C.ink} />
          {SH.map((p, i) => <Icon key={i} kind="shirt" x={p[0]} y={p[1]} size={104} color={BLU} v={i * 2} />)}
          {PA.map((p, i) => <Icon key={i} kind="pants" x={p[0]} y={p[1]} size={86} color={VIO} v={i % 3} />)}
          {PA.map((p, i) => [0, 1].map((h) => <Icon key={`${i}${h}`} kind="hat" x={HAT(i, h)[0]} y={HAT(i, h)[1]} size={58} color={AMB} v={h * 2} o={F(f, tH + i * step + 12, 8)} />))}
          {PA.map((p, i) => (
            <rect key={i} x={PX[i] - 62} y={1000} width={124} height={330} rx={26} fill={`rgba(33,196,93,${0.18 * fl(i)})`} stroke={C.green} strokeWidth={6} opacity={fl(i)} />
          ))}
        </Stage>
      </div>
    </>
  );
};

// ---- use: Example 1 (Nora) ----
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const hit = t(1, 0.82);
  const noHat = F(f, t(0, 0.85), 10);
  const hat3 = f >= t(1, 0.12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={t(1, 0.97)} />
      <Header />
      <Stage>
        {[0, 1, 2].map((i) => <Icon key={i} kind="shirt" x={300 + i * 240} y={470} size={110} color={BLU} v={i} o={F(f, t(0, 0.15 + i * 0.04), 8)} />)}
        {[0, 1, 2, 3].map((i) => <Icon key={i} kind="pants" x={225 + i * 190} y={620} size={104} color={VIO} v={i} o={F(f, t(0, 0.3 + i * 0.04), 8)} />)}
        {[0, 1].map((i) => <Icon key={i} kind="hat" x={300 + i * 240} y={770} size={104} color={AMB} v={i * 2} o={F(f, t(0, 0.5 + i * 0.04), 8)} />)}
        <g opacity={noHat}>
          <circle cx={780} cy={770} r={50} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="14 10" />
          <TextAt x={780} y={770} text="no hat" color={AMB} size={34} />
        </g>
      </Stage>
      <Slots
        x0={275}
        y0={900}
        labels={['shirt', 'pants', 'hat']}
        boxO={[F(f, t(0, 0.3), 8), F(f, t(0, 0.4), 8), F(f, t(0, 0.55), 8)]}
        count={['3', '4', hat3 ? '3' : f >= t(0, 0.6) ? '2' : null]}
        struck={[0, 0, hat3 ? 0 : F(f, t(0, 0.88), 8)]}
        times={F(f, t(1, 0.1), 10)}
      />
      <div style={{ position: 'absolute', left: 90, top: 1085, whiteSpace: 'nowrap', opacity: F(f, t(1, 0.35), 10) }}><Tex tex={`${tm('3')} \\times ${tn('4')} = 12`} size={72} /></div>
      <div style={{ position: 'absolute', left: 90, top: 1180, whiteSpace: 'nowrap', opacity: F(f, t(1, 0.6), 10) }}><Tex tex={`12 \\times ${tp('3')} = ${tg('36')}`} size={72} /></div>
      <ChipAns x={720} y={1190} hit={hit} />
      <Confetti x={720} y={1190} start={hit + 4} seed={3} />
    </>
  );
};

const ChipAns: React.FC<{ x: number; y: number; hit: number }> = ({ x, y, hit }) => {
  const f = useCurrentFrame();
  const s = pop(f, hit);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>36</div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Card />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 14, 8) }}>
        <CtaPill start={at(scene, 0)} y={1150} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · Core Formula" captions="words" music={MUSIC} /> : null;
