import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Arrow, Card, CHIME, Chip, Choices5, col, CX, CY, DX, Dot, GY, hF, hN, hopPath, KLine, Lbl, lerp, M_, MapView, Mk, NEVER, P_, PXU, Q_, Ramp, rx, ry, Svg, TexAt, TICK, U, win } from './parts';

const L = at;
export const LIM = 'a_3^2+a_8^2\\le 20';
export const SUM = 'a_{10}+a_{11}+a_{12}+\\cdots+a_{16}';

/** The question card, text up from frame 0; `limT` / `sumT` sweep the limit and the sum. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; limT?: number; sumT?: number }> = ({ x, y, w, size = 52, limT = NEVER, sumT = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>An arithmetic sequence of real numbers <Tex tex="a_1,a_2,a_3,\ldots" size={size + 4} /> satisfies</div>
    <div style={{ textAlign: 'center' }}><Mark on={limT}><Tex tex={`${LIM}.`} size={size + 12} /></Mark></div>
    <div>What is the largest possible value of</div>
    <div style={{ textAlign: 'center' }}><Mark on={sumT}><Tex tex={`${SUM}?`} size={size + 8} /></Mark></div>
  </div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0.3), l1 = L(scene, 1, 0);
  const cl: Record<number, string> = {};
  if (f >= l0) { cl[3] = P_; cl[8] = Q_; }
  if (f >= l1) for (let n = 10; n <= 16; n++) cl[n] = M_;
  return (
    <>
      <Svg>
        <Ramp h={hN} col={cl} />
      </Svg>
      <TexAt x={620} y={300} w={900} size={68} start={l0} tex={LIM} />
      <Lbl x={1410} y={230} w={400} align="center" size={170} color={M_} start={l1 + 6}>?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.18, 0.34, 0.5, 0.66, 0.82].map((t) => L(scene, 4, t));
  return (
    <>
      <QCard x={100} y={122} w={1720} limT={L(scene, 2, 0.3)} sumT={L(scene, 3, 0.4)} />
      <Choices5 x={100} y={535} show={() => L(scene, 4, 0.02)} light={(i) => sh[i]} />
      <Svg>
        <Ramp h={hN} sc={0.5} tx={500} ty={470} />
      </Svg>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hops = Array.from({ length: 8 }, (_, i) => i + 1);
  const br = ease(f, L(scene, 2, 0.15), 16);
  return (
    <>
      <Svg>
        <Ramp h={hN} />
        {hops.map((n) => (
          <g key={n}>
            <path d={hopPath(hN, n, n + 1, 22)} stroke={C.blue} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, L(scene, 0, 0.25 + n * 0.07), 10)} />
          </g>
        ))}
        {/* L1: one bar going below the ground */}
        <g opacity={ease(f, L(scene, 1, 0.1), 12)}>
          <line x1={150} y1={300} x2={620} y2={300} stroke={C.muted} strokeWidth={5} />
          <rect x={360} y={300} width={44} height={100} rx={6} fill="rgba(239,67,67,0.18)" stroke={C.red} strokeWidth={6} />
        </g>
        {/* L2: bracket over posts 10-16 */}
        <g opacity={br} stroke={M_} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d={`M ${rx(10) - 20} ${430} V ${410} H ${rx(16) + 20} V ${430}`} />
        </g>
      </Svg>
      {[1, 2, 3].map((n) => <TexAt key={n} x={rx(n)} y={455} w={120} size={56} start={L(scene, 0, 0.1 + n * 0.07)} tex={`a_${n}`} />)}
      <Lbl x={150} y={235} w={400} align="left" size={44} color={C.muted} start={L(scene, 1, 0.1)}>the ground</Lbl>
      <Chip x={440} y={335} color={C.red} size={48} start={L(scene, 1, 0.2)}>negative</Chip>
      <TexAt x={1410} y={300} w={800} size={64} color={M_} start={L(scene, 2, 0.3)} tex={`\\text{biggest total}=\\,?`} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} size={42} />
    <Choices5 x={100} y={560} w={1250} size={56} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ shrink-middle
export const ShrinkMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const h13 = hN(13);
  const sl = [14, 15, 16].map((n, i) => ease(f, l2 + 10 + i * 30, 36));
  const cl: Record<number, string> = {};
  for (let n = 10; n <= 16; n++) cl[n] = f >= l2 + 10 ? M_ : n === 13 && f >= l1 ? M_ : C.violet;
  if (f < L(scene, 0, 0.1)) for (let n = 10; n <= 16; n++) delete cl[n];
  else if (f < l1) for (let n = 10; n <= 16; n++) cl[n] = C.violet;
  const bar = (n: number) => (n >= 14 ? lerp(hN(n), h13, sl[n - 14] > 0 ? 1 : 0) : hN(n));
  const count = ease(f, L(scene, 0, 0.1), 40);
  return (
    <>
      <Svg>
        <Ramp h={hN} col={cl} bar={bar} lineO={1 - 0.7 * ease(f, l2, 12)}>
          {/* ends ringed */}
          {[10, 16].map((n) => <circle key={n} cx={rx(n)} cy={ry(hN(n))} r={30} fill="none" stroke={C.red} strokeWidth={7} opacity={ease(f, L(scene, 0, 0.55), 10)} />)}
          {/* pieces above post 13's level slide onto the shorter posts */}
          {[14, 15, 16].map((n, i) => {
            const m = 26 - n;
            const t = sl[i];
            const hgt = (hN(n) - h13) * PXU;
            const top = lerp(ry(hN(n)), ry(h13), t);
            return t >= 0 && f >= l2 + 10 ? <rect key={n} x={lerp(rx(n), rx(m), t) - 20} y={top} width={40} height={hgt} rx={5} fill={`${M_}aa`} stroke={M_} strokeWidth={5} /> : null;
          })}
          {f >= l2 + 10 && <line x1={rx(10) - 40} y1={ry(h13)} x2={rx(16) + 40} y2={ry(h13)} stroke={M_} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, l2 + 80, 12)} />}
        </Ramp>
        {/* L1 step tags */}
        <g opacity={ease(f, l1 + 20, 12) * (1 - ease(f, l2, 10))} stroke={C.blue} strokeWidth={6} fill="none">
          <path d={hopPath(hN, 12, 13, 26)} />
          <path d={hopPath(hN, 13, 14, 26)} />
        </g>
      </Svg>
      {[10, 11, 12, 13, 14, 15, 16].map((n, i) => (
        <Lbl key={n} x={rx(n)} y={ry(hN(n)) - 110} w={100} align="center" size={52} color={C.violet} start={L(scene, 0, 0.1 + i * 0.08)} end={l1}>{i + 1}</Lbl>
      ))}
      <TexAt x={1000} y={150} w={1000} size={64} start={L(scene, 0, 0.55)} end={l1 + 30} tex={'16-10+1=7'} />
      <Chip x={rx(12) - 130} y={ry(hN(12)) - 190} color={C.blue} size={44} start={l1 + 20} end={l2 + 60}>− step</Chip>
      <Chip x={rx(14) - 10} y={ry(hN(14)) - 150} color={C.blue} size={44} start={l1 + 30} end={l2 + 60}>+ step</Chip>
      <TexAt x={1000} y={170} w={1100} size={72} start={l2 + 150} tex={`\\text{total}=7\\times ${col(M_, 'a_{13}')}`} />
    </>
  );
};

// ============================================================ shrink-jump
export const ShrinkJump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const s = lerp(0.2, 0.4, ease(f, l3 + 20, 90));
  const h = (n: number) => 3 + s * (n - 8);
  const arcO = ease(f, L(scene, 0, 0.1), 12) * (1 - ease(f, l3, 14));
  const rise = (a: number, b: number, c: string, o: number) => {
    const y1 = ry(hN(a)), y2 = ry(hN(b));
    return <g opacity={o} stroke={c} strokeWidth={6} fill="none"><path d={`M ${rx(a)} ${y1} H ${rx(b)} V ${y2}`} strokeDasharray="12 8" /></g>;
  };
  return (
    <>
      <Svg>
        <Ramp h={h} col={{ 3: P_, 8: Q_, ...(f >= l1 ? {} : {}) }} nums>
          <g opacity={arcO}>
            <path d={hopPath(hN, 3, 8, 40)} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d={hopPath(hN, 8, 13, 40)} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" />
          </g>
          {f < l3 && rise(3, 8, M_, ease(f, l1 + 70, 12))}
          {f < l3 && rise(8, 13, M_, ease(f, l2, 12))}
        </Ramp>
      </Svg>
      <Lbl x={(rx(3) + rx(8)) / 2} y={360} w={400} align="center" size={50} color={C.blue} start={L(scene, 0, 0.1)} end={l3}>5 steps</Lbl>
      <Lbl x={(rx(8) + rx(13)) / 2} y={330} w={400} align="center" size={50} color={C.blue} start={L(scene, 0, 0.55)} end={l3}>5 steps</Lbl>
      <TexAt x={rx(3)} y={440} w={100} size={64} color={P_} start={l1 + 5} end={l3} tex="p" />
      <TexAt x={rx(8)} y={400} w={100} size={64} color={Q_} start={l1 + 25} end={l3} tex="q" />
      <TexAt x={(rx(3) + rx(8)) / 2 - 200} y={710} w={400} size={56} color={M_} start={l1 + 80} end={l3} tex="q-p" />
      <TexAt x={(rx(8) + rx(13)) / 2 - 200} y={710} w={400} size={56} color={M_} start={l2 + 6} end={l3} tex="q-p" />
      <TexAt x={rx(8)} y={110} w={1100} size={64} start={l2 + 20} tex={`a_{13}=${col(Q_, 'q')}+(q-p)`} />
      <TexAt x={rx(8)} y={200} w={1100} size={72} start={l2 + 60} tex={`=\\,2q-p`} />
      <div style={{ position: 'absolute', left: rx(8) - 90, top: 203, width: 290, height: 105, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, l3 + 6, 10) }} />
      <Chip x={rx(8) + 240} y={215} color={C.green} size={48} start={l3 + 14}>biggest?</Chip>
    </>
  );
};

// ============================================================ sol1-map
export const Sol1Map: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const swap = ease(f, L(scene, 0, 0.55), 12);
  const dotA = ease(f, L(scene, 0, 0.3), 10);
  const hA = (n: number) => 3 + 0.2 * (n - 8); // p=2, q=3
  const hB = (n: number) => 3 + 0.4 * (n - 8); // p=1, q=3
  return (
    <>
      <Svg>
        <MapView axes={ease(f, l0, 14)} circ={ease(f, l2 + 20, 50)} shade={ease(f, l2 + 70, 20)}>
          {(P) => {
            const [ax, ay] = P(2, 3), [bx, by] = P(1, 3), [ox, oy] = P(0, 0), [px, py] = P(2, 0), [qx, qy] = P(0, 3);
            return (
              <>
                <Dot x={ax} y={ay} color={P_} o={dotA * (1 - swap)} />
                <Dot x={bx} y={by} color={Q_} o={swap * (1 - ease(f, l1, 8))} />
                <g opacity={ease(f, l1, 14)}>
                  <path d={`M ${ox} ${oy} H ${px} V ${ay} Z`} fill="rgba(60,131,246,0.12)" stroke={C.blue} strokeWidth={6} />
                  <circle cx={ax} cy={ay} r={13} fill={P_} stroke="#fff" strokeWidth={4} />
                  <text x={(ox + px) / 2} y={oy + 50} textAnchor="middle" fontSize={50} fontWeight={900} fill={P_}>p</text>
                  <text x={px + 18} y={(oy + ay) / 2 + 16} fontSize={50} fontWeight={900} fill={Q_}>q</text>
                </g>
              </>
            );
          }}
        </MapView>
        {/* tiny ramps beside the map (L0) */}
        <Ramp h={hA} sc={0.5} tx={930} ty={250} o={dotA * (1 - swap) * (1 - ease(f, l1, 10))} nums={false} />
        <Ramp h={hB} sc={0.5} tx={930} ty={250} o={swap * (1 - ease(f, l1, 10))} nums={false} />
      </Svg>
      <TexAt x={1380} y={150} w={900} size={60} start={L(scene, 0, 0.3)} end={L(scene, 0, 0.55)} tex={`(p,q)=(${col(P_, '2')},${col(Q_, '3')})`} />
      <TexAt x={1380} y={150} w={900} size={60} start={L(scene, 0, 0.55)} end={l1} tex={`(p,q)=(${col(P_, '1')},${col(Q_, '3')})`} />
      <TexAt x={1380} y={170} w={900} size={64} start={l1 + 30} tex={`p^2+q^2`} />
      <Lbl x={1000} y={270} w={800} size={44} color={C.muted} start={l1 + 40}>squared distance from the center</Lbl>
      <TexAt x={1380} y={430} w={900} size={64} start={l2 + 40} tex={`p^2+q^2\\le 20`} />
      <TexAt x={1380} y={550} w={900} size={60} color={M_} start={l2 + 90} tex={`\\text{radius}=\\sqrt{20}`} />
    </>
  );
};

// ============================================================ sol1-line
export const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const k = lerp(0, 10, ease(f, l3 + 6, 100));
  const pulse = 1 + 0.35 * Math.sin(Math.max(0, f - (l3 + 110)) / 4) * ease(f, l3 + 110, 4);
  return (
    <>
      <Svg>
        <MapView circ={1} shade={1}>
          {(P) => {
            const [ox, oy] = P(0, 0), [bx, by] = P(2, 1), [tx, ty] = P(-2, 4);
            return (
              <>
                <KLine P={P} k={0} o={ease(f, l2, 14) * (f < l3 ? 1 : 0.35)} />
                {[3, 6].map((g, i) => <KLine key={g} P={P} k={g} o={ease(f, l2 + 40 + i * 25, 12) * (f < l3 ? 0.5 : 0)} w={6} />)}
                {f >= l3 && <KLine P={P} k={k} />}
                <Dot x={ox} y={oy} o={ease(f, l0 + 40, 10)} />
                <g opacity={ease(f, l1 + 20, 12)}>
                  <path d={`M ${ox} ${oy} H ${bx} V ${by}`} stroke={C.blue} strokeWidth={6} fill="none" />
                  <Dot x={bx} y={by} />
                </g>
                {f >= l3 + 110 && <Dot x={tx} y={ty} r={13 * pulse} color={M_} />}
              </>
            );
          }}
        </MapView>
      </Svg>
      <TexAt x={1020} y={150} w={700} size={64} start={l0 + 20} align="left" tex={`2q-p`} />
      <TexAt x={1020} y={250} w={900} size={64} start={l0 + 50} align="left" tex={`2\\times 0-0=0`} />
      <TexAt x={1020} y={360} w={900} size={64} start={l1 + 30} align="left" tex={`2\\times 1-2=0`} />
      <Lbl x={600} y={525} w={300} align="center" size={44} color={C.blue} start={l1 + 20} end={l2}>2 across</Lbl>
      <Lbl x={640} y={440} w={300} size={44} color={C.blue} start={l1 + 50} end={l2}>1 up</Lbl>
      <Lbl x={1020} y={500} w={800} size={48} color={P_} start={l2 + 20}>same value, same line</Lbl>
      <Chip x={1020} y={620} color={Q_} size={50} start={l3 + 10} solid>slide up: value grows</Chip>
      <Chip x={1020} y={720} color={M_} size={50} start={l3 + 100}>last touch</Chip>
    </>
  );
};

// ============================================================ sol1-touch
export const Sol1Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const tr = ease(f, l1 + 40, 70);
  const u = 50;
  const a = Math.sqrt(5);
  return (
    <>
      <Svg>
        <MapView circ={1} shade={1} ticks={ease(f, l4 + 40, 12)}>
          {(P) => {
            const [tx, ty] = P(-2, 4), [ox, oy] = P(0, 0), [hx, hy] = P(-2, 0);
            const sq = 30;
            const ux = 1 / a, uy = 2 / a; // toward the center (screen)
            const vx = -2 / a, vy = 1 / a; // along the line, down-left
            return (
              <>
                <KLine P={P} k={10} />
                <g opacity={ease(f, l0, 12)}>
                  <line x1={ox} y1={oy} x2={tx} y2={ty} stroke={M_} strokeWidth={7} />
                  <path d={`M ${tx + ux * sq} ${ty + uy * sq} L ${tx + (ux + vx) * sq} ${ty + (uy + vy) * sq} L ${tx + vx * sq} ${ty + vy * sq}`} stroke={C.ink} strokeWidth={5} fill="none" />
                </g>
                {f >= l1 && f < l2 && (
                  <>
                    <g transform={`rotate(${-90 * tr} ${CX} ${CY})`} stroke={C.red} strokeWidth={7} fill="none">
                      <path d={`M ${CX} ${CY} h ${2 * u} v ${-u}`} />
                    </g>
                    <g fontSize={44} fontWeight={900} fill={C.red} stroke="none" opacity={1 - tr}>
                      <text x={CX + u} y={CY + 44} textAnchor="middle">2</text>
                      <text x={CX + 2 * u + 14} y={CY - u / 2 + 14}>1</text>
                    </g>
                    <g fontSize={44} fontWeight={900} fill={C.red} stroke="none" opacity={tr}>
                      <text x={CX + 14} y={CY - u + 14}>2</text>
                      <text x={CX - u / 2} y={CY - 2 * u - 12} textAnchor="middle">1</text>
                    </g>
                  </>
                )}
                <g opacity={ease(f, l2, 12)}>
                  <path d={`M ${ox} ${oy} H ${hx} V ${ty}`} stroke={C.blue} strokeWidth={7} fill="none" />
                  <text x={(ox + hx) / 2} y={oy + 56} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.blue}>t</text>
                  <text x={hx - 16} y={(oy + ty) / 2 + 20} textAnchor="end" fontSize={54} fontWeight={900} fill={C.blue}>2t</text>
                </g>
                <Dot x={tx} y={ty} color={M_} o={ease(f, l0, 10)} r={14} />
                {f >= l4 + 60 && <text x={tx - 14} y={ty - 22} textAnchor="end" fontSize={52} fontWeight={900} fill={M_}>(−2, 4)</text>}
              </>
            );
          }}
        </MapView>
      </Svg>
      <Lbl x={1000} y={150} w={800} size={48} color={C.red} start={l1} end={l1 + 40}>2 across, 1 up</Lbl>
      <Lbl x={1000} y={150} w={800} size={48} color={C.red} start={l1 + 40} end={l2}>quarter turn: 1 left, 2 up</Lbl>
      <TexAt x={1000} y={150} w={900} size={60} align="left" start={l3} tex={`t^2+(2t)^2`} />
      <TexAt x={1000} y={240} w={900} size={60} align="left" start={l3 + 40} tex={`=t^2+4t^2=5t^2`} />
      <TexAt x={1000} y={330} w={900} size={60} align="left" start={l3 + 100} tex={`=20`} />
      <TexAt x={1000} y={430} w={500} size={60} align="left" start={l4 + 8} tex={`t^2=4`} />
      <TexAt x={1000} y={520} w={500} size={60} align="left" start={l4 + 40} tex={`t=2`} />
      <Chip x={1220} y={528} color={C.blue} size={40} start={l4 + 50}>t is a length, so positive</Chip>
      <TexAt x={1000} y={620} w={600} size={60} align="left" start={l4 + 90} tex={`p=${col(P_, '-2')}`} />
      <TexAt x={1400} y={620} w={600} size={60} align="left" start={l4 + 120} tex={`q=${col(Q_, '4')}`} />
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const gone = 1 - ease(f, l2, 12);
  const sl = ease(f, l2 + 10, 12);
  const arc = (a: number, b: number) => hopPath(hF, a, b, 50);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: gone }}>
        <Svg>
          <MapView circ={1} shade={1} ticks={1}>
            {(P) => {
              const [tx, ty] = P(-2, 4);
              return (
                <>
                  <KLine P={P} k={10} />
                  <Dot x={tx} y={ty} color={M_} r={14} />
                  <text x={tx - 14} y={ty - 22} textAnchor="end" fontSize={52} fontWeight={900} fill={M_}>(−2, 4)</text>
                </>
              );
            }}
          </MapView>
        </Svg>
        <TexAt x={960} y={150} w={900} size={54} align="left" start={l0 + 10} tex={`2q-p=2\\times 4-(-2)=10`} />
        <TexAt x={1000} y={260} w={900} size={72} align="left" start={l1 + 10} tex={`7\\times 10=70`} />
        <Choices5 x={950} y={400} size={46} w={930} gap={10} show={() => l1} light={(i) => (i === 4 ? l1 + 10 : NEVER)} markE={L(scene, 1, 1)} />
        <Answer x={1580} y={680} value="70" start={L(scene, 1, 1)} chime={CHIME} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: sl }}>
        <Svg>
          <Ramp h={hF} numsBelow col={{ 3: P_, 8: Q_, 13: M_ }}>
            <path d={arc(3, 8)} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d={arc(8, 13)} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" />
          </Ramp>
        </Svg>
        <TexAt x={rx(3) - 20} y={ry(hF(3)) + 20} w={160} size={60} color={P_} start={l2 + 20} tex="-2" />
        <TexAt x={rx(8)} y={ry(hF(8)) - 100} w={160} size={60} color={Q_} start={l2 + 40} tex="4" />
        <TexAt x={rx(13)} y={ry(hF(13)) - 100} w={200} size={64} color={M_} start={l2 + 60} tex="10" />
        <Lbl x={(rx(3) + rx(8)) / 2 - 60} y={400} w={200} align="center" size={56} color={C.blue} start={l2 + 30}>+6</Lbl>
        <Lbl x={(rx(8) + rx(13)) / 2 - 60} y={235} w={200} align="center" size={56} color={C.blue} start={l2 + 50}>+6</Lbl>
        <Chip x={620} y={150} color={C.green} size={50} start={l2 + 90}>{'4 + 16 = 20 \u2713'}</Chip>
      </div>
    </>
  );
};
void [Mk, win, DX, GY, Card, P_];
