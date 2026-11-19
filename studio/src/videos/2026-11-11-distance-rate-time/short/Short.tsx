import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Bars, Bus, DRTable, Trip } from '../figs';
import { AMB, BLU, Chime, GRN, Lbl, SLUG, VIO, pulse, tD, tR, tT, tV, win } from '../parts';

export { SLUG };

// Formula short, ~39 s, 1080×1920 (reference: 2026-11-11-pythagorean-theorem/short):
//   hook   the trap ("Average 45?") on the road figure + the average-speed card, from frame 0; NOPE stamp on the last word
//   proof  60 miles each way -> t = d/r table -> total row -> 120 / 3 = 40, then the hour bars levelled out to 40
//   use    the bus: 45 mph for 40 minutes = 2/3 hour = 30 miles
//   reveal same figure + header as frame 0 (clean loop), CTA pill
// Every number comes from the long video's verify.py.

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const AVG = `${tV('\\text{average speed}')} = \\dfrac{\\text{total } ${tD('d')}}{\\text{total } ${tT('t')}}`;
const KT = (s: string) => `{\\color{#0cc281}${s}}`;
const KR = (s: string) => `{\\color{#7b61ff}${s}}`;
const KA = (s: string) => `{\\color{#f59f0a}${s}}`;
const KB = (s: string) => `{\\color{#3c83f6}${s}}`;

/** Chip + title, identical on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 370, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 78, fontWeight: 900, lineHeight: 1.12 }}>
      <span style={{ color: BLU }}>30 mph</span> there, <span style={{ color: VIO }}>60</span> back.
      <br />
      Average <span style={{ color: C.red }}>45?</span>
    </div>
  </>
);

/** The road figure + the average-speed card (frame 0 and the last frame). */
const RoadFig: React.FC<{ carOut?: number; carBack?: number }> = ({ carOut = 0, carBack = 0 }) => (
  <>
    <Stage>
      <Trip x0={210} x1={870} y={800} gap={80} fs={52} carOut={carOut} carBack={carBack} />
    </Stage>
    <div style={{ position: 'absolute', left: 30, width: 900, top: 1000, display: 'flex', justifyContent: 'center' }}>
      <div style={{ whiteSpace: 'nowrap', background: C.card, borderRadius: 30, padding: '14px 36px', outline: `5px solid ${BLU}`, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <Tex tex={AVG} size={64} />
      </div>
    </div>
  </>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = F(f, 2, at(scene, 0, 0.3) - 2);
  const back = F(f, at(scene, 0, 0.32), at(scene, 0, 0.55) - at(scene, 0, 0.32));
  const hit = at(scene, 0, 0.9);
  const st = pop(f, hit);
  return (
    <>
      <Header />
      <PushIn frames={scene.frames} origin="540px 800px">
        <RoadFig carOut={out} carBack={back} />
      </PushIn>
      {st > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 600, display: 'flex', justifyContent: 'center', transform: `rotate(-12deg) scale(${0.4 + 0.6 * st})`, opacity: Math.min(1, st * 1.6) }}>
          <div style={{ border: `14px solid ${C.red}`, color: C.red, borderRadius: 28, padding: '0 40px', fontSize: 220, fontWeight: 900, background: 'rgba(255,255,255,0.88)', letterSpacing: 6 }}>NOPE</div>
        </div>
      )}
      <Sfx at={hit} src={SFX.buzz} volume={0.35} />
    </>
  );
};

// ---------------- proof ----------------
const TX = 100;
const TY = 700;
const BX = 170;
const BY = 1180;
const BK = 7;

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (tex: string, color: string, start: number, extra: object = {}) => ({ tex, color, show: F(f, start, 8), ...extra });
  const l4 = at(scene, 3, 0.0);
  const tabO = win(f, 0, l4 - 2);
  const bars = F(f, l4 + 2, 10);
  // bars
  const g = [0, 1, 2].map((i) => F(f, l4 + 4 + i * 12, 16)) as [number, number, number];
  const t0 = at(scene, 3, 0.36);
  const cut = F(f, t0 - 10, 8);
  const tint = F(f, t0 - 4, 6);
  const sA = F(f, t0, 18);
  const dA = F(f, t0 + 20, 11);
  const sB = F(f, t0 + 34, 18);
  const dB = F(f, t0 + 54, 11);
  const rc = F(f, at(scene, 3, 0.8), 10);
  const line40 = F(f, at(scene, 3, 0.82), 14);
  const xc = (i: number) => BX + 40 + i * 230;
  const Y = (m: number) => BY - m * BK;
  const total = F(f, at(scene, 2, 0.12), 8);
  const rr = pop(f, at(scene, 2, 0.8));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[at(scene, 1, 0.3), at(scene, 1, 0.78), at(scene, 2, 0.28), at(scene, 2, 0.52)].map((a, i) => <Sfx key={i} at={a} src={SFX.click} volume={0.25} />)}
      {[t0, t0 + 34].map((a, i) => <Sfx key={`m${i}`} at={a} src={SFX.whoosh} volume={0.2} />)}
      <Sfx at={l4} src={SFX.whoosh} volume={0.25} />
      <div style={{ opacity: tabO }}>
        <Stage>
          <Trip
            x0={210}
            x1={870}
            y={470}
            gap={80}
            fs={52}
            outLabels={[{ text: '60 miles', color: GRN, dx: -170 }, { text: '30 mph', color: VIO, dx: 170 }]}
            backLabels={[{ text: '60 miles', color: GRN, dx: -170 }, { text: '60 mph', color: VIO, dx: 170 }]}
            o={F(f, 0, 8)}
          />
        </Stage>
        {/* L1: time = distance over rate */}
        <div style={{ position: 'absolute', left: 30, width: 900, top: 760, display: 'flex', justifyContent: 'center', opacity: win(f, at(scene, 0, 0.55), at(scene, 1, 0.0)) }}>
          <div style={{ background: C.card, borderRadius: 30, padding: '10px 50px', boxShadow: `0 0 0 ${8 * pulse(f, at(scene, 0, 0.6), at(scene, 0, 0.95))}px ${AMB}, 0 8px 28px rgba(30,40,80,0.1)` }}>
            <Tex tex={`${tT('t')} = \\dfrac{${tD('d')}}{${tR('r')}}`} size={100} />
          </div>
        </div>
        {/* L2-L3: the table */}
        <div style={{ opacity: F(f, at(scene, 1, 0.0), 10) }}>
          <DRTable
            x={TX}
            y={TY}
            head="trip"
            cw={[200, 170, 170, 230]}
            rh={90}
            size={60}
            rows={[
              { label: 'there', cells: [c('60', GRN, at(scene, 1, 0.02)), c('30', VIO, at(scene, 1, 0.06)), c('2\\text{ h}', AMB, at(scene, 1, 0.3))] },
              { label: 'back', cells: [c('60', GRN, at(scene, 1, 0.1)), c('60', VIO, at(scene, 1, 0.14)), c('1\\text{ h}', AMB, at(scene, 1, 0.72))] },
              {
                label: 'total',
                show: total,
                cells: [c('120', GRN, at(scene, 2, 0.25)), { show: F(f, at(scene, 2, 0.82), 8), tex: '40', color: BLU, size: 76, bg: 'rgba(60,131,246,0.16)' }, c('3\\text{ h}', AMB, at(scene, 2, 0.5))],
              },
            ]}
          />
        </div>
        <div style={{ position: 'absolute', left: TX, top: 1085, whiteSpace: 'nowrap', opacity: F(f, at(scene, 2, 0.62), 8), transform: `scale(${0.9 + 0.1 * rr})`, transformOrigin: 'left center' }}>
          <Tex tex={`\\dfrac{${KT('120')}}{${KA('3')}} = ${KB('40')}`} size={96} />
        </div>
        <div style={{ position: 'absolute', left: 660, top: 1130, opacity: F(f, at(scene, 2, 0.88), 8) }}>
          <span style={{ position: 'relative', fontSize: 84, fontWeight: 900, color: C.red }}>
            45
            <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 10, background: C.red, borderRadius: 5, transform: 'rotate(-8deg)' }} />
          </span>
        </div>
      </div>
      {/* L4: hour bars */}
      <div style={{ opacity: bars }}>
        <Stage>
          <Bars ox={BX} oy={BY} k={BK} w={200} gap={30} fs={56} axes={F(f, l4 + 2, 10)} grow={g} labs={[1, 1, 1].map((v, i) => (g[i] > 0.98 ? v : 0)).map((v) => v * (1 - F(f, t0 - 12, 6))) as [number, number, number]} cut={cut} ca={[sA, dA]} cb={[sB, dB]} tint={tint} recolor={rc} line40={line40} hourLabels={1}>
            {[0, 1, 2].map((i) => <Lbl key={i} p={[xc(i) + 100, Y(40) - 48]} text="40" color={GRN} size={64} o={F(f, at(scene, 3, 0.86), 8)} />)}
          </Bars>
        </Stage>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, textAlign: 'center', fontSize: 92, fontWeight: 900, ...fadeUp(f, l4 + 6) }}>
          <span style={{ color: AMB }}>Even</span> them out!
        </div>
      </div>
      <Chime at={at(scene, 3, 0.9)} />
    </>
  );
};

// ---------------- use: the bus ----------------
const UX0 = 100;
const UX1 = 880;
const UY = 830;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.86);
  const chip = pop(f, hit);
  const block = F(f, at(scene, 1, 0.3), 16);
  const cut = F(f, at(scene, 1, 0.42), 10);
  const g2 = F(f, at(scene, 1, 0.6), 10);
  const w = UX1 - UX0;
  const row1 = win(f, at(scene, 1, 0.05), at(scene, 1, 0.52));
  const row2 = F(f, at(scene, 1, 0.55), 10);
  const ans = F(f, hit, 6);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Sfx at={at(scene, 1, 0.42)} src={SFX.click} volume={0.25} />
      <Chime at={at(scene, 1, 0.97)} />
      <div style={{ position: 'absolute', left: 30, width: 900, top: 290, display: 'flex', justifyContent: 'center', ...fadeUp(f, 2) }}>
        <Tex tex={`${tD('d')} = ${tR('r')} \\times ${tT('t')}`} size={110} />
      </div>
      <Stage>
        <line x1={UX0} y1={UY} x2={UX1} y2={UY} stroke="#b3b8c6" strokeWidth={16} strokeLinecap="round" opacity={1 - 0.9 * block} />
        {block > 0 && <rect x={UX0} y={UY - 44} width={w * block} height={88} fill={C.violetSoft} stroke={VIO} strokeWidth={7} strokeLinejoin="round" />}
        {g2 > 0 && <rect x={UX0} y={UY - 44} width={(w * 2) / 3} height={88} fill={C.primarySoft} stroke={GRN} strokeWidth={9} opacity={g2} />}
        {cut > 0 && [1, 2].map((i) => <line key={i} x1={UX0 + (w * i) / 3} y1={UY - 56} x2={UX0 + (w * i) / 3} y2={UY - 56 + 112 * cut} stroke={C.ink} strokeWidth={7} strokeDasharray="12 8" />)}
        {cut > 0 && [0, 1, 2].map((i) => <Lbl key={i} p={[UX0 + (w * (i + 0.5)) / 3, UY + 4]} text="15" color={GRN} size={64} o={F(f, at(scene, 1, 0.7), 8) * (i < 2 ? 1 : 0.55)} />)}
        <Bus x={UX0 + 90} y={UY - (block > 0 ? 44 : 8)} />
        <Lbl p={[UX0 + 90, UY - 165]} text="45 mph" color={VIO} size={64} o={F(f, 8)} />
        {/* ? bracket over 40 minutes */}
        <path d={`M ${UX0} ${UY + 80} L ${UX0} ${UY + 98} L ${UX0 + (w * 2) / 3} ${UY + 98} L ${UX0 + (w * 2) / 3} ${UY + 80}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={F(f, at(scene, 0, 0.7), 10)} />
        <Lbl p={[UX0 + w / 3 - 20, UY + 160]} text="40 min" color={AMB} size={60} o={F(f, at(scene, 0, 0.72), 10)} />
        <Lbl p={[UX0 + w / 3 + 130, UY + 160]} text="?" color={GRN} size={72} o={F(f, at(scene, 0, 0.75), 10) * (1 - F(f, at(scene, 1, 0.3), 8))} />
      </Stage>
      <div style={{ position: 'absolute', left: UX0, top: 440, whiteSpace: 'nowrap', opacity: row1, transform: `translateY(${(1 - row1) * 20}px)` }}>
        <Tex tex={`${KA('40')} \\text{ min} = \\dfrac{2}{3} \\text{ h}`} size={84} />
      </div>
      <div style={{ position: 'absolute', left: UX0, top: 440, whiteSpace: 'nowrap', opacity: row2, transform: `translateY(${(1 - row2) * 20}px)` }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}>
          <Tex tex={`${KR('45')} \\times \\dfrac{2}{3} =`} size={84} />
          <span style={{ opacity: ans, transform: `scale(${0.7 + 0.3 * ans})` }}><Tex tex={KT('30')} size={84} /></span>
        </span>
      </div>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 90, width: 800, top: 1060, display: 'flex', justifyContent: 'center', transform: `scale(${chip})`, opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '14px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>30 miles</div>
        </div>
      )}
      <Confetti x={490} y={1120} start={hit} seed={5} />
    </>
  );
};

/** Same header and figure as frame 0 (loop), plus the CTA pill. */
const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <RoadFig />
    <CtaPill start={at(scene, 0)} y={1200} />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · Core Formula" captions="words" music={MUSIC} /> : null;
