import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Clock, StepTicks, walk } from '../clock';
import { BLU, Chime, GRN, SLUG, VIO, pm, tBig, tExp, tMod, tRem } from '../parts';

export { SLUG };

// Formula short, ~36 s: hook (17 x 20 = 5 x 8 on the rectangle) -> proof (cut, full laps, the corner) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py): 17, 20, 12, 5, 8, 40, 4, 2025, 2026, 7, 2.

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const U = 34;
const OX = 200;
const OY = 665;
const W = 20 * U;
const H = 17 * U;
const GAP = 9;
const FORM1 = `${tBig('17')} \\times ${tBig('20')} \\equiv ${tRem('5')} \\times ${tRem('8')}`;
const FORM2 = pm('12');

type Piece = { id: string; c0: number; c1: number; r0: number; r1: number; sx: number; sy: number };
const PIECES: Piece[] = [
  { id: 'TL', c0: 0, c1: 12, r0: 0, r1: 12, sx: -1, sy: -1 },
  { id: 'TR', c0: 12, c1: 20, r0: 0, r1: 12, sx: 1, sy: -1 },
  { id: 'BL', c0: 0, c1: 12, r0: 12, r1: 17, sx: -1, sy: 1 },
  { id: 'BR', c0: 12, c1: 20, r0: 12, r1: 17, sx: 1, sy: 1 },
];
const CORNER: [number, number] = [OX + 16 * U + GAP, OY + 14.5 * U + GAP];

const lbl = (txt: string, x: number, y: number, color: string, o: number, size = 56) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {txt}
    </text>
  );

/** The 17 x 20 rectangle; `sep` 0..1 separates the pieces, `tint` per piece, `stripe` fades in the 12-strips. */
const Rect: React.FC<{ draw?: number; cutH?: number; cutV?: number; sep?: number; tint?: number[]; dim?: number; green?: number; stripe?: number; sideO?: number; o?: number; labels?: boolean }> = ({
  draw = 1, cutH = 0, cutV = 0, sep = 0, tint = [0, 0, 0], dim = 0, green = 0, stripe = 0, sideO = 0, o = 1, labels = false,
}) => {
  const g = GAP * sep;
  const perim = 2 * (W + H);
  return (
    <g opacity={o}>
      {sep < 0.001 && <rect x={OX} y={OY} width={W} height={H} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray={perim} strokeDashoffset={perim * (1 - draw)} />}
      {PIECES.map((p) => {
        const corner = p.id === 'BR';
        const k = p.id === 'TL' ? 0 : p.id === 'TR' ? 1 : 2;
        const t = corner ? green : tint[k];
        const col = corner ? GRN : VIO;
        const x0 = OX + p.c0 * U;
        const y0 = OY + p.r0 * U;
        const w = (p.c1 - p.c0) * U;
        const h = (p.r1 - p.r0) * U;
        return (
          <g key={p.id} transform={`translate(${p.sx * g} ${p.sy * g})`} opacity={corner ? 1 : 1 - 0.75 * dim}>
            {Array.from({ length: p.r1 - p.r0 }, (_, r) =>
              Array.from({ length: p.c1 - p.c0 }, (_, c) => <rect key={`${r}-${c}`} x={x0 + c * U} y={y0 + r * U} width={U} height={U} fill="#fff" stroke="#d6dae6" strokeWidth={1.5} opacity={draw} />),
            )}
            {t > 0 && <rect x={x0} y={y0} width={w} height={h} fill={col} fillOpacity={0.2 * t} stroke={col} strokeWidth={6 * t} />}
            {t <= 0 && sep > 0.001 && <rect x={x0} y={y0} width={w} height={h} fill="none" stroke={BLU} strokeWidth={4} />}
            {!corner && stripe > 0 && Array.from({ length: p.id === 'TR' ? 8 : p.r1 - p.r0 }, (_, i) => (
              <rect key={i} x={p.id === 'TR' ? x0 + i * U : x0} y={p.id === 'TR' ? y0 : y0 + i * U} width={p.id === 'TR' ? U : w} height={p.id === 'TR' ? h : U} fill={VIO} fillOpacity={(i % 2 ? 0.14 : 0.32) * stripe * (t > 0 ? 1 : 0)} />
            ))}
            {labels && !corner && t > 0 && lbl(['12 × 12', '12 × 8', '5 × 12'][k], x0 + w / 2, y0 + h / 2, '#4b34c9', t * (1 - dim), 46)}
          </g>
        );
      })}
      <g opacity={1 - sep}>
        <line x1={OX} y1={OY + 12 * U} x2={OX + W * cutH} y2={OY + 12 * U} stroke={VIO} strokeWidth={7} strokeDasharray="16 10" />
        <line x1={OX + 12 * U} y1={OY} x2={OX + 12 * U} y2={OY + H * cutV} stroke={VIO} strokeWidth={7} strokeDasharray="16 10" />
      </g>
      {lbl('20', OX + W / 2, OY - 38, BLU, draw * (1 - cutV), 60)}
      {lbl('17', OX - 50, OY + H / 2, BLU, draw * (1 - cutH), 60)}
      {lbl('12', OX + 6 * U - g, OY - 38 - g, VIO, cutV * sideO, 56)}
      {lbl('8', OX + 16 * U + g, OY - 38 - g, GRN, cutV * sideO, 56)}
      {lbl('12', OX - 50 - g, OY + 6 * U - g, VIO, cutH * sideO, 56)}
      {lbl('5', OX - 50 - g, OY + 14.5 * U + g, GRN, cutH * sideO, 56)}
    </g>
  );
};

const Header: React.FC<{ formO?: number }> = ({ formO = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', opacity: formO }}>
      <Tex tex={FORM1} size={96} />
      <div style={{ marginTop: -6 }}><Tex tex={FORM2} size={72} /></div>
    </div>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 850px">
      <Stage>
        <Rect />
      </Stage>
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const cutH = g(0, 0.1, 18);
  const cutV = g(0, 0.38, 18);
  const sideO = g(0, 0.5, 10);
  const sep = g(0, 0.74, 24);
  const tint = [g(1, 0.1, 10), g(1, 0.4, 10), g(1, 0.7, 10)];
  const stripe = g(1, 0.45, 20);
  // L3: the clock does one lap
  const clockO = g(2, 0.0, 10) * (1 - g(3, 0.0, 10));
  const lapT = at(scene, 2, 0.08);
  const v = walk(f, lapT, 12, 6);
  const dim3 = clockO;
  // L4: corner
  const green = g(3, 0.1, 12);
  const dim = Math.max(dim3 * 0.9, g(3, 0.0, 12));
  const zoom = 1 + 0.2 * (F(f, at(scene, 3, 0.12), 14) - F(f, at(scene, 3, 0.62), 14));
  const rowO = g(3, 0.68, 10);
  const label40 = g(3, 0.4, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 0, 0.1)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 0, 0.38)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 0, 0.74)} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(scene, 1, 0.1 + i * 0.3)} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 2, 0.0)} src={SFX.whoosh} volume={0.2} />
      <StepTicks t0={lapT} n={12} per={6} volume={0.12} />
      <Sfx at={at(scene, 3, 0.12)} src={SFX.whoosh} volume={0.2} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${CORNER[0]}px ${CORNER[1]}px` }}>
        <Stage>
          <Rect cutH={cutH} cutV={cutV} sep={sep} tint={tint} dim={dim} green={green} stripe={stripe * (1 - dim3)} sideO={sideO * (1 - g(2, 0.0, 10))} labels />
          {lbl('5 × 8 = 40', CORNER[0] - 30, CORNER[1] + 2.5 * U + 48, GRN, label40, 58)}
        </Stage>
      </div>
      <Stage>
        <Clock cx={540} cy={820} s={0.9} m={12} spot={v} rings={1} ringV={Math.min(v, 12)} o={clockO} twelve />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: rowO }}>
        <Tex tex={`40 \\equiv ${tRem('4')} ${pm('12')}`} size={96} />
      </div>
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const hit = at(scene, 1, 0.9);
  const lab = pop(f, hit);
  const row = (y: number, tex: string, o: number, size = 84) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      {row(300, `${tBig('2025')}^{${tExp('2026')}} \\bmod ${tMod('7')}`, g(0, 0.2), 110)}
      {row(500, `${tBig('2025')} \\equiv ${tRem('2')} ${pm('7')}`, g(1, 0.12))}
      {row(640, `2^{${tExp('3')}} = 8 \\equiv ${tRem('1')}`, g(1, 0.5))}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 820, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 48, padding: '6px 80px', fontSize: 180, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>2</div>
        </div>
      )}
      <Confetti x={540} y={900} start={hit + 4} seed={7} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Stage>
        <Rect />
      </Stage>
      <div style={{ opacity: 1 - F(f, scene.frames - 14, 8) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
