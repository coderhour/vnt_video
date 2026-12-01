import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, range } from '../../lib/anim';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CaseRow, Chips, RuleSmall } from './s1';
import { Cd, Chime, Ck, Doms, E, EVT, GN, GREY, Legend, Marks, Mk, O, OD, Pos, RD, Str, TICK, Tx, Xx, domX, endOf, type Bl, type Ct, wt } from './parts';

const T = String.raw;
const PX = 1560;
const ORDERS = ['OOEE', 'OEOE', 'OEEO', 'EOOE', 'EEOO', 'EOEO'];

// ---------- two-each ----------
export const TwoEach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8), t9 = L(9);
  const gridPos = (k: number) => ({ x: 230 + 530 * (k % 2), y: 300 + 140 * Math.floor(k / 2) });
  // one-switch caret spots for the grid (gap index) per order
  const SW: Record<string, number[]> = { OEOE: [2], OEEO: [3], EOOE: [1], EEOO: [2], EOEO: [1, 3] };

  // idx0: letters + blanks
  const l0 = ['O', 'O', 'E', 'E', '_', '_'];
  // idx4: blank demo on OOEE
  const tSame = wt(scene, 4, 'Both blanks');
  const tDiff = wt(scene, 4, 'Two different');
  const tSo = wt(scene, 4, 'So fifteen');
  const pairs: [number, number][] = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) pairs.push([a, b]);
  let demo: Bl[] = [];
  let cnt = 0;
  let cntLabel = '';
  if (f >= tSame && f < tDiff) {
    const k = Math.min(4, Math.floor(((f - tSame) / (tDiff - tSame)) * 5));
    demo = [{ gap: k, p: ease(f, tSame + ((tDiff - tSame) / 5) * k, 6) }, { gap: k, p: ease(f, tSame + ((tDiff - tSame) / 5) * k, 6) }];
    cnt = k + 1;
    cntLabel = 'same gap';
  } else if (f >= tDiff && f < tSo) {
    const k = Math.min(9, Math.floor(((f - tDiff) / (tSo - tDiff)) * 10));
    const q = ease(f, tDiff + ((tSo - tDiff) / 10) * k, 5);
    demo = [{ gap: pairs[k][0], p: q }, { gap: pairs[k][1], p: q }];
    cnt = k + 1;
    cntLabel = 'two gaps';
  }
  // idx6: second blank slides across the 5 gaps of OEOE (first blank fixed in the red spot)
  const tSec = wt(scene, 6, 'The other blank');
  const tEach = wt(scene, 6, 'Five ways each');
  const sec = f >= tSec && f < tEach ? Math.min(4, Math.floor(((f - tSec) / (tEach - tSec)) * 5)) : f >= tEach ? 4 : -1;
  const blanks6: Bl[] = [{ gap: 2, p: ease(f, t6, 8) }, ...(sec >= 0 ? [{ gap: sec, p: ease(f, tSec + ((tEach - tSec) / 5) * sec, 6) }] : [])];
  // idx5: grid carets and blanks
  const tCar = wt(scene, 5, 'Four orders');
  const tBlk = wt(scene, 5, 'One blank');
  const gridStr = (k: number) => {
    const w = ORDERS[k];
    const sw = SW[w];
    const carets: Ct[] = f >= tCar && f < t6 && sw && k !== 5 ? sw.map((g) => ({ gap: g, o: ease(f, tCar + 6 * k, 8) })) : [];
    const blanks: Bl[] = f >= tBlk && f < t6 && sw && k !== 5 ? sw.map((g) => ({ gap: g, p: ease(f, tBlk + 8 * k, 10) })) : [];
    const safe = k === 0 && f >= t3 && f < t5 ? GN : null;
    const vis = f >= t1 && f < t2 ? ease(f, t1 + 5 * k, 10) * (1 - ease(f, t2 - 8, 8)) : f >= t5 && f < t6 ? ease(f, t5, 8) * (1 - ease(f, t6 - 8, 8)) : 0;
    return <Str key={k} letters={w} x={gridPos(k).x} y={gridPos(k).y} size={76} pitch={95} o={vis} carets={carets} blanks={blanks} frame={safe} />;
  };
  // big OOEE (idx2..idx4)
  const bigOO = f >= t2 && f < t5;
  // idx7: EOEO
  const tBoth = wt(scene, 7, 'Both blanks');
  const blanks7: Bl[] = [{ gap: 1, p: ease(f, tBoth, 10) }, { gap: 3, p: ease(f, tBoth + 12, 10) }];

  const SUMX = PX;
  const fadeBig = (f >= t5 ? 0 : 1);
  void fadeBig;

  // idx9 case-sum
  const sA = wt(scene, 9, 'One plus');
  const sB = wt(scene, 9, 'twenty-five');
  const sC = wt(scene, 9, 'thirty-six');
  const sD = wt(scene, 9, 'plus one is');
  const sEq = wt(scene, 9, 'sixty-three', 0.5);
  const sChip = wt(scene, 9, 'Choice D');

  return (
    <>
      <Legend a={t1} />
      <RuleSmall a={-1} />
      {/* idx0 */}
      <Tx x={620} y={220} a={L(0, 0.1)} b={t1} size={56}>2 <O /> + 2 <E /> + 2 blanks</Tx>
      {l0.map((ch, k) => (f >= L(0, 0.3) + 8 * k && f < t1 ? <Mk key={`m${k}`} ch={ch} x={260 + 130 * k} y={420} o={ease(f, L(0, 0.3) + 8 * k, 8) * (1 - ease(f, t1 - 8, 8))} /> : null))}
      {/* idx1: grid of orders */}
      {ORDERS.map((_, k) => gridStr(k))}
      <Tx x={620} y={200} a={t1 + 4} b={t2} size={48} color={C.muted}>6 orders of the four letters</Tx>
      {f >= t5 && f < t6 && <Tx x={620} y={180} a={t5} b={t6} size={48} color={RD}>these 4 have one <E /> → <O /> spot</Tx>}
      {/* idx2..4: big OOEE with gaps */}
      {bigOO && <Str letters="OOEE" x={250} y={440} pitch={150} size={84} slots blanks={demo} frame={f >= t3 ? GN : null} o={ease(f, t2, 10)} />}
      <Tx x={500} y={310} a={t2 + 8} b={t3} size={52}>5 gaps</Tx>
      <Tx x={500} y={310} a={t3} b={t4} size={52} color={GN}>no <E /> before <O />: safe</Tx>
      {bigOO && cnt > 0 && <Tx x={700} y={600} a={tSame} b={t5} size={60} color={C.muted}>{cntLabel}: ×{cnt}</Tx>}
      {/* idx6: OEOE big */}
      {f >= t6 && f < t7 && <Str letters="OEOE" x={250} y={440} pitch={150} size={84} slots blanks={blanks6} carets={[{ gap: 2, o: 1 - ease(f, t6 + 4, 8) * 0.7 }]} o={ease(f, t6, 8)} />}
      {f >= t6 && f < t7 && <Tx x={620} y={600} a={tSec} b={t7} size={56} color={C.muted}>2nd blank: gap {Math.max(1, sec + 1)} of 5</Tx>}
      {/* idx7: EOEO big */}
      {f >= t7 && f < t8 && <Str letters="EOEO" x={250} y={440} pitch={150} size={84} slots carets={[{ gap: 1 }, { gap: 3 }]} blanks={blanks7} o={ease(f, t7, 8)} />}
      {f >= t7 && f < t8 && <Tx x={620} y={600} a={tBoth + 20} b={t8} size={60} color={GN}>both blanks forced: 1 way</Tx>}
      {/* right panel tallies */}
      <Cd x={SUMX} y={215} a={tSame + 30} b={t5} w={600} style={{ fontSize: 56, fontWeight: 800, textAlign: 'left' }}>same gap: 5</Cd>
      <Cd x={SUMX} y={400} a={wt(scene, 4, 'five times four')} b={t5} w={600} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center' }}>
        <div>different gaps:</div>
        <Tex tex={T`\dfrac{5\times 4}{2} = 10`} size={60} />
      </Cd>
      <Cd x={SUMX} y={650} a={tSo} b={t5} w={600} color={GN} style={{ fontSize: 66, fontWeight: 900, color: GN }}>= 15</Cd>
      <CaseRow x={SUMX} y={250} a={t5 + 4} b={t9} label="OOEE" val="15" />
      <CaseRow x={SUMX} y={350} a={wt(scene, 6, 'twenty')} b={t9} label="4 orders" val="20" />
      <CaseRow x={SUMX} y={450} a={wt(scene, 7, 'one way')} b={t9} label="EOEO" val="1" />
      <Cd x={SUMX} y={620} a={wt(scene, 6, 'Five ways each')} b={t8} w={600} style={{ fontSize: 56, fontWeight: 800 }}>4 × 5 = 20</Cd>
      <Cd x={SUMX} y={620} a={wt(scene, 8, 'Fifteen plus')} b={t9} w={640} color={GN} style={{ fontSize: 60, fontWeight: 900, color: GN }}>15 + 20 + 1 = 36</Cd>
      {/* idx9: totals */}
      {[
        { y: 240, a: sA, l: "0 O's", v: '1' },
        { y: 330, a: sB, l: '1 O', v: '25' },
        { y: 420, a: sC, l: "2 O's", v: '36' },
        { y: 510, a: sD, l: "3 O's", v: '1' },
      ].map((r, i) => <CaseRow key={i} x={480} y={r.y} a={r.a} w={600} label={r.l} val={r.v} />)}
      <Tx x={1190} y={330} a={sA} size={76} weight={900} anchor="l">
        <span>1{f >= sB ? ' + 25' : ''}{f >= sC ? ' + 36' : ''}{f >= sD ? ' + 1' : ''}</span>
      </Tx>
      <Tx x={1480} y={450} a={sEq} size={110} color={GN} weight={900}>= 63</Tx>
      <Chips x={960} y={740} a={t9} center green={sChip} size={52} />
      <Chime at={endOf(scene, 9, 4)} />
    </>
  );
};

// ---------- glue ----------
export const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7);
  const tEm = wt(scene, 1, 'Two of the four');
  const O2 = [2, 5];
  const E2 = [3, 6];
  const mk = (i: number): string | null => {
    if (f >= t3) return null;
    if (f >= t1 + 10 && O2.includes(i)) return 'O';
    if (f >= tEm && E2.includes(i)) return 'E';
    return null;
  };
  const tile = (x: number, a: number, b?: number, color = RD) => (
    <Pos x={x} y={470} a={a} b={b}>
      <div style={{ width: 210, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <div style={{ width: 70, height: 70, borderRadius: 14, background: '#f5a524', color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>E</div>
        <div style={{ width: 70, height: 70, borderRadius: 14, background: OD, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>O</div>
      </div>
    </Pos>
  );
  const snap = ease(f, t3 + 12, 22);
  return (
    <>
      <Legend a={t1} />
      <Tx x={960} y={168} a={L(0, 0.35)} size={62} weight={900}>count all − bad</Tx>
      <Doms y={290} />
      <Marks y={440} mk={mk} />
      <Tx x={960} y={540} a={wt(scene, 1, 'Pick two')} b={t3} size={62}>pick 2 of 6 = 15</Tx>
      <Tx x={960} y={620} a={tEm} b={t3} size={62}>2 of 4 = 6</Tx>
      <Tx x={960} y={720} a={t2 + 10} b={t3} size={72} color={GN} weight={900}>15 × 6 = 90 strings</Tx>
      {/* idx3: glue E + O */}
      {f >= t3 && f < t4 && (
        <>
          <Mk ch="E" x={960 - 330 * (1 - snap) - 49 * snap} y={470} o={ease(f, t3 + 4, 8)} />
          <Mk ch="O" x={960 + 330 * (1 - snap) + 49 * snap} y={470} o={ease(f, t3 + 4, 8)} />
          <div style={{ position: 'absolute', left: 960 - 110, top: 470 - 58, width: 220, height: 116, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${RD}`, opacity: snap }} />
        </>
      )}
      <Tx x={960} y={600} a={t3 + 36} b={t4} size={52} color={RD}>bad: <E /> right before <O /></Tx>
      {/* idx4 */}
      {tile(380, t4 + 4, t5)}
      {[[620, 'O', 8], [780, 'E', 16], [940, '_', 24], [1080, '_', 30]].map(([x, ch, d], i) => (
        <Pos key={i} x={x as number} y={470} a={wt(scene, 4, ['Place the tile', 'an O', 'an E', 'two blanks'][Math.min(3, i)]) + (i === 3 ? 8 : 0)} b={t5}>
          <Mk ch={ch as string} x={0} y={0} o={1} />
        </Pos>
      ))}
      <Tx x={380} y={545} a={wt(scene, 4, 'Five spots')} b={t5} size={48} color={C.muted}>tile: 5 spots</Tx>
      <Tx x={620} y={545} a={wt(scene, 4, 'four for the O')} b={t5} size={48} color={C.muted}>O: 4</Tx>
      <Tx x={780} y={545} a={wt(scene, 4, 'three for the E')} b={t5} size={48} color={C.muted}>E: 3</Tx>
      <Tx x={960} y={680} a={wt(scene, 4, 'sixty')} b={t5} size={80} weight={900}>5 × 4 × 3 = 60</Tx>
      {/* idx5: two tiles */}
      {tile(420, t5 + 4, t6)}
      {tile(680, t5 + 12, t6)}
      {[[900, '_'], [1030, '_']].map(([x, ch], i) => (
        <Pos key={i} x={x as number} y={470} a={t5 + 20 + 6 * i} b={t6}>
          <Mk ch={ch as string} x={0} y={0} />
        </Pos>
      ))}
      <Tx x={550} y={570} a={wt(scene, 5, 'counted twice')} b={t6} size={56} color={RD}>counted twice</Tx>
      <Tx x={960} y={680} a={wt(scene, 5, 'Two tiles')} b={t6} size={64}>2 tiles + 2 blanks: 6</Tx>
      {/* idx6 */}
      <Tx x={960} y={520} a={wt(scene, 6, 'sixty minus')} b={t7} size={80} weight={900}>60 − 6 = 54 bad</Tx>
      <Tx x={960} y={650} a={wt(scene, 6, 'Ninety minus')} b={t7} size={80} weight={900} color={GN}>90 − 54 = 36</Tx>
      <Ck x={1360} y={650} a={wt(scene, 6, 'again')} b={undefined} size={70} />
      <Chime at={endOf(scene, 6)} volume={0.14} />
      {/* idx7 */}
      <Cd x={960} y={640} a={t7 + 8} w={1500} color={GN} style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.3 }}>
        when: the banned pattern is one short block
      </Cd>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ a: number; b?: number; letter: string; val: string; children: React.ReactNode }> = ({ a, b, letter, val, children }) => (
  <Cd x={960} y={470} a={a} b={b} w={1500} color={RD} style={{ padding: '0 0 24px', overflow: 'hidden' }}>
    <div style={{ background: RD, color: '#fff', fontSize: 58, fontWeight: 900, padding: '10px 0', marginBottom: 20 }}>Choice {letter}: {val}</div>
    {children}
  </Cd>
);
export const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = [L(0), L(1), L(2), L(3), L(4)];
  const row: React.CSSProperties = { fontSize: 84, fontWeight: 900, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 };
  const tS = wt(scene, 0, 'thirty,');
  const tN = wt(scene, 0, 'twenty-five');
  const f = useCurrentFrame();
  const strike = ease(f, tS, 10);
  return (
    <>
      <Trap a={t[0] + 4} b={t[1]} letter="E" val="68">
        <div style={row}>
          <span>1 +</span>
          <span style={{ position: 'relative', color: strike > 0.5 ? RD : C.ink }}>30<span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: RD, borderRadius: 4, transform: `scaleX(${strike})`, transformOrigin: 'left' }} /></span>
          <span>+ 36 + 1 = 68</span>
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: GN, marginTop: 14, opacity: ease(f, tN, 10) }}>should be 25</div>
      </Trap>
      <Trap a={t[1] + 4} b={t[2]} letter="C" val="62">
        <div style={row}>
          <div style={{ width: 150, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${RD}`, background: 'rgba(239,67,67,0.12)', color: RD, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          <span>+ 25 + 36 + 1 = 62</span>
        </div>
        <div style={{ fontSize: 52, fontWeight: 800, color: RD, marginTop: 14 }}>missing: 1 (empty set)</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 8 }}>(The empty set counts.)</div>
      </Trap>
      <Trap a={t[2] + 4} b={t[3]} letter="B" val="61">
        <div style={row}><span>25 + 36 = 61</span></div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 20 }}>
          <div style={{ borderRadius: 20, border: `5px dashed ${RD}`, background: 'rgba(239,67,67,0.12)', color: RD, fontSize: 52, fontWeight: 800, padding: '8px 30px' }}>{'{ }'}</div>
          <div style={{ borderRadius: 20, border: `5px dashed ${RD}`, background: 'rgba(239,67,67,0.12)', color: RD, fontSize: 52, fontWeight: 800, padding: '8px 30px' }}>{'{1, 3, 5, 8, 10, 12}'}</div>
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 14 }}>both missing</div>
      </Trap>
      <Trap a={t[3] + 4} letter="A" val="58">
        <div style={row}><span>1 + 20 + 36 + 1 = 58</span></div>
        <div style={{ fontSize: 64, fontWeight: 900, color: RD, marginTop: 14 }}>30 − 5 − 5 = 20</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 8 }}>the 5 bad strings taken away twice</div>
      </Trap>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <Cd x={x} y={y} a={-1} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, textAlign: 'left', whiteSpace: 'normal', padding: '20px 34px' }}>
    Subsets of {'{1, 2, 3, …, 10}'}: no two consecutive numbers, and as many odd numbers as even numbers. The empty set counts. How many?
  </Cd>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VCard x={960} y={260} w={1500} size={54} />
      <Doms n={5} x0={400} y={620} o={ease(f, at(scene, 0, 0.5), 14)} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={670} y={400} w={1100} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
export const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const YD = 222, YM = 392;
  const X0 = 400;
  const tPair = wt(scene, 1, 'minus four');
  const pk = (() => {
    if (f < tPair || f >= t2) return null;
    const dw = (t2 - 10 - tPair) / 4;
    const k = Math.min(3, Math.floor((f - tPair) / dw));
    return (
      <>
        {range(k).map((j) => (
          <div key={j} style={{ opacity: 0.2 }}>
            <Mk ch="E" x={domX(j + 1, X0)} y={YM} />
            <Mk ch="O" x={domX(j + 2, X0)} y={YM} />
          </div>
        ))}
        <Mk ch="E" x={domX(k + 1, X0)} y={YM} />
        <Mk ch="O" x={domX(k + 2, X0)} y={YM} />
        <div style={{ position: 'absolute', left: (domX(k + 1, X0) + domX(k + 2, X0)) / 2 - 30, top: YM - 6, width: 60, height: 12, borderRadius: 6, background: RD }} />
      </>
    );
  })();
  // idx3: blank steps through 5 gaps of OOEE
  const tB3 = wt(scene, 3, 'any of five');
  const tB3e = wt(scene, 3, 'Five ways');
  const k3 = f >= tB3 ? Math.min(4, Math.floor(((f - tB3) / (tB3e - tB3)) * 5)) : -1;
  const blank3: Bl[] = k3 >= 0 ? [{ gap: k3, p: ease(f, tB3 + ((tB3e - tB3) / 5) * k3, 6) }] : [];
  // idx4: four strings
  const mini: { w: string; g: number; x: number; y: number }[] = [
    { w: 'OEOE', g: 2, x: 190, y: 575 },
    { w: 'OEEO', g: 3, x: 720, y: 575 },
    { w: 'EOOE', g: 1, x: 190, y: 705 },
    { w: 'EEOO', g: 2, x: 720, y: 705 },
  ];
  const tC = wt(scene, 4, 'The four orders');
  const tF = wt(scene, 4, 'the blank must');
  // idx5
  const tOut = wt(scene, 5, 'two blanks');
  const t9 = wt(scene, 5, "That's nine");
  const t3e = wt(scene, 5, 'three of each');
  // idx6
  const tEq = wt(scene, 6, 'twenty-six');
  return (
    <>
      <Legend a={at(scene, 0, 0.2)} />
      <Doms n={5} x0={X0} y={YD} />
      <Marks n={5} x0={X0} y={YM} mk={(i) => (f >= at(scene, 0, 0.3) && f < tPair ? '_' : f >= tPair && f < t2 ? '_' : null)} />
      {pk}
      <CaseRow x={PX} y={520} a={wt(scene, 0, 'one way')} label="0 O's" val="1" />
      <CaseRow x={PX} y={610} a={wt(scene, 1, 'Sixteen')} label="1 O" val="16" />
      <CaseRow x={PX} y={700} a={t9} label="2 O's" val="9" />
      {/* idx1 */}
      <Tx x={620} y={540} a={wt(scene, 1, 'five times four')} b={t2} size={72} weight={900}>5 × 4 = 20</Tx>
      <Tx x={620} y={640} a={tPair} b={t2} size={72} weight={900}>20 − 4 = 16</Tx>
      <Tx x={620} y={740} a={tPair + 20} b={t2} size={56} color={RD}>×{Math.max(1, Math.min(4, Math.floor((f - tPair) / Math.max(1, (t2 - 10 - tPair) / 4)) + 1))}</Tx>
      {/* idx2 */}
      <Tx x={620} y={540} a={t2 + 6} b={t3} size={68} weight={900}>4 letters + 1 blank</Tx>
      {['O', 'O', 'E', 'E', '_'].map((ch, k) => <Pos key={k} x={400 + 110 * k} y={660} a={t2 + 12 + 6 * k} b={t3}><Mk ch={ch} x={0} y={0} /></Pos>)}
      {/* idx3 */}
      {f >= t3 && f < t4 && <Str letters="OOEE" x={230} y={600} pitch={140} size={84} slots blanks={blank3} o={ease(f, t3, 8)} />}
      <Tx x={1000} y={600} a={wt(scene, 3, 'Five ways')} b={t4} size={80} weight={900} color={GN}>5</Tx>
      <Tx x={620} y={740} a={t3 + 10} b={t4} size={50} color={C.muted}>OOEE: blank in any of 5 gaps</Tx>
      {/* idx4 */}
      {mini.map((m, i) => (f >= t4 && f < t5 ? (
        <Str key={i} letters={m.w} x={m.x} y={m.y} size={76} pitch={95} o={ease(f, tC + 6 * i, 8)} carets={[{ gap: m.g, o: ease(f, tC + 6 * i, 8) }]} blanks={[{ gap: m.g, p: ease(f, tF + 6 * i, 10) }]} />
      ) : null))}
      <Tx x={620} y={800} a={tF + 26} b={t5} size={56} weight={900}>4 orders × 1 = 4</Tx>
      {/* idx5 */}
      {f >= t5 && f < t6 && <Str letters="EOEO" x={230} y={560} size={76} pitch={95} carets={[{ gap: 1 }, { gap: 3 }]} blanks={[{ gap: 1, p: ease(f, t5 + 6, 10) }]} o={ease(f, t5, 8)} />}
      <Xx x={680} y={560} a={tOut} b={t6} size={70} />
      <Tx x={820} y={560} a={tOut} b={t6} size={56} color={RD} anchor="l">out</Tx>
      <Tx x={620} y={680} a={t9} b={t6} size={72} weight={900}>5 + 4 = 9</Tx>
      <Tx x={620} y={780} a={t3e} b={t6} size={50}>3 of each: 6 letters {'>'} 5 dominoes</Tx>
      <Xx x={1110} y={780} a={t3e + 12} b={t6} size={60} />
      {/* idx6 */}
      <Tx x={620} y={600} a={t6 + 6} size={96} weight={900} anchor="c">
        <span>1 + 16 + 9{f >= tEq - 4 ? ' =' : ''}</span>
      </Tx>
      <Tx x={620} y={740} a={tEq} size={140} weight={900} color={GN}>26</Tx>
      <Chime at={endOf(scene, 6, 4)} />
    </>
  );
};

// ---------- recap ----------
export const Recap: SceneComponent = ({ scene }) => {
  const t1 = at(scene, 1, 0);
  return (
    <>
      <Legend a={at(scene, 0, 0.1)} />
      <Doms y={260} />
      <Cd x={960} y={520} a={at(scene, 0, 0.35)} w={1300} color={GN} style={{ fontSize: 86, fontWeight: 900, padding: '20px 40px', border: `9px solid ${GN}` }}>
        no <E /> right before <O />
      </Cd>
      <Cd x={500} y={730} a={t1 + 6} w={760} style={{ fontSize: 54, fontWeight: 800 }}>case by case</Cd>
      <Cd x={1420} y={730} a={wt(scene, 1, 'count them all')} w={760} style={{ fontSize: 54, fontWeight: 800 }}>count all − glue the bad</Cd>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
void EVT;
void GREY;
void Pos;
