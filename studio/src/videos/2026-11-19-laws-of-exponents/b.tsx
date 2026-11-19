import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Brace, Chime, F, Mk, PINK, Say, Tag, Tile, Tx, VIO, cl, tA, tBb, tM, tN, tilePop, win } from './parts';
import { TopRow } from './a';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const PX = 1020;

// ---------------------------------------------------------------------------
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 300;
  const X0 = 100;
  const mv = ease(f, T(1, 0.5), 36); // the four slide up as ONE move
  const y4 = lerp(540, Y, mv);
  const moving = mv > 0 && mv < 0.99 ? 1 : 0;
  const landed = mv > 0.99;
  const lab = F(f, T(2, 0.0), 10); // braces relabel
  return (
    <>
      {[0, 1, 2].map((k) => (
        <Tile key={k} x={X0 + 115 * k} y={Y} s={tilePop(f, T(0, 0.45 + 0.12 * k))} times={k < 2 || landed ? 1 : 0} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <Tile key={3 + k} x={445 + 115 * k} y={y4} s={tilePop(f, T(1, 0.12 + 0.1 * k))} hl={moving} times={k < 3 ? 1 : 0} />
      ))}
      <Brace x1={X0} x2={X0 + 330} y={Y + 92} dir="down" color={VIO} label={lab > 0.5 ? '3' : `${tA('a')}^3`} o={F(f, T(0, 0.8))} />
      <Brace x1={445} x2={445 + 345 + 80 - 35 + 35 - 0} y={y4 + 92} dir="down" color={AMB} label={lab > 0.5 ? '4' : `${tA('a')}^4`} o={F(f, T(1, 0.5))} />
      <Brace x1={X0} x2={445 + 115 * 3 + 80} y={Y - 14} dir="up" color={C.green} label={`${tA('a')}^7`} o={F(f, T(2, 0.1))} />
      <Tx x={PX} y={Y} mid tex={`${tA('a')}^3 \\cdot ${tA('a')}^4 = ${tA('a')}^{3+4} = ${tA('a')}^7`} size={64} start={T(2, 0.3)} />
      <Tx x={PX} y={Y + 190} mid tex={`${tA('a')}^{${tM()}} \\cdot ${tA('a')}^{${tN()}} = ${tA('a')}^{${tM()}+${tN()}}`} size={88} start={T(2, 0.62)} />
      <Mk x={PX + 640} y={Y + 285} ok start={T(2, 0.9)} />
    </>
  );
};

// ---------------------------------------------------------------------------
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const X0 = 120;
  const TY = 230;
  const BY = 400;
  const cs = [T(1, 0.3), T(1, 0.5), T(1, 0.7)]; // cancel k
  const canc = cs.map((s) => ease(f, s, 18));
  const done = (k: number) => canc[k];
  const l3 = T(2, 0.0);
  const glide = ease(f, l3 + 4, 32);
  const off = 1 - ease(f, l3, 14);
  const pairs = canc.filter((c) => c > 0.5).length;
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => {
        const xk = X0 + 115 * k;
        const live = k >= 3;
        const x = live ? lerp(xk, X0 + 115 * (k - 3), glide) : xk;
        const op = live ? 1 : lerp(1, 0.25, done(k)) * off;
        return <Tile key={k} x={x} y={TY} s={tilePop(f, T(0, 0.12 + 0.07 * k))} op={op} hl={live ? win(f, l3, l3 + 40) : 0} ring={live && ease(f, l3, 10) > 0.3 ? C.green : undefined} times={k < 4 ? 1 : 0} />;
      })}
      {[0, 1, 2].map((k) => (
        <Tile key={`b${k}`} x={X0 + 115 * k} y={BY} s={tilePop(f, T(0, 0.55 + 0.08 * k))} op={lerp(1, 0.25, done(k)) * off} times={k < 2 ? 1 : 0} />
      ))}
      <div style={{ position: 'absolute', left: 100, top: 355 - 3, width: 620, height: 6, background: C.ink, borderRadius: 3, opacity: F(f, T(0, 0.4)) * off }} />
      {[0, 1, 2].map((k) => (
        <svg key={k} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: ease(f, cs[k], 8) * off * (1 - 0.6 * done(k) * 0) }} width={1920} height={1080}>
          <line x1={X0 + 115 * k + 14} y1={TY + 10} x2={X0 + 115 * k + 66} y2={BY + 70} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      ))}
      <Brace x1={X0} x2={X0 + 115 * 4 + 80} y={TY - 14} dir="up" color={VIO} label="5" o={F(f, T(0, 0.45)) * off} />
      <Brace x1={X0} x2={X0 + 115 * 2 + 80} y={BY + 92} dir="down" color={AMB} label="3" o={F(f, T(0, 0.8)) * off} />
      <Brace x1={X0} x2={X0 + 115 + 80} y={TY - 14} dir="up" color={C.green} label="2" o={F(f, l3 + 36, 10)} />
      <Tx x={PX} y={320} mid tex={`\\dfrac{${tA('a')}^{${tM('5')}}}{${tA('a')}^{${tN('3')}}}`} size={88} start={T(0, 0.45)} out={T(2, 0.55)} />
      <Tx x={PX} y={320} mid tex={`\\dfrac{${tA('a')}^{${tM('5')}}}{${tA('a')}^{${tN('3')}}} = ${tA('a')}^{5-3} = ${tA('a')}^2`} size={66} start={T(2, 0.6)} />
      <Tx x={PX} y={570} mid tex={`\\dfrac{${tA('a')}}{${tA('a')}} = 1`} size={72} start={cs[0]} out={l3} />
      <Say x={PX} y={680} size={56} color={C.red} start={cs[0]} out={l3}>pairs: {pairs}</Say>
      <Tx x={PX} y={560} mid tex={`\\dfrac{${tA('a')}^{${tM()}}}{${tA('a')}^{${tN()}}} = ${tA('a')}^{${tM()}-${tN()}}`} size={88} start={T(2, 0.78)} />
      <Mk x={PX + 590} y={535} ok start={T(2, 0.92)} />
    </>
  );
};

// ---------------------------------------------------------------------------
export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 300;
  const gx = (g: number) => 100 + 260 * g;
  const stepLen = Math.min(40, Math.floor(scene.lines[1].frames / 3.2));
  const s0 = T(1, 0.08);
  const A = ease(f, s0, 34); // group 1 drops
  const Bd = ease(f, s0 + stepLen, 18); // group 0 drops
  const Bs = ease(f, s0 + stepLen + 18, 18); // ... then slides right
  const Cd = ease(f, s0 + 2 * stepLen, 18);
  const Cs = ease(f, s0 + 2 * stepLen + 18, 18);
  // [x, y, moving] for each group's two tiles
  const pos = (g: number, k: number): [number, number, number] => {
    const base = gx(g) + 115 * k;
    if (g === 1) return [base, lerp(Y, 440, A), A > 0 && A < 0.99 ? 1 : 0];
    if (g === 0) return [lerp(base, 360 + 115 * k, Bs), lerp(Y, 555, Bd), (Bd > 0 && Bs < 0.99) || (Bs > 0 && Bs < 0.99) ? 1 : 0];
    return [lerp(base, 360 + 115 * k, Cs), lerp(Y, 670, Cd), Cd > 0 && Cs < 0.99 ? 1 : 0];
  };
  const stackedAt = [s0 + 2 * stepLen + 36, 0, 0];
  void stackedAt;
  const boxO = (g: number) => {
    const done = g === 1 ? A : g === 0 ? Bs : Cs;
    return 1 - ease(f, T(1, 0.0) + 0, 1) * 0 - done;
  };
  const boxPos = (g: number) => {
    const [x, y] = pos(g, 0);
    return { x: x - 8, y: y - 8 };
  };
  const flash = T(2, 0.05);
  const flashStep = Math.floor(scene.lines[2].frames * 0.5 / 6);
  const cnt = Math.min(6, Math.max(0, Math.floor((f - flash) / flashStep) + 1));
  const rowTiles: [number, number][] = [];
  for (const [g, row] of [[1, 0], [0, 1], [2, 2]] as const) for (let k = 0; k < 2; k++) rowTiles.push([row, k + g * 0]);
  void rowTiles;
  // reading order: row 0 (group 1), row 1 (group 0), row 2 (group 2)
  const order = (g: number, k: number) => (g === 1 ? 0 : g === 0 ? 2 : 4) + k + 1;
  return (
    <>
      {[0, 1, 2].map((g) => {
        const bp = boxPos(g);
        const o = F(f, T(0, 0.5 + 0.1 * g)) * Math.max(0, boxO(g));
        return (
          <div key={`box${g}`}>
            <div style={{ position: 'absolute', left: bp.x, top: bp.y, width: 211, height: 96, border: `4px dashed ${VIO}`, borderRadius: 18, opacity: o, boxSizing: 'border-box' }} />
            <Tx x={bp.x + 98} y={bp.y - 46} center mid tex={`${tA('a')}^2`} size={52} start={T(0, 0.5 + 0.1 * g)} o={Math.max(0, boxO(g))} />
          </div>
        );
      })}
      {[0, 1, 2].flatMap((g) =>
        [0, 1].map((k) => {
          const [x, y, mv] = pos(g, k);
          const n = order(g, k);
          const flashed = cnt >= n && f >= flash;
          return <Tile key={`${g}-${k}`} x={x} y={y} s={tilePop(f, T(0, 0.45 + 0.1 * g + 0.04 * k))} hl={mv} times={k < 1 ? 1 : 0} num={flashed ? n : undefined} ring={flashed && cnt === n ? C.green : undefined} />;
        }),
      )}
      <Say x={235} y={555} center mid size={46} color={AMB} start={s0 + 2 * stepLen + 36}>3 rows</Say>
      <Say x={535} y={385} center mid size={44} color={VIO} start={s0 + 2 * stepLen + 40}>2 in each row</Say>
      <Tx x={PX} y={Y} mid tex={`(${tA('a')}^2)^3 = ${tA('a')}^2 \\cdot ${tA('a')}^2 \\cdot ${tA('a')}^2`} size={54} start={T(0, 0.45)} />
      <Tx x={PX} y={430} mid tex={`(${tA('a')}^2)^3 = ${tA('a')}^{2 \\times 3} = ${tA('a')}^6`} size={60} start={T(2, 0.3)} />
      <Tx x={PX} y={590} mid tex={`(${tA('a')}^{${tM()}})^{${tN()}} = ${tA('a')}^{${tM()}${tN()}}`} size={84} start={T(2, 0.65)} />
      <Mk x={PX + 560} y={565} ok start={T(2, 0.92)} />
      {cnt > 0 && <Say x={PX} y={700} size={48} color={C.muted} start={flash}>count: {cnt}</Say>}
    </>
  );
};

// ---------------------------------------------------------------------------
export const Proof4: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 300;
  const s = T(1, 0.0);
  const lift = ease(f, s + 2, 15);
  const slide = ease(f, s + 17, 35);
  const drop = ease(f, s + 52, 15);
  const yA = lerp(Y, 220, lift) + (Y - 220) * drop;
  const yB = lerp(Y, 380, lift) - (380 - Y) * drop;
  const mv = (lift > 0 && drop < 0.99) ? 1 : 0;
  const boxO = 1 - ease(f, s, 10);
  const ax = (p: number) => lerp(100 + 260 * p, 100 + 115 * p, slide);
  const bxx = (p: number) => lerp(215 + 260 * p, 100 + 115 * (3 + p), slide);
  const bo = F(f, T(1, 0.0) + 0);
  void bo;
  return (
    <>
      {[0, 1, 2].map((p) => (
        <div key={`box${p}`}>
          <div style={{ position: 'absolute', left: 100 + 260 * p - 8, top: Y - 8, width: 211, height: 96, border: '4px dashed #9aa0ad', borderRadius: 18, boxSizing: 'border-box', opacity: F(f, T(0, 0.55 + 0.08 * p)) * boxO }} />
          <Tx x={100 + 260 * p + 98} y={Y - 52} center mid tex="ab" size={50} start={T(0, 0.55 + 0.08 * p)} o={boxO} color="#6b7280" />
        </div>
      ))}
      {[0, 1, 2].map((p) => (
        <Tile key={`a${p}`} x={ax(p)} y={yA} kind="a" s={tilePop(f, T(0, 0.45 + 0.1 * p))} hl={mv} times={1} />
      ))}
      {[0, 1, 2].map((p) => (
        <Tile key={`b${p}`} x={bxx(p)} y={yB} kind="b" s={tilePop(f, T(0, 0.5 + 0.1 * p))} hl={mv} times={p < 2 ? 1 : 0} />
      ))}
      <Brace x1={100} x2={100 + 115 * 2 + 80} y={Y + 92} dir="down" color={BLU} label={`${tA('a')}^3`} o={F(f, s + 80)} />
      <Brace x1={445} x2={445 + 115 * 2 + 80} y={Y + 92} dir="down" color={PINK} label={`${tBb('b')}^3`} o={F(f, s + 84)} />
      <Tx x={PX} y={Y} mid tex={`(${tA('a')}${tBb('b')})^3 = ${tA('a')}${tBb('b')} \\cdot ${tA('a')}${tBb('b')} \\cdot ${tA('a')}${tBb('b')}`} size={52} start={T(0, 0.45)} />
      <Tx x={PX} y={430} mid tex={`= ${tA('a')} \\cdot ${tA('a')} \\cdot ${tA('a')} \\cdot ${tBb('b')} \\cdot ${tBb('b')} \\cdot ${tBb('b')} = ${tA('a')}^3 ${tBb('b')}^3`} size={52} start={T(1, 0.6)} />
      <Tx x={PX} y={590} mid tex={`(${tA('a')}${tBb('b')})^{${tN()}} = ${tA('a')}^{${tN()}} ${tBb('b')}^{${tN()}}`} size={88} start={T(1, 0.85)} />
      <Mk x={PX + 600} y={565} ok start={T(1, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------------------
const LY = [165, 245, 325, 420, 545, 715];
const AX = 470; // the ÷2 arrows, right of the widest row
const TX0 = 700; // tiles
const FLX = 270; // the `= 1/2^2` term, right after 1/4
/** Small curved 'flip' arrow under the `= 1/2^2` term. */
const FlipArrow: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }} width={1920} height={1080}>
    <path d={`M ${x - 4} ${y + 40} C ${x + 10} ${y + 62} ${x + 50} ${y + 62} ${x + 64} ${y + 40}`} fill="none" stroke={AMB} strokeWidth={5} strokeLinecap="round" />
    <path d={`M ${x + 48} ${y + 38} L ${x + 64} ${y + 40} L ${x + 62} ${y + 56}`} fill="none" stroke={AMB} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <text x={x + 90} y={y + 62} fontSize={32} fontWeight={800} fill={AMB}>flip</text>
  </svg>
);
export const Proof5: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const LX = 140;
  const rows = [
    { tex: '2^3 = 8', n: 3, s: T(0, 0.25) },
    { tex: '2^2 = 4', n: 2, s: T(0, 0.5) },
    { tex: '2^1 = 2', n: 1, s: T(0, 0.75) },
    { tex: '2^0 = 1', n: 0, s: T(2, 0.0) },
    { tex: `2^{-1} = \\dfrac{1}{2}`, n: -1, s: T(2, 0.45) },
    { tex: `2^{-2} = \\dfrac{1}{4}`, n: -2, s: T(2, 0.7) },
  ];
  const q = T(1, 0.5); // "Keep going"
  const arrows: { a: number; s: number }[] = [
    { a: 0, s: T(1, 0.1) },
    { a: 1, s: T(1, 0.3) },
    { a: 2, s: q },
    { a: 3, s: T(2, 0.45) },
    { a: 4, s: T(2, 0.7) },
  ];
  const out = 1 - ease(f, T(3, 0.0) - 2, 12);
  const tie = F(f, T(3, 0.05), 14);
  return (
    <>
      <div style={{ opacity: out }}>
        {rows.map((r, i) => (
          <div key={i}>
            {i === 3 && <Tx x={LX} y={LY[3]} mid tex="2^0 = \; ?" size={60} start={q + 6} out={T(2, 0.0)} />}
            <Tx x={LX} y={LY[i]} mid tex={r.tex} size={60} start={r.s} color={i === 3 ? C.green : C.ink} />
            {i === 5 && <><Tx x={LX + FLX} y={LY[5]} mid tex={`= \\dfrac{1}{2^2}`} size={60} start={T(2, 0.93)} /><FlipArrow x={LX + FLX + 190} y={LY[5] - 30} o={F(f, T(2, 0.95), 10)} /></>}
            {r.n > 0 && [...Array(r.n)].map((_, k) => <Tile key={k} x={TX0 + 70 * k} y={LY[i] - 26} kind="2" size={52} gap={18} s={tilePop(f, r.s + 4 + 3 * k)} />)}
            {r.n === 0 && <div style={{ position: 'absolute', left: TX0, top: LY[3] - 26, width: 52, height: 52, border: `3px dashed ${C.muted}`, borderRadius: 9, boxSizing: 'border-box', opacity: F(f, T(2, 0.0)) }} />}
          </div>
        ))}
        {arrows.map((a) => {
          const y1 = LY[a.a] + 30;
          const y2 = LY[a.a + 1] - (a.a === 4 ? 55 : 30);
          const o = F(f, a.s, 10);
          return (
            <div key={a.a}>
              <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }} width={1920} height={1080}>
                <path d={`M ${AX} ${y1} C ${AX + 45} ${y1} ${AX + 45} ${y2} ${AX + 2} ${y2}`} fill="none" stroke={BLU} strokeWidth={5} strokeLinecap="round" />
                <path d={`M ${AX + 18} ${y2 - 13} L ${AX} ${y2} L ${AX + 18} ${y2 + 13}`} fill="none" stroke={BLU} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <Tx x={AX + 52} y={(y1 + y2) / 2} mid tex="\div 2" size={44} color={BLU} start={a.s} />
            </div>
          );
        })}
        <Tx x={TX0 + 220} y={LY[3]} mid tex="\dfrac{2}{2} = 1" size={52} start={T(1, 0.85)} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50, opacity: tie, transform: `translateY(${(1 - tie) * 20}px)` }}>
        <div style={{ position: 'relative', width: 5 * 115 - 35, height: 80 }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <Tile key={k} x={115 * k} y={0} kind="2" times={k < 4 ? 1 : 0} />
          ))}
        </div>
        <div style={{ fontSize: 70, fontWeight: 900 }}>
          Exponent rules = <span style={{ color: C.primary }}>counting copies</span>
        </div>
      </div>
    </>
  );
};

export { AMB, Chime, Mk, Say, Tag, TopRow, VIO, cl, Tex };
