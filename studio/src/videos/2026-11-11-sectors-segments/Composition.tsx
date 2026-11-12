import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AngleArc, Circ, LongArc, Pizza, Quarter, S2, S3, Semis, Sh, ThreeSectors, Two, Wedge, MAB, MBC, MCA, TA, TB, TC, PT, arcD, sectorD } from './figs';
import {
  AMB, BLU, Chime, Chips, Eq, GRN, Lbl, MAG, Mk, RightMark, Say, SLATE, Seg, SLUG, Tag, Ticks, TICK, VIO, cl, pulse, tB, tG, tM, tR, tT, view, win,
  type ChipState,
} from './parts';

export { SLUG };

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const seq = (f: number, a: number, b: number) => F(f, a, 8) * (1 - F(f, b, 8)); // fade in at a, out at b

const TH = tT(); // amber theta
const FRAC = `\\dfrac{${TH}}{360}`;
const ARC_F = `${tG('\\text{arc}')}=${FRAC}\\cdot 2\\pi ${tR()}`;
const AREA_F = `${tG('\\text{area}')}=${FRAC}\\cdot \\pi ${tR()}^2`;
const SEC_F = `${tG('\\text{sector}')}=${FRAC}\\ \\text{of the circle}`;
const SEG_F = `${tM('\\text{segment}')}=${tG('\\text{sector}')}-${tB('\\text{triangle}')}`;

/** KaTeX centred on a pixel point. */
const TL: React.FC<{ p: Pt; tex: string; size?: number; o?: number; color?: string }> = ({ p, tex, size = 52, o = 1, color = C.ink }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** KaTeX inside an SVG (foreignObject), centred on a pixel point. */
const STL: React.FC<{ p: Pt; tex: string; size?: number; o?: number; color?: string }> = ({ p, tex, size = 52, o = 1, color = C.ink }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 300} y={p[1] - 70} width={600} height={140} opacity={o} style={{ overflow: 'visible' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

/** A pill with KaTeX inside. */
const TP: React.FC<{ x: number; y: number; tex: string; color: string; start: number; out?: number; size?: number }> = ({ x, y, tex, color, start, out, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

/** Formula card (white box with a green glow while `glow` > 0). */
const Card: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; glow?: number; out?: number }> = ({ x, y, tex, size = 72, start, glow = 0, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, borderRadius: 26, padding: '8px 30px', fontSize: size, lineHeight: 2.3, boxShadow: `0 6px 22px rgba(30,40,80,0.08)${glow > 0 ? `, 0 0 0 ${7 * glow}px ${GRN}` : ''}`, ...s, opacity: op }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- figure placements ----------
const M1 = view(1130, 700, 210); // figure 1, intro
const WM = view(540, 560, 70); // figure 2: r = 4 → 280 px
const W_O: Pt = WM([0, 0]);
const W_R = 280;
const wp = (a: number, d: number): Pt => PT(W_O, d, a);

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = F(f, 4, 20);
  const arc = F(f, at(scene, 0, 0.08), 36);
  const chord = F(f, at(scene, 0, 0.3), 20);
  const slice = F(f, at(scene, 0, 0.46));
  const corner = F(f, at(scene, 0, 0.68));
  const gp = pulse(f, at(scene, 0, 0.88), at(scene, 0, 1.0) + 8);
  const t2 = at(scene, 1, 0.0);
  return (
    <>
      <Stage>
        <Quarter m={M1} sq={sq} arc={arc} chord={chord} slice={slice} sliceScale={1 + 0.05 * gp} corner={corner}>
          <Lbl p={M1([1.17, 1.17])} text="?" color={MAG} size={64} o={slice * (1 - F(f, t2, 8))} />
          <Lbl p={M1([1.78, 1.78])} text="?" color={SLATE} size={64} o={corner * (1 - F(f, t2, 8))} />
        </Quarter>
      </Stage>
      <Say x={90} y={300} start={at(scene, 0, 0.44)} out={t2} size={84} weight={900} color={MAG}>thin slice</Say>
      <Say x={90} y={420} start={at(scene, 0, 0.66)} out={t2} size={84} weight={900} color={SLATE}>curved corner</Say>
      <Say x={90} y={290} start={t2 + 6} size={108} weight={900} w={900}>
        <span style={{ color: GRN }}>Sectors</span> &amp;
        <br />
        <span style={{ color: MAG }}>Segments</span>
      </Say>
    </>
  );
};

const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = WM;
  const sec = F(f, at(scene, 0, 0.06));
  const radii = F(f, at(scene, 0, 0.32));
  const arc = F(f, at(scene, 0, 0.62));
  const rl = F(f, at(scene, 1, 0.08));
  const th = F(f, at(scene, 1, 0.5));
  const solid = f >= at(scene, 2, 0.0);
  return (
    <>
      <Stage>
        <Wedge m={m} r={4} a0={20} a1={120} sec={sec} radii={radii} arc={arc} solid={solid}>
          <AngleArc c={W_O} R={62} a0={20} a1={120} o={th} />
          <Lbl p={wp(70, 215)} text="sector" color={GRN} size={56} o={F(f, at(scene, 0, 0.14))} />
          <Lbl p={wp(70, W_R + 62)} text="arc" color={GRN} size={56} o={arc} />
          <Lbl p={[W_O[0] + 150, W_O[1] + 32]} text="r" color={VIO} size={60} o={rl} />
        </Wedge>
      </Stage>
      <TL p={wp(70, 104)} tex={TH} size={60} o={th} />
      <Eq x={1000} y={300} start={at(scene, 2, 0.3)} tex={`\\text{area}=\\pi ${tR()}^2`} size={64} bg />
      <Eq x={1000} y={430} start={at(scene, 2, 0.66)} tex={`${tG('\\text{crust}')}=2\\pi ${tR()}`} size={64} bg />
    </>
  );
};

const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = pulse(f, at(scene, 0, 0.3), at(scene, 0, 1.0));
  const g2 = pulse(f, at(scene, 1, 0.3), at(scene, 1, 1.0));
  const g3 = pulse(f, at(scene, 2, 0.3), at(scene, 2, 1.0));
  return (
    <>
      <Stage>
        <Wedge m={WM} r={4} a0={20} a1={120} sec={1 + 0.5 * g3} solid arc={1}>
          <Sh d={arcD(W_O, W_R, 20, 120)} stroke={GRN} w={14 + 14 * g2} />
          <AngleArc c={W_O} R={62} a0={20} a1={120} />
          <STL p={wp(70, 104)} tex={TH} size={60} />
          <Lbl p={[W_O[0] + 150, W_O[1] + 32]} text="r" color={VIO} size={60} />
        </Wedge>
      </Stage>
      <Card x={880} y={170} tex={SEC_F} start={at(scene, 0, 0.1)} glow={g1} />
      <Card x={880} y={390} tex={ARC_F} start={at(scene, 1, 0.1)} glow={g2} />
      <Card x={880} y={600} tex={AREA_F} start={at(scene, 2, 0.1)} glow={g3} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = 1 - F(f, at(scene, 1, 0.0), 10); // figure 1 inset
  const m1 = view(330, 740, 190);
  const quarter = F(f, at(scene, 0, 0.7));
  const two = 1 - one;
  const chord = F(f, at(scene, 1, 0.2), 20);
  const seg = F(f, at(scene, 1, 0.55));
  const tri = win(f, at(scene, 2, 0.1));
  return (
    <>
      {one > 0 && (
        <div style={{ opacity: one }}>
          <Stage>
            <Quarter m={m1} quarter={quarter} arcColor={GRN} chord={0}>
              <Lbl p={m1([1, -0.25])} text="2" color={VIO} size={60} o={F(f, at(scene, 0, 0.35))} />
              <Seg a={m1([0, 0])} b={m1([2, 0])} color={VIO} w={10} o={F(f, at(scene, 0, 0.35))} />
            </Quarter>
          </Stage>
          <Eq x={780} y={600} start={at(scene, 0, 0.12)} tex={`\\dfrac{${tT('90')}}{360}=\\dfrac14`} size={64} />
          <Eq x={1250} y={600} start={at(scene, 0, 0.5)} tex={`\\dfrac14\\cdot 4\\pi=${tG('\\pi')}`} size={64} />
        </div>
      )}
      {two > 0 && (
        <div style={{ opacity: two }}>
          <Stage>
            <Wedge m={WM} r={4} a0={20} a1={120} sec={1} solid chord={chord} seg={seg} tri={tri} triLine={tri}>
              <AngleArc c={W_O} R={62} a0={20} a1={120} />
              <STL p={wp(70, 104)} tex={TH} size={60} />
              <Lbl p={[W_O[0] + 150, W_O[1] + 32]} text="r" color={VIO} size={60} />
              <Lbl p={mid2(wp(20, W_R), wp(120, W_R), 38, -1)} text="segment" color={MAG} size={56} o={seg} />
            </Wedge>
          </Stage>
          <Eq x={940} y={600} start={at(scene, 2, 0.15)} tex={SEG_F} size={52} bg />
        </div>
      )}
      <Card x={940} y={110} tex={SEC_F} size={48} start={-30} />
      <Card x={940} y={250} tex={ARC_F} size={48} start={-30} />
      <Card x={940} y={390} tex={AREA_F} size={48} start={-30} />
    </>
  );
};

const mid2 = (a: Pt, b: Pt, d: number, dir: number): Pt => {
  // point d px from the middle of ab, perpendicular, on the side with larger y (dir = 1) or smaller y (dir = -1)
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let nx = -(b[1] - a[1]) / l;
  let ny = (b[0] - a[0]) / l;
  if (ny * dir < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

// =====================================================================================
// Proof 1: the pizza
// =====================================================================================
const PZ: Pt = [520, 515];
const PR = 240;
const PX = 1000;

const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = F(f, 4, 16);
  const cuts = 6 * F(f, at(scene, 0, 0.55), 40);
  // L2: one copy spins S1 -> S2 -> S3, then every outline flashes
  const t0 = at(scene, 1, 0.08);
  const sp1 = F(f, t0, 35);
  const sp2 = F(f, t0 + 45, 35);
  const spin = f < t0 ? -1 : 60 * sp1 + 60 * sp2;
  const spinGone = F(f, t0 + 45 + 40, 8);
  const flash = pulse(f, t0 + 45 + 40, t0 + 45 + 70);
  const s1 = F(f, at(scene, 2, 0.15)) * (1 - F(f, at(scene, 5, 0.0), 10));
  const s1arc = pulse(f, at(scene, 2, 0.5), at(scene, 2, 0.95));
  const a4 = F(f, at(scene, 3, 0.1));
  const lab60 = F(f, at(scene, 3, 0.75));
  const l6 = at(scene, 5, 0.0);
  const cutsO = 1 - F(f, l6, 12);
  const spokes = F(f, l6 + 6, 24);
  const wedge = F(f, at(scene, 5, 0.5));
  const colOut = at(scene, 5, 0.0);
  const spokesD = Array.from({ length: 60 }, (_, i) => {
    const e = PT(PZ, PR, i * 6);
    return `M ${PZ[0]} ${PZ[1]} L ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  }).join(' ');
  const wedgeD = Array.from({ length: 11 }, (_, i) => {
    const e = PT(PZ, PR, i * 6);
    return `M ${PZ[0]} ${PZ[1]} L ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  }).join(' ');
  const wedgeO = wedge * (1 - F(f, at(scene, 6, 0.0), 10) * 0.6);
  return (
    <>
      <Stage>
        <Pizza c={PZ} R={PR} base={base} cuts={cuts} cutsO={cutsO} spin={spin} flash={flash} s1={s1} s1arc={s1arc}>
          {spinGone > 0 && null}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <AngleArc key={i} c={PZ} R={64} a0={i * 60 + 4} a1={i * 60 + 56} o={a4 * cutsO} w={9} text={lab60 > 0.5 ? '60°' : '?'} lr={128} size={44} />
          ))}
        </Pizza>
        <Sh d={spokesD} stroke="#b4b9c6" w={1.2} o={0.45 * spokes} />
        <Sh d={`M ${PZ[0]} ${PZ[1]} L ${PT(PZ, PR, 0).join(' ')} A ${PR} ${PR} 0 0 0 ${PT(PZ, PR, 60).join(' ')} Z`} fill={GRN} fo={0.3} o={wedgeO} />
        <Sh d={wedgeD} stroke={GRN} w={1.4} o={0.5 * wedgeO} />
        <Sh d={sectorD(PZ, PR, 0, 60)} stroke={GRN} w={7} o={wedgeO} />
        <Sh d={arcD(PZ, PR, 0, 360)} stroke={GRN} w={14} o={0} />
      </Stage>
      <Card x={PX} y={170} tex={`\\text{area}:\\ \\dfrac16`} size={56} start={at(scene, 2, 0.25)} out={colOut} />
      <Card x={PX} y={330} tex={`${tG('\\text{crust}')}:\\ \\dfrac16`} size={56} start={at(scene, 2, 0.6)} out={colOut} />
      <Eq x={PX} y={510} start={at(scene, 3, 0.3)} out={colOut} tex={`6\\text{ angles}=360^\\circ`} size={56} />
      <Eq x={PX} y={595} start={at(scene, 3, 0.7)} out={colOut} tex={`\\text{each}=${tT('60^\\circ')}`} size={56} />
      <Eq x={PX} y={690} start={at(scene, 4, 0.2)} out={colOut} tex={`\\dfrac{${tT('60')}}{360}=\\dfrac16`} size={60} />
      <Mk x={PX + 360} y={725} ok start={at(scene, 4, 0.6)} out={colOut} />
      <TP x={PX} y={250} tex={`1^\\circ\\text{ each}`} color={AMB} start={at(scene, 5, 0.12)} out={at(scene, 6, 0.0)} size={56} />
      <TP x={PX} y={400} tex={'60\\text{ slices}'} color={GRN} start={at(scene, 5, 0.55)} out={at(scene, 5, 0.78)} size={56} />
      <TP x={PX} y={400} tex={`${'\\theta'}\\text{ slices}`} color={AMB} start={at(scene, 5, 0.8)} out={at(scene, 6, 0.0)} size={56} />
      <Eq x={PX} y={200} start={at(scene, 6, 0.3)} tex={AREA_F} size={56} bg />
      <Eq x={PX} y={380} start={at(scene, 6, 0.65)} tex={ARC_F} size={56} bg />
    </>
  );
};

// =====================================================================================
// Proof 2: the segment and the two friendly triangles
// =====================================================================================
const KP = 88; // r = 3 → 264 px
const LO: Pt = [150, 730]; // 90 degree panel centre
const RO: Pt = [560, 730];
const Q60: Pt = [1.5, 3 * S3 / 2];

const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const first = 1 - F(f, at(scene, 1, 0.0), 10);
  const second = 1 - first;
  // L1
  const chord = F(f, at(scene, 0, 0.25), 18);
  const triT = F(f, at(scene, 0, 0.35));
  const slide = F(f, at(scene, 0, 0.55), 40);
  const tx = -1.5 * 70 * slide;
  const ty = 3 * 70 * slide;
  const A = PT(W_O, W_R, 20);
  const B = PT(W_O, W_R, 120);
  const tri: Pt[] = [W_O, A, B].map((p) => [p[0] + tx, p[1] + ty]);
  const triD = `M ${tri.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ')} Z`;
  const secFade = 1 - slide;
  // panels
  const mL = view(LO[0], LO[1], KP);
  const mR = view(RO[0], RO[1], KP);
  const R = 3 * KP;
  const LP = (x: number, y: number) => mL([x, y]);
  const RP = (x: number, y: number) => mR([x, y]);
  const pan = F(f, at(scene, 1, 0.1));
  const legs = F(f, at(scene, 2, 0.15));
  const rmk = F(f, at(scene, 2, 0.35));
  const base = F(f, at(scene, 3, 0.2));
  const q = F(f, at(scene, 3, 0.6));
  const b60 = F(f, at(scene, 4, 0.45));
  const eq = F(f, at(scene, 4, 0.7));
  const ht = F(f, at(scene, 5, 0.25));
  const hOff = 1 - F(f, at(scene, 5, 0.1), 10);
  const colX = 960;
  const o5 = 1 - F(f, at(scene, 6, 0.0), 10);
  const o9 = 1 - F(f, at(scene, 8, 0.0), 10);
  return (
    <>
      <div style={{ opacity: first }}>
        <Stage>
          <Wedge m={WM} r={4} a0={20} a1={120} sec={secFade} seg={slide} chord={chord} solid arc={1} radii={secFade}>
            <Sh d={`M ${W_O.join(' ')} L ${A.join(' ')} L ${B.join(' ')} Z`} fill={GRN} fo={0.26 * secFade} o={0} />
          </Wedge>
          <Sh d={triD} fill={BLU} fo={0.2 * triT} stroke={BLU} w={6} o={triT} />
          <Lbl p={mid2(wp(20, W_R), wp(120, W_R), 36, -1)} text="segment" color={MAG} size={56} o={slide} />
          <Lbl p={[(W_O[0] + A[0] + B[0]) / 3 + tx, (W_O[1] + A[1] + B[1]) / 3 + ty + 10]} text="triangle" color={BLU} size={52} o={triT * F(f, at(scene, 0, 0.7))} />
        </Stage>
        <Eq x={940} y={400} start={at(scene, 0, 0.78)} tex={SEG_F} size={52} bg />
      </div>
      <div style={{ opacity: second }}>
        <Stage>
          {/* left: 90 degrees */}
          <Sh d={sectorD(LO, R, 0, 90)} fill={GRN} fo={0.24 * pan} />
          <Sh d={`M ${LO.join(' ')} L ${LP(3, 0).join(' ')} L ${LP(0, 3).join(' ')} Z`} fill={BLU} fo={0.2 * pan} stroke={BLU} w={6} o={pan} />
          <Sh d={arcD(LO, R, 0, 90)} stroke={GRN} w={12} o={pan} />
          <Seg a={LO} b={LP(3, 0)} color={VIO} w={10} o={pan} />
          <Seg a={LO} b={LP(0, 3)} color={VIO} w={10} o={pan} />
          <RightMark at={LO} toward={LP(0, 3)} along={LP(3, 0)} s={34} o={rmk} />
          <Lbl p={LP(1.5, -0.38)} text="r" color={VIO} size={60} o={legs} />
          <Lbl p={LP(-0.42, 1.5)} text="r" color={VIO} size={60} o={legs} />
          {/* right: 60 degrees */}
          <Sh d={sectorD(RO, R, 0, 60)} fill={GRN} fo={0.24 * pan} />
          <Sh d={`M ${RO.join(' ')} L ${RP(3, 0).join(' ')} L ${RP(Q60[0], Q60[1]).join(' ')} Z`} fill={BLU} fo={0.2 * pan} stroke={BLU} w={6} o={pan} />
          <Sh d={arcD(RO, R, 0, 60)} stroke={GRN} w={12} o={pan} />
          <Seg a={RO} b={RP(3, 0)} color={VIO} w={10} o={pan} />
          <Seg a={RO} b={RP(1.5, Q60[1])} color={VIO} w={10} o={pan} />
          <AngleArc c={RO} R={56} a0={0} a1={60} o={q} w={8} />
          <AngleArc c={PT(RP(3, 0), 0, 0)} R={0.1} a0={0} a1={1} o={0} />
          {/* base angles: arcs at P (right end of the base) and at Q (top) */}
          <AngleArc c={RP(3, 0)} R={52} a0={120} a1={180} color={BLU} o={q} w={8} />
          <AngleArc c={RP(1.5, Q60[1])} R={52} a0={240} a1={300} color={BLU} o={q} w={8} />
          <Lbl p={PT(RP(3, 0), 88, 150)} text="?" color={BLU} size={48} o={q * (1 - b60) * hOff} />
          <Lbl p={PT(RP(1.5, Q60[1]), 88, 262)} text="?" color={BLU} size={48} o={q * (1 - b60) * hOff} />
          <Lbl p={PT(RP(3, 0), 92, 150)} text="60°" color={BLU} size={44} o={b60 * hOff} />
          <Lbl p={PT(RP(1.5, Q60[1]), 92, 262)} text="60°" color={BLU} size={44} o={b60 * hOff} />
          <Lbl p={RP(2.72, 1.5)} text="r" color={VIO} size={60} o={eq} />
          <Seg a={RP(1.5, Q60[1])} b={RP(3, 0)} color={VIO} w={9} o={eq} />
          {/* height */}
          <Seg a={RP(1.5, Q60[1])} b={RP(1.5, 0)} color={C.ink} w={8} o={ht} dash="12 9" />
          <RightMark at={RP(1.5, 0)} toward={RP(1.5, Q60[1])} along={RP(3, 0)} s={26} o={ht} />
          <Lbl p={RP(2.25, -0.4)} text="r/2" color={VIO} size={52} o={ht} />
          <Lbl p={RP(1.12, 1.3)} text="h" color={C.ink} size={56} o={ht} />
        </Stage>
        <TL p={PT(RP(0, 0), 84, 30)} tex={TH} size={52} o={q} />
        <TL p={LP(0.85, 0.72)} tex="90^\circ" size={52} o={rmk} />
        <TL p={LP(1.5, 4.0)} tex={`\\triangle=\\dfrac{${tR()}^2}{2}`} size={60} o={F(f, at(scene, 2, 0.6))} />
        <div style={{ opacity: o5 }}>
          <Eq x={colX} y={170} start={at(scene, 4, 0.2)} tex={`180^\\circ-${tT('60^\\circ')}=120^\\circ`} size={56} />
          <Eq x={colX} y={260} start={at(scene, 4, 0.55)} tex={`120^\\circ\\div 2=60^\\circ`} size={56} />
          <TP x={colX} y={370} tex={'\\text{equilateral!}'} color={BLU} start={at(scene, 4, 0.8)} size={52} />
        </div>
        <div style={{ opacity: o9 }}>
          <Eq x={colX} y={160} start={at(scene, 6, 0.3)} out={at(scene, 7, 0.0)} tex={`h^2=${tR()}^2-\\left(\\dfrac{${tR()}}{2}\\right)^2`} size={56} />
          <Eq x={colX} y={330} start={at(scene, 6, 0.7)} out={at(scene, 7, 0.0)} tex={`=${tR()}^2-\\dfrac{${tR()}^2}{4}=\\dfrac{3${tR()}^2}{4}`} size={56} />
          <Eq x={colX} y={160} start={at(scene, 7, 0.1)} tex={`h=\\dfrac{\\sqrt3}{2}${tR()}`} size={56} />
          <Eq x={colX} y={340} start={at(scene, 7, 0.5)} tex={`${tB('\\triangle')}=\\dfrac12\\cdot ${tR()}\\cdot\\dfrac{\\sqrt3}{2}${tR()}`} size={56} />
          <Eq x={colX} y={520} start={at(scene, 7, 0.88)} tex={`=\\dfrac{\\sqrt3}{4}${tR()}^2`} size={60} color={C.green} />
        </div>
        <Eq x={colX} y={330} start={at(scene, 8, 0.25)} tex={`90^\\circ:\\ ${tM('\\pi\\text{-part}')}-\\text{whole number}`} size={54} bg />
        <Eq x={colX} y={470} start={at(scene, 8, 0.6)} tex={`60^\\circ:\\ ${tM('\\pi\\text{-part}')}-\\sqrt3\\text{-part}`} size={54} bg />
      </div>
    </>
  );
};

// =====================================================================================
// hook answer
// =====================================================================================
const HM = view(250, 760, 210);
const HookAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const quarter = F(f, at(scene, 0, 0.45));
  const lab2 = F(f, at(scene, 0, 0.1));
  const tri = F(f, at(scene, 1, 0.1));
  const slice = F(f, at(scene, 1, 0.55));
  const sqg = pulse(f, at(scene, 2, 0.0), at(scene, 2, 0.5));
  const lift = F(f, at(scene, 2, 0.35), 16);
  const corner = F(f, at(scene, 2, 0.55));
  const l5 = at(scene, 4, 0.0);
  const out5 = l5;
  const bump = pop(f, at(scene, 3, 0.0) + 0) * 0;
  void bump;
  const pp = pulse(f, at(scene, 4, 0.05), at(scene, 4, 0.5));
  const badge = F(f, at(scene, 4, 0.1));
  return (
    <>
      <Stage>
        <Quarter m={HM} quarter={quarter * (1 - 0.75 * tri)} arcColor={GRN} chord={1} tri={tri} slice={slice} sliceScale={1 + 0.15 * pp} corner={corner} glow={sqg} lift={lift}>
          <Lbl p={HM([1, -0.25])} text="2" color={VIO} size={56} o={lab2} />
          <Lbl p={HM([-0.25, 1])} text="2" color={VIO} size={56} o={lab2} />
        </Quarter>
      </Stage>
      <Tag x={250} y={235} start={at(scene, 4, 0.1)} color={MAG} size={56}>bigger!</Tag>
      <Eq x={900} y={130} start={at(scene, 0, 0.45)} out={out5} tex={`${tG('\\text{sector}')}=\\dfrac14\\cdot 4\\pi=\\pi`} size={56} />
      <Eq x={900} y={300} start={at(scene, 1, 0.15)} out={out5} tex={`${tB('\\text{triangle}')}=\\dfrac{2\\cdot 2}{2}=2`} size={56} />
      <Eq x={900} y={455} start={at(scene, 1, 0.65)} out={out5} tex={`${tM('\\text{slice}')}=\\pi-2`} size={56} />
      <Eq x={900} y={540} start={at(scene, 2, 0.6)} out={out5} tex={`${cl(SLATE, '\\text{corner}')}=4-\\pi`} size={56} />
      <Eq x={900} y={630} start={at(scene, 3, 0.25)} out={out5} tex={`\\pi>3`} size={56} />
      <Eq x={900} y={705} start={at(scene, 3, 0.5)} out={out5} tex={`${tM('\\pi-2')}>1`} size={56} />
      <Eq x={900} y={780} start={at(scene, 3, 0.75)} out={out5} tex={`${cl(SLATE, '4-\\pi')}<1`} size={56} />
      <Card x={900} y={150} tex={`${tG('\\text{sector}')}=${FRAC}\\ \\text{of the circle}`} size={52} start={at(scene, 4, 0.55)} />
      <Card x={900} y={360} tex={SEG_F} size={52} start={at(scene, 4, 0.8)} />
      {badge > 0 && <Chime at={at(scene, 4, 0.97)} />}
    </>
  );
};

// =====================================================================================
// shared Q card + pause helper
// =====================================================================================
const QCard: React.FC<{ y?: number; children: React.ReactNode; x?: number; w?: number }> = ({ y = 140, children, x = 940, w = 920 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string) => <Tex tex={s} size={48} />;

// =====================================================================================
// Example 1
// =====================================================================================
const LM = view(420, 560, 17);
const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const major = F(f, at(scene, 1, 0.45), 40);
  return (
    <>
      <Stage>
        <LongArc m={LM} chord={F(f, 6, 20)} radii={F(f, at(scene, 0, 0.45))} ang={F(f, at(scene, 0, 0.75))} major={major}>
          <Lbl p={LM([0, 10.39 + 1.5])} text="12" color={C.ink} size={56} o={F(f, at(scene, 0, 0.3))} />
          <Lbl p={LM([0, -12 - 3.0])} text="?" color={GRN} size={64} o={major} />
        </LongArc>
      </Stage>
      <QCard>
        A <Mark on={at(scene, 0, 0.3)}>chord of length {T('12')}</Mark> has a <Mark on={at(scene, 0, 0.75)}>central angle of {T('60^\\circ')}</Mark>. <Mark on={at(scene, 1, 0.45)}>How long is the major arc</Mark>, the long way around the circle?
      </QCard>
    </>
  );
};

const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = LM;
  const tri = F(f, at(scene, 1, 0.2));
  const twelve = F(f, at(scene, 2, 0.5));
  const reflex = F(f, at(scene, 3, 0.1));
  const rev = at(scene, 4, 0.78);
  const done = F(f, rev, 8);
  const O = m([0, 0]);
  const R = 12 * 17;
  const outA = at(scene, 3, 0.0);
  return (
    <>
      <Stage>
        <LongArc m={m} major={1} tri={tri} glow={0.4 * (1 - done) + done * 1} ang={1 - reflex}>
          <Lbl p={LM([0, 10.39 + 1.5])} text="12" color={C.ink} size={56} />
          <Lbl p={PT(O, 100, 15)} text="r?" color={VIO} size={52} o={F(f, at(scene, 1, 0.55)) * (1 - twelve)} />
          <Lbl p={PT(O, 100, 165)} text="r?" color={VIO} size={52} o={F(f, at(scene, 1, 0.55)) * (1 - twelve)} />
          <Lbl p={PT(O, 112, 15)} text="12" color={VIO} size={52} o={twelve} />
          <Lbl p={PT(O, 112, 165)} text="12" color={VIO} size={52} o={twelve} />
          <Sh d={arcD(O, 48, 120, 60 + 360)} stroke={AMB} w={9} o={reflex} />
          <Lbl p={PT(O, 86, 270)} text="300°" color={AMB} size={44} o={reflex} />
          <Lbl p={LM([0, -12 - 3.0])} text="20π" color={C.green} size={0} o={0} />
        </LongArc>
      </Stage>
      <TL p={LM([0, -12 - 3.1])} tex="20\pi" size={64} color={C.green} o={done} />
      <Card x={940} y={150} tex={ARC_F} size={60} start={at(scene, 0, 0.45)} />
      <TP x={940} y={320} tex={'\\text{triangle}'} color={BLU} start={at(scene, 1, 0.3)} out={outA} size={50} />
      <TP x={1230} y={320} tex={'\\text{equilateral}'} color={BLU} start={at(scene, 2, 0.3)} out={outA} size={50} />
      <Eq x={940} y={420} start={at(scene, 2, 0.55)} out={outA} tex={`${tR()}=12`} size={60} />
      <Eq x={940} y={320} start={at(scene, 3, 0.2)} tex={`360^\\circ-${tT('60^\\circ')}=${tT('300^\\circ')}`} size={60} />
      <Eq x={940} y={410} start={at(scene, 3, 0.65)} tex={`\\dfrac{${tT('300')}}{360}=\\dfrac56`} size={60} />
      <Eq x={940} y={570} start={at(scene, 4, 0.15)} tex={`2\\pi\\cdot 12=24\\pi`} size={60} />
      <Eq x={940} y={665} start={rev} tex={`\\dfrac56\\cdot 24\\pi=20\\pi`} size={68} color={C.green} />
      <Chime at={at(scene, 4, 0.99)} />
      {done > 0 && <Confetti x={1400} y={650} start={rev} seed={5} />}
    </>
  );
};

// =====================================================================================
// Example 2
// =====================================================================================
const CM = view(300, 600, 115);
const CH2 = ['2\\pi-4', '2\\pi+2', '4\\pi-4', '2\\pi+4', '3\\pi+2'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));
const X2 = CM([S2, S2]);
void X2;

const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r2 = F(f, at(scene, 0, 0.6));
  return (
    <>
      <Stage>
        <Two m={CM} draw={F(f, 4, 40)} radii={r2} ab={F(f, at(scene, 0, 0.8))} cres={F(f, at(scene, 1, 0.4))}>
          <Lbl p={CM([-0.3, 1])} text="2" color={VIO} size={52} o={r2} />
          <Lbl p={CM([2 * S2 + 0.3, 1])} text="2" color={VIO} size={52} o={r2} />
          <STL p={CM([S2, -0.32])} tex="2\sqrt2" size={46} o={F(f, at(scene, 0, 0.85))} />
          <Lbl p={CM([-1.0, 1.35])} text="?" color={C.muted} size={0} o={0} />
        </Two>
        <Lbl p={CM([-1.1, 0.4])} text="?" color={C.muted} size={64} o={F(f, at(scene, 1, 0.6))} />
      </Stage>
      <QCard y={110}>
        <Mark on={at(scene, 0, 0.25)}>Circles centered at <Tex tex="A" size={48} /> and <Tex tex="B" size={48} /> have radius {T('2')}</Mark>. <Tex tex="AB" size={48} /> is {T('2\\sqrt2')}. <Mark on={at(scene, 1, 0.3)}>What is the area inside circle <Tex tex="A" size={48} />, but outside circle <Tex tex="B" size={48} />?</Mark>
      </QCard>
      <Chips x={940} y={560} items={chips2((i) => at(scene, 2, 0.15 + i * 0.12))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; fig: React.ReactNode; chips: ChipState[]; q: string; qy?: number }> = ({ scene, fig, chips, q, qy = 130 }) => (
  <>
    <Stage>{fig}</Stage>
    <Say x={940} y={qy} start={0} size={56} weight={900} w={940}>{q}</Say>
    <Chips x={880} y={qy + 100} w={1020} items={chips} pitch={120} />
    <Countdown scene={scene} seconds={5} x={1400} y={780} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <Pause
    scene={scene}
    q="Area inside A but outside B?"
    chips={chips2(() => 0)}
    fig={
      <Two m={CM} cres={1} radii={1} ab={1}>
        <Lbl p={CM([-0.3, 1])} text="2" color={VIO} size={52} />
        <Lbl p={CM([2 * S2 + 0.3, 1])} text="2" color={VIO} size={52} />
        <STL p={CM([S2, -0.32])} tex="2\sqrt2" size={46} />
      </Two>
    }
  />
);

const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xy = F(f, at(scene, 0, 0.45));
  const lens = F(f, at(scene, 0, 0.8));
  const axb = F(f, at(scene, 1, 0.1)) * (1 - F(f, at(scene, 4, 0.0), 10));
  const rmX = F(f, at(scene, 3, 0.5));
  const sqr = F(f, at(scene, 4, 0.2));
  const rmA = F(f, at(scene, 4, 0.7));
  const chordXY = F(f, at(scene, 5, 0.1));
  const halves = F(f, at(scene, 5, 0.3));
  const rev = at(scene, 6, 0.78);
  const done = F(f, rev, 8);
  const A = CM([0, 0]);
  const B = CM([2 * S2, 0]);
  const X = CM([S2, S2]);
  const Y = CM([S2, -S2]);
  const l3 = seq(f, at(scene, 1, 0.0), at(scene, 4, 0.0));
  const inset = seq(f, at(scene, 5, 0.3), at(scene, 6, 0.0));
  const m1 = view(1500, 330, 80);
  const tg = (s: number, e?: number) => ({ start: s, end: e });
  const raise = -60 * F(f, at(scene, 5, 0.0), 10) * (1 - F(f, at(scene, 6, 0.0), 10));
  return (
    <>
      <Stage>
        <g transform={`translate(0 ${raise})`}>
        <Two m={CM} radii={0} ab={1 - F(f, at(scene, 1, 0.0), 10)} cres={0.5 + 0.5 * done} xy={xy} lens={lens * (1 - halves)} axb={axb} sqr={sqr} chordXY={chordXY} halves={halves} glow={done}>
          <Lbl p={CM([0.45, 1.0])} text="2" color={VIO} size={52} o={l3} />
          <Lbl p={CM([2.4, 1.0])} text="2" color={VIO} size={52} o={l3} />
          <STL p={CM([S2, -0.32])} tex="2\sqrt2" size={46} o={l3} />
          <RightMark at={X} toward={A} along={B} s={28} o={rmX} />
          <RightMark at={A} toward={X} along={Y} s={28} o={rmA} />
          <Ticks p={A} q={X} n={1} color={VIO} o={sqr} />
          <Ticks p={X} q={B} n={1} color={VIO} o={sqr} />
          <Ticks p={B} q={Y} n={1} color={VIO} o={sqr} />
          <Ticks p={Y} q={A} n={1} color={VIO} o={sqr} />
          <STL p={CM([0.68, 0.0])} tex={tT('90^\\circ')} size={40} o={rmA} />
          <STL p={CM([S2 - 0.75, 2.38])} tex={`${tM('\\pi-2')}`} size={52} o={halves} />
          <STL p={CM([S2 + 0.95, 2.38])} tex={`${tM('\\pi-2')}`} size={52} o={halves} />
          <Seg a={CM([S2 - 0.75, 2.05])} b={CM([1.12, 0.75])} color={MAG} w={4} o={halves} />
          <Seg a={CM([S2 + 0.95, 2.05])} b={CM([1.72, 0.75])} color={MAG} w={4} o={halves} />
        </Two>
        </g>
        {inset > 0 && (
          <g opacity={inset}>
            <Quarter m={m1} slice={1} arcColor={C.ink} chord={1} />
          </g>
        )}
      </Stage>
      {inset > 0 && <TL p={[1750, 250]} tex={`${tM('\\pi-2')}`} size={56} o={inset} />}
      <Eq x={940} y={150} start={at(scene, 2, 0.45)} out={at(scene, 4, 0.0)} tex="2^2+2^2=8" size={56} />
      <Eq x={940} y={240} start={at(scene, 2, 0.8)} out={at(scene, 4, 0.0)} tex="(2\sqrt2)^2=8" size={56} />
      <TP x={940} y={330} tex="\text{square!}" color={BLU} start={at(scene, 4, 0.3)} out={at(scene, 5, 0.0)} size={50} />
      <Eq x={940} y={150} start={at(scene, 6, 0.1)} tex={`\\text{overlap}=2(\\pi-2)=2\\pi-4`} size={52} />
      <Eq x={940} y={240} start={at(scene, 6, 0.35)} tex={`4\\pi-(2\\pi-4)`} size={52} />
      <Eq x={940} y={330} start={at(scene, 6, 0.55)} tex={`=4\\pi-2\\pi+4`} size={52} />
      <Eq x={940} y={420} start={rev} tex={`=2\\pi+4`} size={64} color={C.green} />
      <Chips
        x={940}
        y={540}
        pitch={130}
        items={chips2(() => -20, [{ dim: at(scene, 7, 0.4) }, { dim: at(scene, 9, 0.4) }, { dim: at(scene, 7, 0.9) }, { right: rev }, { dim: at(scene, 8, 0.4) }])}
        tags={{
          0: { text: 'the overlap itself', ...tg(at(scene, 7, 0.45), at(scene, 7, 0.88)) },
          2: { text: '4π − square (4)', ...tg(at(scene, 7, 0.92), at(scene, 8, 0.0)) },
          4: { text: '3π + 2: 4π − (π − 2)', ...tg(at(scene, 8, 0.45), at(scene, 9, 0.0)) },
          1: { text: '2π + 2: 4π − (2π − 2), one triangle', ...tg(at(scene, 9, 0.45)) },
        }}
      />
      <Chime at={at(scene, 6, 1.0)} />
      {done > 0 && <Confetti x={1500} y={450} start={rev} seed={9} />}
    </>
  );
};

// =====================================================================================
// Example 3
// =====================================================================================
const SM = view(250, 716, 105);
const CH3 = ['2\\pi-3\\sqrt3', '2\\pi-2\\sqrt3', '2\\pi-\\sqrt3', '2\\pi+\\sqrt3', '8\\pi-8\\sqrt3'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [0, 1, 2].map((i) => F(f, at(scene, 1, 0.1 + i * 0.22), 28)) as [number, number, number];
  return (
    <>
      <Stage>
        <Semis m={SM} semi={s} side4={F(f, at(scene, 0, 0.5))} region={F(f, at(scene, 1, 0.85))} lab={F(f, 6)}>
          <Lbl p={SM([2, 1.0])} text="?" color={C.muted} size={64} o={F(f, at(scene, 1, 0.88))} />
        </Semis>
      </Stage>
      <QCard y={110}>
        Equilateral triangle <Tex tex="ABC" size={48} /> has <Mark on={at(scene, 0, 0.5)}>side {T('4')}</Mark>. Each side is the <Mark on={at(scene, 1, 0.1)}>diameter of a semicircle</Mark>, drawn into the triangle. <Mark on={at(scene, 1, 0.85)}>What is the area inside all three?</Mark>
      </QCard>
      <Chips x={880} y={560} w={1020} items={chips3((i) => at(scene, 2, 0.1 + i * 0.1))} />
    </>
  );
};

const Try3: SceneComponent = ({ scene }) => (
  <Pause scene={scene} q="Area inside all three?" chips={chips3(() => 0)} fig={<Semis m={SM} region={1} side4={1}><Lbl p={SM([2, 1.0])} text="?" color={C.muted} size={64} /></Semis>} />
);

const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = F(f, at(scene, 0, 0.3));
  const tri = F(f, at(scene, 1, 0.2));
  const l3 = at(scene, 2, 0.0);
  const eq = F(f, at(scene, 2, 0.15));
  const fl = (i: number) => pulse(f, at(scene, 3, 0.15 + i * 0.22), at(scene, 3, 0.3 + i * 0.22));
  const fade = (i: number) => F(f, at(scene, 4, 0.1 + i * 0.22), 14);
  const sf: [number, number, number] = [fade(0), fade(1), fade(2)];
  const mid3 = Math.max(F(f, at(scene, 2, 0.6)), 0);
  const midTri = F(f, at(scene, 5, 0.1));
  const caps = F(f, at(scene, 5, 0.5));
  const l7 = F(f, at(scene, 6, 0.1));
  const B = SM(TB);
  void B;
  const mBC = SM(MBC);
  const mAB = SM(MAB);
  const mCA = SM(MCA);
  return (
    <>
      <Stage>
        <Semis m={SM} semiFade={sf} glowSemi={glow} mid3={mid3} regionLine={fade(2)} midTri={midTri} caps={caps}>
          <circle cx={mBC[0]} cy={mBC[1]} r={14} fill={VIO} opacity={glow} />
          <Seg a={mBC} b={SM([2, 2])} color={VIO} w={8} o={glow * (1 - F(f, at(scene, 2, 0.0), 10))} />
          <Lbl p={SM([2.28, 1.0])} text="2" color={VIO} size={56} o={glow * (1 - F(f, at(scene, 2, 0.0), 10))} />
          {/* line 2: small triangle B M_BC M_AB */}
          <Sh d={`M ${SM(TB).join(' ')} L ${mBC.join(' ')} L ${mAB.join(' ')} Z`} fill={BLU} fo={0.22 * tri} stroke={BLU} w={6} o={tri * (1 - F(f, at(scene, 5, 0.0), 10))} />
          <Lbl p={SM([1.0, -0.6])} text="2" color={VIO} size={56} o={tri * (1 - F(f, at(scene, 5, 0.0), 10))} />
          <Lbl p={SM([-0.25, 1.0])} text="2" color={VIO} size={56} o={tri * (1 - F(f, at(scene, 5, 0.0), 10))} />
          <AngleArc c={SM(TB)} R={56} a0={0} a1={60} o={tri * (1 - F(f, at(scene, 5, 0.0), 10))} w={8} />
          <STL p={PT(SM(TB), 90, 30)} tex={tT('60^\\circ')} size={44} o={tri * (1 - F(f, at(scene, 5, 0.0), 10))} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={[mBC, mCA, mAB][i][0]} cy={[mBC, mCA, mAB][i][1]} r={12 + 12 * fl(i)} fill="none" stroke={C.red} strokeWidth={6} opacity={fl(i) + (i === 2 ? pulse(f, l3, l3 + 40) : 0)} />
          ))}
          <Lbl p={SM([2, 1.42])} text="2" color={VIO} size={52} o={F(f, at(scene, 5, 0.3)) * (1 - l7)} />
          {/* line 7: radii from M_BC to M_AB and M_CA, 60 degrees at M_BC */}
          <Seg a={mBC} b={mAB} color={VIO} w={9} o={l7} />
          <Seg a={mBC} b={mCA} color={VIO} w={9} o={l7} />
          <AngleArc c={mBC} R={52} a0={60} a1={120} o={l7} w={8} />
          <STL p={PT(mBC, 118, 90)} tex={tT('60^\\circ')} size={48} o={l7} />
        </Semis>
      </Stage>
      <Eq x={940} y={150} start={at(scene, 0, 0.55)} tex={`${tR()}=\\dfrac42=2`} size={60} />
      <TP x={940} y={330} tex="\text{equilateral}" color={BLU} start={at(scene, 2, 0.25)} out={at(scene, 3, 0.0)} size={50} />
      <TP x={940} y={380} tex="\text{middle triangle}" color={BLU} start={at(scene, 5, 0.15)} size={50} />
      <TP x={940} y={480} tex={'\\text{caps}'} color={MAG} start={at(scene, 5, 0.55)} size={50} />
    </>
  );
};

const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = at(scene, 3, 0.72);
  const done = F(f, rev, 8);
  const popF = pulse(f, rev, rev + 24);
  const tg = (s: number, e?: number) => ({ start: s, end: e });
  const chipsAt = at(scene, 4, 0.0);
  const rowsOut = chipsAt;
  const capsT = 1;
  return (
    <>
      <Stage>
        <Semis m={SM} semi={[1, 1, 1]} semiFade={[0.7, 0.7, 0.7]} regionLine={1} midTri={F(f, at(scene, 1, 0.1))} caps={capsT} region={0} pop={popF}>
          <Sh d={`M ${SM(MBC).join(' ')} L ${SM(MAB).join(' ')} L ${SM(MCA).join(' ')} Z`} stroke={BLU} w={6} o={0} />
        </Semis>
      </Stage>
      <Eq x={940} y={140} start={at(scene, 0, 0.45)} out={rowsOut} tex={`\\dfrac{60}{360}\\cdot 4\\pi=\\dfrac{2\\pi}{3}`} size={52} />
      <Eq x={1400} y={150} start={at(scene, 1, 0.4)} out={rowsOut} tex={`${tB('\\dfrac{\\sqrt3}{4}\\cdot 4=\\sqrt3')}`} size={52} />
      <Eq x={940} y={330} start={at(scene, 2, 0.3)} out={rowsOut} tex={`${tM('\\text{cap}')}=\\dfrac{2\\pi}{3}-\\sqrt3`} size={56} />
      <Eq x={940} y={500} start={at(scene, 2, 0.75)} out={rowsOut} tex={`3\\cdot${tM('\\text{cap}')}=2\\pi-3\\sqrt3`} size={56} />
      <Eq x={940} y={590} start={at(scene, 3, 0.2)} out={rowsOut} tex={`+${tB('\\sqrt3')}`} size={56} />
      <Eq x={940} y={665} start={rev} out={rowsOut} tex={`2\\pi-2\\sqrt3`} size={72} color={C.green} />
      <Chips
        x={880}
        y={540}
        w={1020}
        items={chips3(() => chipsAt, [{ dim: at(scene, 4, 0.3) }, { right: chipsAt }, { dim: at(scene, 5, 0.3) }, { dim: at(scene, 6, 0.3) }, { dim: at(scene, 7, 0.3) }])}
        tags={{
          0: { text: 'forgot the middle triangle', ...tg(at(scene, 4, 0.35), at(scene, 5, 0.0)) },
          2: { text: '3 sectors − 1 triangle', ...tg(at(scene, 5, 0.35), at(scene, 6, 0.0)) },
          3: { text: '3 sectors + triangle', ...tg(at(scene, 6, 0.35), at(scene, 7, 0.0)) },
          4: { text: 'radius 4 ✗ (4 is the diameter)', ...tg(at(scene, 7, 0.35)) },
        }}
      />
      <Chime at={at(scene, 3, 0.96)} />
      {done > 0 && <Confetti x={1400} y={600} start={rev} seed={13} />}
    </>
  );
};

// =====================================================================================
// Traps
// =====================================================================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w1 = seq(f, -10, at(scene, 1, 0.0));
  const w2 = seq(f, at(scene, 1, 0.0) - 2, at(scene, 2, 0.0));
  const w34 = F(f, at(scene, 2, 0.0) - 2, 10);
  const m1 = view(260, 700, 160);
  const m5 = view(430, 600, 14);
  const m7 = view(260, 790, 100);
  const O5 = m5([0, 0]);
  const X = 940;
  return (
    <>
      <div style={{ opacity: w1 }}>
        <Stage>
          <Quarter m={m1} quarter={0} arcColor={GRN} slice={F(f, at(scene, 0, 0.6))}>
            <Sh d={`M ${m1([0, 0]).join(' ')} L ${m1([2, 0]).join(' ')} L ${m1([0, 2]).join(' ')} Z`} fill={GRN} fo={0.3 * F(f, 6)} />
          </Quarter>
        </Stage>
        <TL p={m1([0.62, 0.62])} tex={tG('\\pi')} size={60} o={F(f, 10)} />
        <Eq x={X} y={200} start={at(scene, 0, 0.3)} tex={`${tM('\\text{slice}')}=\\pi`} size={64} color={C.red} />
        <Mk x={X + 360} y={218} ok={false} start={at(scene, 0, 0.45)} />
        <Eq x={X} y={320} start={at(scene, 0, 0.7)} tex={`${tM('\\text{slice}')}=\\pi-2`} size={64} color={C.green} />
        <Mk x={X + 470} y={338} ok start={at(scene, 0, 0.85)} />
      </div>
      <div style={{ opacity: w2 }}>
        <Stage>
          <LongArc m={m5} major={1} minorColor={C.red} ang={0} chord={1} radii={1} glow={F(f, at(scene, 1, 0.55))} />
          <Lbl p={m5([0, -12 - 3.2])} text="" o={0} />
        </Stage>
        <TL p={[O5[0], O5[1] - 215]} tex="4\pi" size={64} color={C.red} o={F(f, at(scene, 1, 0.2))} />
        <Eq x={X} y={160} start={at(scene, 1, 0.2)} tex={`\\dfrac{60}{360}\\cdot 24\\pi=4\\pi`} size={60} color={C.red} />
        <Mk x={X + 500} y={215} ok={false} start={at(scene, 1, 0.5)} />
        <Eq x={X} y={370} start={at(scene, 1, 0.65)} tex={`\\dfrac{300}{360}\\cdot 24\\pi=20\\pi`} size={60} color={C.green} />
        <Mk x={X + 570} y={425} ok start={at(scene, 1, 0.85)} />
      </div>
      <div style={{ opacity: w34 }}>
        <Stage>
          <Semis m={m7} lab={1}>
            <ThreeSectors m={m7} o={F(f, at(scene, 3, 0.25))} />
          </Semis>
        </Stage>
        <Eq x={X} y={200} start={at(scene, 2, 0.35)} out={at(scene, 3, 0.0)} tex={`${tR()}=4`} size={64} color={C.red} />
        <Mk x={X + 200} y={218} ok={false} start={at(scene, 2, 0.5)} out={at(scene, 3, 0.0)} />
        <Eq x={X} y={320} start={at(scene, 2, 0.7)} out={at(scene, 3, 0.0)} tex={`${tR()}=2`} size={64} color={C.green} />
        <Mk x={X + 200} y={338} ok start={at(scene, 2, 0.88)} out={at(scene, 3, 0.0)} />
        <Tag x={X} y={440} start={at(scene, 2, 0.45)} out={at(scene, 3, 0.0)} color={VIO} size={44}>diameter ≠ radius</Tag>
        <Tag x={X} y={260} start={at(scene, 3, 0.5)} color={C.red} size={56}>count it once</Tag>
      </div>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = F(f, at(scene, 0, 0.2));
  const l2 = F(f, at(scene, 1, 0.0), 10);
  const mSmall = view(420, 640, 13);
  const SO: Pt = [230, 600];
  const SR = 190;
  const N = 16;
  const bw = 520 / N;
  const saw = Array.from({ length: N }, (_, i) => `M ${(620 + i * bw).toFixed(1)} 640 L ${(620 + (i + 0.5) * bw).toFixed(1)} 450 L ${(620 + (i + 1) * bw).toFixed(1)} 640`).join(' ');
  const spokes = Array.from({ length: 13 }, (_, i) => {
    const e = PT(SO, SR, 20 + i * (100 / 12));
    return `M ${SO[0]} ${SO[1]} L ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  }).join(' ');
  void mSmall;
  const O = view(430, 600, 14)([0, 0]);
  return (
    <>
      <div style={{ opacity: 1 - l2 }}>
        <Stage>
          <Sh d={sectorD(SO, SR, 20, 120)} fill={GRN} fo={0.22 * s1} />
          <Sh d={spokes} stroke={GRN} w={2.5} o={s1} />
          <Sh d={arcD(SO, SR, 20, 120)} stroke={GRN} w={12} o={s1} />
          <Sh d={saw} fill={GRN} fo={0.22} stroke={GRN} w={3} o={F(f, at(scene, 0, 0.45))} />
          <Seg a={[620, 640]} b={[1140, 640]} color={GRN} w={12} o={F(f, at(scene, 0, 0.45))} />
          <Seg a={[1190, 640]} b={[1710, 640]} color={GRN} w={12} o={F(f, at(scene, 0, 0.7))} />
          <Sh d="M 1190 640 L 1450 450 L 1710 640 Z" fill={BLU} fo={0.2} stroke={BLU} w={6} o={F(f, at(scene, 0, 0.7))} />
          <Seg a={[1450, 450]} b={[1450, 640]} color={VIO} w={9} o={F(f, at(scene, 0, 0.7))} dash="12 9" />
          <Seg a={[1115, 450]} b={[1115, 640]} color={VIO} w={9} o={F(f, at(scene, 0, 0.55))} dash="12 9" />
          <Lbl p={[880, 705]} text="arc" color={GRN} size={56} o={F(f, at(scene, 0, 0.45))} />
          <Lbl p={[1450, 705]} text="arc" color={GRN} size={56} o={F(f, at(scene, 0, 0.7))} />
          <Lbl p={[1498, 548]} text="r" color={VIO} size={56} o={F(f, at(scene, 0, 0.7))} />
          <Lbl p={[1075, 548]} text="r" color={VIO} size={0} o={0} />
          <Lbl p={[1015, 400]} text="" o={0} />
        </Stage>
        <TL p={[880, 790]} tex="" o={0} />
        <Eq x={110} y={170} start={at(scene, 0, 0.1)} tex={`${tG('\\text{sector}')}=\\dfrac12\\cdot ${tR()}\\cdot ${tG('\\text{arc}')}`} size={72} bg />
        <Say x={560} y={715} start={at(scene, 0, 0.3)} size={0} w={10}>{''}</Say>
      </div>
      <div style={{ opacity: l2 }}>
        <Stage>
          <LongArc m={view(430, 600, 14)} major={1} glow={1} chord={0} radii={0} ang={0} minor={0.4} />
          <Sh d={sectorD(O, 168, 60, -240)} stroke={GRN} w={0} />
        </Stage>
        <Eq x={940} y={300} start={at(scene, 1, 0.3)} tex={`\\dfrac12\\cdot 12\\cdot 20\\pi=120\\pi`} size={64} bg />
      </div>
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const SumM = view(330, 580, 52);
const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = SumM([0, 0]);
  const R = 208;
  const cards: [string, string][] = [
    ['Long arc: 300/360 · 24π', GRN],
    ['Two circles: 4π − lens', VIO],
    ['Three semicircles: triangle + 3 caps', BLU],
  ];
  return (
    <>
      <Stage>
        <Wedge m={SumM} r={4} a0={20} a1={120} sec={F(f, 4)} solid radii={1}>
          <AngleArc c={O} R={46} a0={20} a1={120} w={8} />
          <Sh d={arcD(O, R, 20, 120)} stroke={GRN} w={12} />
        </Wedge>
        {/* tiny triangles */}
        <Sh d="M 800 660 L 880 660 L 840 591 Z" fill={BLU} fo={0.2} stroke={BLU} w={5} o={F(f, at(scene, 2, 0.5)) * (1 - F(f, at(scene, 3, 0.0), 10))} />
        <Sh d="M 800 790 L 880 790 L 800 710 Z" fill={BLU} fo={0.2} stroke={BLU} w={5} o={F(f, at(scene, 2, 0.8)) * (1 - F(f, at(scene, 3, 0.0), 10))} />
      </Stage>
      <TL p={PT(O, 80, 70)} tex={TH} size={48} />
      <Card x={760} y={70} tex={ARC_F} size={52} start={at(scene, 1, 0.3)} />
      <Card x={760} y={225} tex={AREA_F} size={52} start={at(scene, 1, 0.7)} />
      <Eq x={760} y={395} start={at(scene, 2, 0.15)} tex={SEG_F} size={52} bg />
      <Eq x={910} y={555} out={at(scene, 3, 0.0)} start={at(scene, 2, 0.55)} tex={`60^\\circ:\\ \\text{equilateral},\\ \\dfrac{\\sqrt3}{4}${tR()}^2`} size={50} />
      <Eq x={910} y={710} out={at(scene, 3, 0.0)} start={at(scene, 2, 0.85)} tex={`90^\\circ:\\ \\dfrac{${tR()}^2}{2}`} size={50} />
      {cards.map(([t, c], i) => (
        <Tag key={t} x={760} y={540 + i * 95} start={at(scene, 3, 0.15 + i * 0.18)} color={c} size={42}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 3, 0.62)} text="Happy solving, and see you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  'hook-answer': HookAnswer,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook figure with its two "?" regions, no numbers.
export const Thumb: React.FC = () => {
  const m = view(80, 640, 250);
  return (
    <ThumbFrame
      chip="AMC 10 Formula"
      lines={['Which Is', 'Bigger?']}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Quarter m={m} slice={1} corner={1} arcColor={C.ink}>
          <Lbl p={m([1.17, 1.17])} text="?" color={MAG} size={84} />
          <Lbl p={m([1.8, 1.8])} text="?" color={SLATE} size={84} />
        </Quarter>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void [Circ, TA, TC, Two, win, Chips, tT];
