import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Arc, BASE, Belt, CHIME, Chev, Chip, Dot, Eq, G0, L, Lbl, ML, Pin, Poly, Pulleys, PTP, PUR, GRN, ORG, BLUE, GREY, Seg, Square, Wedge, pt, pulse, win } from './parts';

const { T1, T2, T1b, T2b, O1, O2 } = G0;
const P0: [number, number] = [-6, 0];
const GREYW = 'rgba(120,130,150,0.35)';

// ================================================================== sol1-big
export const Sol1Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const w1 = L(scene, 1, 0.1), w2 = L(scene, 2, 0.1);
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Wedge v={v} c={O2} r={9} a0={120} a1={240} fill={GREYW} op={ease(f, w1, 14) * (1 - 0.5 * ease(f, w2, 14))} />
        <Belt v={v} top={{ op: 0.3 }} bot={{ op: 0.3 }} small={{ op: 0.3 }} />
        <Arc v={v} c={O2} r={9} a0={120} a1={-120} color={GRN} w={24} p={ease(f, w2, 50)} op={0.9} />
        <Seg v={v} a={O2} b={T2} color={C.ink} w={6} p={ease(f, L(scene, 0, 0.1), 14)} />
        <Seg v={v} a={O2} b={T2b} color={C.ink} w={6} p={ease(f, L(scene, 0, 0.3), 14)} />
        <Arc v={v} c={O2} r={2.4} a0={120} a1={180} color={BLUE} w={8} p={ease(f, L(scene, 0, 0.45), 14)} />
        <Arc v={v} c={O2} r={2.4} a0={180} a1={240} color={BLUE} w={8} p={ease(f, L(scene, 0, 0.7), 14)} />
        <ML v={v} x={7.9} y={1.7} color={BLUE} op={win(f, L(scene, 0, 0.55))}>60°</ML>
        <ML v={v} x={7.9} y={-1.7} color={BLUE} op={win(f, L(scene, 0, 0.8))}>60°</ML>
        <ML v={v} x={5.0} y={0} color="#4b5563" op={win(f, w1 + 6)}>no belt</ML>
      </Stage>
      <Eq x={1000} y={130} tex={'360^\\circ-120^\\circ'} start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} />
      <Eq x={1000} y={130} tex={'360^\\circ-120^\\circ=240^\\circ'} start={L(scene, 2, 0.1)} />
      <Eq x={1000} y={225} tex={'\\tfrac{240}{360}=\\tfrac23'} size={68} start={L(scene, 2, 0.55)} />
      <Eq x={1000} y={345} tex={'\\text{circle: }2\\cdot\\pi\\cdot9=18\\pi'} size={48} start={L(scene, 3, 0.1)} />
      <Eq x={1000} y={430} tex={'\\tfrac23\\times18\\pi=12\\pi'} size={68} start={L(scene, 3, 0.45)} />
      <Pin i={0} label="Straight:" tex={'12\\sqrt3'} color={PUR} start={0} />
      <Pin i={1} label="Big:" tex={'12\\pi'} color={GRN} start={L(scene, 3, 0.85)} />
    </>
  );
};

// ================================================================== sol1-small
export const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const s2 = L(scene, 1, 0.15);
  const hot = pulse(f, L(scene, 3, 0.3), 30);
  const gone = L(scene, 3, 0.0);
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Seg v={v} a={O1} b={[-3.5, 0]} color={C.ink} w={4} dash="14 10" p={ease(f, L(scene, 0, 0.05), 20)} op={0.7} />
        <Belt v={v} top={{ op: 0.3 }} bot={{ op: 0.3 }} big={{ op: 0.3 }} />
        <Arc v={v} c={O1} r={3} a0={240} a1={120} color={ORG} w={16} p={ease(f, s2 + 10, 40)} op={0.9} />
        <Seg v={v} a={O1} b={T1} color={C.ink} w={6} op={0.9} />
        <Seg v={v} a={O2} b={T2} color={C.ink} w={6} op={0.9} />
        <Chev v={v} at={[-0.8, 1.4]} ang={120} color={BLUE} op={ease(f, L(scene, 0, 0.2), 8) * (1 - ease(f, s2, 8))} />
        <Chev v={v} at={[9.8, 4.2]} ang={120} color={BLUE} op={ease(f, L(scene, 0, 0.3), 8)} />
        <Arc v={v} c={O2} r={2.4} a0={120} a1={180} color={BLUE} w={8} p={ease(f, L(scene, 0, 0.5), 14)} />
        <Arc v={v} c={O1} r={1.2} a0={120} a1={180} color={BLUE} w={8} p={ease(f, L(scene, 0, 0.7), 14)} />
        <Arc v={v} c={O1} r={1.2} a0={180} a1={240} color={BLUE} w={8} p={ease(f, s2, 14)} />
        <ML v={v} x={7.9} y={1.5} color={BLUE} op={win(f, L(scene, 0, 0.55))}>60°</ML>
        <ML v={v} x={-1.95} y={1.0} size={48} color={BLUE} op={win(f, L(scene, 0, 0.75))}>60°</ML>
        <Seg v={v} a={O1} b={T1b} color={C.ink} w={6} op={win(f, s2 + 4) * 0.9} />
        <ML v={v} x={-1.95} y={-1.0} size={48} color={BLUE} op={win(f, s2 + 4)}>60°</ML>
      </Stage>
      <Eq x={1000} y={130} tex={'60^\\circ+60^\\circ=120^\\circ'} start={s2 + 6} />
      <Eq x={1000} y={215} tex={'\\tfrac{120}{360}=\\tfrac13'} size={68} start={L(scene, 2, 0.05)} end={gone} />
      <Eq x={1000} y={320} tex={'\\text{circle: }2\\cdot\\pi\\cdot3=6\\pi'} size={48} start={L(scene, 2, 0.35)} end={gone} />
      <Eq x={1000} y={405} tex={'\\tfrac13\\times6\\pi=2\\pi'} size={68} start={L(scene, 2, 0.65)} end={gone} />
      <Pin i={0} label="Straight:" tex={'12\\sqrt3'} color={PUR} start={0} hot={hot} />
      <Pin i={1} label="Big:" tex={'12\\pi'} color={GRN} start={0} hot={hot} />
      <Pin i={2} label="Small:" tex={'2\\pi'} color={ORG} start={L(scene, 2, 0.9)} hot={hot} />
      <Eq x={1000} y={260} tex={'12\\sqrt3+12\\pi+2\\pi'} size={64} start={L(scene, 3, 0.3)} />
      <Eq x={1000} y={360} tex={'=12\\sqrt3+14\\pi'} size={68} color={C.green} start={L(scene, 4, 0.3)} />
      <Answer x={1730} y={400} value="E" start={L(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ================================================================== sol2-point
export const Sol2Point: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = PTP;
  const tri = ease(f, L(scene, 1, 0.2), 14);
  const [bx0] = pt(v, -6, 0), [bx1] = pt(v, 0, 0), [bx2] = pt(v, 12, 0);
  const bw = (bx1 - bx0);
  const parts = [L(scene, 3, 0.12), L(scene, 3, 0.4), L(scene, 3, 0.65)];
  const six = ease(f, L(scene, 4, 0.2), 10);
  const cols = ['rgba(240,138,28,0.35)', 'rgba(12,194,129,0.30)', 'rgba(12,194,129,0.18)'];
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Seg v={v} a={P0} b={O1} color={C.ink} w={4} dash="14 10" op={0.55} />
        <Poly v={v} pts={[P0, T1, O1]} fill="rgba(240,138,28,0.22)" op={tri} />
        <Poly v={v} pts={[P0, T2, O2]} fill="rgba(12,194,129,0.14)" op={tri} />
        <Belt v={v} w={12} top={{ op: 0.45 }} bot={{ op: 0.45 }} big={{ op: 0.3 }} small={{ op: 0.3 }} />
        <Seg v={v} a={T1} b={P0} color={PUR} w={9} dash="16 10" p={ease(f, L(scene, 0, 0.4), 30)} />
        <Seg v={v} a={T1b} b={P0} color={PUR} w={9} dash="16 10" p={ease(f, L(scene, 0, 0.5), 30)} />
        <Dot v={v} at={P0} r={11} op={ease(f, L(scene, 0, 0.7), 8)} />
        <ML v={v} x={-6.2} y={-1.3} op={win(f, L(scene, 0, 0.7))} size={56}>P</ML>
        <Seg v={v} a={O1} b={T1} color={C.ink} w={5} p={ease(f, L(scene, 1, 0.1), 14)} />
        <Seg v={v} a={O2} b={T2} color={C.ink} w={5} p={ease(f, L(scene, 1, 0.1), 14)} />
        <Square v={v} at={T1} u={[-0.866, -0.5]} w={[0.5, -0.866]} size={14} op={tri} />
        <Square v={v} at={T2} u={[-0.866, -0.5]} w={[0.5, -0.866]} size={14} op={tri} />
        <Arc v={v} c={P0} r={2.0} a0={0} a1={30} color={BLUE} w={7} p={tri} />
        <ML v={v} x={-3.6} y={3.5} color={BLUE} size={48} op={win(f, L(scene, 1, 0.45))}>same angle</ML>
        <ML v={v} x={-1.3} y={0.7} color={PUR} op={win(f, L(scene, 1, 0.3))}>3</ML>
        <ML v={v} x={10.9} y={3.4} color={GRN} op={win(f, L(scene, 1, 0.3))}>9</ML>
        {/* number bar from P to the big centre, 3 equal parts */}
        {parts.map((t, i) => {
          const o = ease(f, t, 10);
          return (
            <g key={i} opacity={o}>
              <rect x={bx0 + i * bw} y={776} width={bw} height={50} rx={8} fill={cols[i]} stroke="#fff" strokeWidth={4} />
              <text x={bx0 + (i + 0.5) * bw} y={802} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{six > 0.5 ? '6' : i + 1}</text>
            </g>
          );
        })}
        <foreignObject x={bx2 + 16} y={766} width={300} height={70} opacity={six}><div style={{ fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>= 18</div></foreignObject>
      </Stage>
      <Lbl x={1000} y={130} size={56} color={BLUE} start={L(scene, 1, 0.45)}>same shape</Lbl>
      <Eq x={1000} y={215} tex={'9\\div3=3'} start={L(scene, 2, 0.45)} />
      <Chip x={1380} y={218} size={56} color={PUR} solid start={L(scene, 2, 0.6)}>×3</Chip>
      <Eq x={1000} y={330} tex={'2\\text{ parts}=12'} start={L(scene, 3, 0.55)} />
      <Eq x={1000} y={430} tex={'1\\text{ part}=6'} start={L(scene, 4, 0.25)} />
      <Eq x={1000} y={520} tex={'6+12=18'} start={L(scene, 4, 0.65)} />
    </>
  );
};

// ================================================================== sol2-finish
export const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = PTP;
  const gone = L(scene, 3, 0.0);
  const a1 = L(scene, 1, 0.2), a2 = L(scene, 2, 0.15);
  return (
    <>
      <Stage>
        <Pulleys v={v} />
        <Poly v={v} pts={[P0, T1, O1]} fill="rgba(240,138,28,0.18)" />
        <Poly v={v} pts={[P0, T2, O2]} fill="rgba(12,194,129,0.12)" />
        <Wedge v={v} c={O2} r={9} a0={120} a1={240} fill={GREYW} op={ease(f, a2, 14)} />
        <Belt v={v} w={12} top={{ op: 0.5 }} bot={{ op: 0.5 }} big={{ op: 0.3 }} small={{ op: 0.3 }} />
        <Seg v={v} a={T1} b={P0} color={PUR} w={9} dash="16 10" op={0.8} />
        <Seg v={v} a={T1b} b={P0} color={PUR} w={9} dash="16 10" op={0.8} />
        <Seg v={v} a={P0} b={O2} color={C.ink} w={4} dash="14 10" op={0.55} />
        <Seg v={v} a={O1} b={T1} color={C.ink} w={5} />
        <Seg v={v} a={O2} b={T2} color={C.ink} w={5} />
        <Dot v={v} at={P0} r={11} />
        <ML v={v} x={-6.2} y={-1.3} size={56}>P</ML>
        <Arc v={v} c={O1} r={3} a0={240} a1={120} color={ORG} w={24} p={ease(f, a1 + 6, 36)} op={0.9} />
        <Arc v={v} c={O2} r={9} a0={120} a1={-120} color={GRN} w={24} p={ease(f, a2 + 20, 50)} op={0.9} />
        <Arc v={v} c={O1} r={1.7} a0={120} a1={180} color={BLUE} w={7} p={ease(f, L(scene, 0, 0.5), 12)} />
        <Arc v={v} c={O2} r={2.6} a0={120} a1={180} color={BLUE} w={7} p={ease(f, L(scene, 0, 0.7), 12)} />
        <Arc v={v} c={O1} r={1.7} a0={180} a1={240} color={BLUE} w={7} p={ease(f, a1, 12)} />
        <ML v={v} x={-2.3} y={1.2} color={BLUE} op={win(f, L(scene, 0, 0.55))}>60°</ML>
        <ML v={v} x={8.9} y={1.9} color={BLUE} op={win(f, L(scene, 0, 0.75))}>60°</ML>
        <ML v={v} x={-2.3} y={-1.3} color={BLUE} op={win(f, a1 + 4)}>60°</ML>
        <ML v={v} x={5.2} y={-0.3} color="#4b5563" op={win(f, a2 + 4)}>no belt</ML>
        <Seg v={v} a={[-6.8, 1.39]} b={[6.7, 9.18]} color={GRN} w={5} op={win(f, L(scene, 3, 0.45))} />
        <ML v={v} x={-0.7} y={4.9} color={GRN} tex="9\sqrt3" op={win(f, L(scene, 3, 0.45))} />
        <ML v={v} x={-4.9} y={2.9} color={ORG} tex="3\sqrt3" op={win(f, L(scene, 3, 0.7))} />
        <ML v={v} x={4.2} y={4.0} color={PUR} tex="6\sqrt3" op={win(f, L(scene, 4, 0.2))} />
      </Stage>
      <Eq x={1000} y={115} tex={'3=\\tfrac12\\cdot6'} size={60} start={L(scene, 0, 0.1)} end={gone} />
      <Eq x={1000} y={225} tex={'9=\\tfrac12\\cdot18'} size={60} start={L(scene, 0, 0.45)} end={gone} />
      <Eq x={1000} y={340} tex={'60^\\circ+60^\\circ=120^\\circ'} start={a1 + 6} />
      <Eq x={1000} y={420} tex={'360^\\circ-120^\\circ=240^\\circ'} start={a2 + 10} />
      <Eq x={1000} y={130} tex={'\\sqrt{18^2-9^2}=\\sqrt{243}=9\\sqrt3'} size={52} start={L(scene, 3, 0.3)} />
      <Eq x={1000} y={215} tex={'\\sqrt{6^2-3^2}=\\sqrt{27}=3\\sqrt3'} size={52} start={L(scene, 3, 0.65)} />
      <Eq x={1000} y={520} tex={'9\\sqrt3-3\\sqrt3=6\\sqrt3'} size={52} start={L(scene, 4, 0.15)} />
      <Eq x={1000} y={600} tex={'12\\sqrt3+12\\pi+2\\pi=12\\sqrt3+14\\pi'} size={50} start={L(scene, 4, 0.6)} />
      <Lbl x={1000} y={700} size={52} color={C.green} start={L(scene, 4, 0.8)} end={L(scene, 5, 0)}>✓ everything matches</Lbl>
      <Chip x={1000} y={700} size={52} color={PUR} solid start={L(scene, 5, 0.45)}>radii 1 : 3</Chip>
    </>
  );
};
