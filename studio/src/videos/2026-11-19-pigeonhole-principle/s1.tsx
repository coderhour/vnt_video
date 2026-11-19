import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Arrow, BLU, Chime, Eq, F, FORMULA_TEX, FigBoxes, GRN, GRN_D, Kid, LabRow, Lbl, Say, Tag, VIO, boxLT, cl, fly, polyAt, plen, pulse, qPos, slotPos, toBox, tK, tM, tN, win, flyDur, type LTok } from './parts';
import type { Pt } from './../../lib/grid';

const PX = 1300; // right panel

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.27);
  const tb = t0 + 6 * 12 + 8;
  const blueFl = fly(f, tb, toBox(qPos(12), 2, 1));
  const landed = tb + blueFl.dur;
  return (
    <>
      <Stage>
        <FigBoxes amber={(m) => (m === 2 ? pulse(f, landed, 50) : 0)} />
        {range(13).map((j) => {
          if (j < 12) {
            const k = fly(f, t0 + 6 * j, toBox(qPos(j), j, 0));
            return <Kid key={j} x={k.x} y={k.y} moving={k.moving} />;
          }
          return <Kid key={j} x={blueFl.x} y={blueFl.y} moving={blueFl.moving} color={blueFl.started ? BLU : GRN} />;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 280, ...fadeUp(f, at(scene, 0, 0.78)), background: C.card, borderRadius: 24, padding: '14px 30px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <span style={{ color: GRN }}>13 kids</span>, <span style={{ color: VIO }}>12 months</span>
      </div>
      <Tag x={PX} y={190} start={at(scene, 2, 0.5)} color={VIO} size={46}>Pigeonhole principle</Tag>
    </>
  );
};

// =====================================================================================
const Mini: React.FC<{ o: number }> = ({ o }) => {
  // 3 boxes, 4 dots: one box holds 2
  const boxes = [0, 1, 2].map((i) => 1330 + i * 150);
  const dots: Pt[][] = [[[0, 0]], [[0, 0]], [[-24, 0], [24, 0]]];
  return (
    <g opacity={o}>
      {boxes.map((x, i) => (
        <g key={i}>
          <rect x={x} y={470} width={120} height={100} rx={14} fill={C.violetSoft} stroke={i === 2 ? AMB : VIO} strokeWidth={i === 2 ? 7 : 4} />
          {dots[i].map((d, j) => (
            <circle key={j} cx={x + 60 + d[0]} cy={520} r={17} fill={GRN} stroke={GRN_D} strokeWidth={3} />
          ))}
        </g>
      ))}
    </g>
  );
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.2);
  const o1 = F(f, l0, 10);
  const o2 = F(f, at(scene, 0, 0.45), 10);
  const lh = at(scene, 1, 0.0);
  const lp = at(scene, 1, 0.3);
  const lm = at(scene, 1, 0.64);
  return (
    <>
      <Stage>
        <FigBoxes amber={(m) => (m === 2 ? 0.0 : 0)} />
        {range(12).map((j) => (
          <Kid key={j} x={slotPos(j, 0)[0]} y={slotPos(j, 0)[1]} />
        ))}
        <Kid x={slotPos(2, 1)[0]} y={slotPos(2, 1)[1]} color={BLU} />
        <rect x={boxLT(2)[0] - 6} y={boxLT(2)[1] - 6} width={182} height={188} rx={22} fill="none" stroke={AMB} strokeWidth={10} opacity={F(f, lm, 8) * (0.6 + 0.4 * Math.sin((f - lm) / 6) ** 2)} />
        {/* icon row */}
        <g opacity={o1}>
          <circle cx={PX + 30} cy={230} r={26} fill={GRN} stroke={GRN_D} strokeWidth={4} />
          <rect x={PX + 250} y={196} width={68} height={68} rx={12} fill={C.violetSoft} stroke={VIO} strokeWidth={5} />
        </g>
        <Mini o={o2} />
        <Arrow a={[620, 628]} b={[620, 560]} color={VIO} o={F(f, lh, 8)} />
        <Arrow a={[240, 628]} b={[170, 530]} color={GRN} o={F(f, lp, 8)} />
      </Stage>
      <Say x={PX + 72} y={196} w={200} start={l0} size={46} color={GRN}>pigeon</Say>
      <Say x={PX + 336} y={196} w={200} start={l0} size={46} color={VIO}>hole</Say>
      <Say x={PX} y={590} w={560} start={at(scene, 0, 0.55)} size={40} color={C.muted}>4 pigeons, 3 holes</Say>
      <Say x={600} y={632} w={200} start={lh} size={52} color={VIO} weight={900}>holes</Say>
      <Say x={130} y={632} w={300} start={lp} size={52} color={GRN} weight={900}>pigeons</Say>
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fadeFig = 1 - 0.65 * F(f, 0, 14);
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const l2 = at(scene, 1, 0);
  const l1only = 1 - F(f, l2, 6); // placeholder: tokens stay, just reveal rest
  void l1only;
  const toks: LTok[] = [
    { tex: tN('N'), show: g(1, 0.05), label: 'pigeons needed', lc: GRN },
    { tex: '=', show: g(1, 0.12) },
    { tex: tK('k'), show: Math.max(g(0, 0.3), g(1, 0.18)), label: 'holes', lc: VIO },
    { tex: '(', show: g(1, 0.4) },
    { tex: tM('m'), show: Math.max(g(0, 0.78), g(1, 0.4)), label: 'wanted in one hole', lc: AMB, above: true },
    { tex: '-1', show: g(1, 0.5) },
    { tex: ')', show: g(1, 0.56) },
    { tex: cl(BLU, '+1'), show: g(1, 0.76) },
  ];
  const pill = (i: number, t: number) => g(i, t, 10);
  void pill;
  return (
    <>
      <Stage>
        <FigBoxes o={fadeFig} />
        {range(12).map((j) => (
          <Kid key={j} x={slotPos(j, 0)[0]} y={slotPos(j, 0)[1]} o={fadeFig} />
        ))}
        <Kid x={slotPos(2, 1)[0]} y={slotPos(2, 1)[1]} color={BLU} o={fadeFig} />
      </Stage>
      <div style={{ position: 'absolute', left: 260, top: 175, width: 1400, height: 300, background: C.card, borderRadius: 34, boxShadow: '0 10px 34px rgba(30,40,80,0.12)', opacity: F(f, 0, 12) }} />
      <LabRow x={260} y={240} w={1400} toks={toks} size={110} lsize={38} />
      <Eq x={300} y={495} start={at(scene, 2, 0.3)} size={70} tex={`${tM('m')}=2:\\;${tN('N')}=${tK('k')}\\cdot 1${cl(BLU, '+1')}=${tK('k')}${cl(BLU, '+1')}`} bg />
      <Tag x={300} y={605} start={at(scene, 3, 0.3)} color={GRN} size={40}>every pigeon in exactly one hole</Tag>
      <Tag x={1120} y={605} start={at(scene, 3, 0.78)} color={VIO} size={40}>count the holes</Tag>
      <Tag x={300} y={672} start={at(scene, 4, 0.5)} color={AMB} size={40} outline>SOME hole — not a chosen one</Tag>
      <Tag x={300} y={740} start={at(scene, 5, 0.45)} color="#5b6170" size={40}>fewest only if every hole has room for m − 1</Tag>
    </>
  );
};

// =====================================================================================
export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  // ---- phase 1: kids 1-12 into slot 0
  const s1 = at(scene, 1, 0.1);
  const st = 9;
  const k1 = range(12).map((m) => fly(f, s1 + st * m, toBox(qPos(m), m, 0), 30));
  // ---- kid 13 (index 12): hover above Jan, Feb, sweep, drop in Jun slot 1
  const q13 = qPos(12);
  const h0 = at(scene, 2, 0.04);
  const toJan = fly(f, h0, [q13, [1262, 604], [1262, 128], [205, 128]], 38);
  const hov: Pt = [205, 128];
  const tFeb = at(scene, 2, 0.4);
  const toFeb = ease(f, tFeb, 10);
  const tSw = at(scene, 2, 0.6);
  const sweepPts: Pt[] = [[391, 128], [1135, 128], [1262, 128], [1262, 604], [1135, 604], [205, 604]];
  const swL = plen(sweepPts);
  const swDur = Math.round(scene.lines[2].frames * 0.36);
  const swP = Math.min(1, Math.max(0, (f - tSw) / swDur));
  const sw = polyAt(sweepPts, swP * swL);
  const tDrop = at(scene, 3, 0.1);
  const drop = fly(f, tDrop, [[205, 604], [1262, 604], [1262, 128], [slotPos(5, 1)[0], 128], slotPos(5, 1)], 44);
  const landed13 = tDrop + drop.dur;
  let k13: Pt;
  if (f < tFeb) k13 = f < h0 + 38 ? [toJan.x, toJan.y] : hov;
  else if (f < tSw) k13 = [hov[0] + (391 - hov[0]) * toFeb, 128];
  else if (f < tDrop) k13 = sw;
  else k13 = [drop.x, drop.y];
  const k13moving = (f >= h0 && f < h0 + 38) || (f >= tFeb && f < tFeb + 10) || (f >= tSw && f < tSw + swDur) || drop.moving;
  const k13visible = true;
  // full badges: a box is "full" when the hovering / sweeping kid reaches it
  const jan0 = at(scene, 2, 0.28);
  const feb0 = tFeb + 4;
  const reachT = (m: number) => {
    if (m === 0) return jan0;
    if (m === 1) return feb0;
    const cx = boxLT(m)[0] + 85;
    const d = m < 6 ? cx - 391 : 1474 + (1135 - cx);
    return tSw + (d / swL) * swDur;
  };
  const fullO = (m: number) => ease(f, reachT(m), 6) * (1 - F(f, tDrop - 2, 8));
  const flashO = (m: number) => ease(f, reachT(m), 5) * (1 - ease(f, reachT(m) + 16, 10));
  // ---- phase 2: reset, 25 kids
  const tR = at(scene, 4, 0);
  const clearO = 1 - F(f, tR, 10);
  const q25 = (i: number): Pt => (i < 13 ? qPos(i, 0, 640) : qPos(i - 13, 0, 700));
  const t1 = at(scene, 4, 0.42);
  const t2 = at(scene, 4, 0.66);
  const d4 = 4;
  const round1 = range(12).map((m) => fly(f, t1 + d4 * m, toBox(q25(m), m, 0), 30));
  const round2 = range(12).map((m) => fly(f, t2 + d4 * m, toBox(q25(12 + m), m, 1), 30));
  const t25 = at(scene, 6, 0.1);
  const s25: Pt[] = [q25(24), [1262, 604], [1262, 128], [660, 128]];
  const hov25 = fly(f, at(scene, 6, 0.05), s25, 34);
  const sep: Pt[] = [[660, 128], [1262, 128], [1262, 604], [slotPos(8, 2)[0], 604], slotPos(8, 2)];
  const drop25 = fly(f, t25 + 70, sep, 44);
  const land25 = t25 + 70 + drop25.dur;

  // counters
  const placed1 = k1.filter((k) => k.done).length + (f >= landed13 ? 1 : 0);
  const placed2 = round1.filter((k) => k.done).length + round2.filter((k) => k.done).length + (f >= land25 ? 1 : 0);
  const phase2 = f >= tR;
  const placed = phase2 ? placed2 : placed1;
  const most = phase2 ? (f >= land25 ? 3 : round2[0].done ? 2 : round1[0].done ? 1 : 0) : f >= landed13 ? 2 : k1[0].done ? 1 : 0;

  const kidsP1 = (
    <>
      {range(12).map((m) => (
        <Kid key={m} x={k1[m].x} y={k1[m].y} moving={k1[m].moving} o={clearO} />
      ))}
      <Kid x={f < h0 ? q13[0] : k13[0]} y={f < h0 ? q13[1] : k13[1]} color={f >= h0 ? BLU : GRN} moving={k13moving} o={k13visible ? clearO : 0} />
    </>
  );
  return (
    <>
      <Stage>
        <FigBoxes
          amber={(m) => (m === 5 ? pulse(f, landed13, 50) * clearO : m === 8 ? pulse(f, land25, 50) : 0)}
          flash={flashO}
          full={(m) => (phase2 ? 0 : fullO(m))}
        />
        {/* phase 1 */}
        {clearO > 0 && (
          <>
            {kidsP1}
          </>
        )}
        {/* phase 2 */}
        {phase2 &&
          range(25).map((i) => {
            const a = ease(f, tR + 10 + i * 1.5, 6);
            if (i < 12) return <Kid key={i} x={round1[i].started ? round1[i].x : q25(i)[0]} y={round1[i].started ? round1[i].y : q25(i)[1]} moving={round1[i].moving} o={a} />;
            if (i === 12) return <Kid key={i} x={round2[0].started ? round2[0].x : q25(12)[0]} y={round2[0].started ? round2[0].y : q25(12)[1]} moving={round2[0].moving} o={a} />;
            if (i < 24) {
              const r = round2[i - 12];
              return <Kid key={i} x={r.started ? r.x : q25(i)[0]} y={r.started ? r.y : q25(i)[1]} moving={r.moving} o={a} />;
            }
            const p: Pt = f < t25 + 70 ? (f < at(scene, 6, 0.05) ? q25(24) : [hov25.x, hov25.y]) : [drop25.x, drop25.y];
            return <Kid key={i} x={p[0]} y={p[1]} color={f >= at(scene, 6, 0.05) ? BLU : GRN} moving={hov25.moving || drop25.moving} o={a} />;
          })}
      </Stage>
      {/* right panel */}
      <Say x={PX} y={190} w={560} start={0} size={50} weight={900} color={GRN}>kids placed: {placed}</Say>
      <Say x={PX} y={262} w={560} start={0} size={50} weight={900} color={most >= 2 ? AMB : VIO}>most in one month: {most}</Say>
      <Tag x={PX} y={340} start={A[0] + 40} out={tR} color={AMB} size={40} outline>worst case: spread out</Tag>
      <Eq x={PX} y={430} start={at(scene, 3, 0.55)} out={tR} size={62} tex={`12+${cl(BLU, '1')}=13`} />
      <Tag x={PX} y={340} start={tR + 10} color={AMB} size={40} outline>aim for three</Tag>
      <Eq x={PX} y={430} start={at(scene, 5, 0.28)} out={at(scene, 7, 0)} size={62} tex="12\times 2=24" />
      <Eq x={PX} y={510} start={at(scene, 6, 0.8)} out={at(scene, 7, 0)} size={62} tex={`12\\times 2+${cl(BLU, '1')}=25`} />
      <Eq x={PX} y={430} start={at(scene, 7, 0.2)} size={50} tex={`\\text{no hole has }${tM('m')}`} />
      <Eq x={PX} y={500} start={at(scene, 7, 0.55)} size={50} tex={`\\Rightarrow\\ \\text{each hole}\\le ${tM('m')}-1`} />
      <Eq x={PX} y={610} start={at(scene, 8, 0.1)} size={50} tex={`${tK('k')}\\ \\text{holes}\\times(${tM('m')}-1)`} />
      <Eq x={PX} y={680} start={at(scene, 8, 0.3)} size={50} tex="=\ \text{biggest safe crowd}" />
      <Eq x={PX} y={750} start={at(scene, 8, 0.62)} size={50} tex={`${cl(BLU, '+\\,1')}\\Rightarrow ${tM('m')}\\ \\text{in some hole}`} />
      <Chime at={at(scene, 3, 0.92)} v={0.18} />
      <Chime at={at(scene, 6, 0.92)} v={0.18} />
    </>
  );
};

// =====================================================================================
export const ProofB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 250, width: 680, height: 330, background: C.card, borderRadius: 34, boxShadow: '0 10px 34px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 76, fontWeight: 900, lineHeight: 1.15, padding: 30, ...fadeUp(f, 4, 14) }}>
        <div>The worst case,<br /><span style={{ color: BLU }}>plus one.</span></div>
      </div>
      <div style={{ position: 'absolute', left: 820, top: 250, width: 1000, height: 330, background: C.card, borderRadius: 34, boxShadow: '0 10px 34px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 18, 14) }}>
        <Tex tex={FORMULA_TEX} size={84} />
      </div>
      <Chime at={at(scene, 0, 0.9)} />
    </>
  );
};

void [win, flyDur, Lbl];
