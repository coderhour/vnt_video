import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { Chs, ChipAt } from './choices';
import { At, CASE, CaseCard, DTile, SplitLines, Tex } from './kit';
import { Chime, Cross, Eq, F, Mk, Say, TICK, Tag, VIO, win } from './parts';

const GRN = CASE[0];
const PUR = CASE[1];
const RED = C.red;

// ================================================================= EXAMPLE 1

const rad = (d: number) => (d * Math.PI) / 180;

const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o: number }> = ({ v, p, q, r, color, o }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  const a2 = Math.atan2(q[1] - v[1], q[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const sw = d > 0 ? 1 : 0;
  return <path d={`M ${v[0] + r * Math.cos(a1)} ${v[1] + r * Math.sin(a1)} A ${r} ${r} 0 0 ${sw} ${v[0] + r * Math.cos(a2)} ${v[1] + r * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o} />;
};
const bis = (v: Pt, p: Pt, q: Pt, dist: number): Pt => {
  const n = (a: Pt) => {
    const l = Math.hypot(a[0] - v[0], a[1] - v[1]);
    return [(a[0] - v[0]) / l, (a[1] - v[1]) / l];
  };
  const a = n(p);
  const b = n(q);
  const s = [a[0] + b[0], a[1] + b[1]];
  const l = Math.hypot(s[0], s[1]);
  return [v[0] + (s[0] / l) * dist, v[1] + (s[1] / l) * dist];
};
const Lab: React.FC<{ p: Pt; t: string; o: number; color?: string; size?: number }> = ({ p, t, o, color = C.ink, size = 50 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} textAnchor="middle" dominantBaseline="central" stroke="#fff" strokeWidth={8} paintOrder="stroke">{t}</text>
  );

/** Isosceles triangle drawn to its real angles: apex angle `apex`, base angles (180-apex)/2. */
const TriFig: React.FC<{ cx: number; apexY: number; baseY: number; apex: number; color: string; poly: number; apexT: number; baseT: [number, number]; labels: [string, string] }> = ({ cx, apexY, baseY, apex, color, poly, apexT, baseT, labels }) => {
  const f = useCurrentFrame();
  const h = baseY - apexY;
  const half = h * Math.tan(rad(apex / 2));
  const A: Pt = [cx, apexY];
  const B: Pt = [cx - half, baseY];
  const D: Pt = [cx + half, baseY];
  const eq = (p: Pt, q: Pt) => {
    const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const l = Math.hypot(dx, dy);
    const nx = (-dy / l) * 16;
    const ny = (dx / l) * 16;
    return <line x1={m[0] - nx} y1={m[1] - ny} x2={m[0] + nx} y2={m[1] + ny} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={poly} />;
  };
  const ao = ease(f, apexT, 8);
  const b0 = ease(f, baseT[0], 8);
  const b1 = ease(f, baseT[1], 8);
  return (
    <g>
      <Poly pts={[A, B, D]} progress={poly} color={color} width={8} fill={color} fillOpacity={0.1} />
      {eq(A, B)}
      {eq(A, D)}
      <Arc v={A} p={B} q={D} r={62} color={color} o={ao} />
      <Lab p={bis(A, B, D, 135)} t={labels[0]} o={ao} />
      <Arc v={B} p={A} q={D} r={52} color={color} o={b0} />
      <Lab p={[B[0] - 62, baseY - 8]} t={labels[1]} o={b0} />
      <Arc v={D} p={B} q={A} r={52} color={color} o={b1} />
      <Lab p={[D[0] + 62, baseY - 8]} t={labels[1]} o={b1} />
    </g>
  );
};

const LargeChip: React.FC<{ x: number; y: number; v: string; start: number; color: string }> = ({ x, y, v, start, color }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, background: color, color: '#fff', borderRadius: 24, padding: '4px 26px 8px', textAlign: 'center', boxShadow: '0 10px 24px rgba(30,40,80,0.18)' }}>
      <div style={{ fontSize: 36, fontWeight: 800 }}>largest</div>
      <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1 }}>{v}</div>
    </div>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const qOut = 1 - ease(f, L(8, 0), 10);
  const LY = 290;
  const lane = (n: number) => ({ x: n === 0 ? 100 : 980, y: LY, w: 840, h: 520 });
  const t4 = L(3, 0.6);
  const pp = pop(f, L(3, 0.45)) * (1 - ease(f, t4 + 14, 8));
  const eqO = ease(f, L(8, 0.1), 10);
  return (
    <>
      {qOut > 0 && (
        <div style={{ position: 'absolute', left: 100, top: 110, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 40px', fontSize: 46, fontWeight: 700, lineHeight: 1.3, opacity: qOut, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
          <span style={{ opacity: ease(f, L(0, 0.25), 12) }}>An isosceles triangle has a 50° angle. </span>
          <span style={{ opacity: ease(f, L(1, 0.05), 12) }}>
            What is the sum of <Mark on={L(2, 0.35)}>all the different possible sizes</Mark> of its largest angle?
          </span>
        </div>
      )}
      {/* line 8: the sum takes the question's place */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 125, textAlign: 'center', opacity: eqO, transform: `translateY(${(1 - eqO) * 18}px)` }}>
        <Tex tex="65^\circ+80^\circ=145^\circ" size={96} color={C.green} />
      </div>
      {/* the split: one 50-degree angle, two places it can sit */}
      <div style={{ position: 'absolute', left: 960, top: 560, transform: `translate(-50%,-50%) scale(${pp})`, background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 72, fontWeight: 900, zIndex: 3 }}>50°</div>
      {[0, 1].map((n) => {
        const l = lane(n);
        return (
          <CaseCard key={n} x={l.x} y={l.y} w={l.w} h={l.h} color={CASE[n]} label={n === 0 ? '50° on top' : '50° at the base'} start={t4 + 4} fromPt={[960, 560]}>
            {n === 0 && <At x={20} y={430} w={800} center o={F(f, L(4, 0.55), 8) * (1 - ease(f, L(5, 0.05), 6))}><Tex tex="180-50=130" size={60} /></At>}
            {n === 0 && <At x={20} y={430} w={800} center o={F(f, L(5, 0.08), 8)}><Tex tex="130\div 2=65" size={60} /></At>}
            {n === 1 && <At x={20} y={430} w={800} center o={F(f, L(7, 0.25), 8)}><Tex tex="180-100=80" size={60} /></At>}
          </CaseCard>
        );
      })}
      <Stage>
        <TriFig cx={520} apexY={410} baseY={680} apex={50} color={GRN} poly={ease(f, L(4, 0.1), 26)} apexT={L(4, 0.25)} baseT={[L(5, 0.2), L(5, 0.2)]} labels={['50°', '65°']} />
        <TriFig cx={1360} apexY={410} baseY={680} apex={80} color={PUR} poly={ease(f, L(6, 0.1), 26)} apexT={L(7, 0.6)} baseT={[L(6, 0.3), L(6, 0.7)]} labels={['80°', '50°']} />
      </Stage>
      <LargeChip x={700} y={450} v="65°" start={L(5, 0.62)} color={GRN} />
      <LargeChip x={1640} y={450} v="80°" start={L(7, 0.8)} color={PUR} />
      <Chime at={L(8, 0.93)} />
      <Confetti x={1400} y={200} start={L(8, 0.9)} seed={5} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const CH2 = ['216', '243', '270', '324', '378'];
const Q2 = 'How many four-digit numbers use two different digits, each exactly twice?';

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const D = ['3', '5', '5', '3'];
  return (
    <>
      {D.map((d, i) => (
        <DTile key={i} x={170 + i * 140} y={140} d={d} size={120} fill={d === '3' ? GRN : PUR} ink="#fff" ring={d === '3' ? '#089a66' : '#5b43dd'} o={ease(f, L(0, 0.35 + 0.1 * i), 10)} scale={0.8 + 0.2 * ease(f, L(0, 0.35 + 0.1 * i), 10)} />
      ))}
      <Say x={760} y={168} w={1200} start={L(0, 0.7)} size={48} weight={800}>
        <span style={{ color: GRN }}>3</span> and <span style={{ color: PUR }}>5</span>: two different digits, each used twice
      </Say>
      <div style={{ position: 'absolute', left: 160, top: 330, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 44px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, L(1, 0.1), 12) }}>{Q2}</div>
      <Chs x={160} y={540} size={72} gap={22} items={CH2.map((c, i) => ({ label: c, start: L(1, 0.55 + 0.08 * i) }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '24px 40px', fontSize: 46, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q2}</div>
    <Chs x={100} y={430} size={56} gap={16} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
const SLOT_X0 = 655;
const SLOT_Y = 290;
const PATTERNS = ['AABB', 'ABAB', 'ABBA', 'BAAB', 'BABA', 'BBAA'];

const Lock: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) =>
  o <= 0 ? null : (
    <svg width={44} height={52} viewBox="0 0 44 52" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <path d="M11 24 V16 a11 11 0 0 1 22 0 V24" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <rect x={4} y={22} width={36} height={26} rx={6} fill={C.amber} stroke="#b9770a" strokeWidth={3} />
    </svg>
  );

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // line 0: a 0 tile tries slot 1 and bounces
  const tTry = L(0, 0.35);
  const slotsO = F(f, L(0, 0.05), 10) * (1 - ease(f, L(1, 0.0), 10));
  const toSlot = ease(f, tTry, 14) * (1 - ease(f, tTry + 18, 14));
  const zx = 1330 + (SLOT_X0 + 5 - 1330) * toSlot;
  const hit = ease(f, tTry + 12, 4) * (1 - ease(f, tTry + 40, 14));
  const lane = (n: number) => ({ x: n === 0 ? 80 : 980, y: 270, w: 860, h: 470 });
  const tSplit = L(1, 0.5);
  // right lane: second x hops through slots 2, 3, 4
  const hopT = [L(6, 0.4), L(6, 0.6), L(6, 0.8)];
  const hopIdx = f >= hopT[2] ? 3 : f >= hopT[1] ? 2 : f >= hopT[0] ? 1 : -1;
  const sX = (k: number) => 40 + 120 * k;
  const chs = CH2.map((c, i) => ({ label: c, start: 0, right: i === 1 ? L(7, 0.82) : undefined }));
  const pairO = F(f, L(3, 0.15), 8) * (1 - ease(f, L(4, 0.0), 8));
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 112, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 28px', fontSize: 38, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q2}</div>
      <Chs x={1040} y={125} size={40} gap={10} items={chs} />
      {/* line 0: a zero can't go first */}
      <div style={{ opacity: slotsO }}>
        {range(4).map((i) => (
          <div key={i} style={{ position: 'absolute', left: SLOT_X0 + i * 160 - 35, top: SLOT_Y - 20, width: 130, height: 150, boxSizing: 'border-box', border: `6px dashed ${i === 0 && hit > 0 ? RED : '#c4c9d6'}`, borderRadius: 20, background: i === 0 && hit > 0 ? 'rgba(239,67,67,0.12)' : 'rgba(255,255,255,0.7)' }} />
        ))}
        <DTile x={zx - 55} y={SLOT_Y - 2} d="0" size={110} fill={C.card} ring={RED} ink={RED} o={ease(f, L(0, 0.2), 8)} />
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Cross at={[SLOT_X0 + 30, SLOT_Y + 55]} size={70} o={hit} />
        </svg>
        <Say x={960} y={500} w={1400} align="center" start={L(0, 0.45)} size={64} color={RED} weight={900}>a 0 can&apos;t go first</Say>
      </div>
      {/* lanes */}
      <CaseCard x={lane(0).x} y={lane(0).y} w={lane(0).w} h={lane(0).h} color={GRN} label="no zero" count="216" start={tSplit} countStart={L(4, 0.93)} fromPt={[960, 270]}>
        <At x={470} y={84} o={F(f, L(2, 0.05), 8)}><span style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>2 digits from 1 to 9</span></At>
        <At x={36} y={84} o={F(f, L(2, 0.3), 8)}><Tex tex="\dfrac{9\times 8}{2}=36" size={56} /></At>
        <At x={470} y={134} o={F(f, L(2, 0.8), 8)}><span style={{ fontSize: 44, fontWeight: 800, color: GRN }}>36 pairs</span></At>
        {/* line 3: why divide by two */}
        <div style={{ opacity: pairO }}>
          <DTile x={36} y={232} d="3" size={66} fill={GRN} ink="#fff" ring="#089a66" />
          <DTile x={110} y={232} d="5" size={66} fill={PUR} ink="#fff" ring="#5b43dd" />
          <At x={196} y={236}><span style={{ fontSize: 54, fontWeight: 900 }}>=</span></At>
          <DTile x={252} y={232} d="5" size={66} fill={PUR} ink="#fff" ring="#5b43dd" />
          <DTile x={326} y={232} d="3" size={66} fill={GRN} ink="#fff" ring="#089a66" />
          <At x={420} y={244}><span style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>the same pair</span></At>
        </div>
        {PATTERNS.map((p, i) => {
          const o = F(f, L(4, 0.08 + 0.07 * i), 8);
          return (
            <At key={i} x={36 + (i % 3) * 170} y={232 + Math.floor(i / 3) * 62} o={o}>
              <div style={{ background: '#fff', border: `4px solid ${GRN}`, borderRadius: 14, padding: '0 14px', fontSize: 42, fontWeight: 900, letterSpacing: 4 }}>
                {p.split('').map((ch, k) => (
                  <span key={k} style={{ color: ch === 'A' ? GRN : PUR }}>{ch}</span>
                ))}
              </div>
            </At>
          );
        })}
        <At x={560} y={232} o={F(f, L(4, 0.08), 8)}>
          <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, lineHeight: 1.3 }}>
            <span style={{ color: GRN, fontWeight: 900 }}>A</span> = smaller digit<br />
            <span style={{ color: PUR, fontWeight: 900 }}>B</span> = larger digit<br />
            <span style={{ fontWeight: 900, color: C.ink }}>6 ways</span>
          </div>
        </At>
        <At x={36} y={372} o={F(f, L(4, 0.55), 8)}><Tex tex="36\times 6=216" size={60} /></At>
      </CaseCard>
      <CaseCard x={lane(1).x} y={lane(1).y} w={lane(1).w} h={lane(1).h} color={PUR} label="uses a zero" count="27" start={tSplit + 4} countStart={L(6, 0.93)} fromPt={[960, 270]}>
        <At x={36} y={72} o={F(f, L(5, 0.05), 8)}><span style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>a zero and one other digit</span></At>
        <div style={{ opacity: F(f, L(5, 0.1), 8) }}>
          <DTile x={36} y={116} d="0" size={90} ring={C.line} />
          <DTile x={150} y={116} d="x" size={90} fill={PUR} ink="#fff" ring="#5b43dd" />
        </div>
        <At x={270} y={132} o={F(f, L(5, 0.5), 8)}><span style={{ fontSize: 48, fontWeight: 900, color: PUR }}>x: 9 choices</span></At>
        {range(4).map((k) => {
          const o = F(f, L(6, 0.0), 8);
          const second = hopIdx >= 1 && k === hopIdx;
          const zero = hopIdx >= 1 && k >= 1 && !second;
          return (
            <div key={k} style={{ opacity: o }}>
              <div style={{ position: 'absolute', left: sX(k), top: 245, width: 104, height: 112, boxSizing: 'border-box', border: `5px dashed ${k === 0 ? PUR : '#c4c9d6'}`, borderRadius: 18 }} />
              {k === 0 && <DTile x={sX(0) + 4} y={249} d="x" size={96} fill={PUR} ink="#fff" ring="#5b43dd" o={F(f, L(6, 0.05), 8)} />}
              {second && <DTile x={sX(k) + 4} y={249} d="x" size={96} fill={PUR} ink="#fff" ring={C.amber} />}
              {zero && <DTile x={sX(k) + 4} y={249} d="0" size={96} ring={C.line} />}
            </div>
          );
        })}
        <Lock x={sX(0) + 62} y={228} o={F(f, L(6, 0.12), 8)} />
        <At x={520} y={262} o={F(f, L(6, 0.3), 8)}><span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>forced first</span></At>
        <At x={520} y={316} o={F(f, hopT[0], 8)}><span style={{ fontSize: 48, fontWeight: 900, color: C.amber }}>{`${Math.max(0, hopIdx)} of 3 ways`}</span></At>
        <At x={36} y={392} o={F(f, L(6, 0.85), 8)}><Tex tex="9\times 3=27" size={64} /></At>
      </CaseCard>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 752, textAlign: 'center', opacity: ease(f, L(7, 0.3), 10), transform: `translateY(${(1 - ease(f, L(7, 0.3), 10)) * 18}px)` }}>
        <Tex tex="216+27=243" size={76} color={C.green} />
      </div>
      <Chime at={L(7, 0.85)} />
      <Confetti x={1500} y={170} start={L(7, 0.82)} seed={9} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = [200, 580, 960, 1340, 1720];
  const chs = CH2.map((c, i) => ({
    label: c,
    start: 0,
    right: i === 1 ? -50 : undefined,
    red: i === 0 ? L(0, 0.3) : i === 2 ? L(1, 0.1) : undefined,
    dim: i >= 3 ? L(2, 0.5) : undefined,
  }));
  return (
    <>
      {chs.map((c, i) => (
        <ChipAt key={i} cx={CX[i]} y={170} i={i} c={c} size={88} />
      ))}
      <Say x={CX[0]} y={330} w={340} align="center" start={L(0, 0.4)} size={46} color={RED} weight={800}>forgot the 0 case</Say>
      <div style={{ position: 'absolute', left: CX[2] - 280, top: 325, width: 560, whiteSpace: 'nowrap', textAlign: 'center', opacity: ease(f, L(1, 0.35), 10) }}>
        <Tex tex="216+9\times 6=270" size={52} color={RED} />
        <div style={{ fontSize: 44, fontWeight: 800, color: RED, marginTop: 6 }}>a 0 goes first</div>
      </div>
      <Say x={(CX[3] + CX[4]) / 2} y={330} w={720} align="center" start={L(2, 0.55)} size={46} color={C.muted} weight={800}>more than 270: too many</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, textAlign: 'center', fontSize: 56, fontWeight: 800, color: C.muted, opacity: ease(f, L(2, 0.0), 10) }}>
        270 = every arrangement, even with a 0 in front
      </div>
    </>
  );
};

void [Eq, Mk, Tag, SplitLines, win, CH2];
