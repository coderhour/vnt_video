import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, Frame, GRN, K_BAN, K_LEVEL, SLUG, Tile, VIO, WordRow, mk, tA, tB, tG, tN, type Kind } from '../parts';

export { SLUG };

// Formula short, ~37 s: hook (BANANA + the formula) -> proof (tag, count 720, divide out 12) -> use (LEVEL = 30) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 6! = 720, 3! = 6, 2! = 2, 6 x 2 = 12, 720 / 12 = 60; LEVEL 5! = 120, 2! 2! = 4, 30).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `\\dfrac{${tN('n')}!}{${tA('a')}!\\;${tB('b')}!\\;\\cdots}`;
const BS = 140;
const BG = 12;
const BX = 540 - (6 * BS + 5 * BG) / 2;
const BY = 700;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
  </>
);
const Card: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
    <Tex tex={FORM} size={110} />
  </div>
);
const Fig0: React.FC = () => <WordRow x={BX} y={BY} s={BS} gap={BG} letters={mk('BANANA', K_BAN)} />;

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <Card />
    <PushIn frames={scene.frames} origin="540px 770px">
      <Fig0 />
    </PushIn>
  </>
);

// ---- proof ----
const A_ORDERS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const NP = [[1, 2], [2, 1]];
const KS: Kind[] = ['x', 'a', 'b', 'a', 'b', 'a'];

const TW = 54;
const TCX = [100, 560];
const TROW = 70;
const TY0 = 880;
const bt = (ap: number[], np: number[]) => {
  let ai = 0;
  let ni = 0;
  return 'BANANA'.split('').map((ch) => (ch === 'A' ? ap[ai++] : ch === 'N' ? np[ni++] : undefined));
};

const Pill: React.FC<{ y: number; o: number; color: string; children: React.ReactNode; x?: number }> = ({ y, o, color, children, x = 0 }) => (
  <div style={{ position: 'absolute', left: x, width: x ? undefined : 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tg = [0.14, 0.26, 0.38, 0.5, 0.62].map((t) => at(scene, 0, t));
  const tagIdx = [1, 2, 3, 4, 5];
  const base = [undefined, 1, 1, 2, 2, 3];
  // L2: A orders cycle, then N orders swap
  const a0 = at(scene, 1, 0.1);
  const a1 = at(scene, 1, 0.55);
  const ai = f < a0 ? 0 : Math.max(0, Math.min(5, Math.floor(((f - a0) / (a1 - a0)) * 6)));
  const n0 = at(scene, 1, 0.66);
  const n1 = at(scene, 1, 0.8);
  const ni = f >= n1 ? 1 : 0;
  const aCur = A_ORDERS[ai];
  let aa = 0;
  let nn = 0;
  const tags = 'BANANA'.split('').map((ch, i) => {
    if (ch === 'A') return f < a0 ? base[i] : aCur[aa++];
    if (ch === 'N') return f < n0 ? base[i] : NP[ni][nn++];
    return undefined;
  });
  const tagO = (i: number) => ease(f, tg[tagIdx.indexOf(i)] ?? 0, 8);
  const swapFrames = [0, 1, 2, 3, 4].map((k) => a0 + Math.round(((a1 - a0) / 6) * (k + 1)));
  const tab0 = at(scene, 2, 0.04);
  const rowT = (r: number) => tab0 + r * 9;
  const l3 = at(scene, 2, 0);
  const l4 = at(scene, 3, 0);
  const tabOut = 1 - F(f, l4 + 4, 10);
  const chipsOut = 1 - F(f, l3 + 2, 10);
  const zoom = 1 + 0.3 * (F(f, at(scene, 3, 0.6), 12) - F(f, at(scene, 3, 0.9), 12));
  const hot = (k: number) => (f >= a0 + ((a1 - a0) / 6) * k && f < a0 + ((a1 - a0) / 6) * k + 14 ? 1 : 0);
  void hot;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {tg.map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.22} />)}
      {swapFrames.map((t, i) => <Sfx key={`s${i}`} at={t} src={SFX.whoosh} volume={0.14} />)}
      {[0, 2, 4].map((r) => <Sfx key={`r${r}`} at={rowT(r)} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 3, 0.58)} src={SFX.whoosh} volume={0.2} />
      {/* BANANA with tags */}
      {'BANANA'.split('').map((ch, i) => (
        <Tile key={i} x={BX + i * (BS + BG)} y={BY} s={BS} ch={ch} k={KS[i]} tag={tags[i] ?? undefined} tagO={i === 0 ? 0 : tagO(i)} mv={f >= a0 && f < a1 && ch === 'A' ? 0.5 : 0} />
      ))}
      {/* 720 */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: F(f, at(scene, 0, 0.66), 10) * (1 - F(f, l3 + 2, 10)) }}>
        <div style={{ background: BLU, color: '#fff', borderRadius: 999, padding: '0 44px', fontSize: 84, fontWeight: 900 }}>
          <Tex tex="6! = 720" size={84} color="#fff" />
        </div>
      </div>
      <div style={{ opacity: chipsOut }}>
        <Pill y={410} o={F(f, at(scene, 1, 0.5), 10)} color={AMB}>3! = 6</Pill>
        <Pill y={520} o={F(f, at(scene, 1, 0.82), 10)} color={VIO}>2! = 2</Pill>
      </div>
      {/* 12 tagged lists per word */}
      <div style={{ opacity: tabOut }}>
        {range(6).map((r) =>
          [0, 1].map((c) => {
            const o = F(f, rowT(r), 8);
            const t = bt(A_ORDERS[r], NP[c]);
            return 'BANANA'.split('').map((ch, i) => (
              <Tile key={`${r}${c}${i}`} x={TCX[c] + i * (TW + 6)} y={TY0 + r * TROW} s={TW} ch={ch} k={KS[i]} tag={t[i]} tagO={0} o={o} />
            ));
          }),
        )}
        <Frame x={TCX[0] - 14} y={TY0 - 12} w={TCX[1] + 6 * TW + 30 - TCX[0] + 14 + 6} h={TROW * 6 + 4} color={GRN} bw={6} r={22} o={F(f, at(scene, 2, 0.6), 10)} />
        <Pill y={575} o={F(f, at(scene, 2, 0.55), 10)} color={GRN}>1 个单词：BANANA</Pill>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: F(f, at(scene, 2, 0.28), 10) * (1 - F(f, l4 - 2, 10)) }}>
        <Tex tex={`${tA('6')} \\times ${tB('2')} = 12`} size={96} />
      </div>
      {/* the division */}
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 480px' }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 3, 0.1), 10) }}>
          <Tex tex={`${tN('720')} \\div 12 = ${tG('60')}`} size={88} />
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 390, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 3, 0.45), 10) }}>
          <Tex tex={`\\dfrac{${tN('6!')}}{${tA('3!')}\\;${tB('2!')}} = ${tG('60')}`} size={88} />
        </div>
      </div>
    </>
  );
};

// ---- use: LEVEL ----
const LV = mk('LEVEL', K_LEVEL);
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.58);
  const lab = pop(f, hit);
  const LX = 540 - (5 * BS + 4 * BG) / 2;
  const row = (y: number, tex: string, s: number, size = 90) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      {LV.map((l, i) => (
        <Tile key={i} x={LX + i * (BS + BG)} y={BY} s={BS} ch={l.ch} k={l.k} glow={F(f, at(scene, 0, 0.5 + (i % 2) * 0.1), 10) * (l.k === 'x' ? 0 : 1)} glowColor={l.k === 'a' ? AMB : VIO} />
      ))}
      {row(250, `${tN('5!')} = ${tN('120')}`, at(scene, 0, 0.12))}
      {row(380, `${tA('2!')} \\times ${tB('2!')} = 4`, at(scene, 0, 0.62))}
      {row(490, `\\dfrac{${tN('120')}}{4} =`, at(scene, 1, 0.1), 72)}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 700, top: 520, transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '0 40px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>30</div>
        </div>
      )}
      <Confetti x={800} y={640} start={hit + 4} seed={12} />
    </>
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 16, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
