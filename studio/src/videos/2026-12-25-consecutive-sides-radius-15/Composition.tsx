import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as L, type SceneComponent, type Scene, Explainer, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Card, CHIME, Choices5, Chip, CIRC, col, Fig, HT, Lbl, MAIN, NEVER, NotToSize, PP, QCard, QQ, REAL, RightMark, SideLab, Seg, SLUG, TexAt, TICK, VAR, win, type Geo, type Pt } from './parts';

export { SLUG };

const Svg = Stage;
const bump = (f: number, a: number, len = 24) => ease(f, a, 8) * (1 - ease(f, a + len, 8));
const at = (s: Scene, i: number, t = 0) => L(s, i, t);
const Q = { ox: 1020, oy: 770, s: 56 }; // MAIN on the right, question-style scenes
const W = { ox: 190, oy: 730, s: 48 }; // MAIN on the left, solution scenes
const PX = 960; // right panel x
const sideNames = ['2m - 1', '2m', '2m + 1'];

const T = (g: Geo, k: number): Pt => g.P(g.T[k]!);
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const Num: React.FC<{ x: number; y: number; o: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, o, color, size = 56, children }) =>
  o <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} opacity={o}>{children}</text>;

/** Radius label "15" next to its radius. dir: where the number sits relative to the radius midpoint. */
const R15: React.FC<{ g: Geo; k: number; o: number }> = ({ g, k, o }) => {
  const m = mid(g.I, T(g, k));
  const off: Pt[] = [[8, -54], [40, 12], [-14, -54]];
  return <Num x={m[0] + off[k]![0]} y={m[1] + off[k]![1] + 18} o={o} color={CIRC}>15</Num>;
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.35 * Math.sin(Math.PI * ease(f, 10, 50));
  const l1 = at(scene, 1);
  return (
    <>
      <Svg>
        <Fig sh={MAIN} ox={420} oy={800} s={60} circ={1} fill={0.14} hgt={ease(f, l1 + 16, 26)} hdash rad={[ease(f, l1 + 50, 20), 0, 0]} lw={8}>
          {(g) => <circle cx={g.I[0]} cy={g.I[1]} r={g.r + 8 * (pulse - 1) * 6} fill="none" stroke={CIRC} strokeWidth={6} opacity={0.5 * (pulse - 1) * 3} />}
        </Fig>
      </Svg>
      <Chip x={1380} y={290} color={HT} solid start={at(scene, 1, 0.55)}>height  ?</Chip>
      <Chip x={1380} y={450} color={CIRC} solid start={at(scene, 1, 0.7)}>3 radii  ?</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gl = [0, 1, 2].map((k) => bump(f, at(scene, 0, 0.45 + 0.17 * k), 26) as number) as [number, number, number];
  const trace = ease(f, at(scene, 1, 0.55), 50);
  return (
    <>
      <QCard x={60} y={110} w={900} />
      <Choices5 x={60} y={470} show={(i) => (i < 3 ? at(scene, 2, 0.05 + 0.3 * i) : at(scene, 3, 0.05 + 0.4 * (i - 3)))} />
      <Svg>
        <Fig sh={MAIN} {...Q} circ={1} fill={0.1} glow={gl} rad={[ease(f, at(scene, 1, 0.05), 14), 0, 0]}>
          {(g) => (
            <>
              <R15 g={g} k={0} o={ease(f, at(scene, 1, 0.2), 10)} />
              {trace > 0 && <path d={`M ${g.A.join(' ')} L ${g.B.join(' ')} L ${g.C.join(' ')} Z`} fill="none" stroke={HT} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} opacity={0.7} />}
            </>
          )}
        </Fig>
      </Svg>
      <Chip x={1480} y={120} color={HT} solid start={at(scene, 1, 0.7)}>perimeter = ?</Chip>
      <NotToSize start={at(scene, 1, 0.2)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [150, 400, 650];
  const blink = [0, 1, 2].map((k) => bump(f, at(scene, 1, 0.1 + 0.15 * k), 16));
  return (
    <>
      <Svg>
        {[7, 8, 9].map((n, k) => (
          <text key={k} x={xs[k]} y={330} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.ink} opacity={ease(f, at(scene, 0, 0.35 + 0.2 * k), 10)}>{n}</text>
        ))}
        {[0, 1].map((k) => {
          const o = ease(f, at(scene, 0, 0.5 + 0.2 * k), 12);
          const a = xs[k]! + 55, b = xs[k + 1]! - 55;
          return o > 0 ? (
            <g key={k} opacity={o}>
              <path d={`M ${a} 220 Q ${(a + b) / 2} 140 ${b} 220`} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
              <path d={`M ${b - 14} 200 L ${b} 220 L ${b - 24} 226`} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
              <text x={(a + b) / 2} y={162} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.violet}>+1</text>
            </g>
          ) : null;
        })}
        <Fig sh={MAIN} {...Q} circ={1} fill={0.1}>
          {(g) => [0, 1, 2].map((k) => {
            const t = T(g, k);
            return blink[k]! > 0 ? <circle key={k} cx={t[0]} cy={t[1]} r={12 + 12 * blink[k]!} fill={CIRC} opacity={0.4 + 0.6 * blink[k]!} /> : null;
          })}
        </Fig>
      </Svg>
      <Lbl x={80} y={500} size={68} start={at(scene, 1, 0.55)} color={C.ink} w={900}>side + side + side = ?</Lbl>
      <NotToSize />
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={900} />
    <Choices5 x={60} y={470} show={() => 0} />
    <Svg>
      <Fig sh={MAIN} ox={960} oy={740} s={34} circ={1} fill={0.1} lw={6} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1660} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-names
const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2);
  const halves = win(f, at(scene, 0, 0.55), l1);
  return (
    <>
      <Svg>
        <Fig sh={MAIN} {...W}>
          {(g) => {
            const m = g.P([7, 0]);
            return (
              <>
                <SideLab g={g} side={1} text="2m" o={ease(f, at(scene, 0, 0.4), 10)} color={HT} />
                {halves > 0 && (
                  <>
                    <Seg p={[m[0], m[1] - 18]} q={[m[0], m[1] + 18]} color={C.ink} w={6} o={halves} />
                    <Num x={g.P([3.5, 0])[0]} y={g.P([3.5, 0])[1] - 22} o={halves} color={HT} size={52}>m</Num>
                    <Num x={g.P([10.5, 0])[0]} y={g.P([10.5, 0])[1] - 22} o={halves} color={HT} size={52}>m</Num>
                  </>
                )}
                <SideLab g={g} side={0} text="2m − 1" o={ease(f, l1 + 6, 10)} />
                <SideLab g={g} side={2} text="2m + 1" o={ease(f, at(scene, 1, 0.5), 10)} />
              </>
            );
          }}
        </Fig>
      </Svg>
      <TexAt x={PX} y={210} size={56} start={l2 + 4} end={at(scene, 2, 0.45)} tex={'(2m-1)+2m+(2m+1)=6m'} />
      <TexAt x={PX} y={210} size={56} start={at(scene, 2, 0.45)} tex={'(2m\\ \\cancel{-1})+2m+(2m\\ \\cancel{+1})=6m'} />
      <Chip x={PX} y={360} color={C.primary} solid start={at(scene, 2, 0.7)}>Perimeter = 6m</Chip>
      <Lbl x={PX} y={90} size={44} color={C.muted} start={l0 + 6}>middle side = 2m</Lbl>
    </>
  );
};

// ============================================================ sol1-height
const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const pieceT = [l(1, 0.12), l(1, 0.4), l(1, 0.68)];
  const on = pieceT.map((t) => ease(f, t, 10));
  const act = pieceT.map((t, k) => bump(f, t, 30) * (k < 2 ? 1 : 1)) as number[];
  const tintBase = ease(f, l(0, 0.5), 16);
  const fade = 1 - ease(f, l(4), 12);
  const tint = [0, 1, 2].map((k) => (tintBase * (0.12 + 0.2 * (f >= l(1) ? act[k]! : 0))) * fade) as [number, number, number];
  const rad = on.map((v) => v * fade) as [number, number, number];
  const bars = ease(f, l(5, 0.62), 16);
  const hl = ease(f, l(4, 0.1), 18);
  const base = ease(f, l(4), 14);
  return (
    <>
      <Svg>
        <Fig sh={MAIN} {...W} circ={1} fill={0.06} tint={tint} vtx={ease(f, l(0, 0.1), 40) * fade} rad={rad} rt={ease(f, l(2, 0.3), 12) * fade} hgt={hl} rtH={ease(f, l(4, 0.5), 10)} base={base}>
          {(g) => (
            <>
              {[0, 1, 2].map((k) => <R15 key={k} g={g} k={k} o={on[k]! * fade} />)}
              {bars > 0 && [0, 1, 2].map((k) => (
                <g key={k} opacity={bars}>
                  <Seg p={[110, W.oy - 4 * W.s * k]} q={[110, W.oy - 4 * W.s * (k + 1)]} color={CIRC} w={20} o={1} />
                  <line x1={110} x2={g.C[0]} y1={W.oy - 4 * W.s * 3} y2={W.oy - 4 * W.s * 3} stroke={C.muted} strokeWidth={3} strokeDasharray="10 10" />
                </g>
              ))}
            </>
          )}
        </Fig>
      </Svg>
      <TexAt x={PX} y={95} size={50} start={l(3)} end={l(3, 0.6)} tex={'\\dfrac12(2m-1)\\cdot15+\\dfrac12\\cdot2m\\cdot15'} />
      <TexAt x={PX} y={215} size={50} start={l(3, 0.25)} end={l(3, 0.6)} tex={'+\\ \\dfrac12(2m+1)\\cdot15'} />
      <TexAt x={PX} y={110} size={56} start={l(3, 0.6)} tex={`\\text{Area}=\\dfrac12\\cdot6m\\cdot15=${col(C.primary, '45m')}`} />
      <TexAt x={PX} y={270} size={56} start={l(4, 0.35)} tex={'\\text{Area}=\\dfrac12\\cdot2m\\cdot h=m\\cdot h'} />
      <TexAt x={PX} y={405} size={56} start={l(5, 0.1)} tex={`m\\cdot h=${col(C.primary, '45m')}`} />
      <TexAt x={PX} y={505} size={60} start={l(5, 0.4)} tex={`${col(HT, 'h=45')}`} />
      <TexAt x={PX} y={595} size={60} start={l(5, 0.62)} tex={`${col(HT, '45')}=3\\times${col(CIRC, '15')}`} />
      <Chip x={PX} y={720} color={HT} solid start={l(6, 0.1)}>height</Chip>
      <Lbl x={PX + 250} y={722} size={64} start={l(6, 0.3)} w={80}>=</Lbl>
      <Chip x={PX + 350} y={720} color={CIRC} solid start={l(6, 0.4)}>3 radii</Chip>
      <NotToSize left start={l(1)} />
    </>
  );
};

// ============================================================ sol1-split
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fin = ease(f, l(5, 0.6), 12);
  return (
    <>
      <Svg>
        <Fig sh={MAIN} {...W} hgt={1} rtH={1} glow={[0, ease(f, l(4, 0.55), 10) * (1 - ease(f, l(5), 10)), 0]}>
          {(g) => {
            const H = g.P(g.H), A = g.A, B = g.B, Cc = g.C;
            const tri = (a: Pt, b: Pt, c: Pt, color: string, o: number) => o > 0 ? <polygon points={[a, b, c].map((p) => p.join(',')).join(' ')} fill={color} opacity={0.22 * o} /> : null;
            const m = g.P([7, 0]);
            return (
              <>
                {tri(A, H, Cc, PP, bump(f, l(1), 90) + ease(f, l(1), 8) * 0.0)}
                {tri(H, B, Cc, QQ, bump(f, l(2), 90))}
                <Num x={mid(A, H)[0]} y={A[1] + 64} o={ease(f, l(0, 0.3), 10)} color={PP}>{f > l(5, 0.62) ? 'm − 2' : 'p'}</Num>
                <Num x={mid(H, B)[0]} y={A[1] + 64} o={ease(f, l(0, 0.5), 10)} color={QQ}>{f > l(5, 0.62) ? 'm + 2' : 'q'}</Num>
                <Num x={H[0] + 34} y={mid(H, Cc)[1] + 18} o={ease(f, l(1, 0.3), 10)} color={HT}>h</Num>
                {fin > 0 && <Seg p={[m[0], m[1] - 20]} q={[m[0], m[1] + 20]} color={C.ink} w={7} o={fin} />}
                {fin > 0 && <Seg p={[H[0] + 4, H[1] - 36]} q={[m[0] - 4, H[1] - 36]} color={C.ink} w={6} o={fin} />}
                {fin > 0 && <Num x={(H[0] + m[0]) / 2} y={H[1] - 50} o={fin} color={C.ink} size={48}>2</Num>}
                {fin > 0 && <Num x={m[0]} y={H[1] - 105} o={fin} color={C.muted} size={40}>midpoint</Num>}
              </>
            );
          }}
        </Fig>
      </Svg>
      <TexAt x={PX} y={110} size={52} start={l(1, 0.35)} end={l(3, 0.1)} tex={`${col(PP, 'p^2')}+h^2=(2m-1)^2`} />
      <TexAt x={PX} y={190} size={52} start={l(2, 0.35)} end={l(3, 0.1)} tex={`${col(QQ, 'q^2')}+h^2=(2m+1)^2`} />
      <TexAt x={PX} y={110} size={52} start={l(3, 0.1)} end={l(5, 0.4)} tex={`${col(PP, 'p^2')}+\\cancel{h^2}=(2m-1)^2`} />
      <TexAt x={PX} y={190} size={52} start={l(3, 0.1)} end={l(5, 0.4)} tex={`${col(QQ, 'q^2')}+\\cancel{h^2}=(2m+1)^2`} />
      <TexAt x={PX} y={275} size={50} start={l(3, 0.45)} tex={`${col(QQ, 'q^2')}-${col(PP, 'p^2')}=(4m^2+4m+1)`} />
      <TexAt x={PX + 150} y={350} size={50} start={l(3, 0.6)} tex={'-(4m^2-4m+1)'} />
      <TexAt x={PX + 150} y={425} size={56} start={l(3, 0.78)} tex={'=8m'} />
      <TexAt x={PX} y={515} size={52} start={l(4, 0.1)} tex={`${col(QQ, 'q^2')}-${col(PP, 'p^2')}=(q-p)(q+p)`} />
      <TexAt x={PX} y={595} size={52} start={l(4, 0.6)} tex={'q+p=2m'} />
      <TexAt x={PX + 400} y={595} size={52} start={l(5, 0.1)} tex={'(q-p)\\cdot2m=8m'} w={500} />
      <TexAt x={PX} y={675} size={56} start={l(5, 0.3)} tex={`${col(C.primary, 'q-p=4')}`} />
      <TexAt x={PX} y={110} size={50} start={l(5, 0.45)} tex={`2q=4+2m,\\ ${col(QQ, 'q=m+2')}`} w={900} />
      <TexAt x={PX} y={190} size={50} start={l(5, 0.55)} tex={`p=2m-q=${col(PP, 'm-2')}`} />
      <TexAt x={PX} y={755} size={52} start={l(5, 0.65)} tex={`${col(PP, 'p=m-2')},\\ \\ ${col(QQ, 'q=m+2')}`} />
      <NotToSize left />
    </>
  );
};

// ============================================================ sol1-solve
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const out = 1 - ease(f, l(4), 12);
  const inn = ease(f, l(4, 0.0), 14);
  const rowsEnd = l(4);
  const oy = 730, ox = 250, s = 48;
  const A: Pt = [ox, oy], H: Pt = [ox + 5 * s, oy], Cc: Pt = [ox + 5 * s, oy - 12 * s];
  return (
    <>
      <Svg>
        <g opacity={out}>
          <polygon points={[A, H, Cc].map((p) => p.join(',')).join(' ')} fill={PP} fillOpacity={0.14} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <RightMark t={H} a={A} b={Cc} k={26} />
          <Num x={H[0] + 60} y={mid(H, Cc)[1] + 18} o={1} color={HT}>45</Num>
          <Num x={mid(A, H)[0]} y={A[1] + 66} o={1} color={PP}>m − 2</Num>
          <Num x={mid(A, Cc)[0] - 150} y={mid(A, Cc)[1] - 10} o={1} color={C.ink}>2m − 1</Num>
        </g>
        <Fig sh={REAL} ox={190} oy={735} s={13} o={inn} circ={1} fill={0.08} lw={7}>
          {(g) => (
            <>
              <SideLab g={g} side={0} text="51" o={ease(f, l(4, 0.15), 10)} />
              <SideLab g={g} side={1} text="52" o={ease(f, l(4, 0.3), 10)} />
              <SideLab g={g} side={2} text="53" o={ease(f, l(4, 0.45), 10)} />
            </>
          )}
        </Fig>
      </Svg>
      <TexAt x={PX - 60} y={90} size={52} start={l(0, 0.4)} end={rowsEnd} tex={`${col(HT, '45')}^2+(${col(PP, 'm-2')})^2=(2m-1)^2`} />
      <TexAt x={PX - 90} y={185} size={48} start={l(1, 0.25)} end={rowsEnd} tex={`2025+m^2\\,\\cancel{-\\,4m}+4=4m^2\\,\\cancel{-\\,4m}+1`} />
      <TexAt x={PX - 60} y={285} size={52} start={l(2, 0.1)} end={rowsEnd} tex={'2025+4-1=4m^2-m^2'} />
      <TexAt x={PX - 60} y={375} size={56} start={l(2, 0.6)} end={rowsEnd} tex={'2028=3m^2'} />
      <TexAt x={PX - 60} y={480} size={56} start={l(3, 0.15)} end={rowsEnd} tex={'m^2=676=26\\times26'} />
      <TexAt x={PX - 60} y={575} size={64} start={l(3, 0.6)} end={rowsEnd} tex={`${col(C.primary, 'm=26')}`} />
      <TexAt x={PX - 40} y={250} size={80} start={l(4, 0.3)} end={l(4, 0.68)} tex={'51+52+53'} />
      <TexAt x={PX - 40} y={250} size={80} start={l(4, 0.68)} tex={'51+52+53=156'} />
      <Answer x={1560} y={620} value="E" start={l(4, 1)} chime={CHIME} />
      <NotToSize left end={l(4)} />
    </>
  );
};

// ============================================================ sol2-leftovers
const Leftovers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const chips = ['m − 1', 'm', 'm + 1'];
  return (
    <>
      <Svg>
        <Fig sh={MAIN} ox={170} oy={720} s={42}>
          {(g) => sideNames.map((t, k) => <SideLab key={k} g={g} side={k} text={t.replace('-', '−')} fs={50} />)}
        </Fig>
      </Svg>
      <Lbl x={800} y={90} size={72} start={l(0, 0.2)} color={C.violet}>Heron&apos;s formula</Lbl>
      <TexAt x={800} y={210} size={54} start={l(1, 0.3)} tex={'\\text{half the perimeter}=6m\\div2=3m'} />
      <TexAt x={800} y={310} size={54} start={l(2, 0.1)} tex={`3m-(2m+1)=${col(C.primary, 'm-1')}`} />
      <TexAt x={800} y={395} size={54} start={l(2, 0.6)} tex={`3m-2m=${col(C.primary, 'm')}`} />
      <TexAt x={800} y={480} size={54} start={l(3, 0.15)} tex={`3m-(2m-1)=${col(C.primary, 'm+1')}`} />
      {chips.map((c, k) => <Chip key={k} x={820 + k * 330} y={620} color={C.primary} solid start={l(3, 0.5 + 0.15 * k)} size={60}>{c}</Chip>)}
      <Lbl x={820} y={730} size={44} color={C.muted} start={l(3, 0.85)}>{f >= 0 ? 'the three leftovers' : ''}</Lbl>
    </>
  );
};

// ============================================================ sol2-solve
const Solve2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const X = 1100, w = 1700;
  return (
    <>
      <TexAt x={X} y={90} w={w} align="center" size={56} start={l(0, 0.4)} tex={'\\text{Area}^2=3m\\cdot(m-1)\\cdot m\\cdot(m+1)'} />
      <TexAt x={X} y={175} w={w} align="center" size={56} start={l(1, 0.2)} tex={`(${col(C.primary, '45m')})^2=2025m^2`} />
      <TexAt x={X} y={260} w={w} align="center" size={56} start={l(1, 0.6)} tex={'2025m^2=3m\\cdot(m-1)\\cdot m\\cdot(m+1)'} />
      <TexAt x={X} y={345} w={w} align="center" size={56} start={l(2, 0.1)} end={l(2, 0.6)} tex={'2025m^2=3m^2\\cdot(m-1)(m+1)'} />
      <TexAt x={X} y={345} w={w} align="center" size={56} start={l(2, 0.6)} tex={'2025\\cancel{m^2}=3\\cancel{m^2}\\cdot(m-1)(m+1)'} />
      <Chip x={1590} y={355} color={C.muted} start={l(2, 0.35)} size={40}>÷ 3m²</Chip>
      <TexAt x={X} y={430} w={w} align="center" size={56} start={l(2, 0.8)} tex={'675=(m-1)(m+1)'} />
      <TexAt x={X} y={515} w={w} align="center" size={56} start={l(3, 0.15)} tex={'675=m^2-1'} />
      <TexAt x={X} y={605} w={w} align="center" size={64} start={l(3, 0.6)} tex={`${col(C.primary, 'm^2=676')}`} />
      <Chip x={170} y={735} color={HT} solid start={l(4, 0.15)} size={44}>Heron: neat leftovers</Chip>
      <Chip x={900} y={735} color={CIRC} solid start={l(4, 0.5)} size={44}>Height: see it in a picture</Chip>
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; note: React.ReactNode; tag: number; children?: React.ReactNode }> = ({ x, y, start, tex, note, tag, children }) => (
  <>
    <Card x={x} y={y} w={870} h={260} start={start} border={C.red}>
      <div style={{ width: 800 }}>
        <span style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={56} color={C.red} /></span>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.ink, marginTop: 10, lineHeight: 1.25 }}>{note}</div>
      </div>
    </Card>
    {children}
    <Lbl x={x + 30} y={y + 268} size={48} color={C.red} start={tag}>{'r < 15'}</Lbl>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const tag = l(4, 0.4);
  return (
    <>
      <Trap x={60} y={120} start={l(0, 0.15)} tex={'\\text{A: }3\\times45=135'} note="45 is the height, not a side" tag={tag} />
      <Trap x={990} y={120} start={l(1, 0.15)} tex={'\\text{D: }3\\times51=153'} note={<>51 is the short side,<br />not the middle</>} tag={tag} />
      <Trap x={60} y={470} start={l(2, 0.15)} tex={'\\text{C: }10\\times15=150'} note="Not a real rule" tag={tag} />
      <Trap x={990} y={470} start={l(3, 0.15)} tex={'\\text{B: }3\\times(45+4)=147'} note="The middle side is not 49" tag={tag} />
      <Svg>
        <Fig sh={MAIN} ox={660} oy={360} s={17} lw={5} o={win(useCurrentFrame(), l(0, 0.3))} hgt={1} hdash>
          {(g) => <Num x={g.H[0] + 0 + g.P(g.H)[0] - g.H[0] + 36} y={mid(g.C, g.P(g.H))[1] + 16} o={1} color={HT} size={48}>45</Num>}
        </Fig>
        <Fig sh={REAL} ox={1600} oy={362} s={4.4} lw={5} o={win(useCurrentFrame(), l(1, 0.3))}>
          {(g) => <SideLab g={g} side={0} text="51" fs={48} color={C.red} />}
        </Fig>
      </Svg>
    </>
  );
};

// ============================================================ variant / try2
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={100} w={1100} variant />
    <Svg>
      <Fig sh={VAR} ox={230} oy={810} s={18} circ={1} fill={0.1} rad={[0, 0, 0]}>
        {(g) => <>
          <Seg p={g.I} q={g.P(g.T[0]!)} color={CIRC} w={7} />
          <R15 g={g} k={0} o={0} />
          <Num x={mid(g.I, g.P(g.T[0]!))[0] - 6} y={mid(g.I, g.P(g.T[0]!))[1] - 16} o={ease(useCurrentFrame(), at(scene, 0, 0.7), 10)} color={CIRC}>8</Num>
        </>}
      </Fig>
    </Svg>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={100} w={1100} variant />
    <Svg>
      <Fig sh={VAR} ox={230} oy={810} s={18} circ={1} fill={0.1}>
        {(g) => <>
          <Seg p={g.I} q={g.P(g.T[0]!)} color={CIRC} w={7} />
          <Num x={mid(g.I, g.P(g.T[0]!))[0] - 6} y={mid(g.I, g.P(g.T[0]!))[1] - 16} o={1} color={CIRC}>8</Num>
        </>}
      </Fig>
    </Svg>
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const real = f > l(5, 0.1);
  const labs = real ? ['26', '28', '30'] : ['2m − 2', '2m', '2m + 2'];
  const X = 900;
  return (
    <>
      <Svg>
        <Fig sh={VAR} ox={190} oy={760} s={22} circ={1} fill={0.08}>
          {(g) => labs.map((t, k) => <SideLab key={k} g={g} side={k} text={t} o={ease(f, k === 0 ? l(0, 0.1) : k === 1 ? l(0, 0.35) : l(0, 0.6), 10)} />)}
        </Fig>
      </Svg>
      <TexAt x={X} y={90} size={56} start={l(1, 0.3)} tex={`\\text{Area}=8\\cdot3m=${col(C.primary, '24m')}`} />
      {['m-2', 'm', 'm+2'].map((c, k) => <Chip key={k} x={X + k * 250} y={190} color={C.primary} solid size={52} start={l(2, 0.45 + 0.15 * k)}><Tex tex={c} size={52} color="#fff" /></Chip>)}
      <TexAt x={X} y={300} size={50} start={l(3, 0.1)} tex={'(24m)^2=3m\\cdot(m-2)\\cdot m\\cdot(m+2)'} />
      <TexAt x={X} y={385} size={52} start={l(3, 0.45)} tex={'576m^2=3m^2(m^2-4)'} />
      <TexAt x={X} y={470} size={52} start={l(3, 0.75)} tex={'192=m^2-4'} />
      <TexAt x={X} y={565} size={56} start={l(4, 0.15)} tex={'m^2=196'} />
      <TexAt x={X} y={650} size={60} start={l(4, 0.55)} tex={`${col(C.primary, 'm=14')}`} />
      <TexAt x={X} y={745} size={64} start={l(5, 0.25)} end={l(5, 0.78)} tex={'26+28+30'} />
      <TexAt x={X} y={745} size={64} start={l(5, 0.78)} tex={'26+28+30=84'} />
      <Answer x={1700} y={640} value="84" start={l(5, 0.85)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t = ease(f, l(0, 0.5), 16);
  return (
    <>
      <Svg>
        <Fig sh={REAL} ox={110} oy={780} s={14} circ={1} fill={0.06} lw={7} tint={[0.2 * t, 0.2 * t, 0.2 * t]} rad={[t, t, t]} />
      </Svg>
      <TexAt x={PX + 20} y={150} size={62} start={l(0, 0.3)} tex={`\\text{Area}=\\dfrac12\\cdot\\text{perimeter}\\cdot${col(CIRC, 'r')}`} />
      <Card x={PX + 20} y={360} w={840} start={l(1, 0.3)} border={C.violet}><Tex tex={'\\dfrac12\\cdot6m\\cdot15=\\dfrac12\\cdot2m\\cdot h'} size={52} /></Card>
      <Card x={PX + 20} y={520} w={840} start={l(1, 0.65)} border={C.primary}><Tex tex={'(45m)^2=\\text{Heron}'} size={52} /></Card>
      <SignOff start={l(2, 0.05)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-names': Names, 'sol1-height': Height, 'sol1-split': Split, 'sol1-solve': Solve,
  'sol2-leftovers': Leftovers, 'sol2-solve': Solve2, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the triangle, the circle lightly filled, one radius to the left side marked 15. No height, no side numbers. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only one', <span key="a" style={{ color: C.red }}>clue?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560" style={{ overflow: 'visible' }}>
      <Fig sh={MAIN} ox={30} oy={540} s={44} circ={1} fill={0.18} lw={9} rad={[1, 0, 0]}>
        {(g) => {
          const m = mid(g.I, g.P(g.T[0]!));
          return <Num x={m[0] + 14} y={m[1] - 34} o={1} color={C.ink} size={72}>15</Num>;
        }}
      </Fig>
    </svg>
  </ThumbFrame>
);
