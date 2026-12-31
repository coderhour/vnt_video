import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { type Pt, Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ACC, BLU, Bar, Chime, Corner, F, Fig, Lbl, Mk, OBChip, OK, ORA, Run, SIDES, SLA, Say, Strike, TRI, Tag, VIO, figGeo, mix, pulse, win, wordsOf } from './parts';

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tHi = wf(2, 'hi');
  const tTitle = wf(3, 'whole first');
  const tTot = wf(3, 'totals');
  const tPieces = wf(3, 'pieces');
  const tTall = wf(0, 'how tall');
  const tNo = wf(1, "you won't");
  const o = 1 - ease(f, tHi - 4, 8);
  const titleO = F(f, tTitle, 14);
  const split = ease(f, tPieces, 14);
  const g = figGeo(620, 740, 32);
  const tag = (x: number, y: number, c: string, t: number) => (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, t, 8), background: '#fff', border: `5px solid ${c}`, color: c, borderRadius: 999, padding: '0 28px', fontSize: 60, fontWeight: 900 }}>
      <Strike t={wf(1, 'either')}>area = ?</Strike>
    </div>
  );
  return (
    <>
      <div style={{ opacity: o }}>
        <Stage>
          <Fig ax={620} ay={740} u={32} or={1} pu={0.3} bl={1} sq={1} la={1} bot={1} hl="?"
            rOr={pulse(f, wf(0, 'orange'), 24)} rBl={pulse(f, wf(0, 'blue'), 24)} />
          {pulse(f, tTall, 50) > 0 && <line x1={g.A[0]} y1={g.A[1]} x2={g.C[0]} y2={g.C[1]} stroke={ACC} strokeWidth={18} strokeLinecap="round" opacity={pulse(f, tTall, 50)} />}
        </Stage>
        <OBChip x={1130} y={330} start={wf(0, 'equal')} out={tNo} size={76} />
        <Say x={1130} y={480} w={700} start={tTall} out={tNo} size={96} weight={900}>How tall?</Say>
        {tag(800, 205, BLU, tNo + 4)}
        {tag(1010, 500, ORA, tNo + 10)}
      </div>
      <Say x={960} y={190} w={1200} align="center" start={tHi} out={tTitle} size={110} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tHi + 2, 12) * (1 - ease(f, tTitle, 10)), transform: `scale(${pop(f, tHi + 2)})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 180, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 180, fontWeight: 900, color: ACC, lineHeight: 1.1 }}>Whole first</div>
        <div style={{ fontSize: 80, fontWeight: 800, marginTop: 14 }}>totals before pieces</div>
      </div>
      <Bar x={510 - 40 * split} y={590} h={120} gap={mix(0, 40, split)} o={ease(f, tTot, 10)} segs={[
        { w: 300, c: ACC }, { w: 210, c: ACC }, { w: 390, c: ACC },
      ].map((s, k) => ({ ...s, o: 1 - 0.35 * split + 0.35 * pulse(f, wf(3, 'it helps') + k * 24, 34) }))} />
      <Say x={960} y={615} w={900} align="center" start={tTot} out={tPieces - 4} size={60} weight={900} color="#fff">total</Say>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const st = [wf(0, 'signal one'), wf(1, 'signal two'), wf(2, 'signal three')];
  const H = 222;
  const ys = [128, 366, 604];
  const txt = ['totals, but no pieces', 'the totals overlap', 'things only move around'];
  const tTxt = [wf(0, 'totals'), wf(1, 'totals'), wf(2, 'things')];
  const tSame = wf(1, 'the same piece');
  const piles: Pt[] = [[1240, 0], [1450, 0], [1660, 0]];
  return (
    <>
      {range(3).map((i) => {
        const p = ease(f, st[i], 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: ys[i], width: 1720, height: H, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 32, top: H / 2 - 50, width: 100, height: 100, borderRadius: '50%', background: ACC, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: i === 2 ? 44 : H / 2 - 40, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, tTxt[i], 10) }}>{txt[i]}</div>
            {i === 2 && (
              <div style={{ position: 'absolute', left: 170, top: 124, fontSize: 52, fontWeight: 800, color: SLA, whiteSpace: 'nowrap' }}>
                <span style={{ opacity: ease(f, wf(2, 'nothing comes in'), 8) }}>nothing in, </span>
                <span style={{ opacity: ease(f, wf(2, 'nothing goes out'), 8) }}>nothing out</span>
              </div>
            )}
          </div>
        );
      })}
      {/* 1: three bills: the totals are known, the items are not */}
      {[12, 9, 15].map((n, k) => {
        const o = ease(f, tTxt[0] + k * 6, 10);
        const q = ease(f, wf(0, 'pieces') + k * 5, 8);
        return (
          <div key={n} style={{ position: 'absolute', left: 990 + k * 275, top: 146, width: 250, height: 186, boxSizing: 'border-box', border: `5px solid ${SLA}`, borderRadius: 18, opacity: o, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 14 }}>
              {[0, 1].map((j) => <div key={j} style={{ width: 90, height: 66, borderRadius: 12, background: '#eceef4', fontSize: 52, fontWeight: 900, lineHeight: '66px', color: SLA }}><span style={{ opacity: q }}>?</span></div>)}
            </div>
            <div style={{ borderTop: `4px solid ${C.line}`, margin: '10px 16px 0', fontSize: 58, fontWeight: 900, lineHeight: '76px' }}>${n}</div>
          </div>
        );
      })}
      {/* 2: two totals that share the violet piece */}
      <Bar x={950} y={392} h={70} o={ease(f, tTxt[1], 10)} segs={[{ w: 290, c: ORA }, { w: 220, c: VIO, ring: pulse(f, tSame, 40) + pulse(f, wf(1, 'more than one'), 44) }]} />
      <Bar x={1246} y={492} h={70} o={ease(f, tTxt[1] + 8, 10)} segs={[{ w: 220, c: VIO, ring: pulse(f, tSame, 40) + pulse(f, wf(1, 'more than one'), 44) }, { w: 290, c: BLU }]} />
      {/* 3: dots pass between three piles inside a closed frame */}
      <div style={{ opacity: ease(f, tTxt[2], 10) }}>
        <Stage>
          <rect x={1100} y={626} width={700} height={178} rx={26} fill="none" stroke={ACC} strokeWidth={7 + 6 * pulse(f, wf(2, 'nothing comes in'), 60)} />
          {piles.map(([x], k) => range(3).map((j) => <circle key={`${k}${j}`} cx={x - 26 + j * 26} cy={756 - (j === 1 ? 24 : 0)} r={14} fill={SLA} />))}
          {[[0, 1], [1, 2], [2, 0]].map(([a, b], k) => {
            const p = ease((f + k * 14) % 42, 4, 30);
            return <circle key={k} cx={mix(piles[a][0], piles[b][0], p)} cy={730 - Math.sin(Math.PI * p) * (k === 2 ? 74 : 50)} r={14} fill={ACC} />;
          })}
        </Stage>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- steps
const STEPS = ['Write each total as pieces', 'Add or compare the totals', 'What repeats? What cancels?', 'The whole, or one piece?'];
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const st = [wf(0, 'step one'), wf(1, 'step two'), wf(2, 'step three'), wf(3, 'step four')];
  const y = (i: number) => 126 + i * 180;
  const sp = ease(f, wf(0, 'a sum'), 14);
  const add = ease(f, wf(1, 'together'), 14) * (1 - ease(f, wf(1, 'compare'), 12));
  const rep = ease(f, wf(2, 'repeats'), 8);
  const can = ease(f, wf(2, 'cancels'), 12);
  const who = win(f, wf(3, 'the whole'), wf(3, 'or just'));
  const one = ease(f, wf(3, 'one piece'), 8);
  const NEU = '#c9cedb';
  return (
    <>
      {STEPS.map((s, i) => {
        const on = f >= st[i] && (i === 3 || f < st[i + 1]);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: y(i), width: 1720, height: 166, boxSizing: 'border-box', ...fadeUp(f, st[i], 10), background: C.card, borderRadius: 28, border: `6px solid ${on ? ACC : 'transparent'}`, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', gap: 30, paddingLeft: 30 }}>
            <div style={{ flex: 'none', width: 92, height: 92, borderRadius: '50%', background: ACC, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 56, fontWeight: 800 }}>{s}</div>
          </div>
        );
      })}
      <Bar x={1170 - 12 * sp} y={y(0) + 48} h={70} gap={24 * sp} o={ease(f, wf(0, 'each total'), 8)} segs={[{ w: 200, c: ACC }, { w: 130, c: ACC }, { w: 210, c: ACC }]} />
      <Bar x={1170} y={mix(y(1) + 24, y(1) + 48, add)} h={54} o={ease(f, wf(1, 'whole totals'), 8)} segs={[{ w: mix(420, 290, add), c: ACC }]} />
      <Bar x={mix(1170, 1466, add)} y={mix(y(1) + 90, y(1) + 48, add)} h={54} o={ease(f, wf(1, 'whole totals'), 8)} segs={[{ w: mix(300, 250, add), c: SLA }]} />
      {[0, 1].map((r) => (
        <Bar key={r} x={1170} y={y(2) + 24 + r * 66} h={54} o={ease(f, wf(2, 'look'), 8)} segs={[{ w: 180, c: VIO, ring: rep * (1 - can), o: 1 - 0.8 * can }, { w: 160, c: VIO, ring: rep * (1 - can), o: 1 - 0.8 * can }, { w: r ? 200 : 90, c: r ? BLU : ORA }]} />
      ))}
      <Bar x={1170} y={y(3) + 48} h={70} o={ease(f, wf(3, 'check'), 8)} segs={[180, 130, 220].map((w, k) => ({ w, c: who > 0.5 || (one > 0.5 && k === 1) ? ACC : NEU, ring: k === 1 ? one : 0 }))} />
    </>
  );
};

// ---------------------------------------------------------------- demo
const LET = ['a', 'b', 'c'] as const;
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tNum = wf(0, 'a number');
  const tTri = wf(0, 'triangle');
  const tSide = wf(0, 'each side');
  const tN = [wf(1, 'seven'), wf(1, 'nine'), wf(1, 'twelve')];
  const tThree = wf(1, 'the three corners');
  const tEq = [wf(2, 'a plus b'), wf(2, 'b plus c'), wf(2, 'a plus c')];
  const tRes = [wf(2, 'seven'), wf(2, 'nine'), wf(2, 'twelve')];
  const tLet = [tEq[0], wf(2, 'b'), wf(2, 'c')];
  const tTouch = wf(4, 'touches');
  const tTwice = wf(4, 'so every corner');
  const t28 = wf(5, 'twenty eight');
  const t14 = wf(5, 'fourteen');
  const tWhole = wf(6, 'fourteen');
  const tNever = wf(6, 'never');
  const P = [TRI.a, TRI.b, TRI.c];
  const eqO = 1 - ease(f, L(5) - 6, 8);
  const EX = [1060, 1230];
  const EY = [130, 218, 306];
  const pairs: [number, number][] = [[0, 1], [1, 2], [0, 2]];
  // where the copy of each letter lands: [row, column]
  const land: [number, number][][] = [[[0, 0], [0, 1]], [[1, 1], [0, 2]], [[1, 0], [1, 2]]];
  const RX = [1060, 1230, 1400];
  const RY = [540, 640];
  const half = ease(f, wf(5, 'half'), 10);
  const rowsO = 1 - ease(f, L(6) - 4, 8);
  const letter = (ch: string, x: number, y: number, o: number, key: string, ring = SLA) => (
    <div key={key} style={{ position: 'absolute', left: x - 40, top: y, width: 80, height: 80, boxSizing: 'border-box', borderRadius: '50%', border: `5px solid ${ring}`, background: '#fff', fontSize: 52, fontWeight: 900, lineHeight: '64px', textAlign: 'center', opacity: o }}>{ch}</div>
  );
  const sign = (t: string, x: number, y: number, o: number, key: string, size = 60) => <div key={key} style={{ position: 'absolute', left: x - 40, width: 80, top: y - 2, textAlign: 'center', fontSize: size, fontWeight: 900, opacity: o }}>{t}</div>;
  return (
    <>
      <Stage>
        {SIDES.map((s, k) => {
          const lit = win(f, tEq[k], k < 2 ? tEq[k + 1] : L(3) - 4) + pulse(f, tSide + k * 14, 26) + pulse(f, tN[k], 26);
          return (
            <g key={k}>
              <line x1={s.e[0][0]} y1={s.e[0][1]} x2={s.e[1][0]} y2={s.e[1][1]} stroke={C.ink} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, tTri + k * 6, 14)} opacity={f >= tTri ? 1 : 0} />
              {lit > 0 && <line x1={s.e[0][0]} y1={s.e[0][1]} x2={s.e[1][0]} y2={s.e[1][1]} stroke={ACC} strokeWidth={16} strokeLinecap="round" opacity={Math.min(1, lit)} />}
            </g>
          );
        })}
        {/* sparks: from each corner to its two sides */}
        {range(3).flatMap((c) => SIDES.map((s, k) => {
          if (!pairs[k].includes(c)) return null;
          const p = ease(f, tTouch + c * 12, 22);
          if (p <= 0 || p >= 1) return null;
          const m: Pt = [(s.e[0][0] + s.e[1][0]) / 2, (s.e[0][1] + s.e[1][1]) / 2];
          return <circle key={`${c}${k}`} cx={mix(P[c][0], m[0], p)} cy={mix(P[c][1], m[1], p)} r={17} fill={ACC} />;
        }))}
      </Stage>
      {SIDES.map((s, k) => (
        <div key={k} style={{ position: 'absolute', left: s.at[0] - 55, top: s.at[1] - 40, width: 110, textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: '80px', opacity: ease(f, tN[k], 8), transform: `scale(${pop(f, tN[k])})` }}>{s.n}</div>
      ))}
      {P.map((p, c) => {
        const ring = f >= tTouch + c * 12 && f < tTouch + c * 12 + 24 ? ACC : SLA;
        return <Corner key={c} p={p} o={ease(f, tNum + 10 + c * 8, 8)} ring={ring} sc={1 + 0.14 * pulse(f, tThree + c * 8, 24) + 0.14 * pulse(f, tNever + c * 6, 30)}>{f >= tLet[c] ? LET[c] : '?'}</Corner>;
      })}
      <Say x={960} y={380} w={1200} align="center" start={wf(0, "let's")} out={tNum - 4} size={110} weight={900}>Let's try it!</Say>
      {/* the question */}
      <div style={{ position: 'absolute', left: 1000, top: 300, display: 'flex', alignItems: 'center', gap: 20, fontSize: 80, fontWeight: 900, opacity: win(f, tThree, L(2) - 6) }}>
        {range(3).map((i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>
            {i > 0 && '+'}
            <span style={{ width: 116, height: 116, boxSizing: 'border-box', border: `7px solid ${SLA}`, borderRadius: '50%', background: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
          </span>
        ))}
        <span style={{ opacity: ease(f, wf(1, 'add up'), 8) }}>= ?</span>
      </div>
      {/* the three facts */}
      <div style={{ opacity: eqO }}>
        {pairs.map(([p, q], k) => {
          const t = tEq[k];
          return (
            <div key={k}>
              {letter(LET[p], EX[0], EY[k], ease(f, t, 8), 'p')}
              {sign('+', (EX[0] + EX[1]) / 2, EY[k], ease(f, t + 8, 8), 's')}
              {letter(LET[q], EX[1], EY[k], ease(f, wf(2, `plus ${LET[q]}`, 1, 0, k === 2 ? 1 : 0), 8), 'q')}
              {sign('=', 1330, EY[k], ease(f, tRes[k] - 5, 8), 'e')}
              {sign(String([7, 9, 12][k]), 1430, EY[k] - 6, ease(f, tRes[k], 8), 'n', 68)}
            </div>
          );
        })}
        <Run x={1000} y={416} size={74} items={[['7', wf(3, 'seven')], ['+', wf(3, 'plus nine')], ['9', wf(3, 'nine')], ['+', wf(3, 'plus twelve')], ['12', wf(3, 'twelve')], ['=', wf(3, 'is')], ['28', wf(3, 'twenty eight')]]} />
      </div>
      {/* the six letters regroup into two equal rows */}
      <div style={{ opacity: rowsO }}>
        {pairs.flatMap((pr, k) => pr.map((c, j) => {
          const [r, col] = land[k][j];
          const p = ease(f, tTwice + k * 5 + j * 3, 20);
          return p > 0 ? letter(LET[c], mix(EX[j], RX[col], p), mix(EY[k], RY[r], p), r === 1 ? 1 - 0.75 * half : 1, `f${k}${j}`, ACC) : null;
        }))}
        {[0, 1].flatMap((r) => [0, 1].map((j) => sign('+', (RX[j] + RX[j + 1]) / 2, RY[r], ease(f, tTwice + 30, 8) * (r === 1 ? 1 - 0.75 * half : 1), `${r}${j}`)))}
        <Say x={1500} y={585} w={330} start={wf(4, 'twice')} size={60} weight={900} color={ACC}>2 times</Say>
      </div>
      <Run x={1000} y={170} size={74} items={[['2\\times(a+b+c)', wf(5, 'two of')], ['=', wf(5, 'two of')], ['28', t28]]} />
      <Run x={1000} y={320} size={88} items={[['a+b+c', wf(5, 'half')], ['=', wf(5, 'half')], ['14', t14, f >= tWhole ? OK : C.ink]]} />
      <Mk x={1690} y={345} ok start={tWhole + 6} size={76} />
      <Chime at={tWhole + 6} />
      <Say x={1000} y={520} w={820} start={wf(6, 'the whole')} size={60} weight={900} color={ACC}>asked for: the whole</Say>
      <Say x={1000} y={630} w={820} start={tNever} size={60} weight={800} color={SLA}>a = ?&nbsp;&nbsp; b = ?&nbsp;&nbsp; c = ?</Say>
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tEq = wf(0, 'a true equation');
  const tAdd = wf(1, 'equal amounts');
  const tTake = wf(1, 'take');
  const tAway = wf(1, 'away');
  const tSplit = wf(2, 'splitting');
  const tParts = wf(2, 'equal parts');
  const tSafe = wf(2, 'safe');
  const PX = [560, 1360];
  const PY = 560;
  const drop = ease(f, tAdd, 14);
  const leave = ease(f, tAway - 4, 16);
  const sp = ease(f, tSplit + 6, 16);
  const go = ease(f, tParts + 8, 16);
  return (
    <>
      <Stage>
        <g opacity={ease(f, 4, 12)}>
          <path d="M 960 250 V 780 M 820 800 H 1100" stroke={SLA} strokeWidth={22} strokeLinecap="round" fill="none" />
          <line x1={PX[0]} y1={250} x2={PX[1]} y2={250} stroke={SLA} strokeWidth={20} strokeLinecap="round" />
          <circle cx={960} cy={250} r={26} fill={ACC} />
          {PX.map((x) => (
            <g key={x}>
              <path d={`M ${x} 250 L ${x - 220} ${PY} M ${x} 250 L ${x + 220} ${PY}`} stroke={SLA} strokeWidth={6} />
              <path d={`M ${x - 250} ${PY} H ${x + 250} Q ${x + 220} ${PY + 60} ${x} ${PY + 60} Q ${x - 220} ${PY + 60} ${x - 250} ${PY} Z`} fill={SLA} />
            </g>
          ))}
          {/* level marks */}
          <path d={`M ${PX[0] + 260} ${PY} H ${PX[1] - 260}`} stroke={ACC} strokeWidth={6} strokeDasharray="16 14" opacity={ease(f, wf(0, 'balanced'), 10)} />
        </g>
      </Stage>
      {PX.map((x, i) => {
        const o = ease(f, tEq + i * 10, 10);
        const base = { position: 'absolute' as const, height: 110, boxSizing: 'border-box' as const, background: '#fff', border: `6px solid ${SLA}`, borderRadius: 16, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' as const };
        const shift = 79 * go; // the half that stays slides to the middle of its pan
        return (
          <div key={x}>
            {/* the load, later cut into two halves */}
            <div style={{ ...base, left: x - 130 - 14 * sp + shift, top: PY - 110 - (1 - o) * 60, width: 130, borderRight: sp > 0.05 ? base.border : 'none', borderRadius: sp > 0.05 ? 16 : '16px 0 0 16px', opacity: o }}><span style={{ opacity: sp, fontSize: 50 }}>half</span></div>
            <div style={{ ...base, left: x + 14 * sp, top: PY - 110 - (1 - o) * 60 - 150 * go, width: 130, borderLeft: sp > 0.05 ? base.border : 'none', borderRadius: sp > 0.05 ? 16 : '0 16px 16px 0', opacity: o * (1 - go) }}><span style={{ opacity: sp, fontSize: 50 }}>half</span></div>
            <div style={{ position: 'absolute', left: x - 130, width: 260, top: PY - 110 - (1 - o) * 60, lineHeight: '106px', textAlign: 'center', fontSize: 68, fontWeight: 900, opacity: o * (1 - sp) }}>{i ? 'a + b' : '7'}</div>
            {/* equal extra blocks */}
            {drop > 0 && leave < 1 && <div style={{ ...base, left: x - 65, width: 130, height: 92, top: PY - 110 - 92 - 90 * (1 - drop) - 90 * leave, background: ACC, color: '#fff', borderColor: ACC, opacity: drop * (1 - leave), fontSize: 60 }}>+3</div>}
          </div>
        );
      })}
      <Tag x={960} y={650} center start={wf(1, 'balanced')} out={L(2) - 4} color={ACC} size={60}>still balanced</Tag>
      <Tag x={960} y={650} center start={tSafe} color={ACC} size={60}>still balanced</Tag>
      <Say x={960} y={130} w={1400} align="center" start={tAdd} out={tTake - 8} size={60} weight={900}>same amount on both sides</Say>
      <Say x={960} y={130} w={1400} align="center" start={tTake + 4} out={L(2) - 4} size={60} weight={900}>same amount off both sides</Say>
      <Say x={960} y={130} w={1400} align="center" start={wf(2, 'both sides')} size={60} weight={900}>both sides ÷ 2</Say>
    </>
  );
};
void Lbl;
