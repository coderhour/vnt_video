import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, GRN, PINK, SLUG, VIO, tN, tS } from '../parts';
import { BASE, Brace, MOVE_PINK, PALE_PINK, RectGlow, Stair, T, mixc } from '../stair';

export { SLUG };

// Formula short, ~36 s: hook (1 + 2 + ... + 100 = ? over the 1-5 staircase) -> proof (staircase doubled, then the 1..100 rows)
// -> use (Example 1 only: the 20th term of 7, 11, 15, 19, ...) -> reveal (= frame 0, CTA pill fades out for a clean loop).
// Every number is in the long video (verify.py: 1..5 -> 5 x 6 = 30 -> 15; 101 x 100 = 10100 -> 5050; 19 x 4 = 76 -> 83).

const F = (f: number, a: number, d = 12) => ease(f, a, d);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex="1 + 2 + 3 + \cdots + 100 = \ ?" size={70} />
    </div>
  </>
);

const H = [1, 2, 3, 4, 5];
const Fig0: React.FC = () => (
  <Stage>
    <Stair x0={240} base={1150} bw={120} bh={120} hs={H} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 850px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------- proof
const U = 80;
const B = 1100;
const CX = (i: number) => 170 + 150 * i;
const TOP = ['1', '2', '3', '⋯', '99', '100'];
const BOT = ['100', '99', '98', '⋯', '2', '1'];

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // staircase part
  const cum = [0, 1, 3, 6, 10];
  const tb = at(scene, 0, 0.05);
  const appear = (k: number, j: number) => tb + (cum[k] + j) * 2;
  const tCopy = at(scene, 0, 0.42);
  const tRot = at(scene, 0, 0.58);
  const rot = F(f, tRot, 35);
  const tSl = at(scene, 1, 0.04);
  const sl = F(f, tSl, 40);
  const moving = Math.max(rot * (1 - rot) * 4, sl * (1 - sl) * 4);
  const glow = F(f, tSl + 40, 10);
  const stairsOut = F(f, at(scene, 2, 0.0), 10);
  const sixes = [0.3, 0.38, 0.46, 0.54, 0.62].map((t) => F(f, at(scene, 1, t), 8));
  const copyO = F(f, tCopy, 8) * (1 - 0.7 * F(f, at(scene, 1, 0.8), 14));
  const tf = `translate(${-440 * sl} ${-80 * sl}) rotate(${180 * rot} 720 ${B - 200})`;
  // Gauss rows
  const r1 = (i: number) => F(f, at(scene, 2, 0.04 + 0.04 * i), 8);
  const r2 = (i: number) => F(f, at(scene, 2, 0.28 + 0.04 * (5 - i)), 8);
  const bar = [0.52, 0.6, 0.68, 0.74, 0.8, 0.86].map((t) => F(f, at(scene, 2, t), 8));
  const gaussO = F(f, at(scene, 2, 0.0), 10);
  const hit = at(scene, 3, 0.7);
  const zoom = 1 + 0.15 * (F(f, hit, 14) - F(f, hit + 30, 14));
  const pk = pop(f, hit);
  const col = (i: number, top: boolean) => (i === 0 ? (top ? BLU : GRN) : i === 5 ? (top ? GRN : BLU) : C.ink);
  const row = (y: number, tex: string, s: number, size = 64, o = 1) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) * o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tRot} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tSl} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 2, 0.0)} src={SFX.whoosh} volume={0.25} />
      {[0, 2, 4].map((i) => (
        <Sfx key={i} at={at(scene, 2, 0.52 + 0.08 * i)} src={SFX.click} volume={0.25} />
      ))}
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 3, 0.97)} />
      <Confetti x={540} y={1060} start={hit + 4} seed={15} />
      {/* staircases */}
      <div style={{ opacity: 1 - stairsOut }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, tb, 8) }}>
          <Tex tex="1 + 2 + 3 + 4 + 5" size={76} />
        </div>
        <Stage>
          <Stair x0={80} base={B} bw={U} bh={U} hs={H} appear={appear} />
          <g opacity={copyO}>
            <Stair x0={520} base={B} bw={U} bh={U} hs={H} tf={tf} style={() => ({ fill: mixc(PALE_PINK, MOVE_PINK, moving), stroke: PINK, sw: 2 })} />
          </g>
          <RectGlow x={80} y={B - 6 * U} w={5 * U} h={6 * U} o={glow} />
          {H.map((_, k) => (
            <T key={k} x={120 + U * k} y={B + 46} text="6" size={60} o={sixes[k]} />
          ))}
        </Stage>
        <div style={{ position: 'absolute', left: 520, top: 700, whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.55), 10) }}>
          <Tex tex={`${tN('5')} \\times 6 = 30`} size={64} />
        </div>
        <div style={{ position: 'absolute', left: 520, top: 820, whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.78), 10), transform: `scale(${0.8 + 0.2 * pop(f, at(scene, 1, 0.78))})`, transformOrigin: '0 50%' }}>
          <Tex tex={`30 \\div 2 = ${tS('15')}`} size={64} />
        </div>
      </div>
      {/* Gauss rows */}
      <div style={{ position: 'absolute', inset: 0, opacity: gaussO, transform: `scale(${zoom})`, transformOrigin: '540px 1060px' }}>
        <Stage>
          <rect x={90} y={472} width={900} height={96} rx={24} fill="rgba(224,69,139,0.07)" stroke={PINK} strokeWidth={4} opacity={r2(5)} />
          {TOP.map((t, i) => (
            <g key={i}>
              <T x={CX(i)} y={420} text={t} size={64} color={col(i, true)} o={r1(i)} />
              {i < 5 && <T x={CX(i) + 75} y={420} text="+" size={56} color={C.muted} o={r1(i + 1)} />}
              <T x={CX(i)} y={520} text={BOT[i]} size={64} color={col(i, false)} o={r2(i)} />
              {i < 5 && <T x={CX(i) + 75} y={520} text="+" size={56} color={C.muted} o={r2(i)} />}
              {i !== 3 ? (
                <>
                  <line x1={CX(i) - 48} x2={CX(i) + 48} y1={582} y2={582} stroke={C.ink} strokeWidth={4} opacity={bar[i]} />
                  <T x={CX(i)} y={626} text="101" size={60} o={bar[i]} />
                </>
              ) : (
                <T x={CX(i)} y={626} text="⋯" size={60} color={C.muted} o={bar[i]} />
              )}
            </g>
          ))}
          <Brace x0={CX(0) - 60} x1={CX(5) + 60} y={672} dir={1} color={VIO} o={F(f, at(scene, 2, 0.88))} />
          <T x={540} y={745} text="100列" size={60} color={VIO} o={F(f, at(scene, 2, 0.9))} />
        </Stage>
        {row(830, `2${tS()} = ${tN('100')} \\times 101 = 10100`, at(scene, 3, 0.05), 64)}
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 980, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, hit, 6), transform: `scale(${0.7 + 0.3 * pk})` }}>
          <Tex tex={`${tS()} = 10100 \\div 2 = ${tS('5050')}`} size={68} />
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- use: Example 1
const PX = [150, 300, 450, 600];
const FY = 720;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.9);
  const lab = pop(f, hit);
  const t = [0.12, 0.3, 0.5, 0.7].map((x) => at(scene, 0, x));
  const post = (x: number, a: number) => F(f, a, 10);
  const row = (y: number, tex: string, s: number, size = 76) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  const q = at(scene, 0, 0.82);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 285, display: 'flex', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: C.ink, opacity: F(f, 0, 8) }}>例题：7, 11, 15, 19, …</div>
      <Stage>
        <line x1={90} y1={FY} x2={960} y2={FY} stroke="#64748b" strokeWidth={6} strokeLinecap="round" />
        {PX.map((x, i) => (
          <g key={i} opacity={post(x, t[i])}>
            <rect x={x - 8} y={FY - 110} width={16} height={110} rx={3} fill={i === 0 ? BLU : '#64748b'} />
            <T x={x} y={FY - 156} text={['7', '11', '15', '19'][i]} size={64} color={i === 0 ? BLU : C.ink} />
            <T x={x} y={FY + 50} text={['第1项', '第2项', '第3项', '第4项'][i]} size={44} color={VIO} />
            {i < 3 && (
              <g opacity={F(f, t[i] + 10, 10)}>
                <path d={`M ${x + 48} ${FY - 170} Q ${x + 75} ${FY - 230} ${x + 102} ${FY - 170}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" />
                <T x={x + 75} y={FY - 236} text="+4" size={44} color={AMB} />
              </g>
            )}
          </g>
        ))}
        <T x={720} y={FY - 40} text="…" size={72} color={C.muted} o={F(f, q - 6)} />
        <g opacity={F(f, q, 10)}>
          <rect x={852} y={FY - 110} width={16} height={110} rx={3} fill="#64748b" />
          <T x={860} y={FY + 50} text="第20项" size={44} color={VIO} />
          {f < hit && <T x={860} y={FY - 156} text="?" size={80} color={GRN} />}
        </g>
      </Stage>
      {row(830, `19 \\times ${'{\\color{#f59f0a}4}'} = 76`, at(scene, 1, 0.28))}
      {row(960, `${'{\\color{#3c83f6}7}'} + 76 =`, at(scene, 1, 0.62))}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 735, width: 250, top: FY - 250, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '2px 40px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>83</div>
        </div>
      )}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 735, top: 950, transform: `scale(${lab})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 30, padding: '0 34px', fontSize: 76, fontWeight: 900 }}>83</div>
        </div>
      )}
      <Confetti x={760} y={1000} start={hit + 4} seed={9} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, scene.frames - 14, 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void BASE;
