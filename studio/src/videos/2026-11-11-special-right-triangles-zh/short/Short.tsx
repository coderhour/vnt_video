import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { ZH_FONT } from '../../../lib/fonts';
import { E1, P1, P2, RATIO30, RATIO45, TexS, kH } from '../figs';
import { Chime, Lbl, Pg, Seg, SLUG, VIO, GRN, pulse, view } from '../parts';

export { SLUG };

// Formula short for "Special Right Triangles" (~40 s, 1080×1920):
//   hook   a square with side and diagonal on screen from frame 0; "Is a square's diagonal twice its side? Nope!"
//   proof  half a square (x² + x² = 2x², diagonal x root 2), then half an equilateral triangle (height x root 3)
//   use    Example 1 of the long video: height 6, 45° and 30° give BC = 6 + 6 root 3
//   reveal same square at the same place as frame 0 (clean loop), CTA pill, comment question
// Every number comes from the long video (verify.py).

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// Hook / reveal square: side 5 at 96 px/unit, x 240…720, y 600…1080 (the CTA pill sits under it at y 1150).
const MH = view(240, 1080, 96);
// Proof 1: square side 4 at 140 px/unit (x 110…670, y 670…1230); the cut half slides up-right by 1.5 units.
const M1 = view(110, 1230, 140);
// Proof 2: equilateral triangle, base 4 units at 180 px/unit (x 120…840), apex y ≈ 557.
const M2 = view(470, 1180, 180);
// Use: Example 1 at 48 px/unit (B x 100 … C x 887).
const ME = view(360, 1100, 48);

const Header: React.FC<{ reveal: boolean }> = ({ reveal }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 70, width: 940, top: 385, height: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1.1, textWrap: 'balance' }}>
      {reveal ? <Tex tex={`\\text{对角线} = \\text{边长}\\times ${kH('\\sqrt2')}`} size={84} /> : <span>正方形的对角线，<span style={{ color: C.red }}>是边长的2倍吗？</span></span>}
    </div>
  </>
);

/** The hook / reveal square: same place on both, so the loop cuts cleanly. */
const HookFig: React.FC<{ pulseD?: number; answer?: number }> = ({ pulseD = 0, answer = 0 }) => {
  const sq: Pt[] = [[0, 0], [5, 0], [5, 5], [0, 5]];
  const tag = MH([3.15, 3.15]);
  return (
    <>
      <Pg p={sq} m={MH} fill={C.card} fo={1} stroke={C.ink} w={9} />
      <Seg a={MH([0, 5])} b={MH([5, 0])} color={GRN} w={16 + 10 * pulseD} />
      <Lbl p={MH([-0.95, 2.5])} text="边长" color={VIO} size={60} />
      <g opacity={1 - answer}>
        <rect x={tag[0] - 160} y={tag[1] - 40} width={320} height={80} rx={40} fill={C.muted} />
        <text x={tag[0]} y={tag[1]} fill="#fff" fontFamily="inherit" fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">2 × 边长?</text>
      </g>
      <g opacity={answer}>
        <rect x={tag[0] - 205} y={tag[1] - 48} width={410} height={96} rx={30} fill="#fff" stroke={GRN} strokeWidth={6} />
        <TexS p={tag} tex={kH('\\text{边长}\\times\\sqrt2')} size={54} w={400} />
      </g>
    </>
  );
};

const Chip: React.FC<{ tex: string; start: number; y: number; size?: number }> = ({ tex, start, y, size = 92 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start, 30);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, width: 860, top: y, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.5), transform: `scale(${0.5 + 0.5 * p})` }}>
      <div style={{ background: C.card, borderRadius: 40, padding: '16px 48px', boxShadow: `0 0 0 8px ${C.primary}, 0 20px 60px rgba(12,194,129,0.3)` }}>
        <Tex tex={tex} size={size} />
      </div>
    </div>
  );
};

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.88);
  const sp = pop(f, nope, 30);
  return (
    <>
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
      <Header reveal={false} />
      <PushIn frames={scene.frames} origin="480px 840px">
        <Stage>
          <HookFig pulseD={pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.6))} />
        </Stage>
      </PushIn>
      {sp > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 960, top: 740, display: 'flex', justifyContent: 'center', transform: `rotate(-12deg) scale(${sp})`, opacity: Math.min(1, sp * 2) }}>
          <div style={{ border: `16px solid ${C.red}`, color: C.red, borderRadius: 28, padding: '0 40px', fontSize: 190, fontWeight: 900, background: 'rgba(255,255,255,0.88)', letterSpacing: 4 }}>不是！</div>
        </div>
      )}
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const s3 = t(2, 0);
  const swap = F(f, s3, 8);
  const slide = F(f, t(0, 0.5), 30);
  const zoom = 1 + 0.15 * F(f, t(2, 0.62), 26) * (1 - F(f, t(3, 0.0), 24));
  const hText = f > t(3, 0.6) ? 'x\\sqrt3' : 'h';
  const sc = (cx: number, cy: number, s: number) => `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={t(0, 0.5)} src={SFX.click} volume={0.25} />
      <Sfx at={t(1, 0.75)} src={SFX.click} volume={0.3} />
      <Sfx at={s3} src={SFX.whoosh} volume={0.3} />
      <Sfx at={t(2, 0.62)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={t(3, 0.85)} src={SFX.click} volume={0.3} />
      <div style={{ opacity: 1 - swap }}>
        <Stage>
          <P1
            m={M1}
            sq={F(f, 0, 14)}
            lab={F(f, t(0, 0.15))}
            diag={F(f, t(0, 0.2))}
            cut={F(f, t(0, 0.35), 10)}
            slide={slide}
            ghost={1 - 0.7 * slide}
            rm1={F(f, t(0, 0.55))}
            legs={F(f, t(0, 0.55))}
            hyp={F(f, t(0, 0.6))}
            arcs2={F(f, t(1, 0.45))}
            rootLab={F(f, t(1, 0.12))}
            fs={64}
          />
        </Stage>
        <div style={{ opacity: 1 - F(f, t(1, 0.7), 6) }}>
          <Chip tex={`${'{\\color{#7b61ff}x}'}^2 + ${'{\\color{#7b61ff}x}'}^2 = 2${'{\\color{#7b61ff}x}'}^2`} start={t(0, 0.62)} y={296} size={72} />
        </div>
        <div style={{ opacity: F(f, t(1, 0.7), 6) }}>
          <Chip tex={RATIO45} start={t(1, 0.74)} y={300} size={96} />
        </div>
      </div>
      <div style={{ opacity: swap }}>
        <Stage>
          <g transform={sc(470, 1180, zoom)}>
            <P2
              m={M2}
              tri={F(f, s3, 22)}
              sides={F(f, t(2, 0.2))}
              hDash={F(f, t(2, 0.35))}
              hSolid={F(f, t(2, 0.5))}
              rmR={F(f, t(2, 0.55))}
              rmL={F(f, t(2, 0.55))}
              tints={F(f, t(2, 0.55))}
              split={F(f, t(2, 0.7))}
              leftO={1 - 0.75 * F(f, t(3, 0.0), 14)}
              angO={0}
              hLab={F(f, t(3, 0.35))}
              hText={hText}
              fs={64}
            />
          </g>
        </Stage>
        <div style={{ opacity: 1 - F(f, t(3, 0.7), 6) }}>
          <div style={{ position: 'absolute', left: 60, width: 860, top: 300, textAlign: 'center', fontSize: 72, fontWeight: 900, ...fadeUp(f, s3 + 6) }}>
            <span style={{ color: C.muted }}>等边三角形</span>，边长 <Tex tex={kH('2x')} size={72} />
          </div>
        </div>
        <div style={{ opacity: F(f, t(3, 0.84), 6) }}>
          <Chip tex={RATIO30} start={t(3, 0.88)} y={300} size={96} />
        </div>
      </div>
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const hit = t(1, 0.45);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Chime at={t(1, 0.9)} />
      <Stage>
        <E1
          m={ME}
          tri={F(f, 0, 20)}
          angs={F(f, t(0, 0.15))}
          height={F(f, t(0, 0.3))}
          dl={F(f, t(0, 0.3))}
          bd={F(f, t(0, 0.55))}
          tintABD={F(f, t(0, 0.55))}
          dc={F(f, t(0, 0.8))}
          tintACD={F(f, t(0, 0.8))}
          fs={56}
        />
      </Stage>
      <div style={{ position: 'absolute', left: 60, width: 860, top: 300, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, ...fadeUp(f, 4) }}>45° 和 30°，高是 6</div>
      <Chip tex={'BC = 6 + 6\\sqrt3'} start={hit} y={420} size={92} />
      <Confetti x={480} y={560} start={t(1, 0.9)} seed={5} />
    </>
  );
};

/** Same figure and place as frame 0 (loop), plus the CTA pill and the comment question. */
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Header reveal />
      <Stage>
        <HookFig answer={F(f, 4, 8)} />
      </Stage>
      <CtaPill start={at(scene, 0)} y={1150} text="练习更多题，就在 vantee.ai" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
