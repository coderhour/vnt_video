import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Confetti } from '../../lib/ui';
import { NumLine, Walk, XDot, px, type NLView } from './NL';
import { ChoiceList, EqC, F, Ring, TagC, TxtC } from './bits';
import { AMB, BLU, Chime, Mk, VIO, cFloor, cFrac, cue, tF, tN, tX } from './parts';
import { COND, FORM, STEP, fl } from './s1';

const NEG = '−';
const RED = C.red;
const red = (s: string) => `{\\color{#ef4343}${s}}`;

// ===================================== Figure S =====================================
const gx = (x: number) => 560 + 110 * x;
const gy = (y: number) => 770 - 28 * y;
const GL = 65;
const GR = 1132;
const CROSS: [number, number][] = [
  [-3.062, 9.377], [-2.416, 5.838], [-1.708, 2.918], [-0.916, 0.839], [0, 0], [1.127, 1.27], [2.764, 7.639],
];
const parab = (a: number, b: number) => {
  const pts: string[] = [];
  for (let x = a; x <= b + 1e-9; x += 0.04) pts.push(`${gx(x).toFixed(1)},${gy(x * x).toFixed(1)}`);
  return `M ${pts.join(' L ')}`;
};
const PARAB = parab(-4.12, 4.12);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 1530;
  const t = (i: number, p = 0) => at(scene, i, p);
  // L1
  const tPar = cue(scene, 0, 'x squared is a parabola');
  const tSaw = cue(scene, 0, 'Ten times');
  const par = F(f, tPar, 50);
  const tooth = (n: number) => F(f, tSaw + (n + 5) * 7, 12);
  // L2 tooth [1,2) highlight
  const g2 = t(1, 0.18);
  const grow = F(f, g2, 50);
  const hl = F(f, t(1, 0.05), 8) * (1 - F(f, t(2), 8));
  // L3
  const y10 = F(f, cue(scene, 2, 'stays below ten'), 10);
  const vert = F(f, cue(scene, 2, 'about three'), 10) * (1 - F(f, t(4), 8));
  // L4
  const dimO = F(f, t(3, 0.1), 12);
  const brk = F(f, cue(scene, 3, "That's eight"), 10);
  // L5 zoom
  const zIn = F(f, t(4, 0.08), 14);
  const zOut = F(f, t(4, 0.78), 14);
  const z5 = 1 + 0.2 * (zIn - zOut);
  const xdot5 = F(f, cue(scene, 4, 'exactly once'), 8);
  // L6 square ticks
  const sqT = (i: number) => t(5, 0.38 + i * 0.07);
  // L7 teeth lighting
  const lit7 = (k: number) => t(6, 0.34 + k * 0.085);
  const cnt = f < lit7(0) ? 0 : Math.min(7, 1 + Math.floor((f - lit7(0)) / (lit7(1) - lit7(0))));
  const zk = 1 + 0.6 * (F(f, lit7(0) - 4, 8) - F(f, lit7(0) + 34, 12));
  // L8 red tooth
  const redT = F(f, t(7, 0.04), 10);
  // L9 reveal
  const ans = cue(scene, 8, 'seven solutions');
  const lastL = t(8, 0.0);
  const zeroT = cue(scene, 8, 'One of them');
  // L10
  const bB = cue(scene, 9, 'Six skips');
  const bA = cue(scene, 9, 'Three forgets');
  const bD = cue(scene, 9, 'Eight includes');
  const bE = cue(scene, 9, 'Nine counts');
  const leftDim = F(f, bA + 6, 12);

  const toothLit = (n: number): number => {
    // teeth ending at -3..3 are n = -4..2 (and 0 starts on the parabola)
    if (n < -4 || n > 2) return 0;
    const k = n + 4;
    return f >= lit7(k) ? 1 : 0;
  };
  const Z = { x: gx(-3.06), y: gy(9.38) };
  const zoomT = (() => {
    if (zk > 1.001) return { s: zk, ox: Z.x, oy: Z.y };
    return { s: z5, ox: gx(0), oy: gy(1) };
  })();
  const teeth = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4];

  return (
    <>
      {tPar >= 0 && <Sfx at={tPar} src={SFX.whoosh} volume={0.2} />}
      {ans - 31 >= 0 && ans < 1e5 && <Sfx at={ans - 31} src={SFX.riser} volume={0.3} />}
      {zeroT < 1e5 && <Chime at={zeroT - 6} />}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (lit7(k) >= 0 ? <Sfx key={k} at={lit7(k)} src={SFX.click} volume={0.25} /> : null))}
      {t(4, 0.08) >= 0 && <Sfx at={t(4, 0.08)} src={SFX.whoosh} volume={0.2} />}
      <Stage>
        <defs>
          <clipPath id="gclip">
            <rect x={GL} y={250} width={GR - GL} height={560} />
          </clipPath>
        </defs>
        <g transform={`translate(${zoomT.ox} ${zoomT.oy}) scale(${zoomT.s}) translate(${-zoomT.ox} ${-zoomT.oy})`}>
          {/* axes */}
          <line x1={gx(-4.5)} x2={gx(5.2)} y1={gy(0)} y2={gy(0)} stroke="#64748b" strokeWidth={3} />
          <line x1={gx(0)} x2={gx(0)} y1={gy(0)} y2={gy(17.2)} stroke="#64748b" strokeWidth={3} />
          {Array.from({ length: 10 }, (_, i) => i - 4).map((n) => (
            <g key={n}>
              <line x1={gx(n)} x2={gx(n)} y1={gy(0) - 7} y2={gy(0) + 7} stroke="#64748b" strokeWidth={3} />
              <text x={gx(n)} y={gy(0) + 40} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.ink} opacity={0.85}>
                {n < 0 ? NEG + -n : n}
              </text>
            </g>
          ))}
          {[5, 10, 15].map((y) => (
            <text key={y} x={gx(0) - 14} y={gy(y)} textAnchor="end" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.ink} opacity={0.85}>
              {y}
            </text>
          ))}
          {/* y = 10 */}
          <line x1={GL} x2={GR} y1={gy(10)} y2={gy(10)} stroke={AMB} strokeWidth={3 + 5 * y10} strokeDasharray="12 9" opacity={0.45 + 0.5 * y10} />
          <g clipPath="url(#gclip)">
            {/* parabola */}
            <path d={PARAB} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - par} />
            {/* violet verticals at +-3.16 */}
            {[-3.162, 3.162].map((x) => (
              <line key={x} x1={gx(x)} x2={gx(x)} y1={gy(0)} y2={gy(17)} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" opacity={vert} />
            ))}
            {/* teeth */}
            {teeth.map((n) => {
              const x0 = Math.max(n, -4.5);
              const y0 = 10 * (x0 - n);
              const p = tooth(n);
              if (p <= 0) return null;
              const dimmed = n < -4 || n > 3 ? 1 - 0.75 * dimO : 1;
              const isRed = n === 3 ? redT : 0;
              const isHl = n === 1 ? Math.max(hl, F(f, cue(scene, 4, 'So if a tooth'), 8) * (1 - F(f, t(5), 8))) : 0;
              const lit = toothLit(n);
              const col = isRed > 0.5 ? RED : AMB;
              const w = 5 + 5 * lit + 7 * isHl + (n === 0 ? 5 * F(f, zeroT, 10) : 0) + (isRed > 0.5 ? 3 : 0);
              const ex = gx(n + 1);
              const ey = gy(10);
              const sx = gx(x0);
              const sy = gy(y0);
              const L = Math.hypot(ex - sx, ey - sy);
              // tooth [1,2): tip climbs with the walk arrow
              return (
                <g key={n} opacity={dimmed}>
                  <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
                  <line x1={ex} x2={ex} y1={ey} y2={gy(0)} stroke={col} strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" opacity={p} />
                  {x0 === n && <circle cx={sx} cy={sy} r={8} fill={col} opacity={p} />}
                  <circle cx={ex} cy={ey} r={9 + 5 * isHl} fill={C.bg} stroke={col} strokeWidth={4 + 2 * isHl} opacity={p} />
                </g>
              );
            })}
          </g>
          {/* L2: walk arrow along the axis + climbing tip on the [1,2) tooth */}
          {hl > 0.01 && (
            <g opacity={hl}>
              <line x1={gx(1)} x2={gx(1 + grow)} y1={gy(0)} y2={gy(0)} stroke={AMB} strokeWidth={11} strokeLinecap="round" />
              <line x1={gx(1 + grow)} x2={gx(1 + grow)} y1={gy(0)} y2={gy(10 * grow)} stroke={AMB} strokeWidth={3} strokeDasharray="5 8" />
              <circle cx={gx(1 + grow)} cy={gy(10 * grow)} r={12} fill={AMB} />
              <Ring cx={gx(2)} cy={gy(10)} start={g2 + 40} end={g2 + 80} color={AMB} r={18} />
            </g>
          )}
          {/* L5: start and end vs the parabola */}
          {zIn > 0.01 && (
            <g opacity={zIn * (1 - zOut)}>
              <circle cx={gx(1)} cy={gy(1)} r={9} fill={C.primary} />
              <circle cx={gx(2)} cy={gy(4)} r={9} fill={C.primary} />
              <circle cx={gx(1)} cy={gy(0)} r={9} fill={AMB} />
            </g>
          )}
          {/* crossings */}
          {CROSS.map(([x, y], k) => {
            const lit = F(f, lit7(k), 6);
            const o = k === 5 ? Math.max(xdot5, lit) : lit;
            const dt = f - ans - k * 4;
            const pulse = dt > 0 && dt < 20 ? 1 + 0.45 * Math.sin((dt / 20) * Math.PI) : 1;
            return o > 0 ? <circle key={k} cx={gx(x)} cy={gy(y)} r={11 * pulse} fill={BLU} stroke="#fff" strokeWidth={3} opacity={o} /> : null;
          })}
          {/* L6: violet ticks on the parabola */}
          {[-3, -2, -1, 0, 1, 2, 3, 4].map((n, i) => {
            const o = F(f, sqT(i), 8);
            if (o <= 0) return null;
            const right = n >= 1;
            const lx = n === 0 ? gx(0) - 4 : right ? gx(n) + 34 : gx(n) - 34;
            const ly = n === 0 ? gy(0) - 40 : gy(n * n) - (n === 4 ? 4 : 0);
            const isRed = n === 4 && redT > 0.5;
            return (
              <g key={n} opacity={o}>
                <circle cx={gx(n)} cy={gy(n * n)} r={7} fill={isRed ? RED : VIO} />
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={isRed ? RED : VIO} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
                  {n * n}
                </text>
              </g>
            );
          })}
          {/* L8: gap above the last tooth */}
          <g opacity={redT}>
            <line x1={gx(4)} x2={gx(4)} y1={gy(10) - 12} y2={gy(16) + 10} stroke={RED} strokeWidth={5} strokeDasharray="8 8" />
          </g>
          {/* L9: x = 0 */}
          <Ring cx={gx(0)} cy={gy(0)} start={zeroT} end={zeroT + 9999} color={BLU} r={20} />
          <line x1={gx(0)} x2={gx(0)} y1={440} y2={gy(0) - 26} stroke={BLU} strokeWidth={4} strokeDasharray="6 8" opacity={F(f, zeroT + 8, 8)} />
          {/* L10: integer ticks flash */}
          {Array.from({ length: 9 }, (_, i) => i - 4).map((n) => {
            const o = ease(f, bE + 4 + (n + 4) * 3, 4) * (1 - ease(f, bE + 70, 10));
            return o > 0 ? <circle key={n} cx={gx(n)} cy={gy(0)} r={16} fill="none" stroke={C.red} strokeWidth={6} opacity={o} /> : null;
          })}
          {/* labels */}
          <text x={gx(-2.7)} y={gy(14.5)} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.primary} opacity={par}>x²</text>
          <text x={gx(2.1)} y={gy(14.5)} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={AMB} opacity={F(f, tSaw + 30, 10)}>10{'{x}'}</text>
        </g>
        {/* left-half dim for choice A */}
        <rect x={GL} y={250} width={gx(0) - GL} height={560} fill={C.bg} opacity={0.65 * leftDim} />
        {/* 8 teeth bracket */}
        <g opacity={brk * (1 - (zIn - zOut))}>
          <path d={`M ${gx(-4)} 290 L ${gx(-4)} 272 L ${gx(4)} 272 L ${gx(4)} 290`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </Stage>
      <TxtC cx={gx(0)} y={214} start={cue(scene, 3, "That's eight")} out={t(4) - 4} size={52} w={500}>8 teeth</TxtC>
      <Stage>
        <Ring cx={gx(0)} cy={gy(0)} start={bB} end={bB + 40} color={C.red} r={22} />
      </Stage>
      {/* right panel */}
      <EqC cx={R} y={240} start={cue(scene, 2, 'So x squared')} out={t(4)} tex="x^2 < 10" size={76} />
      <EqC cx={R} y={370} start={cue(scene, 2, 'and x is between')} out={t(4)} tex={`-\\sqrt{10} < ${tX('x')} < \\sqrt{10} \\approx 3.16`} size={52} />
      <TxtC cx={R} y={240} start={t(4, 0.1)} out={t(5)} size={46} w={620} color={C.ink}>
        A line meets a parabola at most 2 times.
      </TxtC>
      <TxtC cx={R} y={400} start={cue(scene, 4, 'So if a tooth')} out={t(5)} size={46} w={620} color={C.ink}>
        Starts under, ends over: exactly 1 crossing.
      </TxtC>
      <TagC cx={R} y={260} start={lit7(0) - 6} out={t(7)} color={BLU} size={64}>
        crossings: {cnt}
      </TagC>
      <EqC cx={R} y={400} start={cue(scene, 6, 'those squares')} out={t(7)} tex="9 \text{ or less} < 10" size={64} />
      <EqC cx={1510} y={235} start={cue(scene, 7, 'On it')} out={t(8)} tex={`x^2 = 10(x - 3) = 10x - 30`} size={48} />
      <EqC cx={R} y={330} start={cue(scene, 7, 'so the square')} out={t(8)} tex={`x^2 - 10x + 30 = 0`} size={60} />
      <EqC cx={R} y={425} start={cue(scene, 7, 'so the square', { shift: 18 })} out={t(8)} tex={`(x - 5)^2 + 5 = 0`} size={66} />
      <TagC cx={R} y={545} start={cue(scene, 7, 'Impossible')} out={t(8)} color={RED} size={52}>impossible ✗</TagC>
      <TxtC cx={R} y={635} start={cue(scene, 7, 'Impossible')} out={t(8)} size={42} w={560} color={C.muted}>a square plus 5 is never 0</TxtC>
      <ChoiceList
        x={1200}
        y={250}
        gap={104}
        tagW={380}
        items={[
          { label: '3', start: lastL + 6, wrong: bA, tag: 'x ≥ 0 only', tagStart: bA },
          { label: '6', start: lastL + 6, wrong: bB, tag: 'skipped 0', tagStart: bB },
          { label: '7', start: lastL + 6, right: ans },
          { label: '8', start: lastL + 6, wrong: bD, tag: 'counts the last tooth', tagStart: bD },
          { label: '9', start: lastL + 6, wrong: bE, tag: '9 whole numbers ≠ 8 teeth', tagStart: bE },
        ]}
      />
      <TagC cx={gx(0)} y={372} start={zeroT + 8} color={BLU} size={50}>x = 0</TagC>
      <Confetti x={1700} y={330} start={ans + 4} seed={7} />
    </>
  );
};

// ===================================== Traps =====================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l4 = at(scene, 4);
  const v1: NLView = { ox: 960, oy: 520, k: 420, c: 1, bh: 110, ts: 64 };
  const v3: NLView = { ox: 960, oy: 640, k: 600, c: 3.5, bh: 100, ts: 60 };
  const w1 = F(f, cue(scene, 0, 'The floor of zero'), 14);
  const w2 = F(f, cue(scene, 0, 'plus zero point six'), 14);
  const a3 = F(f, l4 + 20, 14);
  return (
    <>
      <Sfx at={l1 + 20} src={SFX.buzz} volume={0.2} />
      <Sfx at={l2 + 40} src={SFX.buzz} volume={0.2} />
      <TxtC cx={960} y={92} start={at(scene, 0, 0.02)} out={l2} size={58} weight={900} w={1300}>First trap: split a floor over a sum</TxtC>
      <TxtC cx={960} y={92} start={l2 + 4} out={l4} size={58} weight={900} w={1300}>Second trap: pull a number out</TxtC>
      <TxtC cx={960} y={92} start={l4 + 4} size={58} weight={900} w={1300}>Third trap: round instead of floor</TxtC>
      <EqC cx={960} y={175} start={cue(scene, 0, 'The floor of')} out={l2} tex={`\\lfloor 0.6 + 0.6 \\rfloor = \\lfloor 1.2 \\rfloor = 1`} size={92} />
      <Stage>
        <g opacity={F(f, cue(scene, 0, 'The floor of') + 6, 10) * (1 - F(f, l2, 8))}>
          <NumLine v={v1} lo={0} hi={2} />
          <Walk v={v1} a={0} b={0.6 * w1} yOff={22} o={w1} />
          <Walk v={v1} a={0.6} b={0.6 + 0.6 * w2} yOff={-22} o={w2} />
          <text x={px(v1, 0.3)} y={v1.oy - 110 - 34} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={AMB} opacity={w1}>0.6</text>
          <text x={px(v1, 0.9)} y={v1.oy - 110 - 34} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={AMB} opacity={w2}>0.6</text>
        </g>
      </Stage>
      <EqC cx={960} y={650} start={l1 + 6} out={l2} tex={red(`\\lfloor 0.6 \\rfloor + \\lfloor 0.6 \\rfloor = 0 + 0 = 0`) + `\\;${red('\\ne')}\\; 1`} size={78} />
      <TagC cx={960} y={778} start={cue(scene, 1, 'Two leftovers')} out={l2} color={AMB} size={54}>leftovers can add to a whole</TagC>
      {/* trap 2 */}
      <EqC cx={960} y={190} start={cue(scene, 2, 'The floor of two')} out={l4} tex={`\\lfloor 2 \\times 1.5 \\rfloor = 3`} size={100} />
      <EqC cx={960} y={318} start={cue(scene, 2, 'But two times')} out={l4} tex={red('\\ne')} size={80} />
      <EqC cx={960} y={415} start={cue(scene, 2, 'But two times')} out={l4} tex={red(`2 \\times \\lfloor 1.5 \\rfloor = 2`)} size={100} />
      <EqC cx={960} y={575} start={at(scene, 3, 0.1)} out={l4} tex={`\\lfloor x + 5 \\rfloor = \\lfloor x \\rfloor + 5`} size={96} color={C.green} />
      <TagC cx={960} y={725} start={cue(scene, 3, 'Only a whole')} out={l4} color={C.green} size={56}>whole numbers only</TagC>
      {/* trap 3 */}
      <EqC cx={700} y={180} start={cue(scene, 4, 'The floor of three')} tex={`\\lfloor 3.9 \\rfloor = 3`} size={116} />
      <Mk x={1010} y={215} ok start={cue(scene, 4, 'The floor of three') + 20} />
      <div style={{ position: 'absolute', left: 1330, top: 180, opacity: F(f, cue(scene, 4, 'not four'), 8), fontSize: 130, fontWeight: 900, color: RED, lineHeight: 1.1 }}>
        4
        <div style={{ position: 'absolute', left: -8, top: '52%', height: 12, width: `${120 * F(f, cue(scene, 4, 'not four') + 8, 10)}%`, background: C.ink, borderRadius: 6 }} />
      </div>
      <TagC cx={1360} y={345} start={cue(scene, 4, 'not four') + 10} color={RED} size={50}>rounding</TagC>
      <Stage>
        <g opacity={a3}>
          <NumLine v={v3} lo={3} hi={4} />
          <XDot v={v3} x={3.9} label="3.9" r={16} />
          <path d={`M ${px(v3, 3.9) - 24} ${v3.oy - 50} L ${px(v3, 3) + 30} ${v3.oy - 50}`} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={F(f, cue(scene, 4, 'A floor never'), 12)} />
          <path d={`M ${px(v3, 3) + 62} ${v3.oy - 80} L ${px(v3, 3) + 24} ${v3.oy - 50} L ${px(v3, 3) + 62} ${v3.oy - 20}`} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, cue(scene, 4, 'A floor never'), 12)} />
        </g>
      </Stage>
    </>
  );
};

// ===================================== Summary =====================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v: NLView = { ox: 960, oy: 615, k: 120, bh: 60, ts: 40 };
  const L1 = at(scene, 1);
  const rem = (txt: string, color: string, s: number) => (
    <div style={{ opacity: F(f, s, 10), transform: `translateY(${(1 - F(f, s, 10)) * 20}px)`, background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {txt}
    </div>
  );
  return (
    <>
      <EqC cx={960} y={72} start={at(scene, 0, 0.04)} tex={FORM} size={112} card />
      <EqC cx={960} y={282} start={cue(scene, 0, 'and the fractional part')} tex={COND} size={80} />
      <EqC cx={960} y={395} start={cue(scene, 0, "The floor is the step")} tex={STEP} size={60} />
      <Stage>
        <g opacity={F(f, at(scene, 0, 0.3), 12)}>
          <NumLine v={v} lo={-4} hi={4} lit={(n) => (n === -3 ? 1 : 0)} tick={(t) => (t === -3 ? 1 : 0)} />
          <XDot v={v} x={-2.7} label={NEG + '2.7'} r={11} ls={44} />
          <Walk v={v} a={-3} b={-2.7} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 735, display: 'flex', justifyContent: 'center', gap: 30, paddingLeft: 100 }}>
        {rem('Split: x = 6.6', BLU, L1 + 4)}
        {rem('Count: 4 solutions', VIO, cue(scene, 1, 'counted four'))}
        {rem('Sawtooth: 7 crossings', AMB, cue(scene, 1, 'seven crossings'))}
      </div>
      <SignOff start={at(scene, 2, 0.6)} text="A floor never steps right!" />
    </>
  );
};

void [Tex, fl, cFloor, cFrac, tF, tN, ChoiceList];
