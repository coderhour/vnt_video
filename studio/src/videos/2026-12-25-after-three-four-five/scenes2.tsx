import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, figPts, Lbl, Mk, small, Squares, Svg, TexAt, win } from './parts';

const L = at;

// ============================================================ sol1-hunt
const ROWS: [number, number, boolean][] = [[2, 1, true], [8, 9, true], [18, 16, false], [32, 36, false], [50, 49, true], [72, 64, false], [98, 100, false], [128, 121, false], [162, 169, false], [200, 196, false], [242, 256, false], [288, 289, true]];
export const SolHunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const fig = small(14, 90, 640);
  const fp = figPts(fig);
  // when each row gets its verdict
  const when = [l(4, 0.55), l(4, 0.8), l(5, 0.2), l(5, 0.4), l(5, 0.85), ...[0, 1, 2, 3, 4, 5].map((k) => l(6, 0.05 + k * 0.1)), l(6, 0.88)];
  const hits = ROWS.reduce((n, r, i) => n + (r[2] && f >= when[i] ? 1 : 0), 0);
  const tab = win(f, l(4, 0));
  return (
    <>
      <Svg><Squares fig={fig} /></Svg>
      {[['p', 0, 8, C.amber], ['k', 8, 20, C.violet], ['p + 1', 20, 29, C.amber]].map(([t, a, b, col], i) => (
        <Lbl key={i} x={fp.X(((a as number) + (b as number)) / 2)} y={fig.oy + 8} w={140} align="center" size={44} color={col as string} start={l(1, 0.5) + i * 4} end={l(4, 0)}>{t as string}</Lbl>
      ))}
      <Chip x={600} y={118} color={C.violet} size={48} start={l(0, 0.1)} end={l(4, 0)}>2y² next to x² ?</Chip>
      <TexAt x={600} y={210} w={1200} size={52} align="left" start={l(1, 0.4)} end={l(4, 0)} tex={'\\text{hyp}=p+k+(p+1)'} />
      <TexAt x={600} y={290} w={1200} size={52} align="left" start={l(2, 0.1)} end={l(4, 0)} tex={'k^2=2p(p+1)>p^2,\\ \\text{so } k>p'} />
      <TexAt x={600} y={370} w={1200} size={52} align="left" start={l(2, 0.5)} end={l(4, 0)} tex={'3p<\\text{hyp}<1000,\\ \\ p\\le333'} />
      <TexAt x={600} y={460} w={1200} size={52} align="left" start={l(3, 0.25)} end={l(4, 0)} tex={'2\\cdot13^2=338\\ \\times'} />
      <Lbl x={600} y={540} w={1200} size={42} color={C.red} start={l(3, 0.5)} end={l(4, 0)}>p would be at least 337</Lbl>
      {/* table */}
      {ROWS.map(([v, s, hit], i) => {
        const col = Math.floor(i / 6), r = i % 6;
        const x = 600 + col * 640, y = 190 + r * 92;
        const t = win(f, when[i]);
        const verdict = f >= when[i];
        const color = verdict ? (hit ? C.green : C.muted) : C.ink;
        const o = tab * (verdict && !hit ? 0.55 : 1);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: 520, height: 74, opacity: o, borderRadius: 20, background: verdict && hit ? 'rgba(33,196,93,0.16)' : '#fff', border: `4px solid ${verdict && hit ? C.green : C.line}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', boxSizing: 'border-box', fontSize: 50, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
              <span style={{ color: C.violet, width: 120 }}>{v}</span><span style={{ color: C.muted, fontSize: 40 }}>vs</span><span style={{ width: 120 }}>{s}</span>
              {verdict && <span style={{ marginLeft: 'auto', fontSize: 44, opacity: t > 0 ? 1 : 0 }}>{hit ? '✓' : '✕'}</span>}
            </div>
          </div>
        );
      })}
      <Lbl x={600} y={140} w={520} size={34} color={C.muted} start={l(4, 0.05)}>doubled square vs. nearest square</Lbl>
      <Chip x={1240} y={92} color={C.green} solid size={52} start={l(4, 0.1)}>hits: {hits}</Chip>
    </>
  );
};

// ============================================================ sol1-build
const BUILD: [string, string, string, string, number][] = [
  ['1, 2', 'k^2=4,\\ k=2', '3,\\ 4', '5', 1],
  ['8, 9', 'k^2=144,\\ k=12', '20,\\ 21', '29', 2],
  ['49, 50', 'k^2=4900,\\ k=70', '119,\\ 120', '169', 3],
  ['288, 289', 'k^2=166464,\\ k=408', '696,\\ 697', '985', 4],
];
const COLX = [80, 340, 940, 1400];
export const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const fm = ['\\text{short leg}=p+k', '\\text{long leg}=\\text{short}+1', '\\text{hyp}=p+k+(p+1)', 'k^2=2p(p+1)'];
  return (
    <>
      {fm.map((t, i) => <TexAt key={i} x={100 + (i % 2) * 880} y={120 + Math.floor(i / 2) * 80} w={860} size={48} align="left" start={l(0, 0.1 + i * 0.12)} tex={t} />)}
      {['neighbors', 'k', 'legs', 'hypotenuse'].map((h, i) => <Lbl key={h} x={COLX[i]} y={330} w={420} size={38} color={C.muted} start={l(0, 0.5)}>{h}</Lbl>)}
      <Svg><line x1={80} y1={385} x2={1640} y2={385} stroke={C.line} strokeWidth={4} /></Svg>
      {BUILD.map((r, i) => {
        const st = l(i + 1, 0.1);
        const y = 410 + i * 90;
        return (
          <div key={i}>
            <Lbl x={COLX[0]} y={y} w={240} size={48} color={C.amber} start={st}>{r[0]}</Lbl>
            <TexAt x={COLX[1]} y={y} w={560} size={48} align="left" start={st + 6} tex={r[1]} />
            <TexAt x={COLX[2]} y={y} w={440} size={52} align="left" start={st + 14} tex={r[2]} />
            <TexAt x={COLX[3]} y={y} w={200} size={52} align="left" start={st + 20} tex={`\\color{#21c45d}${r[3]}`} />
          </div>
        );
      })}
      <Lbl x={COLX[3]} y={790} w={400} size={46} color={C.green} start={l(5, 0.3)}>985 &lt; 1000</Lbl>
      <Mk x={COLX[3] + 270} y={790} ok start={l(5, 0.4)} size={48} />
      <Answer x={1740} y={520} value="4" start={l(5, 0.92)} chime={CHIME} />
      <Chip x={1600} y={690} color={C.green} solid size={44} start={l(5, 0.95)}>choice C</Chip>
    </>
  );
};

// ============================================================ sol2-ladder
const LAD: [number, number][] = [[1, 1], [3, 2], [7, 5], [17, 12]];
const CX = [300, 620, 940, 1260];
export const SolLadder: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const y0 = 250, dy = 100;
  const yy = (r: number) => y0 + r * dy;
  return (
    <>
      {['x', 'y', 'x²', '2y²'].map((h, i) => <Lbl key={h} x={CX[i] - 100} y={150} w={200} align="center" size={50} color={C.muted} start={l(0, 0.1)}>{h}</Lbl>)}
      {LAD.map(([x, y], r) => (
        <div key={r}>
          {[`${x}`, `${y}`, `${x * x}`, `${2 * y * y}`].map((t, i) => (
            <Lbl key={i} x={CX[i] - 100} y={yy(r)} w={200} align="center" size={60} color={i === 0 || i === 2 ? C.green : C.violet} start={l(0, 0.25 + r * 0.15)}>{t}</Lbl>
          ))}
        </div>
      ))}
      <Svg>
        {([[2, 0, 1, 0.1, 2], [2, 1, 1, 0.1, 2], [3, 1, 1, 0.1, 2], [2, 0, 2, 0.1, 3], [2, 1, 2, 0.1, 3], [3, 0, 2, 0.1, 3]] as const).map(([r, c, ln], k) => (
          <rect key={k} x={CX[c] - 170} y={yy(r) - 6} width={140} height={84} rx={18} fill="none" stroke={ln === 1 ? C.violet : C.green} strokeWidth={6} opacity={ease(f, l(ln, 0.1), 10) * (1 - ease(f, l(ln + 1, 0), 10) * (ln === 1 ? 1 : 0))} />
        ))}
      </Svg>
      <Chip x={1450} y={yy(2) + 10} color={C.violet} size={42} start={l(1, 0.15)}>new y = x + y</Chip>
      <TexAt x={1480} y={yy(3) + 20} w={500} size={52} align="left" start={l(1, 0.55)} end={l(2, 0)} tex={'7+5=12'} />
      <Chip x={1450} y={yy(2) - 90} color={C.green} size={42} start={l(2, 0.15)}>new x = x + 2y</Chip>
      <TexAt x={1400} y={yy(3) + 20} w={600} size={52} align="left" start={l(2, 0.55)} tex={'7+5+5=17'} />
    </>
  );
};

// ============================================================ sol2-why
export const SolWhy: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const C5 = [140, 260, 400, 560, 700];
  const rows: [string, string, string, string, string][] = [['1', '1', '1', '2', '-1'], ['3', '2', '9', '8', '+1'], ['7', '5', '49', '50', '-1'], ['17', '12', '289', '288', '+1'], ['41', '29', '1681', '1682', '-1']];
  const h = ['x', 'y', 'x²', '2y²', 'gap'];
  return (
    <>
      {h.map((t, i) => <Lbl key={t} x={C5[i] - 60} y={130} w={120} align="center" size={44} color={C.muted} start={0}>{t === 'gap' ? 'x²−2y²' : t}</Lbl>)}
      {rows.slice(0, 4).map((r, ri) => r.map((t, i) => (
        <Lbl key={`${ri}-${i}`} x={C5[i] - 60} y={200 + ri * 80} w={120} align="center" size={48} color={i === 4 ? (t[0] === '+' ? C.green : C.red) : C.ink} start={i === 4 ? l(0, 0.8) + ri * 5 : 0}>{i === 4 ? t.replace('-', '−') : t}</Lbl>
      )))}
      {rows[4].map((t, i) => <Lbl key={i} x={C5[i] - 60} y={520} w={120} align="center" size={48} color={i === 4 ? C.red : C.primary} start={l(2, 0.15) + i * 4}>{i === 4 ? '−1' : t}</Lbl>)}
      <TexAt x={900} y={150} w={980} size={50} align="left" start={l(0, 0.25)} end={l(1, 0.1)} tex={'(x+2y)^2-2(x+y)^2'} />
      <TexAt x={900} y={240} w={980} size={48} align="left" start={l(0, 0.45)} end={l(1, 0.1)} tex={'=x^2+4xy+4y^2-2x^2-4xy-2y^2'} />
      <TexAt x={900} y={330} w={980} size={50} align="left" start={l(0, 0.65)} end={l(1, 0.1)} tex={'=-(x^2-2y^2)'} />
      <Lbl x={900} y={430} w={980} size={40} color={C.muted} start={l(0, 0.8)} end={l(1, 0.1)}>the gap flips sign: −1, +1, −1, +1</Lbl>
      <Chip x={900} y={150} color={C.red} size={48} start={l(1, 0.2)} end={l(2, 0)}>old y = x − y</Chip>
      <Chip x={900} y={240} color={C.red} size={48} start={l(1, 0.3)} end={l(2, 0)}>old x = 2y − x</Chip>
      <TexAt x={900} y={330} w={980} size={50} align="left" start={l(1, 0.4)} end={l(2, 0)} tex={'(17,12)\\to(7,5)\\to(3,2)\\to(1,1)'} />
      <Lbl x={900} y={430} w={980} size={38} color={C.muted} start={l(1, 0.65)} end={l(2, 0)}>for y ≥ 2, x is between y and 2y,</Lbl>
      <Lbl x={900} y={480} w={980} size={38} color={C.muted} start={l(1, 0.65)} end={l(2, 0)}>so both stay positive</Lbl>
      <TexAt x={900} y={110} w={980} size={48} align="left" start={l(3, 0.1)} tex={'2m^2=x^2\\cdot 2y^2,\\ m=xy'} />
      <TexAt x={900} y={190} w={980} size={50} align="left" start={l(3, 0.25)} tex={'k=2xy=2\\cdot41\\cdot29=2378'} />
      <TexAt x={900} y={280} w={980} size={48} align="left" start={l(3, 0.45)} tex={'1681+2378+1682=5741\\ \\times'} />
      <Chip x={900} y={370} color={C.green} size={48} start={l(3, 0.8)}>still 4 triangles ✓</Chip>
      <Card x={900} y={470} w={460} border={C.amber} start={l(4, 0.3)} size={40}><div style={{ textAlign: 'center' }}>Hunt: small limit</div></Card>
      <Card x={1400} y={470} w={460} border={C.violet} start={l(4, 0.6)} size={40}><div style={{ textAlign: 'center' }}>Ladder: huge limit</div></Card>
    </>
  );
};
