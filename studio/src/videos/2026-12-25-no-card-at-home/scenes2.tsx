import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SignOff } from '../../lib/Brand';
import { Arc, BLUE, Board, CardBox, Chip, Ding, G6, G8, Geo, GREEN, GREY, Hl, lerp, Lbl, NoLink, ORANGE, PURPLE, QCard, RED, Ring, six, Sp, Svg, TexAt, TICK, win, xs6, xs8 } from './parts';

/** Top-right running tally chips. */
const Tally: React.FC<{ four?: number; five?: number; pulse?: number; end?: number }> = ({ four = 0, five, pulse, end }) => (
  <>
    <Chip x={1560} y={110} color={GREEN} solid size={40} start={four} end={end} pulse={pulse}>4 cards: 9</Chip>
    {five !== undefined && <Chip x={1560} y={200} color={GREEN} solid size={40} start={five} end={end}>5 cards: 44</Chip>}
  </>
);

// ============================================================ sol2-four
const COLS: [string, string[]][] = [
  ['card 1 in spot 2', ['2143', '3142', '4123']],
  ['card 1 in spot 3', ['2413', '3412', '4312']],
  ['card 1 in spot 4', ['2341', '3421', '4321']],
];
export const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [760, 960, 1160, 1360];
  const g4: Geo = { xs, cy: 270, w: 130, h: 160, cw: 100, ch: 130, fs: 64, ls: 44, ly: 390 };
  const l1 = L(scene, 1, 0);
  const top = 1 - ease(f, l1 - 8, 10);
  return (
    <>
      <div style={{ opacity: top }}>
        <Board spots={[0, 1, 2, 3].map((i) => ({ label: i + 1 }))} g={g4} />
        {xs.map((x, i) => <CardBox key={i} x={x} y={110} n={i + 1} w={100} h={130} fs={64} rot={[-6, 5, -4, 6][i]} o={ease(f, 4 + 4 * i, 8)} />)}
      </div>
      {COLS.map(([head, rows], c) => {
        const st = [0.02, 0.4, 0.72][c];
        return (
          <div key={c}>
            <Lbl x={480 + 480 * c} y={225} w={460} size={44} color={PURPLE} start={L(scene, 1, st)}>{head}</Lbl>
            {rows.map((r, i) => (
              <Lbl key={i} x={480 + 480 * c} y={310 + 100 * i} w={420} size={76} start={L(scene, 1, st + 0.06 + 0.06 * i)}>
                {r.split('').map((d, j) => <span key={j} style={{ color: d === '1' ? PURPLE : C.ink, margin: '0 11px' }}>{d}</span>)}
              </Lbl>
            ))}
          </div>
        );
      })}
      <TexAt x={960} y={650} size={76} start={L(scene, 2, 0.15)} tex={'3 + 3 + 3 = 9'} />
      <Tally four={L(scene, 2, 0.5)} />
    </>
  );
};

// ============================================================ sol2-split
const gB = (x0: number): Geo => ({ xs: [0, 1, 2, 3, 4, 5].map((k) => x0 + 140 * k), cy: 500, w: 104, h: 134, cw: 84, ch: 112, fs: 56, ls: 40, ly: 610 });
export const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const o0 = 1 - ease(f, l1 - 8, 10), o1 = ease(f, l1, 12);
  const gl = gB(150), gr = gB(1070);
  const left: Sp[] = six((i) => (i === 0 ? { card: 2 } : i === 1 ? { card: 1, dim: 0.5 } : {}));
  const right: Sp[] = six((i) => (i === 1 ? { card: 1, dim: 0.5 } : {}));
  const hov = (g: Geo, cards: [number, number][], start: (j: number) => number) =>
    cards.map(([n, k], j) => <CardBox key={j} x={g.xs[k - 1]} y={330} n={n} w={84} h={112} fs={56} o={win(f, start(j))} />);
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Board spots={six((i) => (i === 1 ? { card: 1, dim: 0.45 } : {}))} g={G6} />
        <CardBox x={960} y={200} n={2} />
        <Lbl x={xs6[1]} y={625} size={44} color={C.muted} start={L(scene, 0, 0.3)}>done</Lbl>
      </div>
      <div style={{ opacity: o1 }}>
        <Lbl x={500} y={200} size={44} w={700} color={PURPLE} start={l1}>card 2 in spot 1</Lbl>
        <Board spots={left} g={gl} />
        {hov(gl, [[3, 3], [4, 4], [5, 5], [6, 6]], (j) => L(scene, 1, 0.3 + 0.08 * j))}
        {[3, 4, 5, 6].map((k, j) => <NoLink key={k} x={gl.xs[k - 1]} y1={394} y2={433} start={L(scene, 1, 0.35 + 0.08 * j)} />)}
        <TexAt x={500} y={660} size={90} color={GREEN} start={L(scene, 1, 0.8)} tex={'9'} w={300} />
      </div>
      <Lbl x={1420} y={200} size={44} w={700} color={PURPLE} start={L(scene, 2, 0.05)}>card 2 not in spot 1</Lbl>
      <div style={{ opacity: win(f, L(scene, 2, 0.05)) }}>
        <Board spots={right} g={gr} />
        {hov(gr, [[2, 1], [3, 3], [4, 4], [5, 5], [6, 6]], (j) => L(scene, 2, 0.15 + 0.1 * j))}
        {[1, 3, 4, 5, 6].map((k, j) => <NoLink key={k} x={gr.xs[k - 1]} y1={394} y2={433} start={L(scene, 2, 0.25 + 0.1 * j)} />)}
        <Lbl x={1420} y={668} size={44} color={RED} start={L(scene, 2, 0.7)} w={500}>not here!</Lbl>
      </div>
      <Chip x={1050} y={745} color={PURPLE} start={L(scene, 3, 0.2)} size={42}>same as 5 cards, no match: ?</Chip>
      <Tally four={0} />
    </>
  );
};

// ============================================================ sol2-five
const xf = [560, 760, 960, 1160, 1360];
export const SolFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const col = (i: number) => (i === 0 ? PURPLE : i === 1 ? ORANGE : GREY);
  const tri = [[0, -58], [50, 30], [-50, 30]];
  return (
    <>
      <Svg>
        {xf.map((x, i) => {
          const c = i === 0 ? ease(f, L(scene, 0, 0.3), 8) : 0;
          return (
            <g key={i}>
              <rect x={x - 62} y={175} width={124} height={150} rx={18} fill={i === 0 ? 'rgba(255,255,255,0.5)' : GREEN + '22'} stroke={i === 0 ? '#b7bdcc' : GREEN} strokeWidth={5} strokeDasharray={i === 0 ? '10 8' : undefined} opacity={1} />
              {c > 0 && <><path d={`M${x - 50} 187 L${x - 50 + 100 * c} ${187 + 126 * c}`} stroke={RED} strokeWidth={9} strokeLinecap="round" /><path d={`M${x + 50} 187 L${x + 50 - 100 * c} ${187 + 126 * c}`} stroke={RED} strokeWidth={9} strokeLinecap="round" /></>}
            </g>
          );
        })}
      </Svg>
      {xf.map((x, i) => <CardBox key={i} x={x} y={250} w={92} h={120} cc={col(i)} blank o={0.95} n={i === 0 ? 1 : undefined} />)}
      <Lbl x={xf[0]} y={338} size={40} color={PURPLE} w={200} start={4}>first</Lbl>
      <Lbl x={xf[1]} y={338} size={40} color={ORANGE} w={200} start={4}>friend</Lbl>
      <Lbl x={1000} y={400} size={44} color={GREEN} start={L(scene, 0, 0.4)} end={l1}>4 choices</Lbl>
      <Arc a={[xf[0], 168]} b={[xf[1] - 6, 168]} bend={-90} color={PURPLE} start={L(scene, 0, 0.7)} />
      {/* L1: they trade */}
      <Lbl x={480} y={440} size={46} color={PURPLE} start={l1}>they trade</Lbl>
      <Arc a={[xf[1], 168]} b={[xf[0] + 6, 168]} bend={-45} color={ORANGE} start={L(scene, 1, 0.1)} />
      {[0, 1, 2].map((i) => <CardBox key={i} x={400 + tri[i][0]} y={640 + tri[i][1]} w={54} h={70} cc={GREY} blank o={win(f, L(scene, 1, 0.3))} />)}
      <Ring cx={400} cy={645} r={95} dir={1} color={PURPLE} start={L(scene, 1, 0.45)} />
      <Ring cx={400} cy={645} r={128} dir={-1} color={ORANGE} start={L(scene, 1, 0.65)} />
      <TexAt x={680} y={595} size={96} color={GREEN} start={L(scene, 1, 0.85)} tex={'2'} w={200} />
      {/* L2: they don't trade */}
      <Lbl x={1440} y={440} size={46} color={PURPLE} start={l2}>they don't trade</Lbl>
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <CardBox x={1240 + 120 * i} y={555} w={64} h={84} cc={i === 0 ? ORANGE : GREY} blank o={win(f, L(scene, 2, 0.15 + 0.08 * i))} />
          <NoLink x={1240 + 120 * i} y1={600} y2={650} start={L(scene, 2, 0.3 + 0.08 * i)} />
          <div style={{ position: 'absolute', left: 1240 + 120 * i - 34, top: 650, width: 68, height: 68, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${i === 0 ? PURPLE : '#b7bdcc'}`, opacity: win(f, L(scene, 2, 0.3 + 0.08 * i)) }} />
        </div>
      ))}
      <TexAt x={1770} y={560} size={96} color={GREEN} start={L(scene, 2, 0.6)} tex={'9'} w={200} />
      <TexAt x={960} y={575} size={64} start={L(scene, 2, 0.7)} end={l3 - 4} tex={'2 + 9 = 11'} w={600} />
      <TexAt x={960} y={575} size={64} color={GREEN} start={L(scene, 3, 0.15)} tex={'4 \\times 11 = 44'} w={600} />
      <Tally four={0} five={L(scene, 3, 0.55)} pulse={L(scene, 2, 0.6)} />
    </>
  );
};

// ============================================================ sol2-total
export const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const o0 = 1 - ease(f, l1 - 6, 10);
  const g: Geo = { ...G6, cy: 290, ly: 450 };
  const spots = six((i) => (i === 0 ? { cross: l1 + 6 } : { ghost: true, card: 1, start: l1 }));
  const rowO = ease(f, l1, 10) * (1 - ease(f, l3 - 6, 10));
  const num = [0, 53, 53, 53, 53, 53];
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Chip x={420} y={190} color={PURPLE} start={2} size={44}>card 2 in spot 1</Chip>
        <Chip x={1010} y={190} color={PURPLE} start={L(scene, 0, 0.3)} size={44}>card 2 elsewhere</Chip>
        <TexAt x={620} y={290} size={96} start={L(scene, 0, 0.25)} tex={'9'} w={300} />
        <TexAt x={1290} y={290} size={96} start={L(scene, 0, 0.45)} tex={'44'} w={300} />
        <TexAt x={960} y={500} size={104} color={GREEN} start={L(scene, 0, 0.7)} tex={'9 + 44 = 53'} />
      </div>
      <div style={{ opacity: rowO }}>
        <Board spots={spots} g={g} />
        {num.map((n, i) => <TexAt key={i} x={xs6[i]} y={535} w={200} size={72} color={i === 0 ? RED : GREEN} start={L(scene, 1, 0.2 + 0.06 * i)} end={l2 - 4} tex={String(n)} />)}
        <TexAt x={960} y={690} size={84} start={L(scene, 1, 0.65)} end={l2 - 4} tex={'5 \\times 53 = 265'} />
        <TexAt x={960} y={560} size={80} start={L(scene, 2, 0.1)} end={L(scene, 2, 0.76)} tex={'\\dfrac{53}{265} = \\dfrac{53}{5 \\times 53}'} w={1400} />
        <TexAt x={960} y={560} size={80} start={L(scene, 2, 0.76)} tex={'\\dfrac{53}{265} = \\dfrac{\\cancel{53}}{5 \\times \\cancel{53}} = \\dfrac15'} w={1600} />
        <svg style={{ position: 'absolute', left: 1500, top: 670, transform: `scale(${ease(f, L(scene, 2, 0.95), 10)})` }} width={80} height={80} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Ding at={L(scene, 2, 1.0)} />
      <Chip x={420} y={250} color={PURPLE} size={52} start={l3}>Need the count? List the cases</Chip>
      <Chip x={420} y={400} color={GREEN} size={52} start={L(scene, 3, 0.45)}>Need a chance? Look for equal spots</Chip>
    </>
  );
};

// ============================================================ traps
const Head: React.FC<{ idx: number; letter: string; tex: string; show: number; small: number }> = ({ idx, letter, tex, show, small }) => {
  const f = useCurrentFrame();
  const p = ease(f, small, 14);
  if (f < show) return null;
  return (
    <div style={{ opacity: ease(f, show, 8), position: 'absolute', left: lerp(600, 40, p), top: lerp(50, 120 + 150 * idx, p), transform: `scale(${lerp(1, 0.8, p)})`, transformOrigin: 'left top', display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 30px', whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: RED }}>{letter}</span><Tex tex={tex} size={64} />
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => L(scene, i, t);
  const ax = (k: number) => 700 + 200 * k;
  const barY = 260;
  return (
    <>
      <Head idx={0} letter="A" tex={'\\dfrac16'} show={S(0)} small={S(2)} />
      <Head idx={1} letter="C" tex={'\\dfrac14'} show={S(2)} small={S(4)} />
      <Head idx={2} letter="D" tex={'\\dfrac13'} show={S(4)} small={S(5)} />
      <Head idx={3} letter="E" tex={'\\dfrac12'} show={S(5)} small={S(99)} />
      {/* A */}
      <div style={{ opacity: win(f, S(0, 0.1), S(2)) }}>
        <Svg>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const stub = k > 0 ? ease(f, S(1, 0.35 + 0.07 * k), 12) : 0;
            return (
              <g key={k}>
                <rect x={ax(k) - 80} y={barY} width={160} height={175} rx={14} fill={C.violetSoft} stroke={PURPLE} strokeWidth={4} />
                {stub > 0 && <rect x={ax(k) - 80} y={barY - 56 * stub} width={160} height={52 * stub} rx={10} fill={PURPLE} opacity={0.85} />}
              </g>
            );
          })}
          {(() => { const c = ease(f, S(1, 0.1), 10); return c > 0 ? <g><path d={`M${ax(0) - 70} ${barY + 10} L${ax(0) - 70 + 140 * c} ${barY + 140 * c}`} stroke={RED} strokeWidth={10} strokeLinecap="round" /><path d={`M${ax(0) + 70} ${barY + 10} L${ax(0) + 70 - 140 * c} ${barY + 140 * c}`} stroke={RED} strokeWidth={10} strokeLinecap="round" /></g> : null; })()}
        </Svg>
        {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{ position: 'absolute', left: ax(k) - 80, top: barY + 12, width: 160, textAlign: 'center' }}><Tex tex={'\\dfrac16'} size={52} /></div>)}
        {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{ position: 'absolute', left: ax(k) - 30, top: 450, width: 60, height: 60, borderRadius: '50%', border: '4px solid #b7bdcc', background: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k + 1}</div>)}
        <Lbl x={1200} y={545} size={48} color={C.muted} start={S(0, 0.3)} end={S(1, 0.1)}>plain shuffle: six equal bars</Lbl>
        <TexAt x={1240} y={625} w={1300} size={52} start={S(1, 0.6)} tex={'\\dfrac16 + \\dfrac16 \\div 5 = \\dfrac{5}{30} + \\dfrac{1}{30} = \\dfrac{6}{30} = \\dfrac15'} />
      </div>
      {/* C */}
      <div style={{ opacity: win(f, S(2, 0.1), S(4)) }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 760 + 210 * i;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x - 55, top: 330, width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', background: i === 0 ? GREEN : '#fff', color: i === 0 ? '#fff' : C.ink, border: `5px solid ${i === 0 ? GREEN : '#b7bdcc'}`, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 2}</div>
            </div>
          );
        })}
        <Lbl x={760} y={250} size={56} w={200} color={GREEN} start={S(2, 0.35)}>1</Lbl>
        <Lbl x={1390} y={250} size={56} w={500} color={C.muted} start={S(2, 0.5)}>4 others</Lbl>
        <Lbl x={1000} y={520} size={56} start={S(2, 0.6)} end={S(3)}>1 against 4</Lbl>
      </div>
      <div style={{ opacity: win(f, S(3, 0.1), S(4)) }}>
        <Svg><path d="M700 470 L700 490 L1660 490 L1660 470" fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, S(3, 0.2), 14)} /></Svg>
        <Lbl x={1180} y={520} size={60} color={GREEN} start={S(3, 0.35)}>1 out of 5</Lbl>
      </div>
      {/* D */}
      <div style={{ opacity: win(f, S(4, 0.1), S(5)) }}>
        {[0, 1, 2, 3].map((i) => <Dot key={i} x={720 + 110 * i} y={380} n={i + 1} cross={i === 0} t={S(4, 0.3)} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <Dot key={i} x={1250 + 110 * i} y={380} n={i + 1} cross={i === 0} t={S(4, 0.6)} />)}
        <Lbl x={830} y={260} size={48} start={S(4, 0.1)}>4 cards</Lbl>
        <Lbl x={1470} y={260} size={48} start={S(4, 0.5)}>6 cards</Lbl>
        <TexAt x={830} y={450} size={72} color={GREEN} start={S(4, 0.35)} tex={'\\dfrac13'} w={300} />
        <Lbl x={830} y={700} size={44} color={GREEN} start={S(4, 0.4)}>right for 4 cards</Lbl>
        <Lbl x={1470} y={470} size={56} color={C.muted} start={S(4, 0.65)}>5 open</Lbl>
      </div>
      {/* E */}
      <EBoxes f={f} t5={S(5, 0.2)} t6={S(6, 0.15)} t7={S(7)} />
    </>
  );
};
const Dot: React.FC<{ x: number; y: number; n: number; cross: boolean; t: number }> = ({ x, y, n, cross, t }) => {
  const f = useCurrentFrame();
  const o = win(f, t);
  return (
    <div style={{ position: 'absolute', left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `5px solid ${cross ? RED : '#b7bdcc'}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, color: cross ? RED : C.ink }}>
      {n}
      {cross && <svg style={{ position: 'absolute', inset: 0 }} width={84} height={84}><path d="M14 14 L70 70 M70 14 L14 70" stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>}
    </div>
  );
};
const EBoxes: React.FC<{ f: number; t5: number; t6: number; t7: number }> = ({ f, t5, t6, t7 }) => {
  const p = ease(f, t6, 24);
  const w1 = lerp(540, 220, p), w2 = lerp(540, 860, p), x1 = 640, x2 = x1 + w1 + 24;
  const o = win(f, t5, t7);
  const q = ease(f, t6 + 8, 14);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x1, top: 260, width: w1, height: 200, borderRadius: 22, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center' }}>{p < 0.5 ? 'there' : 'spot 2'}</div>
      <div style={{ position: 'absolute', left: x2, top: 260, width: w2, height: 200, borderRadius: 22, background: GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{p < 0.5 ? 'not there' : <div style={{ display: 'flex', width: '100%' }}>{[3, 4, 5, 6].map((n) => <div key={n} style={{ flex: 1, textAlign: 'center' }}>{n}</div>)}</div>}</div>
      {[1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: x2 + (w2 * i) / 4 - 3, top: 260, width: 6, height: 200, background: '#fff', opacity: q }} />)}
      <Lbl x={x1 + w1 / 2} y={490} w={300} size={48} color={GREEN} start={t6 + 12}>1 piece</Lbl>
      <Lbl x={x2 + w2 / 2} y={490} w={600} size={48} color={C.muted} start={t6 + 12}>4 pieces: spots 3, 4, 5, 6</Lbl>
    </div>
  );
};

// ============================================================ variant
const FAN8 = [-8, 6, -5, 7, -6, 5, -7, 6];
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 2, 0.15), 14);
  return (
    <>
      <Board spots={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ label: i + 1 }))} g={G8} />
      {xs8.map((x, i) => (i === 2 ? null : <CardBox key={i} x={x} y={190 + (i % 2) * 18} n={i + 1} cc={i === 0 ? '#fff' : undefined} w={100} h={130} fs={64} rot={FAN8[i]} o={ease(f, 2 + i, 8)} />))}
      <CardBox x={xs8[2]} y={190 - 36 * lift} n={3} w={100} h={130} fs={64} rot={lerp(FAN8[2], 0, lift)} scale={1 + 0.3 * lift} cc={lift > 0.5 ? PURPLE : undefined} glow={lift > 0.5} />
      <Chip x={620} y={650} color={RED} solid size={46} start={L(scene, 1, 0.15)}>no card in its own spot</Chip>
      <div style={{ position: 'absolute', left: 300, top: 760, width: 1320, textAlign: 'center', fontSize: 52, fontWeight: 700, opacity: win(f, L(scene, 2, 0.1)) }}>
        Is card 3 in an <Hl on={L(scene, 2, 0.5)} color={GREEN}>even-numbered spot</Hl>?
      </div>
    </>
  );
};

// ============================================================ try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={90} w={1060} size={46} text={<>Cards numbered 1 to 8 are placed in a random order into spots numbered 1 to 8, one card per spot. Given that no card is in the spot with its own number, what is the probability that card 3 is in an even-numbered spot?</>} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spots: Sp[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const s: Sp = { label: i + 1 };
    if (i === 2) { s.cross = L(scene, 0, 0.3); if (f >= L(scene, 2, 0.2)) { s.ring = RED; s.pulse = true; } }
    else if (i % 2 === 1 && f >= L(scene, 1, 0.15 + 0.1 * (i / 2 - 0.5))) s.ring = GREEN;
    return s;
  });
  return (
    <>
      <Board spots={spots} g={G8} />
      <CardBox x={960} y={170} n={3} w={100} h={130} fs={64} scale={1.2} glow />
      <Chip x={780} y={640} color={RED} solid size={56} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.1)}>7 spots left</Chip>
      <TexAt x={650} y={595} size={76} color={GREEN} start={L(scene, 1, 0.88)} tex={'\\dfrac47'} w={400} />
      <TexAt x={1300} y={610} size={80} color={RED} start={L(scene, 2, 0.15)} tex={'\\dfrac48 = \\dfrac12'} w={600} />
      <Ding at={L(scene, 1, 1.0)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spots = six((i) => {
    if (i === 0) return { cross: f >= L(scene, 1, 0) ? L(scene, 1, 0.1) : undefined };
    return { ring: f >= L(scene, 0, 0.4 + 0.08 * i) ? GREEN : undefined };
  });
  return (
    <>
      <Board spots={spots} g={{ ...G6, cy: 260, ly: 420 }} />
      <Lbl x={960} y={500} size={60} start={L(scene, 0, 0.5)}>alike → equally likely</Lbl>
      <Chip x={640} y={650} color={GREEN} solid size={48} start={L(scene, 1, 0.45)}>5 open</Chip>
      <TexAt x={1150} y={585} size={84} color={GREEN} start={L(scene, 1, 0.65)} tex={'\\dfrac15'} w={300} />
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
