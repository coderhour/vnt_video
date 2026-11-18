import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { at, type SceneComponent } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, GRN, Lbl, SLATE, VIO, FORMULA, tA, tB, tBoth, tU, view } from './parts';
import { beat, bump, Chip, Ctr, Row } from './ui2';
import { DOTS_U, YS, VBIG, Venn, inCat, inDog, isBoth, type DotSt, type Ring } from './venn';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const PX = 1520; // right-panel centre

/** The 30 kids in a plain 6 x 5 block centred on the stage (intro). */
export const blockPos = (i: number): Pt => {
  const c = i < 15 ? Math.floor(i / 5) : i < 20 ? 3 : 4 + Math.floor((i - 20) / 5);
  const r = i < 15 ? i % 5 : i < 20 ? i - 15 : (i - 20) % 5;
  return [960 + (c - 2.5) * 115, 450 - YS[r] * 100];
};
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const Badge2: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0] + 24} cy={p[1] - 24} r={20} fill={VIO} />
      <text x={p[0] + 24} y={p[1] - 23} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={28} textAnchor="middle" dominantBaseline="central">2</text>
    </g>
  );

/** Intro rings: blue 0.27 on dog owners, amber on cat owners (0.34 when the dot already has a blue one). */
const introRings = (i: number, f: number, dogT: number, catT: number, out = 0): Ring[] => {
  const rs: Ring[] = [];
  const keep = 1 - out;
  if (inDog(i)) rs.push({ u: 0.27, color: BLU, o: ring(f, dogT + i * 2) * keep });
  if (inCat(i)) rs.push({ u: inDog(i) ? 0.34 : 0.27, color: AMB, o: ring(f, catT + (i - 15) * 2) * keep });
  return rs;
};
const ring = (f: number, s: number) => ease(f, s, 5);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dogT = at(scene, 0, 0.6);
  const catT = at(scene, 0, 0.9);
  const dogN = f < dogT ? 0 : Math.min(20, Math.floor((f - dogT) / 2) + 1);
  const catN = f < catT ? 0 : Math.min(15, Math.floor((f - catT) / 2) + 1);
  const pa = at(scene, 1, 0.5);
  const pb = at(scene, 1, 1.0);
  const dots = (i: number): DotSt => ({
    p: blockPos(i),
    rings: introRings(i, f, dogT, catT),
    s: isBoth(i) ? beat(f, pa, pb, 0.35, 16) : 1,
    glow: isBoth(i) ? bump(f, pa, pb) * 0.6 : 0,
  });
  const pill = (x: number, color: string, text: string, n: number, s: number) =>
    n > 0 && (
      <div style={{ position: 'absolute', left: x, top: 660, opacity: F(f, s, 6), background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 52, fontWeight: 900, minWidth: 230, textAlign: 'center' }}>
        {text} {n}
      </div>
    );
  return (
    <>
      <Stage>
        <Venn m={VBIG} k={80} uid="i" a={0} b={0} dots={dots} />
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 118, background: C.card, borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>class: 30 kids</div>
      {pill(400, BLU, 'dog', dogN, dogT - 2)}
      {pill(1270, AMB, 'cat', catN, catT - 2)}
      <Row x={960} y={645} start={at(scene, 1, 0.1)} tex={`${tA('20')} + ${tB('15')} = 35`} size={76} />
      <Chip x={960} y={762} start={at(scene, 1, 0.45)} color={C.red} size={52} popIn>35 &gt; 30 ?!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 112, fontSize: 96, fontWeight: 900, lineHeight: 1, color: C.ink, opacity: F(f, at(scene, 1, 0.72), 12), transform: `translateY(${(1 - F(f, at(scene, 1, 0.72), 12)) * 20}px)` }}>
        Inclusion<span style={{ color: VIO }}>–</span>Exclusion
      </div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gS = at(scene, 1, 0.1);
  const g = F(f, gS, 30);
  const ringsOut = F(f, gS, 18);
  const gl = F(f, at(scene, 0, 0.15), 12);
  const aT = at(scene, 1, 0.48);
  const bT = at(scene, 1, 0.66);
  const dots = (i: number): DotSt => ({
    p: lerp(blockPos(i), VBIG(DOTS_U[i]), g),
    rings: introRings(i, 1e6, -1e6, -1e6, ringsOut),
    glow: isBoth(i) ? gl * (1 - F(f, gS, 18)) * 0.6 : 0,
  });
  return (
    <>
      <Stage>
        <Venn m={VBIG} k={80} uid="s" a={F(f, aT, 26)} b={F(f, bT, 26)} pa={bump(f, at(scene, 2, 0.05), at(scene, 2, 0.4))} pb={bump(f, at(scene, 2, 0.5), at(scene, 2, 0.9))} lens={F(f, at(scene, 3, 0.1), 14)} union={F(f, at(scene, 3, 0.55), 16)} names={F(f, at(scene, 2, 0.02), 10)} circleLabels={['Dog (A)', 'Cat (B)']} dots={dots} />
        {[15, 16, 17, 18, 19].map((i) => <Badge2 key={i} p={lerp(blockPos(i), VBIG(DOTS_U[i]), g)} o={gl * (1 - F(f, gS, 10))} />)}
        <Lbl p={VBIG([0.2, -3.95])} text="both" color={VIO} size={56} o={F(f, at(scene, 3, 0.15), 10)} />
        <Lbl p={VBIG([0.2, 3.95])} text="dog OR cat" color={GRN} size={56} o={F(f, at(scene, 3, 0.6), 10)} />
      </Stage>
      <Chip x={1570} y={150} start={at(scene, 1, 0.55)} color={VIO} size={52}>Venn diagram</Chip>
      <Chip x={1017} y={170} start={at(scene, 0, 0.1)} out={gS} color={VIO} size={48}>counted twice</Chip>
    </>
  );
};

// =====================================================================================
const MF = view(500, 585, 54.4);
const KF = 54.4;
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (t: number) => F(f, at(scene, 0, t), 10);
  const toks: { tex: string; show: number }[] = [
    { tex: tU(), show: g(0.34) },
    { tex: '=', show: g(0.5) },
    { tex: tA(), show: g(0.55) },
    { tex: '+', show: g(0.64) },
    { tex: tB(), show: g(0.7) },
    { tex: '-', show: g(0.8) },
    { tex: tBoth(), show: g(0.86) },
  ];
  const boxT = at(scene, 3, 0.25);
  return (
    <>
      <Stage>
        <Venn m={MF} k={KF} uid="f" lens={F(f, at(scene, 2, 0.5), 12)} names={1} nameSize={48} circleLabels={['Dog (A)', 'Cat (B)']} box={F(f, boxT, 14)} slot={F(f, at(scene, 3, 0.55), 12)} slotLabel={f >= at(scene, 4, 0.6) ? 'neither = 0' : 'neither'} />
        <Lbl p={MF([0.2, -2.55])} text="5" color={VIO} size={56} o={F(f, at(scene, 2, 0.82), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 90, top: 100, width: 1740, height: 236, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 0, 0.25), 8) }} />
      <div style={{ position: 'absolute', left: 90, top: 118, width: 1740, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
        {toks.map((t, i) => (
          <span key={i} style={{ opacity: t.show, transform: `translateY(${(1 - t.show) * 20}px)`, display: 'inline-block' }}>
            <Tex tex={t.tex} size={96} />
          </span>
        ))}
      </div>
      <Row x={960} y={245} start={at(scene, 0, 0.9)} tex="|A \cup B| = |A| + |B| - |A \cap B|" size={52} color={C.muted} />
      <div style={{ position: 'absolute', left: 900, top: 370, fontSize: 44, fontWeight: 900, color: '#fff', background: GRN, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.08)) }}>or = at least one (both count too)</div>
      <div style={{ position: 'absolute', left: 900, top: 450, fontSize: 44, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 999, padding: '6px 28px', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.55)) }}>both = in A AND in B</div>
      <Row x={1360} y={545} start={at(scene, 2, 0.1)} tex={`${tA('20')} + ${tB('15')} = 35`} size={72} />
      <Row x={1360} y={625} start={at(scene, 2, 0.36)} tex={`35 - 30 =`} res={tBoth('5')} resAt={at(scene, 2, 0.82)} size={72} />
      <Row x={1360} y={725} start={at(scene, 4, 0.05)} tex={`\\text{everyone} = ${tU()} + \\text{neither}`} size={56} />
    </>
  );
};

// =====================================================================================
const STICK_Z = 1.3;
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bT = at(scene, 1, 0.12);
  const aT = at(scene, 2, 0.12);
  const zT = at(scene, 4, 0.1);
  const zoom = F(f, zT, 14) * (1 - F(f, at(scene, 6, 0.0), 12));
  const peelT = (j: number) => at(scene, 5, 0.04) + j * 20;
  const peelEnd = (j: number) => peelT(j) + 24;
  const cen = VBIG([0.2, 0]);
  const dots = (i: number): DotSt => {
    const z = isBoth(i) ? 1 + (STICK_Z - 1) * zoom : 1;
    const p0 = VBIG(DOTS_U[i]);
    const p: Pt = isBoth(i) ? [cen[0] + (p0[0] - cen[0]) * z, cen[1] + (p0[1] - cen[1]) * z] : p0;
    const rings: Ring[] = [];
    if (inDog(i)) rings.push({ u: 0.27, color: BLU, o: ring(f, bT + i * 4) });
    if (inCat(i)) {
      const j = i - 15;
      let o = ring(f, aT + j * 4);
      if (isBoth(i)) o *= 1 - F(f, peelT(j) , 8);
      rings.push({ u: inDog(i) ? 0.34 : 0.27, color: AMB, o });
    }
    return { p, s: z, rings, glow: isBoth(i) ? zoom * 0.7 : 0 };
  };
  const nBlue = f < bT ? 0 : Math.min(20, Math.floor((f - bT) / 4) + 1);
  const nAmb = f < aT ? 0 : Math.min(15, Math.floor((f - aT) / 4) + 1);
  const chipTo: Pt = [1450, 650];
  const out7 = at(scene, 6, 0.0);
  const flying = [0, 1, 2, 3, 4].map((j) => {
    const p0 = VBIG(DOTS_U[15 + j]);
    const p: Pt = [cen[0] + (p0[0] - cen[0]) * STICK_Z, cen[1] + (p0[1] - cen[1]) * STICK_Z];
    const e = F(f, peelT(j) + 2, 24);
    const q = lerp(p, chipTo, e);
    return f < peelT(j) + 2 ? null : <circle key={j} cx={q[0]} cy={q[1]} r={0.34 * 80 * STICK_Z * (1 - 0.6 * e)} fill="none" stroke={AMB} strokeWidth={4} opacity={(1 - e) * (1 - F(f, out7, 8))} />;
  });
  const peeled = [0, 1, 2, 3, 4].filter((j) => f >= peelT(j) + 20).length;
  const qO = F(f, at(scene, 3, 0.55), 10) * (1 - F(f, zT, 8));
  return (
    <>
      <Stage>
        <Venn m={VBIG} k={80} uid="p1" names={1} dots={dots} lens={0.3 * zoom} />
        {flying}
      </Stage>
      <Chip x={PX} y={128} start={at(scene, 0, 0.45)} out={out7} color={VIO} size={46}>1 sticker per pet</Chip>
      {nBlue > 0 && (
        <Chip x={PX} y={225} start={bT - 2} out={out7} color={BLU} size={50}>blue {nBlue}</Chip>
      )}
      {nAmb > 0 && (
        <Chip x={PX} y={315} start={aT - 2} out={out7} color={AMB} size={50}>amber {nAmb}</Chip>
      )}
      <Row x={PX} y={400} start={at(scene, 3, 0.1)} out={out7} tex={`${tA('20')} + ${tB('15')} = 35 \\text{ stickers}`} size={52} />
      <Row x={PX} y={470} start={at(scene, 3, 0.4)} out={out7} tex="30 \text{ kids}" size={52} />
      <div style={{ position: 'absolute', left: cen[0] - 60, top: 190, width: 120, textAlign: 'center', fontSize: 100, fontWeight: 900, color: VIO, opacity: qO }}>?</div>
      <Chip x={cen[0]} y={185} start={zT + 6} out={at(scene, 5, 0.0)} color={VIO} size={50}>2 each</Chip>
      <Chip x={chipTo[0]} y={600} start={peelT(0)} out={out7} color={C.red} size={54} popIn>−{peeled || 1}</Chip>
      <Row x={PX} y={700} start={at(scene, 5, 0.6)} out={out7} tex={`35 - 5 = ${tU('30')}`} size={64} />
      <Ctr x={PX} y={250} start={out7 + 4}>
        <Tex tex={`\\underbrace{${tA()} + ${tB()}}_{{\\color{#7b61ff}\\text{overlap counted twice}}}`} size={60} />
      </Ctr>
      <Row x={PX} y={560} start={at(scene, 6, 0.55)} tex={`${tA()} + ${tB()} - ${tBoth()}`} size={64} />
    </>
  );
};

// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zMorph = F(f, at(scene, 3, 0.45), 10);
  const cardT = at(scene, 4, 0.35);
  const card = pop(f, cardT);
  return (
    <>
      <Stage>
        <Venn m={VBIG} k={80} uid="p2" names={1} fadeCircles={1} pa={bump(f, at(scene, 1, 0.1), at(scene, 1, 0.35))} pb={bump(f, at(scene, 1, 0.5), at(scene, 1, 0.8))} />
        <Lbl p={VBIG([-3.2, -2.6])} text="x" color={BLU} size={68} o={F(f, at(scene, 0, 0.45), 10)} />
        <Lbl p={VBIG([3.4, -2.45])} text="y" color={AMB} size={68} o={F(f, at(scene, 0, 0.6), 10)} />
        <Lbl p={VBIG([0.2, -2.45])} text="z" color={VIO} size={68} o={F(f, at(scene, 0, 0.75), 10) * (1 - zMorph)} />
        <Lbl p={VBIG([0.2, -3.95])} text="both" color={VIO} size={52} o={zMorph} />
      </Stage>
      <Row x={PX} y={130} start={at(scene, 1, 0.1)} tex={`${tA()} = {\\color{#3c83f6}x} + ${tBoth('z')}`} size={58} />
      <Row x={PX} y={215} start={at(scene, 1, 0.5)} tex={`${tB()} = {\\color{#f59f0a}y} + ${tBoth('z')}`} size={58} />
      <Row x={PX} y={320} start={at(scene, 2, 0.15)} tex={`${tA()} + ${tB()} = {\\color{#3c83f6}x} + {\\color{#f59f0a}y} + ${tBoth('2z')}`} size={54} />
      <Row x={PX} y={410} start={at(scene, 2, 0.6)} tex={`${tU()} = {\\color{#3c83f6}x} + {\\color{#f59f0a}y} + ${tBoth('z')}`} size={54} />
      <Row x={PX} y={510} start={at(scene, 3, 0.1)} tex={`${tU()} = (${tA()} + ${tB()}) - ${tBoth('z')}`} size={54} />
      <Row x={PX} y={600} start={at(scene, 3, 0.5)} tex={FORMULA} size={54} />
      {card > 0 && (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(246,247,251,${0.9 * Math.min(1, card)})` }}>
          <div style={{ position: 'absolute', left: 260, top: 270, width: 1400, textAlign: 'center', background: C.card, border: `6px solid ${GRN}`, borderRadius: 40, padding: '40px 50px', fontSize: 72, fontWeight: 900, lineHeight: 1.25, transform: `scale(${0.9 + 0.1 * card})`, opacity: Math.min(1, card * 2), boxShadow: '0 20px 60px rgba(12,194,129,0.25)' }}>
            The overlap gets counted <span style={{ color: VIO }}>twice</span>, so we take it away <span style={{ color: GRN }}>once</span>.
          </div>
        </div>
      )}
      <Chime at={at(scene, 4, 0.92)} />
    </>
  );
};
void SLATE;
