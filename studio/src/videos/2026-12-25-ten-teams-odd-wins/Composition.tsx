import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Card, Edge, GREYC, MarkIcon, type P, Stage, pairs, polyPts } from '../2026-11-17-tournament-four-wins/parts';
import { AMB, Arc, G, Box45, ChRow, Chime, Counter, D, ERR, EVENC, Eq, GRN, Say, SLUG, type Seq, TICK, VIO } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CX = 480;
const T10 = polyPts(CX, 480, 290, 10);
const H9 = polyPts(CX, 480, 290, 9);
const T8 = polyPts(CX, 480, 290, 8);
const MID: P = [CX, 480];
const LP = (k: number): P => [CX + 100, 125 + 72 * k];
const LV = (k: number): P => [CX, 170 + 90 * k];

const Chords: React.FC<{ pts: P[]; s?: number; o?: number; color?: string; w?: number; r?: number }> = ({ pts, s = -1000, o = 0.5, color = GREYC, w = 3, r = 40 }) => (
  <>
    {pairs(pts.length).map(([a, b], k) => (
      <Edge key={k} a={pts[a]} b={pts[b]} r={r} w={w} o={o} color={color} s={s} dur={s < -500 ? 1 : 14} />
    ))}
  </>
);
const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Q10 = (on: [number, number, number]) => (
  <>
    Ten teams play a tournament in which <Mark on={on[0]}>every two teams play once</Mark>, and <Mark on={on[1]}>no game ends in a tie</Mark>. What is the <Mark on={on[2]}>largest possible number of teams with an odd number of wins</Mark>?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.14 * Math.max(0, Math.sin(((f - at(scene, 1, 0.3)) / 10) * 1.2)) * (f > at(scene, 1, 0.3) ? 1 : 0);
  return (
    <Bg>
      <Stage>
        <Chords pts={T10} />
        {T10.map((p, i) => <D key={i} p={p} />)}
      </Stage>
      <Card x={960} y={250} w={880} start={0} style={{ fontSize: 60, fontWeight: 800 }}>Games played: 0</Card>
      <Card x={960} y={430} w={880} start={at(scene, 1, 0.1)} style={{ fontSize: 60, fontWeight: 800 }}>
        All wins added up: <span style={{ display: 'inline-block', color: VIO, fontSize: 84, transform: `scale(${pulse})` }}>?</span>
      </Card>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number) => at(scene, 3, [0.17, 0.34, 0.57, 0.73, 0.88][i]);
  const bright = ease(f, at(scene, 0, 0.5), 14);
  return (
    <Bg>
      <Stage>
        <Chords pts={T10} />
        <g opacity={bright}><Chords pts={T10} o={0.9} color={VIO} w={3.5} s={at(scene, 0, 0.5)} /></g>
        {T10.map((p, i) => <D key={i} p={p} />)}
      </Stage>
      <Card x={940} y={120} w={940} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.35, padding: '22px 34px' }}>
        {Q10([at(scene, 0, 0.5), at(scene, 1, 0.1), at(scene, 2, 0.2)])}
      </Card>
      <ChRow x={940} y={640} start={() => at(scene, 3, 0)} lit={{ 0: lit(0), 1: lit(1), 2: lit(2), 3: lit(3), 4: lit(4) }} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const rowP = (k: number): P => [980 + 84 * k, 640];
    return (
    <Bg>
      <Stage>
        <Chords pts={T10} />
        {range(9).map((j) => (
          <Edge key={j} a={T10[0]} b={T10[j + 1]} r={40} w={7} color={VIO} s={at(scene, 0, 0.05) + j * 4} />
        ))}
        {T10.map((p, i) => <D key={i} p={p} />)}
        {range(10).map((k) => (
          <D key={k} p={rowP(k)} r={32} s={at(scene, 0, 0.55) + k * 3} seq={[[-1000, String(k), false], ...(k % 2 === 1 ? ([[at(scene, 1, 0.3), String(k), true]] as Seq) : [])]} size={40} />
        ))}
      </Stage>
      <Say x={1000} y={240} start={at(scene, 0, 0.12)} size={72} color={VIO}>9 games each</Say>
      <Say x={980} y={700} start={at(scene, 0, 0.7)} size={44} color={C.muted}>possible win counts</Say>
      <Card x={960} y={345} w={880} start={at(scene, 1, 0.25)} color={VIO} style={{ fontSize: 56, fontWeight: 800 }}>
        as many <span style={{ color: VIO }}>ODD</span> win counts as possible
      </Card>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1060} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.35, padding: '22px 34px' }}>{Q10([-100, -100, -100])}</Card>
    <ChRow x={130} y={640} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-count ----------
const Count: SceneComponent = ({ scene }) => {
  const star = range(9).map((j) => [0, j + 1] as const);
  const one = [T10[2], T10[7]];
  return (
    <Bg>
      <Stage>
        <Chords pts={T10} />
        {star.map(([a, b], j) => <Edge key={j} a={T10[a]} b={T10[b]} r={40} w={7} color={VIO} s={at(scene, 1, 0.1) + j * 3} end={at(scene, 2, 0.05)} />)}
        <Edge a={one[0]} b={one[1]} r={40} w={8} color={AMB} s={at(scene, 2, 0.05)} dur={14} end={at(scene, 3, 0.05)} />
        <Edge a={one[0]} b={one[1]} r={40} w={8} color={VIO} arrow s={at(scene, 3, 0.05)} dur={14} />
        {T10.map((p, i) => <D key={i} p={p} />)}
      </Stage>
      <Eq x={980} y={190} start={at(scene, 1, 0.45)} tex="10 \times 9 = 90" size={72} />
      <Pill x={980} y={310} start={at(scene, 2, 0.15)} color={AMB} size={48}>counted twice</Pill>
      <Eq x={980} y={420} start={at(scene, 2, 0.5)} tex="90 \div 2 = 45 \text{ games}" size={64} />
      <Pill x={1480} y={310} start={at(scene, 3, 0.3)} size={52}>1 win</Pill>
      <Eq x={980} y={560} start={at(scene, 4, 0.1)} tex="\text{wins}_1 + \text{wins}_2 + \cdots + \text{wins}_{10}" size={56} />
      <Eq x={980} y={660} start={at(scene, 4, 0.45)} tex="= \; 45" size={70} />
      <Box45 start={at(scene, 4, 0.45)} />
    </Bg>
  );
};

// ---------- sol1-parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colX = (c: number) => 130 + 170 * c;
  const slide = ease(f, at(scene, 1, 0.55), 22);
  const dot = (x: number, y: number, c = VIO) => <circle cx={x} cy={y} r={16} fill={c} />;
  const pair = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x - 24} y={y - 24} width={96} height={48} rx={24} fill={C.violetSoft} />
      {dot(x, y)}{dot(x + 48, y)}
    </g>
  );
  const e1: P = [1100 + 120 + 96, 230];
  const e2: P = [1100 + 96, 360];
  const nx: P = [1640, 295];
  const lerp = (a: P, b: P, t: number, dy = 0): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + dy * Math.sin(Math.PI * t)];
  const p1 = lerp(e1, [nx[0], nx[1]], slide);
  const p2 = lerp(e2, [nx[0] + 48, nx[1]], slide);
  return (
    <Bg>
      <Stage>
        {range(10).map((i) => <D key={i} p={[colX(i % 5), i < 5 ? 240 : 350]} seq={[[-1000, '?', true]]} />)}
        <G a={at(scene, 1, 0.1)}>
          <text x={940} y={236} fontSize={52} fontWeight={800} fill={C.ink}>5</text>
          <text x={1010} y={236} fontSize={52} fontWeight={800} fill={C.ink}>=</text>
          {pair(1100, 230)}{pair(1100 + 120, 230)}
          {slide < 0.01 ? dot(e1[0], e1[1], AMB) : <circle cx={e1[0]} cy={e1[1]} r={16} fill="none" stroke={AMB} strokeWidth={3} strokeDasharray="5 5" opacity={0.7} />}
          <text x={940} y={366} fontSize={52} fontWeight={800} fill={C.ink}>3</text>
          <text x={1010} y={366} fontSize={52} fontWeight={800} fill={C.ink}>=</text>
          {pair(1100, 360)}
          {slide < 0.01 ? dot(e2[0], e2[1], AMB) : <circle cx={e2[0]} cy={e2[1]} r={16} fill="none" stroke={AMB} strokeWidth={3} strokeDasharray="5 5" opacity={0.7} />}
          {slide >= 0.01 && <>{dot(p1[0], p1[1], AMB)}{dot(p2[0], p2[1], AMB)}</>}
          {slide > 0.9 && <rect x={nx[0] - 24} y={nx[1] - 24} width={96} height={48} rx={24} fill="none" stroke={AMB} strokeWidth={4} />}
        </G>
      </Stage>
      <Pill x={1450} y={365} start={at(scene, 1, 0.75)} color={AMB} size={44}>one more pair</Pill>
      {range(5).map((c) => <Say key={c} x={colX(c)} y={395} center start={at(scene, 2, 0.4) + c * 6} size={48} color={C.muted}>even</Say>)}
      <Eq x={940} y={450} start={at(scene, 2, 0.15)} tex="\text{odd} + \text{odd} = \text{even}" size={56} />
      <Say x={940} y={560} start={at(scene, 3, 0.1)} size={46}>even + even + even + even + even = even</Say>
      <Say x={940} y={650} start={at(scene, 3, 0.55)} size={56} color={C.ink}>even total <span style={{ color: ERR }}>≠</span> 45 is odd</Say>
      <div style={{ position: 'absolute', left: 120, top: 520, display: 'flex', alignItems: 'center', gap: 28, opacity: ease(f, at(scene, 4, 0.1), 12) }}>
        <div style={{ position: 'relative', background: C.card, borderRadius: 22, padding: '6px 34px', fontSize: 64, fontWeight: 800, border: `5px solid ${ease(f, at(scene, 4, 0.25), 8) > 0.5 ? ERR : 'transparent'}`, color: ease(f, at(scene, 4, 0.25), 8) > 0.5 ? ERR : C.ink }}>
          <span>10</span>
          <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 6, background: ERR, borderRadius: 3, transform: 'scaleX(' + ease(f, at(scene, 4, 0.25), 10) + ')' }} />
        </div>
      </div>
      <Pill x={120} y={650} start={at(scene, 4, 0.55)} color={GRN} size={56}>at most 9</Pill>
      <Box45 />
    </Bg>
  );
};

// ---------- sol1-build ----------
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lf = scene.lines[2].frames;
  const step = Math.floor((0.62 * Lf) / 8);
  const base = (i: number) => (i === 0 ? at(scene, 2, 0.04) : at(scene, 2, 0.3) + (i - 1) * step);
  const gap = (i: number) => (i === 0 ? 10 : 2);
  const fanEnd = (i: number) => base(i) + 3 * gap(i) + 12;
  const l4 = at(scene, 4, 0.0);
  const dimAll = 1 - 0.85 * ease(f, l4, 12);
  return (
    <Bg>
      <Stage>
        <g opacity={dimAll}>
          {range(9).flatMap((i) => range(4).map((j) => (
            <Edge key={`${i}-${j}`} a={H9[i]} b={H9[(i + j + 1) % 9]} r={40} w={i === 0 ? 7 : 6} color={VIO} arrow s={base(i) + j * gap(i)} dur={9} dim={[fanEnd(i) + 4, 0.2]} />
          )))}
          {/* L3: the top disc's two sides */}
          {range(4).map((j) => <Edge key={`o${j}`} a={H9[0]} b={H9[j + 1]} r={40} w={8} color={VIO} arrow s={at(scene, 3, 0.1) + j * 3} dur={9} />)}
          {range(4).map((j) => <Edge key={`i${j}`} a={H9[5 + j]} b={H9[0]} r={40} w={8} color={EVENC} arrow s={at(scene, 3, 0.45) + j * 3} dur={9} />)}
        </g>
        {range(9).map((i) => <Edge key={`m${i}`} a={H9[i]} b={MID} r={40} w={6} color={VIO} arrow s={at(scene, 4, 0.05) + i * 3} dur={10} />)}
        {H9.map((p, i) => <D key={i} p={p} s={at(scene, 1, 0.1) + i * 3} seq={[[-1000, ''], [fanEnd(i), '4', false], [at(scene, 4, 0.55), '5']]} />)}
        <D p={MID} s={at(scene, 1, 0.6)} seq={[[-1000, ''], [at(scene, 5, 0.05), '0']]} />
      </Stage>
      <Pill x={940} y={150} start={0} size={52}>Can 9 really happen?</Pill>
      <Say x={940} y={270} start={at(scene, 3, 0.1)} end={at(scene, 4, 0.1)} size={64} color={VIO}>4 ahead</Say>
      <Say x={940} y={370} start={at(scene, 3, 0.45)} end={at(scene, 4, 0.1)} size={64} color={EVENC}>4 behind</Say>
      <Eq x={940} y={270} start={at(scene, 4, 0.45)} tex="4 + 1 = 5" size={80} />
      <Eq x={940} y={420} start={at(scene, 5, 0.3)} tex="9 \times 5 + 0 = 45" size={80} />
      <ChRow x={940} y={640} start={() => at(scene, 6, 0.1)} won={[3, at(scene, 6, 0.75)]} />
      <Box45 tick={at(scene, 5, 0.75)} />
      <Confetti x={1300} y={660} start={at(scene, 6, 0.8)} seed={5} />
      <Chime at={at(scene, 6, 0.93)} />
    </Bg>
  );
};

// ---------- ladder (sol2-*) ----------
const Ladder: React.FC<{ seq?: (k: number) => Seq; r?: number; s?: (k: number) => number; pos?: (k: number) => P; n?: number; ring?: (k: number) => [number, number, string] | undefined }> = ({ seq, r = 32, s, pos = LP, n = 10, ring }) => (
  <>
    {range(n).map((k) => <D key={k} p={pos(k)} r={r} s={s ? s(k) : -1000} seq={seq ? seq(k) : [[-1000, '']]} size={r * 1.3} ring={ring?.(k)} />)}
  </>
);
/** state of the 10-ladder after sol2-ladder: 9..0; flips in sol2-flip change disc k pairs (1,3) -> 7 and (5,7) -> 3 */
const Lad10 = (flip1: number, flip2: number, base: number = -1000): ((k: number) => Seq) => (k) => {
  const w = 9 - k;
  const seq: Seq = [[base, String(w)]];
  if (k === 1 || k === 3) seq.push([flip1, '7']);
  if (k === 5 || k === 7) seq.push([flip2, '3']);
  return seq;
};

const SolLadder: SceneComponent = ({ scene }) => {
  const seq = (k: number): Seq => [[-1000, ''], [at(scene, 2, 0.05) + k * 5, String(9 - k), false], ...((9 - k) % 2 === 1 ? ([[at(scene, 3, 0.15), String(9 - k), true]] as Seq) : [])];
  const arc = (a: number) => range(9 - a).map((j) => {
    const b = a + 1 + j;
    const st = a === 0 ? at(scene, 1, 0.05) + j * 5 : a === 1 ? at(scene, 1, 0.4) + j * 4 : at(scene, 1, 0.65) + a * 4 + j * 1;
    return <Arc key={`${a}-${b}`} a={LP(a)} b={LP(b)} side={1} bulge={18 + 14 * (b - a)} s={st} dur={10} w={3.5} o={0.55} color={a === 0 ? VIO : a === 1 ? C.blue : GREYC} end={at(scene, 2, 0.3)} />;
  });
  return (
    <Bg>
      <Stage>
        {range(9).flatMap(arc)}
        <Ladder seq={seq} s={(k) => at(scene, 0, 0.1) + k * 3} />
      </Stage>
      <Counter x={1360} y={120} start={at(scene, 3, 0.15)} seq={[[-1000, 5]]} />
      <Say x={800} y={200} start={at(scene, 0, 0.4)} end={at(scene, 2, 0.1)} size={52} color={C.muted}>top = most wins</Say>
    </Bg>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const f1 = at(scene, 2, 0.5);
  const f2 = at(scene, 3, 0.45);
  const rot = 180 * ease(f, at(scene, 0, 0.6), 18);
  const ring = (k: number): [number, number, string] | undefined =>
    k === 1 || k === 3 ? [at(scene, 2, 0.05), f1 + 20, AMB] : k === 5 || k === 7 ? [at(scene, 3, 0.05), f2 + 20, AMB] : k === 9 ? [at(scene, 4, 0.5), 1e9, ERR] : undefined;
  return (
    <Bg>
      <Card x={920} y={200} w={920} start={0} style={{ height: 340, padding: 0 }}><div /></Card>
      <Stage>
        <Arc a={LP(1)} b={LP(3)} side={-1} bulge={110} s={at(scene, 2, 0.2)} end={at(scene, 3, 0.0)} color={AMB} dur={16} w={6} />
        <Arc a={LP(5)} b={LP(7)} side={-1} bulge={110} s={at(scene, 3, 0.2)} dur={16} color={AMB} w={6} />
        <Ladder seq={Lad10(f1, f2)} ring={ring} />
        {/* generic card: two discs and an arrow that turns round */}
        <G a={0}>
          <g transform={`translate(1380 375)`}>
            <D p={[-200, 0]} r={46} seq={[[-1000, 'A', false]]} />
            <D p={[200, 0]} r={46} seq={[[-1000, 'B', false]]} />
            <g transform={`rotate(${rot})`}>
              <line x1={-110} y1={0} x2={80} y2={0} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
              <path d="M 120 0 L 76 -26 L 76 26 Z" fill={VIO} />
            </g>
          </g>
        </G>
      </Stage>
      <Say x={940} y={440} start={at(scene, 0, 0.1)} size={44} color={C.muted}>arrow → loser</Say>
      <Say x={1180} y={215} start={at(scene, 1, 0.2)} size={64} color={ERR} center>−1</Say>
      <Say x={1580} y={215} start={at(scene, 1, 0.3)} size={64} color={GRN} center>+1</Say>
      <Say x={1600} y={436} start={at(scene, 1, 0.65)} size={48} center color={VIO}>odd ↔ even</Say>
      <Eq x={940} y={580} start={f1 - 6} end={at(scene, 3, 0)} tex="8 - 1 = 7" size={64} />
      <Eq x={1380} y={580} start={f1 - 6} end={at(scene, 3, 0)} tex="6 + 1 = 7" size={64} />
      <Eq x={940} y={580} start={f2 - 6} end={at(scene, 4, 0)} tex="4 - 1 = 3" size={64} />
      <Eq x={1380} y={580} start={f2 - 6} end={at(scene, 4, 0)} tex="2 + 1 = 3" size={64} />
      <Say x={300} y={780} start={at(scene, 4, 0.5)} size={48} color={ERR}>still even</Say>
      <Counter x={1360} y={110} start={at(scene, 2, 0)} seq={[[-1000, 5], [f1, 7], [f2, 9]]} />
    </Bg>
  );
};

const Never: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = (v: number) => 930 + 82 * v;
  const hops = [5, 7, 9, 3, 1];
  const hopAt = (v: number) => at(scene, 2, 0.15 + 0.14 * hops.indexOf(v));
  const cell = (v: number): [number, string, boolean?][] => [[-1000, String(v), v === 5 ? true : false], ...(hops.includes(v) && v !== 5 ? ([[hopAt(v), String(v), true]] as Seq) : [])];
  const cards = [
    { t: '2 even teams', r: '+2', c: GRN },
    { t: '2 odd teams', r: '−2', c: ERR },
    { t: '1 odd, 1 even', r: '0', c: C.muted },
  ];
  return (
    <Bg>
      <Stage>
        <Ladder r={34} pos={(k) => [110, 175 + 68 * k]} seq={(k) => [[-1000, [9, 7, 7, 7, 5, 3, 3, 3, 1, 0][k].toString()]]} />
        {range(11).map((v) => <D key={v} p={[sx(v), 700]} r={36} seq={cell(v)} s={at(scene, 2, 0)} size={48} />)}
        {/* hops of 2 */}
      </Stage>
      <Pill x={700} y={130} start={at(scene, 0, 0.1)} color={AMB} size={44}>flip every game that is different → any results</Pill>
      {cards.map((c, i) => (
        <Card key={i} x={940} y={230 + 105 * i} w={900} start={at(scene, 1, 0.1 + 0.25 * i)} end={at(scene, 3, 0)} style={{ padding: '8px 30px', fontSize: 52, fontWeight: 800 }}>
          {c.t} <span style={{ color: C.muted }}>→</span> <span style={{ color: c.c }}>{c.r}</span>
        </Card>
      ))}
      <Say x={940} y={580} start={at(scene, 2, 0.02)} size={48} color={C.muted}>odd teams</Say>
      <div style={{ position: 'absolute', left: sx(10) - 36, top: 664, width: 72, height: 72, opacity: ease(f, at(scene, 2, 0.9), 10) }}>
        <svg viewBox="0 0 72 72"><path d="M6 6 L66 66 M66 6 L6 66" stroke={ERR} strokeWidth={9} strokeLinecap="round" /></svg>
      </div>
      <Card x={930} y={240} w={930} start={at(scene, 3, 0.1)} color={ERR} style={{ padding: '10px 26px', fontSize: 46, fontWeight: 800 }}>Add the wins → what <span style={{ color: ERR }}>can't</span> happen</Card>
      <Card x={930} y={380} w={930} start={at(scene, 3, 0.5)} color={GRN} style={{ padding: '10px 26px', fontSize: 46, fontWeight: 800 }}>Flip games → build what <span style={{ color: GRN }}>can</span></Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { i: number; ch: string; x: number; y: number; body: React.ReactNode; bad: number }[] = [
    { i: 0, ch: 'E  10', x: 100, y: 228, bad: 0.85, body: <><div>10 odds → even total</div><div>even <span style={{ color: ERR }}>≠</span> 45</div></> },
    {
      i: 1, ch: 'A  5', x: 1000, y: 228, bad: 0.9,
      body: (
        <>
          <div>10 ÷ 2 = 5. It can happen, not the <span style={{ color: ERR }}>largest</span>.</div>
          <svg width={820} height={76} viewBox="0 0 820 76">
            {range(10).map((k) => <D key={k} p={[40 + 80 * k, 38]} r={36} seq={[[-1000, String(9 - k)]]} size={48} />)}
          </svg>
        </>
      ),
    },
    { i: 2, ch: 'B  6', x: 100, y: 552, bad: 0.9, body: <><div>6 odds → even</div><div>4 evens → even</div><div>even + even = even <span style={{ color: ERR }}>≠</span> 45</div></> },
    { i: 3, ch: 'C  8', x: 1000, y: 552, bad: 0.9, body: <><div>8 odds → even</div><div>2 evens → even</div><div>even + even = even <span style={{ color: ERR }}>≠</span> 45</div></> },
  ];
  return (
    <Bg>
      {cards.map((c) => {
        const bad = f >= at(scene, c.i, c.bad);
        return (
          <Card key={c.i} x={c.x} y={c.y} w={860} start={at(scene, c.i, 0)} color={bad ? ERR : undefined} style={{ height: 290, fontSize: 46, fontWeight: 700, lineHeight: 1.3, padding: '14px 30px', background: bad ? '#fdecec' : C.card }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: bad ? ERR : VIO, marginBottom: 6 }}>Choice {c.ch}</div>
            {c.body}
            {bad && <MarkIcon ok={false} size={64} x={760} y={14} start={at(scene, c.i, c.bad)} />}
          </Card>
        );
      })}
      <Box45 />
    </Bg>
  );
};

// ---------- variant ----------
const VQ = (on: number, on2: number) => (
  <>
    Now <Mark on={on}>8</Mark> teams play a tournament. Every two teams play once, and no game ends in a tie. <Mark on={on2}>What is the largest possible number of teams with an odd number of wins?</Mark>
  </>
);
const VariantQ: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Chords pts={T8} />
      {T8.map((p, i) => <D key={i} p={p} />)}
    </Stage>
    <Card x={940} y={200} w={940} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.38, padding: '24px 34px' }}>{VQ(at(scene, 0, 0.2), at(scene, 1, 0.1))}</Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => {
  const S = polyPts(300, 640, 160, 8);
  return (
    <Bg>
      <Card x={120} y={110} w={1060} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.35, padding: '22px 34px' }}>{VQ(-100, -100)}</Card>
      <Stage>
        <Chords pts={S} r={28} w={2.5} />
        {S.map((p, i) => <D key={i} p={p} r={28} />)}
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </Bg>
  );
};

const VarA: SceneComponent = ({ scene }) => {
  const f1 = at(scene, 4, 0.2);
  const seq = (k: number): Seq => {
    const w = 7 - k;
    const s: Seq = [[at(scene, 2, 0.1) + k * 6, String(w), false]];
    if (k === 1 || k === 3) s.push([f1, '5', true]);
    if (k === 5 || k === 7) s.push([f1 + 8, '1', true]);
    if (w % 2 === 1 && k !== 1 && k !== 3 && k !== 5 && k !== 7) s.push([at(scene, 2, 0.1) + k * 6, String(w), true]);
    return s;
  };
  const brk = (a: number, b: number, st: number) => {
    const y1 = LV(a)[1];
    const y2 = LV(b)[1];
    return <G a={st} key={a}><path d={`M ${CX - 60} ${y1} L ${CX - 80} ${y1} L ${CX - 80} ${y2} L ${CX - 60} ${y2}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" /></G>;
  };
  return (
    <Bg>
      <Stage>
        {brk(1, 3, at(scene, 3, 0.1))}
        {brk(5, 7, at(scene, 3, 0.5))}
        <Arc a={LV(1)} b={LV(3)} side={-1} bulge={120} s={at(scene, 4, 0.05)} dur={14} color={AMB} w={6} r={34} />
        <Arc a={LV(5)} b={LV(7)} side={-1} bulge={120} s={at(scene, 4, 0.55)} dur={14} color={AMB} w={6} r={34} />
        <Ladder n={8} r={34} pos={LV} seq={seq} s={(k) => at(scene, 2, 0.05) + k * 5} />
      </Stage>
      <Eq x={940} y={150} start={at(scene, 0, 0.1)} tex="8 \times 7 = 56" size={68} />
      <Eq x={940} y={250} start={at(scene, 0, 0.55)} tex="56 \div 2 = 28 \text{ wins}" size={68} />
      <Say x={940} y={380} start={at(scene, 1, 0.1)} size={56}>28 is even</Say>
      <Say x={940} y={470} start={at(scene, 1, 0.5)} size={52}>8 odds → even total</Say>
      <Pill x={1500} y={380} start={at(scene, 1, 0.8)} color={AMB} size={48}>possible?</Pill>
      <Say x={940} y={600} start={at(scene, 5, 0.35)} size={54} color={C.ink}>sum = 7+5+5+5+3+1+1+1 = 28</Say>
      <MarkIcon ok size={70} x={1300} y={725} start={at(scene, 5, 0.55)} />
      <Pill x={940} y={720} start={at(scene, 5, 0.65)} color={C.green} size={84}>8 teams</Pill>
      <Chime at={at(scene, 5, 0.93)} />
    </Bg>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={360} y={190} w={1200} start={at(scene, 0, 0.1)} color={VIO} style={{ fontSize: 72, fontWeight: 800, padding: '24px 40px' }}>1. Total: odd or even?</Card>
    <Card x={360} y={420} w={1200} start={at(scene, 1, 0.1)} color={GRN} style={{ fontSize: 72, fontWeight: 800, padding: '24px 40px' }}>2. Build an example</Card>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-count': Count,
  'sol1-parity': Parity,
  'sol1-build': Build,
  'sol2-ladder': SolLadder,
  'sol2-flip': Flip,
  'sol2-never': Never,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: ten teams, every pair connected, every disc a "?" ----------
export const Thumb: React.FC = () => {
  const T = polyPts(340, 300, 235, 10);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['No Ties', <span key="a" style={{ color: ERR }}>Allowed</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {pairs(10).map(([a, b], k) => <Edge key={k} a={T[a]} b={T[b]} r={44} w={4} color={GREYC} />)}
        {T.map((p, i) => <D key={i} p={p} r={44} seq={[[-1000, '?', false]]} size={56} />)}
      </svg>
    </ThumbFrame>
  );
};
