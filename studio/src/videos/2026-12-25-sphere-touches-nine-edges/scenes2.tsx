import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Chip, CHIME, G, Lbl, lerp3, mkPj, Prism, PT, SIDE, Svg, TexAt, VT, win, XC, YC, ZC, DEG } from './parts';

const L = at;
const R3 = Math.sqrt(3);
type P2 = [number, number];
const rt2 = (t: P2, a: P2, b: P2, k = 28, o = 1, c = C.red) => {
  const da = [a[0] - t[0], a[1] - t[1]], db = [b[0] - t[0], b[1] - t[1]];
  const na = Math.hypot(da[0], da[1]), nb = Math.hypot(db[0], db[1]);
  const A = [t[0] + (da[0] / na) * k, t[1] + (da[1] / na) * k], B = [A[0] + (db[0] / nb) * k, A[1] + (db[1] / nb) * k], D = [t[0] + (db[0] / nb) * k, t[1] + (db[1] / nb) * k];
  return <polyline points={`${A} ${B} ${D}`} fill="none" stroke={c} strokeWidth={5} opacity={o} />;
};
const ln = (a: P2, b: P2, c: string, w = 8, o = 1, dash?: string, p = 1) => <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={c} strokeWidth={w} opacity={o} strokeLinecap="round" strokeDasharray={dash} />;
const tk2 = (a: P2, b: P2, o = 1) => {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(d[0], d[1]), p = [-d[1] / n, d[0] / n];
  return <line x1={m[0] - 15 * p[0]} y1={m[1] - 15 * p[1]} x2={m[0] + 15 * p[0]} y2={m[1] + 15 * p[1]} stroke={C.ink} strokeWidth={7} opacity={o} />;
};

// ============================================================ sol1-volume
export const SolVolume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Pp: P2 = [180, 690], Qp: P2 = [720, 690], Rp: P2 = [450, 222], H: P2 = [450, 690];
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const g: G = { cx: 1300, cy: 470, s: 80 };
  const pj = mkPj(g);
  const sweep = ease(f, l3 + 10, 70);
  const left = win(f, 0, l3);
  return (
    <>
      <Svg>
        <g opacity={left}>
          <polygon points={`${Pp} ${Qp} ${Rp}`} fill={C.violet} fillOpacity={0.16 * ease(f, l2 + 30, 14)} stroke="#333" strokeWidth={8} strokeLinejoin="round" />
          {ln(Rp, H, C.ink, 6, ease(f, l1, 10), '12 10')}
          {rt2(H, Pp, Rp, 30, ease(f, l1 + 8, 8))}
        </g>
        <g opacity={ease(f, l3, 10)}>
          <Prism g={g} ball={0.7} edge={() => ({ c: '#333', w: 7 })}>
            {(p) => {
              const poly = [0, 1, 2].map((i) => p(lerp3(VT[i], VT[i + 3], sweep)).join(',')).join(' ');
              return <polygon points={poly} fill={C.primary} fillOpacity={0.35} stroke={C.primary} strokeWidth={8} />;
            }}
          </Prism>
        </g>
      </Svg>
      <Lbl x={215} y={440} w={80} size={64} color={C.red} start={0} end={l3} align="center">6</Lbl>
      <Lbl x={645} y={440} w={80} size={64} color={C.red} start={0} end={l3} align="center">6</Lbl>
      <Lbl x={450} y={745} w={80} size={64} color={C.red} start={0} end={l3} align="center">6</Lbl>
      <Lbl x={315} y={695} w={80} size={56} color={C.ink} start={L(scene, 0, 0.7)} end={l3} align="center">3</Lbl>
      <Lbl x={585} y={695} w={80} size={56} color={C.ink} start={L(scene, 0, 0.8)} end={l3} align="center">3</Lbl>
      <TexAt x={285} y={560} w={200} size={60} start={L(scene, 1, 0.75)} end={l3} color={C.primary} align="left" tex="3\sqrt3" bg />
      <TexAt x={1420} y={150} w={800} size={68} start={l1 + 10} end={l3} tex="6^2-3^2=27" />
      <TexAt x={1420} y={260} w={800} size={68} start={L(scene, 1, 0.6)} end={l3} tex="\sqrt{27}=3\sqrt3" />
      <TexAt x={1420} y={400} w={880} size={68} start={l2 + 20} end={l3} tex="\dfrac12\cdot6\cdot3\sqrt3=9\sqrt3" />
      <Lbl x={1420} y={540} w={600} size={48} color={C.violet} align="center" start={L(scene, 2, 0.8)} end={l3}>the base area</Lbl>
      <TexAt x={480} y={300} w={860} size={76} start={L(scene, 3, 0.33)} tex="9\sqrt3\cdot6\phantom{=54\sqrt3}" />
      <TexAt x={480} y={300} w={860} size={76} start={L(scene, 3, 0.68)} tex="\textcolor{transparent}{9\sqrt3\cdot6}=54\sqrt3" />
      <Lbl x={1630} y={440} w={280} size={52} color={C.primary} start={l3 + 40}>height 6</Lbl>
      <Answer x={480} y={620} value="C" start={L(scene, 3, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-above
const TOPG = (cx: number, cy: number, s: number): G => ({ cx, cy, s, az: 0, el: 90 * DEG });
const TOUCH: Record<string, [number, number]> = { PQ: [0, -R3], QR: [1.5, R3 / 2], PR: [-1.5, R3 / 2] };
const HALVES: [number, string][] = [[0, 'PQ'], [1, 'PQ'], [1, 'QR'], [2, 'QR'], [2, 'PR'], [0, 'PR']];
export const SolAbove: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const t = ease(f, 6, 80);
  const i = (a: number, b: number) => interpolate(t, [0, 1], [a, b], clamp);
  const g: G = { cx: i(1340, 1250), cy: i(470, 500), s: i(85, 100), az: i(20 * DEG, 0), el: i(20 * DEG, 90 * DEG) };
  const pj = mkPj(g);
  const S = g.s;
  const Ap = (k: number): P2 => pj(VT[k]);
  const O: P2 = pj([0, 0, 0]);
  const Tp = (n: string): P2 => [g.cx + S * TOUCH[n][0], g.cy - S * TOUCH[n][1]];
  const glow = ease(f, l2 + 30, 14);
  const corners = [0, 1, 2];
  const cornersOf: Record<string, number[]> = { PQ: [0, 1], QR: [1, 2], PR: [2, 0] };
  const hOrder = HALVES.map(([c, n]) => ({ c, n }));
  const small = ease(f, l3 + 40, 20);
  return (
    <>
      <Svg>
        <Prism g={g} ball={1 + 2.5 * glow} edge={() => ({ c: '#333', w: 8, o: ease(f, 0, 1) })} />
        {corners.map((k) => <circle key={k} cx={Ap(k)[0]} cy={Ap(k)[1]} r={16} fill={C.red} stroke="#fff" strokeWidth={3} opacity={ease(f, l1 + 24 + 6 * k, 8)} />)}
        {corners.map((k) => ln(O, Ap(k), C.primary, 7, ease(f, l2 + 14 + 14 * k, 10)))}
        <circle cx={g.cx} cy={g.cy} r={S * R3} fill="none" stroke={C.violet} strokeWidth={8} opacity={small} />
        {Object.keys(TOUCH).map((n, k) => <circle key={n} cx={Tp(n)[0]} cy={Tp(n)[1]} r={13} fill={C.primary} stroke="#fff" strokeWidth={3} opacity={ease(f, l3 + 60 + 8 * k, 8)} />)}
        <circle cx={O[0]} cy={O[1]} r={12} fill={C.ink} opacity={ease(f, l4, 8)} />
        {Object.keys(TOUCH).map((n, k) => <g key={n}>{ln(O, Tp(n), C.violet, 7, ease(f, l4 + 14 + 10 * k, 10))}{rt2(Tp(n), O, pj(VT[cornersOf[n][0]]), 28, ease(f, l4 + 26 + 10 * k, 8))}</g>)}
        {hOrder.map(({ c, n }, k) => <polygon key={k} points={`${O} ${Ap(c)} ${Tp(n)}`} fill={k % 2 ? C.amber : C.violet} fillOpacity={0.3} opacity={win(f, l5 + 12 + 24 * k)} />)}
        {hOrder.map(({ c, n }, k) => <g key={k} opacity={ease(f, l6 + 12 + 6 * k, 8)}>{ln(Ap(c), Tp(n), '#333', 8)}{tk2(Ap(c), Tp(n))}</g>)}
        <g opacity={ease(f, l3, 10) * (1 - ease(f, l5, 10))}>
          <circle cx={400} cy={380} r={150} fill={C.primary} fillOpacity={0.1} stroke={C.primary} strokeWidth={6} />
          <ellipse cx={400} cy={510} rx={75} ry={22} fill={C.violet} fillOpacity={0.25} stroke={C.violet} strokeWidth={6} />
        </g>
      </Svg>
      <Lbl x={290} y={555} w={220} size={46} color={C.violet} align="center" start={l3 + 10} end={l5}>floor slice</Lbl>
      <Lbl x={290} y={160} w={220} size={46} color={C.primary} align="center" start={l3 + 4} end={l5}>sphere</Lbl>
      <PT pj={pj} p={VT[0]} dx={-40} dy={16} size={56} w={80} start={l1 + 30}>P</PT>
      <PT pj={pj} p={VT[1]} dx={40} dy={16} size={56} w={80} start={l1 + 30}>Q</PT>
      <PT pj={pj} p={VT[2]} dx={0} dy={-40} size={56} w={80} start={l1 + 30}>R</PT>
      <Lbl x={70} y={620} w={800} size={48} color={C.primary} start={l5 + 30}>long side = big radius</Lbl>
      <Lbl x={70} y={700} w={800} size={48} color={C.violet} start={l5 + 60}>short side = small radius</Lbl>
      <TexAt x={g.cx} y={g.cy + S * R3 + 22} w={100} size={64} color={C.red} start={l6 + 70} tex="6" />
      <TexAt x={g.cx + 3 * S * 0.5 + 95} y={g.cy - S * 2.0} w={100} size={64} color={C.red} start={l6 + 80} tex="6" />
      <TexAt x={g.cx - 3 * S * 0.5 - 95} y={g.cy - S * 2.0} w={100} size={64} color={C.red} start={l6 + 90} tex="6" />
    </>
  );
};

// ============================================================ sol2-height
export const SolHeight2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const g = TOPG(500, 520, 95);
  const pj = mkPj(g);
  const S = 95;
  const A = (k: number): P2 => pj(VT[k]);
  const O: P2 = pj([0, 0, 0]);
  const M: P2 = [500, 520 + S * R3];
  const topV = win(f, 0, l3);
  const tri = [[0, 1, C.violet], [1, 2, C.amber], [2, 0, C.blue]] as const;
  // side view: scale 100, centre O' at (410, 500)
  const s2 = 100, O2: P2 = [410, 500];
  const q = (x: number, y: number): P2 => [O2[0] + s2 * x, O2[1] - s2 * y];
  const side = ease(f, l3, 14);
  const cen: P2[] = [pj([-1, -R3 / 3, 0]).map((v) => v) as P2, pj([1, -R3 / 3, 0]) as P2, pj([0, 2 * R3 / 3, 0]) as P2];
  void cen;
  const cent = (a: number, b: number): P2 => { const pa = A(a), pb = A(b); return [(pa[0] + pb[0] + O[0]) / 3, (pa[1] + pb[1] + O[1]) / 3]; };
  return (
    <>
      <Svg>
        <g opacity={topV}>
          <Prism g={g} ball={0.8} edge={() => ({ c: '#333', w: 7 })} />
          {tri.map(([a, b, c], k) => <polygon key={k} points={`${O} ${A(a)} ${A(b)}`} fill={c} fillOpacity={0.22 * ease(f, L(scene, 0, 0.2 + 0.25 * k), 10)} />)}
          {ln(A(2), M, C.ink, 6, ease(f, L(scene, 0, 0.8), 10), '12 10')}
          {ln(O, M, C.primary, 11, ease(f, l1 + 40, 10))}
          <g opacity={ease(f, L(scene, 1, 0.1), 10)} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round"><path d={`M850,${A(2)[1]} h20 M860,${A(2)[1]} V${M[1]} M850,${M[1]} h20`} /></g>
          {ln(M, A(0), C.amber, 10, ease(f, l2 + 4, 10))}
          {ln(O, A(0), C.ink, 7, ease(f, l2 + 20, 10), '12 10')}
          {rt2(M, O, A(0), 28, ease(f, l2 + 30, 8))}
          <circle cx={O[0]} cy={O[1]} r={11} fill={C.ink} />
        </g>
        <g opacity={side}>
          <rect x={q(-R3, 0)[0]} y={q(0, 3)[1]} width={s2 * 3 * R3} height={6 * s2} fill="#fff" fillOpacity={0.5} stroke="#333" strokeWidth={8} />
          <circle cx={O2[0]} cy={O2[1]} r={s2 * 2 * R3} fill={C.primary} fillOpacity={0.09} stroke={C.primary} strokeWidth={6} />
          {ln(O2, q(-R3, -3), C.ink, 8, ease(f, l3 + 20, 10))}
          {ln(q(0, -3), q(-R3, -3), C.amber, 10, ease(f, l3 + 50, 10))}
          {ln(O2, q(0, -3), C.violet, 10, ease(f, l4, 10))}
          {rt2(q(0, -3), O2, q(-R3, -3), 26, ease(f, l4 + 6, 8))}
          {ln(O2, q(0, 3), C.violet, 10, ease(f, l5 + 10, 10))}
          {ln(q(0, 3), q(-R3, 3), C.amber, 8, ease(f, l5 + 10, 10))}
          {ln(O2, q(-R3, 3), C.ink, 6, ease(f, l5 + 10, 10), '12 10')}
          <circle cx={O2[0]} cy={O2[1]} r={11} fill={C.ink} />
          <g opacity={ease(f, l5 + 40, 12)} stroke={C.red} strokeWidth={7} fill="none" strokeLinecap="round">
            <path d={`M${q(R3, 3)[0] + 34},${q(0, 3)[1]} h16 V${q(0, -3)[1]} h-16`} />
          </g>
        </g>
      </Svg>
      {tri.map(([a, b], k) => { const c = cent(a, b); return <TexAt key={k} x={c[0] + (k === 0 ? -85 : 0)} y={c[1] - (k === 0 ? 30 : 44)} w={140} size={k === 0 ? 48 : 60} start={L(scene, 0, 0.3 + 0.25 * k)} end={l2} color={C.ink} tex={k === 0 ? "1/3" : "\\dfrac13"} />; })}
      <TexAt x={880} y={420} w={160} size={56} start={L(scene, 1, 0.1)} end={l3} align="left" color={C.ink} tex="3\sqrt3" />
      <TexAt x={580} y={575} w={140} size={60} start={l1 + 50} end={l3} color={C.primary} tex="\sqrt3" />
      <TexAt x={357} y={725} w={100} size={56} start={L(scene, 2, 0.15)} end={l3} color={C.amber} tex="3" />
      <TexAt x={365} y={505} w={200} size={52} start={L(scene, 2, 0.75)} end={l3} color={C.ink} align="center" tex="\sqrt{12}" />
      <TexAt x={q(-R3 / 2, -3)[0]} y={q(0, -3)[1] + 16} w={200} size={56} start={l3 + 56} color={C.amber} tex="\sqrt3" />
      <TexAt x={150} y={590} w={200} size={56} start={l3 + 26} color={C.ink} tex="\sqrt{12}" />
      <TexAt x={q(0, -1.5)[0] + 45} y={q(0, -1.5)[1] - 40} w={80} size={60} start={l4 + 14} color={C.violet} tex="3" />
      <TexAt x={q(0, 1.5)[0] + 45} y={q(0, 1.5)[1] - 40} w={80} size={60} start={l5 + 20} color={C.violet} tex="3" />
      <TexAt x={q(R3, 0)[0] + 130} y={q(0, 0)[1] - 44} w={100} size={68} start={l5 + 50} color={C.red} tex="6" />
      <TexAt x={1440} y={150} w={880} size={62} start={L(scene, 1, 0.45)} end={l3} tex="\dfrac13\cdot3\sqrt3=\sqrt3" />
      <TexAt x={1440} y={320} w={880} size={60} start={L(scene, 2, 0.3)} end={l3} tex="(\sqrt3)^2+3^2=3+9=12" />
      <TexAt x={1440} y={440} w={880} size={62} start={L(scene, 2, 0.8)} end={l3} tex="\text{radius}=\sqrt{12}" />
      <TexAt x={1440} y={200} w={880} size={68} start={l4 + 18} tex="12-3=9" />
      <TexAt x={1440} y={310} w={880} size={68} start={l4 + 54} tex="\sqrt9=3" />
      <TexAt x={1440} y={430} w={880} size={68} start={l5 + 50} tex="3+3=6" color={C.red} />
      <TexAt x={1440} y={560} w={880} size={68} start={l6 + 10} tex="9\sqrt3\cdot6=54\sqrt3" />
      <Answer x={1770} y={330} value="C" start={L(scene, 6, 0.46)} chime={CHIME} />
      <Chip x={1010} y={770} color={C.violet} size={36} start={L(scene, 6, 0.55)}>Need the sphere's size too? Use Solution 2</Chip>
    </>
  );
};
void [SIDE, XC, YC, ZC];
