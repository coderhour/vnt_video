import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';
import { A, AMB, AMc, Bq, BLU, Brace, CardBg, Chime, Eq, F, GMc, GRN, Lbl, Mk, OK, OKc, Parts, Say, Stage, Tag, Tk, VIO, cl } from './kit';
import { NEUTRAL, Pinwheel, S as SQ, TINT, mapper } from './pin';

// =============================================================================================
// Figure H: the two pens
// =============================================================================================
const PA = { x: 260, y: 300, w: 420, h: 280, cols: 6, rows: 4 };
const PB = { x: 1130, y: 230, w: 350, h: 350, cols: 5, rows: 5 };

const PenFence: React.FC<{ p: typeof PA; glow: number; fillN: number; fillColor: string; q: number }> = ({ p, glow, fillN, fillColor, q }) => {
  const posts: [number, number][] = [];
  for (let i = 0; i <= p.cols; i++) {
    posts.push([p.x + i * 70, p.y], [p.x + i * 70, p.y + p.h]);
  }
  for (let j = 1; j < p.rows; j++) posts.push([p.x, p.y + j * 70], [p.x + p.w, p.y + j * 70]);
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const q2 = q;
  return (
    <g>
      <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={C.card} />
      {range(p.rows * p.cols).map((i) => {
        const o = Math.max(0, Math.min(1, fillN - i));
        if (o <= 0) return null;
        const c = i % p.cols;
        const r = Math.floor(i / p.cols);
        return <rect key={i} x={p.x + c * 70} y={p.y + r * 70} width={70} height={70} fill={fillColor} opacity={0.55 * o} stroke="#fff" strokeWidth={3} />;
      })}
      {glow > 0 && <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke={GRN} strokeWidth={8 + 22 * glow} opacity={0.35 * glow} strokeLinejoin="round" />}
      <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {posts.map(([x, y], i) => (
        <rect key={i} x={x - 8} y={y - 8} width={16} height={16} fill={C.ink} />
      ))}
      {q2 > 0 && (
        <text x={cx} y={cy} fontFamily={NUNITO} fontWeight={900} fontSize={190} fill="#c3c8d4" textAnchor="middle" dominantBaseline="central" opacity={q2}>
          ?
        </text>
      )}
    </g>
  );
};

const Pens: React.FC<{ o?: number; pa?: number; pb?: number; q?: number; pill?: number; cellsA?: number; cellsB?: number; wob?: number }> = ({ o = 1, pa = 0, pb = 0, q = 1, pill = 1, cellsA = 0, cellsB = 0, wob = 0 }) => {
  const f = useCurrentFrame();
  const w = wob ? Math.sin(f / 4) * 6 * wob : 0;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <g style={{ transformOrigin: `${PA.x + PA.w / 2}px ${PA.y + PA.h / 2}px`, transform: `scale(${1 + 0.05 * pa}) rotate(${w}deg)` }}>
            <PenFence p={PA} glow={pa} fillN={cellsA} fillColor="#94a3b8" q={q} />
          </g>
          <g style={{ transformOrigin: `${PB.x + PB.w / 2}px ${PB.y + PB.h / 2}px`, transform: `scale(${1 + 0.05 * pb}) rotate(${-w}deg)` }}>
            <PenFence p={PB} glow={pb} fillN={cellsB} fillColor={GRN} q={q} />
          </g>
          <Lbl p={[PA.x + PA.w / 2, PA.y - 40]} text="6 m" />
          <Lbl p={[PA.x - 70, PA.y + PA.h / 2]} text="4 m" />
          <Lbl p={[PB.x + PB.w / 2, PB.y - 40]} text="5 m" />
          <Lbl p={[PB.x - 70, PB.y + PB.h / 2]} text="5 m" />
        </g>
      </Stage>
      {pill > 0 && (
        <>
          <div style={{ position: 'absolute', left: PA.x + PA.w / 2 - 190, top: 150, width: 380, textAlign: 'center', opacity: pill * o }}>
            <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>20 m of fence</span>
          </div>
          <div style={{ position: 'absolute', left: PB.x + PB.w / 2 - 190, top: 92, width: 380, textAlign: 'center', opacity: pill * o }}>
            <span style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>20 m of fence</span>
          </div>
        </>
      )}
    </>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const pa = ease(f, a(0, 0.34), 8) * (1 - ease(f, a(0, 0.6), 10));
  const pb = ease(f, a(0, 0.64), 8) * (1 - ease(f, a(0, 0.92), 10));
  const wob = ease(f, a(1, 0), 8);
  const tp = fadeUp(f, a(1, 0.02));
  return (
    <>
      <Pens pa={pa} pb={pb} wob={wob} pill={1} />
      <div style={{ position: 'absolute', left: 360, width: 1200, top: 650, textAlign: 'center', fontSize: 92, fontWeight: 900, ...tp }}>Does the shape matter?</div>
    </>
  );
};

export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const chip = (txt: string, x: number, start: number, col: string) => {
    const p = pop(f, start);
    return (
      <div style={{ position: 'absolute', left: x, top: 690 + (1 - Math.min(1, p)) * 160, opacity: Math.min(1, p * 2), background: col, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</div>
    );
  };
  return (
    <>
      <Pens o={0.6} q={1} />
      {chip('largest possible', 330, a(1, 0.42), VIO)}
      {chip('smallest possible', 1010, a(1, 0.62), GRN)}
    </>
  );
};

// =============================================================================================
// Formula card
// =============================================================================================
export const FormulaCard: React.FC<{ cx: number; cy: number; size: number; t: { p1: number; p3: number; ge: number; b1?: number; b3?: number }; labels?: [string, string]; out?: number }> = ({ cx, cy, size, t, labels, out }) => {
  const f = useCurrentFrame();
  const w1 = 3.64 * size;
  const wg = 1.27 * size;
  const w3 = 2.73 * size;
  const total = w1 + wg + w3;
  const x0 = cx - total / 2;
  const box = (w: number): React.CSSProperties => ({ width: w, display: 'flex', justifyContent: 'center', alignItems: 'center' });
  const e1 = ease(f, t.p1, 26);
  const e3 = ease(f, t.p3, 22);
  const g = pop(f, t.ge);
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  const yb = cy + size * 1.4;
  const c1 = x0 + w1 / 2;
  const c3 = x0 + w1 + wg + w3 / 2;
  const half = (w: number) => w * 0.42;
  return (
    <div style={{ opacity: fo }}>
      <div style={{ position: 'absolute', left: x0, top: cy - size * 0.95, height: size * 1.9, display: 'flex', alignItems: 'center' }}>
        <div style={{ ...box(w1), clipPath: `inset(-20% ${(1 - e1) * 100}% -20% 0)`, opacity: e1 > 0 ? 1 : 0 }}>
          <Tex tex={`\\dfrac{${A()} + ${Bq()}}{2}`} size={size} />
        </div>
        <div style={{ ...box(wg), opacity: Math.min(1, g * 2), transform: `translateY(${(1 - Math.min(1, g)) * -70}px)` }}>
          <Tex tex="\ge" size={size} />
        </div>
        <div style={{ ...box(w3), clipPath: `inset(-20% ${(1 - e3) * 100}% -20% 0)`, opacity: e3 > 0 ? 1 : 0 }}>
          <Tex tex={`\\sqrt{${A()}${Bq()}}`} size={size} />
        </div>
      </div>
      <Stage>
        <Brace x0={c1 - half(w1)} x1={c1 + half(w1)} y={yb} color={GRN} down o={ease(f, t.b1 ?? 1e9, 10)} />
        <Brace x0={c3 - half(w3)} x1={c3 + half(w3)} y={yb} color={VIO} down o={ease(f, t.b3 ?? 1e9, 10)} />
      </Stage>
      {labels && (
        <>
          <div style={{ position: 'absolute', left: c1 - 300, width: 600, top: yb + 22, textAlign: 'center', fontSize: size * 0.4, fontWeight: 900, color: GRN, opacity: ease(f, t.b1 ?? 1e9, 10) }}>{labels[0]}</div>
          <div style={{ position: 'absolute', left: c3 - 300, width: 600, top: yb + 22, textAlign: 'center', fontSize: size * 0.4, fontWeight: 900, color: VIO, opacity: ease(f, t.b3 ?? 1e9, 10) }}>{labels[1]}</div>
        </>
      )}
    </div>
  );
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const chip = (txt: string, col: string, x: number) => {
    const p = pop(f, a(0, 0.25));
    const o = Math.min(1, p) * (1 - ease(f, a(1, 0.1), 10));
    return (
      <div style={{ position: 'absolute', left: x - 70, top: 290, width: 140, height: 140, borderRadius: '50%', background: col, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.7 + 0.3 * Math.min(1.1, p)})` }}>{txt}</div>
    );
  };
  return (
    <>
      <CardBg x={400} y={200} w={1120} h={400} start={a(0, 0)} />
      {chip('a', BLU, 880)}
      {chip('b', AMB, 1040)}
      <Parts centre={850} y={640} size={64} parts={[{ tex: `${A()},\\ ${Bq()} \\ge 0`, start: a(0, 0.5) }]} />
      <Tag x={1100} y={652} start={a(0, 0.75)} color={C.muted} size={40}>not negative</Tag>
      <FormulaCard cx={960} cy={340} size={110} t={{ p1: a(1, 0.12), p3: a(2, 0.12), ge: a(3, 0.3), b1: a(1, 0.6), b3: a(2, 0.6) }} labels={['AM: arithmetic mean', 'GM: geometric mean']} />
      <Tag centre={960} y={118} start={a(3, 0.08)} color={C.violet} size={46}>AM-GM inequality</Tag>
      <Parts centre={960} y={740} size={64} parts={[{ tex: `= \\text{ only when } ${A()} = ${Bq()}`, start: a(4, 0.45) }]} />
    </>
  );
};

export const Check: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const L = 520;
  return (
    <>
      <CardBg x={380} y={130} w={1160} h={700} start={0} />
      <Parts x={L} y={170} size={64} parts={[{ tex: `${A('a')} = 4,\\ ${Bq('b')} = 9`, start: a(0, 0.12) }]} />
      <Parts x={L} y={290} size={60} parts={[{ tex: `${AMc(`\\dfrac{4+9}{2}`)}`, start: a(0, 0.24) }, { tex: `= \\dfrac{13}{2}`, start: a(0, 0.36) }, { tex: '= 6.5', start: a(0, 0.5) }]} />
      <Parts x={L} y={470} size={60} parts={[{ tex: `${GMc(`\\sqrt{4 \\cdot 9}`)}`, start: a(0, 0.64) }, { tex: `= \\sqrt{36}`, start: a(0, 0.8) }, { tex: '= 6', start: a(0, 0.92) }]} />
      <Parts x={L} y={620} size={64} parts={[{ tex: `${AMc('6.5')} \\ge ${GMc('6')}`, start: a(0, 0.93) }]} />
      <Mk x={L + 330} y={640} ok start={a(0, 0.97)} />
    </>
  );
};

export const Fence: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const pulseF = ease(f, a(0, 0.0), 8) * (1 - ease(f, a(0, 0.25), 10));
  // fill: B first, row by row (5 cells a step), then A (6 cells a step)
  const step = (t0: number, t1: number, n: number, per: number) => {
    const k = Math.floor(interpolate(f, [a(2, t0), a(2, t1)], [0, n + 1], clamp));
    return Math.min(n, k) * per;
  };
  const cellsB = step(0.04, 0.4, 5, 5);
  const cellsA = step(0.55, 0.9, 4, 6);
  const q = 1 - ease(f, a(2, 0), 6);
  const pillO = 1 - ease(f, a(2, 0), 8);
  const co = ease(f, a(2, 0.1), 8);
  const cb = Math.round(cellsB);
  const ca = Math.round(cellsA);
  return (
    <>
      <Pens pa={0} pb={0} pill={pillO} q={q} cellsA={cellsA} cellsB={cellsB} />
      <Stage>
        <rect x={PA.x} y={PA.y} width={PA.w} height={PA.h} fill="none" stroke={GRN} strokeWidth={12} opacity={pulseF * 0.6} />
        <rect x={PB.x} y={PB.y} width={PB.w} height={PB.h} fill="none" stroke={GRN} strokeWidth={12} opacity={pulseF * 0.6} />
      </Stage>
      <Parts x={140} y={625} size={56} out={a(2, 0)} parts={[{ tex: `2(${A()} + ${Bq()}) = 20`, start: a(0, 0.12) }, { tex: `\\ \\Rightarrow\\ ${A()} + ${Bq()} = 10`, start: a(0, 0.3) }]} />
      <Tag x={1010} y={632} start={a(0, 0.34)} out={a(2, 0)} color={C.muted} size={48}>sides a, b</Tag>
      <Parts x={140} y={720} size={56} out={a(2, 0)} parts={[{ tex: `${AMc(`\\dfrac{${A()}+${Bq()}}{2}`)} = 5`, start: a(0, 0.72) }]} />
      <Parts x={720} y={735} size={56} out={a(2, 0)} parts={[{ tex: `${GMc(`\\sqrt{${A()}${Bq()}}`)} \\le 5`, start: a(1, 0.1) }]} />
      <Tag x={1030} y={738} start={a(1, 0.14)} out={a(2, 0)} color={C.violet} size={48}>GM ≤ AM</Tag>
      <Parts x={1420} y={632} size={56} out={a(2, 0)} parts={[{ tex: `${A()}${Bq()} \\le 25`, start: a(1, 0.55) }]} />
      <Tag x={1400} y={738} start={a(1, 0.04)} out={a(2, 0)} color={C.muted} size={48}>ab = area</Tag>
      <div style={{ position: 'absolute', left: PA.x + PA.w / 2 - 200, width: 400, top: 625, textAlign: 'center', fontSize: 68, fontWeight: 900, opacity: co * Math.min(1, ca), color: C.ink }}>{ca} m²</div>
      <div style={{ position: 'absolute', left: PB.x + PB.w / 2 - 200, width: 400, top: 625, textAlign: 'center', fontSize: 68, fontWeight: 900, opacity: co * Math.min(1, cb), color: C.ink }}>{cb} m²</div>
      <Tag x={PB.x + PB.w / 2 + 70} y={718} start={a(2, 0.44)} color={OK} size={46}>max!</Tag>
      <Chime at={a(2, 0.95)} />
    </>
  );
};

// =============================================================================================
// Proof
// =============================================================================================
const OX = 360;
const OY = 170;
const K = 100;

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const P = mapper(OX, OY, K);
  // L9 morph: a 3 -> 2.4 from "Slide" to "it's gone"; L10 tweens back to a = 3, b = 1.8 so the hole is visible under the card
  const sm = (x: number) => x * x * (3 - 2 * x);
  const tm = a(8, 0.17);
  const tm2 = a(8, 0.84);
  const t10 = a(9, 0);
  const av = 3 - 0.6 * interpolate(f, [tm, tm2], [0, 1], { ...clamp, easing: sm }) + 0.6 * interpolate(f, [t10, t10 + 20], [0, 1], { ...clamp, easing: sm });
  const bv = SQ - av;
  const mv = (s: number) => ease(f, s, 35);
  const m: [number, number, number] = [mv(a(1, 0.05)), mv(a(1, 0.35)), mv(a(1, 0.65))];
  const neutral = ease(f, a(1, 0.88), 10);
  const frame = ease(f, a(1, 0.9), 22);
  const draw1 = ease(f, a(0, 0.1), 22);
  const fill1 = ease(f, a(0, 0.35), 12);
  const hole = ease(f, a(3, 0), 10) * (1 - 0);
  const holePulse = pulse2(f, a(3, 0.02), a(3, 0.5));
  const holeLabel = ease(f, a(3, 0.6), 10) * (1 - ease(f, a(5, 0), 10));
  const fl = (i: number): number => {
    const s = a(4, 0.5 + i * 0.1);
    return ease(f, s, 6) * (1 - ease(f, s + 16, 8));
  };
  const nCount = f < a(4, 0.5) || f > a(5, 0) ? 0 : f < a(4, 0.6) ? 1 : f < a(4, 0.7) ? 2 : f < a(4, 0.8) ? 3 : 4;
  const [x0] = P(0, 0);
  const [xa] = P(av, 0);
  const [x4] = P(SQ, 0);
  // L3 braces on the top edge
  const bo = ease(f, a(2, 0.08), 10);
  // L4: edge glows at v = 1.8 (R1 bottom edge / R4 top edge)
  const eo = ease(f, a(3, 0.25), 10);
  const yE = P(0, 1.8)[1];
  const xb = P(1.8, 0)[0];
  const xc = P(3, 0)[0];
  const aLab = ease(f, a(0, 0.5), 10);
  const clear5 = a(4, 0);
  const clear8 = a(7, 0);
  const clear10 = a(9, 0);
  const tie = ease(f, a(9, 0.25), 12);
  return (
    <>
      <Stage>
        <Pinwheel ox={OX} oy={OY} k={K} s={{ a: av, draw1, fill1, m, neutral, frame, hole, holePulse, holeLabel, flash: [fl(0), fl(1), fl(2), fl(3)] }} />
        {/* L1 labels */}
        {f < a(2, 0) && <Lbl p={[P(1.5, 0)[0], OY - 36]} text="a" color={BLU} o={aLab * (1 - ease(f, a(2, 0), 6))} />}
        {f < a(2, 0) && <Lbl p={[OX - 40, P(0, 0.9)[1]]} text="b" color={AMB} o={aLab * (1 - ease(f, a(2, 0), 6))} />}
        {/* L3: braces over the top edge */}
        <Brace x0={x0 + 4} x1={xa - 4} y={OY - 22} color={BLU} o={bo} label="a" />
        <Brace x0={xa + 4} x1={x4 - 4} y={OY - 22} color={AMB} o={bo} label="b" />
        {/* L4: edge glows */}
        <line x1={x0} y1={yE - 6} x2={xc} y2={yE - 6} stroke={BLU} strokeWidth={9} strokeLinecap="round" opacity={eo * (1 - ease(f, a(4, 0), 8)) * 0.9} />
        <line x1={x0} y1={yE + 6} x2={xb} y2={yE + 6} stroke={AMB} strokeWidth={9} strokeLinecap="round" opacity={eo * (1 - ease(f, a(4, 0), 8)) * 0.9} />
        <line x1={xb} y1={yE} x2={xc} y2={yE} stroke={C.muted} strokeWidth={9} strokeLinecap="round" strokeDasharray="14 10" opacity={ease(f, a(3, 0.5), 10) * (1 - ease(f, a(4, 0), 8))} />
        {nCount > 0 && (
          <text x={OX + (SQ * K) / 2} y={OY + SQ * K + 62} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" fill={TINT[nCount - 1][1]}>
            {nCount}
          </text>
        )}
      </Stage>
      <Say x={960} y={150} start={a(0, 0.5)} size={46} color={C.muted} out={a(2, 0)} w={820}>a = long side, b = short side</Say>
      <Say x={960} y={235} start={a(0, 0.75)} size={48} color={C.muted} out={a(2, 0)} w={900}>(a or b = 0? Then GM = 0: trivially true)</Say>
      {/* L3 */}
      <Parts x={960} y={190} size={60} out={clear5} parts={[{ tex: `\\text{side} = ${A()} + ${Bq()}`, start: a(2, 0.35) }]} />
      <Parts x={960} y={300} size={60} out={clear5} parts={[{ tex: `\\text{area} = (${A()} + ${Bq()})^2`, start: a(2, 0.7) }]} />
      {/* L4 */}
      <Parts x={960} y={410} size={60} out={clear5} parts={[{ tex: `\\text{hole side} = ${A()} - ${Bq()}`, start: a(3, 0.6) }]} />
      {/* L5 */}
      <Parts x={940} y={200} size={56} out={a(5, 0.6)} parts={[{ tex: `(${A()} + ${Bq()})^2 =`, start: a(4, 0.1) }, { tex: `4${A()}${Bq()}`, start: a(4, 0.38), bg: NEUTRAL, border: C.ink }, { tex: '+', start: a(4, 0.5) }, { tex: `(${A()} - ${Bq()})^2`, start: a(4, 0.55), bg: '#e3e6ee' }]} />
      <Say x={1190} y={300} start={a(4, 0.42)} out={a(5, 0.6)} size={40} color={C.muted} w={300} align="center">4 rectangles</Say>
      <Say x={1560} y={300} start={a(4, 0.6)} out={a(5, 0.6)} size={40} color={C.muted} w={300} align="center">the hole</Say>
      {/* L6 */}
      <Tag x={960} y={410} start={a(5, 0.2)} out={a(6, 0)} color={C.muted} size={48}>hole area ≥ 0</Tag>
      <Parts x={960} y={505} size={64} out={clear8} parts={[{ tex: `(${A()} + ${Bq()})^2 \\ge 4${A()}${Bq()}`, start: a(5, 0.55) }]} />
      {/* L7 */}
      <Tag x={900} y={620} start={a(6, 0.04)} out={clear8} color={C.muted} size={48}>both sides ≥ 0: roots keep the order</Tag>
      <Parts x={960} y={735} size={64} out={clear8} parts={[{ tex: `${A()} + ${Bq()} \\ge 2\\sqrt{${A()}${Bq()}}`, start: a(6, 0.5) }]} />
      {/* L8 */}
      <div style={{ opacity: 1 - ease(f, clear10, 10), transform: `scale(${1 + 0.07 * pulse2(f, a(7, 0.5), a(7, 0.75))})`, transformOrigin: '1420px 300px' }}>
        <FormulaCard cx={1420} cy={300} size={84} t={{ p1: a(7, 0.3), p3: a(7, 0.42), ge: a(7, 0.5), b1: a(7, 0.62), b3: a(7, 0.72) }} labels={['AM', 'GM']} out={undefined} />
      </div>
      {/* L9 */}
      <Parts x={960} y={560} size={60} out={clear10} parts={[{ tex: `${A()} = ${Bq()} \\Rightarrow \\text{hole} = 0`, start: a(8, 0.86) }]} />
      <Parts x={960} y={660} size={60} out={clear10} parts={[{ tex: `\\Rightarrow ${AMc('\\text{AM}')} = ${GMc('\\text{GM}')}`, start: a(8, 0.93) }]} />
      {/* L10 */}
      <div style={{ position: 'absolute', left: 940, top: 300, width: 940, height: 330, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: tie, transform: `scale(${0.94 + 0.06 * tie})`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 78, fontWeight: 900, lineHeight: 1.2 }}>
        Four rectangles
        <br />
        and a hole.
      </div>
      <Tk at={a(1, 0.05) + 32} />
      <Tk at={a(1, 0.35) + 32} />
      <Tk at={a(1, 0.65) + 32} />
      <Chime at={a(7, 0.8)} />
    </>
  );
};

const pulse2 = (f: number, s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e, 8));

export const Method: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const card = (y: number, start: number, title: React.ReactNode, tex: string) => {
    const s = fadeUp(f, start);
    return (
      <div style={{ position: 'absolute', left: 340, top: y, width: 1240, height: 250, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', padding: '24px 40px', ...s }}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>{title}</div>
        <div style={{ marginTop: 14 }}>
          <Tex tex={tex} size={64} />
        </div>
      </div>
    );
  };
  return (
    <>
      {card(140, a(0, 0.15), <>fixed product → <span style={{ color: GRN }}>smallest sum</span> when <span style={{ whiteSpace: 'nowrap' }}><Tex tex={`${A()} = ${Bq()}`} size={56} /></span></>, `${A()}${Bq()} = \\text{const}`)}
      {card(430, a(1, 0.1), <>fixed sum → <span style={{ color: VIO }}>largest product</span> when <span style={{ whiteSpace: 'nowrap' }}><Tex tex={`${A()} = ${Bq()}`} size={56} /></span></>, `${A()} + ${Bq()} = \\text{const}`)}
      <div style={{ position: 'absolute', left: 560, top: 725, ...fadeUp(f, a(1, 0.6)) }}>
        <div style={{ border: `6px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '8px 36px', fontSize: 52, fontWeight: 900, background: C.card }}>check the equal case can happen!</div>
      </div>
    </>
  );
};

void [Chime, F, OKc, cl, Say, Mk, GMc, interpolate];
