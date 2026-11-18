import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chp, F, Ln, Pl, SvgText, Tk, lerp, rng } from './fig';
import { AMB, BLU, Chime, Eq, GRN, Mk, ROSE, SLT, Say, Tag, TEAL, TICK, TokRow, VIO, pulse, ta, tg, tn, tk, tt, win, type ChipState } from './parts';

// =====================================================================================
// Figure E3: the dot grid (3 rows of 4).
const DX = (x: number) => 260 + 200 * x;
const DY = (y: number) => 700 - 200 * y;
const pt = (x: number, y: number): Pt => [DX(x), DY(y)];
const CH3 = ['196', '200', '204', '208', '220'];

/** Line through two lattice points extended 40 px past each end, drawn up to p. */
const Through: React.FC<{ a: [number, number]; b: [number, number]; color: string; p?: number; o?: number; w?: number; dash?: string; ext?: number }> = ({ a, b, color, p = 1, o = 1, w = 6, dash, ext = 40 }) => {
  const A = pt(...a);
  const B = pt(...b);
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  const s: Pt = [A[0] - u[0] * ext, A[1] - u[1] * ext];
  const e: Pt = [B[0] + u[0] * ext, B[1] + u[1] * ext];
  return <Ln a={s} b={e} color={color} w={w} o={o} p={p} dash={dash} />;
};

const Dots3: React.FC<{ appear?: number[]; rings?: Record<string, { c: string; o: number }>; pulseR?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ appear, rings = {}, pulseR = 0, children, under }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {under}
      {rng(3).map((y) =>
        rng(4).map((x) => {
          const o = appear ? ease(f, appear[y * 4 + x], 8) : 1;
          const rg = rings[`${x},${y}`];
          return (
            <g key={`${x}${y}`}>
              {rg && rg.o > 0 && <circle cx={DX(x)} cy={DY(y)} r={34} fill="none" stroke={rg.c} strokeWidth={8} opacity={rg.o} />}
              <circle cx={DX(x)} cy={DY(y)} r={18 + 6 * pulseR} fill={C.ink} opacity={o} />
            </g>
          );
        }),
      )}
      {children}
    </Stage>
  );
};

const VChips: React.FC<{ items: ChipState[]; x?: number; y?: number; tags?: Record<number, { text: string; start: number }>; o?: number }> = ({ items, x = 1580, y = 180, tags, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        const ci = ease(f, c.start, 10) * o;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y + i * 105, opacity: ci, background: bg, color: fg, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.08 * right})` }}>
              <span style={{ opacity: 0.6, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c.label}
            </div>
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: x - 580, width: 550, textAlign: 'right', top: y + i * 105 + 14, fontSize: 42, fontWeight: 800, color: C.muted, opacity: ease(f, tags[i].start, 8) * o, whiteSpace: 'nowrap' }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ap = rng(12).map((i) => at(scene, 0, 0.15) + Math.floor(i / 4) * 14 + (i % 4) * 3);
  const tri = win(f, at(scene, 1, 0.1), at(scene, 1, 0.8));
  const A = pt(0, 0);
  const B = pt(2, 1);
  const Cc = pt(1, 2);
  return (
    <>
      <Dots3 appear={ap}>
        <g opacity={F(f, at(scene, 0, 0.7), 10)}>
          <path d={`M ${DX(0)} 748 V 764 H ${DX(1)} V 748`} fill="none" stroke={C.muted} strokeWidth={5} />
          <SvgText x={(DX(0) + DX(1)) / 2} y={800} t="1" size={48} color={C.muted} />
        </g>
        {tri > 0 && <polygon points={`${A} ${B} ${Cc}`} fill="rgba(12,194,129,0.18)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={tri} />}
      </Dots3>
      <Say x={960} y={150} start={at(scene, 1, 0.1)} w={560} size={52} weight={800}>How many triangles have all 3 corners on these 12 dots?</Say>
      <VChips items={chips3((i) => at(scene, 2, 0.2 + i * 0.15))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Dots3 />
    <Say x={960} y={150} start={-20} w={560} size={52} weight={800}>How many triangles have all 3 corners on these 12 dots?</Say>
    <VChips items={chips3(() => -20)} />
    <Countdown scene={scene} seconds={5} x={1250} y={680} tick={TICK} />
  </>
);

const MoveEq: React.FC<{ x: number; y0: number; y1: number; t0: number; t1: number; tex: string; size: number }> = ({ x, y0, y1, t0, t1, tex, size }) => {
  const f = useCurrentFrame();
  const m = ease(f, t1, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: lerp(y0, y1, m), opacity: ease(f, t0, 10), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** Two scenes: part 1 = lines 0-9 (ends on the 200 reveal, then a hold), part 2 = lines 10-11. L() takes the original line numbers. */
const Ex3SolveImpl: React.FC<{ scene: Scene; part: 1 | 2 }> = ({ scene, part }) => {
  const f = useCurrentFrame();
  const L = (o: number, t = 0) => (part === 2 ? (o < 10 ? -1000 : at(scene, o - 10, t)) : at(scene, o, t));
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);
  const SL = '#475569';
  // rings
  const rings: Record<string, { c: string; o: number }> = {};
  const vOut = 1 - g(1, 0.05, 8);
  [[0, 0, 0.3], [2, 1, 0.48], [1, 2, 0.66]].forEach(([x, y, t]) => { rings[`${x},${y}`] = { c: VIO, o: g(0, t) * vOut }; });
  const redO = win(f, L(2, 0.3), L(3, 0.0));
  [0, 1, 2].forEach((x) => { rings[`${x},0`] = { c: C.red, o: redO }; });
  rng(4).forEach((c) => {
    const o = pulse(f, L(3, 0.36 + 0.07 * c), L(3, 0.36 + 0.07 * c + 0.06));
    if (o > 0) rng(4).filter((x) => x !== c).forEach((x) => { rings[`${x},2`] = { c: GRN, o }; });
  });
  // lines
  const rowP = rng(3).map((y) => F(f, L(3, 0.12 + 0.25 * y), 14));
  const rowO = 1 - g(4, 0.0, 10);
  const colP = rng(4).map((x) => F(f, L(4, 0.1 + 0.2 * x), 12));
  const colO = 1 - g(5, 0.0, 10);
  const s1 = F(f, L(5, 0.25), 20);
  const sl = [F(f, L(6, 0.08), 22), F(f, L(6, 0.46), 22), F(f, L(6, 0.62), 22)];
  const slantO = 1 - g(7, 0.0, 10);
  const ghost1 = F(f, L(7, 0.12), 24);
  const ghost2 = F(f, L(7, 0.5), 24);
  const ghostO = win(f, L(7, 0.1), L(8, 0.0));
  // strong beat
  const hit = L(9, 0.95);
  const rt = L(9, 0.72);
  const beat = pulse(f, hit, hit + 28);
  const tris: [[number, number], [number, number], [number, number]][] = [[[0, 0], [3, 1], [1, 2]], [[0, 1], [2, 0], [3, 2]], [[1, 0], [0, 2], [3, 2]]];
  const triO = tris.map((_, i) => pulse(f, hit + 4 + i * 10, hit + 16 + i * 10));
  const chipsO = F(f, L(9, 0.0), 10);
  const stackO = 1 - g(9, 0.0, 8);
  const rowsOut = 1 - g(10, 0.0, 10);
  return (
    <>
      <Dots3 rings={rings} pulseR={beat}>
        {rng(3).map((y) => (
          <g key={`r${y}`}>
            <Through a={[0, y]} b={[3, y]} color={SL} p={rowP[y]} o={rowO} />
          </g>
        ))}
        {rng(4).map((x) => <Through key={`c${x}`} a={[x, 0]} b={[x, 2]} color={SL} p={colP[x]} o={colO} />)}
        <Through a={[0, 0]} b={[2, 2]} color={SL} p={s1} o={slantO} />
        <Through a={[1, 0]} b={[3, 2]} color={SL} p={sl[0]} o={slantO} />
        <Through a={[0, 2]} b={[2, 0]} color={SL} p={sl[1]} o={slantO} />
        <Through a={[1, 2]} b={[3, 0]} color={SL} p={sl[2]} o={slantO} />
        <Through a={[0, 0]} b={[1.25, 2.5]} color={C.red} p={ghost1} o={ghostO} dash="14 12" ext={0} />
        <Through a={[0, 0]} b={[3.4, 1.7]} color={C.red} p={ghost2} o={ghostO} dash="14 12" ext={0} />
        <Through a={[0, 0]} b={[3, 0]} color={C.red} p={F(f, L(2, 0.4), 12)} o={redO} />
        {ghost1 > 0.9 && <SvgText x={510} y={188} t="✗" size={64} color={C.red} o={ghostO} />}
        {ghost2 > 0.9 && <SvgText x={950} y={352} t="✗" size={64} color={C.red} o={ghostO} />}
        {tris.map((t, i) => (triO[i] > 0 ? <polygon key={i} points={t.map((p) => pt(...p)).join(' ')} fill="rgba(12,194,129,0.2)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={triO[i]} /> : null))}
        {[0, 1, 2, 3].map((x) => <SvgText key={x} x={DX(x)} y={244} t="1" size={52} color={SL} o={F(f, L(4, 0.12 + 0.2 * x), 8) * colO} />)}
      </Dots3>
      <Pl f={f} x={960} y={150} color={GRN} start={L(0, 0.2)} out={L(1, 0.0)} size={46}>3 corners → choose</Pl>
      <div style={{ opacity: rowsOut }}>
        <div style={{ opacity: 1 - g(3, 0.0, 10) }}>
          <TokRow x={960} y={300} size={56} toks={[
            { tex: tt('12'), show: g(1, 0.06) }, { tex: '\\times', show: g(1, 0.12) }, { tex: tt('11'), show: g(1, 0.14) }, { tex: '\\times', show: g(1, 0.2) }, { tex: tt('10'), show: g(1, 0.22) }, { tex: '=', show: g(1, 0.3) }, { tex: tt('1320'), show: g(1, 0.34) },
          ]} />
          <TokRow x={960} y={390} size={56} toks={[
            { tex: ta('3'), show: g(1, 0.5) }, { tex: '\\times', show: g(1, 0.54) }, { tex: ta('2'), show: g(1, 0.58) }, { tex: '\\times', show: g(1, 0.62) }, { tex: ta('1'), show: g(1, 0.66) }, { tex: '=', show: g(1, 0.72) }, { tex: ta('6'), show: g(1, 0.74) },
          ]} />
        </div>
        <div style={{ opacity: 1 - g(9, 0.0, 8) }}><MoveEx f={f} t0={L(1, 0.78)} t1={L(3, 0.0)} /></div>
      </div>
      <Tag x={960} y={640} start={L(2, 0.5)} out={L(3, 0.0)} color={C.red} size={44}>not a triangle</Tag>
      <Mk x={896} y={634} ok={false} start={L(2, 0.5)} out={L(3, 0.0)} />
      {[2, 1, 0].map((y, i) => (
        <Eq key={y} x={940} y={DY(y) - 55} start={L(3, 0.2 + 0.25 * i)} out={L(4, 0.0)} tex={`\\binom{${tn('4')}}{${tk('3')}} = ${tg('4')}`} size={50} />
      ))}
      <div style={{ opacity: stackO }}>
        <Eq x={1470} y={310} start={L(3, 0.84)} tex={`3 \\times 4 = ${tg('12')}`} size={52} />
        <Eq x={1470} y={390} start={L(4, 0.84)} tex={`4 \\times 1 = ${tg('4')}`} size={52} />
        <Eq x={1470} y={470} start={L(6, 0.86)} tex={`2 + 2 = ${tg('4')}`} size={52} />
      </div>
      <Eq x={940} y={330} start={L(6, 0.3)} out={L(7, 0.0)} tex={`\\nearrow\\ 2`} size={64} />
      <Eq x={940} y={430} start={L(6, 0.7)} out={L(7, 0.0)} tex={`\\searrow\\ 2`} size={64} />
      <Tag x={920} y={300} start={L(7, 0.12)} out={L(8, 0.0)} color={C.red} size={42}>needs a 5th row</Tag>
      <Tag x={920} y={400} start={L(7, 0.5)} out={L(8, 0.0)} color={C.red} size={42}>needs a 5th column</Tag>
      <div style={{ opacity: rowsOut }}>
        <Eq x={960} y={560} start={L(8, 0.3)} tex={`12 + 4 + 4 = ${tg('20')}`} size={64} />
        <Eq x={960} y={660} start={L(9, 0.3)} tex={`220 - 20 = ${f >= rt ? tg('200') : '{\\color{transparent}200}'}`} size={64} />
      </div>
      <VChips
        items={chips3(() => L(9, 0.0), [{ dim: L(11, 0.9) }, { right: hit }, { dim: L(10, 0.45) }, { dim: L(10, 0.9) }, { dim: L(11, 0.9) }].map((c, i) => (i === 0 ? { dim: L(11, 0.45) } : i === 4 ? { dim: L(11, 0.9) } : c)))}
        tags={{ 2: { text: '220 − 12 − 4', start: L(10, 0.5) }, 3: { text: '220 − 12', start: L(10, 0.92) }, 0: { text: '220 − 12 − 4 − 4 − 4', start: L(11, 0.5) }, 4: { text: 'no lines taken away', start: L(11, 0.92) } }}
        o={chipsO}
      />
      {part === 1 && <Chime at={L(9, 0.97)} />}
    </>
  );
};
export const Ex3Solve: SceneComponent = ({ scene }) => <Ex3SolveImpl scene={scene} part={1} />;
export const Ex3Solve2: SceneComponent = ({ scene }) => <Ex3SolveImpl scene={scene} part={2} />;

/** `\binom{12}{3} = 1320 \div 6 = 220`: appears under the other rows, then slides to the top. */
const MoveEx: React.FC<{ f: number; t0: number; t1: number }> = ({ t0, t1 }) => (
  <MoveEq x={960} y0={480} y1={125} t0={t0 - 24} t1={t1} size={56} tex={`\\binom{${tn('12')}}{${tk('3')}} = ${tt('1320')} \\div ${ta('6')} = ${tg('220')}`} />
);

// =====================================================================================
const Cards: React.FC<{ f: number; sw: number; start: number; out: number; a: string; b: string }> = ({ f, sw, start, out, a, b }) => {
  void [f, sw, start, out, a, b];
  return null;
};
void Cards;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // original 8-line numbering; the "Trap 1:" header line was cut, so old 0 and 1 share the first line
  const L = (i: number, t = 0) => at(scene, i === 0 ? 0 : i - 1, t);
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);
  const t1 = (1 - g(3, 0.0, 12));
  const t2 = g(3, 0.0, 8) * (1 - g(5, 0.0, 12));
  const t3 = g(5, 0.0, 8) * (1 - g(7, 0.0, 12));
  const t4 = g(7, 0.0, 8);
  const card = (x: number, o: number, who: [string, string], jobs: [string, string]) => (
    <div style={{ position: 'absolute', left: x, top: 390, width: 540, height: 330, background: C.card, borderRadius: 34, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 40 + i * 260, top: 40, width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, background: '#e8edf5', border: `3px solid ${SLT}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900 }}>{who[i]}</div>
          <div style={{ background: i === 0 ? VIO : TEAL, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 44, fontWeight: 900 }}>{jobs[i]}</div>
        </div>
      ))}
    </div>
  );
  const c1 = g(1, 0.35, 12);
  const c2 = g(1, 0.7, 12);
  // trap 2 / 3 helpers
  const six = ['A B C', 'A C B', 'B A C', 'B C A', 'C A B', 'C B A'];
  const girlsX = (i: number) => 240 + 150 * i;
  return (
    <>
      {/* ---------- trap 1 ---------- */}
      <div style={{ opacity: t1 }}>
        <Tag x={100} y={130} start={L(0, 0.1)} color={C.red} size={72}>Trap 1</Tag>
        <Say x={470} y={140} start={L(0, 0.5)} w={1300} size={62} weight={900}>using choose when order DOES matter</Say>
        <Stage>
          {rng(5).map((i) => <Tk key={i} cx={200 + 130 * i} cy={320} l={'ABCDE'[i]} r={46} o={F(f, L(1, 0.05 + 0.06 * i), 8)} />)}
        </Stage>
        {card(100, c1, ['A', 'B'], ['President', 'Vice'])}
        {card(680, c2, ['B', 'A'], ['President', 'Vice'])}
        <div style={{ position: 'absolute', left: 632, top: 520, fontSize: 80, fontWeight: 900, color: C.red, opacity: c2 }}>≠</div>
        <Eq x={1300} y={330} start={L(2, 0.35)} tex={`${tt('5 \\times 4')} = ${tt('20')}`} size={84} />
        <Mk x={1805} y={350} ok start={L(2, 0.5)} />
        <Eq x={1300} y={450} start={L(2, 0.6)} tex={`\\binom{5}{2} = ${C.red ? '{\\color{#ef4343}10}' : '10'}`} size={84} />
        <Tag x={1300} y={600} start={L(2, 0.8)} color={C.red} size={46}>pairs, not jobs</Tag>
      </div>

      {/* ---------- trap 2 ---------- */}
      <div style={{ opacity: t2 }}>
        <Tag x={100} y={130} start={L(3, 0.0)} color={C.red} size={72}>Trap 2</Tag>
        <Say x={470} y={140} start={L(3, 0.1)} w={1300} size={62} weight={900}>dividing by k, not k!</Say>
        <div style={{ opacity: 1 - 0.5 * g(4, 0.0, 10) }}>
          <Eq x={140} y={290} start={L(3, 0.3)} tex={`${tt('60')} \\div 3 = {\\color{#ef4343}20}`} size={120} />
          <Mk x={900} y={312} ok={false} start={L(3, 0.7)} />
          <Say x={990} y={300} start={L(3, 0.85)} w={600} size={64} weight={900} color={C.red}>too many!</Say>
        </div>
        <Stage>{six.map((s, i) => (
          <Chp key={s} cx={290 + 260 * (i % 3)} cy={510 + 100 * Math.floor(i / 3)} w={220} h={84} t={s} stroke={TEAL} fs={48} o={F(f, L(4, 0.08 + 0.08 * i), 8)} sc={0.9 + 0.1 * pop(f, L(4, 0.08 + 0.08 * i))} />
        ))}</Stage>
        <Say x={120} y={690} start={L(4, 0.2)} w={900} size={52} weight={900} color={ta('') ? AMB : AMB}>3 kids line up 6 ways</Say>
        <Eq x={1010} y={500} start={L(4, 0.55)} tex={`${tt('60')} \\div ${ta('6')} = ${tg('10')}`} size={120} />
        <Mk x={1650} y={680} ok start={L(4, 0.8)} />
      </div>

      {/* ---------- trap 3 ---------- */}
      <div style={{ opacity: t3 }}>
        <Tag x={100} y={130} start={L(5, 0.05)} color={C.red} size={72}>Trap 3</Tag>
        <Say x={470} y={140} start={L(5, 0.2)} w={1300} size={62} weight={900}>picking the must-haves first</Say>
        <Stage>
          {rng(4).map((i) => <Tk key={`g${i}`} cx={girlsX(i)} cy={380} r={52} fill="#fbcfe0" outline={ROSE} o={F(f, L(5, 0.15 + 0.05 * i), 8)} ring={i < 2 ? F(f, L(5, 0.45), 10) : 0} ringColor={ROSE} />)}
          {rng(6).map((i) => <Tk key={`b${i}`} cx={girlsX(i)} cy={570} r={52} sq fill="#cbd5e1" outline={SLT} o={F(f, L(5, 0.3 + 0.03 * i), 8)} />)}
          <path d="M 465 305 H 765 V 455 H 1065 V 650 H 165 V 455 H 465 Z" fill="rgba(12,194,129,0.07)" stroke={GRN} strokeWidth={6} strokeDasharray="16 12" strokeLinejoin="round" opacity={F(f, L(5, 0.75), 12)} />
          <SvgText x={315} y={282} t="2 must-haves" size={44} color={ROSE} o={F(f, L(5, 0.45), 10)} />
          <SvgText x={165} y={705} t="any 2 of the other 8" size={48} color={GRN} o={F(f, L(5, 0.78), 10)} anchor="start" />
        </Stage>
        <Eq x={1160} y={240} start={L(6, 0.08)} tex={`\\binom{${tn('4')}}{2} = ${tg('6')}`} size={84} />
        <Eq x={1160} y={380} start={L(6, 0.3)} tex={`\\binom{${tn('8')}}{2} = ${tg('28')}`} size={84} />
        <Eq x={1160} y={540} start={L(6, 0.55)} tex={`6 \\times 28 = {\\color{#ef4343}168}`} size={96} />
        <Mk x={1830} y={570} ok={false} start={L(6, 0.8)} />
        <Tag x={1160} y={690} start={L(6, 0.85)} color={C.red} size={44}>but the answer is 115</Tag>
      </div>

      {/* ---------- one committee, three times ---------- */}
      <div style={{ opacity: t4 }}>
        <Tag x={100} y={130} start={L(7, 0.0)} color={C.red} size={72}>Trap 3</Tag>
        <Say x={470} y={140} start={L(7, 0.1)} w={1300} size={62} weight={900}>one committee, counted 3 times</Say>
        <Stage>
          {rng(3).map((c) => {
            const must: [number, number][] = [[0, 1], [0, 2], [1, 2]];
            const y = 330 + c * 170;
            const t = L(7, 0.12 + 0.2 * c);
            return (
              <g key={c} opacity={ease(f, t, 10)}>
                <rect x={110} y={y - 75} width={760} height={150} rx={32} fill={C.card} stroke={C.line} strokeWidth={4} />
                {rng(4).map((i) => (
                  <Tk key={i} cx={210 + 170 * i} cy={y} r={50} l={i < 3 ? String(i + 1) : 'B'} fill={i < 3 ? '#fbcfe0' : '#cbd5e1'} outline={i < 3 ? ROSE : SLT} sq={i === 3} ring={must[c].includes(i) ? 1 : 0} ringColor={ROSE} />
                ))}
                <SvgText x={920} y={y} t={`must-haves: ${must[c][0] + 1} + ${must[c][1] + 1}`} size={44} color={ROSE} anchor="start" />
              </g>
            );
          })}
        </Stage>
        <Tag x={1350} y={410} start={L(7, 0.7)} color={AMB} size={56}>counted 3 times</Tag>
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 600, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Eq x={130} y={125} start={at(scene, 0, 0.05)} tex={`\\binom{${tn('n')}}{${tk('k')}} = \\dfrac{${tt(`${tn('n')} \\times (${tn('n')}-1) \\times \\cdots`)}}{${ta(`${tk('k')}!`)}}`} size={100} />
      <Eq x={130} y={390} start={at(scene, 0, 0.15)} tex={`\\binom{${tn('n')}}{${tk('k')}} = \\dfrac{${tn('n')}!}{${ta(`${tk('k')}!`)}\\,${ta(`(${tn('n')}-${tk('k')})!`)}}`} size={84} />
      <Eq x={1070} y={390} start={at(scene, 0, 0.23)} tex={`\\binom{${tn('n')}}{2} = \\dfrac{${tn('n')}(${tn('n')}-1)}{${ta('2')}}`} size={84} />
      <Pl f={f} x={130} y={655} color={GRN} start={at(scene, 0, 0.32)} size={54}>order doesn't matter</Pl>
      <SignOff start={at(scene, 0, 0.62)} text="Choose wisely!" />
      <div style={{ display: 'none' }}>{g(0, 0)}</div>
    </>
  );
};
void [lerp, SvgText, Chp, Mk, Pl, Ln, win, BLU, ROSE, GRN];
