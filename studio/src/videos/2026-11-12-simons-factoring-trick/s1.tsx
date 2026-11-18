import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FigP, P_A, P_B } from './fig';
import { Arrow, Card, F, Pil, Stamp, TRow, type T } from './kit';
import { AMB, BLU, Chime, Eq, FORM, GRN, Mk, VIO, pulse, ta, tb, tx, ty } from './parts';

const RED = C.red;
const unit = (s: string) => `{\\color{#333333}${s}}`;
void unit;

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = F(f, at(scene, 1, 0.3), 12);
  const qRow = F(f, at(scene, 0, 0.5), 12);
  const tries = [0.7, 0.8, 0.9].map((t) => F(f, at(scene, 0, t), 10));
  const title = F(f, at(scene, 1, 0.42), 14);
  const blk = (i: number) => (
    <rect key={i} x={1180 + (i % 2) * 100} y={150 + Math.floor(i / 2) * 100} width={86} height={86} rx={14} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
  );
  const tryRows = ['3 \\times 3 = 9,\\ 3 + 3 = 6', '1 \\times 5 = 5,\\ 1 + 5 = 6', '2 \\times 3 = 6,\\ 2 + 3 = 5'];
  return (
    <>
      <div style={{ opacity: 1 - gone }}>
        <TRow center x={-360} y={95} size={110} toks={[{ tex: '2 \\times 2 = 4' }]} />
        <div style={{ position: 'absolute', left: -360, width: 1920, top: 248, display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: C.green, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>=</div>
        </div>
        <TRow center x={-360} y={335} size={110} toks={[{ tex: '2 + 2 = 4' }]} />
        <Stage>{[0, 1, 2, 3].map(blk)}</Stage>
      </div>
      <TRow x={250} y={610} size={104} toks={[{ tex: '? \\times ? = ? + ?', show: qRow }]} out={at(scene, 1, 0.75)} />
      <div style={{ opacity: 1 - gone }}>
        {tryRows.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 1100, top: 590 + i * 76, display: 'flex', alignItems: 'center', gap: 16, opacity: tries[i], whiteSpace: 'nowrap' }}>
            <Tex tex={t} size={48} />
            <span style={{ color: RED, fontSize: 56, fontWeight: 900 }}>✗</span>
          </div>
        ))}
      </div>
      <Stamp x={1010} y={600} start={at(scene, 1, 0.02)} text="none!" size={84} out={at(scene, 1, 0.75)} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', justifyContent: 'center', opacity: title, transform: `scale(${0.92 + 0.08 * title})` }}>
        <div style={{ background: C.card, borderRadius: 48, padding: '26px 70px', fontSize: 112, fontWeight: 900, boxShadow: '0 12px 40px rgba(30,40,80,0.1)', whiteSpace: 'nowrap' }}>
          <span style={{ color: VIO }}>Simon's</span> Factoring Trick
        </div>
      </div>
    </>
  );
};

// =====================================================================================
// Formula card geometry (size 84 row, centred on x = 960): letter x positions used by the arrows.
export const CARD_Y = 355;
export const CARD_SIZE = 84;

export const FormulaRow: React.FC<{ y: number; size: number; shows: number[]; x?: number; center?: boolean }> = ({ y, size, shows, x, center = true }) => {
  const toks: T[] = [
    { tex: `${tx()}${ty()}`, show: shows[0] },
    { tex: '+', show: shows[1] },
    { tex: `${ta()}${tx()}`, show: shows[1] },
    { tex: '+', show: shows[2] },
    { tex: `${tb()}${ty()}`, show: shows[2] },
    { tex: '+', show: shows[3] },
    { tex: `${ta()}${tb()}`, show: shows[3] },
    { tex: '=', show: shows[4] },
    { tex: `(${tx()} + ${tb()})`, show: shows[5] },
    { tex: `(${ty()} + ${ta()})`, show: shows[5] },
  ];
  return <TRow x={x} center={center} y={y} size={size} toks={toks} gap={2} />;
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const shows = [g(1, 0.04), g(1, 0.17), g(1, 0.34), g(1, 0.5), g(1, 0.64), g(1, 0.72)];
  const arrows = [F(f, at(scene, 2, 0.3), 26), F(f, at(scene, 2, 0.58), 26)];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 100, display: 'flex', justifyContent: 'center', opacity: g(0, 0.1), fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}>
        Simon's Favorite Factoring Trick
      </div>
      <Pil x={1610} y={108} start={at(scene, 0, 0.6)} color={VIO} size={52}>SFFT</Pil>
      <Card x={110} y={CARD_Y - 25} w={1700} h={190} start={at(scene, 1, 0)} />
      <FormulaRow y={CARD_Y} size={CARD_SIZE} shows={shows} />
      <Stage>
        <Arrow a={[ARR.a1, 362]} b={[ARR.a2, 362]} c={[(ARR.a1 + ARR.a2) / 2, 232]} color={VIO} p={arrows[0]} />
        <Arrow a={[ARR.b1, 468]} b={[ARR.b2, 468]} c={[(ARR.b1 + ARR.b2) / 2, 565]} color={AMB} p={arrows[1]} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 595, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900 }}>
        <div style={{ opacity: g(3, 0.1), background: C.card, border: `5px solid ${BLU}`, borderRadius: 999, padding: '4px 32px' }}>
          <Tex tex={`${tx('x')}${ty('y')}`} size={54} />
        </div>
        <div style={{ opacity: g(3, 0.4), background: C.card, border: `5px solid ${GRN}`, borderRadius: 999, padding: '4px 32px', display: 'flex', alignItems: 'center', gap: 10 }}>
          plain <Tex tex={tx('x')} size={54} /> and <Tex tex={ty('y')} size={54} /> terms
        </div>
        <div style={{ opacity: g(3, 0.75), background: C.card, border: `5px solid ${VIO}`, borderRadius: 999, padding: '4px 32px' }}>whole-number answers</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 735, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
        {[
          ['① add ', 'ab', ' to both sides', 0.1, VIO],
          ['② factor', '', '', 0.4, BLU],
          ['③ list factor pairs', '', '', 0.7, GRN],
        ].map(([a, m, b, t, c], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26, opacity: F(f, at(scene, 4, t as number), 10) }}>
            {i > 0 && <span style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</span>}
            <div style={{ background: C.card, border: `5px solid ${c}`, borderRadius: 24, padding: '8px 26px', fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
              {a as string}
              {m ? <Tex tex={`${ta()}${tb()}`} size={50} /> : null}
              {b as string}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
// arrow anchors (calibrated on a still): x positions of the letters on the card row
export const ARR = { a1: 435, a2: 1640, b1: 668, b2: 1312 };

// =====================================================================================
const CK = 0; // unused

export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const SZ = 64;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 100, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '2px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
          <Tex tex={FORM} size={48} />
        </div>
      </div>
      {/* left column */}
      <TRow x={100} y={215} size={SZ} toks={[{ tex: `${tx()}${ty()}`, show: g(0, 0.2) }, { tex: '=', show: g(0, 0.2) }, { tex: `${tx()} + ${ty()}`, show: g(0, 0.2) }]} />
      <TRow
        x={100}
        y={365}
        size={SZ}
        toks={[
          { tex: `${tx()}${ty()}`, show: g(0, 0.62) },
          { tex: `-\\,${tx()}`, show: g(0, 0.7), tag: { text: 'a = −1', color: VIO, start: at(scene, 1, 0.05) } },
          { tex: `-\\,${ty()}`, show: g(0, 0.78), tag: { text: 'b = −1', color: AMB, start: at(scene, 1, 0.12) } },
          { tex: '= 0', show: g(0, 0.88) },
        ]}
      />
      <TRow x={100} y={470} size={SZ} toks={[{ tex: `${ta()}${tb()} = (${ta('-1')})(${tb('-1')}) = +1`, show: g(1, 0.3) }]} />
      <TRow x={100} y={565} size={SZ} toks={[{ tex: `${tx()}${ty()} - ${tx()} - ${ty()} + 1 = 1`, show: g(1, 0.62) }]} />
      <TRow x={100} y={670} size={SZ} toks={[{ tex: `(${tx()} - 1)(${ty()} - 1) = 1`, show: g(2, 0.3) }]} bg glow={g(2, 0.45)} />
      {/* right column: pairs and the answer */}
      <div style={{ position: 'absolute', left: 1000, top: 205, opacity: g(3, 0.05), fontSize: 44, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
        two numbers that multiply to 1
      </div>
      <TRow x={1000} y={270} size={62} toks={[{ tex: '1 \\times 1', show: g(3, 0.12) }]} />
      <Mk x={1300} y={286} ok start={at(scene, 3, 0.3)} />
      <TRow x={1000} y={355} size={62} toks={[{ tex: '(-1) \\times (-1)', show: g(3, 0.4) }]} />
      <Mk x={1440} y={371} ok={false} start={at(scene, 3, 0.9)} />
      <TRow x={1000} y={440} size={56} toks={[{ tex: `${tx()} - 1 = -1 \\Rightarrow ${tx()} = 0`, show: g(3, 0.72), red: g(3, 0.72) }]} />
      <div style={{ position: 'absolute', left: 1000, top: 520, fontSize: 40, fontWeight: 800, color: RED, opacity: g(3, 0.85), whiteSpace: 'nowrap' }}>not positive</div>
      <TRow x={1000} y={590} size={62} toks={[{ tex: `${tx()} - 1 = 1,\\ ${ty()} - 1 = 1`, show: g(4, 0.1) }]} />
      <TRow x={1000} y={675} size={62} toks={[{ tex: `${tx()} = ${ty()} = 2`, show: g(4, 0.35) }]} />
      <TRow x={960} y={765} size={56} toks={[{ tex: '2 \\times 2 = 2 + 2', show: g(4, 0.6), hl: g(4, 0.6) }]} />
      <Pil x={1395} y={772} start={at(scene, 4, 0.8)} color={C.green} size={38}>ONLY pair</Pil>
      <Chime at={at(scene, 4, 0.9)} />
    </>
  );
};
void CK;

// =====================================================================================
const PK = 110;
const POX = 260;
const POY = 735;

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const t1 = at(scene, 1, 0.12);
  const t2 = at(scene, 2, 0.12);
  const t3 = at(scene, 5, 0.1);
  const lit = (i: number, a: number) => pulse(f, at(scene, 6, a), at(scene, 6, a + 0.1));
  const SZ = 84;
  return (
    <>
      <Stage>
        <FigP
          ox={POX}
          oy={POY}
          k={PK}
          r0={F(f, at(scene, 0, 0.1), 28)}
          r1={F(f, t1, 36)}
          r2={F(f, t2, 36)}
          r3={F(f, t3, 30)}
          p0={g(0, 0.35)}
          p1={F(f, t1 + 30, 8)}
          p2={F(f, t2 + 30, 8)}
          p3={F(f, t3 + 24, 8)}
          lx={g(0, 0.45)}
          ly={g(0, 0.75)}
          la={F(f, t1 + 30, 8)}
          lb={F(f, t2 + 30, 8)}
          dash={g(3, 0.62)}
          q={g(3, 0.62) * (0.65 + 0.35 * Math.sin((f / 30) * Math.PI * 3))}
          lglow={pulse(f, at(scene, 3, 0.3), at(scene, 5, 0.0))}
          oglow={g(5, 0.45) * (1 - 0.4 * g(6, 0.8))}
          cedge={pulse(f, at(scene, 4, 0.0), t3 - 2)}
          brace={F(f, t3 + 24, 10)}
          lit={[lit(0, 0.05), lit(1, 0.15), lit(2, 0.25), lit(3, 0.35)]}
        />
      </Stage>
      {/* the row grows with the pieces */}
      <TRow
        x={1110}
        y={235}
        size={70}
        toks={[
          { tex: `${tx()}${ty()}`, show: g(0, 0.4) },
          { tex: `+ ${ta()}${tx()}`, show: F(f, t1 + 26, 10) },
          { tex: `+ ${tb()}${ty()}`, show: F(f, t2 + 26, 10) },
          { tex: `+ ${ta()}${tb()}`, show: g(6, 0.35) },
        ]}
      />
      <TRow x={1120} y={420} size={70} toks={[{ tex: `${tb()} \\times ${ta()} = ${ta()}${tb()}`, show: g(4, 0.3) }]} out={at(scene, 6, 0.0)} />
      <TRow x={1120} y={420} size={64} toks={[{ tex: `= (${tx()} + ${tb()})(${ty()} + ${ta()})`, show: g(6, 0.58) }]} bg glow={g(6, 0.66)} />
      <Mk x={1800} y={432} ok start={at(scene, 6, 0.85)} />
    </>
  );
};

// =====================================================================================
const K2 = 74;
const O2X = 190;
const O2Y = 575;

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const SZ = 84;
  const P2 = 780;
  const prod = [0.28, 0.42, 0.56, 0.7].map((t) => g(1, t));
  const arrows = [0.2, 0.34, 0.48, 0.62].map((t) => F(f, at(scene, 1, t), 20));
  const flip = pulse(f, at(scene, 1, 0.84), at(scene, 1, 0.97));
  return (
    <>
      <Stage>
        <FigP ox={O2X} oy={O2Y} k={K2} r0={1} r1={1} r2={1} r3={1} lx={1} ly={1} la={1} lb={1} p0={1} p1={1} p2={1} p3={1} c3={pulse(f, at(scene, 2, 0.35), at(scene, 2, 0.75))} />
        <Arrow a={[854, 305]} b={[1156, 305]} c={[1005, 232]} color={BLU} p={arrows[0]} w={6} />
        <Arrow a={[854, 305]} b={[1340, 305]} c={[1097, 150]} color={BLU} p={arrows[1]} w={6} />
        <Arrow a={[1032, 395]} b={[1156, 395]} c={[1094, 460]} color={AMB} p={arrows[2]} w={6} />
        <Arrow a={[1032, 395]} b={[1340, 395]} c={[1186, 500]} color={AMB} p={arrows[3]} w={6} />
      </Stage>
      <Pil x={P2} y={118} start={at(scene, 0, 0.1)} color={VIO} size={46}>any numbers, even negative</Pil>
      <div style={{ position: 'absolute', left: 780, top: 420, opacity: g(0, 0.3) * (1 - g(1, 0.0)), fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ textDecoration: 'line-through', textDecorationThickness: 6 }}>length −4?</span>
      </div>
      <TRow x={P2} y={290} size={SZ} toks={[{ tex: `(${tx()} + ${tb()})(${ty()} + ${ta()})`, show: g(0, 0.5) }]} />
      <TRow
        x={P2}
        y={520}
        size={SZ}
        toks={[
          { tex: `= ${tx()}${ty()}`, show: prod[0] },
          { tex: `+ ${tx()}${ta()}`, show: prod[1], amber: flip },
          { tex: `+ ${tb()}${ty()}`, show: prod[2] },
          { tex: `+ ${tb()}${ta()}`, show: prod[3], amber: flip },
        ]}
      />
      <TRow
        x={P2}
        y={625}
        size={SZ}
        toks={[{ tex: `= ${tx()}${ty()} + ${ta()}${tx()} + ${tb()}${ty()} + ${ta()}${tb()}`, show: g(1, 0.8) }]}
      />
      <Mk x={1735} y={650} ok start={at(scene, 1, 0.9)} />
      <Card x={640} y={735} w={1100} h={100} start={at(scene, 2, 0.15)} />
      <div style={{ position: 'absolute', left: 640, width: 1100, top: 745, display: 'flex', justifyContent: 'center', opacity: g(2, 0.2), fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', alignItems: 'center', gap: 12 }}>
        Adding <Tex tex={`${ta()}${tb()}`} size={60} /> fills in the missing corner.
      </div>
    </>
  );
};
void [Eq, P_A, P_B, ease];
