import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Box, Cells, DN, GS, JacketIcon, UP, WHOLE, gx, gy, type CellStyle } from '../figs';
import { Chime, VIO, cl, pulse } from '../parts';

export { SLUG } from '../parts';

// Formula short (percent change), ~40 s, 1080×1920:
//   hook    10×10 grid + chips +20% / −20% + "Back to the start?" (frame 0 = last frame of the reveal)
//   proof   rows 10–11 grow on top, columns 8–9 are 1/5 of the NEW 120, strip = 24 not 20, 96 left, −4%, 1.2 × 0.8 = 0.96
//   use     the jacket: $80 → $96 → $72
//   reveal  same figure and header as frame 0, CTA pill
// Every number comes from the long video (verify.py).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const G = GS;
const GREEN = UP;
const AMBER = DN;

/** Pill centred on cx, top edge y. */
const Chip: React.FC<{ cx: number; y: number; start: number; out?: number; bg?: string; color?: string; size?: number; rot?: number; scale?: number; children: React.ReactNode }> = ({ cx, y, start, out, bg = C.card, color = C.ink, size = 60, rot = 0, scale = 1, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) rotate(${rot}deg) scale(${scale})`, opacity: op, background: bg, color, borderRadius: 999, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.14)' }}>
      {children}
    </div>
  );
};

const Row: React.FC<{ y: number; start: number; out?: number; children: React.ReactNode }> = ({ y, start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', transform: s.transform, opacity: op }}>
      {children}
    </div>
  );
};

/** Chip + title, identical on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 88, fontWeight: 900 }}>
      能回到<span style={{ color: C.red }}>起点？</span>
    </div>
  </>
);

/** The two percent chips, same place on the hook and the reveal. */
const PctChips: React.FC<{ up?: number; dn?: number }> = ({ up = 0, dn = 0 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 520, display: 'flex', justifyContent: 'center', gap: 60 }}>
    <div style={{ background: GREEN, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 72, fontWeight: 900, transform: `scale(${1 + 0.14 * up})`, boxShadow: `0 8px 24px rgba(12,194,129,${0.25 + 0.4 * up})` }}>+20%</div>
    <div style={{ background: AMBER, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 72, fontWeight: 900, transform: `scale(${1 + 0.14 * dn})`, boxShadow: `0 8px 24px rgba(245,159,10,${0.25 + 0.4 * dn})` }}>−20%</div>
  </div>
);

const wholeCells = (): CellStyle => ({ fill: WHOLE });
const Grid10: React.FC = () => (
  <Stage>
    <Cells g={G} rows={10} f={wholeCells} />
    <Box g={G} c0={0} c1={9} r0={0} r1={9} color={VIO} w={7} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = pulse(f, at(scene, 0, 0.32), at(scene, 0, 0.5));
  const dn = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.72));
  return (
    <>
      <Header />
      <PushIn frames={scene.frames} origin="460px 1000px">
        <Grid10 />
      </PushIn>
      <PctChips up={up} dn={dn} />
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SLD = 2 * G.pitch;
  const g10 = F(f, at(scene, 0, 0.5), 14);
  const g11 = F(f, at(scene, 0, 0.68), 14);
  const divs = F(f, at(scene, 1, 0.3), 12) * (1 - F(f, at(scene, 3, 0.0), 8) * 0);
  const strip = F(f, at(scene, 1, 0.45), 12);
  const hatch = (c: number) => F(f, at(scene, 2, 0.25) + (c - 8) * 22, 10);
  const slide = F(f, at(scene, 3, 0.1), 26);
  const stripO = 1 - 0.65 * slide;
  const dash = F(f, at(scene, 3, 0.35), 12);
  const z = 1 + 0.2 * (F(f, at(scene, 3, 0.55), 14) - F(f, at(scene, 3, 0.9), 12));
  const pl = pulse(f, at(scene, 3, 0.6), at(scene, 3, 0.88));
  const cellF = (c: number, r: number): CellStyle => {
    if (r >= 10) {
      const p = r === 10 ? g10 : g11;
      if (p <= 0) return null;
      const base: CellStyle = { fill: GREEN, o: p, dy: -(1 - p) * 90 };
      return c >= 8 ? { ...base, dx: SLD * slide, o: p * stripO, hatch: hatch(c), stroke: slide > 0.9 && pl > 0 ? C.red : undefined, sw: 5 * pl } : base;
    }
    return c >= 8 ? { fill: WHOLE, dx: SLD * slide, o: stripO, hatch: hatch(c) } : { fill: WHOLE };
  };
  const rows = g11 > 0.5 ? 12 : 10;
  void rows;
  const chip = f < at(scene, 0, 0.78) ? '100' : f < at(scene, 3, 0.12) ? '120' : '96';
  const chipBg = chip === '100' ? VIO : chip === '120' ? GREEN : VIO;
  const cx = gx(G, 4) + 30;
  const cross = F(f, at(scene, 2, 0.7), 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 0, 0.5)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 0, 0.68)} src={SFX.click} volume={0.25} />
      {[8, 9].map((c) => <Sfx key={c} at={at(scene, 2, 0.25) + (c - 8) * 22} src={SFX.click} volume={0.28} />)}
      <Sfx at={at(scene, 3, 0.1)} src={SFX.whoosh} volume={0.2} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '700px 1250px' }}>
        <Stage>
          <Cells g={G} rows={12} f={cellF} />
          <Box g={G} c0={0} c1={slide > 0 ? 7 : 9} r0={0} r1={9} color={VIO} w={7} />
          <Box g={G} c0={0} c1={slide > 0 ? 7 : 9} r0={10} r1={11} color={GREEN} w={7} o={g11} />
          <Box g={G} c0={0} c1={9} r0={0} r1={9} color={C.ink} w={6} dash="14 10" o={dash} pad={10} />
          {divs > 0 && Array.from({ length: 9 }, (_, i) => {
            const x = gx(G, i + 1) - (G.pitch - G.cell) / 2;
            const dx = i + 1 >= 8 ? SLD * slide : 0;
            return <line key={i} x1={x + dx} x2={x + dx} y1={gy(G, 11) - 4} y2={gy(G, 0) + G.cell + 4} stroke={C.ink} strokeWidth={4} opacity={divs * 0.5 * (i + 1 >= 8 ? stripO : 1)} />;
          })}
          <Box g={G} c0={8} c1={9} r0={0} r1={11} color={AMBER} w={9} o={strip * stripO} dx={SLD * slide} />
        </Stage>
      </div>
      <Chip cx={cx} y={gy(G, 11) - 96} start={0} bg={chipBg} color="#fff" size={56}>{chip}</Chip>
      <Chip cx={880} y={gy(G, 11) - 96} start={at(scene, 3, 0.45)} bg={C.red} color="#fff" size={56} rot={-8}>−4%</Chip>
      <Row y={290} start={at(scene, 1, 0.25)} out={at(scene, 2, 0.0)}>
        <Tex tex={`${cl(VIO, '\\text{新的}')}\\ 120 \\text{ 的 } \\dfrac{1}{5}`} size={64} />
      </Row>
      <Row y={330} start={at(scene, 2, 0.5)} out={at(scene, 3, 0.0)}>
        <Tex tex={`${cl(AMBER, '2')} \\times 12 = 24`} size={72} />
        <span style={{ position: 'relative', display: 'inline-block', opacity: cross }}>
          <Tex tex="20" size={72} color={C.red} />
          <span style={{ position: 'absolute', left: 0, top: '50%', height: 9, width: '100%', background: C.red, borderRadius: 5 }} />
        </span>
      </Row>
      <Row y={330} start={at(scene, 4, 0.4)}>
        <div style={{ background: '#fff', border: `6px solid ${VIO}`, borderRadius: 999, padding: '2px 34px' }}>
          <Tex tex={`${cl(GREEN, '1.2')} \\times ${cl(AMBER, '0.8')} = 0.96`} size={68} />
        </div>
      </Row>
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

const BX = 300;
const BW = 190;
const BASE = 1250;
const PXD = 6; // px per dollar
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bar = F(f, 4, 20);
  const grow = F(f, at(scene, 1, 0.08), 16);
  const split = F(f, at(scene, 1, 0.3), 12);
  const lift = F(f, at(scene, 1, 0.45), 26);
  const hit = at(scene, 1, 0.7);
  const done = f >= hit;
  const chipPop = pop(f, hit);
  const price = f < at(scene, 1, 0.08) ? '80元' : '96元';
  const topH = 80 * PXD + 16 * PXD * grow - 24 * PXD * lift;
  const q = 24 * PXD;
  const vio = 80 * PXD * bar - 8 * PXD * lift;
  const grn = 16 * PXD * grow * (1 - lift);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 1, 0.3)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.45)} src={SFX.whoosh} volume={0.22} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <rect x={BX} y={BASE - vio} width={BW} height={vio} rx={10} fill={VIO} />
        {grn > 0 && <rect x={BX} y={BASE - vio - grn} width={BW} height={grn} rx={10} fill={GREEN} />}
        {split > 0 && [1, 2, 3].map((i) => <line key={i} x1={BX - 14} x2={BX + BW + 14} y1={BASE - 576 + q * i} y2={BASE - 576 + q * i} stroke={C.ink} strokeWidth={6} opacity={split * (1 - lift)} />)}
        {split > 0 && lift < 1 && <rect x={BX} y={BASE - 576 - 130 * lift} width={BW} height={q} rx={10} fill={AMBER} opacity={0.85 * split * (1 - 0.7 * lift)} stroke={AMBER} strokeWidth={7} />}
        <JacketIcon p={[BX + BW / 2, BASE - topH - 70 - (lift > 0.99 ? 0 : 0)]} o={F(f, 6)} />
      </Stage>
      <Chip cx={BX + BW + 150} y={BASE - topH - 50} start={at(scene, 0, 0.25)} out={hit - 4} bg={VIO} color="#fff" size={60}>{price}</Chip>
      <Chip cx={800} y={380} start={at(scene, 0, 0.5)} bg={GREEN} color="#fff" size={80}>+20%</Chip>
      <Chip cx={800} y={510} start={at(scene, 0, 0.82)} bg={AMBER} color="#fff" size={80}>−25%</Chip>
      {chipPop > 0 && (
        <div style={{ position: 'absolute', left: 620, width: 260, top: 780, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '14px 34px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="72\text{元}" size={120} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={750} y={880} start={at(scene, 1, 0.97)} seed={31} />
    </>
  );
};

/** Same figure and header as frame 0 (loop), plus the CTA pill and the comment question. */
const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Grid10 />
    <PctChips />
    <CtaPill start={at(scene, 0, 0.0)} y={1150} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
