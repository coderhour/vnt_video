import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Brace, Card, Chain, chainPos, Chip, CRow, F, Lab, PALE, Spyglass, Zero, type TileS } from './kit';
import { AMB, CHIME, GRN, Mk, VIO, cl, tD, tG, tK, tK1 } from './parts';

const KK = `{\\color{#7b61ff}k}`;
const KP = `{\\color{#f59f0a}k+1}`;
export const FORMULA = `\\dfrac{1}{${KK}(${KP})}`;
const Chime: React.FC<{ t: number }> = ({ t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const vi = (s: string) => cl('#7b61ff', s);
const am = (s: string) => cl('#f59f0a', s);

// =====================================================================================
// Intro: Figure H, the filling bar
const BX = (n: number) => 160 + (1600 * n) / (n + 1);
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = [0, 0.1, 0.19, 0.27, 0.33, 0.39].map((t) => at(scene, 0, t));
  const slow = 0.5 + 0.5 * ease(f, 2, 16) + [1, 2, 3, 4, 5].reduce((a, j) => a + ease(f, t2[j], 8), 0);
  const tr = at(scene, 0, 0.44);
  const race = 6 * Math.pow(999 / 6, ease(f, tr, Math.round(scene.lines[0].frames * 0.5)));
  const n = Math.min(999, f >= tr ? Math.max(slow, race) : slow);
  const nI = Math.min(999, Math.max(1, Math.ceil(n - 0.001)));
  const segN = 8;
  const segs = Array.from({ length: segN }, (_, i) => {
    const k = i + 1;
    const p = Math.max(0, Math.min(1, n - i));
    const x0 = BX(i);
    const x1 = BX(k);
    return { k, x0: i === 0 ? 160 : x0, w: (x1 - (i === 0 ? 160 : x0)) * p };
  });
  const xEnd = n <= segN ? 0 : BX(n);
  const full = n >= 999;
  const lab = (k: number, x0: number, x1: number, tex: string) => (
    <Lab key={k} x={(x0 + x1) / 2} y={515} start={t2[k - 1] + 4} tex={tex} size={44} color={k % 2 ? VIO : AMB} />
  );
  const gapO = F(f, at(scene, 1, 0.25), 12);
  const res = F(f, at(scene, 1, 0.55), 10);
  const ttl = pop(f, at(scene, 1, 0.82));
  return (
    <>
      <CRow
        y={178}
        size={76}
        toks={[
          { tex: '\\dfrac12+\\dfrac16+\\dfrac1{12}+\\cdots+\\dfrac{1}{999\\cdot1000}' },
          { tex: '=\\dfrac{999}{1000}', at: at(scene, 1, 0.55), color: C.green, pop: true },
        ]}
      />
      <Stage>
        <defs>
          <pattern id="mixp" width={8} height={10} patternUnits="userSpaceOnUse">
            <rect width={4} height={10} fill="rgba(123,97,255,0.45)" />
            <rect x={4} width={4} height={10} fill="rgba(245,159,10,0.45)" />
          </pattern>
          <clipPath id="zc">
            <circle cx={1600} cy={730} r={105} />
          </clipPath>
        </defs>
        {segs.map((s) => (s.w > 0.5 ? <rect key={s.k} x={s.x0} y={470} width={s.w} height={90} fill={s.k % 2 ? 'rgba(123,97,255,0.35)' : 'rgba(245,159,10,0.35)'} stroke="#333" strokeWidth={2} /> : null))}
        {xEnd > 0 && <rect x={BX(segN)} y={470} width={Math.max(0, xEnd - BX(segN))} height={90} fill="url(#mixp)" />}
        <rect x={160} y={470} width={1600} height={90} fill="none" stroke="#333" strokeWidth={3} />
        {full && <rect x={BX(999)} y={470} width={1760 - BX(999)} height={90} fill="rgba(33,196,93,0.45)" opacity={gapO} />}
        {/* zoom inset on the right end */}
        <g opacity={gapO}>
          <line x1={1758} y1={562} x2={1600} y2={626} stroke={C.muted} strokeWidth={3} strokeDasharray="8 6" />
          <circle cx={1600} cy={730} r={105} fill="#fff" stroke="#333" strokeWidth={4} />
          <g clipPath="url(#zc)">
            <rect x={1480} y={680} width={90} height={100} fill="url(#mixp)" />
            <rect x={1570} y={680} width={60} height={100} fill="rgba(33,196,93,0.5)" stroke={C.green} strokeWidth={4} />
            <line x1={1480} y1={680} x2={1630} y2={680} stroke="#333" strokeWidth={4} />
            <line x1={1480} y1={780} x2={1630} y2={780} stroke="#333" strokeWidth={4} />
            <line x1={1630} y1={680} x2={1630} y2={780} stroke="#333" strokeWidth={5} />
          </g>
        </g>
      </Stage>
      {lab(1, 160, 960, '\\tfrac12')}
      {lab(2, 960, BX(2), '\\tfrac16')}
      {lab(3, BX(2), BX(3), '\\tfrac1{12}')}
      <Lab x={160} y={600} start={0} size={48} color={C.muted}>0</Lab>
      <Lab x={1760} y={600} start={0} size={48} color={C.muted}>1</Lab>
      <div style={{ position: 'absolute', left: 160, top: 615, fontSize: 56, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
        fractions: <span style={{ color: C.ink, fontWeight: 900, display: 'inline-block', minWidth: 130 }}>{nI}</span>
      </div>
      <Lab x={1390} y={730} start={at(scene, 1, 0.25)} tex="\dfrac1{1000}" size={60} color={C.green} />
      {full && (
        <div style={{ position: 'absolute', left: 160, top: 700, opacity: Math.min(1, ttl * 2), transform: `scale(${0.8 + 0.2 * Math.min(1.1, ttl)})`, transformOrigin: 'left center', fontSize: 108, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>
          Telescoping
        </div>
      )}
      {res > 0 && <Chime t={at(scene, 1, 0.97)} />}
    </>
  );
};

// =====================================================================================
// Says: hook row small, splits, the formula card, the "one apart" pill, the k = 2 check
const HX = [300, 620, 940];
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o0 = 1 - F(f, at(scene, 2, 0), 10);
  const splits = ['2 = 1 \\cdot 2', '6 = 2 \\cdot 3', '12 = 3 \\cdot 4'];
  const st = [0.3, 0.5, 0.7].map((t) => at(scene, 1, t));
  const sp = (i: number) => {
    const tex = i === 0 ? `2 = ${vi('1')}\\cdot${am('2')}` : i === 1 ? `6 = ${vi('2')}\\cdot${am('3')}` : `12 = ${vi('3')}\\cdot${am('4')}`;
    return <Lab key={i} x={HX[i]} y={355} start={st[i]} out={at(scene, 2, 0)} tex={tex} size={56} />;
  };
  const glow = (i: number) => {
    const g = ease(f, st[i] - 6, 6) * (1 - ease(f, st[i] + 22, 8));
    return g > 0 ? <div key={i} style={{ position: 'absolute', left: HX[i] - 80, top: 120, width: 160, height: 170, borderRadius: 24, border: `6px solid ${C.primary}`, background: C.primarySoft, opacity: g }} /> : null;
  };
  const fr = (x: number, tex: string, key: number) => (
    <Lab key={key} x={x} y={200} start={0} out={at(scene, 2, 0)} tex={tex} size={64} />
  );
  const fo = (x: number, y: number, tex: string) => <Lab x={x} y={y} start={0} out={at(scene, 2, 0)} tex={tex} size={64} />;
  void fo;
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  return (
    <>
      {/* the hook row, small, fixed slots */}
      <div style={{ opacity: o0 }}>
        {fr(HX[0], '\\dfrac12', 0)}
        {fr(460, '+', 1)}
        {fr(HX[1], '\\dfrac16', 2)}
        {fr(780, '+', 3)}
        {fr(HX[2], '\\dfrac1{12}', 4)}
        {fr(1250, '+\\cdots+', 5)}
        {fr(1620, '\\dfrac{1}{999\\cdot1000}', 6)}
        {[0, 1, 2].map(glow)}
        {[0, 1, 2].map(sp)}
      </div>
      <Chip x={960} y={400} start={0} out={at(scene, 1, 0)} color={C.violet} size={84} center>Telescoping</Chip>
      <Chip x={960} y={540} start={at(scene, 0, 0.5)} out={at(scene, 1, 0)} color={C.primary} size={48} center>shows up on the AMC 10</Chip>
      <Chip x={960} y={470} start={at(scene, 1, 0.82)} out={at(scene, 2, 0)} color={C.amber} size={48} center>neighbors × neighbors</Chip>
      {/* formula card */}
      <CRow
        y={150}
        size={104}
        toks={[
          { tex: FORMULA, at: at(scene, 2, 0.15) },
          { tex: '=', at: at(scene, 2, 0.4) },
          { tex: `\\dfrac1${KK}`, at: at(scene, 2, 0.55) },
          { tex: `-\\dfrac1{${KP}}`, at: at(scene, 2, 0.78) },
        ]}
      />
      {/* L3: when does it work */}
      <Chip x={960} y={510} start={at(scene, 3, 0.1)} out={L4} color={C.ink} size={44} center>bottom = two numbers exactly 1 apart: {'k'} and {'k + 1'}</Chip>
      <Stage>
        <g opacity={F(f, at(scene, 3, 0.45), 12) * (1 - F(f, L4, 10))}>
          <line x1={560} y1={740} x2={1360} y2={740} stroke="#333" strokeWidth={5} strokeLinecap="round" />
          <circle cx={800} cy={740} r={20} fill={VIO} />
          <circle cx={1100} cy={740} r={20} fill={AMB} />
          <path d="M 810 700 Q 950 650 1090 700" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <path d="M 1076 686 L 1092 700 L 1070 706" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Lab x={950} y={640} start={at(scene, 3, 0.55)} out={L4} size={44} color={C.muted}>one step</Lab>
      <Lab x={800} y={810} start={at(scene, 3, 0.5)} out={L4} tex="k" size={60} color={VIO} />
      <Lab x={1100} y={810} start={at(scene, 3, 0.62)} out={L4} tex="k+1" size={60} color={AMB} />
      {/* L4: k = 2 */}
      <CRow
        y={450}
        size={72}
        toks={[
          { tex: `${vi('\\dfrac12')}-${am('\\dfrac13')}`, at: at(scene, 4, 0.14) },
          { tex: '=\\dfrac36-\\dfrac26', at: at(scene, 4, 0.36) },
          { tex: '=\\dfrac16', at: at(scene, 4, 0.52), color: C.green },
        ]}
      />
      <CRow
        y={675}
        size={72}
        toks={[
          { tex: `${vi('2')}\\times${am('3')}`, at: at(scene, 4, 0.74) },
          { tex: '=6', at: at(scene, 4, 0.9), color: C.green },
        ]}
      />
      <Mk x={1190} y={690} ok start={at(scene, 4, 0.92)} />
      <div style={{ position: 'absolute', opacity: 0 }}>{L3}</div>
    </>
  );
};

// =====================================================================================
// Proof 1: the strip (Figure S)
const SX = 360;
const cx = (i: number) => SX + 100 * i;
const NUMS: Record<number, string> = { 0: '1', 1: '2', 2: '3', 3: '⋯', 4: 'k', 5: 'k+1', 8: '⋯' };
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drawS = F(f, at(scene, 0, 0.0), 24);
  const cut0 = at(scene, 0, 0.14);
  const t12 = at(scene, 0, 0.78);
  const bandV = F(f, at(scene, 1, 0.12), 16);
  const bandA = F(f, at(scene, 1, 0.5), 16);
  const g = F(f, at(scene, 2, 0.25), 10);
  const pulseG = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 2, 0.25)) / 24)) * Math.PI);
  const L3 = at(scene, 3, 0);
  const gen = F(f, L3 + 4, 14);
  const old = 1 - F(f, L3, 10);
  // general bands
  const bV2 = F(f, at(scene, 4, 0.12), 16);
  const bA2 = F(f, at(scene, 4, 0.55), 16);
  const g2 = F(f, at(scene, 5, 0.2), 10);
  const pulse2 = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 5, 0.2)) / 24)) * Math.PI);
  const rowsOut = at(scene, 6, 0.4);
  const formulaT = at(scene, 6, 0.45);
  const cutLines = Array.from({ length: 11 }, (_, i) => i + 1);
  const hideCut = (b: number) => (b === 3 || b === 4 || b === 8 || b === 9 ? F(f, L3, 10) : 0);
  return (
    <>
      <Stage>
        {/* strip */}
        <rect x={SX} y={300} width={1200 * drawS} height={100} fill={PALE} />
        {/* old bands (k = 3) */}
        <g opacity={old}>
          <rect x={SX} y={300} width={400 * bandV} height={50} fill="rgba(123,97,255,0.5)" />
          <rect x={SX} y={350} width={300 * bandA} height={50} fill="rgba(245,159,10,0.5)" />
          <rect x={660} y={350} width={100} height={50} fill={C.green} opacity={g * 0.9} transform={`translate(710 375) scale(${pulseG}) translate(-710 -375)`} />
        </g>
        {/* general bands */}
        <g opacity={gen}>
          <rect x={SX} y={300} width={600 * bV2} height={50} fill="rgba(123,97,255,0.5)" />
          <rect x={SX} y={350} width={500 * bA2} height={50} fill="rgba(245,159,10,0.5)" />
          <rect x={860} y={350} width={100} height={50} fill={C.green} opacity={g2 * 0.9} transform={`translate(910 375) scale(${pulse2}) translate(-910 -375)`} />
        </g>
        {cutLines.map((b) => {
          const p = F(f, cut0 + (b - 1) * 3, 6) * (1 - hideCut(b));
          return p > 0 ? <line key={b} x1={cx(b)} x2={cx(b)} y1={300} y2={300 + 100 * p} stroke="#333" strokeWidth={2} /> : null;
        })}
        <rect x={SX} y={300} width={1200 * drawS} height={100} fill="none" stroke="#333" strokeWidth={3} />
        {/* braces: k = 3 */}
        <g opacity={old}>
          <Brace x0={SX} x1={760} y={282} dir={-1} color={VIO} o={bandV} p={bandV} />
          <Brace x0={SX} x1={660} y={418} dir={1} color={AMB} o={bandA} p={bandA} />
        </g>
        <g opacity={gen}>
          <Brace x0={SX} x1={960} y={282} dir={-1} color={VIO} o={bV2} p={bV2} />
          <Brace x0={SX} x1={860} y={418} dir={1} color={AMB} o={bA2} p={bA2} />
        </g>
      </Stage>
      <Lab x={1470} y={262} start={4} out={L3} size={40} color={C.muted}>1 whole</Lab>
      {/* cell numbers (general strip) */}
      {Object.entries(NUMS).map(([i, s]) => (
        <div key={i} style={{ position: 'absolute', left: cx(Number(i)), width: 100, top: 328, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.ink, opacity: gen }}>
          {s}
        </div>
      ))}
      <Lab x={1390} y={445} start={t12} out={L3} tex={`12 = ${vi('3')}\\times${am('4')}`} size={56} />
      <Lab x={1390} y={445} start={L3 + 10} out={at(scene, 6, 0.05)} tex={`k(k+1)\\text{ cells}`} size={52} color={C.ink} />
      {/* brace labels k = 3 */}
      <Lab x={560} y={196} start={at(scene, 1, 0.3)} out={L3} tex="\dfrac13 = 4\text{ cells}" size={52} color={VIO} />
      <Lab x={510} y={490} start={at(scene, 1, 0.68)} out={L3} tex="\dfrac14 = 3\text{ cells}" size={52} color={AMB} />
      <Lab x={900} y={490} start={at(scene, 2, 0.3)} out={L3} tex="1\text{ cell} = \dfrac1{12}" size={52} color={C.green} />
      <CRow
        y={560}
        size={64}
        out={L3}
        toks={[
          { tex: `${vi('\\dfrac13')}-${am('\\dfrac14')}`, at: at(scene, 2, 0.1) },
          { tex: `=${vi('\\dfrac4{12}')}-${am('\\dfrac3{12}')}`, at: at(scene, 2, 0.3) },
          { tex: '=\\dfrac1{12}', at: at(scene, 2, 0.5), color: C.green },
          { tex: `=\\dfrac1{${vi('3')}\\cdot${am('4')}}`, at: at(scene, 2, 0.8) },
        ]}
      />
      <Mk x={1560} y={580} ok start={at(scene, 2, 0.9)} out={L3} />
      {/* general brace labels */}
      <Lab x={660} y={196} start={at(scene, 4, 0.3)} out={rowsOut} tex={`\\dfrac1k = k+1\\text{ cells}`} size={52} color={VIO} />
      <Lab x={610} y={495} start={at(scene, 4, 0.72)} out={rowsOut} tex={`\\dfrac1{k+1} = k\\text{ cells}`} size={52} color={AMB} />
      <Lab x={620} y={675} start={at(scene, 4, 0.35)} out={at(scene, 5, 0)} tex={`\\dfrac1k = \\dfrac{k+1}{k(k+1)}`} size={56} color={VIO} />
      <Lab x={1300} y={675} start={at(scene, 4, 0.78)} out={at(scene, 5, 0)} tex={`\\dfrac1{k+1} = \\dfrac{k}{k(k+1)}`} size={56} color={AMB} />
      <CRow
        y={600}
        size={60}
        out={rowsOut}
        toks={[
          { tex: `${vi('\\dfrac1k')}-${am('\\dfrac1{k+1}')}`, at: at(scene, 5, 0.1) },
          { tex: '=\\dfrac{(k+1)-k}{k(k+1)}', at: at(scene, 5, 0.4) },
          { tex: '=\\dfrac1{k(k+1)}', at: at(scene, 5, 0.75), color: C.green },
        ]}
      />
      <Chip x={1090} y={436} start={at(scene, 6, 0.1)} out={formulaT} color={C.green} size={40}>1 apart → 1 cell</Chip>
      <Card x={960} y={560} w={1500} start={formulaT} border={C.primary}>
        <Tex tex={`${FORMULA}=\\dfrac1${KK}-\\dfrac1{${KP}}`} size={96} />
      </Card>
      <Chime t={at(scene, 6, 0.97)} />
    </>
  );
};

// =====================================================================================
// Proof 2: the dominoes (Figure D)
const T4: [string, string, string, string][] = [
  ['1', '-\\dfrac12', '\\dfrac12', '1 - \\tfrac12 = \\tfrac12'],
  ['\\dfrac12', '-\\dfrac13', '\\dfrac16', '\\tfrac12 - \\tfrac13 = \\tfrac16'],
  ['\\dfrac13', '-\\dfrac14', '\\dfrac1{12}', '\\tfrac13 - \\tfrac14 = \\tfrac1{12}'],
  ['\\dfrac14', '-\\dfrac15', '\\dfrac1{20}', '\\tfrac14 - \\tfrac15 = \\tfrac1{20}'],
];
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fillT = [at(scene, 1, 0.12), at(scene, 1, 0.58), at(scene, 2, 0.1), at(scene, 2, 0.58)];
  const slide = at(scene, 3, 0.02);
  const gaps = [0, 1, 2].map((i) => 40 * (1 - F(f, slide + i * 22, 20)));
  const cancels = [at(scene, 3, 0.5), at(scene, 3, 0.72), at(scene, 3, 0.88)];
  const sv = at(scene, 4, 0.1);
  const svb = at(scene, 4, 0.3);
  const L5 = at(scene, 5, 0);
  const col = (i: number) => F(f, L5 + 6 + i * 10, 18); // collapse progress per piece
  const scales = {
    t0m: 1 - col(0),
    t1p: 1 - col(1),
    t1m: 1 - col(2),
    t2p: 1 - col(3),
    t2m: 1 - col(4),
    t3p: 1 - col(5),
  };
  const tiles: TileS[] = T4.map((t, i) => ({
    shell: i === 0 ? 4 : fillT[i] - 4,
    plus: { tex: t[0], show: i === 0 ? fillT[0] : fillT[i], cancel: i > 0 ? cancels[i - 1] : undefined, ring: i === 0 ? sv : undefined },
    minus: { tex: t[1], show: i === 0 ? fillT[0] + 8 : fillT[i] + 8, cancel: i < 3 ? cancels[i] : undefined, ring: i === 3 ? svb : undefined },
    tilt: i > 0 ? cancels[i - 1] : undefined,
  }));
  tiles[0].minus.scale = scales.t0m;
  tiles[1].plus.scale = scales.t1p;
  tiles[1].minus.scale = scales.t1m;
  tiles[2].plus.scale = scales.t2p;
  tiles[2].minus.scale = scales.t2m;
  tiles[3].plus.scale = scales.t3p;
  const g = { cx: 900, y: 330, tw: 360, th: 160, gaps };
  const pos = chainPos(g, tiles);
  const topO = 1 - F(f, L5 + 4, 10);
  const L6 = at(scene, 6, 0);
  const big = 1 - F(f, L6, 10);
  const sg = F(f, L5 + 30, 30);
  // mini chain for L6
  const mt: TileS[] = [
    { shell: L6 + 4, plus: { tex: '1', show: L6 + 4, ring: at(scene, 6, 0.55) }, minus: { tex: '-\\dfrac12', show: L6 + 8, dim: at(scene, 6, 0.4) } },
    { shell: L6 + 8, plus: { tex: '\\dfrac12', show: L6 + 10, dim: at(scene, 6, 0.4) }, minus: { tex: '-\\dfrac13', show: L6 + 14, dim: at(scene, 6, 0.4) } },
    { shell: L6 + 12, plus: { tex: '\\cdots', show: L6 + 16, dim: at(scene, 6, 0.4) }, minus: { tex: '\\cdots', show: L6 + 18, dim: at(scene, 6, 0.4) } },
    { shell: L6 + 16, plus: { tex: '\\dfrac1{999}', show: L6 + 20, dim: at(scene, 6, 0.4) }, minus: { tex: '-\\dfrac1{1000}', show: L6 + 24, ring: at(scene, 6, 0.55) } },
  ];
  const mg = { cx: 960, y: 300, tw: 360, th: 140, gaps: [0, 0, 0] };
  const rowIn = (i: number) => F(f, fillT[i] + 6, 10) * (1 - F(f, fillT[i] + 42, 10));
  return (
    <>
      {/* fractions on top + arrows + tiny checks */}
      <div style={{ opacity: topO * big }}>
        {T4.map((t, i) => {
          const cxx = pos[i].x + pos[i].w / 2;
          const arrow = F(f, i === 0 ? 20 : fillT[i] - 6, 10);
          return (
            <div key={i}>
              <Lab x={cxx} y={205} start={i === 0 ? 8 : 8 + i * 5} tex={`\\dfrac${t[2].startsWith('\\dfrac') ? t[2].slice(6) : t[2]}`} size={60} />
              <Stage>
                <g opacity={arrow}>
                  <line x1={cxx} y1={290} x2={cxx} y2={322} stroke={C.muted} strokeWidth={4} />
                  <path d={`M ${cxx - 10} ${312} L ${cxx} ${324} L ${cxx + 10} ${312}`} fill="none" stroke={C.muted} strokeWidth={4} strokeLinecap="round" />
                </g>
              </Stage>
              <div style={{ position: 'absolute', left: cxx + 20, top: 288, opacity: rowIn(i) * (i < 4 ? 1 : 0), whiteSpace: 'nowrap' }}>
                <Tex tex={t[3]} size={34} color={C.muted} />
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ opacity: big }}>
        <Chain g={g} tiles={tiles} size={56} />
        <Lab x={pos[0].x + 62} y={514} start={20} out={slide} size={34} color={VIO}>plus piece</Lab>
        <Lab x={pos[0].x + 285} y={514} start={26} out={slide} size={34} color={AMB}>minus piece</Lab>
        {[0, 1, 2].map((i) => {
          const jx = pos[i + 1].x;
          return <Zero key={i} x={jx} y={305} t={cancels[i] + 2} size={48} o={1 - F(f, L5 + 4, 8)} />;
        })}
      </div>
      {/* L4 rows */}
      <CRow
        y={505}
        size={56}
        out={L5}
        toks={[
          { tex: '\\dfrac12+\\dfrac16+\\dfrac1{12}+\\dfrac1{20}', at: at(scene, 4, 0.05) },
          { tex: '=\\dfrac45', at: at(scene, 4, 0.82), color: C.green },
        ]}
      />
      <CRow
        y={680}
        size={56}
        out={L5}
        toks={[
          { tex: `${tG('1')}-${tG('\\dfrac15')}`, at: at(scene, 4, 0.45) },
          { tex: '=\\dfrac45', at: at(scene, 4, 0.82), color: C.green },
        ]}
      />
      {/* L5 spyglass */}
      <Spyglass x={pos[3].x + pos[3].w + 60} y={372} p={sg} o={F(f, L5 + 20, 10) * big} />
      <Lab x={900} y={560} start={L5 + 50} out={L6} size={64} color={C.violet}>telescoping</Lab>
      {/* L6 mini chain */}
      <CRow
        y={118}
        size={52}
        toks={[{ tex: '\\dfrac12+\\dfrac16+\\cdots+\\dfrac{1}{999\\cdot1000}', at: L6 + 6 }]}
        out={undefined}
      />
      {f >= L6 - 2 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - big }}>
          <Chain g={mg} tiles={mt} size={42} />
        </div>
      )}
      <CRow
        y={490}
        size={68}
        toks={[
          { tex: `${tG('1')}-${tG('\\dfrac{1}{1000}')}`, at: at(scene, 6, 0.58) },
          { tex: '=\\dfrac{999}{1000}', at: at(scene, 6, 0.8), color: C.green },
        ]}
      />
      <Mk x={1380} y={530} ok start={at(scene, 6, 0.9)} />
      <Card x={960} y={680} w={1400} start={at(scene, 7, 0.15)} border={C.primary}>
        <span style={{ fontSize: 64, fontWeight: 900 }}>
          Neighbors cancel. <span style={{ color: C.primary }}>Only the ends are left.</span>
        </span>
      </Card>
    </>
  );
};

void [GRN, tD, tK, tK1];
