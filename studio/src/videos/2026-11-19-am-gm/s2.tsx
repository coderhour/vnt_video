import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { A, AMB, AMc, Bq, BLU, CHIME, Chips, Chime, Eq, F, GMc, GRN, Lbl, Mk, OK, Parts, RD, RightMark, AngleArc, Say, Seg, Stage, Tag, TICK, Tk, VIO, Dot, type ChipState } from './kit';

const T = (s: string, size = 48) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;

// =============================================================================================
// Figure T
// =============================================================================================
const O: Pt = [320, 800];
const U = 180;
const geo = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  const T: Pt = [O[0] + U * Math.cos(r), O[1] - U * Math.sin(r)];
  const Ap: Pt = [O[0] + U / Math.cos(r), O[1]];
  const Bp: Pt = [O[0], O[1] - U / Math.sin(r)];
  return { T, A: Ap, B: Bp };
};
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

type TV = { [k: string]: number };
const Tfig: React.FC<{ deg: number; v: TV }> = ({ deg, v }) => {
  const { T: Tp, A: Ap, B: Bp } = geo(deg);
  const ext = 0.1;
  const L1: Pt = [Bp[0] + (Bp[0] - Ap[0]) * ext, Bp[1] + (Bp[1] - Ap[1]) * ext];
  const L2: Pt = [Ap[0] + (Ap[0] - Bp[0]) * ext, Ap[1] + (Ap[1] - Bp[1]) * ext];
  const circ = (a: number): Pt => [O[0] + U * Math.cos((a * Math.PI) / 180), O[1] - U * Math.sin((a * Math.PI) / 180)];
  const c0 = circ(0);
  const c1 = circ(90);
  const tl = v.line ?? 1;
  const mAT = mid(Ap, Tp);
  const mTB = mid(Tp, Bp);
  const mOT = mid(O, Tp);
  const r0 = (deg * Math.PI) / 180; // OT points up-right; label sits on the y-axis side of OT, 34 px out, clear of the arcs
  return (
    <Stage>
      {/* triangles */}
      {(v.triAOB ?? 0) > 0 && <polygon points={`${Ap.join(',')} ${O.join(',')} ${Bp.join(',')}`} fill={GRN} opacity={0.1 * v.triAOB} />}
      {(v.triATO ?? 0) > 0 && <polygon points={`${Ap.join(',')} ${Tp.join(',')} ${O.join(',')}`} fill={BLU} opacity={0.28 * v.triATO} />}
      {(v.triOTB ?? 0) > 0 && <polygon points={`${O.join(',')} ${Tp.join(',')} ${Bp.join(',')}`} fill={AMB} opacity={0.28 * v.triOTB} />}
      {/* axes */}
      <line x1={250} y1={800} x2={820} y2={800} stroke="#94a3b8" strokeWidth={3} />
      <line x1={320} y1={850} x2={320} y2={300} stroke="#94a3b8" strokeWidth={3} />
      <Lbl p={[848, 800]} text="x" color={C.muted} size={48} />
      <Lbl p={[352, 290]} text="y" color={C.muted} size={48} />
      <path d={`M ${c0[0]} ${c0[1]} A ${U} ${U} 0 0 0 ${c1[0]} ${c1[1]}`} fill="none" stroke={C.ink} strokeWidth={4} />
      {/* tangent line */}
      <line x1={L1[0]} y1={L1[1]} x2={L2[0]} y2={L2[1]} stroke={GRN} strokeWidth={6} strokeLinecap="round" opacity={tl} />
      {/* equal-ish segments AT and TB */}
      <Seg a={Ap} b={Tp} color={BLU} w={11} o={v.segAT ?? 0} />
      <Seg a={Tp} b={Bp} color={AMB} w={11} o={v.segTB ?? 0} />
      {/* radius */}
      <Seg a={O} b={Tp} color={C.ink} w={6} o={v.radius ?? 0} />
      <Seg a={Ap} b={Tp} color={BLU} w={22} o={(v.fATb ?? 0) * 0.8} />
      <Seg a={O} b={Tp} color={BLU} w={22} o={(v.fOTb ?? 0) * 0.8} />
      <Seg a={O} b={Tp} color={AMB} w={22} o={(v.fOTa ?? 0) * 0.8} />
      <Seg a={Tp} b={Bp} color={AMB} w={22} o={(v.fTBa ?? 0) * 0.8} />
      <Seg a={O} b={Tp} color={RD} w={16} o={(v.flashR ?? 0) * 0.7} />
      <Seg a={O} b={Ap} color={RD} w={16} o={(v.flashOA ?? 0) * 0.7} />
      <Seg a={O} b={Bp} color={RD} w={16} o={(v.flashOB ?? 0) * 0.7} />
      <RightMark at={Tp} toward={O} along={Ap} o={v.rightT ?? 0} s={26} />
      <RightMark at={O} toward={Ap} along={Bp} o={v.rightO ?? 0} s={30} color={C.ink} />
      <AngleArc v={Ap} p={O} q={Tp} r={70} n={1} color={C.violet} w={4} o={v.arcs ?? 0} />
      <AngleArc v={O} p={Tp} q={Bp} r={70} n={1} color={C.violet} w={4} o={v.arcs ?? 0} />
      <AngleArc v={Bp} p={O} q={Tp} r={80} n={2} color={C.red} o={v.arcs ?? 0} />
      <AngleArc v={O} p={Ap} q={Tp} r={100} n={2} color={C.red} o={v.arcs ?? 0} />
      <AngleArc v={O} p={Ap} q={Tp} r={60} n={1} color={C.violet} o={v.arc45 ?? 0} />
      <Lbl p={[O[0] + 108, O[1] - 26]} text="45°" color={C.violet} size={48} o={v.arc45 ?? 0} />
      {/* points & labels */}
      <Dot p={Tp} color={C.ink} r={11} o={v.dotT ?? 0} />
      <Dot p={Ap} color={C.ink} r={9} o={v.AB ?? 0} />
      <Dot p={Bp} color={C.ink} r={9} o={v.AB ?? 0} />
      <Lbl p={[Ap[0] + 30, Ap[1] + 32]} text="A" size={50} o={v.AB ?? 0} />
      <Lbl p={[Bp[0] - 64, Bp[1]]} text="B" size={50} o={v.AB ?? 0} />
      <Lbl p={[O[0] - 40, O[1] + 34]} text="O" size={50} o={v.AB ?? 0} />
      <Lbl p={[Tp[0] + 55, Tp[1] - 30]} text="T" size={50} o={v.labT ?? 0} />
      <Lbl p={[mOT[0] - 34 * Math.sin(r0), mOT[1] - 34 * Math.cos(r0)]} text="1" color={C.ink} size={48} o={v.radius ?? 0} />
      <Lbl p={[mAT[0] + 95, mAT[1] - 5]} text={(v.lenAT ?? 0) > 0 ? 'AT = 1' : 'AT'} color={BLU} size={48} o={v.segAT ?? 0} />
      <Lbl p={[mTB[0] + 95, mTB[1] - 15]} text={(v.lenAT ?? 0) > 0 ? 'TB = 1' : 'TB'} color={AMB} size={48} o={v.segTB ?? 0} />
      <Lbl p={[mid(O, Ap)[0], mid(O, Ap)[1] - 48]} text="√2" color={RD} size={48} o={v.lblOA ?? 0} />
    </Stage>
  );
};

const QCard: React.FC<{ y: number; start: number; p2: number; showHdr?: boolean; hdrStart?: number; w?: number }> = ({ y, start, p2, showHdr = true, hdrStart = 0, w = 1090 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {showHdr && (
        <div style={{ position: 'absolute', left: 780, top: 118, ...fadeUp(f, hdrStart), background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 46, fontWeight: 900 }}>Example 1 · AMC 10-style</div>
      )}
      <div style={{ position: 'absolute', left: 780, top: y, width: w, background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
        <div>
          A line touches the circle {T('x^2 + y^2 = 1')}, at one point in the first quadrant.
        </div>
        <div style={{ opacity: ease(f, p2, 10), marginTop: 8 }}>It meets the x-axis at <b style={{ color: C.ink }}>A</b> and the y-axis at <b>B</b>. What's the smallest possible length of <b>AB</b>?</div>
      </div>
    </>
  );
};

const choices2 = (start: (i: number) => number): ChipState[] => [
  { label: T('1'), start: start(0) },
  { label: T('\\sqrt{2}'), start: start(1) },
  { label: T('2'), start: start(2) },
  { label: T('2\\sqrt{2}'), start: start(3) },
  { label: T('4'), start: start(4) },
];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const v: TV = { line: ease(f, a(1, 0.55), 22), dotT: ease(f, a(1, 0.8), 8), AB: pop(f, a(2, 0.4)) > 0.3 ? 1 : 0 };
  void v;
  return (
    <>
      <Tfig deg={30} v={{ line: ease(f, a(1, 0.6), 22), dotT: ease(f, a(1, 0.85), 8), AB: ease(f, a(2, 0.35), 8) }} />
      <Stage>
        <circle cx={O[0]} cy={O[1]} r={U} fill="none" stroke={GRN} strokeWidth={12} opacity={0.45 * ease(f, a(1, 0.3), 8) * (1 - ease(f, a(1, 0.5), 10))} />
      </Stage>
      <QCard y={200} start={a(1, 0)} p2={a(2, 0.05)} hdrStart={a(0, 0.1)} />
      <Chips x={780} y={560} items={choices2((i) => a(3, 0.1 + i * 0.17))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  return (
    <>
      <Tfig deg={30} v={{ line: 1, dotT: 1, AB: 1 }} />
      <QCard y={130} start={-20} p2={-20} showHdr={false} />
      <Chips x={780} y={440} items={choices2(() => -20)} />
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.58)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2280} y={1180} tick={TICK} />
      </div>
    </>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const slide = interpolate(f, [a(5, 0.12), a(5, 0.12) + 90], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const deg = 30 + 15 * slide;
  const bl = (s: number, e: number) => ease(f, s, 6) * (1 - ease(f, e, 8));
  const v: TV = {
    line: 1, dotT: 1, AB: 1,
    labT: ease(f, a(0, 0.15), 8),
    radius: ease(f, a(0, 0.3), 14),
    rightT: ease(f, a(0, 0.75), 8) * (1 - ease(f, a(5, 0.1), 8)),
    rightO: ease(f, a(1, 0.1), 8),
    triAOB: ease(f, a(1, 0.1), 12) * (1 - ease(f, a(2, 0), 10) * 0.4),
    segAT: ease(f, a(1, 0.78), 10),
    segTB: ease(f, a(1, 0.9), 10),
    triATO: ease(f, a(2, 0.2), 12),
    triOTB: ease(f, a(2, 0.4), 12),
    arcs: ease(f, a(2, 0.55), 10) * (1 - ease(f, a(3, 0.2), 8)),
    // matching sides, flashed just before the ratio row: AT with OT (blue triangle), then OT with TB (amber triangle)
    fATb: bl(a(2, 0.86), a(3, 0.07)),
    fOTb: bl(a(2, 0.86), a(3, 0.07)),
    fOTa: bl(a(3, 0.05), a(3, 0.16)),
    fTBa: bl(a(3, 0.05), a(3, 0.16)),
    arc45: ease(f, a(5, 0.8), 10),
    lenAT: ease(f, a(5, 0.7), 6) > 0.5 ? 1 : 0,
  };
  return (
    <>
      <Tfig deg={deg} v={v} />
      <div style={{ position: 'absolute', left: 780, top: 118, ...fadeUp(f, 0), background: C.card, borderRadius: 24, padding: '4px 28px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>Smallest possible <b>AB</b>?</div>
      <Tag x={1400} y={126} start={a(2, 0.85)} color={C.violet} size={42}>similar</Tag>
      <Say x={780} y={205} start={a(1, 0.3)} out={a(2, 0)} size={44} color={C.muted} w={1050}>OT is the height to the longest side</Say>
      <Tag x={780} y={196} start={a(3, 0.02)} color={C.muted} size={48}>same angle, matching sides</Tag>
      <Parts x={780} y={300} size={60} parts={[{ tex: `\\dfrac{${A('AT')}}{1} = \\dfrac{1}{${Bq('TB')}}`, start: a(3, 0.16) }]} />
      <Parts x={780} y={475} size={60} parts={[{ tex: `${A('AT')} \\cdot ${Bq('TB')} = 1`, start: a(3, 0.55) }]} />
      <Tag x={1290} y={487} start={a(3, 0.78)} color={GRN} size={42}>fixed product!</Tag>
      <Parts x={780} y={595} size={60} parts={[{ tex: `${A('AT')} + ${Bq('TB')} \\ge 2${GMc('\\sqrt{1}')} = 2`, start: a(4, 0.35) }]} />
      <Parts x={780} y={688} size={64} parts={[{ tex: `AB \\ge 2`, start: a(4, 0.75) }]} />
      <Tag x={1200} y={702} start={a(5, 0.88)} color={OK} size={50}>C   2</Tag>
      <Chime at={a(5, 0.95)} />
      <Tk at={a(5, 0.12)} />
    </>
  );
};

export const Ex2Wrong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const bl = (s: number, e: number) => ease(f, s, 6) * (1 - ease(f, e, 8));
  const v: TV = {
    line: 1, dotT: 1, AB: 1, labT: 1, radius: 1, segAT: 1, segTB: 1, lenAT: 1, rightT: 1, rightO: 1, triAOB: 1,
    flashR: bl(a(0, 0.05), a(0, 0.3)),
    flashOA: bl(a(0, 0.34), a(0, 0.95)),
    lblOA: bl(a(0, 0.34), a(0, 0.62)),
    flashOB: bl(a(0, 0.66), a(0, 0.95)),
  };
  const items: ChipState[] = [
    { label: T('1'), start: -10, dim: a(0, 0.12) },
    { label: T('\\sqrt{2}'), start: -10, dim: a(0, 0.4) },
    { label: T('2'), start: -10, right: -10 },
    { label: T('2\\sqrt{2}'), start: -10, dim: a(0, 0.7) },
    { label: T('4'), start: -10, dim: a(1, 0.2) },
  ];
  return (
    <>
      <Tfig deg={45} v={v} />
      <Chips x={780} y={150} items={items} />
      <Parts x={780} y={350} size={56} parts={[{ tex: `\\sqrt2 + \\sqrt2 = 2\\sqrt2`, start: a(0, 0.72), color: RD }]} />
      <Parts x={780} y={450} size={56} parts={[{ tex: `${A('AT')} \\cdot ${Bq('TB')} = 2^2 = 4 \\Rightarrow AB \\ge 4`, start: a(1, 0.25), color: RD }]} />
      <Tag x={780} y={560} start={a(1, 0.5)} color={RD} size={42}>the diameter is not the height</Tag>
    </>
  );
};

void [AMc, Eq, F, Mk];
