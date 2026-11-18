import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Coin, Grid, Spinner, T } from './figs';
import { AMB, BLU, Card, Chime, Eq, F, GRN, NEUTRAL, SLATE, Say, TICK, Tag, VIO, mix, pulse, tB, tG, tV, win } from './parts';

// ---------- answer-choice chips ----------
const Chip: React.FC<{ x?: number; y?: number; tex: string; letter?: string; start: number; out?: number; kind?: 'plain' | 'grey' | 'green'; size?: number; rel?: boolean }> = ({ x = 0, y = 0, tex, letter, start, out, kind = 'plain', size = 60, rel }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const bg = kind === 'green' ? C.green : kind === 'grey' ? '#dfe3ec' : C.card;
  const fg = kind === 'green' ? '#fff' : C.ink;
  const sc = kind === 'green' ? pop(f, start) : 1;
  return (
    <div style={{ position: rel ? 'relative' : 'absolute', left: rel ? undefined : x, top: rel ? undefined : y, display: 'flex', alignItems: 'center', gap: 14, background: bg, color: fg, borderRadius: 22, padding: '10px 28px', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px) scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
      {letter && <span style={{ fontSize: 52, fontWeight: 800, opacity: 0.55 }}>{letter}</span>}
      <Tex tex={tex} size={size} color={fg} />
    </div>
  );
};

const ChoiceRows: React.FC<{ items: string[]; starts: number[]; y?: number }> = ({ items, starts, y = 500 }) => (
  <>
    {[0, 1].map((row) => (
      <div key={row} style={{ position: 'absolute', left: 1000, top: y + row * 170, display: 'flex', gap: 22 }}>
        {items.slice(row * 3, row * 3 + 3).map((t, i) => {
          const k = row * 3 + i;
          return <Chip key={k} rel tex={t} letter={'ABCDE'[k]} start={starts[k]} size={56} />;
        })}
      </div>
    ))}
  </>
);

// =====================================================================================
// Figure M: Maya's coins
const MC: [number, number, number, string, string][] = [
  [300, 420, 70, '5¢', 'nickel'],
  [520, 420, 58, '10¢', 'dime'],
  [760, 420, 82, '25¢', 'quarter'],
];
const MCoins: React.FC<{ drop: number[]; lit?: number[]; litO?: number }> = ({ drop, lit = [], litO = 0 }) => (
  <>
    {MC.map(([x, y, r, lab, word], i) => {
      const d = drop[i];
      if (d <= 0) return null;
      const yy = y - (1 - d) * 300;
      const on = lit.includes(i) ? litO : 0;
      return (
        <g key={i} opacity={Math.min(1, d * 3)}>
          <circle cx={x} cy={yy} r={r} fill="#cbd5e1" stroke={on > 0.05 ? GRN : C.ink} strokeWidth={4 + 6 * on} />
          <circle cx={x} cy={yy} r={r - 10} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
          <T x={x} y={yy} s={lab} size={r > 65 ? 52 : 48} />
          <T x={x} y={y + 125} s={word} size={48} color={C.ink} o={d >= 1 ? 1 : 0} />
        </g>
      );
    })}
  </>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = (i: number) => F(f, at(scene, 0, 0.38 + i * 0.16), 14);
  return (
    <>
      <Stage>
        <MCoins drop={[d(0), d(1), d(2)]} />
        <g opacity={F(f, at(scene, 0, 0.78))}>
          <path d="M 220 300 L 220 280 L 840 280 L 840 300" fill="none" stroke={BLU} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Tag x={420} y={200} start={at(scene, 0, 0.78)} color={BLU} size={56}>pick 2 coins</Tag>
      <Say x={1000} y={300} w={900} start={at(scene, 1, 0.35)} size={68} weight={900}>
        worth <span style={{ color: GRN }}>more than 20¢</span> ?
      </Say>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: [string, string, number[]][] = [
    ['5¢ + 10¢ = 15¢', 'x', [0, 1]],
    ['5¢ + 25¢ = 30¢', 'x', [0, 2]],
    ['10¢ + 25¢ = 35¢', 'x', [1, 2]],
  ];
  const green = (i: number) => (i > 0 ? F(f, at(scene, 3, 0.15 + (i - 1) * 0.2), 10) : 0);
  const cardAt = (i: number) => at(scene, 1, 0.3 + i * 0.22);
  const litIdx = cards.map((c, i) => ({ i, o: pulse(f, cardAt(i), i < 2 ? cardAt(i + 1) : at(scene, 1, 0.98)) }));
  const lit = litIdx.reduce((a, b) => (b.o > a.o ? b : a), { i: 0, o: 0 });
  const rev = at(scene, 4, 0.58);
  return (
    <>
      <Stage>
        <MCoins drop={[1, 1, 1]} lit={cards[lit.i][2]} litO={lit.o} />
        <path d="M 1840 320 L 1862 320 L 1862 640 L 1840 640" fill="none" stroke={BLU} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, at(scene, 2, 0.1))} />
      </Stage>
      <Tag x={1000} y={130} start={at(scene, 0, 0.3)} color={BLU} size={44}>favorable / total</Tag>
      <Tag x={1000} y={205} start={at(scene, 0, 0.7)} color={C.ink} size={44}>list every outcome</Tag>
      {cards.map(([t], i) => {
        const gr = green(i);
        const s = ease(f, cardAt(i), 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 1060, top: 310 + i * 120, width: 760, height: 96, borderRadius: 26, background: gr > 0 ? mix('#ffffff', GRN, 0.22 * gr) : C.card, border: `5px solid ${gr > 0 ? C.green : C.line}`, opacity: s, transform: `translateY(${(1 - s) * 24}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: i === 0 && f >= at(scene, 3, 0.1) ? C.muted : C.ink, whiteSpace: 'nowrap' }}>
            {t}
          </div>
        );
      })}
      <Say x={1060} y={665} start={at(scene, 2, 0.35)} size={64} weight={900}>total = <span style={{ color: BLU }}>3</span></Say>
      <Say x={1060} y={740} start={at(scene, 3, 0.55)} size={64} weight={900}>favorable = <span style={{ color: GRN }}>2</span></Say>
      <Eq x={160} y={615} start={at(scene, 4, 0.2)} size={84} tex={`P = \\dfrac{\\phantom{2}}{\\phantom{3}}`} />
      <Eq x={160} y={615} start={rev} size={84} tex={`P = \\dfrac{${tG('2')}}{${tB('3')}}`} />
      <Chime at={at(scene, 4, 0.96)} />
    </>
  );
};

// =====================================================================================
// Example 2: two spins
const CH2 = ['\\dfrac{1}{25}', '\\dfrac{1}{5}', '\\dfrac{8}{25}', '\\dfrac{9}{25}', '\\dfrac{2}{5}'];
const Spin5: React.FC<{ f: number; spin: number }> = ({ spin }) => (
  <Spinner cx={1500} cy={290} r={150} n={5} numbers numSize={64} rot={spin} pointer fill={() => NEUTRAL} appear={() => 1} />
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = F(f, at(scene, 1, 0.0), 30);
  const s2 = F(f, at(scene, 1, 0.45), 30);
  const rot = 720 * s1 + 1000 * s2;
  const draw = F(f, at(scene, 0, 0.5), 20);
  return (
    <>
      <Stage>
        <g opacity={draw}>
          <Spin5 f={f} spin={rot} />
        </g>
      </Stage>
      <Say x={120} y={200} w={760} start={at(scene, 1, 0.1)} size={84} weight={900}>Spin it twice</Say>
      <Say x={120} y={330} w={800} start={at(scene, 1, 0.5)} size={84} weight={900}>
        at least one <span style={{ color: GRN }}>5</span> ?
      </Say>
      <ChoiceRows items={CH2} starts={[at(scene, 2, 0.35), at(scene, 2, 0.55), at(scene, 2, 0.8), at(scene, 3, 0.1), at(scene, 3, 0.5)]} />
    </>
  );
};

const PauseCtl: React.FC<{ scene: Scene; q: React.ReactNode; fig: React.ReactNode; items: string[] }> = ({ scene, q, fig, items }) => (
  <>
    {fig}
    {q}
    <ChoiceRows items={items} starts={[0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={520} y={660} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <PauseCtl
    scene={scene}
    items={CH2}
    fig={
      <Stage>
        <Spin5 f={0} spin={0} />
      </Stage>
    }
    q={
      <Say x={120} y={150} w={780} start={0} size={72} weight={900}>
        Two spins: at least one <span style={{ color: GRN }}>5</span> ?
      </Say>
    }
  />
);

// Figure G: two-spin grid
const G0 = { x: 300, y: 230, c: 90 };
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const inBlock = (r: number, c: number) => r < 4 && c < 4;
  const vio = (r: number, c: number) => (inBlock(r, c) ? F(f, at(scene, 3, 0.35) + r * 5 + c * 2, 8) : 0);
  const rev = at(scene, 5, 0.79);
  const grn = (r: number, c: number) => (inBlock(r, c) ? 0 : F(f, rev - 14 + (r + c) * 1.5, 8));
  // phase highlighting after the reveal: [L7, L8a, L8b, L9, L10]
  const ph = [at(scene, 6, 0), at(scene, 7, 0), at(scene, 7, 0.5), at(scene, 8, 0), at(scene, 9, 0)];
  const tg: ((r: number, c: number) => number)[] = [
    () => 1,
    (r, c) => (r === 4 && c === 4 ? 1 : 0.12),
    (r) => (r === 4 ? 1 : 0.12),
    (r, c) => (r === 4 && c === 4 ? 0.12 : 1),
    () => 1,
  ];
  const lev = (r: number, c: number) => {
    let cur = 1;
    for (let p = 0; p < 5; p++) {
      const prev = p === 0 ? 1 : tg[p - 1](r, c);
      cur = prev + (tg[p](r, c) - prev) * F(f, ph[p], 10);
      if (f < (ph[p + 1] ?? 1e9)) break;
    }
    return cur;
  };
  const rowsOut = at(scene, 6, 0.0);
  const mk = (i: number, t: number) => g(i, t, 8);
  const cellO = (r: number, c: number) => F(f, at(scene, 1, 0.2) + r * 6 + c, 6);
  const fill = (r: number, c: number) => {
    const v = vio(r, c);
    if (v > 0) return mix(NEUTRAL, VIO, 0.85 * v);
    return mix(NEUTRAL, GRN, 0.75 * grn(r, c) * lev(r, c));
  };
  const flash = pulse(f, rev, rev + 40);
  const row5 = ease(f, at(scene, 6, 0.25), 10);
  const col5 = ease(f, at(scene, 6, 0.48), 10);
  const corner = ease(f, at(scene, 6, 0.65), 10);
  const cornerX = G0.x + 4 * G0.c;
  const cornerY = G0.y + 4 * G0.c;
  return (
    <>
      <Stage>
        <T x={185} y={455} s="1st spin" size={46} rot={-90} o={g(0, 0.15)} />
        <T x={525} y={150} s="2nd spin" size={46} o={g(0, 0.55)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <T key={'r' + i} x={265} y={G0.y + i * G0.c + 45} s={i + 1} size={52} color={mix(C.ink, GRN, pulse(f, at(scene, 0, 0.2 + i * 0.03), at(scene, 0, 0.5)))} o={g(0, 0.2 + i * 0.04)} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <T key={'c' + i} x={G0.x + i * G0.c + 45} y={200} s={i + 1} size={52} color={mix(C.ink, BLU, pulse(f, at(scene, 0, 0.62 + i * 0.03), at(scene, 0, 0.95)))} o={g(0, 0.6 + i * 0.04)} />
        ))}
        <Grid x0={G0.x} y0={G0.y} cw={G0.c} ch={G0.c} rows={5} cols={5} o={(r, c) => (f < at(scene, 0, 0.15) ? 0 : Math.max(0.0, Math.min(1, F(f, at(scene, 0, 0.15), 12) * (f < at(scene, 1, 0) ? 1 : cellO(r, c) * 0 + 1))))} fill={fill} ring={(r, c) => (flash > 0.05 && !inBlock(r, c) ? { color: C.green, w: 5 + 5 * flash } : undefined)} />
        {/* line 7 outlines */}
        <rect x={G0.x - 4} y={G0.y + 4 * G0.c - 4} width={5 * G0.c + 8} height={G0.c + 8} rx={12} fill="none" stroke={C.green} strokeWidth={9} opacity={row5 * (1 - g(7, 0))} />
        <rect x={G0.x + 4 * G0.c - 4} y={G0.y - 4} width={G0.c + 8} height={5 * G0.c + 8} rx={12} fill="none" stroke={C.green} strokeWidth={9} opacity={col5 * (1 - g(7, 0))} />
        <rect x={cornerX + 2} y={cornerY + 2} width={G0.c - 4} height={G0.c - 4} rx={10} fill="none" stroke={AMB} strokeWidth={11} opacity={corner * (1 - g(7, 0))} />
        <T x={cornerX + 45} y={cornerY + 45} s="×2" size={56} color={C.red} o={g(9, 0.55)} />
      </Stage>
      <Eq x={1000} y={215} start={at(scene, 1, 0.55)} out={rowsOut} size={72} tex={`5 \\times 5 = ${tB('25')}`} />
      <Tag x={1000} y={340} start={at(scene, 2, 0.45)} out={at(scene, 3, 0.0)} color={VIO} size={56}>flip it around: NO five</Tag>
      <Eq x={1000} y={330} start={at(scene, 3, 0.5)} out={rowsOut} size={60} tex={`4 \\times 4 = ${tV('16')}`} />
      <Eq x={1000} y={410} start={at(scene, 4, 0.55)} out={rowsOut} size={72} tex={`P(\\text{no } 5) = \\dfrac{${tV('16')}}{${tB('25')}}`} />
      <Eq x={1000} y={640} start={at(scene, 5, 0.05)} out={rowsOut} size={70} tex={`\\dfrac{${tB('25')}}{${tB('25')}} - \\dfrac{${tV('16')}}{${tB('25')}} = \\dfrac{\\phantom{9}}{\\phantom{25}}`} />
      <Eq x={1000} y={640} start={rev} out={rowsOut} size={70} tex={`\\dfrac{${tB('25')}}{${tB('25')}} - \\dfrac{${tV('16')}}{${tB('25')}} = \\dfrac{${tG('9')}}{${tB('25')}}`} />
      <Chip x={1690} y={120} tex="\dfrac{9}{25}" kind="green" start={rev} size={72} />
      <Eq x={1000} y={330} start={at(scene, 6, 0.75)} out={at(scene, 7, 0.0)} size={96} tex={`5 + 5 - 1 = ${tG('9')}`} />
      <Tag x={800} y={640} start={at(scene, 6, 0.7)} out={at(scene, 7, 0.0)} color={AMB} size={48}>counted twice</Tag>
      {/* wrong-choice chips */}
      <Chip x={1000} y={400} tex="\dfrac{1}{25}" kind="grey" start={at(scene, 7, 0.05)} out={at(scene, 7, 0.48)} size={72} />
      <Say x={1250} y={425} start={at(scene, 7, 0.1)} out={at(scene, 7, 0.48)} size={56} weight={900}>5 and 5 only</Say>
      <Chip x={1000} y={400} tex="\dfrac{1}{5}" kind="grey" start={at(scene, 7, 0.55)} out={at(scene, 8, 0.0)} size={72} />
      <Say x={1250} y={425} start={at(scene, 7, 0.6)} out={at(scene, 8, 0.0)} size={56} weight={900}>1st spin only</Say>
      <Chip x={1000} y={400} tex="\dfrac{8}{25}" kind="grey" start={at(scene, 8, 0.05)} out={at(scene, 9, 0.0)} size={72} />
      <Say x={1250} y={425} start={at(scene, 8, 0.1)} out={at(scene, 9, 0.0)} size={56} weight={900}>exactly one 5</Say>
      <Chip x={1000} y={400} tex="\dfrac{2}{5}" kind="grey" start={at(scene, 9, 0.05)} size={72} />
      <Eq x={1000} y={650} start={at(scene, 9, 0.35)} size={72} tex={`\\dfrac15 + \\dfrac15 = \\dfrac25`} />
      <Chime at={at(scene, 5, 0.96)} />
      <div style={{ display: 'none' }}>{mk(0, 0)}</div>
    </>
  );
};

// =====================================================================================
// Figure F: six flips
const FX = (j: number) => 220 + 72 * j;
const BX = (j: number) => 190 + 104 * j;
const HTBoxB: React.FC<{ y: number; j: number; o: number }> = ({ y, j, o }) =>
  o <= 0 ? null : <rect x={BX(j) - 50} y={y - 56} width={208} height={112} rx={26} fill="none" stroke={AMB} strokeWidth={7} opacity={o} />;
const CH3 = ['\\dfrac{7}{64}', '\\dfrac{1}{2}', '\\dfrac{57}{64}', '\\dfrac{29}{32}', '\\dfrac{63}{64}'];
const HTBox: React.FC<{ y: number; j: number; o: number; color?: string }> = ({ y, j, o, color = AMB }) =>
  o <= 0 ? null : <rect x={FX(j) - 36} y={y - 38} width={72 * 2 - 0} height={76} rx={18} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row: ('H' | 'T')[] = ['H', 'T', 'H', 'H', 'T', 'H'];
  const y = 330;
  return (
    <>
      <Stage>
        {row.map((fc, j) => {
          const t0 = at(scene, 0, 0.3) + j * 7;
          const t = Math.min(1, Math.max(0, (f - t0) / 24));
          const showEx = f >= at(scene, 1, 0.1);
          const flipping = t > 0 && t < 1;
          const face = !showEx && !flipping && t === 0 ? '?' : showEx ? fc : Math.floor(t * 4) % 2 === 0 ? 'H' : 'T';
          const shown = showEx ? fc : t >= 1 ? '?' : face;
          return <Coin key={j} x={BX(j)} y={y} r={44} face={shown === '?' && !showEx && t >= 1 ? '?' : (shown as 'H' | 'T' | '?')} flip={flipping ? Math.max(0.1, Math.abs(Math.cos(t * Math.PI * 4))) : 1} />;
        })}
        <HTBoxB y={y} j={0} o={F(f, at(scene, 1, 0.45))} />
        <HTBoxB y={y} j={3} o={F(f, at(scene, 1, 0.6))} />
        <T x={BX(2.5)} y={y + 110} s="head, then tail" size={48} color={AMB} o={F(f, at(scene, 1, 0.55))} />
      </Stage>
      <Say x={120} y={140} w={800} start={at(scene, 0, 0.1)} size={64} weight={900}>A fair coin, 6 flips</Say>
      <Say x={120} y={530} w={800} start={at(scene, 1, 0.1)} size={56} weight={900}>somewhere: <span style={{ color: AMB }}>H</span> then <span style={{ color: SLATE }}>T</span> ?</Say>
      <ChoiceRows items={CH3} starts={[at(scene, 2, 0.35), at(scene, 2, 0.55), at(scene, 2, 0.8), at(scene, 3, 0.1), at(scene, 3, 0.5)]} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <PauseCtl
    scene={scene}
    items={CH3}
    fig={
      <Stage>
        {(['H', 'T', 'H', 'H', 'T', 'H'] as const).map((fc, j) => (
          <Coin key={j} x={BX(j)} y={330} r={44} face={fc} />
        ))}
        <HTBoxB y={330} j={0} o={1} />
        <HTBoxB y={330} j={3} o={1} />
      </Stage>
    }
    q={
      <Say x={120} y={120} w={900} start={0} size={52} weight={900}>
        6 flips: <span style={{ color: AMB }}>H</span> then <span style={{ color: SLATE }}>T</span> somewhere?
      </Say>
    }
  />
);

const CoinRow: React.FC<{ y: number; faces: ('H' | 'T' | '?')[]; o?: number | number[]; r?: number; ring?: string }> = ({ y, faces, o = 1, r = 30, ring }) => (
  <>
    {faces.map((fc, j) => (
      <Coin key={j} x={FX(j)} y={y} r={r} face={fc} o={Array.isArray(o) ? o[j] : o} ring={ring} />
    ))}
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const dbl = ['1 flip', '2 flips', '3 flips', '4 flips', '5 flips', '6 flips'];
  const val = [2, 4, 8, 16, 32, 64];
  const out1 = at(scene, 1, 0.0);
  // line 2 messy rows
  const mess: ('H' | 'T')[][] = [
    ['H', 'T', 'H', 'T', 'H', 'T'],
    ['H', 'H', 'T', 'H', 'T', 'T'],
    ['T', 'H', 'T', 'H', 'H', 'T'],
  ];
  const messBoxes = [[0, 2, 4].filter((j) => j < 5), [1, 3], [1, 3]];
  const messY = [200, 330, 460];
  const mo = win(f, at(scene, 1, 0.1), at(scene, 2, 0.0));
  // line 4: one row builds
  const bY = 380;
  const b = (t: number) => g(3, t, 8);
  const bFaces: ('H' | 'T')[] = ['T', 'T', 'H', 'H', 'H', 'H'];
  const bO = [b(0.12), b(0.28), b(0.44), g(3, 0.78, 8), g(3, 0.86, 8), g(3, 0.94, 8)];
  const ghost = g(3, 0.55, 8) * (1 - g(3, 0.7, 8));
  const rowKeep = win(f, at(scene, 3, 0.0), at(scene, 5, 0.0));
  // staircase
  const SY = (i: number) => 170 + 75 * i;
  const stO = (i: number) => (i < 3 ? g(5, 0.42 + i * 0.1, 8) : g(5, 0.78 + (i - 3) * 0.04, 8));
  const rev = at(scene, 7, 0.76);
  const gl = pulse(f, rev, rev + 45);
  const lit = (i: number) => {
    const topOut = 1 - g(9, 0.1);
    const onlyBottom = g(11, 0);
    let o = 1;
    if (i === 0) o *= topOut;
    if (i < 6) o *= 1 - 0.8 * onlyBottom;
    return o;
  };
  const stairOut = 1;
  const cnt = f < at(scene, 9, 0.1) ? 7 : 6;
  const outL9 = at(scene, 8, 0.0);
  return (
    <>
      <Stage>
        {/* line 1: blank coins flipping */}
        <g opacity={1 - g(1, 0.0)}>
          {[0, 1, 2, 3, 4, 5].map((j) => <Coin key={j} x={BX(j)} y={380} r={44} face="?" />)}
        </g>
        {/* line 2: messy rows */}
        {mess.map((r, i) => (
          <g key={i} opacity={mo}>
            <CoinRow y={messY[i]} faces={r} />
            {r.map((c, j) => (j < 5 && c === 'H' && r[j + 1] === 'T' ? <HTBox key={j} y={messY[i]} j={j} o={g(1, 0.35 + i * 0.12)} /> : null))}
          </g>
        ))}
        <path d="M 150 170 L 650 520 L 160 470 L 640 200 L 200 330 L 620 360" fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={mo * g(1, 0.65, 12)} />
        {/* line 4/5: one row */}
        <g opacity={rowKeep}>
          {[0, 1, 2, 3, 4, 5].map((j) => (
            <rect key={j} x={FX(j) - 33} y={bY - 33} width={66} height={66} rx={33} fill="none" stroke={C.line} strokeWidth={3} />
          ))}
          <CoinRow y={bY} faces={bFaces} o={bO.map((v, j) => (j === 3 ? Math.max(v, 0) * (1 - ghost * 0) * (1 - 0) * (f < at(scene, 3, 0.7) ? 0 : 1) : v))} />
          {ghost > 0 && (
            <>
              <Coin x={FX(3)} y={bY} r={30} face="T" o={0.55 * ghost} />
              <g stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={ghost}>
                <line x1={FX(3) - 22} y1={bY - 22} x2={FX(3) + 22} y2={bY + 22} />
                <line x1={FX(3) + 22} y1={bY - 22} x2={FX(3) - 22} y2={bY + 22} />
              </g>
            </>
          )}
          <rect x={FX(0) - 42} y={bY - 42} width={72 * 5 + 84} height={84} rx={42} fill="none" stroke={VIO} strokeWidth={8} opacity={g(4, 0.5)} />
        </g>
        {/* staircase */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i} opacity={stO(i) * lit(i) * stairOut}>
            <CoinRow y={SY(i)} faces={[0, 1, 2, 3, 4, 5].map((j) => (j < i ? 'T' : 'H'))} ring={gl > 0.05 ? GRN : undefined} />
            <T x={FX(5) + 60} y={SY(i)} s={`${i} tail${i === 1 ? '' : 's'}`} size={48} color={C.ink} anchor="start" />
            {gl > 0.05 && <rect x={FX(0) - 38} y={SY(i) - 36} width={72 * 5 + 76 + 230} height={72} rx={36} fill="none" stroke={GRN} strokeWidth={6 * gl} opacity={gl} />}
          </g>
        ))}
      </Stage>
      {/* line 1: doubling readout */}
      {dbl.map((d, i) => (
        <Say key={d} x={1000} y={150 + i * 78} w={700} size={56} weight={900} start={at(scene, 0, 0.3 + i * 0.11)} out={out1}>
          {d}: <span style={{ color: BLU }}>{val[i]}</span>
        </Say>
      ))}
      <Say x={1000} y={650} w={800} size={72} weight={900} start={at(scene, 0, 0.92)} out={out1}>total = <span style={{ color: BLU }}>64</span></Say>
      <Say x={720} y={520} w={300} size={64} weight={900} color={C.red} start={at(scene, 1, 0.7)} out={at(scene, 2, 0.0)}>mess!</Say>
      <Tag x={1000} y={160} start={at(scene, 2, 0.35)} out={at(scene, 3, 0.0) + 10} color={VIO} size={44}>count the opposite: NO head-then-tail</Tag>
      <Say x={1000} y={380} w={800} size={60} weight={900} color={C.red} start={at(scene, 3, 0.55)} out={at(scene, 3, 0.72)}>H then T!</Say>
      <Say x={FX(0) - 40} y={bY + 70} w={700} size={48} weight={900} color={VIO} start={at(scene, 4, 0.45)} out={at(scene, 5, 0.0)}>some tails, then all heads</Say>
      <Say x={1000} y={170} w={800} size={84} weight={900} color={VIO} start={at(scene, 5, 0.85)} out={at(scene, 11, 0.0)}>{cnt} lists</Say>
      <Eq x={1000} y={330} start={at(scene, 6, 0.3)} out={outL9} size={72} tex={`P(\\text{never}) = \\dfrac{${tV('7')}}{${tB('64')}}`} />
      <Eq x={1000} y={520} start={at(scene, 7, 0.05)} out={outL9} size={72} tex={`\\dfrac{${tB('64')}}{${tB('64')}} - \\dfrac{${tV('7')}}{${tB('64')}} = \\dfrac{\\phantom{57}}{\\phantom{64}}`} />
      <Eq x={1000} y={520} start={rev} out={outL9} size={72} tex={`\\dfrac{${tB('64')}}{${tB('64')}} - \\dfrac{${tV('7')}}{${tB('64')}} = \\dfrac{${tG('57')}}{${tB('64')}}`} />
      <Chip x={1600} y={335} tex="\dfrac{57}{64}" kind="green" start={rev} out={outL9} size={64} />
      {/* wrong-choice stories */}
      <Chip x={1000} y={385} tex="\dfrac{7}{64}" kind="grey" start={at(scene, 8, 0.05)} out={at(scene, 9, 0.0)} size={72} />
      <Say x={1260} y={430} start={at(scene, 8, 0.15)} out={at(scene, 9, 0.0)} size={50} weight={900} w={620}>you forgot the 1 −</Say>
      <Chip x={1000} y={385} tex="\dfrac{29}{32}" kind="grey" start={at(scene, 10, 0.4)} out={at(scene, 11, 0.0)} size={72} />
      <Eq x={1000} y={630} start={at(scene, 10, 0.1)} out={at(scene, 11, 0.0)} size={60} tex={`1 - \\dfrac{6}{64} = \\dfrac{58}{64} = \\dfrac{29}{32}`} />
      <Chip x={1000} y={385} tex="\dfrac{63}{64}" kind="grey" start={at(scene, 11, 0.5)} out={at(scene, 12, 0.0)} size={72} />
      <Eq x={1000} y={630} start={at(scene, 11, 0.15)} out={at(scene, 12, 0.0)} size={60} tex={`1 - \\dfrac{1}{64} = \\dfrac{63}{64}`} />
      <Chip x={1000} y={385} tex="\dfrac{1}{2}" kind="grey" start={at(scene, 12, 0.05)} size={72} />
      <Say x={1250} y={425} start={at(scene, 12, 0.1)} size={48} weight={900} w={640}>yes and no aren't equally likely</Say>
      <Eq x={1000} y={625} start={at(scene, 12, 0.4)} size={76} tex={`${tG('\\dfrac{57}{64}')} \\text{ vs } ${tV('\\dfrac{7}{64}')}`} />
      <Chime at={at(scene, 7, 0.96)} />
    </>
  );
};
void [Card, Chime, BLU];
