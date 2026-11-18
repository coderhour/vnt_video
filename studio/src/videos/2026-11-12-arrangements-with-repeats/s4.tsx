import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, Chips, Eq, F, FormulaCard, Frame, GRN, K_BAN, K_PAPAYA, Mk, Say, Slot, Tag, Terms, TICK, Tile, VIO, WordRow, mk, tA, tB, tG, tN, tR, type Kind } from './parts';

const PAP = mk('PAPAYA', K_PAPAYA);
const CH3 = ['32', '37', '38', '44', '68'];
const PX = 140;
const PY = 150;
const PS = 100;
const PG = 12;

// ---------- dictionary bar ----------
const BARX = 140;
const BARY = 330;
const CW = 27;
const SEG: { from: number; to: number; color: string }[] = [
  { from: 1, to: 30, color: BLU },
  { from: 31, to: 36, color: AMB },
  { from: 37, to: 37, color: VIO },
  { from: 38, to: 38, color: GRN },
];
const Bar: React.FC<{ fills: number[]; greyO?: number; dimAmber?: number; o?: number }> = ({ fills, greyO = 0, dimAmber = 0, o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: 'absolute', left: BARX - 6, top: BARY - 6, width: 60 * CW + 12, height: 72, borderRadius: 16, border: `4px solid ${C.line}`, background: C.card, boxSizing: 'border-box' }} />
    {range(60).map((i) => {
      const w = i + 1;
      const seg = SEG.find((s) => w >= s.from && w <= s.to);
      const filled = seg ? Math.max(0, Math.min(1, fills[SEG.indexOf(seg)] * (seg.to - seg.from + 1) - (w - seg.from) + 0.0001)) : greyO;
      const col = seg ? seg.color : '#d6dae3';
      const a = seg && seg.color === AMB ? 1 - 0.7 * dimAmber : 1;
      return <div key={i} style={{ position: 'absolute', left: BARX + i * CW, top: BARY, width: CW - 2, height: 60, borderRadius: 6, background: col, opacity: filled * a * (seg ? 1 : 0.45) }} />;
    })}
  </div>
);

const Top: React.FC<{ cursor?: number; curO?: number }> = ({ cursor = 0, curO = 0 }) => (
  <>
    {PAP.map((l, i) => (
      <Tile key={i} x={PX + i * (PS + PG)} y={PY} s={PS} ch={l.ch} k={l.k} />
    ))}
    <Frame x={PX + cursor * (PS + PG) - 10} y={PY - 10} w={PS + 20} h={PS + 20} color={GRN} bw={8} r={20} o={curO} />
  </>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Top />
      <Say x={860} y={150} w={900} size={56} weight={900} start={at(scene, 0, 0.55)}>listed A → Z</Say>
      <Say x={860} y={225} w={900} size={56} weight={900} color={VIO} start={at(scene, 1, 0.2)}>position of PAPAYA = ?</Say>
      <div style={{ opacity: F(f, at(scene, 0, 0.7), 12) }}>
        <Bar fills={[0, 0, 0, 0]} />
      </div>
      <Chips x={140} y={520} items={CH3.map((c, i) => ({ label: c, start: at(scene, 2, [0.16, 0.32, 0.46, 0.62, 0.8][i]) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Top />
    <Say x={860} y={150} w={900} size={56} weight={900} start={-30}>listed A → Z</Say>
    <Say x={860} y={225} w={900} size={56} weight={900} color={VIO} start={-30}>position of PAPAYA = ?</Say>
    <Chips x={140} y={470} items={CH3.map((c) => ({ label: c, start: -30 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Ghost: React.FC<{ x: number; y: number; word: string; o: number; kinds?: Record<string, Kind> }> = ({ x, y, word, o, kinds = K_PAPAYA }) => (
  <div style={{ opacity: o }}>
    {word.split('').map((ch, i) =>
      ch === '_' ? <Slot key={i} x={x + i * 70} y={y} s={64} /> : <Tile key={i} x={x + i * 70} y={y} s={64} ch={ch} k={kinds[ch] ?? 'x'} />,
    )}
  </div>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // cursor schedule
  const sched: [number, number][] = [
    [at(scene, 1, 0.1), 0],
    [at(scene, 3, 0.0), 1],
    [at(scene, 4, 0.0), 2],
    [at(scene, 5, 0.0), 3],
    [at(scene, 6, 0.0), 4],
  ];
  let cur = 0;
  let prev = 0;
  let t0 = 0;
  sched.forEach(([t, v], i) => {
    if (f >= t) {
      prev = i === 0 ? v : sched[i - 1][1];
      cur = v;
      t0 = t;
    }
  });
  const curPos = prev + (cur - prev) * ease(f, t0, 10);
  const curO = F(f, sched[0][0], 8) * (1 - F(f, at(scene, 7, 0.0), 10));
  const aFill = F(f, at(scene, 2, 0.5), 60);
  const pFill = F(f, at(scene, 4, 0.72), 22);
  const yFill = F(f, at(scene, 6, 0.75), 10);
  const gFill = F(f, at(scene, 7, 0.82), 6);
  const greyO = F(f, at(scene, 7, 0.85), 14);
  const dimAmber = F(f, at(scene, 8, 0.62), 10);
  const blocks = 1 - F(f, at(scene, 7, 0.0), 10);
  const rows7 = 1 - F(f, at(scene, 8, 0.0), 10);
  const gPop = pop(f, at(scene, 7, 0.82));
  const dim = (a: number, b: number) => ease(f, a, 8) * (b < 0 ? 1 : 1);
  void dim;
  return (
    <>
      <Top cursor={curPos} curO={curO} />
      <Tag x={860} y={165} start={at(scene, 0, 0.3)} out={at(scene, 7, 0)} color={C.ink} size={50}>count the words BEFORE</Tag>
      <Bar fills={[aFill, pFill, yFill, gFill]} greyO={greyO} dimAmber={dimAmber} />
      {/* segment labels */}
      <Say x={BARX + 405} y={398} w={810} align="center" size={48} weight={900} color={BLU} start={at(scene, 2, 0.88)}>starts with A: 30</Say>
      <Say x={BARX + 33 * CW} y={398} w={6 * CW} align="center" size={50} weight={900} color={AMB} start={at(scene, 4, 0.88)}>6</Say>
      <Say x={BARX + 36 * CW + CW / 2} y={398} w={CW + 20} align="center" size={50} weight={900} color={VIO} start={at(scene, 6, 0.9)}>1</Say>
      {gPop > 0 && (
        <div style={{ position: 'absolute', left: BARX + 37 * CW + CW / 2 - 90, top: 238, width: 180, display: 'flex', justifyContent: 'center', transform: `scale(${gPop})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 64, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>#38</div>
        </div>
      )}
      <div style={{ opacity: blocks }}>
        <Tag x={140} y={475} start={at(scene, 1, 0.45)} color={BLU} size={44}>starts with A: all come first</Tag>
        <Terms x={140} y={555} size={52} items={[{ tex: `A + \\text{arrange } A,A,P,P,Y`, start: at(scene, 2, 0.1) }]} />
        <Terms x={140} y={640} size={72} items={[
          { tex: `\\dfrac{${tN('5!')}}{${tA('2!')}\\;${tB('2!')}}`, start: at(scene, 2, 0.3) },
          { tex: `= ${cl2(BLU, '30')}`, start: at(scene, 2, 0.58) },
        ]} />
        <Tag x={1000} y={475} start={at(scene, 3, 0.45)} color="#64748b" size={42}>2nd letter A: nothing before A</Tag>
        <Ghost x={1000} y={560} word="PAA___" o={F(f, at(scene, 4, 0.2), 10)} />
        <Terms x={1450} y={545} size={60} items={[{ tex: `3! = ${cl2(AMB, '6')}`, start: at(scene, 4, 0.62) }]} />
        <Tag x={1000} y={650} start={at(scene, 5, 0.35)} color="#64748b" size={42}>4th letter A: nothing before A</Tag>
        <Ghost x={1000} y={725} word="PAPAAY" o={F(f, at(scene, 6, 0.4), 10)} />
        <Terms x={1450} y={718} size={60} items={[{ tex: `${cl2(VIO, '1')}`, start: at(scene, 6, 0.7) }]} />
      </div>
      <div style={{ opacity: rows7 }}>
        <Terms center={960} y={500} size={84} items={[
          { tex: `${cl2(BLU, '30')} + ${cl2(AMB, '6')} + ${cl2(VIO, '1')} =`, start: at(scene, 7, 0.05) },
          { tex: `37`, start: at(scene, 7, 0.4) },
        ]} />
        <Terms center={960} y={630} size={84} items={[
          { tex: `37 + 1 =`, start: at(scene, 7, 0.58) },
          { tex: tG('38'), start: at(scene, 7, 0.82) },
        ]} />
      </div>
      <Chime at={at(scene, 7, 0.94)} />
      <Chips x={140} y={470} items={CH3.map((c, i) => ({
        label: c,
        start: at(scene, 8, 0) - 4 + i * 3,
        right: i === 2 ? at(scene, 8, 0.0) : undefined,
        dim: i === 1 ? at(scene, 8, 0.15) : i === 0 ? at(scene, 8, 0.55) : i === 3 ? at(scene, 9, 0.2) : i === 4 ? at(scene, 10, 0.2) : undefined,
      }))}
        tags={{
          0: { text: '30 + 1 + 1', start: at(scene, 8, 0.62) },
          1: { text: 'PAPAYA not counted', start: at(scene, 8, 0.22), color: C.red, dy: 52 },
          3: { text: '30 + 6 + 6 + 1 + 1', start: at(scene, 9, 0.32), color: C.red, dy: 104 },
        }} />
      <Terms x={1100} y={470} size={64} items={[{ tex: `${tR('\\dfrac{5!}{2!} = 60')}`, start: at(scene, 10, 0.3) }]} />
      <Terms x={1100} y={660} size={58} items={[{ tex: `${tR('60 + 6 + 1 + 1 = 68')}`, start: at(scene, 10, 0.62) }]} />
      <Mk x={1735} y={670} ok={false} start={at(scene, 10, 0.78)} />
    </>
  );
};
const cl2 = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// =====================================================================================
const BAN6 = mk('BANANA', K_BAN);
const A_ORDERS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const TNAMES: [number, number][] = [[0, 0], [0, 0]];
void TNAMES;

const trapTag = (t: number) => `Trap ${t}`;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // phases
  const p2 = at(scene, 3, 0);
  const p3 = at(scene, 5, 0);
  const ph1 = 1 - F(f, p2 - 4, 10);
  const ph2 = F(f, p2 - 2, 10) * (1 - F(f, p3 - 4, 10));
  const ph3 = F(f, p3 - 2, 10);
  const banO = 1 - F(f, p3 - 6, 10);
  // A tiles cycling
  const s0 = at(scene, 2, 0.12);
  const s1 = at(scene, 2, 0.88);
  const oi = Math.max(0, Math.min(5, Math.floor(((f - s0) / (s1 - s0)) * 6)));
  const aO = A_ORDERS[oi];
  // table flash
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 4, 0.05)) / 30)));
  const TX = [140, 480];
  const trapLabel = (n: number, a: number, b?: number) => (
    <Tag x={1480} y={150} start={a} out={b} color={C.violet} size={52}>{trapTag(n)}</Tag>
  );
  const digs = ['2', '0', '2', '6'];
  const zeroIn = F(f, at(scene, 6, 0.55), 10);
  const ghosts = ['0226', '0262', '0622'];
  return (
    <>
      <div style={{ opacity: banO }}>
        <WordRow x={140} y={150} s={130} gap={12} letters={BAN6} o={F(f, at(scene, 0, 0.25), 12)} />
      </div>
      {trapLabel(1, at(scene, 0, 0.1), p2)}
      {trapLabel(2, p2, p3)}
      {trapLabel(3, p3)}

      {/* trap 1 */}
      <div style={{ opacity: ph1 }}>
        <Terms x={140} y={350} size={104} items={[{ tex: tR('720 \\div 3 \\div 2 = 120'), start: at(scene, 1, 0.3) }]} />
        <Tag x={1380} y={370} start={at(scene, 1, 0.75)} color={C.red} size={46}>too many ✗</Tag>
        {[0, 1, 2].map((i) => (
          <Tile key={i} x={140 + i * 210} y={560} s={180} ch="A" k="a" tag={aO[i]} o={F(f, at(scene, 2, 0.02), 10)} mv={f >= s0 && f < s1 ? 0.5 : 0} />
        ))}
        <Terms x={820} y={590} size={130} items={[{ tex: `${tA('3!')} = ${tA('6')}`, start: at(scene, 2, 0.3) }]} />
        <Terms x={1340} y={590} size={130} items={[{ tex: `{\\color{#8a91a0}\\neq 3}`, start: at(scene, 2, 0.62) }]} />
      </div>

      {/* trap 2 */}
      <div style={{ opacity: ph2 }}>
        <Terms x={140} y={330} size={110} items={[{ tex: tR('\\dfrac{720}{6 + 2} = 90'), start: at(scene, 3, 0.35), out: at(scene, 4, 0.0) }]} />
        <Tag x={1200} y={370} start={at(scene, 3, 0.8)} out={at(scene, 4, 0.0)} color={C.red} size={46}>wrong ✗</Tag>
        {range(6).map((r) => (
          <div key={r}>
            {[[1, 2], [2, 1]].map((np, c) => {
              let ai = 0;
              let ni = 0;
              return (
                <div key={c}>
                  {'BANANA'.split('').map((ch, i) => {
                    const tag = ch === 'A' ? A_ORDERS[r][ai++] : ch === 'N' ? np[ni++] : undefined;
                    return <Tile key={i} x={TX[c] + i * 50} y={500 + r * 58} s={46} ch={ch} k={ch === 'A' ? 'a' : ch === 'N' ? 'b' : 'x'} tag={tag} tagO={0} mv={flash} o={F(f, at(scene, 4, 0.0), 8)} />;
                  })}
                </div>
              );
            })}
          </div>
        ))}
        <Terms x={900} y={600} size={130} items={[{ tex: `${tA('6')} \\times ${tB('2')} = 12`, start: at(scene, 4, 0.45) }]} />
        <Mk x={1660} y={640} ok start={at(scene, 4, 0.8)} s={64} />
      </div>

      {/* trap 3 */}
      <div style={{ opacity: ph3 }}>
        {digs.map((d, i) => (
          <Tile key={i} x={140 + i * 150} y={170} s={130} ch={d} k={d === '2' ? 'a' : 'x'} o={F(f, at(scene, 5, 0.35 + i * 0.06), 10)} />
        ))}
        {range(4).map((i) => (
          <Slot key={i} x={140 + i * 130} y={390} s={110} o={F(f, at(scene, 5, 0.8), 10)} />
        ))}
        {zeroIn > 0.01 && <Tile x={140} y={390} s={110} ch="0" k="x" bad o={zeroIn} sc={0.8 + 0.2 * zeroIn} />}
        <Tag x={700} y={405} start={at(scene, 6, 0.7)} color={C.red} size={46}>0 first ✗</Tag>
        <Terms x={1000} y={170} size={92} items={[{ tex: `\\dfrac{${tN('4')}!}{${tA('2')}!} = 12`, start: at(scene, 6, 0.1) }]} />
        {ghosts.map((g, k) => {
          const o = F(f, at(scene, 7, 0.08 + k * 0.1), 10);
          return (
            <div key={g} style={{ opacity: o }}>
              {g.split('').map((d, i) => (
                <Tile key={i} x={140 + k * 330 + i * 76} y={580} s={68} ch={d} k={d === '2' ? 'a' : 'x'} off={d === '0' && false} />
              ))}
              <div style={{ position: 'absolute', left: 140 + k * 330 - 10, top: 612, width: 4 * 76, height: 8, background: C.red, borderRadius: 4, opacity: F(f, at(scene, 7, 0.18 + k * 0.1), 8) }} />
            </div>
          );
        })}
        <Say x={1160} y={580} w={500} size={64} weight={900} color={C.red} start={at(scene, 7, 0.4)}>3 start with 0</Say>
        <Terms x={140} y={700} size={90} items={[
          { tex: `12 - 3 =`, start: at(scene, 7, 0.55) },
          { tex: tG('9'), start: at(scene, 7, 0.82) },
        ]} />
        <Mk x={660} y={725} ok start={at(scene, 7, 0.9)} s={64} />
      </div>
      <Chime at={at(scene, 7, 0.95)} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: [string, number][] = [
    ['LEVEL: 5! ÷ (2! × 2!)', 0.62],
    ['Digits: sets, then arrange', 0.74],
    ['PAPAYA: count before', 0.86],
  ];
  return (
    <>
      <FormulaCard x={150} y={140} size={140} start={at(scene, 0, 0.04)} step={14} />
      <Say x={800} y={190} w={1000} size={84} weight={900} start={at(scene, 0, 0.3)}>
        <span style={{ color: AMB }}>Tag</span> the repeats,
      </Say>
      <Say x={800} y={300} w={1000} size={84} weight={900} start={at(scene, 0, 0.42)}>
        <span style={{ color: GRN }}>divide out</span> the swaps
      </Say>
      <WordRow x={800} y={430} s={110} gap={12} letters={mk('BANANA', K_BAN).map((l, i) => ({ ...l, tag: [undefined, 1, 1, 2, 2, 3][i] }))} o={F(f, at(scene, 0, 0.52), 12)} />
      {cards.map(([t, s], i) => (
        <div key={t} style={{ position: 'absolute', left: 140 + i * 560, top: 650, width: 540, height: 130, background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, whiteSpace: 'nowrap', opacity: F(f, at(scene, 0, s), 12), transform: `translateY(${(1 - F(f, at(scene, 0, s), 12)) * 24}px)`, border: `4px solid ${[BLU, VIO, AMB][i]}` }}>
          {t}
        </div>
      ))}
      <SignOff start={at(scene, 1, 0.6)} text="Spot a repeat? Divide it out!" />
    </>
  );
};

void [Tex, VIO, Eq, ease];
