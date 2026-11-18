import { useCurrentFrame } from 'remotion';
import { ease } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, Ans, Chime, Chip, Eq, F, FRow, Fly, GRN, GRY, Ring, SLUG, Tag, VIO, fcx, pulse, tB, tE, tR, tw, type FT, type Hop } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (the 7-ring + 7, 49, 343, 2401) -> proof (343 x 7, then the chain on the ring) -> use (2^2026) -> reveal (= frame 0).
// Every number is in the long video's verify.py (343, 340, 2380, 21, 2401, 49, 63, 7; 2026 = 4 x 506 + 2).

const RC: [number, number] = [540, 1090];
const RK = 0.85;
const HC: [number, number] = [540, 850]; // hook/reveal ring
const HK = 260 / 210;

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
  </div>
);

const SZ = 74;
const rowToks: FT[] = (() => {
  const t: FT[] = [];
  const comma: FT = { tex: ',', w: SZ * 0.7 };
  t.push({ tex: '7', color: GRN, box: GRN }, comma);
  t.push({ tex: '4', color: GRY }, { tex: '9', color: GRN, box: GRN }, comma);
  t.push({ tex: '34', n: 2, color: GRY }, { tex: '3', color: GRN, box: GRN }, comma);
  t.push({ tex: '240', n: 3, color: GRY }, { tex: '1', color: GRN, box: GRN });
  return t;
})();
const rowW = rowToks.reduce((a, t) => a + tw(t, SZ), 0);

const Fig0: React.FC = () => (
  <>
    <FRow x={540 - rowW / 2} y={385} size={SZ} toks={rowToks} />
    <Stage>
      <Ring cx={HC[0]} cy={HC[1]} k={HK} spotR={90 / HK} digits={[7, 9, 3, 1]} />
    </Stage>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------------------------
const X = 140;
const S = 70;
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const mul: FT = { tex: '\\times', w: S * 1.39 };
  const eq: FT = { tex: '=', w: S * 1.25 };
  const sp = F(f, w(0, 0.8), 14);
  const land = w(2, 0.62);
  const r1: FT[] = [{ tex: '34', n: 2, color: GRY }, { tex: '3', color: GRN, box: GRN }, mul, { tex: '7', color: VIO }];
  const r2: FT[] = [eq, { tex: '(', w: S * 0.4 }, { tex: '340', n: 3, color: GRY }, { tex: '+', w: S * 1.25 + 40 * sp }, { tex: '3', color: GRN, box: GRN }, { tex: ')', w: S * 0.4 }, mul, { tex: '7', color: VIO }];
  const r3: FT[] = [{ tex: '340', n: 3, color: GRY }, mul, { tex: '7', color: VIO }, eq, { tex: '238', n: 3, color: GRY }, { tex: '0', color: GRY, box: GRY }];
  const r4: FT[] = [{ tex: '3', color: GRN }, mul, { tex: '7', color: VIO }, eq, { tex: '2', color: GRY }, { tex: '1', color: GRN, box: GRN }];
  const r5: FT[] = [{ tex: '2380', n: 4, color: GRY }, { tex: '+', w: S * 1.25 }, { tex: '2', color: GRY }, { tex: '1', color: GRN }, eq, { tex: '240', n: 3, color: GRY }, { tex: '1', color: GRN, box: GRN, show: F(f, land + 18, 6) }];
  const sh = (t: FT[], s: number): FT[] => t.map((x) => (x.show === undefined ? { ...x, show: s } : { ...x, show: Math.min(x.show, s) }));
  const from4: [number, number] = [fcx(X, S, r4, 5), 480 + (S * 1.35) / 2];
  const to5: [number, number] = [fcx(X, S, r5, 6), 660 + (S * 1.35) / 2];
  const out = w(3, 0.0);
  const chain = (a: number, rest: string, last: string): FT[] => [{ tex: String(a), color: GRN }, mul, { tex: '7', color: VIO }, eq, ...(rest ? [{ tex: rest, color: GRY } as FT] : []), { tex: last, color: GRN, box: GRN }];
  const hT = [w(3, 0.42), w(3, 0.55), w(3, 0.68), w(3, 0.82)];
  const hops: Hop[] = [{ t: w(3, 0.3), spot: 0 }, { t: hT[0], spot: 1 }, { t: hT[1], spot: 2 }, { t: hT[2], spot: 3 }, { t: hT[3], spot: 0 }];
  const ringO = 0.5 + 0.5 * F(f, out, 10);
  const rt = (i: number, t: number) => F(f, w(i, t), 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={land} src={SFX.whoosh} volume={0.2} />
      {[hT[0], hT[1], hT[2], hT[3]].map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.3} />)}
      <Stage>
        <Ring cx={RC[0]} cy={RC[1]} k={RK} spotR={75} digits={[7, 9, 3, 1]} o={ringO} hops={f >= hops[0].t ? hops : undefined} flash={pulse(f, hT[3], hT[3] + 22)} />
      </Stage>
      <div style={{ opacity: 1 - F(f, out, 8) }}>
        <FRow x={X} y={290} size={S} toks={sh(r1, rt(0, 0.1))} />
        <FRow x={X} y={382} size={S} toks={sh(r2, rt(0, 0.5))} />
        <FRow x={X} y={474} size={S} toks={sh(r3, rt(1, 0.08))} />
        <Tag x={fcx(X, S, r3, 5) + S * 0.6 + 20} y={486} start={w(1, 0.35)} color={GRY} size={38}>
          个位是0
        </Tag>
        <FRow x={X} y={566} size={S} toks={sh(r4, rt(1, 0.62))} />
        <FRow x={X} y={658} size={S} toks={sh(r5, rt(2, 0.1))} />
        <Fly from={from4} to={to5} t0={land - 4} d={22} text="1" size={S} lift={40} />
        <Tag x={X} y={768} start={land + 18} color={GRN} size={40}>
          这个1来自3
        </Tag>
      </div>
      <Tag x={540} y={330} start={out + 2} color={GRN} size={58} center>
        只有个位数字有关系
      </Tag>
      <FRow x={X} y={400} size={S} toks={sh(chain(7, '4', '9'), rt(3, 0.4))} />
      <FRow x={X} y={492} size={S} toks={sh(chain(9, '6', '3'), rt(3, 0.52))} />
      <FRow x={X} y={584} size={S} toks={sh(chain(3, '2', '1'), rt(3, 0.65))} />
      <FRow x={X} y={676} size={S} toks={sh(chain(1, '', '7'), rt(3, 0.78))} />
      <Chip x={RC[0]} y={RC[1]} start={hT[3] + 4} color={VIO} size={52}>
        一个循环！
      </Chip>
    </>
  );
};

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const hit = w(1, 0.88);
  const dT = [0.55, 0.67, 0.79, 0.9].map((t) => w(0, t));
  const show = dT.map((t) => F(f, t, 8));
  const hops: Hop[] = [{ t: w(1, 0.5), spot: 0 }, { t: w(1, 0.66), spot: 1 }];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={w(1, 0.66)} src={SFX.click} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={w(1, 0.97)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 350, display: 'flex', justifyContent: 'center', opacity: F(f, 0, 10) }}>
        <Tex tex={`${tB('2')}^{${tE('2026')}}`} size={150} />
      </div>
      <Eq x={190} y={560} start={w(1, 0.06)} size={80} tex={`${tE('2026')} \\div ${tR('4')} = 506 \\text{ 余 } ${tR('2')}`} />
      <Stage>
        <Ring cx={RC[0]} cy={RC[1]} k={RK} spotR={75} digits={[2, 4, 8, 6]} show={show} lab={1} hops={f >= hops[0].t ? hops : undefined} big={{ spot: 1, t: w(1, 0.7) }} />
      </Stage>
      <Ans x={RC[0]} y={RC[1]} value="4" start={hit} size={110} />
      <Confetti x={RC[0]} y={RC[1]} start={hit + 8} seed={5} />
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 12, 8) }}>
        <CtaPill start={at(scene, 0)} y={1565} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
void AMB;
