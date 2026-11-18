import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { NDot, NumLine } from '../figs';
import { AMB, Chime, GRN, Lbl, RED, SLUG, TICK, VIO, cl } from '../parts';
import { Tri411 } from '../s2';
import { kf, meetAngles, sMap, Straws } from '../straws';

export { SLUG };

// Formula short, ~40 s: hook (straws 3, 4, 8 lifted + "?" + the formula) -> proof (flat, gap, 3 + 5 = 8, 3 + 7 > 8) -> use (Example 1: 7 values) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 3, 4, 8; 3 + 4 = 7 < 8; 3 + 5 = 8; 3 + 7 > 8; 4, 11 -> 8..14 = 7 values).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${cl('#7b61ff', 'a')} + ${cl('#f59f0a', 'b')} > ${cl('#0cc281', 'c')}`;
const SM = sMap(110, 1060, 100);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={96} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Straws m={SM} lb={4} th={45} ph={45} labels={{ a: '3', b: '4', c: '8' }} labelSize={60} hingeLabels={false} qMark={1} ts={1.1} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

const Row: React.FC<{ y: number; tex: string; start: number; out?: number }> = ({ y, tex, start, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={84} />
    </div>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const mt = meetAngles(3, 7, 8);
  const th = kf(f, [
    [0, 45], [t(0, 0.15), 45], [t(0, 0.45), 0],
    [t(1, 0.55), 0], [t(1, 0.85), 50], [t(1, 0.97), 50], [t(2, 0.1), 0],
    [t(3, 0.0), 0], [t(3, 0.12), 20], [t(3, 0.45), 20], [t(3, 0.75), mt.th],
  ]);
  const ph = kf(f, [
    [0, 45], [t(0, 0.15), 45], [t(0, 0.45), 0],
    [t(1, 0.55), 0], [t(1, 0.85), 50], [t(1, 0.97), 50], [t(2, 0.1), 0],
    [t(3, 0.0), 0], [t(3, 0.12), 20], [t(3, 0.45), 20], [t(3, 0.75), mt.ph],
  ]);
  const lb = kf(f, [[0, 4], [t(2, 0.02), 4], [t(2, 0.3), 5], [t(3, 0.12), 5], [t(3, 0.35), 7]]);
  const lbl = String(Math.round(lb));
  const q = 1 - F(f, t(0, 0.1), 8);
  const gap = F(f, t(1, 0.3), 8) * (1 - F(f, t(2, 0.0), 6));
  const shadow = F(f, t(1, 0.6), 10) * (1 - F(f, t(2, 0.0), 8));
  const dot = F(f, t(2, 0.32), 6) * (1 - F(f, t(3, 0.0), 6));
  const tri = F(f, t(3, 0.78), 12);
  const landed = t(3, 0.78);
  const cp = SM(mt.x, mt.y);
  const ring = ease(f, landed, 22);
  const zoom = 1 + 0.15 * (F(f, landed, 14) - F(f, landed + 40, 20) * 0.4);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={t(1, 0.55)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={t(3, 0.4)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={landed} src={SFX.click} volume={0.3} />
      <Chime at={landed + 6} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '510px 930px' }}>
        <Stage>
          <Straws m={SM} lb={lb} th={th} ph={ph} labels={{ a: '3', b: lbl, c: '8' }} labelSize={60} hingeLabels={false} qMark={q} gap={gap} shadow={shadow} meetDot={dot} tri={tri} ts={1.1} />
          {ring > 0 && ring < 1 && f >= landed && <circle cx={cp[0]} cy={cp[1]} r={20 + 70 * ring} fill="none" stroke={GRN} strokeWidth={9 * (1 - ring)} opacity={1 - ring} />}
        </Stage>
      </div>
      <Row y={395} start={t(1, 0.22)} out={t(2, 0.0)} tex={`3 + 4 = 7 {\\color{#ef4343}<} 8`} />
      <Row y={395} start={t(2, 0.28)} out={t(3, 0.0)} tex={`3 + 5 = {\\color{#ef4343}8}`} />
      <Row y={395} start={t(3, 0.25)} tex={`3 + 7 {\\color{#21c45d}>} 8`} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 500, display: 'flex', justifyContent: 'center', opacity: F(f, t(2, 0.7), 8) * (1 - F(f, t(3, 0.0), 6)) }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 60, fontWeight: 900 }}>平的</div>
      </div>
    </>
  );
};

// ---- use: Example 1 (4, 11, x) ----
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const nx = (v: number) => 100 + 50 * v;
  const NY = 1040;
  const hit = t(1, 0.8);
  const dots = [8, 9, 10, 11, 12, 13, 14];
  const dt = (i: number) => t(1, 0.5 + i * 0.035);
  const chip = pop(f, hit);
  const g = (x: number) => F(f, t(0, x), 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={t(1, 0.97)} />
      {dots.map((v, i) => i % 2 === 0 && <Sfx key={v} at={dt(i)} src={SFX.click} volume={0.22} />)}
      <Stage>
        <Tri411 A={[140, 790]} k={60} start={t(0, 0.02)} size={56} qO={0} />
        <NumLine x0={100} y={NY} unit={50} max={16} size={30} o={F(f, t(1, 0.0), 10)} />
        <NDot x={nx(7)} y={NY} start={t(1, 0.12)} color={RED} hollow r={15} />
        <NDot x={nx(15)} y={NY} start={t(1, 0.38)} color={RED} hollow r={15} />
        {dots.map((v, i) => <NDot key={v} x={nx(v)} y={NY} start={dt(i)} color={C.blue} r={17} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: g(0.4) }}>
        <Tex tex={`${cl('#f59f0a', '11')} - ${cl('#7b61ff', '4')} < ${cl('#3c83f6', 'x')} < ${cl('#f59f0a', '11')} + ${cl('#7b61ff', '4')}`} size={76} />
      </div>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1130, display: 'flex', justifyContent: 'center', transform: `scale(${chip})`, opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>7 个值</div>
        </div>
      )}
      <Confetti x={540} y={1100} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - F(f, scene.frames - 14, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [AMB, VIO, Lbl, TICK];
