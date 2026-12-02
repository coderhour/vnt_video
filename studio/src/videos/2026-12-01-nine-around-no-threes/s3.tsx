import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arc, ArcArrow, COLF, COLS, COLT, Cd, Chime, EX, Flag, FourRings, GN, MAIN, Pin, Pos, RD, Ring, SMALL, Strip, TICK, Tx, TexAt, XMark, OkMark, endOf, exCol, spot, tc, wt, win, PATS, GRID4, type It } from './parts';
import { QCard } from './s1';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const NONE = (n = 9): It[] => Array.from({ length: n }, () => ({ c: -2 }));
const G = COLT[1], P = COLT[2];
const sty = (size: number, color: string): React.CSSProperties => ({ fontSize: size, fontWeight: 900, color });

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, a, b, color, children, size = 52 }) => (
  <Cd x={x} y={y} a={a} b={b} color={color} style={{ ...sty(size, color), padding: '10px 36px' }}>{children}</Cd>
);

// ---------- patterns ----------
export const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tLand = wt(scene, 1, 'landmark');
  const tStop = wt(scene, 1, 'It stops');
  const tG = wt(scene, 2, 'green');
  const tP = wt(scene, 2, 'purple');
  const tBack = wt(scene, 2, "That's");
  const tWalk = wt(scene, 3, 'walking');
  const tOne = wt(scene, 3, 'one long');
  const tTwo = wt(scene, 3, 'two long');
  const t4 = at(scene, 4, 0);
  const sh = ease(f, t4, 20);
  const wob = f < tStop ? 7 * Math.sin(f * 0.33) * (1 - ease(f, tStop - 6, 6)) : 0;
  const items: It[] = NONE();
  [0, 4].forEach((k) => (items[k] = { c: 0 }));
  if (f >= tG) {
    const c = f >= tP && f < tBack ? 2 : 1;
    [1, 2, 3].forEach((k, i) => (items[k] = { c, o: ease(f, tG + 4 * i, 8) }));
  }
  if (f >= tWalk) items[4] = { c: 0 };
  if (f >= tOne) {
    const two = f >= tTwo;
    items[5] = { c: 2 };
    items[6] = two ? { c: 2 } : { c: 0 };
    items[7] = two ? { c: 0 } : { c: 2 };
    items[8] = { c: 2 };
  }
  items[0] = { c: 0 };
  const glow = ease(f, tLand, 10) * (1 - ease(f, tG, 10)) * (0.55 + 0.45 * Math.sin((f - tLand) * 0.3));
  const cx = lerp(MAIN.cx, 330, sh), R = lerp(MAIN.R, 200, sh), r = lerp(MAIN.r, 34, sh);
  const fl = spot(MAIN.cx, MAIN.cy, MAIN.R + 70, 2);
  return (
    <>
      <Arc from={0.5} to={3.5} color="rgba(245,159,10,0.8)" w={104} o={glow * (1 - sh)} />
      <Ring cx={cx} R={R} r={r} items={items} rot={wob} />
      <Flag x={fl.x} y={fl.y} o={ease(f, tLand, 10) * (1 - sh)} />
      <ArcArrow R={205} from={3.2} to={5.6} color={C.blue} o={ease(f, tWalk, 10) * (1 - ease(f, tOne, 10)) * (1 - sh)} />
      <Cd x={1440} y={350} a={wt(scene, 2, 'two ways')} b={t4 - 4} color={C.amber} style={sty(56, '#c47d00')}>choose its color: × 2</Cd>
      <Cd x={1440} y={480} a={tTwo + 6} b={t4 - 4} color={C.amber} style={sty(56, '#c47d00')}>next run, 1 or 2 long: × 2</Cd>
      <FourRings a={t4 + 12} />
      <Tx x={1190} y={150} a={at(scene, 4, 0.35)} size={64} weight={900} color={C.ink}>2 × 2 = 4 patterns</Tx>
    </>
  );
};

// ---------- fill ----------
export const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tC = [wt(scene, 0, 'three gray'), wt(scene, 0, 'three green'), wt(scene, 0, 'three purple')];
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0);
  const tF = wt(scene, 1, 'six ways');
  const ds: Record<number, number> = { 0: 9, 4: 3, 6: 6, 1: 1, 2: 4, 3: 7, 5: 2, 7: 5, 8: 8 };
  const items: It[] = PATS[0].map((c, k) => ({ c, d: ds[k], dO: ease(f, t1 + 4 + 6 * [0, 1, 2, 3, 4, 5, 6, 7, 8].indexOf(k), 10) }));
  const fl = spot(MAIN.cx, MAIN.cy, MAIN.R + 70, 2);
  const row = (c: number, y: number, label: string, nums: string) => (
    <>
      <Pos x={1000} y={y} a={tC[c]} b={t2 - 4} anchor="l" style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 76, height: 76, borderRadius: '50%', background: COLF[c], border: `7px solid ${COLS[c]}`, boxSizing: 'border-box' }} />
        <span style={sty(52, COLT[c])}>{label}</span>
      </Pos>
      <Pos x={1470} y={y} a={t1 + 6 * c} b={t2 - 4} anchor="l" style={sty(52, COLT[c])}>{nums}</Pos>
    </>
  );
  return (
    <>
      <Ring items={items} />
      <Flag x={fl.x} y={fl.y} o={ease(f, t3, 10)} />
      {row(0, 250, '3 gray', '3, 6, 9')}
      {row(1, 340, '3 green', '1, 4, 7')}
      {row(2, 430, '3 purple', '2, 5, 8')}
      <Tx x={1440} y={540} a={tF - 20} b={t2 - 4} size={42} color={C.muted}>each color: 3 × 2 × 1 = 6 ways</Tx>
      <TexAt x={1440} y={640} a={tF} b={t2 - 4} tex={`${tc(COLT[0], '6')} \\times ${tc(G, '6')} \\times ${tc(P, '6')} = 216`} size={72} />
      <TexAt x={1440} y={360} a={t2 + 4} tex="4 \times 216 = 864" size={92} />
      <Pos x={1440} y={520} a={t2 + 28} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={sty(52, C.ink)}>same count again</span>
      </Pos>
      <Tag x={1440} y={720} a={t3 + 8} color={C.amber} size={50}>landmark = free pin</Tag>
    </>
  );
};

// ---------- traps ----------
const ORDERS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const Head: React.FC<{ a: number; b: number; label: string }> = ({ a, b, label }) => (
  <Pos x={1440} y={235} a={a} b={b} style={{ background: RD, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900 }}>{label}</Pos>
);
const Body: React.FC<{ a: number; b: number; tex: string; size?: number; y?: number }> = ({ a, b, tex, size = 66, y = 370 }) => (
  <Cd x={1440} y={y} a={a} b={b} w={860} color={RD} style={{ padding: '18px 14px' }}>
    <Tex tex={tex} size={size} />
  </Cd>
);

const exItems = (extra?: (n: number, k: number) => Partial<NonNullable<It>>): It[] => EX.map((n, k) => ({ c: exCol(n), d: n, ...(extra ? extra(n, k) : {}) }));

const MIR_BASE = [0, 1, 0, 1, 1, 0, 2, 2, 2];
const MIR = MIR_BASE.map((_, k) => MIR_BASE[(9 - k) % 9]);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e0 = at(scene, 0, 0), e1 = at(scene, 1, 0), b0 = at(scene, 2, 0), b1 = at(scene, 3, 0);
  const d0 = at(scene, 4, 0), d1 = at(scene, 5, 0), a0 = at(scene, 6, 0), a1 = at(scene, 7, 0);
  const eEnd = b0 - 4, bEnd = d0 - 4, dEnd = a0 - 4;
  void fps;
  // E: rotate one step at a time
  const rs = e1 + 6, re = e1 + Math.round(scene.lines[1].frames * 0.85);
  const prog = Math.max(0, Math.min(1, (f - rs) / (re - rs)));
  const step = Math.floor(prog * 9);
  const within = prog * 9 - step;
  const rotE = f < rs ? 0 : 40 * (step + Math.min(1, within * 4));
  const eOut = 1 - ease(f, eEnd, 8);
  // B
  const bO = win(f, b0, bEnd);
  const bRing = (cx: number, cols: number[]) => <Ring cx={cx} cy={520} R={140} r={28} items={cols.map((c) => ({ c }))} o={bO} />;
  // D
  const dRing = win(f, d0, d1 - 4);
  const dStrips = win(f, d1, dEnd);
  // A
  const aLab = ease(f, a1, 10);
  const grp1 = [0, 3, 4].map((i) => ORDERS[i]);
  const grp2 = [1, 5, 2].map((i) => ORDERS[i]);
  return (
    <>
      {/* E */}
      <Ring items={exItems()} rot={rotE} o={win(f, e0, eEnd)} />
      <Pos x={MAIN.cx} y={MAIN.cy} a={e1 + 6} b={eEnd} style={sty(120, C.violet)}>× {f < rs ? 1 : Math.min(9, step + 1)}</Pos>
      <Head a={e0} b={eEnd} label="Choice E" />
      <Body a={wt(scene, 1, 'nine times too')} b={eEnd} tex="864 \times 9 = 7776" />
      {/* B */}
      {bRing(250, MIR_BASE)}
      {bRing(810, MIR)}
      <Tx x={250} y={760} a={b0 + 10} b={bEnd} size={48} color={C.ink}>runs: 1-2-3</Tx>
      <Tx x={810} y={760} a={b0 + 18} b={bEnd} size={48} color={C.ink}>runs: 3-2-1</Tx>
      <Tx x={530} y={520} a={b0 + 14} b={bEnd} size={54} color={C.violet}>mirror</Tx>
      <Tag x={530} y={300} a={b1} b={bEnd} color={RD} size={50}>never the same</Tag>
      <Head a={b0} b={bEnd} label="Choice B" />
      <Body a={b1 + 20} b={bEnd} tex="864 \div 2 = 432" />
      {/* D */}
      <Ring items={exItems()} o={dRing} />
      <ArcArrow R={205} from={0.2} to={7.6} color={GN} o={dRing} />
      <ArcArrow R={240} from={7.8} to={0.4} color={RD} dash ccw o={dRing * ease(f, wt(scene, 4, 'doubling'), 10)} />
      <Head a={d0} b={dEnd} label="Choice D" />
      <Body a={wt(scene, 4, 'doubling')} b={dEnd} size={50} tex={`6 \\times 2 \\times 2 \\times 6 \\times 6 \\;${tc(RD, '\\times 2')} = 1728`} />
      <Tx x={1440} y={480} a={wt(scene, 4, 'doubling') + 14} b={dEnd} size={46} color={RD}>the extra × 2 = direction</Tx>
      {ORDERS.map((o, i) => (
        <Strip key={i} x={i % 2 === 0 ? 120 : 540} y={[300, 400, 500][Math.floor(i / 2)]} order={o} a={d1 + 4 * i} b={dEnd} color={C.violet} hi={i === 0 || i === 5 ? GN : undefined} />
      ))}
      <Tx x={530} y={640} a={d1 + 30} b={dEnd} size={52} color={GN}>already both directions</Tx>
      <Tx x={1440} y={640} a={d1 + 34} b={dEnd} size={48} color={C.muted}>1-2-3 clockwise, 3-2-1 the other way</Tx>
      {/* A */}
      <Head a={a0} b={a0 + 99999} label="Choice A" />
      <Body a={wt(scene, 6, 'also treating')} b={a0 + 99999} size={52} tex={`${tc(RD, '2')} \\times 2 \\times 2 \\times 6 \\times 6 = 288`} />
      <Tx x={1440} y={480} a={wt(scene, 6, 'order as a circle')} size={46} color={RD}>2 orders, not 6</Tx>
      {grp1.map((o, i) => <Strip key={`g1${i}`} x={120} y={[300, 400, 500][i]} order={o} a={a0 + 4 * i} color={C.violet} hi={aLab > 0.5 ? C.amber : undefined} />)}
      {grp2.map((o, i) => <Strip key={`g2${i}`} x={540} y={[300, 400, 500][i]} order={o} a={a0 + 4 * i + 2} color={C.violet} hi={aLab > 0.5 ? C.blue : undefined} />)}
      <Tx x={320} y={640} a={a1} size={44} color="#c47d00">one circle order</Tx>
      <Tx x={740} y={640} a={a1} size={44} color={C.blue}>one circle order</Tx>
      <Tx x={1440} y={590} a={a1} size={46} color={C.ink}>9 pinned + turning the runs</Tx>
      <Tx x={1440} y={650} a={a1 + 8} size={52} color={RD}>= dividing twice</Tx>
      <TexAt x={1440} y={745} a={a1 + 20} tex="6 \to 2\ \text{orders}" size={60} />
    </>
  );
};

// ---------- variant ----------
const V8 = { cx: 1400, cy: 470, R: 250, r: 44 };
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring cx={V8.cx} cy={V8.cy} R={V8.R} r={V8.r} n={8} items={NONE(8)} />
    <Cd x={520} y={450} a={at(scene, 0, 0.1)} w={800} style={{ textAlign: 'left', padding: '24px 34px', whiteSpace: 'normal' }}>
      <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>Put 1 to 8 around a circle, with the same rules. How many placements?</div>
      <div style={{ fontSize: 48, fontWeight: 600, color: C.muted, marginTop: 14 }}>turns same, mirrors different, no neighbor sum a multiple of 3</div>
    </Cd>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Cd x={640} y={330} a={-1} w={1100} style={{ textAlign: 'left', padding: '24px 34px', whiteSpace: 'normal' }}>
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>Put 1 to 8 around a circle, with the same rules. How many placements?</div>
      <div style={{ fontSize: 48, fontWeight: 600, color: C.muted, marginTop: 14 }}>turns same, mirrors different, no neighbor sum a multiple of 3</div>
    </Cd>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tG = [at(scene, 0, 0.35), at(scene, 0, 0.5)];
  const tArcs = wt(scene, 0, 'two runs');
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0), t4 = at(scene, 4, 0);
  const tPick = wt(scene, 3, 'Choose which');
  const tTwo = wt(scene, 3, 'two ways');
  const tThen = wt(scene, 3, 'Then six');
  const tGr = wt(scene, 3, 'six ways for the greens');
  const tPu = wt(scene, 3, 'and six for');
  const items: It[] = NONE(8);
  items[0] = { c: 0, o: ease(f, tG[0], 10), sc: 0.6 + 0.4 * ease(f, tG[0], 10) };
  items[4] = { c: 0, o: ease(f, tG[1], 10), sc: 0.6 + 0.4 * ease(f, tG[1], 10) };
  if (f >= t2) {
    items[0] = { c: 0, d: 3, dO: ease(f, t2, 10) };
    items[4] = { c: 0, d: 6, dO: ease(f, t2 + 14, 10) };
  }
  let aC = -1, bC = -1;
  if (f >= tPick) { aC = 1; bC = 2; }
  if (f >= tTwo) { aC = 2; bC = 1; }
  if (f >= tThen) { aC = 1; bC = 2; }
  if (aC >= 0) {
    [1, 2, 3].forEach((k, i) => (items[k] = { c: aC, o: ease(f, tPick + 4 * i, 8), d: f >= tGr ? [1, 4, 7][i] : undefined, dO: ease(f, tGr + 8 * i, 10) }));
    [5, 6, 7].forEach((k, i) => (items[k] = { c: bC, o: ease(f, tPick + 4 * i + 2, 8), d: f >= tPu ? [2, 5, 8][i] : undefined, dO: ease(f, tPu + 8 * i, 10) }));
  }
  const p0 = spot(V8.cx, V8.cy, V8.R, 0, 8), p4 = spot(V8.cx, V8.cy, V8.R, 4, 8);
  const rowY = [230, 355, 480];
  const pr = (y: number, tex: string, ok: boolean, a: number) => (
    <>
      <Cd x={500} y={y} a={a} b={t3 - 4} w={560} color={ok ? GN : RD} style={{ padding: '2px 20px' }}>
        <Tex tex={tex} size={64} />
      </Cd>
      {ok ? <OkMark x={500 + 280} y={y - 40} a={a + 8} b={t3 - 4} /> : <XMark x={500 + 280} y={y - 40} a={a + 8} b={t3 - 4} />}
    </>
  );
  const pbT = at(scene, 4, 0.5);
  const pb = pop(f, pbT, fps);
  return (
    <>
      <Arc cx={V8.cx} cy={V8.cy} R={V8.R} n={8} from={0.5} to={3.5} color="rgba(60,131,246,0.13)" w={100} o={ease(f, tArcs, 14)} />
      <Arc cx={V8.cx} cy={V8.cy} R={V8.R} n={8} from={4.5} to={7.5} color="rgba(60,131,246,0.13)" w={100} o={ease(f, tArcs, 14)} />
      <Ring cx={V8.cx} cy={V8.cy} R={V8.R} r={V8.r} n={8} items={items} />
      <Pin x={p0.x} y={p0.y - 36} o={ease(f, t2, 4)} dy={-140 * (1 - ease(f, t2, 6))} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, t2 + 10, 10) * (1 - ease(f, t3, 10)) }}>
        <path d={`M ${p0.x} ${p0.y + 50} L ${p4.x} ${p4.y - 50}`} stroke={C.blue} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
      </svg>
      <Pos x={V8.cx} y={V8.cy} a={t2 + 14} b={t3} style={{ background: C.bg, padding: '2px 18px', borderRadius: 16, fontSize: 56, fontWeight: 800, color: C.blue }}>4 steps</Pos>
      {pr(rowY[2], '3 + 3', true, wt(scene, 1, 'two runs of three'))}
      <Cd x={500} y={230} a={wt(scene, 3, 'two ways')} w={760} style={{ ...sty(48, '#c47d00'), display: 'flex', justifyContent: 'space-between' }}><span>which run is green</span><span>× 2</span></Cd>
      <Cd x={500} y={340} a={tGr} w={760} style={{ ...sty(48, G), display: 'flex', justifyContent: 'space-between' }}><span>1, 4, 7 on green</span><span>× 6</span></Cd>
      <Cd x={500} y={440} a={tPu} w={760} style={{ ...sty(48, P), display: 'flex', justifyContent: 'space-between' }}><span>2, 5, 8 on purple</span><span>× 6</span></Cd>
      <Pos x={500} y={560} a={t4} style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex="2 \times 6 \times 6" size={84} />
        <span style={{ opacity: ease(f, at(scene, 4, 0.5), 8) }}><Tex tex="\; = 72" size={84} color={GN} /></span>
      </Pos>
      {pb > 0 && (
        <div style={{ position: 'absolute', left: 380, top: 640, width: 240, height: 240, borderRadius: '50%', background: GN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pb})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>72</div>
      )}
      <Chime at={endOf(scene, 4, 6)} />
    </>
  );
};

// ---------- recap ----------
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = ['numbers', 'remainders', 'pattern', 'fill'];
  const ts = [wt(scene, 0, 'numbers'), wt(scene, 0, 'remainders'), wt(scene, 0, 'color pattern'), wt(scene, 0, 'fill in')];
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const cols = [COLT[0], COLT[1], COLT[2], C.blue];
  const grid = [380, 760, 1160, 1540].map((cx) => ({ cx, cy: 510 }));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, ts[i], 10), transform: `translateY(${(1 - ease(f, ts[i], 12)) * 20}px)` }}>
            {i > 0 && <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>→</span>}
            <div style={{ background: C.card, border: `6px solid ${cols[i]}`, borderRadius: 26, padding: '14px 34px', fontSize: 54, fontWeight: 900, color: cols[i], boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{s}</div>
          </div>
        ))}
      </div>
      {PATS.map((pt, i) => (
        <Ring key={i} cx={grid[i].cx} cy={grid[i].cy} R={SMALL.R} r={SMALL.r} items={pt.map((c) => ({ c }))} o={win(f, t1 + 8 * i, t2)} />
      ))}
      <TexAt x={960} y={750} a={t1 + 40} b={t2} tex="4 \times 216 = 864" size={80} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
export { GRID4 };
