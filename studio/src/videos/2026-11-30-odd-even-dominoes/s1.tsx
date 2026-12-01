import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Cd, Ck, Doms, E, EV, EVT, GN, GREY, Legend, Marks, Mk, O, OD, Pos, RD, TICK, Tl, type TS, Tx, ax, domX, tilePos, win, wt } from './parts';

const T = String.raw;

// ---------- shared: figure A row, chips, panel rows ----------
export const RowA: React.FC<{ y?: number; size?: number; st?: (n: number) => TS; ring?: (n: number) => string | null; o?: (n: number) => number }> = ({ y = 330, size = 110, st, ring, o }) => (
  <>
    {range(12).map((k) => (
      <Tl key={k} n={k + 1} x={ax(k + 1)} y={y} size={size} st={st ? st(k + 1) : 'plain'} ring={ring ? ring(k + 1) : null} o={o ? o(k + 1) : 1} />
    ))}
  </>
);

export const CH = ['58', '61', '62', '63', '68'];
export const Chips: React.FC<{ x: number; y: number; size?: number; a: number; pulse?: (i: number) => number; green?: number; center?: boolean }> = ({ x, y, size = 52, a, pulse, green, center }) => {
  const f = useCurrentFrame();
  const o = win(f, a);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translate(-50%,-50%)' : 'translate(0,-50%)', display: 'flex', gap: 22, opacity: o }}>
      {CH.map((c, i) => {
        const g = i === 3 && green !== undefined ? ease(f, green, 8) : 0;
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ background: g > 0.02 ? GN : C.card, color: g > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(123,97,255,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu + 0.08 * g})`, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72 }}>{'ABCDE'[i]}</span>
            {c}
            {g > 0.5 && <span style={{ fontSize: size * 0.8 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Case row on the right panel. */
export const CaseRow: React.FC<{ x?: number; y: number; w?: number; a: number; b?: number; label: string; val: string; dashed?: boolean; color?: string }> = ({ x = 1560, y, w = 600, a, b, label, val, dashed, color }) => (
  <Cd x={x} y={y} a={a} b={b} w={w} color={color} style={{ fontSize: 46, fontWeight: 800, padding: '12px 28px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', border: dashed ? `5px dashed ${GREY}` : color ? `6px solid ${color}` : undefined, background: dashed ? 'transparent' : C.card, boxShadow: dashed ? 'none' : undefined, color: dashed ? C.muted : C.ink }}>
    <span>{label}</span>
    <span>{val}</span>
  </Cd>
);

const QCard: React.FC<{ x: number; y: number; w: number; size: number; a: number; marks?: [number, number][] }> = ({ x, y, w, size, a, marks }) => {
  const m = (i: number, t: string) => (marks && marks[i] ? <Mark on={marks[i][0]}>{t}</Mark> : <span>{t}</span>);
  return (
    <Cd x={x} y={y} a={a} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, textAlign: 'left', whiteSpace: 'normal', padding: '20px 34px' }}>
      How many subsets of {'{1, 2, 3, …, 12}'} contain {m(0, 'no two consecutive integers')} and have {m(1, 'the same number of odd integers as even integers')}? {m(2, '(The empty set counts.)')}
    </Cd>
  );
};

// ---------- intro ----------
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tNo = wt(scene, 0, 'no neighbors');
  const tOdd = wt(scene, 0, 'three odd');
  const t2 = at(scene, 1, 0);
  const tStamp = wt(scene, 1, 'exactly ONE');
  const cnt = (x: number, label: string, a: number) => (
    <Tx x={x} y={560} a={a} b={t2 - 4} size={72} color={label.startsWith('odd') ? OD : EVT} weight={900}>{label}</Tx>
  );
  return (
    <>
      <RowA />
      <Pos x={(ax(5) + ax(6)) / 2} y={330} a={tNo} b={t2 - 4}>
        <div style={{ width: 18, height: 150, borderRadius: 9, background: RD }} />
      </Pos>
      {cnt(700, 'odd: 3', tOdd)}
      {range(6).map((k) => (
        <Pos key={k} x={560 + 160 * k} y={560} a={t2 + 3 * k}>
          <div style={{ width: 110, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: GREY }}>?</div>
        </Pos>
      ))}
      <Cd x={960} y={720} a={tStamp} color={GN} sc={0.9 + 0.1 * ease(f, tStamp, 10)} style={{ fontSize: 66, fontWeight: 900, color: GN, padding: '14px 44px' }}>exactly 1 way</Cd>
    </>
  );
};

// ---------- question ----------
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    <RowA y={150} size={80} o={(n) => ease(f, 4 + n, 10)} />
    <QCard x={960} y={420} w={1600} size={54} a={-1} marks={[[wt(scene, 0, 'no two consecutive'), 0], [wt(scene, 1, 'the same number'), 0], [wt(scene, 1, 'The empty set'), 0]]} />
    <Chips x={960} y={770} a={at(scene, 2, 0)} center pulse={(i) => (i < 3 ? wt(scene, 2, `Choice ${'ABC'[i]}`) : wt(scene, 3, `Choice ${'DE'[i - 3]}`))} />
  </>
  );
};

// ---------- asked ----------
export const Asked: SceneComponent = ({ scene }) => {
  const t2 = wt(scene, 1, 'Two and seven');
  const t3 = at(scene, 2, 0);
  const tNb = wt(scene, 2, 'because');
  const t13 = wt(scene, 2, 'One and three');
  const f = useCurrentFrame();
  const stt = (n: number): TS => {
    if (f >= t13) return n === 1 || n === 3 ? 'red' : 'plain';
    if (f >= t3) return f >= tNb && (n === 2 || n === 3) ? 'red' : 'plain';
    return f >= t2 && (n === 2 || n === 7) ? 'green' : 'plain';
  };
  return (
    <>
      <RowA st={stt} />
      <Ck x={ax(2)} y={410} a={t2 + 8} b={t3} />
      <Ck x={ax(7)} y={410} a={t2 + 14} b={t3} />
      <Tx x={960} y={540} a={t2 + 10} b={t3} size={64} color={GN}>1 odd, 1 even</Tx>
      <Tx x={960} y={625} a={wt(scene, 1, 'aren')} b={t3} size={52} color={C.muted}>not neighbors</Tx>
      <Pos x={(ax(2) + ax(3)) / 2} y={330} a={tNb} b={t13}>
        <div style={{ width: 40, height: 14, borderRadius: 7, background: RD }} />
      </Pos>
      <Tx x={(ax(2) + ax(3)) / 2} y={430} a={tNb} b={t13} size={52} color={RD}>neighbors</Tx>
      <Tx x={ax(2)} y={430} a={t13} size={52} color={RD}>2 odds, 0 evens</Tx>
    </>
  );
};

// ---------- try1 ----------
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120 + 550} y={290} w={1100} size={42} a={-1} />
    <Chips x={130} y={620} size={44} a={-1} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- dominoes ----------
const RuleBig: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <Cd x={960} y={660} a={a} b={b} color={RD} style={{ fontSize: 70, fontWeight: 900, color: RD, padding: '16px 50px' }}>
    <E /> → <O /> banned
  </Cd>
);
export const RuleSmall: React.FC<{ a: number; b?: number }> = ({ a, b }) => (
  <Cd x={1270} y={132} a={a} b={b} color={RD} style={{ fontSize: 38, fontWeight: 900, color: RD, padding: '4px 24px', borderRadius: 20, border: `4px solid ${RD}` }}>
    <E /> → <O /> banned
  </Cd>
);

export const Dominoes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.42);
  const tFr = wt(scene, 0, 'Let');
  void tFr;
  const t1 = at(scene, 1, 0);
  const tO = wt(scene, 2, 'O if');
  const tE = wt(scene, 2, 'E if');
  const tB = wt(scene, 2, 'Otherwise');
  const t3 = at(scene, 3, 0);
  const tLook = wt(scene, 3, 'Look at');
  const t4 = at(scene, 4, 0);
  const tTwo = wt(scene, 4, 'Two is the E');
  const tThree = wt(scene, 4, 'Three is the O');
  const tBan = wt(scene, 4, 'So E right');
  const t5 = at(scene, 5, 0);
  const e1 = wt(scene, 5, 'O then O');
  const e2 = wt(scene, 5, 'E then E');
  const e3 = wt(scene, 5, 'O then E');
  const t6 = at(scene, 6, 0);

  // slide: figure A -> figure B
  const slideEnd = t0 + 56;
  const phase = f < slideEnd ? 'slide' : 'dom';
  const ex = f >= e3 ? 3 : f >= e2 ? 2 : f >= e1 ? 1 : 0;

  // state of the marks row
  const mk = (i: number): string | null => {
    if (f >= t6) return null;
    if (f >= t5) {
      if (i > 2 || ex === 0) return null;
      return ex === 1 ? 'O' : ex === 2 ? 'E' : i === 1 ? 'O' : 'E';
    }
    if (f >= t4) return i === 1 && f >= tTwo ? 'E' : i === 2 && f >= tThree ? 'O' : null;
    if (f >= t3) return null;
    if (i !== 1) return null;
    if (f >= tB) return '_';
    if (f >= tE) return 'E';
    if (f >= tO) return 'O';
    return null;
  };
  const tileSt = (n: number): TS => {
    const base: TS = n % 2 ? 'odd' : 'even';
    if (f >= t3 && f < t4) return base;
    if (f < t3 && f >= t1 + 20 && f < t4) {
      if (n === 1 && f >= tO && f < tE) return 'oddF';
      if (n === 2 && f >= tE && f < tB) return 'evenF';
    }
    if (f >= t4 && f < t5) return (n === 2 && f >= tTwo) || (n === 3 && f >= tThree) ? (n === 2 ? 'evenF' : 'oddF') : base;
    if (f >= t5 && f < t6) {
      const sel = ex === 1 ? [1, 3] : ex === 2 ? [2, 4] : ex === 3 ? [1, 4] : [];
      return sel.includes(n) ? (n % 2 ? 'oddF' : 'evenF') : base;
    }
    return base;
  };
  const ring = (n: number): string | null => {
    if (f >= tLook && f < tTwo && (n === 2 || n === 3)) return `${EV}aa`;
    if (f >= tBan && f < t5 && (n === 2 || n === 3)) return `${RD}aa`;
    if (f >= t5 && f < t6) {
      const sel = ex === 1 ? [1, 3] : ex === 2 ? [2, 4] : ex === 3 ? [1, 4] : [];
      return sel.includes(n) ? `${GN}aa` : null;
    }
    return null;
  };
  const pulse1 = f >= t1 && f < t1 + 40 ? `${OD}aa` : null;
  const frame = (i: number) => ease(f, slideEnd + 5 * (i - 1), 10);

  return (
    <>
      {phase === 'slide' &&
        range(12).map((k) => {
          const n = k + 1;
          const p = ease(f, t0 + 2 * k, 30);
          const to = tilePos(n, 260, 300);
          return <Tl key={n} n={n} x={ax(n) + (to.x - ax(n)) * p} y={330 + (to.y - 330) * p} size={110 - 10 * p} st="plain" />;
        })}
      {phase === 'dom' && <Doms frame={frame} st={tileSt} ring={ring} frameRing={(i) => (i === 1 ? pulse1 : null)} />}
      <Tx x={domX(1)} y={392} a={t1 + 12} b={t3} size={44} color={C.muted}>take at most 1</Tx>
      <Marks y={470} mk={mk} sc={() => 1} />
      {/* L3: blank demo label */}
      <Tx x={560} y={560} a={tB} b={t3} size={44} color={C.muted}>blank = we take neither</Tx>
      <Legend a={tO} />
      {/* L5: red bar between tiles 2 and 3, big rule card, then pinned */}
      <Pos x={400} y={300} a={tBan} b={t6}>
        <div style={{ width: 70, height: 16, borderRadius: 8, background: RD }} />
      </Pos>
      <RuleBig a={tBan} b={t5 + 6} />
      <RuleSmall a={t5 + 6} />
      {/* L6: three green checks */}
      {[
        { x: 360, a: e1, l: ['O', 'O'], t: '1, 3' },
        { x: 960, a: e2, l: ['E', 'E'], t: '2, 4' },
        { x: 1560, a: e3, l: ['O', 'E'], t: '1, 4' },
      ].map((c, i) => (
        <Cd key={i} x={c.x} y={650} a={c.a} b={t6} w={500} color={GN} style={{ fontSize: 52, fontWeight: 900, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          {c.l.map((ch, j) => (ch === 'O' ? <O key={j} /> : <E key={j} />))}
          <span style={{ color: C.ink, fontWeight: 800, fontSize: 48 }}>: {c.t}</span>
          <span style={{ color: GN }}>✓</span>
        </Cd>
      ))}
      {/* L7 */}
      <Tx x={960} y={620} a={t6 + 10} size={96} weight={900}># <O /> = # <E /></Tx>
    </>
  );
};

// ---------- cases ----------
const YD = 222; // domino row
const YM = 392; // mark row
const PX = 1560; // panel centre x

export const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const t3 = at(scene, 3, 0);
  const tRe = wt(scene, 3, 'so the three');
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const tHopO = wt(scene, 5, 'six dominoes');
  const tHopE = wt(scene, 5, 'then five');
  const tThirty = wt(scene, 5, "That's thirty");
  const t6 = at(scene, 6, 0);
  const tPair = wt(scene, 6, 'That pair');
  const tMinus = wt(scene, 6, 'Thirty minus');
  const tTwFive = wt(scene, 6, 'twenty-five', 0.5);
  const fillA = wt(scene, 4, "That's");
  const fillB = wt(scene, 4, 'The one way');
  const SET = [1, 3, 5, 8, 10, 12];
  const filled = (n: number) => {
    const k = SET.indexOf(n);
    return f >= t4 && f < t5 && k >= 0 && f >= fillA + ((fillB - fillA) * k) / 6;
  };
  const tileSt = (n: number): TS => (filled(n) ? (n % 2 ? 'oddF' : 'evenF') : n % 2 ? 'odd' : 'even');
  const letters = f < t3 ? 'EOOOEE' : f < tRe ? 'EOOOEE' : 'OOOEEE';
  const mk = (i: number): string | null => {
    if (f < t2 - 0 && f >= t5) return null;
    if (f >= t1 && f < t2) return '_';
    if (f >= t2 && f < t3) return 'EOOOEE'[i - 1];
    if (f >= t3 && f < t5) return letters[i - 1];
    if (f >= t5) return '_';
    if (f >= at(scene, 0, 0.3)) return '_';
    return null;
  };
  const msc = (i: number) => (f >= tRe && f < tRe + 24 && (i === 1 || i === 4) ? 1 + 0.25 * (1 - ease(f, tRe, 20)) : 1);
  const flash = f >= t3 + 4 && f < tRe;
  const ringM = (i: number) => (flash && (i === 1 || i === 2) ? `${RD}` : null);
  const chipOn = f < t1 ? -1 : f < t2 ? 0 : f < t4 ? 3 : f < t6 ? 3 : 1;
  const chip = f >= t5 ? 1 : chipOn;
  const chipsT = ['0 O', '1 O', '2 O', '3 O'];
  // hop helper
  const hop = (slots: number[], start: number, end: number, ch: string, hold = false) => {
    if (f < start) return null;
    const dw = (end - start) / slots.length;
    const k = Math.min(slots.length - 1, Math.floor((f - start) / dw));
    const fr = (f - start - k * dw) / dw;
    const lift = k < slots.length - 1 || f < end ? -46 * Math.sin(Math.PI * Math.min(1, fr * 1.4)) : 0;
    if (!hold && f > end + 20) return null;
    return (
      <>
        {(ch === 'E' || f < end) && slots.slice(0, k).map((s, j) => (
          <Mk key={`g${j}`} ch={ch} x={domX(s)} y={YM} o={0.18} />
        ))}
        <Mk ch={ch} x={domX(slots[k])} y={YM + lift} />
      </>
    );
  };
  const oSlots = range(6).map((i) => i + 1);
  const eSlots = range(5).map((i) => i + 1);
  const pair = (() => {
    if (f < tPair) return null;
    const dw = (tMinus - tPair) / 5;
    const k = Math.min(4, Math.floor((f - tPair) / dw));
    return (
      <>
        {range(6).map((j) => (
          <Mk key={`b${j}`} ch="_" x={domX(j + 1)} y={YM} />
        ))}
        {range(k).map((j) => (
          <div key={j} style={{ opacity: 0.2 }}>
            <Mk ch="E" x={domX(j + 1)} y={YM} />
            <Mk ch="O" x={domX(j + 2)} y={YM} />
          </div>
        ))}
        <Mk ch="E" x={domX(k + 1)} y={YM} />
        <Mk ch="O" x={domX(k + 2)} y={YM} />
        <div style={{ position: 'absolute', left: (domX(k + 1) + domX(k + 2)) / 2 - 30, top: YM - 6, width: 60, height: 12, borderRadius: 6, background: RD }} />
      </>
    );
  })();
  const showRow = f >= at(scene, 0, 0.3) && !(f >= tPair);
  return (
    <>
      <Doms y={YD} st={tileSt} />
      {showRow && <Marks y={YM} mk={mk} sc={msc} ring={ringM} />}
      {f >= t5 && hop(oSlots, tHopO, tHopE, 'O', true)}
      {f >= t5 && f < t6 && hop(eSlots, tHopE, tThirty, 'E', true)}
      {f >= t6 && f < tPair && (
        <>
          <Mk ch="O" x={domX(6)} y={YM} />
          <Mk ch="E" x={domX(5)} y={YM} />
        </>
      )}
      {pair}
      <Pos x={400} y={YM} a={flash ? t3 + 4 : 99999} b={tRe}>
        <div style={{ width: 40, height: 12, borderRadius: 6, background: RD }} />
      </Pos>
      <Legend a={at(scene, 0, 0.3)} />
      {/* left area */}
      <Tx x={620} y={500} a={at(scene, 0, 0.45)} b={t2} size={52} color={C.muted}>string of 6 marks</Tx>
      <Tx x={620} y={500} a={t2 + 6} b={t5} size={52} color={C.ink}>3 <O /> + 3 <E /></Tx>
      {chipsT.map((c, i) => (
        <Pos key={i} x={190 + 215 * i + 80} y={590} a={at(scene, 0, 0.55) + 5 * i} b={t6 + 400} style={{ transform: `translate(-50%,-50%) scale(${i === chip ? 1.1 : 1})` }}>
          <div style={{ fontSize: 48, fontWeight: 800, padding: '8px 28px', borderRadius: 18, background: i === chip ? OD : C.card, color: i === chip ? '#fff' : C.muted, border: `4px solid ${i === chip ? OD : '#d6dae4'}` }}>{c}</div>
        </Pos>
      ))}
      <Tx x={620} y={720} a={t1 + 20} b={t2} size={88} weight={900}>{'{ }'}</Tx>
      <Tx x={620} y={720} a={fillA} b={t5} size={64} weight={900}>{'{1, 3, 5, 8, 10, 12}'}</Tx>
      <Tx x={620} y={805} a={fillB} b={t5} size={46} color={GN}>the one way from the start!</Tx>
      <Pos x={620} y={720} a={tThirty} b={t6 + 4} style={{ fontSize: 80 }}><Tex tex={T`6 \times 5 = 30`} size={80} /></Pos>
      <Pos x={620} y={680} a={t6 + 4} style={{ fontSize: 72 }}><Tex tex={T`6 \times 5 = 30`} size={72} color={C.muted} /></Pos>
      <Pos x={620} y={780} a={tMinus} style={{ fontSize: 80 }}><Tex tex={T`30 - 5 = 25`} size={80} /></Pos>
      <Tx x={620} y={500} a={tPair + 10} size={64} color={RD}>×5</Tx>
      {/* panel */}
      <CaseRow x={PX} y={490} a={wt(scene, 1, 'one way')} label="0 O's" val="1" />
      <CaseRow x={PX} y={590} a={tTwFive} label="1 O" val="25" />
      <CaseRow x={PX} y={690} a={t4 + 6} label="2 O's" val="?" dashed />
      <CaseRow x={PX} y={790} a={fillB} label="3 O's" val="1" />
      <Ck x={PX - 330} y={790} a={fillB + 10} size={50} />
    </>
  );
};
void Mk;
